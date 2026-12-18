# Website and portal

The public Notes Harbour website (a single scrolling page) and the account pages (Sign in, Create account; design only until Step 5).

- **Built with:** React + TypeScript, Vite + React Router; every page is pre-rendered to static HTML; plain CSS Modules + shared design tokens (ADR-0003, ADR-0011).
- **Hosted on:** Cloudflare Pages (ADR-0009).

- **How it's built:** [website LLD](../../docs/lld/website-lld.md) (folders, routes, security, tests, CI)
- **Look:** [design system](../../docs/design/design-system.md) · **Texts:** [website content](../../docs/specs/website-content.md) · **Screenshots:** [docs/design/website-screenshots](../../docs/design/website-screenshots/)
- **Deploy:** [runbooks/website-deploy.md](../../docs/runbooks/website-deploy.md)

## Run it (PowerShell, from the repo root)

```powershell
pnpm --filter @notes-harbour/website dev          # http://localhost:5180
pnpm --filter @notes-harbour/website test         # unit tests
pnpm --filter @notes-harbour/website build        # production build + build checks
pnpm --filter @notes-harbour/website e2e          # browser + accessibility tests on Edge (after build)
pnpm --filter @notes-harbour/website screenshots  # light/dark screenshots of every page
```

## Where to change things

| Change                                        | File                                    |
| --------------------------------------------- | --------------------------------------- |
| Domain, support email, product name, taglines | `packages/shared/src/site.config.ts`    |
| Prices, plans, plan features, trial length    | `packages/shared/src/plans.ts`          |
| Colours, fonts, sizes, spacing                | `packages/shared/src/styles/tokens.css` |
| Any text on a page                            | `apps/website/src/content/<section>.ts` |

**Built in:** roadmap Step 4; extended in Steps 5 (accounts), 7 (payments) and 9 (downloads).
