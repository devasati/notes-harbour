"""
Email subjects and the website addresses emails link to. The email bodies are in `templates/`.

Links carry tokens after `#` (the URL fragment). Browsers never send the fragment to a server, so tokens
don't end up in server logs or `Referer` headers; the website page reads it and posts it to the API.
"""

PRODUCT_NAME = "Notes Harbour"

SUBJECT_VERIFY_EMAIL = "Confirm your email for Notes Harbour"
SUBJECT_ACCOUNT_EXISTS = "You already have a Notes Harbour account"
SUBJECT_RESET_PASSWORD = "Reset your Notes Harbour password"  # noqa: S105 (an email subject)  # pragma: allowlist secret
SUBJECT_PASSWORD_CHANGED = "Your Notes Harbour password was changed"  # noqa: S105 (an email subject)  # pragma: allowlist secret

# Website pages (paths only; the origin comes from settings.website_origin).
PATH_VERIFY_EMAIL = "/verify-email"
PATH_RESET_PASSWORD = "/reset-password"  # noqa: S105 (a path)
PATH_SIGN_IN = "/sign-in"
PATH_FORGOT_PASSWORD = "/forgot-password"  # noqa: S105 (a path)
