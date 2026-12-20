"""CSRF, CORS, rate limits, error shapes and logs (NFR-04, API LLD §6-8)."""

import io
import logging

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core import messages
from app.core.logging import JsonFormatter
from app.core.security.cookies import REFRESH_COOKIE
from tests.conftest import WEBSITE_ORIGIN
from tests.support import EMAIL, PASSWORD, login, register, signed_in

POST_ENDPOINTS = [
    "/api/v1/auth/register",
    "/api/v1/auth/verify-email",
    "/api/v1/auth/resend-verification",
    "/api/v1/auth/login",
    "/api/v1/auth/refresh",
    "/api/v1/auth/logout",
    "/api/v1/auth/forgot-password",
    "/api/v1/auth/reset-password",
]


@pytest.mark.parametrize("path", POST_ENDPOINTS)
def test_every_post_needs_the_csrf_header(app: FastAPI, path: str) -> None:
    with TestClient(app) as no_csrf:
        no_csrf.get("/api/v1/auth/csrf")  # has the cookie, but won't send the header
        response = no_csrf.post(path, json={})
    assert response.status_code == 403
    assert response.json()["error"] == {"code": "csrf_failed", "message": messages.CSRF_FAILED}


def test_a_wrong_csrf_header_is_refused(client: TestClient) -> None:
    response = client.post("/api/v1/auth/logout", headers={"X-CSRF-Token": "guessed"})
    assert response.status_code == 403


def test_csrf_value_is_kept_across_calls(client: TestClient) -> None:
    first = client.get("/api/v1/auth/csrf").json()["csrf_token"]
    assert client.get("/api/v1/auth/csrf").json()["csrf_token"] == first


def test_cors_allows_only_the_website(client: TestClient) -> None:
    allowed = client.options(
        "/api/v1/auth/login",
        headers={"Origin": WEBSITE_ORIGIN, "Access-Control-Request-Method": "POST",
                 "Access-Control-Request-Headers": "content-type,x-csrf-token"},
    )  # fmt: skip
    assert allowed.headers["access-control-allow-origin"] == WEBSITE_ORIGIN
    assert allowed.headers["access-control-allow-credentials"] == "true"

    other = client.get("/api/v1/auth/csrf", headers={"Origin": "https://evil.example"})
    assert "access-control-allow-origin" not in other.headers


def test_sign_in_is_rate_limited_per_email(client: TestClient) -> None:
    register(client)
    for _ in range(5):
        assert login(client, password="wrong-password-guess").status_code == 401  # pragma: allowlist secret
    blocked = login(client, password=PASSWORD)  # even the right password waits now
    assert blocked.status_code == 429
    assert blocked.json()["error"]["code"] == "rate_limited"
    assert 1 <= int(blocked.headers["retry-after"]) <= 60
    assert login(client, email="other@example.com").status_code == 401  # other emails aren't blocked


def test_email_actions_are_rate_limited(client: TestClient) -> None:
    for number in range(5):
        assert register(client, email=f"user{number}@example.com").status_code == 202
    assert register(client, email="user6@example.com").status_code == 429


def test_unknown_addresses_use_the_error_shape(client: TestClient) -> None:
    response = client.get("/api/v1/nothing-here")
    assert response.status_code == 404
    assert response.json() == {"error": {"code": "not_found", "message": messages.NOT_FOUND}}


def test_unexpected_errors_hide_details_but_keep_a_request_id(app: FastAPI) -> None:
    def crash() -> None:
        raise RuntimeError("secret internal detail")

    app.add_api_route("/boom", crash)
    with TestClient(app, raise_server_exceptions=False) as test_client:
        response = test_client.get("/boom")
    assert response.status_code == 500
    assert response.json() == {"error": {"code": "internal_error", "message": messages.INTERNAL_ERROR}}
    assert "secret internal detail" not in response.text
    assert response.headers["x-request-id"]


def test_request_ids_are_returned_and_safe_incoming_ones_reused(client: TestClient) -> None:
    assert client.get("/health/live", headers={"X-Request-ID": "abc-123"}).headers["x-request-id"] == "abc-123"
    unsafe = client.get("/health/live", headers={"X-Request-ID": "bad id\nwith newline"}).headers["x-request-id"]
    assert unsafe != "bad id\nwith newline"


def test_logs_never_contain_passwords_tokens_or_cookies(client: TestClient) -> None:
    stream = io.StringIO()
    handler = logging.StreamHandler(stream)
    handler.setFormatter(JsonFormatter())
    root = logging.getLogger()
    previous_level = root.level
    root.addHandler(handler)
    root.setLevel(logging.DEBUG)
    try:
        signed_in(client)
        client.post("/api/v1/auth/refresh")
        login(client, password="wrong-password-guess")  # pragma: allowlist secret
    finally:
        root.removeHandler(handler)
        root.setLevel(previous_level)
    logs = stream.getvalue()
    assert logs, "expected some log lines"
    assert PASSWORD not in logs
    assert "wrong-password-guess" not in logs
    assert str(client.cookies.get(REFRESH_COOKIE)) not in logs
    assert EMAIL not in logs  # only masked forms like a***@example.com
