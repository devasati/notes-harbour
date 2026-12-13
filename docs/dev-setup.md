# Developer setup

How to get the Notes Harbour repository running on a Windows PC. App-specific setup (website, API, desktop) is added to this page in the step that creates each app.

## Prerequisites

| Tool                       | Version                                            | Check                                     |
| -------------------------- | -------------------------------------------------- | ----------------------------------------- |
| Git                        | 2.45+                                              | `git --version`                           |
| Node.js                    | 22 LTS (22.13+ recommended)                        | `node --version`                          |
| pnpm                       | 10.x (pinned in `package.json` → `packageManager`) | `pnpm --version`                          |
| Python                     | 3.12                                               | `python --version`                        |
| Java                       | 17+ (for the Jenkins agent)                        | `java -version`                           |
| Docker Desktop             | with WSL 2                                         | `docker info`                             |
| GitHub CLI                 | 2.x                                                | `gh --version`, then `gh auth login` once |
| Rust + Tauri prerequisites | added in Step 6                                    | —                                         |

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

## What the commit checks do

Trailing whitespace and end-of-file fixes · mixed line endings · YAML/JSON/TOML validity · merge-conflict markers · files over 1 MB · **private keys** · **secrets** (detect-secrets with `.secrets.baseline`) · Ruff lint and format for Python · Prettier for Markdown, JSON, YAML, JS/TS, CSS, HTML.

If a check changes files (formatting), `git add` them and commit again. If detect-secrets flags a **false positive**, review it, then update the baseline: `.venv-tools\Scripts\detect-secrets.exe scan --baseline .secrets.baseline` and commit the baseline. **Never** commit a real secret — use git-ignored files (`.env`, `infra/jenkins/secrets/`) or a secret store.

## Conventions

- Rules: `CLAUDE.md` (coding rules §6, documentation §8).
- Branches, commits and pull requests: ADR-0008 (Conventional Commits).
- Line endings: LF (`.gitattributes`); Windows scripts keep CRLF.

## CI

Jenkins on this PC builds every push to `main`: see [runbooks/jenkins.md](runbooks/jenkins.md).
