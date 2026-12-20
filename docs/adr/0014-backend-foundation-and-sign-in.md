# 0014. Backend foundation and sign-in design

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Owner (product choices), Claude (technical proposal, approved in the Step 5 plan)

## Context

Step 5 builds the backend foundation: the FastAPI service, PostgreSQL with migrations, accounts, sign-in and roles (FR-40, NFR-04). It also makes the website's Sign in and Create account pages work. ADR-0001 fixed the stack: Python 3.12, FastAPI, Pydantic, SQLAlchemy, Alembic and PostgreSQL. This ADR records the choices inside that stack.

**Owner's product choices (2026-12-19):**

- **Verify email later:** users can sign in before verifying their email. Verification will be required for the trial, payments and downloads (Steps 7–9).
- **Session length:** "Remember me" keeps a user signed in for **30 days**. Unticked, the session ends when the browser closes, after **12 hours** at most.
- **Who has accounts:** everyone, on all plans (Free, Basic, Pro).
- **Sign-in method:** email and password only, for now.

## Decision

### Code and tools

| Item           | Choice                                                                                                                                                                                                         |
| -------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database layer | **SQLAlchemy 2 (synchronous)** + **psycopg 3**; FastAPI runs sync endpoints in a thread pool. Simpler code and tests than async, and fast enough at our size.                                                  |
| Migrations     | **Alembic**; one migration per schema change, reviewed like code; every migration can be undone (`downgrade`).                                                                                                 |
| Packages       | **uv** with a lock file (`uv.lock`), pinned in `requirements-tools.txt` so the PC and Jenkins use the same version.                                                                                            |
| Checks         | **Ruff** (lint and format), **mypy** in strict mode with the Pydantic plugin, **pytest** with coverage, **pip-audit**.                                                                                         |
| Structure      | Modular monolith: `auth`, `users`, `audit`, `notifications`, `admin` and `health` modules. Each module has a router, service and repository, and owns its tables. Details in the [API LLD](../lld/api-lld.md). |

### Sign-in and sessions (website)

- **Two httpOnly cookies, set by the API:**
  - **Access token:** a JWT (HS256, secret from the environment), valid **15 minutes**, sent only to `/api`. Every request also checks that its session is still active in the database, so sign-out and password reset take effect immediately.
  - **Refresh token:** 32 random bytes, stored in the database **only as a SHA-256 hash**, sent only to `/api/v1/auth`. Each refresh **rotates** it: the old token stops working and a new one is issued.
