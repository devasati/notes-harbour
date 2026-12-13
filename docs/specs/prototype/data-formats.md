# Prototype data formats (on disk)

How the prototype stores everything today. The desktop app will need to **import existing subject folders** (gaps Q3), so these formats — and the rules that saved data depends on — are recorded exactly.

## Folder layout

```
Notes/                         (root; subjects live next to engine/)
├── engine/                    the app (not user data)
└── <Subject>/                 one folder per subject
    ├── subject.json           { "name": "...", "tagline": "..." }
    ├── Start.bat              launcher (prototype only)
    ├── HOW_TO_WRITE_NOTES.md  guide for AIs (copied from the template)
    ├── notes-map.md           generated overview of all pages (do not edit)
    ├── notes/
    │   └── <Topic>/           a topic = a folder
    │       ├── <slug>.md      a page
    │       └── img/…          optional images used by pages (relative links)
    ├── data/
    │   ├── state.json         personal state (see below)
    │   ├── ids.json           { pageId: "Topic/file.md" } registry
    │   ├── created.json       { pageId: creationTimeMs }
    │   ├── scratch/<id>.json  Scratchpad drawing per page
    │   ├── sheet/<id>.json    Note Sheet per page
    │   ├── pdfboard/<id>.json PDF annotations per page
    │   ├── pdfs/<hash>.pdf    attached PDFs (hash = first 20 hex of SHA-1)
    │   ├── pdfs/index.json    { pageId: { hash, name, size } }
    │   ├── pdf-index/<hash>.json  cached PDF text index
    │   ├── images/<hash16>.<ext>  board images (hash = first 16 hex of SHA-1)
    │   └── backup-before-ids/ one-time backup made when old data was migrated to ids
    └── trash/
        ├── index.json         [ { key, kind, name, from, path, ids, pages, deleted } ]
        └── <key>/…            one folder per deleted page or topic
```

A folder counts as a subject if it contains `subject.json` or `notes/` (and is not `engine`).

## Page file (`notes/<Topic>/<slug>.md`)

```markdown
---
id: n-1a2b3c4d
title: Shared responsibility model
group: Cloud
---

# Shared responsibility model

Body in Markdown…
```

- `id:` permanent (`n-` + 8 hex); never changes; added automatically to files without one (after 3 s untouched). Duplicate ids get a new one.
- `title:` display name (any characters, ≤120). `group:` always equals the topic folder name.
- File name = slug of the title at creation (lowercase, `-`, ≤50 chars), `-2`, `-3` on clashes; not changed by renames.
- Line endings normalised to LF; UTF-8.

## Personal state (`data/state.json`)

| Key          | Type                                      | Meaning             |
| ------------ | ----------------------------------------- | ------------------- |
| `done`       | `{ pageId: timeMs }`                      | pages marked done   |
| `fav`        | `[pageId]`                                | bookmarks           |
| `checks`     | `{ pageId: { taskKey: bool } }`           | task checkbox ticks |
| `reading`    | `{ pageId: { h: headingId, t: timeMs } }` | reading position    |
| `last`       | `pageId`                                  | last page read      |
| `collapsed`  | `[topicName]`                             | folded topics       |
| `sort`       | `az` \| `za` \| `new` \| `old`            | sort order          |
| `theme`      | `light` \| `dark`                         | theme               |
| `textSize`   | `0` \| `1` \| `2`                         | 16 / 20 / 24 px     |
| `editorSync` | bool                                      | editor scroll sync  |

**Compatibility rules saved data depends on (must be kept by any importer/renderer):**

- **Heading id** = `slug(raw heading text)`; for h1–h3, duplicates get `-2`, `-3`; h4–h6 avoid ids already used. `slug` = lowercase, non-alphanumerics → `-`, trimmed.
- **Task key** = `slug(task text)`.

## Boards

**Scratchpad** `data/scratch/<id>.json`: `{ "shapes": [Shape…], "view": { "x", "y", "k" } }`
**Note Sheet** `data/sheet/<id>.json`: `{ "pages": [ { "bg": "blank|lined|grid|dots|cornell|todo|iso" } ], "shapes": [Shape…] }` — pages are 794×1123 with 48 px gaps; page _i_ starts at y = i × 1171.
**PDF annotations** `data/pdfboard/<id>.json`: `{ "shapes": [Shape…], "hash": "<pdf hash>" }` — ignored if the hash differs from the attached PDF.
**PDF text index** `data/pdf-index/<hash>.json`: `{ "pages": [ { "t": "page text", "i": [[start, length, x, y, w, h], …] } ] }` (PDF units).

**Shape** (common fields): `t` (type), `id`, `rot` (degrees), plus per type:

| `t`      | Fields                                                                        |
| -------- | ----------------------------------------------------------------------------- |
| `geo`    | `x y w h kind text color size fill dash`                                      |
| `sticky` | `x y w h text color size list?`                                               |
| `text`   | `x y w h text color size list`                                                |
| `icon`   | `x y w h f` (icon file path)                                                  |
| `image`  | `x y w h src` (image file name)                                               |
| `code`   | `x y w h text numbers size`                                                   |
| `frame`  | `x y w h kind color size screen?`                                             |
| `line`   | `p1 p2 from fromSide to toSide head routing bend? mid? color size dash text?` |
| `pen`    | `pts [[x,y,pressure?]…] color size`                                           |
| `marker` | `pts [[x,y]…] color size`                                                     |

Values: `color` ∈ ink, grey, violet, blue, sky, green, yellow, orange, red, pink · `size` ∈ s, m, l, xl · `fill` ∈ none, semi, solid · `dash` ∈ solid, dashed, dotted · `routing` ∈ elbow, straight · `head` ∈ none, end, both · `list` ∈ none, disc, circle, square, dash, arrow, check, num, alpha, roman · sides ∈ n, e, s, w.

## Trash

`trash/index.json` entries: `{ key: "tYYYYMMDDhhmmss<hex>", kind: "page"|"topic", name, from: topic, path: "<key>/<file or folder>", ids: [pageId], pages: n, deleted: timeMs }`. Loose `.md` files in `trash/` without an entry are listed too (key `old:<path>`).

## Limits

Images ≤30 MB (png, jpg, jpeg, gif, webp, svg); board images >2000 px or >1.5 MB re-encoded to WebP; PDFs ≤200 MB, must start with `%PDF-`; names ≤60 (subject, topic) / ≤120 (page title) characters.
