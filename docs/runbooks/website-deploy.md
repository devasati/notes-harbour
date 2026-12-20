# Runbook: website deploy (Cloudflare Pages)

> **Not in use until launch (ADR-0013, 2026-12-19).** Nothing is hosted before the product is ready. The Jenkins **Deploy: staging** stage skips itself while the Cloudflare token is empty. Follow this runbook only when preparing the launch (Step 12).

- **Design:** ADR-0009 (hosting), [website LLD](../lld/website-lld.md) §12.
- **What deploys:** Jenkins builds the website on every push to `main`. The **Deploy: staging** stage uploads the static files (`apps/website/build/client`) to **Cloudflare Pages**, project `notes-harbour`, branch `staging`.
- **Staging address:** **https://staging.notes-harbour.pages.dev**. It's hidden from search engines (`NOINDEX=true`).
- **Production:** comes later, at launch, with your real domain.

| Item                  | Value                                                                                                                    |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------ |
| Cloudflare product    | Pages (free plan: unlimited static requests, 500 builds/month; we upload ready-made files, so Cloudflare builds nothing) |
| Project               | `notes-harbour`                                                                                                          |
| Staging branch        | `staging` → `staging.notes-harbour.pages.dev`                                                                            |
| Secrets (git-ignored) | `infra/jenkins/secrets/cloudflare-api-token`, `infra/jenkins/secrets/cloudflare-account-id`                              |
| Jenkins credentials   | `cloudflare-api-token`, `cloudflare-account-id` (secret text, from `infra/jenkins/casc.yaml`)                            |

## 1. One-time setup (about 10 minutes)

Never paste the token into chat, issues, commits or screenshots.

1. **Create a free account:** go to https://dash.cloudflare.com/sign-up, then verify your email.
2. **Find your Account ID:** in the dashboard, open **Workers & Pages** (left menu). Your **Account ID** is shown on the right side of the overview, with a copy button. If you can't see it there, it's also in the address bar: `dash.cloudflare.com/<ACCOUNT ID>/…`.
3. **Create the Pages project:**
   1. In **Workers & Pages**, click **Create** → **Pages** tab → **Use direct upload** (sometimes labelled "Upload assets").
   2. **Project name:** `notes-harbour` → **Create project**.
   3. When it asks for files, upload the folder `apps/website/build/client`. It exists after `pnpm --filter @notes-harbour/website build`. This first upload just creates the project; Jenkins does every later deploy.
   4. **Check the address Cloudflare gives you.** If it's `notes-harbour.pages.dev`, all good. If the name was taken, Cloudflare adds letters (e.g. `notes-harbour-4xk.pages.dev`). In that case, tell me the address and I'll update the staging URL in the `Jenkinsfile`.
4. **Create the API token (deploy permission only):**
   1. Click the person icon (top right) → **My Profile** → **API Tokens** → **Create Token** → **Custom token** → **Get started**.
   2. **Token name:** `jenkins-notes-harbour-pages`.
   3. **Permissions:** `Account` → `Cloudflare Pages` → `Edit`. Nothing else.
   4. **Account Resources:** `Include` → your account.
   5. **TTL** (optional): an end date about a year ahead.
   6. **Continue to summary** → **Create Token** → **copy the token.** It's shown only once.
5. **Save both values for Jenkins** (with Notepad, so there are no extra characters):
   1. Open `infra\jenkins\secrets\cloudflare-api-token`, paste the **token** as the only line, save.
   2. Open `infra\jenkins\secrets\cloudflare-account-id`, paste the **Account ID** as the only line, save.
6. **Restart Jenkins** so it loads the credentials and the new JUnit plugin. From the repo root in PowerShell:
   ```powershell
   docker compose -f infra/jenkins/docker-compose.yml up -d --build
   ```
   Then reconnect the agent if needed: `.\infra\jenkins\start-agent.ps1`.
7. **Deploy:** push to `main` (or click **Build Now** on `notes-harbour`). In the build, the **Deploy: staging** stage should end with a line like `✨ Deployment complete! … https://<id>.notes-harbour.pages.dev`. Open **https://staging.notes-harbour.pages.dev**.

## 2. Everyday

| Task                   | How                                                                                                                                                   |
| ---------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| Deploy a change        | push to `main`; Jenkins tests, builds and deploys staging automatically                                                                               |
| See what's live        | Cloudflare dashboard → Workers & Pages → `notes-harbour` → **Deployments** (each has its own preview link)                                            |
| Roll back staging      | Deployments → pick the last good `staging` deployment → **⋯** → **Rollback to this deployment** (or rerun the matching Jenkins build)                 |
| Check security headers | in a browser on the staging site: DevTools → Network → the page → Response Headers (CSP, HSTS…), or `curl -I https://staging.notes-harbour.pages.dev` |
| Pause deploys          | empty `cloudflare-api-token` and restart Jenkins; the stage then prints "Deploy skipped"                                                              |

## 3. Rotate the token (yearly, or immediately if exposed)

1. Cloudflare → My Profile → API Tokens → create a new token, as in step 4.
2. Replace the contents of `infra/jenkins/secrets/cloudflare-api-token` and restart Jenkins (step 6).
3. Run a build to confirm the deploy works, then **delete the old token** in Cloudflare.

## 4. Troubleshooting

| Symptom                                         | Fix                                                                                            |
| ----------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `Deploy skipped: Cloudflare not configured yet` | The token file is empty, or Jenkins wasn't restarted after you filled it.                      |
| `Authentication error` / `10000`                | Wrong or expired token, or the token lacks **Cloudflare Pages: Edit** → create a new one (§3). |
| `Project not found`                             | The project name isn't exactly `notes-harbour`, or the wrong Account ID → check steps 2–3.     |
| Staging shows an old version                    | Check the build ran on `main` and the deploy stage passed; hard-refresh (Ctrl + F5).           |
| Browser tests time out in Jenkins               | The PC is busy; close heavy apps and rebuild. (The deploy runs only after the tests pass.)     |

## 5. Security notes

- The token can **only** deploy Pages projects in this account: no DNS, billing or other access.
- It lives only in the git-ignored secrets folder and Jenkins credentials (masked in logs). detect-secrets in the commit checks blocks accidental commits.
- Staging is public but hidden from search engines. The forms send no data (design only), so nothing sensitive is exposed.
