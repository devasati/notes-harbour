"""
Errors and the single JSON error shape every failure uses:

    {"error": {"code": "validation_error", "message": "Please check the highlighted fields.",
               "fields": {"email": "Enter a valid email address."}}}

Services raise the `AppError` subclasses below; the handlers registered here turn them into responses.
Unexpected exceptions are handled in `app.core.logging.RequestContextMiddleware` (logged, generic 500).
"""

from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.core import messages


def error_body(code: str, message: str, fields: dict[str, str] | None = None) -> dict[str, Any]:
    error: dict[str, Any] = {"code": code, "message": message}
    if fields:
        error["fields"] = fields
    return {"error": error}


class AppError(Exception):
    """Base for expected failures. Subclasses set the HTTP status, the code and the default message."""

    status_code = 400
    code = "bad_request"
    default_message = messages.VALIDATION_FAILED

    def __init__(
        self,
        message: str | None = None,
        *,
        fields: dict[str, str] | None = None,
        headers: dict[str, str] | None = None,
    ) -> None:
        self.message = message or self.default_message
        self.fields = fields
        self.headers = headers
        super().__init__(self.message)


class LinkInvalid(AppError):
    status_code, code, default_message = 400, "link_invalid", messages.LINK_INVALID


class NotAuthenticated(AppError):
    status_code, code, default_message = 401, "not_authenticated", messages.NOT_AUTHENTICATED


class InvalidCredentials(AppError):
    status_code, code, default_message = 401, "invalid_credentials", messages.INVALID_CREDENTIALS


class SessionExpired(AppError):
    status_code, code, default_message = 401, "session_expired", messages.SESSION_EXPIRED


class Forbidden(AppError):
    status_code, code, default_message = 403, "forbidden", messages.FORBIDDEN


class CsrfFailed(AppError):
    status_code, code, default_message = 403, "csrf_failed", messages.CSRF_FAILED


class ValidationFailed(AppError):
    status_code, code, default_message = 422, "validation_error", messages.VALIDATION_FAILED


class RateLimited(AppError):
    status_code, code, default_message = 429, "rate_limited", messages.RATE_LIMITED

    def __init__(self, retry_after_seconds: int) -> None:
        super().__init__(headers={"Retry-After": str(retry_after_seconds)})


# ---------- Turning Pydantic's validation errors into friendly per-field messages ----------
_PYDANTIC_VALUE_ERROR_PREFIX = "Value error, "


def _field_name(location: tuple[int | str, ...]) -> str:
    # ("body", "password") -> "password"; a body that isn't JSON at all -> "body".
    parts = [str(part) for part in location if part not in ("body", "query", "path")]
    return ".".join(parts) or "body"


# Every message we wrote ourselves; anything else Pydantic says is too technical to show people.
_OUR_MESSAGES = frozenset(value for name, value in vars(messages).items() if name.isupper() and isinstance(value, str))
# A better fallback than "Please check this field." for fields whose problem is obvious.
_FIELD_FALLBACKS = {"email": messages.EMAIL_INVALID}


def _friendly_message(field: str, error: dict[str, Any]) -> str:
    if error.get("type") == "missing":
        return messages.FIELD_REQUIRED
    # Our own validators raise ValueError with a message from `messages`; Pydantic adds a prefix.
    message = str(error.get("msg", "")).removeprefix(_PYDANTIC_VALUE_ERROR_PREFIX)
    if message in _OUR_MESSAGES:
        return message
    return _FIELD_FALLBACKS.get(field, messages.FIELD_INVALID)


def validation_fields(errors: list[dict[str, Any]]) -> dict[str, str]:
    """The first problem per field, in the order Pydantic found them."""
    fields: dict[str, str] = {}
    for error in errors:
        field = _field_name(tuple(error.get("loc", ())))
        fields.setdefault(field, _friendly_message(field, error))
    return fields


# ---------- Handlers ----------
def _app_error_handler(_: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, AppError)  # noqa: S101 (registered only for AppError)
    return JSONResponse(
        status_code=exc.status_code, content=error_body(exc.code, exc.message, exc.fields), headers=exc.headers
    )


def _validation_error_handler(_: Request, exc: Exception) -> JSONResponse:
    assert isinstance(exc, RequestValidationError)  # noqa: S101
    fields = validation_fields(list(exc.errors()))
    return JSONResponse(status_code=422, content=error_body("validation_error", messages.VALIDATION_FAILED, fields))


def _http_error_handler(_: Request, exc: Exception) -> JSONResponse:
    # Framework errors such as an unknown address (404) or a wrong method (405), in our shape.
    assert isinstance(exc, StarletteHTTPException)  # noqa: S101
    known = {404: ("not_found", messages.NOT_FOUND), 405: ("method_not_allowed", messages.METHOD_NOT_ALLOWED)}
    code, message = known.get(exc.status_code, ("http_error", messages.INTERNAL_ERROR))
    return JSONResponse(status_code=exc.status_code, content=error_body(code, message), headers=exc.headers)


def register_error_handlers(app: FastAPI) -> None:
    app.add_exception_handler(AppError, _app_error_handler)
    app.add_exception_handler(RequestValidationError, _validation_error_handler)
    app.add_exception_handler(StarletteHTTPException, _http_error_handler)
