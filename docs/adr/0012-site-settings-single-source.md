# 0012. Site settings in one place (sample domain and support email)

- **Status:** Accepted
- **Date:** 2026-12-14
- **Deciders:** Owner

## Context

The domain will be bought when the product is ready, and the support address doesn't exist yet. Both appear on many pages, in emails and in the desktop app. The owner wants a sample value used everywhere, changeable in a single place.

## Decision

- One file, **`packages/shared/src/site.config.ts`**, holds the site-wide settings: product name, company/legal name (placeholder), **domain**, site URL, **support email**, social links.
- Until launch the samples are **`notesharbour.example`** and **`support@notesharbour.example`**. The `.example` domain is reserved for documentation and can never belong to someone else.
- Every app reads these values from that file — **no copies** of the domain or email anywhere else in code.
- **Per-environment overrides** come from build variables (e.g. `SITE_URL` for staging on `*.pages.dev`), documented in each app's `.env.example`; production values are set at launch without code edits.
- Secrets never go in this file (it is public).

## Alternatives considered

| Option                      | Why not chosen                                                                                                                                                           |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Hard-code values where used | Changing the domain would mean hunting through many files.                                                                                                               |
| Only environment variables  | Values would be scattered across CI and hosting settings and hard to see; the config file gives one readable default, with env overrides only where environments differ. |

## Consequences

- Changing the domain or support email at launch = edit one file (plus DNS/email setup).
- A CI check can search for the sample domain outside the config file to catch copies.
