# Prototype audit — overview

**What this is:** a record of what the Notes Harbour website prototype does today, written before the product is rebuilt (CLAUDE.md §3: the prototype is the functional reference). Nothing here is a design for the new app; the HLD/LLD come in later steps.

- **Prototype location (read-only):** `C:\Users\PLN-IND\Downloads\Notes\` — `engine/` is the app, `Demo/` is a sample subject.
- **Audit date:** 2026-12-13. **Method:** every source file read in full; the app run on a _copy_ of `engine/` + `Demo/` (port 8090, headless Edge) for observation and screenshots. The original files were checksummed before and after (unchanged).
- **Out of scope here:** the icon library's contents (the owner will supply icons and their details when that feature is built), and the owner's own subject `Notes System/` (only its folder structure was looked at).

## Documents

| File                                                         | Contents                                                                                                                                                      |
| ------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [features.md](features.md)                                   | **Feature inventory** — every feature with purpose, workflow, inputs, processing, outputs, settings, dependencies, errors and expected desktop implementation |
| [workflows.md](workflows.md)                                 | Main user workflows, step by step, with flow diagrams                                                                                                         |
| [ui-reference.md](ui-reference.md)                           | Screens, layout, components, states and the prototype's current look (with screenshots)                                                                       |
| [data-formats.md](data-formats.md)                           | How everything is stored on disk today (needed to import existing data into the desktop app)                                                                  |
| [dependencies-and-licences.md](dependencies-and-licences.md) | Third-party libraries, fonts and assets, versions and licences                                                                                                |
| [gaps-and-questions.md](gaps-and-questions.md)               | Bugs, limits, prototype-only parts, and open questions for the owner                                                                                          |

## What the prototype is

A **local, offline notes workspace** that runs as a small Python web server plus a browser page:

- **Subjects** (separate workspaces) contain **topics** (folders) of **pages** (Markdown files).
- Pages are read as rich documents (maths, code, diagrams, callouts, tasks) and written in a Markdown **editor** with live preview.
- Every page also has three **boards**: an infinite **Scratchpad** whiteboard, a multi-page A4 **Note Sheet**, and a **PDF** board for reading and annotating one attached PDF.
- Personal reading data: done ticks, bookmarks, task ticks, "continue reading" position, sort order, theme, text size.
- A **Trash** for deleted pages and topics.
- Files are plain Markdown on disk, designed so an **AI can write pages** directly (a guide file `HOW_TO_WRITE_NOTES.md` and a generated `notes-map.md`).

## As-is architecture

```mermaid
flowchart LR
  subgraph Browser["Browser tab (engine/index.html)"]
    main["main.js<br/>App (composition root, router)"]
    core["core.js<br/>Api · StateStore · EventBus · Dialog · Menu · Tooltip · SubjectTag"]
    notes["notes/*<br/>services · views · manage · editor · markdown"]
    boards["scratch/*<br/>Scratchpad · NoteSheet · PdfBoard<br/>shapes · tools · ui · connector · geo · frames · viewport"]
    vendor["vendor/*<br/>markdown-it · KaTeX · highlight.js · DOMPurify · Mermaid · PDF.js"]
    main --> core & notes & boards
    notes --> vendor
    boards --> vendor
  end
  subgraph Server["engine/server.py (Python, 127.0.0.1:8081/8080/8082)"]
    H["Handler (HTTP router)"]
    SM["SubjectManager"] --> S["Subject"]
    S --> NR["NotesRepository"] & JS["JsonStore"] & PS["PdfStore"]
    NR --> IM["IdMigrator"]
  end
  subgraph Disk["Subject folder on disk"]
    md["notes/&lt;Topic&gt;/*.md"]
    data["data/ (state, boards, images, PDFs, indexes)"]
    trash["trash/"]
  end
  Browser -- "JSON over HTTP /api/*" --> H
  H --> SM
  NR --> md & trash
  JS --> data
  PS --> data
