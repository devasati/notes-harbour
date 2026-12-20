# Low-Level Design — website, v3 (as built)

- **Version:** 3 · **Date:** 2026-12-21 · **Step:** 5 (account pages working)
- **Inputs:** HLD v1 §2, ADR-0003 (React + Vite + React Router, pre-rendered, plain CSS), ADR-0009 (Cloudflare Pages), ADR-0010 (plans), ADR-0011 (design system), ADR-0012 (site settings), [design system](../design/design-system.md), [website content](../specs/website-content.md).
- **Scope:** the public site, a **single scrolling page**, plus the **account pages**: Sign in, Create account, Confirm email, Forgot password, Reset password and Account. They work with the backend API ([API contract](../api/auth-api.md), ADR-0014); §13 describes how.
- **v2 → v3 (Step 5):** the account forms send real data to the API. Four pages were added, plus the API layer (`lib/api/`), the signed-in hint for the header, and browser tests against a test API.
- **v1 → v2:** separate pages (Features, Pricing, FAQ, Contact, Download) were replaced by sections of one page (owner's decision, 2026-12-14). Sign in and Create account were added. The code was reorganised into production-style modules.

## 1. Packages and folders

```
packages/shared/                       @notes-harbour/shared (also used later by the desktop app)
└── src/
    ├── site.config.ts                 name, company, domain, support email, taglines (ADR-0012)
    ├── api/                           TypeScript types GENERATED from docs/api/openapi.json (`pnpm api:openapi`)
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
    ├── features/auth/                 account pages: AuthLayout, AuthCard (shared card), SignInForm, CreateAccountForm,
    │                                  ForgotPasswordForm, ResetPasswordForm, VerifyEmail, AccountPanel,
    │                                  LampScene (+ useLampCord, Particles), useApiForm (form behaviour), validate (checks),
    │                                  glass.module.css (ribbon, smoky glass), form.module.css
    ├── components/layout/             Header, MobileMenu, AccountLink ("Sign in" / "Account"), Footer, Brand
    ├── components/ui/                 Alert, Button (+ loading), Badge, Card, Container, SectionHeading, TextField
    │                                  (+ error/hint), PasswordField, Checkbox, Skeleton, Reveal, Icon, ThemeToggle
    ├── graphics/                      SVG illustrations: AppMockup, FeatureArt/*, Ship; LazyArt loader; art.module.css
    ├── hooks/                         useTheme, useInView (one shared observer), useScrollSpy, useSignedIn, useLinkToken
    ├── content/                       ALL texts as constants, one file per section/page (nav, hero, features, …, auth, meta)
    ├── lib/                           theme.ts, seo.ts, cx.ts, linkToken.ts (+ unit tests)
    │   └── api/                       config (API address), client (cookies, CSRF, renewal, errors), auth (one function
    │                                  per endpoint), session (the signed-in hint) (+ unit tests)
    └── styles/global.css              scrollbar, section spacing, reveal animation, reduced motion
```

**Rules:**

- **No raw colours** in the app; every colour is a token.
- **No texts typed into components**; they come from `content/`, `site.config.ts` or `plans.ts`. Sample words drawn inside illustrations are part of the artwork.
- **Styles live next to their component** as CSS Modules.
- **Every file opens with a plain-English comment.**

## 2. Routes

| Path               | Page                        | Notes                                                                                                                                            |
| ------------------ | --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| `/`                | Home (single page)          | sections `#features`, `#how-it-works`, `#pricing`, `#faq`, `#download`; header links scroll to them (`/#id`, so they also work from other pages) |
| `/sign-in`         | Sign in                     | **noindex**; success → `/account`                                                                                                                |
| `/create-account`  | Create account (lamp scene) | **noindex**; success → "Check your inbox" in the card                                                                                            |
| `/verify-email`    | Confirm email               | opened from the email link (`#token=…`); **noindex**                                                                                             |
| `/forgot-password` | Forgot password             | sends a reset link; **noindex**                                                                                                                  |
| `/reset-password`  | Choose a new password       | opened from the email link (`#token=…`); **noindex**                                                                                             |
| `/account`         | Account                     | name, email + confirmed badge, member since, resend link, Sign out; signed out → `/sign-in`; **noindex**                                         |
| `*`                | 404                         | pre-rendered as `/404`, copied to `404.html` (Cloudflare serves it with status 404); **noindex**                                                 |

Legal pages (Terms, Privacy) are added before the production launch. Plan, licence and downloads join the Account page in Steps 7–9.

## 3. Rendering and build

- **React Router framework mode**, `ssr: false`, every route above is pre-rendered (account pages show their form or a loading skeleton in the HTML; live data comes from the API in the browser). Each page is a static HTML file containing its real text; React then hydrates it for interactivity. No server runs in production.
- **Lazy loading:** the seven feature drawings load in one small file (about 2.5 KB gzip) only when the Features section comes within 300 px of the screen; a skeleton shows until then. The hero's app drawing is **not** lazy (it's on the first screen).
- **Build:** `pnpm build` = `react-router build` → `postbuild.mjs` → `check-build.mjs`. Output: `apps/website/build/client`.

