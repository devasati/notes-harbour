# Prototype UI reference

How the prototype looks and behaves on screen, as a reference for the rebuild. Screenshots were taken from a **copy** of the prototype with the `Demo` subject (a neutral sample PDF was used for the PDF screens).

> **Colours:** the product will use the **brand palette from [ADR-0004](../../adr/0004-brand-colour-palette.md)** (`#654D3E`, `#8D9059`, `#C5C598`, `#F5EECD`). The prototype colours listed at the end of this page are an **as-is record only — not used in the product.**

## Screens

| #   | Screen                                                                                                                                     | Screenshot                         |
| --- | ------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------- |
| 1   | Home, light theme: header, side panel, hero, topics with page cards, logo signature                                                        | ![](img/01-home-light.png)         |
| 2   | Home, dark theme                                                                                                                           | ![](img/02-home-dark.png)          |
| 3   | Page: action buttons (Note Sheet, Scratchpad, PDF, Bookmark, Edit) at top right, rendered Markdown                                         | ![](img/03-note-markdown.png)      |
| 4   | Page further down: rich content (code, callouts, maths, diagrams)                                                                          | ![](img/04-note-markdown-2.png)    |
| 5   | Subject menu: subjects, New subject…, Subject settings…                                                                                    | ![](img/05-subject-menu.png)       |
| 6   | Page options menu: Rename…, Move to topic…, Delete page                                                                                    | ![](img/06-page-menu.png)          |
| 7   | Sort menu: A–Z, Z–A, newest, oldest                                                                                                        | ![](img/07-sort-menu.png)          |
| 8   | Live search dropdown                                                                                                                       | ![](img/08-search-live.png)        |
| 9   | Search results page                                                                                                                        | ![](img/09-search-page.png)        |
| 10  | Markdown editor: header chips, toolbar, source and live preview                                                                            | ![](img/10-editor.png)             |
| 11  | Trash page (empty state)                                                                                                                   | ![](img/11-trash.png)              |
| 12  | Scratchpad, View mode                                                                                                                      | ![](img/12-scratchpad-view.png)    |
| 13  | Scratchpad, Edit mode: bottom toolbar, style panel (top right), top bar, mode bar, zoom bar; a shape, sticky note, arrow and pencil stroke | ![](img/13-scratchpad-edit.png)    |
| 14  | Shape picker                                                                                                                               | ![](img/14-shape-picker.png)       |
| 15  | Insert popup: image, code block, device frames                                                                                             | ![](img/15-insert-popup.png)       |
| 16  | Present mode                                                                                                                               | ![](img/16-scratchpad-present.png) |
| 17  | Note Sheet, Edit mode: A4 page, left toolbar, add-page and background buttons                                                              | ![](img/17-note-sheet.png)         |
| 18  | Page background popup with "Apply to all pages"                                                                                            | ![](img/18-sheet-backgrounds.png)  |
| 19  | PDF ▾ menu on a page: name and size, Open, Replace…, Remove                                                                                | ![](img/19-pdf-menu.png)           |
| 20  | PDF board                                                                                                                                  | ![](img/20-pdf-board.png)          |
| 21  | PDF search bar with highlighted matches                                                                                                    | ![](img/21-pdf-search.png)         |

## Layout

- **Site:** sticky header (58 px) · left side panel (260 px, sticky, own scroll) · content column (max ~1100 px) · page action buttons fixed at top right on wide screens (≥1281 px), inline above the content on narrower ones.
- **Boards:** full-window overlay. Top-left bar (close, title, undo, redo, reset) · top-centre mode bar (Edit / View / Present, Move in Present, finger toggle) · top-right style panel (Edit only) · toolbar bottom-centre (Scratchpad) or left (Note Sheet, PDF; bottom on narrow screens) · bottom-right zoom bar, with add-page / background / search buttons above it · selection bar floating above the selection · own scrollbar on the right for Sheet and PDF.
- **Editor:** full-window: header row (Editing badge, title field, topic chip, id chip; message, Sync scroll, Cancel, Save) · toolbar row · two panes (one pane under 820 px).

