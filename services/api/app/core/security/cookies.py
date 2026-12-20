"""
The three cookies the API sets (API LLD §4), all httpOnly (page scripts can't read them) and SameSite=Lax.

| cookie      | holds          | sent to         |
| nh_access   | access JWT     | /api            |
| nh_refresh  | refresh token  | /api/v1/auth    |
| nh_csrf     | CSRF value     | /api            |
"""

from fastapi import Response

from app.core.config import ACCESS_TOKEN_TTL

ACCESS_COOKIE = "nh_access"
REFRESH_COOKIE = "nh_refresh"
CSRF_COOKIE = "nh_csrf"

ACCESS_PATH = "/api"
REFRESH_PATH = "/api/v1/auth"
CSRF_PATH = "/api"


def set_session_cookies(
    response: Response, *, access_token: str, refresh_token: str, remember_seconds: int | None, secure: bool
) -> None:
    """`remember_seconds` = how long the sign-in lasts ("Remember me"); None = cookies end with the browser."""
    response.set_cookie(
        ACCESS_COOKIE,
        access_token,
        max_age=int(ACCESS_TOKEN_TTL.total_seconds()) if remember_seconds is not None else None,
        path=ACCESS_PATH,
        httponly=True,
        secure=secure,
        samesite="lax",
    )
    response.set_cookie(
        REFRESH_COOKIE,
        refresh_token,
        max_age=remember_seconds,
        path=REFRESH_PATH,
        httponly=True,
        secure=secure,
        samesite="lax",
    )


def clear_session_cookies(response: Response, *, secure: bool) -> None:
    response.delete_cookie(ACCESS_COOKIE, path=ACCESS_PATH, httponly=True, secure=secure, samesite="lax")
    response.delete_cookie(REFRESH_COOKIE, path=REFRESH_PATH, httponly=True, secure=secure, samesite="lax")


def set_csrf_cookie(response: Response, token: str, *, secure: bool) -> None:
    response.set_cookie(CSRF_COOKIE, token, path=CSRF_PATH, httponly=True, secure=secure, samesite="lax")
