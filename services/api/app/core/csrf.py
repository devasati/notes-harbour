"""
CSRF protection ("double submit", ADR-0014).

A malicious site can make a visitor's browser send a request to our API with our cookies attached, but it
can't read our responses or set our headers. So every state-changing request must carry an `X-CSRF-Token`
header equal to the httpOnly `nh_csrf` cookie. The website gets the value from `GET /auth/csrf`.
"""

import hmac
import secrets

from fastapi import Request

from app.core.errors import CsrfFailed
from app.core.security.cookies import CSRF_COOKIE

CSRF_HEADER = "X-CSRF-Token"
_SAFE_METHODS = frozenset({"GET", "HEAD", "OPTIONS"})


def new_csrf_token() -> str:
    return secrets.token_urlsafe(32)


def csrf_matches(header_value: str | None, cookie_value: str | None) -> bool:
    if not header_value or not cookie_value:
        return False
    # Constant-time comparison: the time taken doesn't reveal how many characters matched.
    return hmac.compare_digest(header_value.encode(), cookie_value.encode())


def verify_csrf(request: Request) -> None:
    """FastAPI dependency on every /api/v1 route; reading requests (GET) don't need the token."""
    if request.method in _SAFE_METHODS:
        return
    if not csrf_matches(request.headers.get(CSRF_HEADER), request.cookies.get(CSRF_COOKIE)):
        raise CsrfFailed()
