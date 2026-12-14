# Changelog

All notable changes to Notes Harbour are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/) (ADR-0008).

## [Unreleased]

### Added

- Project rulebook (`CLAUDE.md`), decision records ADR-0001–0008, prototype audit, charter, requirements and HLD v1.
- Monorepo skeleton, code-quality tooling (pre-commit, Prettier, ESLint, Ruff, secret detection) and the first Jenkins pipeline.
- Rule: announce every action to the owner before doing it (`CLAUDE.md` §2). Step 3 (foundation) complete: Jenkins CI running, first build green.

### Fixed

- Jenkins agent script: decode the agent details before reading them as XML (failed on Windows PowerShell 5.1).
