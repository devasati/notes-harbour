# Design system

- **Version:** 2 · **Date:** 2026-12-18 · **Decisions:** ADR-0004 (palette), ADR-0011 (themes, fonts, drawing colours)
- **Implementation:** `packages/shared/src/styles/tokens.css` is the single source. Components use **named tokens only**, never raw colour values. A search for hex or `rgb(` numbers in `apps/website/src` finds none.
- Applies to the **website, portal and desktop app**, in **light and dark** themes.
- **v2 changes (owner reviews, 2026-12-14):**
  - light mode is darker and easier on the eyes (parchment backgrounds, not near-white)
  - new token groups (§1.2–1.5)
  - base text size is 15 px on the website
  - an always-dark area option (`data-theme-scope="dark"`)

## 1. Colour tokens

### 1.1 Theme colours (change with light/dark)

Built from the brand palette: deep brown `#654D3E`, olive `#8D9059`, sage `#C5C598` and cream `#F5EECD`, plus darker and lighter shades so every text pair passes contrast.

**Eye comfort (light mode):**

- warm parchment backgrounds instead of near-white, which means less glare
- dark brown text instead of near-black: about 10–13 : 1 contrast, easy to read but not harsh
- no pure white or pure black anywhere

| Token                                               | Light                                         | Dark                                          | Use                                                   |
| --------------------------------------------------- | --------------------------------------------- | --------------------------------------------- | ----------------------------------------------------- |
| `--color-bg`                                        | `#EAE0C2`                                     | `#1B1612`                                     | page background                                       |
| `--color-surface`                                   | `#F3EBD3`                                     | `#241D18`                                     | cards, panels                                         |
| `--color-raised`                                    | `#E0D4AE`                                     | `#2E251F`                                     | chips, hover, inputs on bands                         |
| `--color-tint`                                      | `#D7D4AC`                                     | `#2A2A1F`                                     | sage-tinted section bands, illustration panels        |
| `--color-text`                                      | `#2A2019`                                     | `#F5EECD`                                     | body text                                             |
| `--color-muted`                                     | `#45392E`                                     | `#C9BEA4`                                     | secondary text, captions                              |
| `--color-primary`                                   | `#4A3729` (deep brown)                        | `#C5C598` (sage)                              | primary buttons, active nav, accents                  |
| `--color-on-primary`                                | `#F3EBD3`                                     | `#1B1612`                                     | text on primary buttons                               |
| `--color-accent`                                    | `#8D9059` (olive)                             | `#8D9059`                                     | **decorative only**: lines, ticks' circles, glows     |
| `--color-accent-text`                               | `#454A1F`                                     | `#B7BB7E`                                     | olive-family text (eyebrows, links, badges)           |
| `--color-sage`                                      | `#C5C598`                                     | `#C5C598`                                     | decorative surfaces, logo badge in dark mode          |
| `--color-border`                                    | `#BDB088`                                     | `#3E342B`                                     | card borders, dividers                                |
| `--color-border-strong`                             | `#736850`                                     | `#7A6E5E`                                     | input borders, outlines                               |
| `--color-focus`                                     | `#4A3729`                                     | `#C5C598`                                     | keyboard focus ring (2 px + 2 px offset)              |
| `--color-success` / `-warning` / `-error` / `-info` | `#2F6B3A` / `#8A5A00` / `#A8322D` / `#2F5D8A` | `#8FC98C` / `#E6B95E` / `#F08C86` / `#8DB6E3` | status text and icons                                 |
| `--shadow-sm` / `-md` / `-lg`                       | brown-tinted                                  | black, deeper                                 | card, hover, hero/panel depth                         |
| `--glow-1` / `-2` / `-3`                            | olive / sage-olive / brown                    | dimmer                                        | soft background glows (hero, account pages, Pro card) |

**Contrast (computed, WCAG 2.x, worst case across bg, surface, raised and tint):**

