# Runbook: local backend (API, database, emails)

- **Design:** ADR-0013 (local only until launch), ADR-0014 (sign-in), [API LLD](../lld/api-lld.md).
- **What runs where:** everything runs on this PC. Nothing is online.

| Part             | Address                                 | Started by                                 |
| ---------------- | --------------------------------------- | ------------------------------------------ |
| API              | http://localhost:8000 (docs at `/docs`) | `pnpm api:dev`                             |
| PostgreSQL 17    | `127.0.0.1:5433` (user `notes`)         | `pnpm db:up` (Docker)                      |
| Mailpit (emails) | http://localhost:8025                   | `pnpm db:up` (Docker)                      |
| Website          | http://localhost:5180                   | `pnpm --filter @notes-harbour/website dev` |

> **Your own PostgreSQL 17 service on port 5432 is never used or changed.** The project database runs in Docker on **5433**.

All commands below run in PowerShell from the `notes-harbour` folder. **Docker Desktop must be running.**

## 1. First time only

```powershell
.venv-tools\Scripts\python.exe -m pip install -r requirements-tools.txt   # tools, including uv
pnpm api:setup     # creates services\api\.env with a new random secret, installs the API's libraries
pnpm db:up         # starts PostgreSQL + Mailpit (downloads them the first time, ~120 MB)
pnpm api:migrate   # creates the tables
pnpm api:create-admin -- --email you@example.com --name "Your Name"   # asks for a password twice
```

`services\api\.env` holds your local secret. It's git-ignored; never share or commit it.

## 2. Every day

```powershell
pnpm db:up         # if Docker was restarted (the containers also restart by themselves)
pnpm api:dev       # API with auto-reload; stop it with Ctrl+C
```

Then open http://localhost:8000/docs to try each endpoint, or use the website.

## 3. Reading emails

Every email the API sends (verification, password reset, …) lands in **Mailpit at http://localhost:8025**. Nothing is really delivered. Click a message to see the HTML and text versions and the links.

## 4. Checks and tests

```powershell
pnpm api:check     # Ruff (style) + mypy (types)
pnpm api:test      # all API tests with coverage (needs `pnpm db:up`)
pnpm api:openapi   # after changing the API: rewrites docs\api\openapi.json (commit it)
```

The tests use a separate database, `notes_harbour_test`, so they never touch your local data.

## 5. Changing the database

1. Change or add a model in `services/api/app/modules/<module>/models.py`. If it's a new module, also import it in `app/models.py`.
2. Draft a migration from the `services\api` folder:
   ```powershell
   ..\..\.venv-tools\Scripts\uv.exe run alembic revision --autogenerate --rev-id 0002 -m "what changes"
   ```
3. **Read and fix the draft**, and make sure `downgrade` works (rules: [er-diagram.md §4](../data/er-diagram.md#4-migration-rules)).
4. Run `pnpm api:migrate`, then `pnpm api:test`.

## 6. Stopping and resetting

| Goal                                      | Command                                                                                            |
| ----------------------------------------- | -------------------------------------------------------------------------------------------------- |
| Stop the containers (data kept)           | `pnpm db:down`                                                                                     |
| **Delete all local data** and start empty | `docker compose -f infra/dev/docker-compose.yml down -v`, then `pnpm db:up` and `pnpm api:migrate` |
| Clear the Mailpit inbox                   | the "Delete all" button at http://localhost:8025                                                   |

## 7. The API as a container (optional)

To check the production-style image:

```powershell
docker compose -f infra/dev/docker-compose.yml --profile full up -d --build
```

It runs on port 8000, so stop `pnpm api:dev` first. It uses the secret from `services\api\.env`.

## 8. Troubleshooting

| Symptom                                                                                                                                                                        | Cause and fix                                                                                                                |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------- |
| `JWT_SECRET must be at least 32 characters` at start                                                                                                                           | `services\api\.env` is missing or still has the example value: run `pnpm api:setup`.                                         |
| `connection refused` on port 5433 (or every database call takes ~2 s: use `127.0.0.1`, not `localhost`, in `DATABASE_URL`), or tests stop with "test database isn't reachable" | Docker Desktop isn't running, or the containers are stopped: start Docker Desktop, then `pnpm db:up`.                        |
| `port is already allocated` for 8025, 1025 or 5433                                                                                                                             | Another program uses that port. Find it with `Get-NetTCPConnection -LocalPort 8025`. Never stop your own PostgreSQL on 5432. |
| No email in Mailpit                                                                                                                                                            | Is Mailpit running (`docker compose -f infra/dev/docker-compose.yml ps`)? Check the API log for `email failed`.              |
| The website says it can't reach the server                                                                                                                                     | Is `pnpm api:dev` running? Is `WEBSITE_ORIGIN` in `.env` exactly `http://localhost:5180`?                                    |
| `uv is missing`                                                                                                                                                                | Install the tools (section 1, first line).                                                                                   |
| The contract test fails ("The API changed")                                                                                                                                    | Run `pnpm api:openapi` and commit `docs/api/openapi.json`.                                                                   |
| Too many sign-in attempts (429) while testing                                                                                                                                  | Rate limits are in memory: restart `pnpm api:dev` to reset them.                                                             |