## Components

Buttons (icon buttons, labelled action buttons, split button with a caret menu), chips (subject, topic, id), menus (headings, separators, checked items, danger items, hints), dialogs (confirm, prompt with inline error, list-of-choices "Move to topic"), tooltips with key hints, toasts with an optional action, cards (page cards, Continue reading card, result cards, trash rows), side-panel tree with folding, badges (trash count), search field with live dropdown, segmented mode bar, toolbars with groups and dividers, style panel with swatches and toggles, popups with sections and a footer checkbox, custom scrollbar with a page label, laser pointer overlay.

## States

- **Empty:** subject with no pages ("No pages yet… Create your first page"); empty Trash ("Trash is empty…"); no search matches; icon search with no results.
- **Loading:** Trash list ("Loading…"); board drawings (canvas blocked, `progress` cursor); PDF indexing ("Indexing 40%"); PDF upload progress toast.
- **Error:** inline dialog errors; red editor message chip; formula and diagram error boxes; "This PDF could not be read"; toasts for failures.
- **Disabled:** undo/redo/reset when not possible; Duplicate without a selection; background button outside Edit (with a tooltip saying why); last page can't be deleted.
- **Modes:** "View only" / "Presenting" labels on boards.

## Interaction details worth keeping

- Hover-revealed actions (topic `+`/`⋯`, page `⋯`, Delete topic), always visible on touch screens.
- Folding the side panel without the list jumping; the open page's topic always unfolded.
- Toasts with **Undo** after deletions and **Open** after restores.
- Tooltips show shortcuts as key badges.
- Focus rings only for keyboard users.
- Boards open in View mode so nothing changes by accident.
- Smooth scrolling to headings; resume bar.

## Animations and motion

Tooltip fade/slide (0.12 s), toast fade (0.2 s), side-panel slide on narrow screens (0.2 s), button/background transitions (~0.12 s), chevron rotation when folding, laser-pointer trail fading over 0.9 s, smooth scroll for in-page links.

## Typography

- Reading text: Georgia/serif, 18 px default (16/20/24 with the size button), line height 1.75.
- Interface: system-ui (Segoe UI on Windows).
- Board text: **Shantell Sans** (handwriting-style, SIL OFL), monospace for code blocks.
- Headings: system-ui, bold, h1 28–36 px.

## Prototype colours (as-is reference — NOT used in the product; see ADR-0004)

| Token    | Light     | Dark      | Use                              |
| -------- | --------- | --------- | -------------------------------- |
| `--bg`   | `#E4EDDF` | `#111916` | page background                  |
| `--sf`   | `#F4F8F0` | `#192320` | surfaces (header, cards, panels) |
| `--tint` | `#D3E3C9` | `#212F29` | hover, chips                     |
| `--soft` | `#A9CDB2` | `#34493F` | selected item                    |
| `--mid`  | `#88BDA4` | `#88BDA4` | focus ring, ticks                |
| `--main` | `#659287` | `#88BDA4` | hero, primary                    |
| `--ink`  | `#1D2E29` | `#E6F2DD` | text                             |
| `--mut`  | `#4A6157` | `#9DB5A8` | secondary text                   |
| `--ln`   | `#BCD2B5` | `#2A3932` | borders                          |
| `--link` | `#3A6559` | `#9ED2B7` | links, primary buttons           |

Boards are always dark (`#141A18` canvas, `#1D2522` bars, `#2E3B36` borders, accent `#659287`/`#88BDA4`). Callouts use fixed colours per kind (blue note, green tip, purple important, amber warning, red caution). Board drawing palette: ink `#E8EEEA`, grey `#9AA5A0`, violet `#A78BFA`, blue `#5B8DEF`, sky `#4FC3F7`, green `#4CB782`, yellow `#F2C94C`, orange `#F2994A`, red `#EB5757`, pink `#F48FB1`.
