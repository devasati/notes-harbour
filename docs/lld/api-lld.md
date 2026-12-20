# Low-Level Design: backend API, v1

- **Version:** 1 · **Date:** 2026-12-19 · **Step:** 5 (backend foundation)
- **Inputs:**
  - HLD v1 §4 (modular monolith) and §6.1 (sign-up flow)
  - ADR-0001 (stack), ADR-0013 (local only until launch), ADR-0014 (sign-in design)
  - requirements FR-40, NFR-04, NFR-10 and NFR-11
- **Related:** [ER diagram](../data/er-diagram.md), [API contract](../api/auth-api.md), [test plan](../testing/api-test-plan.md).
- **In scope:** accounts, sign-in, sessions, email verification, password reset, roles, audit log, health checks.
- **Later:** trial, plans and payments (Step 7), licences and devices (Step 8), releases (Step 9), SQLAdmin (Step 10).

## 1. Folders

```
services/api/
├── pyproject.toml          project, dependencies, Ruff/mypy/pytest settings
├── uv.lock                 exact versions of every dependency (committed)
├── alembic.ini             migration tool settings (the database URL comes from the environment)
├── .env.example            safe local values; copy to .env (git-ignored)
├── Dockerfile              production-style image (non-root, no dev tools)
├── app/
│   ├── main.py             create_app(): settings → logging → middleware → routers → error handlers
│   ├── cli.py              command line: create-admin, export-openapi
│   ├── core/               shared building blocks, with no business rules
│   │   ├── config.py       Settings (pydantic-settings), read once from the environment
│   │   ├── db.py           engine, session factory, get_db dependency, Base model class
│   │   ├── errors.py       AppError family + exception handlers → one JSON error shape
│   │   ├── messages.py     every user-facing text in one place
│   │   ├── logging.py      JSON log formatter, request-id middleware, access log
│   │   ├── clock.py        Clock interface (now()); tests use a fixed clock
│   │   ├── rate_limit.py   RateLimiter interface + in-memory fixed-window version
│   │   ├── csrf.py         CSRF check dependency (double submit)
│   │   └── security/
│   │       ├── passwords.py   Argon2id hash/verify/needs-rehash + password rules
│   │       ├── tokens.py      access JWT encode/decode, random tokens, SHA-256 hashing
│   │       └── cookies.py     cookie names, flags and set/clear helpers
│   └── modules/
│       ├── users/          User model + Role; repository (queries); service (create, get, mark verified…); router (/users/me)
│       ├── auth/           Session + OneTimeToken models; repository; service (register, login, refresh,
│       │                   logout, verify, resend, forgot, reset); router (/auth/*); dependencies
│       │                   (current_user, require_role)
│       ├── audit/          AuditEvent model; repository; service.record(...)
│       ├── notifications/  EmailSender interface, SmtpEmailSender, MemoryEmailSender; templates/; service
│       │                   (send_verification, send_reset, send_account_exists, send_password_changed)
│       ├── admin/          router (/admin/users) using the users service
│       └── health/         router (/health/live, /health/ready)
├── migrations/             Alembic: env.py + versions/ (0001_initial)
└── tests/
    ├── conftest.py         settings for tests, database per test run, fixed clock, in-memory email
    ├── unit/               pure logic: passwords, tokens, CSRF, rate limiter, rules
    └── integration/        real HTTP calls to the app against real PostgreSQL
```

## 2. Layers and module rules

```mermaid
flowchart LR
  R["router<br/>HTTP: parse, validate (Pydantic), call service, shape response"] --> S["service<br/>business rules, transactions"]
  S --> Rep["repository<br/>SQLAlchemy queries only"]
  Rep --> DB[("PostgreSQL")]
  S -. "interfaces (injected)" .-> I["Clock · EmailSender · RateLimiter · other modules' services"]
```

- **Routers** have no business rules. **Services** have no HTTP details: they don't know about requests or cookies. **Repositories** have no rules, only queries.
- **Modules talk only through services.** For example, `auth` calls `users.service`, never the `users` tables directly.
- **One database transaction per request.**
  - Services work on the session they're given.
  - The `get_db` dependency commits if the request succeeds and rolls back if anything fails.
  - Emails are sent only **after** the commit, so an email never goes out for data that was rolled back.
- **Dependency injection:** FastAPI dependencies supply the settings, database session, clock, email sender and rate limiter. Tests replace them with `app.dependency_overrides`.

## 3. Configuration (environment variables)

