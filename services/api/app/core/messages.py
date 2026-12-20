"""
Every message the API shows to people, in one place (like the website's `content/` folder).

Error codes (the `code` field) are for programs; these messages are for humans and are safe to display.
"""

# ---------- Errors (API LLD §6) ----------
LINK_INVALID = "This link is invalid or has expired. Request a new one."
NOT_AUTHENTICATED = "Please sign in to continue."
INVALID_CREDENTIALS = "The email or password is incorrect."
SESSION_EXPIRED = "Your session has ended. Please sign in again."
FORBIDDEN = "You don't have access to this."
CSRF_FAILED = "Your session check failed. Refresh the page and try again."
VALIDATION_FAILED = "Please check the highlighted fields."
RATE_LIMITED = "Too many attempts. Please wait a moment and try again."
NOT_FOUND = "We couldn't find that."
METHOD_NOT_ALLOWED = "That action isn't allowed here."
INTERNAL_ERROR = "Something went wrong on our side. Please try again."

# ---------- Form fields ----------
FIELD_REQUIRED = "This field is required."
FIELD_INVALID = "Please check this field."
NAME_REQUIRED = "Enter your name."
NAME_TOO_LONG = "Use at most 100 characters."
EMAIL_INVALID = "Enter a valid email address."
PASSWORD_TOO_SHORT = "Use at least 8 characters."  # pragma: allowlist secret
PASSWORD_TOO_LONG = "Use at most 128 characters."  # pragma: allowlist secret
PASSWORD_SAME_AS_EMAIL = "Choose a password that isn't your email address."
TERMS_REQUIRED = "Please accept the Terms and Privacy Policy."
