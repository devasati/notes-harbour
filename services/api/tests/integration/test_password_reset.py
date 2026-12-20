"""Forgot password and reset password (FR-40)."""

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core import messages
from app.modules.notifications.email import MemoryEmailSender
from tests.conftest import FrozenClock, csrf_client
from tests.support import EMAIL, NEW_PASSWORD, PASSWORD, last_email_to, login, register, signed_in, token_from


def _request_reset(client: TestClient, outbox: MemoryEmailSender) -> str:
    assert client.post("/api/v1/auth/forgot-password", json={"email": EMAIL}).status_code == 202
    message = last_email_to(outbox, EMAIL)
    assert message.subject == "Reset your Notes Harbour password"
    return token_from(message)


def test_reset_changes_the_password_and_signs_out_everywhere(
    app: FastAPI, client: TestClient, outbox: MemoryEmailSender
) -> None:
    signed_in(client)
    with csrf_client(app) as other_device:
        assert login(other_device).status_code == 200
        token = _request_reset(client, outbox)
        response = client.post("/api/v1/auth/reset-password", json={"token": token, "password": NEW_PASSWORD})
        assert response.status_code == 204
        # Both devices are signed out.
        assert client.get("/api/v1/users/me").status_code == 401
        assert other_device.post("/api/v1/auth/refresh").status_code == 401

    assert login(client, password=PASSWORD).status_code == 401
    assert login(client, password=NEW_PASSWORD).status_code == 200
    assert last_email_to(outbox, EMAIL).subject == "Your Notes Harbour password was changed"


def test_reset_also_verifies_the_email(client: TestClient, outbox: MemoryEmailSender) -> None:
    register(client)
    token = _request_reset(client, outbox)
    client.post("/api/v1/auth/reset-password", json={"token": token, "password": NEW_PASSWORD})
    assert login(client, password=NEW_PASSWORD).json()["email_verified"] is True


def test_forgot_password_says_the_same_for_unknown_emails(client: TestClient, outbox: MemoryEmailSender) -> None:
    response = client.post("/api/v1/auth/forgot-password", json={"email": "nobody@example.com"})
    assert (response.status_code, response.content) == (202, b"")
    assert outbox.outbox == []


def test_reset_link_works_once_and_expires_after_an_hour(
    client: TestClient, outbox: MemoryEmailSender, clock: FrozenClock
) -> None:
    register(client)
    token = _request_reset(client, outbox)
    assert (
        client.post("/api/v1/auth/reset-password", json={"token": token, "password": NEW_PASSWORD}).status_code == 204
    )
    used = client.post("/api/v1/auth/reset-password", json={"token": token, "password": "yet-another-passphrase"})
    assert used.status_code == 400

    late_token = _request_reset(client, outbox)
    clock.advance(minutes=61)
    late = client.post("/api/v1/auth/reset-password", json={"token": late_token, "password": "yet-another-passphrase"})
    assert late.json()["error"]["code"] == "link_invalid"


def test_a_new_reset_link_replaces_the_old_one(client: TestClient, outbox: MemoryEmailSender) -> None:
    register(client)
    old = _request_reset(client, outbox)
    new = _request_reset(client, outbox)
    assert client.post("/api/v1/auth/reset-password", json={"token": old, "password": NEW_PASSWORD}).status_code == 400
    assert client.post("/api/v1/auth/reset-password", json={"token": new, "password": NEW_PASSWORD}).status_code == 204


def test_weak_new_password_is_refused_but_the_link_still_works(client: TestClient, outbox: MemoryEmailSender) -> None:
    register(client)
    token = _request_reset(client, outbox)
    weak = client.post("/api/v1/auth/reset-password", json={"token": token, "password": "short"})
    assert weak.status_code == 422
    assert weak.json()["error"]["fields"] == {"password": messages.PASSWORD_TOO_SHORT}
    same_as_email = client.post("/api/v1/auth/reset-password", json={"token": token, "password": EMAIL})
    assert same_as_email.json()["error"]["fields"] == {"password": messages.PASSWORD_SAME_AS_EMAIL}
    assert (
        client.post("/api/v1/auth/reset-password", json={"token": token, "password": NEW_PASSWORD}).status_code == 204
    )
