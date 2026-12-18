# Runbook: Jenkins (CI/CD on the owner's PC)

Design: ADR-0007. Configuration lives in `infra/jenkins/` (Dockerfile, `plugins.txt`, `casc.yaml`, `docker-compose.yml`). Manual changes in the Jenkins UI are overwritten on restart — change the files instead.

**Status (2026-12-14):** running on the owner's PC; agent `windows-pc` connected; build #1 of `notes-harbour` finished with SUCCESS. **Planned improvement:** run the agent as a Windows service so no window has to stay open (to be planned when builds become frequent).

| Item                  | Value                                                                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Web UI                | http://localhost:8099 (only reachable from this PC)                                                                                               |
| Login                 | user `admin`, password in `infra/jenkins/secrets/admin-password`                                                                                  |
| Agent                 | `windows-pc` (label `windows`), work folder `C:\jenkins-agent`                                                                                    |
| Pipeline job          | `notes-harbour` → `Jenkinsfile` on `main`, polls GitHub every 5 minutes                                                                           |
| Secrets (git-ignored) | `infra/jenkins/secrets/admin-password`, `github-token`, `cloudflare-api-token`, `cloudflare-account-id`, and `infra/jenkins/.env`                 |
| Pipeline stages       | Tools → Install → Quality checks → Tests → Security → **Website: typecheck → Website: build → Website: browser tests → Deploy: staging** (Step 4) |

**Website stages (Step 4):**

- **Browser tests** run on this PC's Microsoft Edge, and Jenkins shows their report (the JUnit plugin). They are slow when the PC is busy: the pipeline timeout is 60 minutes.
- **Deploy: staging** runs only for `main`, and only when the Cloudflare secret files are filled in; otherwise it's skipped and the build stays green. Setup: [website-deploy.md](website-deploy.md).

## 1. One-time setup

1. **GitHub token for Jenkins:** github.com → Settings → Developer settings → Personal access tokens → **Fine-grained tokens** → Generate new token: name `jenkins-notes-harbour`; expiration 90 days or 1 year; **Only select repositories** → `notes-harbour`; Repository permissions → **Contents: Read-only**. Copy the token and save it as the only line of `infra/jenkins/secrets/github-token`. Never paste it into chat, issues or commits.
2. **Docker Desktop** must be running (`docker info` works).
3. Start Jenkins (PowerShell, from the repo root):
   ```powershell
   .\infra\jenkins\setup.ps1 -RepoUrl https://github.com/<your-github-user>/notes-harbour.git
   ```
   It creates a random admin password (first run only), writes `.env`, builds the image and starts the container.
4. Connect this PC as the build agent (keep the window open):
   ```powershell
   .\infra\jenkins\start-agent.ps1
   ```
5. Open http://localhost:8099 → `notes-harbour` → **Build Now** (or wait for the next poll).

## 2. Everyday

| Task                             | How                                                                                                                   |
| -------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| Start / stop Jenkins             | `docker compose -f infra/jenkins/docker-compose.yml start` / `stop`                                                   |
| Connect the agent after a reboot | `.\infra\jenkins\start-agent.ps1`                                                                                     |
| See why a build failed           | job → build → **Console Output**; artefacts → `reports/`                                                              |
| Change plugins or configuration  | edit `plugins.txt` / `casc.yaml`, then `docker compose -f infra/jenkins/docker-compose.yml up -d --build`             |
| Rotate the GitHub token          | create a new token, replace `secrets/github-token`, rebuild/restart (`up -d --build`), revoke the old token on GitHub |
| Change the admin password        | edit `secrets/admin-password`, restart the container                                                                  |

## 3. Troubleshooting

| Symptom                                                           | Fix                                                                                                                                                                                                       |
| ----------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `docker compose` fails / "Docker Desktop is unable to start"      | Quit Docker Desktop, run `wsl --shutdown`, start Docker Desktop again; check WSL 2 is installed (`wsl --status`).                                                                                         |
| Jenkins page doesn't load                                         | `docker compose -f infra/jenkins/docker-compose.yml logs -f`; first start downloads plugins (~1 minute).                                                                                                  |
| Configuration error on start                                      | The log names the line in `casc.yaml`; also check both secret files exist and aren't empty.                                                                                                               |
| Agent shows offline                                               | Run `start-agent.ps1` again; check `java -version` (17+).                                                                                                                                                 |
| Checkout fails (401/403)                                          | Token expired or lacks _Contents: Read-only_ on `notes-harbour`; replace it (see Rotate).                                                                                                                 |
| `pnpm` or `python` not found in a build                           | They must be on the PATH of the user running the agent; restart the agent window after installing tools.                                                                                                  |
| Install fails with `ENOENT` inside `node_modules`                 | The stage repairs itself (deletes `node_modules` and installs again). If it still fails, delete `C:\jenkins-agent\workspace\notes-harbour\node_modules` and rebuild.                                      |
| `start-agent.ps1`: "connection was closed unexpectedly"           | Jenkins was still starting (it needs ~35 s after `up -d`). Wait a minute and run `start-agent.ps1` again.                                                                                                 |
| **Security** stage unstable (yellow): "audit could not reach npm" | npm's audit service didn't answer, even with the retries in `.npmrc`. Rerun the build later; Dependabot keeps watching dependencies meanwhile. (Real high/critical vulnerabilities still fail the build.) |

## 4. Security notes

- The UI and agent port are bound to `127.0.0.1` (not reachable from the network).
- Builds run with the owner's Windows user rights on the agent: only build this repository.
- Secrets are only in git-ignored files and Jenkins credentials; the pipeline never prints them.
