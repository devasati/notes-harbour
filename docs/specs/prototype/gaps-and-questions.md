# Prototype gaps, limits and open questions

What the audit found that the rebuild must fix, drop or decide. Items marked **Q** need the owner's decision; each will become an ADR or a requirement when its stage is planned.

## 1. Bugs and rough edges (fix in the rebuild)

| #   | Finding                                                                                                                                                                                                                                                         | Where                              | Evidence                                                                |
| --- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------- | ----------------------------------------------------------------------- |
| B1  | **PDF search highlights can sit slightly off the matched letters** (positions inside a text run are estimated, not measured)                                                                                                                                    | `scratch/pdf.js` `PdfSearch.rects` | observed (screenshot 21)                                                |
| B2  | **The local API can be called by other web pages** in the same browser: it has no authentication or origin check, and "simple" POST requests (e.g. `/api/note/delete`) don't need CORS — a malicious site could change or delete notes while the prototype runs | `server.py` `Handler`              | from code (prototype only; the desktop app won't expose an HTTP server) |
| B3  | Inconsistent deletion places: pages can only be deleted from the side panel, topics only from the Home page                                                                                                                                                     | `views.js`, `manage.js`            | from code                                                               |
| B4  | Duplicate/dead code: the toolbar checks `dup` twice; several CSS rules are defined twice (`.actions`, `.zoombar`, `.tools`)                                                                                                                                     | `ui.js`, `styles.css`              | from code                                                               |
| B5  | Personal state is one JSON file written whole; two tabs on the same subject overwrite each other's state changes (last write wins)                                                                                                                              | `core.js` `StateStore`             | from code                                                               |
| B6  | Changing a task's text loses its tick (key = task text) — by design, but surprising                                                                                                                                                                             | `markdown.js`                      | from code                                                               |
| B7  | Search is a simple substring match over titles and bodies; it doesn't cover board text or PDF text (PDF search exists only inside the PDF board)                                                                                                                | `services.js`                      | from code                                                               |

## 2. Missing features users would expect (candidates, need approval — not in the prototype)

- No **export** (page/board/sheet to PDF or image, subject to a zip) and no **print**.
- No **backup/restore** in the UI (only the files themselves).
- The editor has **no image insertion**; images for pages must be copied into the notes folder by hand.
- No undo for page/topic rename or move (only Trash for deletions).
  These are listed so they aren't forgotten; per CLAUDE.md §3 they are **not** added without approval.

## 3. Prototype-only parts (not carried over)

- `Start.bat` per subject, the Python HTTP server, ports 8081/8080/8082, "switch the already-running server", one subject per server.
- Multi-tab safety (`SubjectTag`, HTTP 409 "subject changed", reload).
- HTTP upload/streaming of PDFs and images, range requests, `sendBeacon` saves.
- Legacy migrations: path-based ids → permanent ids (`IdMigrator`, `backup-before-ids`), old trash files without an index entry, old stretched device frames.
- Phone-size view-only board rule (desktop targets PCs and 2-in-1 tablets).

## 4. Testing as found

- **Existing:** Markdown renderer tests (`engine/tests/md-cases.js`, run in the browser via `md-test.html`), including compatibility checks of heading ids and task keys against the old renderer.
- **Not in the repo:** server tests, board tests, end-to-end tests (earlier ad-hoc Playwright runs were not kept).
- The product needs all levels (CLAUDE.md §6 testing rules).

## 5. Open questions for the owner

| #      | Question                                                                                                                                                                                                              | Why it matters                                                | Needed by                                                              |
| ------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------- | ---------------------------------------------------------------------- |
| **Q1** | One subject per window, or several subjects open at once (tabs/windows)?                                                                                                                                              | App shell design                                              | ✅ Answered: one window, switch subjects (ADR-0006)                    |
| **Q2** | **Storage model:** keep pages as plain Markdown files in a visible folder (portable, editable by other apps and AIs — the prototype's "AI writes pages" workflow, F-17), or store everything in an internal database? | Core architecture, AI workflow, backup, sync later            | ✅ Answered: hybrid — Markdown files + SQLite (ADR-0005)               |
| **Q3** | Should the desktop app **import existing prototype subjects** (incl. your `Notes System`) — in 1.0 or later?                                                                                                          | Importer scope; formats in [data-formats.md](data-formats.md) | Desktop LLD (Step 6)                                                   |
| **Q4** | Where should subjects live by default (e.g. `Documents\Notes Harbour\`), and can the user choose?                                                                                                                     | Install/storage design                                        | Desktop LLD                                                            |
| **Q5** | Boards are always dark in the prototype. In the product: dark canvas in both themes, or follow the light/dark theme with the brand palette?                                                                           | Design tokens                                                 | ✅ Answered: boards follow the light/dark theme (ADR-0011)             |
| **Q6** | Board drawing colours: keep the 10 drawing colours, or derive them from the brand?                                                                                                                                    | Design tokens, saved data compatibility                       | ✅ Answered: keep the 10, tuned for light and dark (ADR-0011)          |
| **Q7** | Keep both light and dark themes? (dark variants of the brand palette need designing)                                                                                                                                  | Design tokens                                                 | ✅ Answered: yes, everywhere (ADR-0011)                                |
| **Q8** | Reading font: keep Georgia/serif for page text, or a brand font?                                                                                                                                                      | Typography tokens                                             | ✅ Answered: Inter for UI and text, Shantell Sans on boards (ADR-0011) |
| **Q9** | **Which features are Basic and which are Pro?** (e.g. PDF board, Note Sheet, number of subjects)                                                                                                                      | Entitlements and licensing                                    | ✅ Answered: Free / Basic / Pro (ADR-0010; FR-42)                      |

## 6. Strengths to keep (worth preserving explicitly)

Permanent page ids; crash-safe atomic writes; autosave; conflict protection when files change outside the app; Trash with purge of related data; rich Markdown with sanitisation; boards opening in View mode; pen/touch handling (palm rejection, pressure, finger toggle); A4 sheet with backgrounds; PDF annotation without modifying the PDF; search index caching; consistent dialogs, menus, tooltips with key hints and undo toasts; clean module design (Strategy, Factory/Registry, Memento, Repository, Observer, composition root).
