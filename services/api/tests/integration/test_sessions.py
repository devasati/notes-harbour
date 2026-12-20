"""Sign in, cookies, /users/me, refresh rotation and reuse detection, sign out (ADR-0014)."""

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core import messages
from app.core.security.cookies import ACCESS_COOKIE, REFRESH_COOKIE
from tests.conftest import FrozenClock, csrf_client, db_execute
from tests.support import EMAIL, NAME, login, register, set_cookie_headers, signed_in

THIRTY_DAYS = 30 * 24 * 3600


def test_sign_in_returns_the_user_and_sets_safe_cookies(client: TestClient) -> None:
    register(client)
    response = login(client, email="ASHA@example.com")  # emails are matched case-insensitively
    assert response.status_code == 200
    body = response.json()
    assert (body["email"], body["full_name"], body["role"]) == (EMAIL, NAME, "user")
    assert "password_hash" not in body

    cookies = set_cookie_headers(response)
    for name, path in ((ACCESS_COOKIE, "/api"), (REFRESH_COOKIE, "/api/v1/auth")):
        header = cookies[name].lower()
        assert "httponly" in header
        assert "samesite=lax" in header
        assert f"path={path}" in header
        assert "max-age" not in header  # without "Remember me": cookies end with the browser


def test_remember_me_keeps_the_sign_in_for_30_days(client: TestClient) -> None:
    response = signed_in(client, remember=True)
    cookies = set_cookie_headers(response)
    assert f"Max-Age={THIRTY_DAYS}" in cookies[REFRESH_COOKIE]
    assert "Max-Age=900" in cookies[ACCESS_COOKIE]  # the access token itself still lasts 15 minutes


def test_wrong_password_and_unknown_email_look_the_same(client: TestClient) -> None:
    register(client)
    wrong_password = login(client, password="not-the-right-one")
    unknown_email = login(client, email="nobody@example.com")
    for response in (wrong_password, unknown_email):
        assert response.status_code == 401
        assert response.json()["error"] == {"code": "invalid_credentials", "message": messages.INVALID_CREDENTIALS}


def test_me_needs_a_signed_in_user(client: TestClient) -> None:
    unauthenticated = client.get("/api/v1/users/me")
    assert unauthenticated.status_code == 401
    assert unauthenticated.json()["error"]["code"] == "not_authenticated"
    signed_in(client)
    assert client.get("/api/v1/users/me").json()["email"] == EMAIL


def test_access_token_expires_and_refresh_renews_it(client: TestClient, clock: FrozenClock) -> None:
    signed_in(client)
    clock.advance(minutes=16)
    assert client.get("/api/v1/users/me").status_code == 401
    assert client.post("/api/v1/auth/refresh").status_code == 204
    assert client.get("/api/v1/users/me").status_code == 200


def test_refresh_rotates_the_token(client: TestClient) -> None:
    signed_in(client)
    first = client.cookies.get(REFRESH_COOKIE)
    assert client.post("/api/v1/auth/refresh").status_code == 204
    second = client.cookies.get(REFRESH_COOKIE)
    assert first and second and first != second


def test_reusing_an_old_refresh_token_ends_the_whole_sign_in(
    app: FastAPI, client: TestClient, clock: FrozenClock
) -> None:
    signed_in(client)
    stolen = client.cookies.get(REFRESH_COOKIE)
    assert client.post("/api/v1/auth/refresh").status_code == 204  # the real user refreshes
    clock.advance(minutes=1)  # well past the two-tabs grace period

    with csrf_client(app, cookies={REFRESH_COOKIE: stolen}) as attacker:
        reused = attacker.post("/api/v1/auth/refresh")
    assert reused.status_code == 401
    assert reused.json()["error"]["code"] == "session_expired"
    # The real user's newer token was ended too, so the attacker's copy is worthless.
    assert client.post("/api/v1/auth/refresh").status_code == 401


def test_two_tabs_refreshing_at_once_do_not_sign_the_user_out(app: FastAPI, client: TestClient) -> None:
    signed_in(client)
    same_cookie = client.cookies.get(REFRESH_COOKIE)
    assert client.post("/api/v1/auth/refresh").status_code == 204  # tab 1
    with csrf_client(app, cookies={REFRESH_COOKIE: same_cookie}) as second_tab:
        assert second_tab.post("/api/v1/auth/refresh").status_code == 401  # tab 2 loses the race...
    assert client.post("/api/v1/auth/refresh").status_code == 204  # ...but the sign-in lives on


def test_session_without_remember_me_ends_after_12_hours(client: TestClient, clock: FrozenClock) -> None:
    signed_in(client)
    clock.advance(hours=11)
    assert client.post("/api/v1/auth/refresh").status_code == 204
    clock.advance(hours=1, seconds=1)
    assert client.post("/api/v1/auth/refresh").status_code == 401


def test_remembered_session_ends_after_30_days_even_with_refreshes(client: TestClient, clock: FrozenClock) -> None:
    signed_in(client, remember=True)
    for _ in range(4):
        clock.advance(days=7)
        assert client.post("/api/v1/auth/refresh").status_code == 204
    clock.advance(days=2, seconds=1)
    assert client.post("/api/v1/auth/refresh").status_code == 401


def test_refresh_without_a_cookie_fails(client: TestClient) -> None:
    assert client.post("/api/v1/auth/refresh").status_code == 401


def test_sign_out_ends_the_session_immediately(app: FastAPI, client: TestClient) -> None:
    signed_in(client)
    access_token = client.cookies.get(ACCESS_COOKIE)
    response = client.post("/api/v1/auth/logout")
    assert response.status_code == 204
    cleared = set_cookie_headers(response)
    assert 'nh_access=""' in cleared[ACCESS_COOKIE] or "Max-Age=0" in cleared[ACCESS_COOKIE]
    # Even a copy of the old (still unexpired) access token no longer works.
    with TestClient(app, cookies={ACCESS_COOKIE: access_token}) as copy:
        assert copy.get("/api/v1/users/me").status_code == 401


def test_sign_out_works_when_not_signed_in(client: TestClient) -> None:
    assert client.post("/api/v1/auth/logout").status_code == 204


def test_disabled_users_cannot_sign_in_or_refresh(client: TestClient) -> None:
    signed_in(client)
    db_execute("UPDATE users SET is_active = false")
    assert client.get("/api/v1/users/me").status_code == 401
    assert client.post("/api/v1/auth/refresh").status_code == 401
    assert login(client).status_code == 401
