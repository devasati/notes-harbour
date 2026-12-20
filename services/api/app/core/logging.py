"""
Structured (JSON) logs and the request context.

* Every log line is one JSON object: time, level, logger, message, request_id, plus extra fields passed
  as `logger.info("...", extra={"fields": {...}})`.
* `RequestContextMiddleware` gives every request an ID (reusing a safe incoming `X-Request-ID`), returns
  it in the response, writes one access-log line, and turns unexpected crashes into a generic 500.
* Never log passwords, tokens, cookies or request bodies. Emails are masked with `mask_email`.
"""

import json
import logging
import re
import time
import uuid
from contextvars import ContextVar
from datetime import UTC, datetime
from typing import Any

from starlette.types import ASGIApp, Message, Receive, Scope, Send

from app.core import messages
from app.core.errors import error_body

request_id_var: ContextVar[str] = ContextVar("request_id", default="-")

_SAFE_REQUEST_ID = re.compile(r"^[A-Za-z0-9._-]{1,64}$")
_access_log = logging.getLogger("app.access")
_error_log = logging.getLogger("app.error")
_HANDLER_NAME = "notes-harbour-json"


class JsonFormatter(logging.Formatter):
    def format(self, record: logging.LogRecord) -> str:
        entry: dict[str, Any] = {
            "time": datetime.fromtimestamp(record.created, UTC).isoformat(timespec="milliseconds"),
            "level": record.levelname,
            "logger": record.name,
            "message": record.getMessage(),
            "request_id": request_id_var.get(),
        }
        extra_fields = getattr(record, "fields", None)
        if isinstance(extra_fields, dict):
            entry.update(extra_fields)
        if record.exc_info:
            entry["exception"] = self.formatException(record.exc_info)
        return json.dumps(entry, default=str)


def configure_logging(level: str) -> None:
    """Send all logs (ours and Uvicorn's) to stdout as JSON."""
    handler = logging.StreamHandler()
    handler.setFormatter(JsonFormatter())
    handler.set_name(_HANDLER_NAME)
    root = logging.getLogger()
    # Replace only our own handler (calling this twice must not log every line twice); keep others,
    # such as pytest's log capture.
    root.handlers = [h for h in root.handlers if h.get_name() != _HANDLER_NAME] + [handler]
    root.setLevel(level)
    # Uvicorn writes its own plain-text access log; ours replaces it (with request IDs and timings).
    logging.getLogger("uvicorn.access").disabled = True
    for name in ("uvicorn", "uvicorn.error"):
        logging.getLogger(name).handlers = []
        logging.getLogger(name).propagate = True


def mask_email(email: str) -> str:
    """'asha@example.com' -> 'a***@example.com' (enough to recognise in logs, not to read)."""
    local, _, domain = email.partition("@")
    return f"{local[:1]}***@{domain}" if domain else "***"


class RequestContextMiddleware:
    """Pure ASGI middleware (works with streaming responses and background tasks)."""

    def __init__(self, app: ASGIApp) -> None:
        self.app = app

    async def __call__(self, scope: Scope, receive: Receive, send: Send) -> None:
        if scope["type"] != "http":
            await self.app(scope, receive, send)
            return

        incoming = dict(scope.get("headers", [])).get(b"x-request-id", b"").decode("latin-1")
        request_id = incoming if _SAFE_REQUEST_ID.match(incoming) else uuid.uuid4().hex
        token = request_id_var.set(request_id)
        started = time.perf_counter()
        status_code = 500
        response_started = False
        duration_ms: float | None = None  # measured when the reply is complete (not after background tasks)

        async def send_with_request_id(message: Message) -> None:
            nonlocal status_code, response_started, duration_ms
            if message["type"] == "http.response.start":
                response_started = True
                status_code = message["status"]
                message.setdefault("headers", [])
                message["headers"] = [*message["headers"], (b"x-request-id", request_id.encode())]
            elif message["type"] == "http.response.body" and not message.get("more_body", False):
                duration_ms = round((time.perf_counter() - started) * 1000, 1)
            await send(message)

        try:
            await self.app(scope, receive, send_with_request_id)
        except Exception:
            # Full details go to the log only; the caller gets a generic message and the request ID.
            _error_log.exception("Unhandled error")
            if not response_started:
                await _send_internal_error(send_with_request_id)
        finally:
            _access_log.info(
                "request",
                extra={
                    "fields": {
                        "method": scope.get("method"),
                        "path": scope.get("path"),  # without the query string, which could hold personal data
                        "status": status_code,
                        "duration_ms": duration_ms
                        if duration_ms is not None
                        else round((time.perf_counter() - started) * 1000, 1),
                    }
                },
            )
            request_id_var.reset(token)


async def _send_internal_error(send: Send) -> None:
    body = json.dumps(error_body("internal_error", messages.INTERNAL_ERROR)).encode()
    await send(
        {
            "type": "http.response.start",
            "status": 500,
            "headers": [(b"content-type", b"application/json"), (b"content-length", str(len(body)).encode())],
        }
    )
    await send({"type": "http.response.body", "body": body})
