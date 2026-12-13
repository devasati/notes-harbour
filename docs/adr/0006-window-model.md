# 0006. Window model: one window, switch subjects

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Owner (question Q1 of the prototype audit)

## Context

The prototype shows one subject per browser tab and needs a safety mechanism (HTTP 409 + reload) when another tab switches subject. The desktop app must decide how subjects map to windows.

## Decision

Release 1.0 has **one main window that shows one subject at a time**. The subject menu switches subjects in place; before switching, everything is saved (open editor asks about unsaved changes, boards and state are flushed) — the same behaviour as the prototype. The last opened subject is reopened at start.

## Alternatives considered

| Option                                                              | Why not chosen                                                                                                                                 |
| ------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| Multiple windows from 1.0 (one per subject, or several per subject) | More flexible, but needs window management, cross-window state and concurrent-save handling; not needed to deliver the prototype's experience. |

## Consequences

- Simpler app shell, state and saving; no cross-window synchronisation in 1.0.
- The design keeps the door open for more windows later: library access goes through services that could serve several windows, not through global singletons.
- A second instance of the app started by the user (e.g. double-clicking the shortcut again) focuses the existing window instead of opening another (Tauri single-instance).
