# 0009. Hosting: static website and portal on Cloudflare Pages; Neon PostgreSQL

- **Status:** Accepted
- **Date:** 2026-12-14
- **Deciders:** Owner

## Context

The website (marketing pages) and the portal (account pages) are React apps (ADR-0003). The backend API and its database come in Step 5. Hosting must be cheap before launch, low-maintenance for a solo developer, fast in India, and secure. The owner asked to compare a server against serverless for the website, and managed against self-hosted PostgreSQL, and chose among Render, Neon and Supabase for the database.

## Decision

| Part                       | Hosting                                                                                                                                     | Type                       |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------- |
| **Website and portal**     | **Cloudflare Pages** (free) — static files on a global CDN; staging on `*.pages.dev` with `noindex`; production on the owner's domain later | **serverless / static**    |
| **Database**               | **Neon** managed PostgreSQL, free tier now (branches for development and staging); production plan chosen at launch                         | managed                    |
| **API + worker**           | a managed container host, chosen in Step 5                                                                                                  | managed server (always on) |
| **Installers and updates** | Cloudflare R2 (Step 9)                                                                                                                      | object storage             |

The portal's pages are static too: they contain no data. **Login and all private data go through the API** (secure cookies, CSRF protection, server-side authorisation), so static hosting doesn't weaken security.

## Alternatives considered

| Option                                     | Why not chosen                                                                                                                                                                    |
| ------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A server (VM or container) for the website | Costs money, needs patching and monitoring, slower worldwide, can be overloaded — and nothing on our pages needs per-request server code.                                         |
| Self-hosted PostgreSQL on a VM             | We would own backups, restore tests, security patches, upgrades and outages; payments and licences live here, so the risk is too high for the small saving.                       |
| **Supabase** (free)                        | Free projects are **paused after 1 week without activity** (bad for a quiet staging database), 500 MB, and it bundles auth/storage/realtime the FastAPI backend already provides. |
| **Render Postgres** (free)                 | Free databases **expire after 30 days** and are deleted 14 days later; no backups; one per account.                                                                               |
| Neon (free) — **chosen**                   | Doesn't expire; scales to zero when idle (first query after 5 idle minutes is slightly slower); free branches for dev/staging; standard PostgreSQL, easy to move later.           |

Free-tier facts checked on 2026-12-14 against the providers' own pages (Render docs and changelog, Neon pricing and FAQ, Supabase pricing and pausing FAQ); limits change, so re-check before production.

## Consequences

- **Website: no server cost, no maintenance**, instant rollbacks, global speed. Security headers are set with a Cloudflare `_headers` file.
- Small server-side needs (redirects, headers) can use Cloudflare Pages Functions later without a server.
- **Neon cold start:** the first query after idle may take a moment — acceptable for staging and licence activation; production may use an always-on plan.
- Deployment from Jenkins uses Cloudflare's `wrangler` tool with an API token stored only in Jenkins credentials.
- Cost now: ₹0 for website and database.
