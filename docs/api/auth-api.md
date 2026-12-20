# API contract: accounts and sign-in (v1)

- **Version:** 1 · **Date:** 2026-12-19 · **Step:** 5
- **Base address:** `/api/v1`. Locally that's http://localhost:8000/api/v1; the interactive docs are at http://localhost:8000/docs.
- **Machine-readable contract:** [`openapi.json`](openapi.json). It's exported from the code (`pnpm api:openapi`), and Jenkins fails if it's out of date. The website's TypeScript types are generated from it.
- **Design:** [API LLD](../lld/api-lld.md), ADR-0014.

## Conventions

- **Bodies:** JSON in and out, UTF-8.
- **Cookies:** the website calls the API with `credentials: 'include'`. The API sets and reads httpOnly cookies (`nh_access`, `nh_refresh`, `nh_csrf`); the website never reads them.
- **CSRF:** every `POST`, `PUT`, `PATCH` and `DELETE` needs the header `X-CSRF-Token: <value from GET /auth/csrf>`. Otherwise it gets 403 `csrf_failed`.
- **Errors** always look like this:

```json
{
  "error": {
    "code": "validation_error",
    "message": "Please check the highlighted fields.",
    "fields": { "email": "Enter a valid email address." }
  }
}
```

The codes are listed in the [API LLD §6](../lld/api-lld.md#6-errors). Responses also carry an `X-Request-ID` header, which you can quote when reporting a problem.

## Shared shapes

**`User`** (returned by sign-in and `/users/me`):

```json
{
  "id": "6f1c2d1e-8a4b-4c55-9a1a-2f6f0b9a7c11",
  "email": "asha@example.com",
  "full_name": "Asha Verma",
  "role": "user",
  "email_verified": false,
  "created_at": "2026-12-19T10:15:00Z"
}
```

## Endpoints

### `GET /auth/csrf`

Gets the CSRF value; call it once when a page loads.

- **200:** `{"csrf_token": "q0p4…"}`. It also sets the `nh_csrf` cookie.

### `POST /auth/register`

Creates an account.

- **Body:**

  ```json
  { "full_name": "Asha Verma", "email": "asha@example.com", "password": "<password>", "accept_terms": true }
  ```

- **202:** no body. **The same answer whether or not the email is already registered.** A new email gets a verification link; an existing account gets an "account already exists" notice.
- **Errors:** 422 `validation_error` (name 1–100 characters, a valid email, password 8–128 characters and not equal to the email, `accept_terms` must be true); 429 `rate_limited`.
- **The user isn't signed in yet;** the website asks them to sign in after "Check your inbox".

### `POST /auth/verify-email`

Confirms an email address. The token comes from the `#token=` part of the emailed link.

- **Body:** `{"token": "…"}`
- **204:** verified, or already verified.
- **Errors:** 400 `link_invalid` (unknown, used or expired).

### `POST /auth/resend-verification`

Sends the verification link again.

- **Body:** `{"email": "asha@example.com"}`
- **202:** always the same answer.
- **Errors:** 429.

### `POST /auth/login`

Signs in.

- **Body:**

  ```json
  { "email": "asha@example.com", "password": "<password>", "remember_me": true }
  ```

- **200:** a `User`. It also sets `nh_access` and `nh_refresh`, kept for 30 days with `remember_me`, or as browser-session cookies (at most 12 h) without it.
- **Unverified users can sign in** (owner's choice); check `email_verified` in the response.
- **Errors:** 401 `invalid_credentials` (the same message for a wrong email, a wrong password or a disabled account); 422; 429 (with `Retry-After`).

### `POST /auth/refresh`

Gets a new access token using `nh_refresh`, and rotates the refresh token.

- **204:** new cookies are set.
- **Errors:** 401 `session_expired`. This includes a **reused** old refresh token, which also ends that whole sign-in on every device that shares it.

### `POST /auth/logout`

Signs out.

- **204:** the session is ended and the cookies are cleared. This works even if the user wasn't signed in.

### `POST /auth/forgot-password`

Sends a password-reset link, valid for 1 hour.

- **Body:** `{"email": "asha@example.com"}`
- **202:** always the same answer.
- **Errors:** 429.

### `POST /auth/reset-password`

Sets a new password from the emailed link. **This signs the user out everywhere.**

- **Body:**

  ```json
  { "token": "…", "password": "<new password>" }
  ```

- **204:** done. The user signs in with the new password.
- **Errors:** 400 `link_invalid`; 422 (password rules).

### `GET /users/me`

Returns the signed-in user.

- **200:** a `User`.
- **Errors:** 401 `not_authenticated`. The website then calls `/auth/refresh` once and retries.

### `GET /admin/users?page=1&page_size=20`

Lists users, for **admins only**.

- **200:**

  ```json
  {
    "items": [
      {
        "id": "…",
        "email": "…",
        "full_name": "…",
        "role": "user",
        "email_verified": true,
        "is_active": true,
        "created_at": "…",
        "last_login_at": "…"
      }
    ],
    "page": 1,
    "page_size": 20,
    "total": 1
  }
  ```

  `page_size` is 1–100.

- **Errors:** 401 if not signed in; 403 `forbidden` if not an admin.

### `GET /health/live` · `GET /health/ready`

These sit outside `/api/v1` and need no cookies.

- **`/health/live`:** 200 `{"status": "ok"}`.
- **`/health/ready`:** 200 `{"status": "ok", "database": "ok"}`, or 503 `{"status": "unavailable", "database": "unreachable"}`.

## Typical website sequence

```mermaid
sequenceDiagram
  participant W as Website
  participant A as API
  W->>A: GET /auth/csrf
  A-->>W: csrf_token (+ nh_csrf cookie)
  W->>A: POST /auth/login (X-CSRF-Token)
  A-->>W: User (+ nh_access, nh_refresh)
  W->>A: GET /users/me
  A-->>W: 401 (access token expired after 15 min)
  W->>A: POST /auth/refresh (X-CSRF-Token)
  A-->>W: 204 (new cookies)
  W->>A: GET /users/me (retry once)
  A-->>W: User
```