| Pair                        | Light                                                  | Dark                             | Needed |
| --------------------------- | ------------------------------------------------------ | -------------------------------- | ------ |
| Body text                   | 10.54 : 1                                              | 12.41 : 1                        | 4.5    |
| Muted text                  | 7.40                                                   | 7.85                             | 4.5    |
| Primary (links, active nav) | 7.44                                                   | 8.15                             | 4.5    |
| Primary button text         | 9.43                                                   | 10.10                            | 4.5    |
| Accent text                 | 6.17                                                   | 7.19                             | 4.5    |
| Focus ring                  | 7.44                                                   | 8.15                             | 3      |
| Input borders (strong)      | 3.63                                                   | 3.01 on raised, **2.91 on tint** | 3      |
| Status colours              | ≥ 4.50 on bg and surface; 3.92–4.65 on raised and tint | ≥ 6.07                           | 4.5    |

**Rules that follow from the table:**

- Olive (`--color-accent`) is **never used for text**; use `--color-accent-text` (from ADR-0004).
- **Status colours** (success, warning, error, info) are only for text on `bg` or `surface`, not on raised or tint bands.
- In dark mode, inputs with `--color-border-strong` don't sit directly on a `tint` band; put them on a surface card.

The website follows these rules today; the browser tests run axe accessibility checks in both themes.

### 1.2 Fixed brand colours (the same in both themes)

For brand panels that stay deep brown in both themes: the Sign in brand panel and the Download panel.

| Token                           | Value                | Use                                                                                                      |
| ------------------------------- | -------------------- | -------------------------------------------------------------------------------------------------------- |
| `--brand-deep`                  | `#3B2C22`            | panel background (brand brown, deepened for cream text: 11.47 : 1)                                       |
| `--brand-cream`                 | `#F5EECD`            | text on brand panels                                                                                     |
| `--brand-cream-muted`           | `#D9CFB3`            | secondary text on panels (8.62 : 1)                                                                      |
| `--brand-sage`, `--brand-olive` | `#C5C598`, `#8D9059` | ticks, icons, ribbon                                                                                     |
| `--brand-*-rgb`                 | e.g. `245 238 205`   | the same colours as RGB channels, for see-through versions by name: `rgb(var(--brand-cream-rgb) / 0.12)` |
| `--brand-brown-rgb`             | `101 77 62`          | ADR-0004 palette brown `#654D3E` as channels (glows)                                                     |
| `--brand-sage-olive-rgb`        | `164 162 108`        | mid tone between olive and sage (light-mode glow)                                                        |

### 1.3 Neutral helpers

- `--shade-rgb` (black) for shadows (dark mode)
- `--shade-warm-rgb` (`35 26 20`, warm brown) for shadows in light mode
- `--highlight-rgb` (white) for glass sheen and button shine

Always used with an opacity, e.g. `rgb(var(--shade-rgb) / 0.5)`.

### 1.4 Glows and shadows

The glow and shadow tokens are built **only from the named channels** in §1.2–1.3, so `tokens.css` has one place for each raw colour number.

| Token         | Light                                    | Dark                                 | Used by                                         |
| ------------- | ---------------------------------------- | ------------------------------------ | ----------------------------------------------- |
| `--glow-1`    | `rgb(var(--brand-olive-rgb) / 0.6)`      | `rgb(var(--brand-olive-rgb) / 0.22)` | hero, account pages (behind the card), Pro card |
| `--glow-2`    | `rgb(var(--brand-sage-olive-rgb) / 0.7)` | `rgb(var(--brand-brown-rgb) / 0.4)`  | same                                            |
| `--glow-3`    | `rgb(var(--brand-brown-rgb) / 0.32)`     | `rgb(var(--brand-sage-rgb) / 0.1)`   | same                                            |
| `--shadow-lg` | `--shade-warm-rgb` at 0.42 + 0.16        | `--shade-rgb` at 0.7                 | account card, large panels                      |

The account pages (Sign in, Forgot / Reset password, Verify email, Account) use the **same three glows as the home page hero** behind the card, and the card uses `--shadow-lg`.

