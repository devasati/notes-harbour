# Low-Level Design — website, v2 (as built)

- **Version:** 2 · **Date:** 2026-12-18 · **Step:** 4 (done)
- **Inputs:** HLD v1 §2, ADR-0003 (React + Vite + React Router, pre-rendered, plain CSS), ADR-0009 (Cloudflare Pages), ADR-0010 (plans), ADR-0011 (design system), ADR-0012 (site settings), [design system](../design/design-system.md), [website content](../specs/website-content.md).
- **Scope:** the public site, a **single scrolling page**, plus the **account pages**, Sign in and Create account. The account pages are **design only** until Step 5: their forms send nothing.
- **v1 → v2:** separate pages (Features, Pricing, FAQ, Contact, Download) were replaced by sections of one page (owner's decision, 2026-12-14). Sign in and Create account were added. The code was reorganised into production-style modules.

## 1. Packages and folders

```
packages/shared/                       @notes-harbour/shared (also used later by the desktop app)
└── src/
    ├── site.config.ts                 name, company, domain, support email, taglines (ADR-0012)
    ├── plans.ts (+ test)              plans, prices, features, trial length + helpers (ADR-0010)
    └── styles/
        ├── tokens.css                 ALL colours, type, spacing, motion as named tokens (design-system.md)
        ├── fonts.css                  self-hosted Inter
        └── base.css                   reset, typography, focus ring, reduced motion

apps/website/                          @notes-harbour/website
├── vite.config.ts · react-router.config.ts · tsconfig.json · vitest.config.ts · .env.example
├── playwright.config.ts (+ .screenshots.config.ts)
├── public/                            logo (unchanged), favicon
├── scripts/postbuild.mjs              sitemap, robots.txt, 404.html, _headers (security headers + CSP hashes)
├── scripts/check-build.mjs            fails the build if the output isn't production-ready (§6)
├── e2e/                               browser tests + helpers + a small server that mimics Cloudflare Pages
└── src/
    ├── root.tsx                       document shell: theme script, header, footer, error page
    ├── routes.ts                      route list (§2)
    ├── routes/                        thin page files: SEO tags + which sections or feature to show
    ├── sections/                      home page sections: Hero, Features, HowItWorks, Pricing, Faq, Download
    │                                  (each folder: Component.tsx + Component.module.css + index.ts)
    ├── features/auth/                 account pages: AuthLayout, SignInForm, CreateAccountForm,
    │                                  LampScene (+ useLampCord hook, Particles), glass.module.css (card styles, ribbon)
    ├── components/layout/             Header, MobileMenu, Footer, Brand
    ├── components/ui/                 Button, Badge, Card, Container, SectionHeading, TextField, PasswordField,
    │                                  Checkbox, Skeleton, Reveal, Icon, ThemeToggle
    ├── graphics/                      SVG illustrations: AppMockup, FeatureArt/*, Ship; LazyArt loader; art.module.css
    ├── hooks/                         useTheme, useInView (one shared observer), useScrollSpy
    ├── content/                       ALL texts as constants, one file per section/page (nav, hero, features, …, auth, meta)
    ├── lib/                           theme.ts, seo.ts, cx.ts (+ unit tests)
    └── styles/global.css              scrollbar, section spacing, reveal animation, reduced motion
```

**Rules:**

- **No raw colours** in the app; every colour is a token.
- **No texts typed into components**; they come from `content/`, `site.config.ts` or `plans.ts`. Sample words drawn inside illustrations are part of the artwork.
- **Styles live next to their component** as CSS Modules.
- **Every file opens with a plain-English comment.**

## 2. Routes

| Path              | Page                        | Notes                                                                                                                                            |
| ----------------- | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`               | Home (single page)          | sections `#features`, `#how-it-works`, `#pricing`, `#faq`, `#download`; header links scroll to them (`/#id`, so they also work from other pages) |
| `/sign-in`        | Sign in                     | design only; **noindex**                                                                                                                         |
| `/create-account` | Create account (lamp scene) | design only; **noindex**                                                                                                                         |
| `*`               | 404                         | pre-rendered as `/404`, copied to `404.html` (Cloudflare serves it with status 404); **noindex**                                                 |

Legal pages (Terms, Privacy) are added before the production launch. Portal pages (account dashboard) are added in Step 5+.

## 3. Rendering and build

- **React Router framework mode**, `ssr: false`, `prerender: ['/', '/sign-in', '/create-account', '/404']`. Each page is a static HTML file containing its real text; React then hydrates it for interactivity. No server runs in production.
- **Lazy loading:** the seven feature drawings load in one small file (about 2.5 KB gzip) only when the Features section comes within 300 px of the screen; a skeleton shows until then. The hero's app drawing is **not** lazy (it's on the first screen).
- **Build:** `pnpm build` = `react-router build` → `postbuild.mjs` → `check-build.mjs`. Output: `apps/website/build/client`.

## 4. Configuration (ADR-0012)

| Variable   | Default                                                | Purpose                                                                                                 |
| ---------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------- |
| `SITE_URL` | `https://notesharbour.example` (from `site.config.ts`) | canonical URLs, sitemap, Open Graph                                                                     |
| `NOINDEX`  | `false`                                                | `true` on staging: noindex meta on every page, `robots.txt` disallows everything, `X-Robots-Tag` header |

The domain, product/company name, support email and taglines come **only** from `site.config.ts`; prices, plans and features **only** from `plans.ts`.

## 5. Theme

