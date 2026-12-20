"""Unit tests: rate limiter, settings, friendly validation messages, email templates, logging helpers."""

import json
import logging
from datetime import UTC, datetime, timedelta

import pytest
from pydantic import ValidationError

from app.core import messages
from app.core.config import Limit
from app.core.errors import RateLimited, validation_fields
from app.core.logging import JsonFormatter, mask_email, request_id_var
from app.core.rate_limit import InMemoryRateLimiter, enforce
from app.modules.notifications.email import EmailMessage
from app.modules.notifications.service import NotificationService
from tests.conftest import FrozenClock, make_settings

# ---------- rate limiter ----------
LIMIT = Limit(3, timedelta(minutes=1))


def test_rate_limiter_allows_up_to_the_limit_then_blocks() -> None:
    clock = FrozenClock(datetime(2026, 12, 20, tzinfo=UTC))
    limiter = InMemoryRateLimiter(clock)
    assert [limiter.hit("k", LIMIT) for _ in range(3)] == [None, None, None]
    assert limiter.hit("k", LIMIT) == 60
    clock.advance(seconds=45)
    assert limiter.hit("k", LIMIT) == 15  # seconds left to wait
    clock.advance(seconds=15)
    assert limiter.hit("k", LIMIT) is None  # a new window


def test_rate_limiter_keeps_keys_apart() -> None:
    limiter = InMemoryRateLimiter(FrozenClock(datetime(2026, 12, 20, tzinfo=UTC)))
    for _ in range(3):
        limiter.hit("a", LIMIT)
    assert limiter.hit("a", LIMIT) is not None
    assert limiter.hit("b", LIMIT) is None


def test_enforce_raises_with_retry_after() -> None:
    limiter = InMemoryRateLimiter(FrozenClock(datetime(2026, 12, 20, tzinfo=UTC)))
    for _ in range(3):
        enforce(limiter, "k", LIMIT)
    with pytest.raises(RateLimited) as caught:
        enforce(limiter, "k", LIMIT)
    assert caught.value.headers == {"Retry-After": "60"}


# ---------- settings ----------
def test_settings_refuse_a_short_secret() -> None:
    with pytest.raises(ValidationError):
        make_settings(jwt_secret="too-short")  # pragma: allowlist secret


def test_secure_cookies_everywhere_except_local_and_test() -> None:
    assert not make_settings(app_env="local").cookie_secure
    assert not make_settings(app_env="test").cookie_secure
    assert make_settings(app_env="staging").cookie_secure
    assert make_settings(app_env="production").cookie_secure
    assert not make_settings(app_env="production").docs_enabled


def test_website_origin_loses_its_trailing_slash() -> None:
    assert make_settings(website_origin="http://localhost:5180/").website_origin == "http://localhost:5180"


# ---------- validation messages ----------
def test_validation_fields_are_friendly() -> None:
    errors = [
        {"type": "missing", "loc": ("body", "email"), "msg": "Field required"},
        {"type": "value_error", "loc": ("body", "password"), "msg": f"Value error, {messages.PASSWORD_TOO_SHORT}"},
        {"type": "value_error", "loc": ("body", "password"), "msg": "a second problem is ignored"},
        {"type": "value_error", "loc": ("body", "nickname"), "msg": "Value error, some technical text"},
        {"type": "string_too_long", "loc": ("body", "email"), "msg": "String should have at most 254 characters"},
        {"type": "json_invalid", "loc": ("body", 0), "msg": "JSON decode error"},
    ]
    assert validation_fields(errors) == {
        "email": messages.FIELD_REQUIRED,
        "password": messages.PASSWORD_TOO_SHORT,
        "nickname": messages.FIELD_INVALID,
        "0": messages.FIELD_INVALID,
    }


def test_technical_email_errors_become_the_email_message() -> None:
    errors = [{"type": "value_error", "loc": ("body", "email"), "msg": "value is not a valid email address: ..."}]
    assert validation_fields(errors) == {"email": messages.EMAIL_INVALID}


# ---------- email templates ----------
def test_every_email_renders_with_its_link_and_escapes_html() -> None:
    sent: list[EmailMessage] = []
    service = NotificationService(make_settings(), enqueue=sent.append)
    name = "<script>alert(1)</script>"
    service.send_verification(to="a@example.com", name=name, token="tok-verify")
    service.send_account_exists(to="a@example.com", name=name)
    service.send_password_reset(to="a@example.com", name=name, token="tok-reset")
    service.send_password_changed(to="a@example.com", name=name)

    assert [message.subject for message in sent] == [
        "Confirm your email for Notes Harbour",
        "You already have a Notes Harbour account",
        "Reset your Notes Harbour password",
        "Your Notes Harbour password was changed",
    ]
    assert "http://localhost:5180/verify-email#token=tok-verify" in sent[0].text
    assert "http://localhost:5180/verify-email#token=tok-verify" in sent[0].html
    assert "24 hours" in sent[0].text
    assert "http://localhost:5180/reset-password#token=tok-reset" in sent[2].text
    assert "1 hour " in sent[2].text
    assert "http://localhost:5180/sign-in" in sent[1].text
    for message in sent:
        assert "<script>" not in message.html  # shown as text in the HTML version
        assert "&lt;script&gt;" in message.html


# ---------- logging ----------
def test_mask_email() -> None:
    assert mask_email("asha@example.com") == "a***@example.com"
    assert mask_email("not-an-email") == "***"


def test_json_log_lines_carry_the_request_id_and_extra_fields() -> None:
    record = logging.LogRecord("app.test", logging.INFO, __file__, 1, "hello", None, None)
    record.fields = {"status": 200}
    token = request_id_var.set("req-123")
    try:
        line = json.loads(JsonFormatter().format(record))
    finally:
        request_id_var.reset(token)
    assert line["message"] == "hello"
    assert line["request_id"] == "req-123"
    assert line["status"] == 200
    assert line["level"] == "INFO"
