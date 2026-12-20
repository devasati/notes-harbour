"""Create account, verify email, resend verification (FR-40)."""

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core import messages
from app.modules.notifications.email import MemoryEmailSender
from tests.conftest import FrozenClock, db_value
from tests.support import EMAIL, NAME, PASSWORD, last_email_to, login, register, token_from


def test_register_creates_an_unverified_user_and_sends_the_link(client: TestClient, outbox: MemoryEmailSender) -> None:
    response = register(client, email="  Asha@Example.COM ")
    assert response.status_code == 202
    assert response.content == b""
    assert db_value("SELECT email FROM users") == EMAIL  # trimmed and lower-case
    assert db_value("SELECT email_verified_at FROM users") is None
    assert db_value("SELECT terms_accepted_at IS NOT NULL FROM users") is True
    assert db_value("SELECT password_hash LIKE '$argon2id$%' FROM users") is True
    assert last_email_to(outbox, EMAIL).subject == "Confirm your email for Notes Harbour"
    assert db_value("SELECT action FROM audit_events") == "user.registered"


def test_register_with_an_existing_email_reveals_nothing(client: TestClient, outbox: MemoryEmailSender) -> None:
    first = register(client)
    second = register(client, name="Someone Else", password="a-different-passphrase")
    assert (second.status_code, second.content) == (first.status_code, first.content) == (202, b"")
    assert db_value("SELECT count(*) FROM users") == 1
    assert db_value("SELECT full_name FROM users") == NAME  # unchanged
    assert last_email_to(outbox, EMAIL).subject == "You already have a Notes Harbour account"


def test_register_validates_every_field(client: TestClient) -> None:
    response = client.post(
        "/api/v1/auth/register",
        json={
            "full_name": "  ",
            "email": "not-an-email",
            "password": "short",  # pragma: allowlist secret
            "accept_terms": False,
        },  # pragma: allowlist secret
    )
    assert response.status_code == 422
    error = response.json()["error"]
    assert error["code"] == "validation_error"
    assert error["fields"] == {
        "full_name": messages.NAME_REQUIRED,
        "email": messages.EMAIL_INVALID,
        "password": messages.PASSWORD_TOO_SHORT,
        "accept_terms": messages.TERMS_REQUIRED,
    }


def test_register_rejects_a_password_equal_to_the_email_and_unknown_fields(client: TestClient) -> None:
    email = "longer.name@example.com"
    same = client.post(
        "/api/v1/auth/register",
        json={"full_name": NAME, "email": email, "password": email, "accept_terms": True},
    )
    assert same.json()["error"]["fields"] == {"password": messages.PASSWORD_SAME_AS_EMAIL}
    extra = client.post(
        "/api/v1/auth/register",
        json={"full_name": NAME, "email": EMAIL, "password": PASSWORD, "accept_terms": True, "role": "admin"},
    )
    assert extra.status_code == 422
    assert "role" in extra.json()["error"]["fields"]


def test_unverified_users_can_sign_in(client: TestClient) -> None:
    register(client)
    response = login(client)
    assert response.status_code == 200
    assert response.json()["email_verified"] is False


def test_verify_email_link_works_once(client: TestClient, outbox: MemoryEmailSender) -> None:
    register(client)
    token = token_from(last_email_to(outbox, EMAIL))
    assert client.post("/api/v1/auth/verify-email", json={"token": token}).status_code == 204
    assert login(client).json()["email_verified"] is True
    again = client.post("/api/v1/auth/verify-email", json={"token": token})
    assert again.status_code == 400
    assert again.json()["error"] == {"code": "link_invalid", "message": messages.LINK_INVALID}


def test_verify_email_link_expires_after_24_hours(
    client: TestClient, outbox: MemoryEmailSender, clock: FrozenClock
) -> None:
    register(client)
    token = token_from(last_email_to(outbox, EMAIL))
    clock.advance(hours=24, seconds=1)
    assert client.post("/api/v1/auth/verify-email", json={"token": token}).status_code == 400


def test_unknown_or_wrong_kind_of_token_is_rejected(client: TestClient, outbox: MemoryEmailSender) -> None:
    register(client)
    assert client.post("/api/v1/auth/verify-email", json={"token": "made-up"}).status_code == 400
    client.post("/api/v1/auth/forgot-password", json={"email": EMAIL})
    reset_token = token_from(last_email_to(outbox, EMAIL))
    assert client.post("/api/v1/auth/verify-email", json={"token": reset_token}).status_code == 400


def test_resend_replaces_the_old_link(client: TestClient, outbox: MemoryEmailSender) -> None:
    register(client)
    old_token = token_from(last_email_to(outbox, EMAIL))
    assert client.post("/api/v1/auth/resend-verification", json={"email": EMAIL}).status_code == 202
    new_token = token_from(last_email_to(outbox, EMAIL))
    assert new_token != old_token
    assert client.post("/api/v1/auth/verify-email", json={"token": old_token}).status_code == 400
    assert client.post("/api/v1/auth/verify-email", json={"token": new_token}).status_code == 204


def test_resend_says_the_same_for_unknown_and_verified_emails(
    client: TestClient, outbox: MemoryEmailSender, app: FastAPI
) -> None:
    register(client)
    client.post("/api/v1/auth/verify-email", json={"token": token_from(last_email_to(outbox, EMAIL))})
    sent_before = len(outbox.outbox)
    for email in (EMAIL, "nobody@example.com"):
        response = client.post("/api/v1/auth/resend-verification", json={"email": email})
        assert (response.status_code, response.content) == (202, b"")
    assert len(outbox.outbox) == sent_before
