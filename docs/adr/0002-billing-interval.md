# 0002. Billing interval: monthly and yearly

- **Status:** Accepted
- **Date:** 2026-12-13
- **Deciders:** Owner

## Context

The initial plans are **Basic (₹599)** and **Pro (₹899)**, with a **30-day free trial**. The billing interval was undecided. It matters for the whole commercial design: subscription records, Razorpay setup, invoices, and especially licensing, because the desktop app works **fully offline until the signed licence expires**, with no periodic online checks and no grace period (`CLAUDE.md` section 7).

## Decision

Each plan is offered with **both a monthly and a yearly billing interval**.

- ₹599 (Basic) and ₹899 (Pro) are the **monthly** prices.
- The **yearly** prices are not fixed yet (expected to be discounted); they are a pending decision needed before payments are built (Step 7).
- All prices are **configurable** (admin/configuration), never hard-coded in the app or website.

## Alternatives considered

| Option              | Why not chosen                                                           |
| ------------------- | ------------------------------------------------------------------------ |
| Monthly only        | Simpler, but no option for users who prefer paying once a year.          |
| Yearly only         | Higher upfront price lowers sign-ups after the trial.                    |
| Lifetime (one-time) | No recurring revenue to cover ongoing costs (hosting, updates, support). |

## Consequences

- **Plans:** each plan has two prices (monthly, yearly) and the same feature entitlements; entitlements stay in one central place.
- **Payments:** Razorpay Subscriptions supports both intervals; renewals, failures and cancellations arrive through verified webhooks.
- **Invoices:** one invoice per billing cycle (monthly or yearly), with GST as applicable.
- **Licensing:** a licence's expiry follows the paid period, so about one month for monthly and about one year for yearly, and never later than the subscription's paid-until date.
- **Offline users on monthly plans** must connect to the internet about once a month for the app to receive the renewed licence. This follows directly from the full-offline rule (no grace periods) and must be explained clearly to users (in-app licence status, website FAQ).
- **Switching interval** (monthly ↔ yearly) is a plan change: handled in the subscription design (Step 7), including proration rules, to be decided then.
- **Trial:** unchanged, 30 days, then the user chooses a plan and interval.
