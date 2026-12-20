# Backend API (`services/api`)

Python 3.12 + FastAPI modular monolith over PostgreSQL (ADR-0001, ADR-0014). Step 5 built accounts and sign-in; plans and payments (Step 7), licences (Step 8), releases (Step 9) and admin (Step 10) are added as new modules.

- **Design:** [API LLD](../../docs/lld/api-lld.md) · [ER diagram](../../docs/data/er-diagram.md) · [API contract](../../docs/api/auth-api.md) · [test plan](../../docs/testing/api-test-plan.md)
- **Run it:** [local backend runbook](../../docs/runbooks/local-backend.md). In short: `pnpm api:setup`, `pnpm db:up`, `pnpm api:migrate`, `pnpm api:dev` → http://localhost:8000/docs

## Where things are

| Path                   | What                                                                                                                                                          |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `app/main.py`          | builds the app: middleware, routes, error handlers                                                                                                            |
| `app/core/`            | shared building blocks: settings, database, errors, messages, logging, clock, rate limits, CSRF, security                                                     |
| `app/modules/<name>/`  | one business area each: `router.py` (HTTP) → `service.py` (rules) → `repository.py` (queries) + `models.py` (tables) + `schemas.py` (request/response shapes) |
| `app/cli.py`           | `create-admin`, `export-openapi`                                                                                                                              |
| `migrations/versions/` | database changes, one file each (Alembic)                                                                                                                     |
| `tests/unit/`          | pure logic, no database                                                                                                                                       |
| `tests/integration/`   | real HTTP calls against a real test database                                                                                                                  |

## Adding a feature (the usual path)

1. Request and response shapes go in `schemas.py`, and user-facing texts in `app/core/messages.py`.
2. Rules go in the module's `service.py`, which commits at the end of each change.
3. A thin route goes in `router.py`, plus a migration if the tables change ([runbook §5](../../docs/runbooks/local-backend.md#5-changing-the-database)).
4. Write tests, then run `pnpm api:check`, `pnpm api:test` and `pnpm api:openapi`, and commit `docs/api/openapi.json`.