| Variable                                            | Example (local)                                                 | Notes                                                                                                  |
| --------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| `APP_ENV`                                           | `local`                                                         | `local`, `test`, `staging` or `production`. Cookies are `Secure` everywhere except `local` and `test`. |
| `DATABASE_URL`                                      | `postgresql+psycopg://notes:notes@127.0.0.1:5433/notes_harbour` | The test run uses `notes_harbour_test`. Local-only password. <!-- pragma: allowlist secret -->         |
| `JWT_SECRET`                                        | (generated by `pnpm api:setup`)                                 | At least 32 bytes. The app refuses to start without it. Never committed.                               |
| `WEBSITE_ORIGIN`                                    | `http://localhost:5180`                                         | CORS allow-list and base address for email links.                                                      |
| `SMTP_HOST` / `SMTP_PORT`                           | `localhost` / `1025`                                            | Mailpit locally.                                                                                       |
| `SMTP_USERNAME` / `SMTP_PASSWORD` / `SMTP_STARTTLS` | empty / empty / `false`                                         | Set when a real provider is chosen at launch.                                                          |
| `EMAIL_FROM`                                        | `Notes Harbour <no-reply@notesharbour.example>`                 | Sample domain (ADR-0012).                                                                              |
| `LOG_LEVEL`                                         | `INFO`                                                          |                                                                                                        |

**Fixed in code** (in `config.py`, as named constants):

- token lifetimes: access 15 min; session 30 days with "Remember me", otherwise 12 h; verification link 24 h; reset link 1 h
- password length limits
- rate limits

## 4. Requests, cookies and CSRF

| Cookie       | Holds                  | Path           | Lifetime                                           | Flags                                      |
| ------------ | ---------------------- | -------------- | -------------------------------------------------- | ------------------------------------------ |
| `nh_access`  | access JWT             | `/api`         | 15 min ("Remember me") / browser session           | HttpOnly, SameSite=Lax, Secure (not local) |
| `nh_refresh` | refresh token (random) | `/api/v1/auth` | until the session ends (30 days) / browser session | HttpOnly, SameSite=Lax, Secure (not local) |
| `nh_csrf`    | CSRF value (random)    | `/api`         | browser session                                    | HttpOnly, SameSite=Lax, Secure (not local) |

- **Access JWT claims:** `sub` (user ID), `sid` (session ID), `role`, `iat`, `exp`, `iss` = `notes-harbour-api`, `aud` = `notes-harbour`, `typ` = `access`.
- **`current_user`:**
  1. Decodes the JWT, checking the signature, expiry, issuer, audience and type.
  2. Loads the session, then the user (two primary-key lookups: auth reads users only through the users service).
  3. Rejects the request if the session is revoked or expired, or the user is inactive.
- **CSRF:**
  - Every `POST`, `PUT`, `PATCH` and `DELETE` must carry an `X-CSRF-Token` header equal to the `nh_csrf` cookie.
  - The website gets the value from `GET /auth/csrf` and keeps it in memory.
  - A mismatch returns 403 `csrf_failed`.
- **Email links** carry the token in the URL **fragment**, for example `…/verify-email#token=…`. Fragments are never sent to servers, so tokens don't end up in logs or `Referer` headers. The page reads the fragment and posts the token to the API.

## 5. Main flows (service level)

| Flow                    | Steps                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Register**            | Rate-limit; validate the input (name 1–100 characters, email, password rules, terms accepted). **New email:** create the user (Argon2id, unverified, terms time recorded), create the verification token, audit, then email the verify link. **Existing email:** email an "account already exists" notice. Always **202** with the same body.                                                                                                                                                                                                           |
| **Verify email**        | Hash the token; find an unused, unexpired `verify_email` token; mark it used; set `email_verified_at`; audit. If the email is already verified, 204 (calling twice is fine). An invalid or expired token returns 400 `link_invalid`.                                                                                                                                                                                                                                                                                                                    |
| **Resend verification** | Rate-limit. For an existing, unverified email: end earlier verification tokens, create a new one and email it. Always 202.                                                                                                                                                                                                                                                                                                                                                                                                                              |
| **Login**               | Rate-limit (IP + email, and IP). Find the user; verify the password. If the user doesn't exist, a dummy hash is checked anyway, so response times don't reveal which emails exist. Inactive users and wrong passwords both return 401 `invalid_credentials`. Re-hash if needed; create the session (new family, `remember` flag, expiry); set the cookies; update `last_login_at`; audit. Returns the user.                                                                                                                                             |
| **Refresh**             | Read `nh_refresh` and hash it to find the session. **Missing, expired or revoked:** 401. **Already rotated** (it has `replaced_by`): within **20 seconds** of the rotation it's two browser tabs refreshing at once, so just 401; later it's a copied token, so **revoke the whole family**, audit `auth.refresh_reuse_detected`, 401. A failed refresh never clears cookies (the other tab may have just set new ones). Otherwise create the next session in the same family with the **same expiry**, mark the old one replaced, and set new cookies. |
| **Logout**              | Revoke the current session (from `nh_refresh`, or `sid` in the access token), clear the cookies, audit. Always 204.                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| **Forgot password**     | Rate-limit. For an existing, active email: end earlier reset tokens, create a new one (1 h) and email the link. Always 202.                                                                                                                                                                                                                                                                                                                                                                                                                             |
| **Reset password**      | Validate the token and the new password rules; set the new hash; mark the token used; **revoke all of the user's sessions**; email "your password was changed"; audit. 204, and the user signs in again.                                                                                                                                                                                                                                                                                                                                                |

