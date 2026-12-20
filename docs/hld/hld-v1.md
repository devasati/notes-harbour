# High-Level Design (HLD) — v1

- **Version:** 1 · **Date:** 2026-12-13 · **Status:** baseline for Steps 4–13 (each step's LLD details its part)
- **Inputs:** `docs/charter.md`, `docs/specs/requirements.md`, ADR-0001…0008, prototype audit `docs/specs/prototype/`.

## 1. System context

```mermaid
flowchart TB
  user(["User<br/>student / learner"])
  admin(["Admin / support<br/>owner"])
  subgraph NH["Notes Harbour system"]
    desk["Desktop app<br/>Windows, Tauri 2"]
    web["Website & portal<br/>React, static on CDN"]
    api["Backend API<br/>FastAPI modular monolith"]
    db[("PostgreSQL")]
    obj[("Object storage<br/>installers, updates")]
  end
  rz["Razorpay<br/>payments"]
  mail["Email service<br/>Resend or SES"]
  gh["GitHub<br/>source, issues"]
  ci["Jenkins<br/>CI/CD on owner PC"]
  user -- "writes notes offline" --> desk
  user -- "signs up, pays, downloads" --> web
  admin -- "admin panel" --> api
  desk -- "HTTPS: activate licence, check updates" --> api
  web -- "HTTPS JSON API" --> api
  api --> db
  api -- "signed URLs" --> obj
  desk -- "download update" --> obj
  web -- "Razorpay Checkout" --> rz
  rz -- "webhooks" --> api
  api --> mail
  ci -- "pulls code" --> gh
  ci -- "publishes builds" --> obj
```

**Key properties:** the **notes never leave the user's PC**; the server only knows accounts, billing, licences, devices and releases. The desktop app needs the internet only to activate/renew a licence and to fetch updates.

## 2. Containers and responsibilities

| Container             | Responsibility                                                                                                                    | Technology                                                                                    | Owns data                                                          |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ |
| **Desktop app**       | The product: libraries, pages, editor, boards, PDF, search, settings; licence verification; updates                               | Tauri 2 (Rust core) + React/TypeScript/Vite UI, SQLite                                        | User libraries (files + `app.db`), app settings, protected licence |
| **Website & portal**  | Marketing pages; sign-up/login; account dashboard; checkout; downloads                                                            | React + TypeScript, Vite, React Router (public pages pre-rendered), plain CSS + shared tokens | none (talks to the API)                                            |
| **Backend API**       | Auth, users, roles, plans/entitlements, trials, payments, subscriptions, licences, devices, releases, notifications, audit, admin | Python 3.12, FastAPI, Pydantic, SQLAlchemy, Alembic; SQLAdmin                                 | PostgreSQL rows                                                    |
| **PostgreSQL**        | System of record for commercial data                                                                                              | managed Postgres                                                                              | —                                                                  |
| **Object storage**    | Installers, update packages, update metadata (private, signed URLs)                                                               | Cloudflare R2 (planned)                                                                       | release files                                                      |
| **Background worker** | Webhook processing, emails, reminders, invoices, cleanup                                                                          | same codebase as the API, job queue (pending decision)                                        | —                                                                  |
| **Jenkins**           | Lint, test, scan, build, sign, publish                                                                                            | Jenkins in Docker + Windows agent (ADR-0007)                                                  | build artefacts                                                    |

## 3. Desktop app architecture

```mermaid
flowchart TB
  subgraph UI["UI layer · React + TypeScript · WebView2"]
    views["Views<br/>Home · Page · Editor · Search · Trash · Settings · About"]
    boardsUI["Boards UI<br/>Scratchpad · Note Sheet · PDF board"]
    kit["Design system<br/>shared tokens and components"]
  end
  subgraph DOM["Domain layer · TypeScript, no UI code"]
    lib["LibraryService<br/>subjects, topics, pages"]
    md["MarkdownRenderer"]
    srch["SearchService"]
    brd["Board model<br/>shapes, tools, history"]
    st["StateService<br/>ticks, bookmarks, reading"]
    lic["LicenceService<br/>entitlements"]
    ai["AIService boundary<br/>empty in 1.0"]
  end
  subgraph IPC["Tauri commands · typed, permission-checked"]
    cmds["storage_* · files_* · licence_* · update_*"]
  end
  subgraph CORE["Rust core"]
    store["Library storage<br/>Markdown files + SQLite app.db"]
    watch["File watcher"]
    lv["Licence verifier<br/>Ed25519"]
    sec["Secure storage<br/>Windows DPAPI"]
    upd["Updater<br/>signed updates"]
    pdfio["File access<br/>PDFs, images, hashes"]
  end
  views & boardsUI --> DOM
  views & boardsUI --> kit
  DOM --> IPC --> CORE
  lic -- "activate / renew, online only" --> NET["Backend API"]
```

**Layering rules:** UI → domain → commands → core, never the other way; the UI never touches files directly; every command is typed, validated and allowed explicitly in Tauri's permission config (least privilege). Board rendering and ink stay in the UI layer (performance); heavy or security-sensitive work (file I/O, hashing, crypto, DPAPI, updates) is in Rust.

**Storage (ADR-0005):**

```
<Library>/                     a subject
├── subject.json
├── notes/<Topic>/<slug>.md    pages (plain Markdown, prototype header rules)
└── .notesharbour/
    ├── app.db                 SQLite: state, boards, ids, created dates, search (FTS5), PDF text index
    ├── files/                 PDFs and images by content hash
    └── trash/                 deleted pages/topics
%APPDATA%\Notes Harbour\       app settings, library list, licence (DPAPI-protected)
```

## 4. Backend architecture (modular monolith)

```mermaid
flowchart LR
  subgraph API["FastAPI app · /api/v1"]
    auth["auth<br/>login, tokens, email verify, reset"]
    users["users & roles"]
    plans["plans & entitlements"]
    trials["trials"]
    pay["payments<br/>Razorpay orders, webhooks"]
    subs["subscriptions"]
    lic["licensing<br/>issue, sign, devices"]
    rel["releases & downloads"]
    notif["notifications<br/>email"]
    audit["audit log"]
    adm["admin<br/>SQLAdmin"]
  end
  worker["worker<br/>jobs"]
  API --> pg[("PostgreSQL")]
  worker --> pg
  pay -- "enqueue" --> worker
  notif -- "enqueue" --> worker
  lic -- "private signing key<br/>from secrets manager" --> kms["secret store"]
```

**Module rules:** each module owns its tables and exposes a service interface; modules call each other only through those interfaces; cross-cutting concerns (auth dependency, error handling, logging, rate limiting) are middleware. Licensing is separate from payments and auth (license ≠ account ≠ subscription).

## 5. Data ownership

| Data                                                           | Lives in                            | Notes                                |
| -------------------------------------------------------------- | ----------------------------------- | ------------------------------------ |
| Pages, boards, PDFs, images, personal state                    | User's PC (library)                 | never uploaded                       |
| App settings, library list                                     | User's PC (`%APPDATA%`)             |                                      |
| Licence (signed) + last trusted time                           | User's PC, DPAPI-protected          | verified locally with the public key |
| Accounts, password hashes, sessions/refresh tokens             | PostgreSQL                          | Argon2id                             |
| Plans, entitlements, trials, subscriptions, payments, invoices | PostgreSQL                          | no card data stored                  |
| Licences issued, devices, activations                          | PostgreSQL                          | audit-logged                         |
| Releases (metadata)                                            | PostgreSQL; files in object storage | signed URLs                          |
| Audit log                                                      | PostgreSQL                          | append-only for the app              |

## 6. Main flows

### 6.1 Sign-up and sign-in (website)

```mermaid
sequenceDiagram
  actor U as User
  participant W as Website
  participant A as API
  participant DB as PostgreSQL
  participant M as Email
  U->>W: Register (email, password)
  W->>A: POST /auth/register
  A->>DB: create user (Argon2id hash, unverified)
  A->>M: send verification link
  U->>W: Open link
  W->>A: POST /auth/verify
  A->>DB: mark verified
  U->>W: Log in
  W->>A: POST /auth/login
  A->>DB: check password, rate limit
  A-->>W: httpOnly Secure cookies (short access + rotating refresh) + CSRF token
```

**Step 5 details (ADR-0014):**

- Users can sign in **before** verifying their email. Verification is required later for the trial, payments and downloads.
- "Remember me" keeps a session for 30 days; otherwise it lasts until the browser closes, 12 h at most.
- The full flows are in the [API LLD](../lld/api-lld.md) §5.

### 6.2 Trial, payment and subscription

```mermaid
sequenceDiagram
  actor U as User
  participant W as Website
  participant A as API
  participant R as Razorpay
  participant Q as Worker
  U->>W: Start 30-day trial
  W->>A: POST /trials
  A->>A: eligibility check (account and device)
  A-->>W: trial active until date
  U->>W: Choose plan (Basic/Pro, monthly/yearly)
  W->>A: POST /subscriptions/checkout
  A->>R: create subscription/order
  A-->>W: checkout details
  W->>R: Razorpay Checkout (user pays)
  R-->>W: payment response
  W->>A: POST /payments/verify (ids + signature)
  A->>A: verify signature server-side
  R->>A: webhook (signed)
  A->>A: verify webhook signature, store event (idempotent)
  A->>Q: process event
  Q->>Q: activate/renew subscription, invoice, email
```

A subscription becomes active **only** after server-side verification; client-reported success is never trusted.

### 6.3 Licence activation (desktop, online)

```mermaid
sequenceDiagram
  actor U as User
  participant D as Desktop app
  participant A as API
  participant DB as PostgreSQL
  U->>D: Sign in (first run or renewal)
  D->>A: POST /licences/activate (credentials, device id)
  A->>DB: check account, trial/subscription, device limit
  A->>A: build licence payload (id, user, plan, features, device, issued, expires ≤ paid-until, key id)
  A->>A: sign with Ed25519 private key
  A-->>D: signed licence
  D->>D: verify signature with embedded public key
  D->>D: store licence + trusted time (DPAPI)
  D-->>U: features unlocked
```

### 6.4 Licence check (desktop, offline, every start)

```mermaid
sequenceDiagram
  participant D as Desktop app
  participant S as Secure storage
  D->>S: read licence and last trusted time
  D->>D: verify Ed25519 signature (key id → embedded public key)
  D->>D: check device binding
  D->>D: clock check: now ≥ last trusted time (rollback detection)
  alt valid and not expired
    D->>S: update last trusted time
    D-->>D: unlock plan features
  else expired / invalid / rollback suspected
    D-->>D: limited mode, ask to go online and renew
  end
```

Stated limitation (CLAUDE.md §7): offline enforcement on user-controlled hardware cannot be made tamper-proof; a cancelled subscription reaches an offline device only after its licence expires.

### 6.5 Update

```mermaid
sequenceDiagram
  participant D as Desktop app
  participant O as Object storage
  D->>O: fetch update metadata (when online)
  O-->>D: version, URL, signature
  D->>O: download package
  D->>D: verify package signature (Tauri updater key)
  D->>D: install on restart, keeping user libraries and licence
```

## 7. Deployment (initial, low cost)

```mermaid
flowchart LR
  subgraph PC["Owner's PC"]
    J["Jenkins controller<br/>Docker :8099"]
    AG["Windows agent<br/>Node, Python, Rust, signing"]
  end
  subgraph Cloud
    CF["Cloudflare Pages<br/>website"]
    R2[("Cloudflare R2<br/>installers, updates")]
    API["API + worker<br/>Render or Fly"]
    PG[("Managed PostgreSQL")]
  end
  GH["GitHub private repo"] --> J --> AG
  AG -- "deploy website" --> CF
  AG -- "publish signed installers" --> R2
  AG -- "deploy API image" --> API
  API --> PG
```

Hosting providers are pending decisions (CLAUDE.md §4.1); this shape stays the same whichever is chosen. Environments: **development** (local Docker Compose), **staging**, **production** — separate databases, keys and Razorpay test/live modes.

> **Until launch (ADR-0013):** only the PC part of this diagram exists. The cloud boxes are created at launch (Step 12). Until then, staging-like testing uses the production build with PostgreSQL and Mailpit in Docker on the PC.

## 8. Cross-cutting concerns

| Concern                  | Approach                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Security**             | HTTPS; Argon2id; JWT access + rotating refresh tokens (httpOnly cookies on web; DPAPI-protected on desktop); server-side authorisation; rate limits; input validation (Pydantic, Zod/TS types, Rust types); Tauri permission allow-list; Content Security Policy in the app; signed updates; secrets in a secret store; dependency and secret scanning in CI. |
| **Errors**               | Typed errors per layer; one handler per app (FastAPI exception handlers → consistent JSON error shape; React error boundary; Rust `Result`); user-facing messages are plain and safe.                                                                                                                                                                         |
| **Logging & monitoring** | Structured JSON logs (no secrets/PII); Sentry for API and (opt-in) desktop crashes; health endpoints; uptime alerts; payment/webhook failure alerts.                                                                                                                                                                                                          |
| **Configuration**        | Environment variables per environment; no config secrets in the repo; desktop build-time public key and update endpoint.                                                                                                                                                                                                                                      |
| **Testing**              | Unit (Vitest, pytest, Rust), integration (API + DB, storage), end-to-end (Playwright: website; desktop UI flows), Razorpay sandbox, offline-licence matrix, performance checks on the reference laptop.                                                                                                                                                       |
| **Accessibility & i18n** | Keyboard-first, AA contrast (ADR-0004); English only in 1.0, text kept in one place per app for later translation.                                                                                                                                                                                                                                            |
| **AI-readiness**         | `AIService` interface in the desktop domain layer with no implementation in 1.0; future providers (local ONNX, sidecar, cloud via API) plug in behind it, gated by entitlements.                                                                                                                                                                              |

## 9. Open items affecting design

| Item                                                                          | Where it's settled                                                   |
| ----------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| Hosting, domain, email provider, job queue, code-signing route, yearly prices | Pending decisions (CLAUDE.md §4.1), asked when their step is planned |
| Q3 importer for prototype subjects; Q4 default library location               | Desktop LLD (Step 6)                                                 |
| Q5–Q8 dark mode, board colours, drawing colours, reading font                 | Design tokens (Step 4)                                               |
| Q9 Basic vs Pro features                                                      | Before payments (Step 7)                                             |
