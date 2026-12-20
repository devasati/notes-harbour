# Database: ER diagram and migration rules

- **Version:** 1 · **Date:** 2026-12-19 · **Step:** 5
- **Database:** PostgreSQL 17. Locally it runs in Docker on port **5433** (ADR-0013). At launch it moves to Neon (ADR-0009).
- **Design:** [API LLD](../lld/api-lld.md), ADR-0014.

## 1. Tables (Step 5)

```mermaid
erDiagram
  users ||--o{ sessions : "signs in with"
  users ||--o{ one_time_tokens : "receives links"
  users ||--o{ audit_events : "is subject of"
  sessions ||--o| sessions : "replaced by"

  users {
    uuid id PK
    text email UK "stored lower-case"
    text full_name
    text password_hash "Argon2id"
    text role "user | admin"
    boolean is_active
    timestamptz email_verified_at "null = not verified"
    timestamptz terms_accepted_at
    timestamptz last_login_at
    timestamptz created_at
    timestamptz updated_at
  }
  sessions {
    uuid id PK
    uuid user_id FK
    uuid family_id "same for every token from one sign-in"
    bytea token_hash UK "SHA-256 of the refresh token"
    boolean remember
    timestamptz expires_at "fixed at sign-in"
    timestamptz revoked_at
    uuid replaced_by_id FK "set when rotated"
    timestamptz replaced_at "when it was rotated"
    text user_agent "first 255 characters"
    timestamptz created_at
  }
  one_time_tokens {
    uuid id PK
    uuid user_id FK
    text purpose "verify_email | reset_password"
    bytea token_hash UK "SHA-256"
    timestamptz expires_at
    timestamptz used_at
    timestamptz created_at
  }
  audit_events {
    bigint id PK
    uuid actor_user_id "null = anonymous"
    uuid target_user_id
    text action "e.g. auth.login_succeeded"
    inet ip
    jsonb details "small, never secrets"
    timestamptz created_at
  }
```

## 2. Details

| Table             | Keys and indexes                                                     | Rules                                                                                                                                           |
| ----------------- | -------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| `users`           | PK `id`; **unique** `email`                                          | The app lower-cases and trims the email before saving and searching. `role` is limited by a CHECK constraint to `user` or `admin`.              |
| `sessions`        | PK `id`; **unique** `token_hash`; index `user_id`; index `family_id` | One row per refresh token. Rotation adds a row with the same `family_id` and `expires_at`. Revoking a family sets `revoked_at` on all its rows. |
| `one_time_tokens` | PK `id`; **unique** `token_hash`; index (`user_id`, `purpose`)       | `purpose` is CHECK-limited. Issuing a new token marks the user's older unused tokens of the same purpose as used.                               |
| `audit_events`    | PK `id` (identity); index `target_user_id`; index `created_at`       | Append-only: the app never updates or deletes rows.                                                                                             |

**Foreign keys:**

- `sessions.user_id` and `one_time_tokens.user_id` use **ON DELETE CASCADE**: deleting a user removes their sessions and links.
- `audit_events` has **no foreign keys**, so the audit history survives user deletion (DPDP: account deletion is handled in Step 10).

**Column types as built:** the text columns are `varchar` with limits (email 254, full name 100, role 20, purpose 32, action 64, user agent 255); token hashes are 32-byte `bytea`.

**Times:** all `timestamptz`, in UTC. `created_at` and `updated_at` are set by the app's clock, so tests can control them.

## 3. Personal data stored (NFR-05)

| Data                    | Why                                      | Kept                                                                                 |
| ----------------------- | ---------------------------------------- | ------------------------------------------------------------------------------------ |
| Email, full name        | account, emails, invoices later          | while the account exists                                                             |
| Password hash           | sign-in                                  | while the account exists (the password itself is never stored)                       |
| Session user agent      | lets users recognise their devices later | until the session expires (expired sessions can be removed by a cleanup job, Step 7) |
| IP address (audit only) | security investigation                   | audit retention period decided with the privacy policy before launch                 |

## 4. Migration rules

- **Alembic only:** the schema is never changed by hand.
- **One migration per change,** with a readable name (`0001_initial`, `0002_…`).
- **Every migration has a working `downgrade`.** Jenkins tests upgrade → downgrade → upgrade on an empty database.
- **Migrations are reviewed like code.** Changes that would lose data (dropping or renaming columns) are done in two releases: add the new column and copy the data, then remove the old column later.
- **Autogenerate is a starting point only.** Every generated migration is read and fixed before committing.
- **The tests and the API use the same migrations:** the test database is built with `alembic upgrade head`, never with `create_all`, so the tests check the real schema.
