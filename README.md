# Notes Harbour

A private, offline-first notes workspace for Windows — rich study notes, whiteboards, A4 note sheets and annotated PDFs — plus its website, account portal and backend.

> **Status:** foundation stage (roadmap Step 3). No application code yet; see the roadmap in [CLAUDE.md](CLAUDE.md#10-roadmap).

## Repository layout

| Path                         | Contents                                                                                                                                                                                                                                                                |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`CLAUDE.md`](CLAUDE.md)     | Project rulebook: how we work, scope, tech decisions, coding and engineering rules, roadmap                                                                                                                                                                             |
| [`docs/`](docs/)             | [Charter](docs/charter.md) · [Requirements](docs/specs/requirements.md) · [HLD v1](docs/hld/hld-v1.md) · [Decision records](docs/adr/README.md) · [Prototype audit](docs/specs/prototype/README.md) · [Developer setup](docs/dev-setup.md) · [Runbooks](docs/runbooks/) |
| `apps/desktop/`              | The product: Tauri 2 desktop app (Step 6)                                                                                                                                                                                                                               |
| `apps/website/`              | Website and portal: React (Step 4)                                                                                                                                                                                                                                      |
| `services/api/`              | Backend: FastAPI (Step 5)                                                                                                                                                                                                                                               |
| `packages/shared/`           | Design tokens, shared components, types, API client                                                                                                                                                                                                                     |
| `infra/`                     | Jenkins and deployment configuration                                                                                                                                                                                                                                    |
| [`Jenkinsfile`](Jenkinsfile) | CI pipeline                                                                                                                                                                                                                                                             |

## Getting started

See [docs/dev-setup.md](docs/dev-setup.md).

## Licence

Proprietary — all rights reserved. See [LICENSE](LICENSE).
