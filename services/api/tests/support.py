"""Small helpers shared by the integration tests (sign up, sign in, read links from emails)."""

import re

import httpx2
from fastapi.testclient import TestClient

from app.modules.notifications.email import EmailMessage, MemoryEmailSender

PASSWORD = "a-long-test-passphrase"  # pragma: allowlist secret
NEW_PASSWORD = "another-long-passphrase"  # pragma: allowlist secret
EMAIL = "asha@example.com"
NAME = "Asha Verma"

_TOKEN_IN_LINK = re.compile(r"#token=([A-Za-z0-9_-]+)")


def register(client: TestClient, *, email: str = EMAIL, name: str = NAME, password: str = PASSWORD) -> httpx2.Response:
    return client.post(
        "/api/v1/auth/register",
        json={"full_name": name, "email": email, "password": password, "accept_terms": True},
    )


def login(
    client: TestClient, *, email: str = EMAIL, password: str = PASSWORD, remember: bool = False
) -> httpx2.Response:
    return client.post("/api/v1/auth/login", json={"email": email, "password": password, "remember_me": remember})


def token_from(message: EmailMessage) -> str:
    """The token in an emailed link (it's after '#token=' in both the text and HTML versions)."""
    match = _TOKEN_IN_LINK.search(message.text)
    assert match, f"no link in email: {message.subject}"
    return match.group(1)


def last_email_to(outbox: MemoryEmailSender, address: str) -> EmailMessage:
    messages = [message for message in outbox.outbox if message.to == address]
    assert messages, f"no email to {address}"
    return messages[-1]


def signed_in(client: TestClient, *, email: str = EMAIL, remember: bool = False) -> httpx2.Response:
    """Create an account and sign in; returns the sign-in response."""
    assert register(client, email=email).status_code == 202
    response = login(client, email=email, remember=remember)
    assert response.status_code == 200, response.text
    return response


def set_cookie_headers(response: httpx2.Response) -> dict[str, str]:
    """Set-Cookie headers by cookie name, to check their flags."""
    headers = response.headers.get_list("set-cookie")
    return {header.split("=", 1)[0]: header for header in headers}
