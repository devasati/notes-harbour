# 0001. Core technology stack

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Owner (proposed and discussed with Claude)

## Context

Notes Harbour is being turned from a local website prototype (HTML/JS pages served by a small Python server) into a commercial product:

- a **Windows desktop application**, the actual product, which must work **fully offline after licence activation**;
- a **website and portal** for marketing, accounts, the 30-day trial, subscriptions, payments, licences and downloads, which must **not** be a browser version of the product;
- a **backend** that is the authority for accounts, payments, subscriptions and licence issuance.

Forces and constraints:

- Built by one developer (with Claude), step by step, to production grade.
- The owner's strongest skills are Python (FastAPI), Flutter/Dart, C++, PostgreSQL, Docker and AWS; the owner is open to learning.
- The app must support secure signed updates, a proper Windows installer, protected local licence storage and verification without internet.
- AI features may be added later; the stack must allow that without a rewrite (local models, a sidecar process, or cloud AI via the backend).
- Costs must stay low at launch.

## Decision

| Part               | Technology                                                                                                                                                                                                 |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Desktop app        | **Tauri 2**: UI in **TypeScript + React**, built with **Vite**; **SQLite** for local data; **Rust** core for licence verification (Ed25519), secure storage (Windows DPAPI), file access and the updater   |
| Backend            | **Python 3.12 + FastAPI**, with **Pydantic** (validation), **SQLAlchemy** (data access) and **Alembic** (migrations), as a **modular monolith**. One JSON API serves both the desktop app and the website. |
| Database           | **PostgreSQL**                                                                                                                                                                                             |
| CI/CD              | **Jenkins**, pipeline as code in a `Jenkinsfile`, with a **Windows build agent** for building and signing the desktop installer                                                                            |
| Containers         | **Docker** + **Docker Compose** for the backend and supporting services (not for the desktop app)                                                                                                          |
| Website and portal | see ADR-0003                                                                                                                                                                                               |
| Billing            | see ADR-0002                                                                                                                                                                                               |

**Not using** (unless a later ADR says otherwise): Electron, Flutter, pywebview, Qt, .NET/WPF for the desktop app; Next.js and Tailwind (ADR-0003); a browser version of the product; microservices or Kubernetes; Redis until a measured need appears; periodic online licence checks or offline grace periods; storing card data; GitHub Actions for CI/CD.

## Alternatives considered

| Option                     | Why not chosen                                                                                                                                                |
| -------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Flutter desktop**        | Owner does not want to depend on Flutter's own rendering engine.                                                                                              |
| **Qt 6 (C++)**             | Strong and mature, but the whole UI would be written in C++/QML, with slower development and more risk of memory bugs; no reuse of web UI skills.             |
| **PySide6 (Python + Qt)**  | Larger installer, Python code is easy to extract (weakens licence protection), PyInstaller builds are often flagged by antivirus, no built-in signed updater. |
| **Electron**               | About 150 MB per install and heavier on older PCs; no advantage over Tauri for this product.                                                                  |
| **pywebview**              | Good for internal tools, but no built-in installer, signed updater or permission model; few commercial products use it.                                       |
| **.NET (WPF/WinUI)**       | Windows-only, a new language, UI written from scratch; .NET code is easy to decompile.                                                                        |
| **Django** (backend)       | Would bring a built-in admin and auth, but the owner already knows FastAPI and the backend is mainly an API.                                                  |
| **GitHub Actions** (CI/CD) | Owner chose Jenkins (familiar from their experience).                                                                                                         |

## Consequences

- **Languages:** TypeScript (most UI code), Python (backend), a small amount of Rust (licence, secure storage, file access), SQL.
- **Desktop:** Tauri provides the MSI/NSIS installer, a signed auto-updater and a permission model; the installer is about 5–15 MB plus our assets. Rust parts are kept small and well tested.
- **Backend:** FastAPI gives OpenAPI documentation automatically; things it doesn't include (CSRF, sessions for the website, admin UI) are added with small libraries (see ADR-0003).
- **Jenkins:** needs a server we run ourselves and a Windows agent; where these run, and how the code-signing key is protected, is a pending decision (`CLAUDE.md` section 4.1) settled before the pipeline skeleton is built (Step 3).
- **AI later:** possible via ONNX Runtime (Rust or in the WebView), a Python sidecar process, or cloud AI through the backend, behind one "AI service" boundary in the app.
- **Hosting, email, job queue, domain and code signing** are decided when their stage starts (pending decisions).
