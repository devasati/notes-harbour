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
- Rules: ask Free/Basic/Pro for every feature; the owner reviews UI on localhost before tests and builds (`CLAUDE.md` §2).

### Fixed

- Website: the pricing cards were 2 px wider than the screen on 360 px phones, which caused sideways scrolling (found by the browser tests).

- Jenkins agent script: decode the agent details before reading them as XML (failed on Windows PowerShell 5.1).
