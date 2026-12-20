# Developer setup

How to get the Notes Harbour repository running on a Windows PC. App-specific setup (website, API, desktop) is added to this page in the step that creates each app.

## Prerequisites

| Tool                       | Version                                                                                 | Check                                     |
| -------------------------- | --------------------------------------------------------------------------------------- | ----------------------------------------- |
| Git                        | 2.45+                                                                                   | `git --version`                           |
| Node.js                    | **24 LTS** (the website build needs 22.22+; use PowerShell, where Node 24 is installed) | `node --version`                          |
| Microsoft Edge             | any current version (browser tests use it; nothing is downloaded)                       | —                                         |
| pnpm                       | 10.x (pinned in `package.json` → `packageManager`)                                      | `pnpm --version`                          |
| Python                     | 3.12                                                                                    | `python --version`                        |
| Java                       | 17+ (for the Jenkins agent)                                                             | `java -version`                           |
| Docker Desktop             | with WSL 2                                                                              | `docker info`                             |
| GitHub CLI                 | 2.x                                                                                     | `gh --version`, then `gh auth login` once |
| Rust + Tauri prerequisites | added in Step 6                                                                         | —                                         |

## First time

```powershell
git clone https://github.com/<your-github-user>/notes-harbour.git
cd notes-harbour

# JavaScript tooling (Prettier, ESLint, TypeScript)
pnpm install

# Python tooling in a repo-local environment (never in your main Python)
python -m venv .venv-tools
.venv-tools\Scripts\python.exe -m pip install -r requirements-tools.txt

# Git hooks: run the checks automatically on every commit
.venv-tools\Scripts\pre-commit.exe install
```

## Everyday commands

| Command                                              | What it does                                          |
| ---------------------------------------------------- | ----------------------------------------------------- |
| `pnpm format`                                        | format all files with Prettier                        |
| `pnpm format:check`                                  | check formatting without changing files               |
| `pnpm lint`                                          | ESLint over all TypeScript/JavaScript                 |
| `pnpm test`                                          | run every workspace's tests                           |
| `.venv-tools\Scripts\pre-commit.exe run --all-files` | run every commit check on the whole repo (same as CI) |

## Website (`apps/website`)

Design: [website LLD](lld/website-lld.md). Run these in **PowerShell** from the repo root:

| Command                                                                | What it does                                                                                                                                                  |
| ---------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `pnpm --filter @notes-harbour/website dev`                             | local preview with live reload at **http://localhost:5180**                                                                                                   |
| `pnpm --filter @notes-harbour/website typecheck`                       | TypeScript check (also generates route types)                                                                                                                 |
| `pnpm --filter @notes-harbour/website test`                            | unit tests (Vitest)                                                                                                                                           |
| `pnpm --filter @notes-harbour/website build`                           | production build → `apps/website/build/client`, then postbuild + **check-build** (fails if not production-ready)                                              |
| `pnpm --filter @notes-harbour/website e2e`                             | builds the site for the tests, then runs the browser + accessibility tests on Edge (site on 5181, a test API on 8001, emails via Mailpit). Needs `pnpm db:up` |
| `pnpm --filter @notes-harbour/website e2e -- --no-build --last-failed` | rerun only the tests that failed last time, without rebuilding                                                                                                |
| `pnpm --filter @notes-harbour/website screenshots`                     | light/dark, desktop/phone screenshots → `docs/design/website-screenshots/`                                                                                    |

Build settings: `SITE_URL` (empty = the domain in `site.config.ts`), `NOINDEX` (`true` on staging) and `API_URL` (empty = the local API at http://localhost:8000); see `apps/website/.env.example`.

**Tip:** the browser tests open a real Edge. On a busy PC (many browser tabs, several VS Code windows) Edge can take minutes to start and tests time out. Close heavy apps first, or rerun the failed ones with `--last-failed`.

**UI rule (`CLAUDE.md` §2):** for UI changes the owner reviews the look on localhost **before** tests and builds are run.

## Backend (`services/api`)

Design: [API LLD](lld/api-lld.md). Everything runs on this PC (ADR-0013); the full guide is the [local backend runbook](runbooks/local-backend.md). **Docker Desktop must be running.**

| Command                                       | What it does                                                                   |
| --------------------------------------------- | ------------------------------------------------------------------------------ |
| `pnpm api:setup`                              | first time: creates `services\api\.env` (random secret) and installs libraries |
| `pnpm db:up` / `pnpm db:down`                 | start / stop PostgreSQL (port **5433**) and Mailpit (http://localhost:8025)    |
| `pnpm api:migrate`                            | bring the database up to date                                                  |
| `pnpm api:dev`                                | API at **http://localhost:8000** (interactive docs at `/docs`), auto-reload    |
| `pnpm api:check`                              | Ruff (style) + mypy (types)                                                    |
| `pnpm api:test`                               | all API tests with coverage (uses the separate `notes_harbour_test` database)  |
| `pnpm api:openapi`                            | rewrite `docs/api/openapi.json` after changing the API                         |
| `pnpm api:create-admin -- --email … --name …` | make an admin account                                                          |

Your own PostgreSQL service (port 5432) is never used.

## What the commit checks do

Trailing whitespace and end-of-file fixes · mixed line endings · YAML/JSON/TOML validity · merge-conflict markers · files over 1 MB · **private keys** · **secrets** (detect-secrets with `.secrets.baseline`) · Ruff lint and format for Python · Prettier for Markdown, JSON, YAML, JS/TS, CSS, HTML.

If a check changes files (formatting), `git add` them and commit again. If detect-secrets flags a **false positive**, review it, then update the baseline: `.venv-tools\Scripts\detect-secrets.exe scan --baseline .secrets.baseline` and commit the baseline. **Never** commit a real secret — use git-ignored files (`.env`, `infra/jenkins/secrets/`) or a secret store.

## Conventions

- Rules: `CLAUDE.md` (coding rules §6, documentation §8).
- Branches, commits and pull requests: ADR-0008 (Conventional Commits).
- Line endings: LF (`.gitattributes`); Windows scripts keep CRLF.

## CI

Jenkins on this PC builds every push to `main`: see [runbooks/jenkins.md](runbooks/jenkins.md). Website deploys to Cloudflare Pages staging: [runbooks/website-deploy.md](runbooks/website-deploy.md).
