# 0004. Brand colour palette

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Owner

## Context

The prototype uses a green palette (recorded as-is in `docs/specs/prototype/ui-reference.md`). The owner has chosen a different palette for the product — the desktop app and the website — so both look like one brand (shared design tokens, ADR-0003).

## Decision

The brand palette is exactly these four colours:

| Name       | Hex       | Swatch role (to be refined in the design tokens)   |
| ---------- | --------- | -------------------------------------------------- |
| Deep brown | `#654D3E` | primary: text, primary buttons, headings           |
| Olive      | `#8D9059` | accent: highlights, icons, decorative elements     |
| Sage       | `#C5C598` | secondary surfaces, borders, selected/hover states |
| Cream      | `#F5EECD` | main background                                    |

The prototype's colours are **not reused**.

## Accessibility (WCAG 2.x contrast, computed)

| Pair                  |           Ratio | Allowed use                                                                                 |
| --------------------- | --------------: | ------------------------------------------------------------------------------------------- |
| Deep brown on Cream   |    **6.70 : 1** | ✅ body text (AA)                                                                           |
| Deep brown on White   |    **7.82 : 1** | ✅ body text (AA, AAA for large text)                                                       |
| Deep brown on Sage    |        4.40 : 1 | ⚠️ large text (≥24 px, or ≥18.7 px bold) and UI elements only — just below AA for body text |
| Olive on White        |        3.35 : 1 | ⚠️ large text, icons, UI borders only                                                       |
| Olive on Cream        |        2.87 : 1 | ❌ decorative only (fails even large-text AA)                                               |
| Deep brown on Olive   |        2.33 : 1 | ❌ decorative only                                                                          |
| Olive on Sage         |        1.89 : 1 | ❌ decorative only                                                                          |
| Sage on Cream         |        1.52 : 1 | ❌ decorative only (fine as a surface tint, not for text)                                   |
| Sage / Cream on White | 1.78 / 1.17 : 1 | ❌ decorative only                                                                          |

Rules that follow:

- **Text** uses Deep brown on Cream or White (or a darker brown shade if needed).
- **Olive is never used for text or essential icons on Cream**; on buttons, olive needs dark text checked separately or a darker shade.
- Light text on Deep brown (e.g. Cream on Deep brown, 6.70 : 1) is fine for primary buttons.

## Alternatives considered

| Option                      | Why not chosen                   |
| --------------------------- | -------------------------------- |
| Keep the prototype's greens | Owner chose a new brand palette. |

## Consequences

- **Design tokens (Step 4)** turn this into named tokens (background, surface, text, muted text, primary, accent, border, focus ring) with any **extra shades** needed: hover/pressed states, disabled, a darker text shade, and **status colours** (success, warning, error, info) that also pass contrast on Cream.
- **Open questions** (gaps Q5–Q7): dark mode variants, board canvas colours, drawing colours.
- The logo's colours need adapting to the palette.
- Every new pairing is contrast-checked before use; the checks are listed with the tokens.
