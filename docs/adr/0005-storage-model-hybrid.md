# 0005. Storage model: Markdown files for pages, SQLite for app data

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Owner (question Q2 of the prototype audit)

## Context

The prototype stores everything as files: pages as Markdown, and personal state, boards, PDF annotations and indexes as JSON (`docs/specs/prototype/data-formats.md`). Plain Markdown pages are a real strength — portable, readable in any editor, and writable by AIs (prototype feature F-17). JSON files for everything else are fragile and slow as libraries grow: whole-file rewrites, last-write-wins (gap B5), no indexing for search.

## Decision

**Hybrid storage, per subject (a "library" folder):**

| Data                                                                                                                                                                                                                      | Where                                                 | Format                                                                          |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------- | ------------------------------------------------------------------------------- |
| Pages                                                                                                                                                                                                                     | `<Library>/notes/<Topic>/<slug>.md`                   | Markdown with the prototype's header (`id`, `title`, `group`) — unchanged rules |
| Subject info                                                                                                                                                                                                              | `<Library>/subject.json`                              | as in the prototype                                                             |
| App data: personal state (done, bookmarks, task ticks, reading position, folded topics, sort), boards (Scratchpad, Note Sheet, PDF annotations), page-id registry, creation dates, search index, PDF text index, settings | `<Library>/.notesharbour/app.db`                      | **SQLite** (WAL mode), schema migrations versioned                              |
| Attachments: PDFs, board images                                                                                                                                                                                           | `<Library>/.notesharbour/files/`                      | files named by content hash (as in the prototype)                               |
| Trash                                                                                                                                                                                                                     | `<Library>/.notesharbour/trash/`                      | deleted page/topic files + rows in `app.db`                                     |
| App-wide settings (window, theme, last library, licence)                                                                                                                                                                  | per-user app data folder (`%APPDATA%\Notes Harbour\`) | SQLite / DPAPI-protected file for the licence                                   |

## Alternatives considered

| Option                          | Why not chosen                                                                                             |
| ------------------------------- | ---------------------------------------------------------------------------------------------------------- |
| Files only (like the prototype) | Simplest import, but slow search, fragile JSON writes, and concurrent-write problems at scale.             |
| Database only                   | Fast and robust, but pages stop being plain files that other apps and AIs can edit; loses a core strength. |

## Consequences

- The app must **watch the `notes/` folder** for changes made by other programs and keep the prototype's rules: ids added to new files, duplicate ids fixed, deleted id lines restored, external edits detected before saving (conflict prompt).
- **Crash safety:** Markdown files written atomically (temp file + rename); SQLite transactions for app data.
- **Search** is backed by SQLite full-text search (FTS5) over page text, kept in sync with the files.
- The **heading-id and task-key rules** stay exactly as in the prototype, so imported reading positions and ticks remain valid.
- An **importer** can map a prototype subject folder (pages as-is; `data/*.json` → `app.db`; `data/pdfs`, `data/images` → `files/`). When it ships is question Q3.
- The hidden `.notesharbour/` folder keeps app data out of the user's way while staying inside the library, so a library folder can be copied or backed up as a whole.
- Details (tables, indexes, migrations) are designed in the desktop LLD (Step 6).
