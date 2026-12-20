"""
/api/v1/auth/* - the HTTP side of sign-in (contract: docs/api/auth-api.md).

Routers stay thin: check the rate limit, call the service, set or clear cookies, shape the response.
All rules are in `service.py`. CSRF is checked for every POST by the /api/v1 router (see main.py).
"""

from fastapi import APIRouter, Depends, Request, Response, status

from app.core.clock import Clock, get_clock
from app.core.config import (
    EMAIL_ACTION_LIMIT_PER_IP,
    LOGIN_LIMIT_PER_IP,
    LOGIN_LIMIT_PER_IP_AND_EMAIL,
    Settings,
    get_settings,
)
from app.core.csrf import new_csrf_token
from app.core.rate_limit import RateLimiter, enforce, get_rate_limiter
from app.core.security.cookies import (
    ACCESS_COOKIE,
    CSRF_COOKIE,
    REFRESH_COOKIE,
    clear_session_cookies,
    set_csrf_cookie,
    set_session_cookies,
)
from app.modules.auth.dependencies import get_auth_service, request_info
from app.modules.auth.schemas import (
    CsrfOut,
    EmailRequest,
    LoginRequest,
    RegisterRequest,
    ResetPasswordRequest,
    TokenRequest,
)
from app.modules.auth.service import AuthService, IssuedTokens, RequestInfo
from app.modules.users.schemas import UserOut
from app.modules.users.service import normalise_email

router = APIRouter(prefix="/auth", tags=["auth"])


def _set_cookies(response: Response, issued: IssuedTokens, settings: Settings, clock: Clock) -> None:
    remember_seconds = int((issued.expires_at - clock.now()).total_seconds()) if issued.remember else None
    set_session_cookies(
        response,
        access_token=issued.access_token,
        refresh_token=issued.refresh_token,
        remember_seconds=remember_seconds,
        secure=settings.cookie_secure,
    )


def _limit_by_ip(limiter: RateLimiter, action: str, info: RequestInfo) -> None:
    enforce(limiter, f"{action}:{info.ip}", EMAIL_ACTION_LIMIT_PER_IP)


@router.get("/csrf")
def get_csrf_token(request: Request, response: Response, settings: Settings = Depends(get_settings)) -> CsrfOut:
    """Get the value to send as `X-CSRF-Token` on every POST. Reuses the existing one, so open tabs keep working."""
    token = request.cookies.get(CSRF_COOKIE) or new_csrf_token()
    set_csrf_cookie(response, token, secure=settings.cookie_secure)
    return CsrfOut(csrf_token=token)


@router.post("/register", status_code=status.HTTP_202_ACCEPTED, response_class=Response)
def register(
    body: RegisterRequest,
    info: RequestInfo = Depends(request_info),
    auth: AuthService = Depends(get_auth_service),
    limiter: RateLimiter = Depends(get_rate_limiter),
) -> Response:
    """Create an account. The answer is the same whether or not the email is already registered."""
    _limit_by_ip(limiter, "register", info)
    auth.register(full_name=body.full_name, email=str(body.email), password=body.password, request=info)
    return Response(status_code=status.HTTP_202_ACCEPTED)


@router.post("/verify-email", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def verify_email(
    body: TokenRequest, info: RequestInfo = Depends(request_info), auth: AuthService = Depends(get_auth_service)
) -> Response:
    """Confirm an email address with the token from the emailed link."""
    auth.verify_email(token=body.token, request=info)
    return Response(status_code=status.HTTP_204_NO_CONTENT)


@router.post("/resend-verification", status_code=status.HTTP_202_ACCEPTED, response_class=Response)
def resend_verification(
    body: EmailRequest,
    info: RequestInfo = Depends(request_info),
    auth: AuthService = Depends(get_auth_service),
    limiter: RateLimiter = Depends(get_rate_limiter),
) -> Response:
    """Send the verification link again (same answer for any email)."""
    _limit_by_ip(limiter, "resend", info)
    auth.resend_verification(email=str(body.email))
    return Response(status_code=status.HTTP_202_ACCEPTED)


@router.post("/login")
def login(
    body: LoginRequest,
    response: Response,
    info: RequestInfo = Depends(request_info),
    auth: AuthService = Depends(get_auth_service),
    limiter: RateLimiter = Depends(get_rate_limiter),
    settings: Settings = Depends(get_settings),
    clock: Clock = Depends(get_clock),
) -> UserOut:
    """Sign in. Sets the session cookies (30 days with `remember_me`, otherwise until the browser closes)."""
    enforce(limiter, f"login:{info.ip}:{normalise_email(body.email)}", LOGIN_LIMIT_PER_IP_AND_EMAIL)
    enforce(limiter, f"login-ip:{info.ip}", LOGIN_LIMIT_PER_IP)
    signed_in = auth.login(email=body.email, password=body.password, remember=body.remember_me, request=info)
    _set_cookies(response, signed_in.tokens, settings, clock)
    return UserOut.model_validate(signed_in.user)


@router.post("/refresh", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def refresh(
    request: Request,
    info: RequestInfo = Depends(request_info),
    auth: AuthService = Depends(get_auth_service),
    settings: Settings = Depends(get_settings),
    clock: Clock = Depends(get_clock),
) -> Response:
    """Swap the refresh cookie for new cookies (the old refresh token stops working)."""
    issued = auth.refresh(refresh_token=request.cookies.get(REFRESH_COOKIE), request=info)
    response = Response(status_code=status.HTTP_204_NO_CONTENT)
    _set_cookies(response, issued, settings, clock)
    return response


@router.post("/logout", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def logout(
    request: Request,
    info: RequestInfo = Depends(request_info),
    auth: AuthService = Depends(get_auth_service),
    settings: Settings = Depends(get_settings),
) -> Response:
    """Sign out: ends this sign-in and clears the cookies."""
    auth.logout(
        refresh_token=request.cookies.get(REFRESH_COOKIE),
        access_token=request.cookies.get(ACCESS_COOKIE),
        request=info,
    )
    response = Response(status_code=status.HTTP_204_NO_CONTENT)
    clear_session_cookies(response, secure=settings.cookie_secure)
    return response


@router.post("/forgot-password", status_code=status.HTTP_202_ACCEPTED, response_class=Response)
def forgot_password(
    body: EmailRequest,
    info: RequestInfo = Depends(request_info),
    auth: AuthService = Depends(get_auth_service),
    limiter: RateLimiter = Depends(get_rate_limiter),
) -> Response:
    """Email a password-reset link (same answer for any email)."""
    _limit_by_ip(limiter, "forgot", info)
    auth.forgot_password(email=str(body.email), request=info)
    return Response(status_code=status.HTTP_202_ACCEPTED)


@router.post("/reset-password", status_code=status.HTTP_204_NO_CONTENT, response_class=Response)
def reset_password(
    body: ResetPasswordRequest,
    info: RequestInfo = Depends(request_info),
    auth: AuthService = Depends(get_auth_service),
) -> Response:
    """Set a new password with the token from the emailed link. Signs the user out everywhere."""
    auth.reset_password(token=body.token, new_password=body.password, request=info)
    return Response(status_code=status.HTTP_204_NO_CONTENT)