```

**Source files (all covered in [features.md](features.md)):**

| File                                                 |    Lines | Role                                                                                                                                |
| ---------------------------------------------------- | -------: | ----------------------------------------------------------------------------------------------------------------------------------- |
| `engine/server.py`                                   |      806 | HTTP server; subjects; pages/topics CRUD; trash; ids; PDFs (streamed upload, range download); images; board and state storage       |
| `engine/index.html`                                  |       29 | Page shell: header, side panel, page area, three board containers, vendored scripts                                                 |
| `engine/styles.css`                                  |      361 | All styling: site theme (light/dark), boards (always dark), editor, dialogs, responsive rules                                       |
| `engine/js/main.js`                                  |      124 | App composition root, hash router, theme/text size, PDF upload/open/replace/remove, opening boards and editor                       |
| `engine/js/core.js`                                  |      136 | Helpers, EventBus, SubjectTag (multi-tab safety), Api, StateStore, Tooltip, Dialog, Menu                                            |
| `engine/js/notes/services.js`                        |       76 | NotesRepository (load/sort), Progress, Bookmarks, Search, ReadingMemory                                                             |
| `engine/js/notes/views.js`                           |      231 | Sidebar, Home, Note, Trash, Find views; Header (search, size, theme, trash, menu)                                                   |
| `engine/js/notes/manage.js`                          |      137 | New/rename/move/delete page and topic; trash restore/delete/empty; subject menu, new subject, settings                              |
| `engine/js/notes/editor.js`                          |      164 | Markdown editor: toolbar, shortcuts, preview, sync scroll, save with conflict check                                                 |
| `engine/js/notes/markdown.js`                        |      328 | Markdown renderer and post-render enhancements (copy buttons, anchors, Mermaid)                                                     |
| `engine/js/scratch/scratchpad.js`                    |      438 | Board controller: modes, history, tools, input (mouse/pen/touch), zoom, images, overlay, persistence                                |
| `engine/js/scratch/tools.js`                         |      237 | Tools: select, hand, eraser, pencil, highlighter, line/arrow, shapes, sticky, text, code, frame, icon                               |
| `engine/js/scratch/shapes.js`                        |      281 | Shape classes, registry, store, pen path, style palette and sizes                                                                   |
| `engine/js/scratch/ui.js`                            |      314 | Board UI: toolbar, shape picker, popups, style panel, zoom bar, top bar, mode bar, selection bar, confirm, icon picker, text editor |
| `engine/js/scratch/sheet.js`                         |      165 | Note Sheet (A4 pages, backgrounds, page menu, scrollbar)                                                                            |
| `engine/js/scratch/pdf.js`                           |      185 | PDF board (rendering, search, passwords)                                                                                            |
| `engine/js/scratch/connector.js`                     |       47 | Connector routing (elbow/straight, bends)                                                                                           |
| `engine/js/scratch/geo.js`                           |       33 | Catalogue of 20 geometric shapes                                                                                                    |
| `engine/js/scratch/frames.js`                        |       26 | 9 device frames                                                                                                                     |
| `engine/js/scratch/viewport.js`                      |       18 | Pan/zoom maths                                                                                                                      |
| `engine/template/HOW_TO_WRITE_NOTES.md`, `Start.bat` |  225 + 8 | Copied into each new subject: AI writing guide; launcher                                                                            |
| `engine/tests/md-cases.js`, `md-test.html`           | 112 + 34 | Markdown renderer tests (in-browser), incl. compatibility of ids/keys with the old renderer                                         |
| `engine/tools/import_icons.py`                       |       44 | One-off script that built `engine/icons/` from provider packages                                                                    |
| `engine/img/*.svg`, `engine/fonts/*.woff2`           |        — | Logo (mark, full, source) and Shantell Sans font                                                                                    |

**Design patterns already used (worth keeping):** composition root + dependency injection (`main.js`), Repository, Observer (`EventBus`), Strategy (tools), Template Method + Factory/Registry (shapes), Memento (undo history), Facade (board controller), Gateway (`Api`).

## How it runs today (prototype only)

1. Each subject folder has a `Start.bat` that runs `python ../engine/server.py <subject>`.
2. The server takes the first free port of 8081, 8080, 8082 (or, if Notes Harbour is already running, tells that server to switch to this subject and opens the browser there).
3. The browser shows the page; everything is saved through the local API into the subject folder.

None of this start-up model carries over: the desktop app is a single installed program (see [gaps-and-questions.md](gaps-and-questions.md)).