## 4. Configuration (ADR-0012)

| Variable   | Default                                                | Purpose                                                                                                        |
| ---------- | ------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------- |
| `SITE_URL` | `https://notesharbour.example` (from `site.config.ts`) | canonical URLs, sitemap, Open Graph                                                                            |
| `NOINDEX`  | `false`                                                | `true` on staging: noindex meta on every page, `robots.txt` disallows everything, `X-Robots-Tag` header        |
| `API_URL`  | `http://localhost:8000` (the local API, ADR-0013)      | where the pages call the API; also added to the CSP's `connect-src`. Browser tests use `http://127.0.0.1:8001` |

The domain, product/company name, support email and taglines come **only** from `site.config.ts`; prices, plans and features **only** from `plans.ts`.

## 5. Theme

- A tiny inline script in `<head>`, run before first paint:
  - applies the saved theme (`localStorage["nh-theme"]`);
  - adds the `js` class, so scroll animations only hide content when JavaScript can reveal it again;
  - marks `<html data-session="in">` when this browser is signed in, so the header shows "Account" from the first paint (no "Sign in" flash, §13).
- `useTheme` (`useSyncExternalStore`) follows the saved choice, the system setting and other tabs. The theme switch only toggles.
- `<html>` has `suppressHydrationWarning`, because the script changes it before React loads.

## 6. Security headers and build checks

**`_headers`** (written by `postbuild.mjs`):

- **CSP:** `default-src 'self'`; **script-src `'self'` + the SHA-256 hash of every inline script** (no `unsafe-inline` for scripts); `style-src 'self' 'unsafe-inline'`; `img-src 'self' data:`; `font-src 'self'`; `connect-src 'self'` + the API origin (`API_URL`); `frame-ancestors 'none'`; `base-uri`/`form-action 'self'`; `object-src 'none'`.
- **Other headers:** HSTS, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy` (camera/mic/geo/payment off), `Cross-Origin-Opener-Policy: same-origin`.
- **Caching:** long-term cache for `/assets/*` (file names change on every build).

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
- The public page makes no API calls. Account pages show API errors in an Alert or under the right field; a dead network or API shows "We couldn't reach Notes Harbour…" (§13).

## 11. Tests

| Level                                                          | Where                                                                | What                                                                                                                                                                                                                                                                                                                                                                                                                                                                      |
| -------------------------------------------------------------- | -------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Unit (Vitest)                                                  | `packages/shared/src/plans.test.ts`, `apps/website/src/**/*.test.ts` | 34 tests: prices and plans; theme resolution and the start-up script (theme + signed-in mark); SEO; the API client (cookies, CSRF, one renewal, error shapes, no network); email-link tokens; form checks                                                                                                                                                                                                                                                                 |
| Build checks                                                   | `scripts/check-build.mjs`                                            | see §6                                                                                                                                                                                                                                                                                                                                                                                                                                                                    |
| Browser (Playwright on Edge, desktop 1440×900 + phone 390×844) | `e2e/home.spec.ts`                                                   | pre-rendered content, section headings, header links + scroll-spy, pricing prices from `plans.ts`, FAQ, theme memory, phone menu, download buttons + per-OS requirements, support email                                                                                                                                                                                                                                                                                   |
|                                                                | `e2e/auth.spec.ts`                                                   | Sign in: labels, show/hide password, field errors + focus, links. Create account: lamp by click / drag / keyboard, reduced motion, field errors. Expired links. Account when signed out → Sign in. **Full journey** with a test API and Mailpit: create account → email → confirm → wrong password → sign in → account (+ axe) → header "Account" with page scripts blocked (no flash) → sign out → forgot → email → reset → old password refused, new works. 404 status. |
|                                                                | `e2e/quality.spec.ts`                                                | axe (no serious/critical issues) + no console/CSP errors on 7 pages × light/dark × desktop/phone; security headers; no sideways scrolling at 7 widths (360–1920 px)                                                                                                                                                                                                                                                                                                       |
| Screenshots                                                    | `e2e/screenshots.capture.ts` (`pnpm screenshots`)                    | 16 images in `docs/design/website-screenshots/` (a record, not an automatic comparison)                                                                                                                                                                                                                                                                                                                                                                                   |

Browser tests run against a production build made for them (`e2e/run.mjs`, `API_URL=http://127.0.0.1:8001`), served by `e2e/serve.mjs` on port 5181; that server applies `_headers`, so the CSP is tested too. Playwright also starts a **test copy of the API** (`e2e/api-server.mjs`: port 8001, the test database, CORS for 5181, a throwaway secret), and the tests read emails from Mailpit (`e2e/mailpit.ts`). Needs `pnpm db:up`.

