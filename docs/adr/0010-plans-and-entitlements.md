# 0010. Plans, prices and entitlements

- **Status:** Accepted
- **Date:** 2026-12-14
- **Deciders:** Owner
- **Supersedes in part:** ADR-0002 (adds the Free plan and the yearly prices)

## Context

ADR-0002 set monthly and yearly billing for Basic and Pro. The owner has now set the yearly prices, added a permanent Free plan, and assigned features to plans. The product brief requires one central entitlement system — plan features must never be hard-coded across the apps.

## Decision

| Plan      | Price                                 | Includes                                                                                                                                                                 |
| --------- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| **Free**  | ₹0, permanent                         | Core notes experience with limits: **up to 2 subjects**; no notes backup; no PDF board (exact limits finalised per feature)                                              |
| **Basic** | **₹599 / month** or **₹6,000 / year** | **Unlimited subjects**, **notes backup**, **PDF board**, and everything in Free                                                                                          |
| **Pro**   | **₹899 / month** or **₹8,000 / year** | Everything in Basic + **AI features**: ask anything from your notes, generate AI notes, handwriting helper — **all shown as "coming soon"** (not in the 1.0 build scope) |

- **Free trial:** 30 days of paid features for new eligible users (which plan's features — Basic or Pro — confirmed in Step 7); afterwards the user stays on Free or pays.
- **Yearly saving** (computed, not typed): Basic about 17%, Pro about 26%.
- **Every new feature** is assigned to Free, Basic or Pro **by the owner when it is planned** (CLAUDE.md §2).
- **One source of truth:**
  - **Now (website, Step 4):** `packages/shared/src/plans.ts` — plans, prices, currency, trial length, and the feature list with each feature's tier and a "coming soon" flag. Pages only display this data.
  - **Step 7–8:** moved into the database (`plans`, `plan_prices`, `plan_features`), editable in the admin panel; `plans.ts` becomes seed data; the API serves prices and features; the desktop app receives its allowed features **inside the signed licence** so checks work offline.
- Code checks features by **feature key** (e.g. `subjects.unlimited`, `pdf.board`, `backup.notes`) through one entitlement service — never by comparing plan names.

## Alternatives considered

| Option                         | Why not chosen                                                                  |
| ------------------------------ | ------------------------------------------------------------------------------- |
| No Free plan (trial, then pay) | Owner chose a permanent Free plan for growth.                                   |
| Prices in page code            | Changes would need code edits in several places; breaks the single-source rule. |

## Consequences

- The pricing page, plan comparison, checkout, invoices, licences and the desktop app all read the same data.
- Prices shown include the currency (INR); GST presentation is decided with the legal/billing setup (Step 7).
- Changing a plan later is a data change (admin), not a code change, from Step 7.
