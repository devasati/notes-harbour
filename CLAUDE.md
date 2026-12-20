# Notes Harbour — project rules and basics

This file is the rulebook for building the Notes Harbour product. Read it before any work in this repo and follow it at every stage. If a rule needs to change, change it here first (with the owner's approval), then act.

---

## 1. Project

**Notes Harbour** is a local-first notes workspace, turned from a website prototype into a commercial, production-grade product with three parts:

| Part                             | What it is                                                                                   | Notes                                         |
| -------------------------------- | -------------------------------------------------------------------------------------------- | --------------------------------------------- |
| **Desktop app** (Windows `.exe`) | **The product.** All tools and workflows of the prototype, rebuilt cleanly.                  | Works fully offline after licence activation. |
| **Website and portal**           | Marketing site + accounts, trial, subscriptions, payments, licences, downloads, admin.       | **Never** a browser version of the product.   |
| **Backend**                      | One API for auth, users, plans, subscriptions, payments, licences, devices, releases, audit. | Authority for everything commercial.          |

- **Prototype (read-only reference):** `C:\Users\PLN-IND\Downloads\Notes\` (`engine/` = the app, `Demo/` = a sample subject). It is the source of truth for features and behaviour. **Never modify it.**
- **This repo:** `C:\Users\PLN-IND\Downloads\Notes\notes-harbour\` — website, backend, desktop app, shared code and docs (monorepo).
- **Owner:** decides scope, priorities and approves every plan. Claude writes design, code, tests and docs.
- **Pricing (ADR-0010):** **Free** (permanent, up to 2 subjects) · **Basic** ₹599/month or ₹6,000/year · **Pro** ₹899/month or ₹8,000/year (AI features, "coming soon") · **30-day free trial**. Prices and plan features live in `packages/shared/src/plans.ts` (the database from Step 7).
- **Platforms:** Windows for release 1.0; **macOS in a later release** (shown as "coming soon" on the website).

---

## 2. How we work

1. **One stage at a time**, in the roadmap order (section 10). Finish, document and report a stage before starting the next.
2. **Every stage follows the same loop:**
   1. **Design** — the relevant spec / ADR / HLD / LLD is written or updated first. **No code before its design doc.**
   2. **Plan** — a written plan is approved by the owner (plan mode → approval) before any file is created or changed. This applies to every change, including small ones.
   3. **Build** — implement exactly the approved plan; raise anything new instead of silently adding it.
   4. **Test** — the tests listed in the plan are written and run; results are reported with their output.
   5. **Document** — docs, diagrams, changelog and this file's roadmap status are updated.
   6. **Review** — self-review against sections 6–7 and the definition of done.
   7. **Report honestly** — what is _implemented_, _tested_, _partial_, _pending_. A feature with a UI but no working logic is **not done**.
3. **Every plan names the development components (section 5) it touches** and says how each is covered (or why not).
4. **Decisions are recorded** as ADRs (`docs/adr/NNNN-title.md`: context, decision, alternatives, consequences). Changing a decision = a new ADR that supersedes the old one.
5. **Ask, don't guess**, when a requirement is unclear or a decision belongs to the owner.
6. **Announce before acting:** before any action — installing something, creating or changing files, running a command that changes something, committing, downloading — tell the owner in one or two short lines what will be done and why, then do it. Read-only checks may be grouped and mentioned briefly. (Owner's rule, 2026-12-13.)
7. **Ask the plan tier for every feature:** when building a product feature, ask the owner whether it is **Free, Basic or Pro**, and record it in `plans.ts` / the entitlement list. (Owner's rule, 2026-12-14.)
8. **UI: owner reviews the look first.** For any UI change, build it, give the owner a running localhost and wait for their confirmation **before** running tests, builds, screenshots or CI steps. (Owner's rule, 2026-12-14.)

### Definition of done ("production grade")

A piece of work is done only when **all** of these hold:

- It matches the approved design; deviations are documented and approved.
- Code passes lint, formatting and type checks; it was reviewed against the code-review checklist (section 6).
- Unit tests for the logic, integration tests for its boundaries, end-to-end tests for user workflows it changes — all passing.
- Errors, empty, loading and success states are handled; failures are logged centrally (no secrets in logs).
- Input is validated at every boundary; security rules (section 7) are met; dependency scan is clean or exceptions are recorded.
- Docs are current: spec, LLD/API contract, ADRs, runbook if operational, changelog.
- It runs in a staging-like environment, not only on a development machine.
- Nothing is hidden behind a TODO; known gaps are listed in the report.

---

## 3. Scope rules

- **The prototype is the functional reference.** Recreate its tools and behaviour; **do not invent features** or change behaviour without approval. Features needed only for production readiness (licensing, updates, errors, settings, About) are allowed.
- **Out of scope now: handwriting recognition, OCR, recognition models or pipelines, and any other AI features.** They may come in a later phase.
- **AI-ready, not AI-built:** the desktop design keeps one "AI service" boundary (local or cloud provider behind one interface, gated by plan entitlements, marked online-only where needed) so AI can be added later without restructuring. Build nothing behind it yet.
- **Release 1.0 (cut down):**
  - Desktop app: prototype tools, local storage, settings, About/version, licence status, update check.
  - Website: landing page, pricing, FAQ, contact, legal pages, registration/login, email verification, password reset, account dashboard (subscription, licence, downloads).
  - Backend: auth, users, plans + entitlements, 30-day trial, Razorpay payments + webhooks, subscriptions, licences + devices, releases/downloads, audit log, basic admin.
  - Admin: users, subscriptions, payments, licences, devices, releases.
- **Release 1.1+ (later):** coupons, configurable fine-grained roles beyond the basics, analytics dashboards and charts, support tooling, artifact registry, **macOS app** and other platforms, AI features.

---

## 4. Tech decisions

> **Status: core stack accepted** — see `docs/adr/` (ADR-0001 core stack, ADR-0002 billing, ADR-0003 website and styling, ADR-0004 brand palette, ADR-0005 storage, ADR-0006 window model, ADR-0007 Jenkins, ADR-0008 source control, ADR-0009 hosting, ADR-0010 plans and entitlements, ADR-0011 design system, ADR-0012 site settings in one place, ADR-0013 local-only until launch, ADR-0014 backend foundation and sign-in). TypeScript is pinned to 6.0.x and ESLint to 9.x (typescript-eslint doesn't support TS 7 yet; ESLint 10 needs Node 22.13+). The ADRs are authoritative; this table summarises them. Items marked _decide when needed_ are pending decisions (section 4.1).

### Using

| Area                 | Choice                                                                                                                                                                                                                                   |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop app          | **Tauri 2** (Rust core, WebView2) + **TypeScript** + **React** + **Vite**; **SQLite** for local data                                                                                                                                     |
| Desktop native parts | **Rust**: licence verification (Ed25519), secure storage (**Windows DPAPI**), file access, updater                                                                                                                                       |
| Website and portal   | **React + TypeScript** with **Vite** + **React Router**; public pages **pre-rendered** to static HTML, portal as a React app; static hosting, no Node server in production (ADR-0003)                                                    |
| Styling              | **Plain CSS + design tokens** (CSS variables in `packages/shared`), shared by the website and the desktop app; no CSS framework                                                                                                          |
| Brand                | Palette **`#654D3E` deep brown · `#8D9059` olive · `#C5C598` sage · `#F5EECD` cream** (ADR-0004, with contrast rules: text in deep brown; olive never for text on cream). The prototype's colours are not reused.                        |
| Admin (1.0)          | **SQLAdmin** on the FastAPI service (React admin pages in 1.1)                                                                                                                                                                           |
| Backend              | **Python 3.12** + **FastAPI** + **Pydantic** + **SQLAlchemy** + **Alembic** (modular monolith); one JSON API for the website and the desktop app                                                                                         |
| Database             | **PostgreSQL**                                                                                                                                                                                                                           |
| File storage         | **Cloudflare R2** (installers, update packages; private, short-lived signed URLs)                                                                                                                                                        |
| Auth                 | JWT access tokens + rotating refresh tokens, **Argon2id** passwords, email verification                                                                                                                                                  |
| Payments             | **Razorpay** (orders/subscriptions, webhooks, server-side verification)                                                                                                                                                                  |
| Licensing            | **Ed25519** signed licences (private key only on backend; public key in app), device binding, DPAPI                                                                                                                                      |
| CI/CD                | **Jenkins** (pipeline as code in `Jenkinsfile`; Windows build agent for the desktop installer and signing)                                                                                                                               |
| Containers           | **Docker** + **Docker Compose** (backend and services; not the desktop app)                                                                                                                                                              |
| Hosting              | **Cloudflare Pages** for the website and portal (static, serverless), **Neon** managed PostgreSQL (ADR-0009) — **at launch**; until then everything runs locally (ADR-0013); API container host (Render or Fly) — _decide before launch_ |
| Email                | Resend or AWS SES — _decide before launch_; Mailpit locally (ADR-0013)                                                                                                                                                                   |
| Background jobs      | RQ or a Postgres-based queue — _decide when needed_                                                                                                                                                                                      |
| Monitoring           | **Sentry** (errors/crashes), Better Stack or Grafana Cloud (uptime/logs), structured JSON logs                                                                                                                                           |
| Testing              | **Vitest** (TS), **pytest** (Python), **Playwright** (end-to-end), Rust tests                                                                                                                                                            |
| Code quality         | **ESLint**, **Prettier**, **Ruff**, **rustfmt**, **clippy**, TypeScript strict, mypy or pyright, **pre-commit**                                                                                                                          |
| Package managers     | **pnpm** (JS workspaces), **uv** or pip (Python), cargo (Rust)                                                                                                                                                                           |
| Docs                 | Markdown in `docs/`, **Mermaid** diagrams, **OpenAPI** (Swagger UI from FastAPI)                                                                                                                                                         |
| Project tracking     | GitHub (repo, Issues, Projects)                                                                                                                                                                                                          |

**Decided in Step 5:**

- **No hosting until launch:** everything runs on the PC (Docker Compose, Jenkins) (ADR-0013).
- **Backend and sign-in:** sync SQLAlchemy + psycopg, uv, mypy; httpOnly cookie sessions (15-min access JWT, rotating refresh token with reuse detection), CSRF double submit, Argon2id; sign in before email verification; "Remember me" = 30 days (ADR-0014).

**Decided in Step 4:**

- **Hosting:** Cloudflare Pages + Neon (ADR-0009).
- **Plans:** Free / Basic / Pro with yearly prices (ADR-0010).
- **Design system:** light and dark everywhere; Inter, plus Shantell Sans on boards (ADR-0011).
- **Site settings:** one settings file, `site.config.ts`, with the sample domain `notesharbour.example` (ADR-0012).
- **Website:** a single scrolling page plus design-only Sign in and Create account pages.

**Decided in Step 3:** **hybrid storage** — pages as Markdown files, app data in SQLite (ADR-0005); **one window, switch subjects** (ADR-0006); **Jenkins in Docker on the owner's PC** at `localhost:8099`, the PC as Windows agent, configured as code in `infra/jenkins/` (ADR-0007); **private GitHub repo**, Conventional Commits, Dependabot, secret checks with pre-commit + detect-secrets (ADR-0008). Signing-key protection is designed in Step 9.

### Not using (unless a new ADR says otherwise)

- Electron, Flutter, pywebview, Qt, .NET/WPF for the desktop app.
- **Next.js** and **Tailwind CSS** for the website (ADR-0003).
- GitHub Actions for CI/CD (Jenkins chosen).
- A browser-based version of the product.
- Microservices, Kubernetes, service mesh — modular monolith only.
- Redis, until a measured need (rate limiting at scale, queues) appears.
- Periodic online licence checks or arbitrary offline grace periods (see section 7).
- Storing card numbers, CVV or any payment credentials.
- Fabricated testimonials, statistics, customer logos or claims.
- Handwriting recognition / OCR / ML models (current scope).
- Paid services when a free or cheaper tier does the job at our size.

### 4.1 Pending decisions

The owner decides these when the stage that needs them is planned (and is happy to be asked earlier). **Rule:** when planning a stage, check this list, ask the owner about any item that stage needs, record the answer as a new ADR, then remove it here.

| Decision             | Needed by                    | Options on the table                                                                   |
| -------------------- | ---------------------------- | -------------------------------------------------------------------------------------- |
| API container host   | Before launch (ADR-0013)     | Render or Fly.io (free/low-cost tier)                                                  |
| Domain name          | Before production launch     | owner's choice (e.g. a `.com` or `.in`); change it in `site.config.ts` only            |
| Email provider       | Before launch (ADR-0013)     | Resend, AWS SES                                                                        |
| Background job queue | Step 7 (webhooks, reminders) | Postgres-based queue, RQ (+ Redis)                                                     |
| Code-signing route   | Step 9 (signed releases)     | OV certificate on cloud HSM or hardware token; provider after the legal/business setup |

---

## 5. Development components

Every stage's plan lists which of these it touches and how each is handled.

| #   | Component                  | What it covers                                                                                                        | Tools                                                                             |
| :-- | :------------------------- | :-------------------------------------------------------------------------------------------------------------------- | :-------------------------------------------------------------------------------- |
| 1   | Product and planning       | Feature inventory of the prototype, requirements, roadmap, backlog                                                    | GitHub Issues and Projects                                                        |
| 2   | Architecture and design    | HLD, LLD, ER diagram, API contracts, decision records                                                                 | Markdown docs, Mermaid diagrams, OpenAPI                                          |
| 3   | Coding                     | One repo for everything (app, website, backend, shared types); code style, linting, formatting, code review, branches | Git, ESLint, Prettier, Ruff, pre-commit                                           |
| 4   | Desktop app                | App shell, screens, prototype tools, local storage, settings, About screen, error handling                            | Tauri 2, TypeScript, Vite, React, SQLite                                          |
| 5   | Website and portal         | Landing page, pricing, login, dashboard, downloads, legal pages                                                       | React + TypeScript, Vite, React Router (pre-rendering), plain CSS + design tokens |
| 6   | Backend and API            | One modular backend: auth, users, plans, subscriptions, licences, releases                                            | FastAPI, Pydantic, SQLAlchemy                                                     |
| 7   | Database and file storage  | Schema, migrations, indexes, installer storage                                                                        | PostgreSQL, Alembic, Cloudflare R2                                                |
| 8   | Authentication and roles   | JWT, refresh-token rotation, Argon2id passwords, email verification, roles                                            | FastAPI security, argon2-cffi                                                     |
| 9   | Payments and billing       | Razorpay orders and webhooks, server-side checks, invoices, GST                                                       | Razorpay API                                                                      |
| 10  | Licensing and entitlements | Signed licences, device binding, offline check, plan features, key rotation                                           | Ed25519 (PyNaCl / Rust ed25519-dalek), DPAPI                                      |
| 11  | Security                   | Threat model, secrets, dependency scanning, OWASP checks, rate limits                                                 | pre-commit + detect-secrets, Dependabot, pip-audit, pnpm audit                    |
| 12  | Testing                    | Unit, integration, end-to-end, Razorpay sandbox, offline-licence cases, manual QA checklist                           | Vitest, pytest, Playwright                                                        |
| 13  | CI/CD                      | Lint, test, scan, build, sign, publish on every change                                                                | **Jenkins** (`Jenkinsfile`, Windows build agent)                                  |
| 14  | Release and distribution   | Installer, code signing, versions, release notes, checksums, signed updates, rollback                                 | Tauri bundler (MSI/NSIS), Tauri updater, signing certificate                      |
| 15  | Infrastructure and hosting | Dev, staging and production environments, containers, deployment                                                      | Docker, Docker Compose, Render or Fly, Cloudflare                                 |
| 16  | Monitoring and logging     | Structured logs, crash reporting, error tracking, uptime alerts, health checks                                        | Sentry, Better Stack / Grafana Cloud, structured JSON logging                     |
| 17  | Background jobs and email  | Webhook processing, reminders, invoices, transactional email                                                          | A simple job queue (RQ or Postgres-based), Resend or SES                          |
| 18  | Backup and recovery        | Automatic database backups, restore tests, recovery targets (RPO/RTO)                                                 | Managed Postgres backups, a documented restore drill                              |
| 19  | Documentation              | README, setup, architecture, API docs, release guide, user help                                                       | Markdown in the repo, Swagger UI                                                  |
| 20  | Legal and compliance       | Privacy policy, terms, refunds, DPDP Act 2023, GST, licence notices                                                   | Legal review before launch                                                        |
| 21  | Admin and support          | Admin panel, user and licence lookups, audit logs, contact or support channel                                         | SQLAdmin (1.0), React admin pages (1.1), plus a shared inbox                      |
| 22  | Cost and operations        | Monthly cost tracking, incident handling, uptime                                                                      | Provider billing alerts                                                           |

---

## 6. Coding rules and principles

Applied to every change and checked in review.

### Principles

- **SOLID**
  - **S**ingle responsibility — one reason to change per module/class/function.
  - **O**pen/closed — extend behaviour by adding code (strategies, adapters), not by editing stable code.
  - **L**iskov substitution — implementations of an interface are interchangeable without surprises.
  - **I**nterface segregation — small, focused interfaces; no client depends on methods it doesn't use.
  - **D**ependency inversion — business logic depends on abstractions; infrastructure (DB, HTTP, storage, payment, crypto) is injected.
- **KISS** — the simplest design that meets the requirement.
- **DRY** — one source of truth for logic, types and configuration (shared types in `packages/shared`, entitlements in one place).
- **YAGNI** — build nothing "just in case"; future needs get extension points only when justified.
- **Separation of concerns**, **high cohesion, low coupling**, **composition over inheritance**, **Law of Demeter** (talk only to direct collaborators).
- **Fail fast** — validate early, reject invalid state at the boundary.
- **Least privilege** — code, users, services and tokens get only the access they need.

### Clean code

- Clear, intention-revealing names; no abbreviations that need a glossary.
- Small functions with one level of abstraction; early returns over deep nesting.
- No magic numbers or strings — named constants or configuration.
- Comments explain **why**, not what; public APIs have doc comments.
- No dead code, commented-out code or unexplained TODOs in main.
- Pure functions and immutable data where practical; side effects at the edges.

### Errors and logging

- Never swallow errors; handle them where something useful can be done, otherwise propagate.
- One central error-handling layer per app (API exception handlers, desktop error boundary, Rust `Result` types).
- User-facing messages are clear and safe; technical detail goes to logs.
- Structured logs; **never log** passwords, tokens, keys, payment data or personal data beyond what's needed.

### Security in code

- Validate and type all input (Pydantic, Zod/TypeScript, Rust types); encode output.
- Parameterised queries only (SQLAlchemy); no string-built SQL.
- No secrets, keys or credentials in code, config files in Git, logs or the desktop binary.
- Authorization is enforced on the backend for every request; the frontend is never the only check.

### Design patterns

Use only where they make code clearer: **Repository**, **Service layer**, **Factory**, **Strategy**, **Adapter**, **Observer**, **Command**, **State**, **Dependency injection**. No abstraction without a second use or a clear boundary.

### Testing

- Logic → unit tests; module boundaries (DB, API, payment, licence) → integration tests; user workflows → end-to-end tests.
- **Every bug fix includes a test** that failed before the fix.
- Tests are deterministic, independent and fast; external services are faked except in dedicated sandbox tests (e.g. Razorpay test mode).

### Style and tooling (enforced, not optional)

- TypeScript **strict**; ESLint + Prettier. Python: Ruff (lint + format) + mypy or pyright. Rust: rustfmt + clippy (warnings as errors).
- pre-commit runs formatters/linters locally; Jenkins runs the same checks and fails the build on violations.

### Git and review

- `main` is always releasable. Work on short-lived branches: `feat/…`, `fix/…`, `docs/…`, `chore/…`.
- **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- Small, reviewable changes; one concern per pull request.
- **Code-review checklist:** matches the design · principles above · tests added and passing · errors/edge cases handled · security rules · no secrets · docs updated · no unnecessary dependency.

---

## 7. Engineering rules

- **Security:** follow OWASP (Top 10, ASVS as a guide). HTTPS everywhere. Rate-limit auth and sensitive endpoints. Secrets via environment variables locally and a secrets manager in production. Dependency scanning in CI.
- **Backend authority:** payments, account status, subscriptions, roles and licence issuance are decided only by the backend.
- **Payments:** never trust the client. Verify Razorpay payment signatures and **webhook signatures** server-side; process webhooks **idempotently**; activate a subscription only after verified payment; store gateway IDs, never card data; API secrets only on the backend.
- **Licensing (full offline by design):**
  - After online activation, the app works **fully offline until the signed licence's expiry**. No periodic online checks, no arbitrary grace periods.
  - Licences are **Ed25519-signed** by the backend; the **private key never leaves the backend**; the app embeds only the public key (with key IDs for rotation).
  - Licence expiry never exceeds the trial/subscription expiry. Licences are bound to a device; device replacement goes through a controlled flow.
  - Local licence data is protected with **DPAPI**; clock-rollback detection uses protected last-known-time checkpoints.
  - **Stated limitation:** an offline app on user-controlled hardware cannot be made perfectly tamper-proof, and cancellations/refunds cannot reach an offline device before its licence expires. Document this; never claim otherwise.
- **Updates:** only signed updates are installed; updates never invalidate a valid licence or lose user data.
- **Architecture:** modular monolith with clear module boundaries; services added only when a measured need justifies them.
- **Data and privacy (India first):** DPDP Act 2023, IT Act, consumer protection, GST invoicing. Collect only what's needed; document what is stored, why, for how long, and how to delete it. Legal review before commercial launch.
- **Cost awareness:** prefer free tiers and managed services at small scale; every new paid service is justified in an ADR with its monthly cost.
- **Environments:** development, staging and production are separate (separate databases, keys and payment modes). Production keys never on development machines.

---

## 8. Documentation rules

- Documentation is part of the work, written **before** (design) and **after** (as built) each stage, and kept current with the code.
- Where things live:

| Path             | Contents                                                                                                                                                 |
| ---------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `README.md`      | what the repo is, how to set it up and run each part                                                                                                     |
| `docs/specs/`    | requirements, prototype feature inventory, user workflows, UI reference                                                                                  |
| `docs/adr/`      | architecture decision records (`NNNN-title.md`)                                                                                                          |
| `docs/hld/`      | high-level design: system and component diagrams, main flows (auth, payment, subscription, licence activation, offline verification, update), deployment |
| `docs/lld/`      | low-level design per module: responsibilities, interfaces, data models, validation, errors, security controls                                            |
| `docs/api/`      | API contract (OpenAPI) and examples                                                                                                                      |
| `docs/data/`     | ER diagram, schema notes, migrations policy                                                                                                              |
| `docs/testing/`  | test plans, offline-licence test matrix, manual QA checklists                                                                                            |
| `docs/runbooks/` | deployment, release, backup/restore, incident handling                                                                                                   |
| `CHANGELOG.md`   | user-visible changes per version                                                                                                                         |

- Diagrams in **Mermaid** inside Markdown, so they're versioned and reviewable.
- Each stage's required docs: **spec** (what) → **ADRs** (decisions) → **HLD/LLD** (how) → **API contract** (if any) → **test plan** → **runbook** (if operational) → **changelog**.

---

## 9. Planned repo layout

Created step by step in later stages — not all at once.

```
notes-harbour/
├── CLAUDE.md               # this rulebook
├── README.md
├── CHANGELOG.md
├── Jenkinsfile             # CI/CD pipeline
├── apps/
│   ├── desktop/            # Tauri 2 app (src/ = React+TS, src-tauri/ = Rust)
│   └── website/            # React + Vite site: pre-rendered public pages + portal
├── services/
│   └── api/                # FastAPI modular monolith (+ SQLAdmin admin panel)
├── packages/
│   └── shared/             # design tokens (CSS variables), shared components, TS types, API client
├── infra/                  # Docker Compose, deployment config
└── docs/                   # see section 8
```

---

## 10. Roadmap

Update the status column as stages progress (`not started` · `in progress` · `done` · `blocked`).

| Step | Stage                        | Main output                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | Status                                           |
| ---- | ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| 0    | Rules and basics (this file) | `CLAUDE.md`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | done                                             |
| 1    | Tech decisions               | ADR-0001 (stack), ADR-0002 (billing), ADR-0003 (website + styling); remaining items decided when needed (section 4.1)                                                                                                                                                                                                                                                                                                                                                                                                                     | done                                             |
| 2    | Prototype audit              | [`docs/specs/prototype/`](docs/specs/prototype/README.md): 33 features, workflows, UI reference, data formats, licences, gaps; open questions Q1–Q9 for the owner                                                                                                                                                                                                                                                                                                                                                                         | done (questions open)                            |
| 3    | Basic docs and repo setup    | [Charter](docs/charter.md), [requirements](docs/specs/requirements.md), [HLD v1](docs/hld/hld-v1.md), ADR-0005–0008; Git + monorepo skeleton, lint/format, pre-commit, `Jenkinsfile`, Jenkins as code, [dev setup](docs/dev-setup.md); private GitHub repo, Dependabot, milestones; Jenkins build #1 green                                                                                                                                                                                                                                | done                                             |
| 4    | Product webpage              | ADR-0009–0012; [design system v2](docs/design/design-system.md), [website LLD v2](docs/lld/website-lld.md), [content](docs/specs/website-content.md); single-page website + design-only Sign in / Create account (pre-rendered, light/dark); 16 unit tests, build checks, browser + accessibility tests on Edge; [screenshots](docs/design/website-screenshots/); Jenkins website stages + Cloudflare staging deploy ([runbook](docs/runbooks/website-deploy.md)). Legal pages deferred to launch (owner).                                | done (staging deploy off until launch, ADR-0013) |
| 5    | Backend foundation           | ADR-0013–0014; [API LLD](docs/lld/api-lld.md), [ER diagram](docs/data/er-diagram.md), [API contract](docs/api/auth-api.md), [test plan](docs/testing/api-test-plan.md), [local backend runbook](docs/runbooks/local-backend.md); FastAPI + PostgreSQL (Docker) + migrations + auth (cookies, CSRF, rotating refresh) + roles + audit; Mailpit for emails; working account pages (sign in, create account, confirm email, forgot/reset password, account); 92 API tests (98 %), 34 unit tests, browser journey on Edge; Jenkins API stages | done (Jenkins build after push)                  |
| 6    | Desktop app (exe)            | Desktop LLD; Tauri shell, prototype tools, local storage, installer                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | not started                                      |
| 7    | Payments and trial           | Razorpay, webhooks, subscriptions, 30-day trial, invoices                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | not started                                      |
| 8    | Licensing                    | Signing, activation, device binding, offline verification, admin                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | not started                                      |
| 9    | Releases and updates         | Signed installer, download centre, signed updates, rollback                                                                                                                                                                                                                                                                                                                                                                                                                                                                               | not started                                      |
| 10   | Admin and operations         | Admin panel (1.0 scope), audit logs                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       | not started                                      |
| 11   | Security and testing         | Threat model review, full test pass incl. offline-licence matrix                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | not started                                      |
| 12   | Deployment and monitoring    | Production infra, Jenkins pipelines, monitoring, backups, restore drill                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | not started                                      |
| 13   | Launch readiness             | Final QA, legal review, launch checklist                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                  | not started                                      |

---

## 11. Local practicalities

- **Never modify the prototype** (`Downloads\Notes\engine`, `Downloads\Notes\Demo`, and other subject folders).
- **Never put a top-level `notes/` folder or a `subject.json` file in this repo.** The prototype's server treats any folder next to `engine/` containing either as a subject and would list this repo as one.
- Text files use **LF** line endings (set via `.gitattributes`); Windows paths in docs use backslashes, code uses forward slashes or path APIs.
- Test servers use their own ports; **never touch the owner's running Notes server (port 8081)**.
- Write temporary and scratch files outside the repo.
- Shell: Windows 10, PowerShell 5.1 and Git Bash available; Python 3.12, **Node 24 LTS** (use PowerShell for node/pnpm: Git Bash has an older Node via nvm).
- Website preview: `pnpm --filter @notes-harbour/website dev` → http://localhost:5180 (browser tests use port 5181).
- Local backend (ADR-0013): API http://localhost:8000, project PostgreSQL in Docker on **5433**, Mailpit http://localhost:8025 (SMTP 1025). **The owner's own PostgreSQL 17 service on 5432 is never touched.**
