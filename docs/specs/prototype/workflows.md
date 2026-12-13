# Prototype user workflows

The main journeys through the prototype, step by step. Feature details are in [features.md](features.md) (F-numbers).

## W-1 First run and finding your way

1. The user starts the subject (prototype: double-click the subject's `Start.bat`; the browser opens).
2. **Home** shows the subject name and tagline, a **Continue reading** card (if any) and every topic with its pages (F-03).
3. The side panel lists topics and pages with done-ticks and counts (F-04); the header has search, text size, theme and Trash (F-02).

## W-2 Create a subject, a topic and a page

```mermaid
flowchart TD
  A[Subject chip ▾] --> B[New subject… → name]
  B --> C[Subject created with 'Getting started / Welcome'<br/>tab switches to it]
  C --> D[Side panel: New topic → name]
  D --> E[Topic + first page created]
  E --> F[Editor opens on the new page]
  F --> G[Write · Save]
  G --> H[Page shown, rendered]
  H --> I[Topic +: New page → name → editor]
```

Rules: names validated by the app (dialog stays open with the message); pages get a permanent id at creation (F-05, F-06, F-01).

## W-3 Read and study a page

1. Open a page from the side panel, a home card, search or previous/next (F-11).
2. Read the rendered content; tick tasks inside it (F-14); bookmark it (F-09); mark it done in the side panel (F-08).
3. Leaving and coming back resumes at the last heading ("Resumed where you left off · Start over", F-10).

## W-4 Edit a page

```mermaid
flowchart TD
  A[Edit] --> B["Editor: title · toolbar · source and live preview"]
  B --> C{Save}
  C -- file unchanged on disk --> D[Saved · close or stay with Ctrl+S]
  C -- file changed by another program --> E{Overwrite?}
  E -- Overwrite --> D
  E -- Keep editing --> B
  B --> F{Cancel with unsaved changes}
  F -- Discard --> G[Back to page]
  F -- Keep editing --> B
```

(F-15)

## W-5 Organise: rename, move, delete, restore

1. Page `⋯` → **Rename…** / **Move to topic…** (existing topic or new) / **Delete page** (confirm → Trash, toast with **Undo**).
2. Topic `⋯` → **Rename topic…**; **Delete topic** is on the Home page (confirm → Trash, Undo).
3. Trash (header) → **Restore** (toast with **Open**) · **Delete forever** · **Empty trash** — permanent deletion also removes the page's drawings, sheets, PDF and ticks (F-05, F-06, F-12).

## W-6 Sketch on the Scratchpad

```mermaid
flowchart TD
  A[Page → Scratchpad] --> B[Board opens in View mode]
  B --> C["Edit (Ctrl+E)"]
  C --> D["Pick a tool: pencil, shapes, arrow, text, sticky, insert…"]
  D --> E[Draw · select · move · style]
  E --> F[Autosaves after 0.5 s]
  E --> G["Present (F5): laser pointer"]
  F --> H["Close ✕ → back to the page"]
```

(F-18–F-24)

## W-7 Take notes on A4 pages (Note Sheet)

1. Page → **Note Sheet** → A4 pages; **Edit**.
2. Write/draw on a page (content stays inside its page); **+** adds a page; background button picks blank/lined/grid/dots/Cornell/to-do/isometric (optionally for all pages).
3. Right-click a page → **Delete page** (permanent, confirm).
4. **Present** moves page by page with arrows/Space (F-26).

## W-8 Read, annotate and search a PDF

```mermaid
flowchart TD
  A[Page → PDF] --> B{PDF attached?}
  B -- no --> C[Choose file ≤200 MB → upload progress → 'PDF added']
  B -- yes --> D[PDF board opens, View mode]
  C --> D
  D --> E{Password protected?}
  E -- yes --> F[Enter password · or Remove PDF]
  E -- no --> G[Read · zoom · scroll]
  F --> G
  G --> H[Edit: highlight, pencil, text… over the pages]
  G --> I[Ctrl+F: search, next/prev, match case]
  A2[PDF ▾] --> J[Replace… fresh start] & K[Remove PDF]
```

(F-27, F-28)

## W-9 Find something

1. Type in the header search → live results; **Enter** → full results page (F-16).
2. Inside a PDF: **Ctrl+F** (F-28).

## W-10 Write pages with an AI

1. Give the AI the subject's `HOW_TO_WRITE_NOTES.md` (and `notes-map.md` for an overview).
2. The AI writes `.md` files into `notes/<Topic>/`.
3. The app shows them on the next refresh; ids are added automatically; if the user is editing a page the AI changed, saving asks before overwriting (F-15, F-17).

## W-11 Switch subject

1. Subject chip → pick another subject.
2. The app saves state and open boards, then shows the other subject (other tabs on the old subject reload with a message) (F-01).
