# Notes Harbour — project charter

- **Version:** 1.0 · **Date:** 2026-12-13 · **Owner:** project owner (product decisions, approvals) · **Delivery:** Claude (design, code, tests, docs) with owner review

## 1. Vision

A **private, offline-first notes workspace for students and self-learners** on Windows: write and read rich study notes, sketch and diagram on boards, take notes on A4 pages, and read and annotate PDFs — all on your own computer, with your notes as plain files you own.

## 2. Problem

Learners juggle several tools: a notes app for text, a whiteboard app for diagrams, a PDF reader for course material, and paper for handwritten notes. Their material ends up scattered, online-only, or locked in proprietary formats. The Notes Harbour prototype showed that one local workspace can combine these well; it is not yet a product anyone can install, buy or rely on.

## 3. Target users

- **Primary:** students and self-learners (e.g. computer science and cloud certification learners) who study from notes, diagrams and PDFs.
- **Secondary:** professionals keeping a personal knowledge base, and people who like having an AI draft notes they then refine.
- **Devices:** Windows 10/11 laptops and desktops, including 2-in-1s with a pen. Must run well on older hardware (reference machine: owner's 2015 Intel i5-5200U laptop).

## 4. Goals and success criteria

| Goal                                                         | Success criterion (measured at 1.0 launch)                                                          |
| ------------------------------------------------------------ | --------------------------------------------------------------------------------------------------- |
| Deliver the prototype's experience as a polished Windows app | Every 1.0 functional requirement in `docs/specs/requirements.md` implemented and tested             |
| Work fully offline after activation                          | Offline licence test matrix passes (no network for the whole session, restarts included)            |
| Be fast on modest hardware                                   | Start-up < 3 s, no visible ink lag, page open < 300 ms on the reference laptop                      |
| Be safe with users' data                                     | No data loss in crash/kill tests; atomic writes; Trash with restore                                 |
| Sell it                                                      | Accounts, 30-day trial, Basic/Pro monthly & yearly plans via Razorpay, licences issued and verified |
| Run cheaply                                                  | Infrastructure ≤ ₹3,000/month at launch                                                             |
| Be production grade                                          | Definition of done (CLAUDE.md §2) met for every release item; docs current                          |

## 5. Scope

**In scope — release 1.0**

- **Desktop app (the product):** all prototype features (subjects, topics, pages, Markdown reading and editing, search, Trash, bookmarks, done ticks, reading memory, Scratchpad, Note Sheet, PDF board with search, themes), in the new brand palette; licence status; About/version; update check.
- **Website and portal:** landing page, features, pricing, FAQ, contact, legal pages; registration, login, email verification, password reset; account dashboard (subscription, licence, devices, downloads).
- **Backend:** auth, users, plans and entitlements, 30-day trial, Razorpay payments and webhooks, subscriptions, licences and devices, releases and downloads, audit log, basic admin (SQLAdmin).

**Release 1.1+ (later)**
Coupons, finer-grained roles, admin dashboards with charts, support tooling, multi-window, export/print, importer for prototype folders (if not in 1.0 — question Q3), other operating systems, AI features.

**Out of scope (now)**
Handwriting recognition, OCR and any AI/ML models; a browser version of the product; mobile apps; team/organisation accounts.

## 6. Constraints

- **People:** one owner (also a student), Claude as developer; part-time.
- **Process:** every stage designed, planned, approved, built, tested and documented in order (CLAUDE.md §2).
- **Technology:** decided in ADR-0001–0008 (Tauri 2, React/TypeScript, FastAPI, PostgreSQL, Jenkins, hybrid storage…).
- **Offline:** after activation, no internet required until the signed licence expires (no grace periods).
- **Budget:** free tiers first; each paid service justified in an ADR.
- **Legal (India first):** DPDP Act 2023, IT Act, consumer protection, GST invoicing; Razorpay KYC needs a live website with legal pages; code signing needs a certificate; IAM-style research data is not used.
- **Brand:** palette ADR-0004.

## 7. Stakeholders

| Role                  | Who                | Interest                                  |
| --------------------- | ------------------ | ----------------------------------------- |
| Owner / product owner | project owner      | product direction, approvals, budget      |
| Developer             | Claude             | design, code, tests, documentation        |
| Users                 | students, learners | a reliable, fast, private notes workspace |
| Payment provider      | Razorpay           | compliant integration, KYC                |
| Authorities           | GST, DPDP          | tax and privacy compliance                |

## 8. Top risks

| Risk                                             | Impact                         | Mitigation                                                                                             |
| ------------------------------------------------ | ------------------------------ | ------------------------------------------------------------------------------------------------------ |
| Scope too large for one part-time developer      | Late or unfinished             | Cut-down 1.0 (CLAUDE.md §3); one stage at a time; nothing added without approval                       |
| Pen/ink performance in a WebView on old hardware | Poor writing feel              | Measure early (desktop step); keep ink rendering lean; fall back to Rust-side processing if needed     |
| Offline licences can be tampered with            | Lost revenue                   | Ed25519 signatures, device binding, DPAPI, clock-rollback checks; limitation documented (CLAUDE.md §7) |
| Payments / GST / KYC setup delays                | Can't sell                     | Start business setup before Step 7; website legal pages early (Step 4)                                 |
| Code-signing certificate delay                   | SmartScreen warnings           | Decide route before Step 9; budget for it                                                              |
| Jenkins depends on the owner's PC                | Builds stop when the PC is off | Accepted for now (ADR-0007); revisit before launch                                                     |
| Data loss in a notes app                         | Loss of trust                  | Atomic writes, SQLite transactions, Trash, crash tests, backups guidance                               |
| Third-party icon/asset terms                     | Legal exposure                 | Owner supplies vetted icons; notices for all libraries                                                 |

## 9. Milestones

The roadmap in CLAUDE.md §10 (Steps 0–13) is the milestone plan; each step is a GitHub milestone.
