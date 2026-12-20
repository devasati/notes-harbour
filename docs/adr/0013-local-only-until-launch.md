# 0013. Local-only development until launch

- **Status:** Accepted
- **Date:** 2026-12-19
- **Deciders:** Owner

## Context

ADR-0009 chose Cloudflare Pages for the website and Neon for the database, and Step 4 added a Jenkins stage that deploys the website to a Cloudflare staging address. The owner decided that **nothing should be hosted until the product is ready**: no public staging site, no cloud database, no API host and no email service before launch.

## Decision

- **Everything runs on the owner's PC until launch.**
  - Development and staging-like testing use **Docker Compose** with PostgreSQL and a local mail catcher (Mailpit).
  - CI runs in **Jenkins on the PC** (ADR-0007).
- The Jenkins **Deploy: staging** stage stays in the `Jenkinsfile`. It **skips itself** while the Cloudflare token is empty, so it's ready for launch without being used now.
- **ADR-0009 still holds for launch:** Cloudflare Pages and Neon remain the plan. Nothing is created in those services yet.
- **These decisions move from "Step 5" to "before launch":**
  - the API container host (Render or Fly.io)
  - the email provider (Resend or AWS SES)
- **"Staging-like environment"** in the definition of done (CLAUDE.md §2) means, until launch, the **production build running locally**:
  - the pre-rendered website served by `e2e/serve.mjs`, which mimics Cloudflare Pages
  - the API with real PostgreSQL in Docker

## Alternatives considered

| Option                                         | Why not chosen                                                                                      |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------- |
| Keep the Cloudflare staging site (ADR-0009)    | Owner's choice: no public presence before the product is ready.                                     |
| Use Neon's free tier for development           | Another account and an online dependency for no benefit while everything is local.                  |
| Pick the API host and email provider in Step 5 | Not needed to build or test; the code uses adapters, so the choice is a configuration change later. |

## Consequences

- **₹0 running cost, nothing public, no accounts to manage** before launch.
- **All online behaviour is tested locally:** emails land in Mailpit at http://localhost:8025; the API runs at http://localhost:8000.
- **The launch step (Step 12) carries more first-time work:** Cloudflare, Neon, the API host, the email provider, the domain and DNS. The runbooks for these are written when the choices are made.
- **Local-only checks can't show some problems:** real HTTPS cookies across sub-domains, email deliverability (SPF/DKIM) and cold starts. These go on the launch checklist.
