# Architecture Decision Records (ADRs)

An ADR records one significant decision: the situation, what we chose, what we considered and rejected, and what follows from it. ADRs are never edited to change a decision; a new ADR **supersedes** the old one, and both stay in the history.

## When to write one

- Choosing or replacing a technology, service or provider.
- A design choice that is hard or costly to reverse (data model, security model, licensing, payment flow).
- Any decision the owner takes on a pending item (see `CLAUDE.md` section 4.1).

## Template

Copy this into `NNNN-short-title.md` (next free number, lowercase, hyphens).

```markdown
# NNNN. Title

- **Status:** Proposed | Accepted | Superseded by NNNN | Deprecated
- **Date:** YYYY-MM-DD
- **Deciders:** Owner (+ who proposed it)

## Context

What situation or requirement forces a decision? Constraints, forces, facts.

## Decision

What we decided, stated clearly.

## Alternatives considered

Each option, and why it was not chosen.

## Consequences

What becomes easier or harder; follow-up work; risks and how they are handled.
```

## Index

| #                                              | Title                                                                   | Status   | Date       |
| ---------------------------------------------- | ----------------------------------------------------------------------- | -------- | ---------- |
| [0001](0001-core-technology-stack.md)          | Core technology stack                                                   | Accepted | 2026-12-13 |
| [0002](0002-billing-interval.md)               | Billing interval: monthly and yearly                                    | Accepted | 2026-12-13 |
| [0003](0003-website-and-styling.md)            | Website and portal: React + FastAPI, plain CSS + design tokens          | Accepted | 2026-12-13 |
| [0004](0004-brand-colour-palette.md)           | Brand colour palette                                                    | Accepted | 2026-12-13 |
| [0005](0005-storage-model-hybrid.md)           | Storage model: Markdown files for pages, SQLite for app data            | Accepted | 2026-12-13 |
| [0006](0006-window-model.md)                   | Window model: one window, switch subjects                               | Accepted | 2026-12-13 |
| [0007](0007-cicd-jenkins-on-owner-pc.md)       | CI/CD: Jenkins in Docker on the owner's PC                              | Accepted | 2026-12-13 |
| [0008](0008-source-control-and-workflow.md)    | Source control and development workflow                                 | Accepted | 2026-12-13 |
| [0009](0009-hosting.md)                        | Hosting: static website and portal on Cloudflare Pages; Neon PostgreSQL | Accepted | 2026-12-14 |
| [0010](0010-plans-and-entitlements.md)         | Plans, prices and entitlements                                          | Accepted | 2026-12-14 |
| [0011](0011-design-system.md)                  | Design system: light and dark everywhere, fonts, drawing colours        | Accepted | 2026-12-14 |
| [0012](0012-site-settings-single-source.md)    | Site settings in one place (sample domain and support email)            | Accepted | 2026-12-14 |
| [0013](0013-local-only-until-launch.md)        | Local-only development until launch                                     | Accepted | 2026-12-19 |
| [0014](0014-backend-foundation-and-sign-in.md) | Backend foundation and sign-in design                                   | Accepted | 2026-12-19 |