- A tiny inline script in `<head>`, run before first paint:
  - applies the saved theme (`localStorage["nh-theme"]`);
  - adds the `js` class, so scroll animations only hide content when JavaScript can reveal it again.
- `useTheme` (`useSyncExternalStore`) follows the saved choice, the system setting and other tabs. The theme switch only toggles.
- `<html>` has `suppressHydrationWarning`, because the script changes it before React loads.

## 6. Security headers and build checks

**`_headers`** (written by `postbuild.mjs`):

- **CSP:** `default-src 'self'`; **script-src `'self'` + the SHA-256 hash of every inline script** (no `unsafe-inline` for scripts); `style-src 'self' 'unsafe-inline'`; `img-src 'self' data:`; `font-src 'self'`; `connect-src 'self'`; `frame-ancestors 'none'`; `base-uri`/`form-action 'self'`; `object-src 'none'`.
- **Other headers:** HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geo/payment off), `Cross-Origin-Opener-Policy: same-origin`.
- **Caching:** long-term cache for `/assets/*` (file names change on every build).
- **When the portal arrives:** `connect-src` gains the API origin (Step 5).

**`check-build.mjs`** fails the build unless:

- every page exists with its real text and a title
- noindex is right per page
- the sitemap lists only `/`
- `robots.txt` matches `NOINDEX`
- every inline script's hash is in the CSP

## 7. SEO and sharing

- Per-page title, description, canonical URL and Open Graph/Twitter tags come from `seo.ts`, with values from `content/meta.ts` and `content/auth.ts`.
- One `h1` per page; semantic HTML.
- Only the home page is indexable; the sitemap lists only `/`.

## 8. Accessibility

Follows design-system §7. In particular:

- skip link
- labelled navigations (`Main`, `Mobile`, `Footer`); the menu button uses `aria-expanded` and `aria-controls`
- the billing toggle uses `aria-pressed`
- inactive buttons use `aria-disabled` and explain why nearby ("Coming soon")
- the lamp knob is a real button with `aria-pressed`; the card is `inert` while dark
- reduced motion turns animations off and starts the lamp lit

## 9. Performance (measured, production build)

| What                                | Size                                                                                      |
| ----------------------------------- | ----------------------------------------------------------------------------------------- |
| All JavaScript (all pages together) | 134 KB gzip. A single page loads less; the account pages and drawings are separate files. |
| CSS                                 | 14 KB gzip                                                                                |
| Fonts (Inter, 4 weights, latin)     | 94 KB                                                                                     |
| Home HTML                           | 8.4 KB gzip                                                                               |

- Animations only change opacity and transform.
- One shared IntersectionObserver; no scroll listeners.
- Images are inline SVG.
- **Budget for later steps:** JavaScript per page ≤ 120 KB gzip.

## 10. Errors

- Unknown paths → 404 page with status 404.
- A crashed page → the root error boundary shows a calm message and logs details to the console.
- The build fails on TypeScript, lint or check-build errors.
- No network calls on public pages, and none from the design-only forms (tested).

## 11. Tests

| Level                                                          | Where                                                                 | What                                                                                                                                                                                                                                                 |
| -------------------------------------------------------------- | --------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit (Vitest)                                                  | `packages/shared/src/plans.test.ts`, `apps/website/src/lib/*.test.ts` | 16 tests: prices, features per plan, yearly savings, price formatting, site URL; theme resolution and bootstrap script; SEO tags and noindex                                                                                                         |
| Build checks                                                   | `scripts/check-build.mjs`                                             | see §6                                                                                                                                                                                                                                               |
| Browser (Playwright on Edge, desktop 1440×900 + phone 390×844) | `e2e/home.spec.ts`                                                    | pre-rendered content, section headings, header links + scroll-spy, pricing prices from `plans.ts`, FAQ, theme memory, phone menu, download buttons + per-OS requirements, support email                                                              |
|                                                                | `e2e/auth.spec.ts`                                                    | Sign in: labels, show/hide password, remember me, **no data sent**, link to Create account, noindex. Create account: hidden while dark, cord by click / **drag** / **keyboard**, reduced motion starts lit, **no data sent**, link back. 404 status. |
|                                                                | `e2e/quality.spec.ts`                                                 | axe (no serious/critical issues) + no console/CSP errors on 4 pages × light/dark × desktop/phone; security headers; no sideways scrolling at 7 widths (360–1920 px)                                                                                  |
| Screenshots                                                    | `e2e/screenshots.capture.ts` (`pnpm screenshots`)                     | 16 images in `docs/design/website-screenshots/` (a record, not an automatic comparison)                                                                                                                                                              |

Browser tests run against the production build, served by `e2e/serve.mjs` on port 5181; that server applies `_headers`, so the CSP is tested too.

## 12. CI/CD (`Jenkinsfile`)

Website stages after the shared quality checks and unit tests:

1. **Website: typecheck**
2. **Website: build** (production settings; includes check-build)
3. **Website: browser tests** (`CI=1`: JUnit report shown in Jenkins, one retry)
4. **Deploy: staging**, only on `main` and only when the Cloudflare credentials are filled in (otherwise skipped, green):
   - rebuilds with `SITE_URL=https://staging.notes-harbour.pages.dev` and `NOINDEX=true`
   - then runs `wrangler pages deploy build/client --project-name notes-harbour --branch staging`
   - the token comes from Jenkins credentials (masked)

Runbook: [website-deploy.md](../runbooks/website-deploy.md).
