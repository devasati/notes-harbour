# 0011. Design system: light and dark everywhere, fonts, drawing colours

- **Status:** Accepted
- **Date:** 2026-12-14
- **Deciders:** Owner (answers prototype-audit questions Q5–Q8)

## Context

The website, the portal and the desktop app must look like one product (ADR-0003 shared tokens, ADR-0004 brand palette). The prototype had a fixed dark canvas for boards and a Georgia reading font; the owner decided how themes, fonts and drawing colours work in the product.

## Decision

- **Light and dark mode on all UI** — website, portal, desktop app and **boards** (boards follow the theme; answers Q5 and Q7). The default follows the operating system's setting; the user can switch, and the choice is remembered.
- **Fonts (Q8):** **Inter** (sans-serif) for all UI and text; **Shantell Sans** (handwriting style) **only on boards**; a system monospace font for code. Inter and Shantell Sans are SIL Open Font License, self-hosted (no requests to font CDNs).
- **Drawing colours (Q6):** the prototype's 10 drawing colours (ink, grey, violet, blue, sky, green, yellow, orange, red, pink) are kept, each with a **light-theme and a dark-theme value** tuned for contrast on the board background; saved drawings store the colour _name_, so they recolour correctly when the theme changes.
- **Tokens:** all colours, fonts, sizes, spacing, radii, shadows and motion are CSS variables in `packages/shared/src/styles/tokens.css`, defined for both themes; components use tokens only (no raw hex values in components). Full specification: `docs/design/design-system.md`.
- **Logo:** unchanged for now; any change is shown to the owner first.

## Alternatives considered

| Option                                 | Why not chosen                                                         |
| -------------------------------------- | ---------------------------------------------------------------------- |
| Boards always dark (prototype)         | Owner wants light and dark everywhere.                                 |
| Serif reading font (Georgia)           | Owner chose a clean sans-serif for UI and text.                        |
| New drawing palette from brand colours | Owner chose to keep the 10 familiar colours, adjusted for both themes. |

## Consequences

- Every screen is designed and tested in both themes (automated accessibility checks run in both).
- Contrast is checked for every text/background pair (WCAG AA), per ADR-0004's rules.
- Theme switching must avoid a flash of the wrong theme on page load (set before first paint).
