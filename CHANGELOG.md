# Changelog

All notable changes to Notes Harbour are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/) (ADR-0008).

## [Unreleased]

### Added

- Project rulebook (`CLAUDE.md`), decision records ADR-0001–0008, prototype audit, charter, requirements and HLD v1.
- Monorepo skeleton, code-quality tooling (pre-commit, Prettier, ESLint, Ruff, secret detection) and the first Jenkins pipeline.
- Rule: announce every action to the owner before doing it (`CLAUDE.md` §2). Step 3 (foundation) complete: Jenkins CI running, first build green.
- **Product website (Step 4):**
  - **The site:** a single scrolling page (hero, features, how it works, pricing with Monthly/Yearly, FAQ with contact, download for Windows and macOS (coming soon), system requirements per OS), in light and dark, responsive from 360 px to large screens.
  - **Account pages (design only, no data sent):** Sign in, and Create account with an interactive pull-cord lamp.
  - **Shared package:** design tokens (light/dark, brand, glows, lamp palette), site settings and plans/prices data, reusable by the desktop app.
  - **Tests and checks:** 16 unit tests, production build checks (pre-rendered text, noindex rules, sitemap, CSP hashes), browser and accessibility tests on Edge (desktop + phone, light + dark, 7 screen widths), screenshots of every page.
  - **Security headers:** a strict Content-Security-Policy with script hashes, HSTS and more.
  - **Jenkins:** website stages (type check, build, browser tests) and a Cloudflare Pages staging deploy (enabled once the Cloudflare token is added).
- Decision records ADR-0009 (hosting), ADR-0010 (plans), ADR-0011 (design system), ADR-0012 (site settings).
- **Backend foundation (Step 5):**
  - **API (`services/api`):** FastAPI modular monolith with accounts and sign-in: create account (no account guessing), confirm email, sign in ("Remember me" = 30 days, otherwise up to 12 hours), quiet renewal with rotating refresh tokens and stolen-token detection, sign out, forgot and reset password (signs out everywhere), the signed-in user, an admin-only user list, health checks.
  - **Security:** httpOnly cookies, CSRF double submit, CORS for the website only, Argon2id passwords, single-use hashed email links (24 h / 1 h), rate limits, an append-only audit log, structured JSON logs without secrets.
  - **Database:** PostgreSQL 17 with Alembic migrations (users, sessions, one-time tokens, audit events).
  - **Local services:** Docker Compose with PostgreSQL (port 5433) and Mailpit (http://localhost:8025) catching every email; nothing is hosted until launch (ADR-0013).
  - **Website account pages now work:** Sign in and Create account call the API. New pages: Confirm email, Forgot password, Reset password and Account. The header shows "Account" when signed in.
  - **Shared API contract:** `docs/api/openapi.json`, exported from the code; the website's TypeScript types are generated from it.
  - **Tests:** 92 API tests (98 % coverage) against a real database; 34 unit tests; browser tests for the full account journey with a test API and Mailpit.
  - **Jenkins:** its own PostgreSQL and Mailpit for each build, plus API stages (checks, tests, security scan with pip-audit).
  - **Commands:** `pnpm api:setup`, `db:up`, `api:migrate`, `api:dev`, `api:check`, `api:test`, `api:openapi`, `api:create-admin`.
- Decision records ADR-0013 (local-only development until launch) and ADR-0014 (backend foundation and sign-in design); requirement NFR-14 (target scale).
- Rules: ask Free/Basic/Pro for every feature; the owner reviews UI on localhost before tests and builds (`CLAUDE.md` §2).

### Changed

- Account pages: the background behind the card now uses the main page's theme glows, and the card has the theme shadow. The off-brand greens are removed.
- Glow and shadow tokens now reference named brand colour channels (`--brand-brown-rgb`, `--brand-sage-olive-rgb`, `--shade-warm-rgb`).

### Fixed

- Website: signed-in visitors no longer see "Sign in" flash in the header before it changes to "Account".
- API: every database connection on Windows took about 2 seconds, because `localhost` was tried as IPv6 first. Local addresses now use `127.0.0.1`.
- Website: the pricing cards were 2 px wider than the screen on 360 px phones, which caused sideways scrolling (found by the browser tests).

- Jenkins agent script: decode the agent details before reading them as XML (failed on Windows PowerShell 5.1).
