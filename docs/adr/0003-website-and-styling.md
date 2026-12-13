# 0003. Website and portal: React + FastAPI, plain CSS + design tokens

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Owner (proposed and discussed with Claude)

## Context

The website has two jobs:

1. **Public pages:** landing, features, pricing, FAQ, contact and legal pages. These must be fast and good for SEO, and they change rarely.
2. **Portal:** registration, login, email verification, password reset, account dashboard (subscription, licence, devices, downloads) and, for staff, the admin area. These are behind login, so SEO doesn't matter for them.

The backend is FastAPI (ADR-0001). The desktop app's UI is React + TypeScript (Tauri). The owner prefers not to use Tailwind, and asked whether Next.js was the right choice.

## Decision

- The website and portal are a **React + TypeScript** app built with **Vite** and **React Router**.
  - **Public pages are pre-rendered to static HTML at build time**, so they load fast and are fully visible to search engines.
  - The **portal** runs as a normal React app in the browser.
  - The build output is **static files**, hosted on a CDN (Cloudflare Pages planned; the final hosting choice is a pending decision). **No Node.js server in production**; Node is used only to build.
- **FastAPI** is the single backend: one versioned JSON API (`/api/v1/...`) for both the website and the desktop app.
- **Styling:** **plain CSS with design tokens**, one file of CSS variables (colours, spacing, typography, radii, shadows, motion) in `packages/shared`, **used by both the website and the desktop app** so they look like one brand. No CSS framework.
- **Shared code** (`packages/shared`): design tokens, common React components where useful, TypeScript types and the API client, used by both front ends.
- **Admin in 1.0:** **SQLAdmin**, an internal admin panel on the FastAPI service, protected by admin login and roles. React admin pages may replace or extend it in 1.1.
- **Login for the website:** website and API on the same site (for example `example.com` and `api.example.com`), using **httpOnly, Secure, SameSite cookies** plus **CSRF protection**. The exact design goes in the backend LLD. The desktop app uses its own token flow (backend LLD).

## Alternatives considered

| Option                      | Why not chosen                                                                                                                                                                                                                                                                                                                |
| --------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Next.js**                 | Its main strengths are server-side (per-request rendering, API routes, server components). With FastAPI as the backend, we'd either run a second backend (Node.js) to host, secure and monitor, or use static export, which turns most of those strengths off. Our few public pages are served just as well by pre-rendering. |
| **Tailwind CSS**            | Owner prefers plain CSS; design tokens shared with the desktop app give consistency without a framework.                                                                                                                                                                                                                      |
| **FastAPI + Jinja2 + HTMX** | Least setup and one service, but nothing is shared with the desktop app's React UI and rich interactivity is harder.                                                                                                                                                                                                          |
| **Astro + React**           | Excellent for content-heavy marketing sites; adds another framework for little gain at our size. Worth reconsidering if marketing grows into a large blog.                                                                                                                                                                    |
| **SvelteKit**               | A different UI framework from the desktop app (Svelte vs React).                                                                                                                                                                                                                                                              |
| **Django**                  | Would replace FastAPI (ADR-0001).                                                                                                                                                                                                                                                                                             |

## Consequences

- **One UI technology** (React + TypeScript) for the desktop app and the website, with shared tokens, components, types and API client.
- **Simple, cheap hosting:** static files on a CDN plus one FastAPI service.
- **Extra setup, done once:**
  - pre-rendering for public pages (React Router pre-rendering, or an equivalent build step)
  - **SEO by hand:** meta tags, Open Graph/social images, `sitemap.xml`, `robots.txt`, canonical URLs
  - **image preparation** (sizes, formats) instead of automatic optimisation
  - **cross-site login:** cookie domain, CORS for the website origin only, CSRF tokens
- **Admin:** 1.0 relies on SQLAdmin's standard data views; custom dashboards come later.
- **When to revisit:** a large, frequently changing content site (blog, docs) → consider Astro or Next.js for that part; pages needing per-user server rendering → reconsider server rendering.