## 12. CI/CD (`Jenkinsfile`)

Website stages after the shared quality checks and unit tests:

1. **Website: typecheck**
2. **Website: build** (production settings; includes check-build)
3. **Website: browser tests** (`CI=1`: JUnit report shown in Jenkins, one retry), using Jenkins' own PostgreSQL and Mailpit (see the Jenkins runbook)
4. **Deploy: staging**, only on `main` and only when the Cloudflare credentials are filled in (otherwise skipped, green):
   - rebuilds with `SITE_URL=https://staging.notes-harbour.pages.dev` and `NOINDEX=true`
   - then runs `wrangler pages deploy build/client --project-name notes-harbour --branch staging`
   - the token comes from Jenkins credentials (masked)

Runbook: [website-deploy.md](../runbooks/website-deploy.md).

## 13. Account pages and the API (Step 5)

- **One API layer** (`lib/api/`). Pages never call `fetch` themselves.
  - `client.ts` sends cookies (`credentials: 'include'`).
  - It fetches the CSRF value once and adds `X-CSRF-Token` to every POST (and fetches a fresh one if refused).
  - On an expired access token it renews the sign-in once (`POST /auth/refresh`, shared by parallel calls) and retries.
  - Every failure becomes an `ApiError` with a code, a safe message and per-field messages.
  - `auth.ts` has one function per endpoint, typed with the **types generated from the API contract**, so a contract change the website doesn't follow fails the type check.
- **Forms** (`useApiForm` + `validate`):
  - Quick checks run in the browser first; the API checks everything again.
  - The button shows "Signing in…" with a spinner and can't be pressed twice.
  - Errors appear under the right field (linked with `aria-describedby`, field `aria-invalid`), with focus moved to the first one; other errors appear in an `Alert` (`role="alert"`).
- **Privacy:** sign-up, forgot password and resend give the same answer whether or not the email has an account. Sign in shows one message for a wrong email or password.
- **Email links** put the token after `#`, which is never sent to servers. `lib/linkToken.ts` reads it and removes it from the address bar and history. `useLinkToken` reads it without an extra render.
- **The signed-in hint** (`lib/api/session.ts`) is a `localStorage` flag, set after sign-in and cleared on sign-out, a password reset, or a 401 on the Account page.
  - It is **only a display hint**; the real sign-in is the API's httpOnly cookies.
  - The start-up script copies it to `<html data-session="in">` before the first paint.
  - `AccountLink` renders both "Sign in" and "Account", and CSS shows the right one, so the header never flashes. Other tabs follow through the `storage` event.
- **Account page:**
  - While loading, skeleton lines in the shape of the details.
  - Signed out → `/sign-in` (replace).
  - The resend button appears while the email isn't confirmed.
  - Sign out clears the hint even when the API can't be reached.
