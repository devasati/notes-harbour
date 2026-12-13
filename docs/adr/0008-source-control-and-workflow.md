# 0008. Source control and development workflow

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Owner

## Context

The project needs version history, an online backup, a place for the backlog, and a workflow that keeps `main` releasable (CLAUDE.md §6 Git rules).

## Decision

- **Repository:** one **private GitHub repository** `notes-harbour` (monorepo: desktop app, website, backend, shared code, infrastructure, docs).
- **Branches:** `main` is always releasable; work happens on short-lived branches `feat/…`, `fix/…`, `docs/…`, `chore/…`, `refactor/…`, `test/…`, merged through **pull requests** reviewed against the code-review checklist (CLAUDE.md §6).
- **Commits:** **Conventional Commits** (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`, `ci:`, `build:`), small and focused.
- **Versions:** Semantic Versioning per released app (`apps/desktop` drives product versions); `CHANGELOG.md` updated with each release.
- **Backlog:** GitHub **Issues**, with one **milestone per roadmap step** (CLAUDE.md §10).
- **Dependencies:** **Dependabot** version and security updates (free for private repos).
- **Secrets:** GitHub secret scanning is not free for private repositories, so secrets are caught **before commit** (pre-commit: private-key detection + **detect-secrets** with a reviewed baseline) and **in CI** (the `Jenkinsfile` runs the same pre-commit checks on every build). detect-secrets was chosen over gitleaks because it is pure Python (no Go toolchain to install on the agent).
- **Line endings:** LF everywhere (`.gitattributes`), UTF-8.

## Alternatives considered

| Option                                   | Why not chosen                                                            |
| ---------------------------------------- | ------------------------------------------------------------------------- |
| Local Git only                           | No backup, no Issues/Dependabot; Jenkins would need local file access.    |
| GitLab / Bitbucket                       | No advantage for this project; GitHub is where most tooling and help are. |
| Trunk-only commits without pull requests | Loses the review checkpoint the rules require.                            |

## Consequences

- The owner logs in to GitHub once on this PC (GitHub CLI); Claude can then create the repo, push, and manage issues and milestones.
- Branch protection on `main` (require pull request) is recommended once more than one person works on the repo; for a solo owner it's optional — revisit then.