**Rule:** component CSS uses tokens only. Raw colour values (hex or RGB numbers) live only in `tokens.css`.

### 1.5 Lamp scene (Create account page, the same in both themes)

- **Room:** `--room-dark` / `--room-lit`
- **Light:** `--lamp-light` `#F2C879` (the scene's button and link colour; text on it 10.39 : 1), `--lamp-bright-rgb`, `--lamp-warm-rgb`, `--lamp-dust`, `--lamp-bulb`
- **Brass:** `--lamp-brass-light / -brass / -brass-mid / -brass-dark / -brass-deep`, `--lamp-brass-shine-rgb`, `--lamp-knob-dark`
- **Metal and floor:** `--lamp-iron`, `--lamp-floor`, `--lamp-cord`

### 1.6 Always-dark areas

Any element with `data-theme-scope="dark"` uses the dark palette inside it, whatever the page theme. Used by the lamp scene, so its form fields get dark colours without copying them.

## 2. Board drawing colours

Saved drawings store the **name**; the colour shown depends on the theme.

| Name   | Light theme                                      | Dark theme |
| ------ | ------------------------------------------------ | ---------- |
| ink    | `#2E231C`                                        | `#F2EBD3`  |
| grey   | `#6B655C`                                        | `#A9A39A`  |
| violet | `#6A4BC4`                                        | `#B39DFA`  |
| blue   | `#2D62C8`                                        | `#7FA8F2`  |
| sky    | `#1A7AA3`                                        | `#6FC9EE`  |
| green  | `#2E7D4E`                                        | `#6FCB95`  |
| yellow | `#856400` (v2: darker, for the sand backgrounds) | `#F2CE5C`  |
| orange | `#B85A14`                                        | `#F4A866`  |
| red    | `#B3352F`                                        | `#F08880`  |
| pink   | `#B0436F`                                        | `#F39BC1`  |

All pass 3 : 1 on the board backgrounds; the lowest is yellow on a tint band at 3.64 : 1. Highlighter strokes use the same names at 40–45 % opacity.

## 3. Typography

- **Fonts:** **Inter** for UI and text (weights 400–700), **Shantell Sans** only for boards and hand-drawn labels in illustrations, and the system monospace for code. Self-hosted, SIL OFL.
- **Base size:** the website sets 15 px (`html { font-size: 93.75% }`). That scales every rem-based size and gap by about 6 %, and a percentage still respects the visitor's own browser font setting. Line height 1.65 for body text, 1.2 for headings.

| Token            | Size (rem)                    | Use                        |
| ---------------- | ----------------------------- | -------------------------- |
| `--text-xs`      | 0.75                          | labels, badges             |
| `--text-sm`      | 0.875                         | captions, secondary, forms |
| `--text-md`      | 1                             | body                       |
| `--text-lg`      | 1.125                         | lead paragraphs            |
| `--text-xl`      | 1.5                           | card titles                |
| `--text-section` | clamp(1.75, 1.3 + 1.5vw, 2.5) | section headings (h2)      |
| `--text-display` | clamp(2.3, 1.5 + 3.2vw, 3.9)  | hero headline (h1)         |

## 4. Spacing, radius, shadow, layout, motion

- **Spacing (4 px grid):** `--space-1` 4 px · 2: 8 · 3: 12 · 4: 16 · 6: 24 · 8: 32 · 12: 48 · 16: 64 · 24: 96 (at a 16 px base).
- **Radius:** `--radius-sm` 6 px · `-md` 10 px · `-lg` 16 px · `-xl` 24 px (big cards) · `-full` (pills, buttons).
- **Layout:** content max width `--content-width` 72 rem; gutter `clamp(1rem, 4vw, 2rem)`.
- **Screen sizes:**

  | Screen  | Width        |
  | ------- | ------------ |
  | phone   | < 600 px     |
  | tablet  | 600–1023 px  |
  | laptop  | 1024–1439 px |
  | desktop | 1440 px +    |

  Content stays centred on very large screens. Tested at 360, 390, 768, 1024, 1280, 1440 and 1920 px.

- **Motion:** `--duration-fast` 150 ms (hover), `-normal` 250 ms (panels), `-slow` 600 ms (reveals), ease-out.
  - Only `opacity` and `transform` animate; that's light on the computer.
  - **`prefers-reduced-motion` turns all animation off**, and the lamp scene starts lit.

## 5. Themes

- The `data-theme="light|dark"` attribute on `<html>` sets the theme. The default follows the system setting; the user's choice is remembered (`localStorage` on the web, settings in the app).
- It's set **before first paint** by a tiny inline script, so there's no flash of the wrong theme.
- Illustrations use token classes (`graphics/art.module.css`), so they follow the theme automatically.
- The logo is never recoloured. In dark mode it sits on a sage badge of the **same size** as in light mode, so switching theme moves nothing.

## 6. Components (website)

| Component                | Spec                                                                                                                                                                                                    |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Button**               | primary, secondary (outlined), ghost, inverse; sizes sm/md/lg; pill shape; 1 px hover lift; `comingSoon` (inactive + pill) and `disabled` (inactive, no pill) states via `aria-disabled`                |
| **Badge**                | neutral / accent / solid; e.g. "Coming soon", "Save 26 %", "Recommended"                                                                                                                                |
| **Card**                 | surface, border, radius xl, soft shadow; `interactive` lifts 4 px on hover                                                                                                                              |
| **SectionHeading**       | olive eyebrow with a short line + h2 + lead; fades in on scroll                                                                                                                                         |
| **Header**               | sticky frosted bar; permanent bottom border + olive hairline glow; section links as a pill group with scroll-spy highlight; theme switch; Sign in. Under 54 rem a menu button opens a slide-down panel. |
| **Theme switch**         | round button, sun/moon icon that turns on change; label "Switch to light/dark theme"                                                                                                                    |
| **Feature tile (bento)** | illustration panel (lazy-loaded, skeleton while loading) + title + text; wide and tall variants on large screens                                                                                        |
| **Pricing card**         | name, tagline, price (fades in on change), saving line, CTA, feature list ("Everything in …" + added features); Pro raised with primary border and olive glow                                           |
| **Billing toggle**       | Monthly / Yearly buttons with `aria-pressed` and a sliding pill                                                                                                                                         |
| **FAQ**                  | native `<details>/<summary>`; smooth height animation where supported; + turns into ×                                                                                                                   |
| **Form fields**          | `TextField` (always-visible label, optional icon, olive focus ring), `PasswordField` (eye button, show/hide), `Checkbox` (real input, styled box)                                                       |
| **Auth cards**           | Sign in: solid card with green shadow, **bookmark ribbon**, heading accent line, button shine. Create account: smoky-glass card (`glassDark`) in the lamp light, same ribbon.                           |
| **Brand panel**          | deep brown, dotted texture, tagline with a rocking **ship**, ticks in olive circles (bold dark ticks), app illustration peeking in                                                                      |
| **Lamp scene**           | brass lamp drawn with CSS; draggable or clickable pull cord (a real button, works with the keyboard); light cone, halo, floor glow, dust specks; the card slides in when lit and is `inert` while dark  |
| **Skeleton**             | shimmering placeholder shaped like the content; used while feature drawings load                                                                                                                        |
| **Footer**               | brand, short tagline, section links, support email (from site settings), © year + company                                                                                                               |

## 7. Accessibility rules

WCAG 2.2 AA:

- contrast as in §1
- all interactive elements reachable by keyboard, with a visible focus ring
- touch targets of at least 44 px (the lamp knob has an enlarged invisible hit area)
- semantic landmarks and one `h1` per page
- decorative images and SVGs hidden from screen readers; meaningful ones labelled
- motion respects reduced-motion
- zoom to 200 % without loss
- no sideways scrolling at any tested width

Checked automatically by axe in light and dark, on desktop and phone (`apps/website/e2e/quality.spec.ts`).