- **Reuse detection:** if an already-rotated refresh token is used again, it may have been stolen. The API then **ends the whole session family** (every token descended from that sign-in).
- **Session lifetime:**
  - "Remember me" ticked: cookies and session last **30 days** from sign-in (a fixed limit; refreshing doesn't extend it).
  - Unticked: browser-session cookies, and the server ends the session **12 hours** after sign-in.
- **Cookie flags:** `HttpOnly`, `SameSite=Lax`, and `Secure` everywhere except local development over plain `http://localhost`.
- **CSRF protection** (double submit):
  - `GET /api/v1/auth/csrf` sets an httpOnly `nh_csrf` cookie and returns the same random value in the response body.
  - The website keeps that value in memory and sends it in an `X-CSRF-Token` header on every `POST`, `PUT`, `PATCH` and `DELETE`.
  - The API compares the header and the cookie in constant time.
  - This covers sign-in and sign-up too, so attackers can't sign a victim into the attacker's account (login CSRF).
- **CORS:** only the website's origin (from configuration), with credentials. Other origins get no CORS headers.
- **Desktop app (Step 8):** it will use the same sessions with the tokens in a request header instead of cookies, stored with DPAPI. The token service is written so that is an addition, not a rewrite.

### Passwords and links

- **Password hashing:** **Argon2id** via `argon2-cffi` with its default settings (RFC 9106 low-memory profile). If the settings change later, a password is re-hashed at the user's next sign-in.
- **Password rules:** 8–128 characters (the website already shows "At least 8 characters") and not equal to the email address. No forced complexity rules, following NIST SP 800-63B.
- **Email links:** 32 random bytes, stored only as hashes, **single-use**. A verification link is valid **24 hours**; a password-reset link **1 hour**. A password reset ends every session of that user.
- **No account guessing:** sign-up, "resend verification" and "forgot password" give the same answer whether or not the email is registered. If someone signs up with an email that already has an account, the owner of that email gets a "someone tried to create an account" message instead.

### Roles

- **Two roles:** `user` (the default) and `admin`. A `require_role("admin")` dependency guards admin endpoints.
- **First admin:** made with a command-line tool (`create-admin`). There is no admin sign-up page.
- Finer-grained roles come in release 1.1 (FR-52).

### Rate limits

- **Limits:**
  - sign-in: **5 per minute** per IP and email, and **20 per minute** per IP
  - sign-up, resend verification and forgot password: **5 per hour** per IP
- **Response when exceeded:** 429 with a `Retry-After` header.
- **Implementation:** in-memory, behind a `RateLimiter` interface. That's enough for one API instance. If the hosted API ever runs on more than one instance, the interface gets a PostgreSQL- or Redis-backed version (CLAUDE.md "Not using: Redis until a measured need").
- **Behind a proxy:** when hosted, the API must read the client IP from the host's trusted proxy header. This is configured at launch.

### Email

- **The `EmailSender` interface** has two versions:
  - **SMTP**, used locally with **Mailpit** (http://localhost:8025, where nothing is really sent)
  - **in-memory**, used in tests
- **At launch:** Resend and AWS SES both offer SMTP, so the provider choice (ADR-0013) is likely a configuration change. An API adapter can be added if preferred.
- **Templates:** plain text plus simple HTML, rendered with Jinja2 with auto-escaping. All texts are in one place.
- **Sending:** emails go out after the response, using FastAPI background tasks. The job queue is chosen in Step 7 (CLAUDE.md §4.1).

### Errors, logs and audit

- **One error shape for every failure:** `{"error": {"code": "...", "message": "...", "fields": {...}}}`.
  - `message` is safe to show to users; `fields` lists errors per form field.
  - Unexpected errors return a generic message plus a request ID. The details go only to the logs.
- **Logs:** structured JSON with a request ID. Passwords, tokens, cookies and full email addresses are never logged.
- **Audit log:** an append-only table. It records sign-up, sign-in (success and failure), sign-out, email verification, password reset requests and completions, refresh-token reuse and role changes.

## Alternatives considered

| Option                                              | Why not chosen                                                                                                       |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Async SQLAlchemy                                    | More complex code and tests; no measured need at our traffic.                                                        |
| Tokens in `localStorage`, bearer headers            | Any injected script could read them; httpOnly cookies can't be read by scripts.                                      |
| Server-side sessions only (no JWT)                  | Would work, but the desktop app (Step 8) needs signed tokens anyway; this design serves both with one session table. |
| bcrypt                                              | Argon2id is the current OWASP recommendation and resists GPU cracking better.                                        |
| Require email verification before sign-in           | Owner chose "sign in now, verify later" for a smoother first experience.                                             |
| A hosted auth service (Auth0, Clerk, Supabase Auth) | Cost per user, vendor lock-in, and the backend must own accounts for licences and payments.                          |
| pip + requirements files                            | uv gives a real lock file and is much faster; one tool for the PC and Jenkins.                                       |

## Consequences

- **Security:** sign-in follows OWASP ASVS level 2 practice. Tokens can't be read by scripts, stolen refresh tokens are detected, and sign-out takes effect immediately.
- **One database read per authenticated request** (session and user, by primary key), which is negligible at our size.
- **The website and the API must share a site at launch,** for example `notesharbour.com` and `api.notesharbour.com`, so `SameSite=Lax` cookies work. Locally, `localhost:5180` and `localhost:8000` already count as the same site.
- **Rate limits reset when the API restarts** (they're in memory). That's acceptable for one instance and is recorded as a launch-checklist item.
- **New tools on the PC:** Docker containers for PostgreSQL (port **5433**; the owner's own PostgreSQL on 5432 is untouched) and Mailpit (8025/1025).