## 6. Errors

| HTTP | `code`                | When                                                       | Message (from `messages.py`)                                 |
| ---- | --------------------- | ---------------------------------------------------------- | ------------------------------------------------------------ |
| 400  | `link_invalid`        | verify or reset token unknown, used or expired             | "This link is invalid or has expired. Request a new one."    |
| 401  | `not_authenticated`   | no or invalid access token, session ended                  | "Please sign in to continue."                                |
| 401  | `invalid_credentials` | wrong email or password, or the account is disabled        | "The email or password is incorrect."                        |
| 401  | `session_expired`     | refresh failed                                             | "Your session has ended. Please sign in again."              |
| 403  | `forbidden`           | role not allowed                                           | "You don't have access to this."                             |
| 403  | `csrf_failed`         | missing or wrong CSRF header                               | "Your session check failed. Refresh the page and try again." |
| 422  | `validation_error`    | input fails the rules; `fields` lists each field's problem | "Please check the highlighted fields."                       |
| 429  | `rate_limited`        | too many attempts (with `Retry-After`)                     | "Too many attempts. Please wait a moment and try again."     |
| 500  | `internal_error`      | anything unexpected (the details go only to the logs)      | "Something went wrong on our side. Please try again."        |

Pydantic's own validation errors are converted into this shape, so the website handles one format only.

## 7. Logging, audit and health

- **One JSON log line per event:** time, level, logger, message, `request_id`, plus extra fields.
- **The access log** records the method, path (without the query string), status, duration and request ID. The duration is measured when the reply is complete, so it doesn't include emails sent afterwards in the background.
- **Request ID:** taken from an incoming `X-Request-ID` header (if it's safe) or newly created, and returned in the response.
- **Never logged:** request or response bodies, cookies, `Authorization` headers, tokens or passwords. Emails are shown masked (`j***@example.com`).
- **Audit actions:** `user.registered`, `user.email_verified`, `auth.login_succeeded`, `auth.login_failed`, `auth.logout`, `auth.refresh_reuse_detected`, `auth.password_reset_requested`, `auth.password_reset_completed`, `user.role_changed`.
  - Each event stores the actor, the target user, the IP and small metadata (never secrets).
  - The application only ever adds rows (no update or delete code).
- **Health checks:**
  - `GET /health/live`: 200 whenever the process runs.
  - `GET /health/ready`: runs `SELECT 1` and returns 200, or 503 if the database can't be reached.

## 8. Security controls (summary, NFR-04)

| Threat (OWASP)                | Control                                                                                                                |
| ----------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Broken access control (A01)   | `current_user` on every private route; `require_role` for admin; IDs come from the token, never from the request body. |
| Cryptographic failures (A02)  | Argon2id; tokens stored hashed; JWT secret from the environment; Secure cookies outside local.                         |
| Injection (A03)               | SQLAlchemy parameterised queries only; Pydantic validation; Jinja2 auto-escaping in emails.                            |
| Insecure design (A04)         | Same answers for existing and new emails; rate limits; single-use, short-lived links.                                  |
| Misconfiguration (A05)        | Settings validated at start-up (missing secret = refuse to start); CORS allow-list; `/docs` turned off in production.  |
| Vulnerable components (A06)   | `uv.lock`; `pip-audit` in Jenkins; Dependabot.                                                                         |
| Authentication failures (A07) | Rotating refresh tokens with reuse detection; sign-out and reset end sessions immediately; dummy hash timing.          |
| Integrity failures (A08)      | Locked dependencies; migrations reviewed.                                                                              |
| Logging and monitoring (A09)  | Audit log; JSON logs with request IDs; no secrets in logs.                                                             |
| CSRF                          | Double-submit token on every state-changing request, plus SameSite=Lax cookies.                                        |

## 9. Commands (root `package.json`)

| Command                  | Does                                                                                                                |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------- |
| `pnpm api:setup`         | creates `services/api/.env` from the example with a new random `JWT_SECRET`, then installs dependencies (`uv sync`) |
| `pnpm db:up` / `db:down` | starts or stops PostgreSQL and Mailpit (`infra/dev/docker-compose.yml`)                                             |
| `pnpm api:migrate`       | `alembic upgrade head`                                                                                              |
| `pnpm api:dev`           | runs the API at http://localhost:8000 with auto-reload (Swagger at `/docs`)                                         |
| `pnpm api:check`         | Ruff (lint and format check) + mypy                                                                                 |
| `pnpm api:test`          | pytest with coverage                                                                                                |
| `pnpm api:openapi`       | writes `docs/api/openapi.json` and the TypeScript types for the website                                             |
| `pnpm api:create-admin`  | asks for an email, name and password, and creates an admin                                                          |
