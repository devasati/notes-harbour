"""Unit tests: password hashing and rules, access tokens, random tokens, CSRF comparison."""

import uuid
from datetime import UTC, datetime, timedelta

import jwt
import pytest
from argon2 import PasswordHasher

from app.core import messages
from app.core.config import ACCESS_TOKEN_TTL, JWT_AUDIENCE, JWT_ISSUER
from app.core.csrf import csrf_matches, new_csrf_token
from app.core.security import passwords, tokens

SECRET = "unit-test-secret-" + "y" * 32  # pragma: allowlist secret
NOW = datetime(2026, 12, 20, 12, 0, tzinfo=UTC)


# ---------- passwords ----------
def test_hash_then_verify() -> None:
    password_hash = passwords.hash_password("correct horse battery")
    assert password_hash.startswith("$argon2id$")
    assert passwords.verify_password(password_hash, "correct horse battery")
    assert not passwords.verify_password(password_hash, "wrong horse battery")


def test_verify_survives_a_broken_hash() -> None:
    assert not passwords.verify_password("not-a-hash", "anything")


def test_needs_rehash_detects_old_settings() -> None:
    weaker = PasswordHasher(time_cost=1, memory_cost=8 * 1024, parallelism=1).hash("pw-for-rehash-test")
    assert passwords.needs_rehash(weaker)
    assert not passwords.needs_rehash(passwords.hash_password("pw-for-rehash-test"))


@pytest.mark.parametrize(
    ("password", "email", "problem"),
    [
        ("short", "a@example.com", messages.PASSWORD_TOO_SHORT),
        ("x" * 129, "a@example.com", messages.PASSWORD_TOO_LONG),
        ("A@Example.com", "a@example.com", messages.PASSWORD_SAME_AS_EMAIL),
        ("exactly8", "a@example.com", None),
        ("x" * 128, "a@example.com", None),
    ],
)
def test_password_rules(password: str, email: str, problem: str | None) -> None:
    assert passwords.password_problem(password, email) == problem


# ---------- access tokens ----------
def _token(**overrides: object) -> str:
    payload = {
        "sub": str(uuid.uuid4()),
        "sid": str(uuid.uuid4()),
        "role": "user",
        "iat": int(NOW.timestamp()),
        "exp": int((NOW + ACCESS_TOKEN_TTL).timestamp()),
        "iss": JWT_ISSUER,
        "aud": JWT_AUDIENCE,
        "typ": "access",
        **overrides,
    }
    return jwt.encode(payload, SECRET, algorithm="HS256")


def test_access_token_round_trip() -> None:
    user_id, session_id = uuid.uuid4(), uuid.uuid4()
    token = tokens.create_access_token(user_id=user_id, session_id=session_id, role="admin", now=NOW, secret=SECRET)
    claims = tokens.decode_access_token(token, secret=SECRET, now=NOW + timedelta(minutes=14))
    assert (claims.user_id, claims.session_id, claims.role) == (user_id, session_id, "admin")


def test_access_token_expires_after_15_minutes() -> None:
    token = tokens.create_access_token(
        user_id=uuid.uuid4(), session_id=uuid.uuid4(), role="user", now=NOW, secret=SECRET
    )
    with pytest.raises(tokens.InvalidToken):
        tokens.decode_access_token(token, secret=SECRET, now=NOW + ACCESS_TOKEN_TTL)


@pytest.mark.parametrize(
    "token",
    [
        _token(aud="someone-else"),
        _token(iss="someone-else"),
        _token(typ="refresh"),
        _token(sub="not-a-uuid"),
        jwt.encode({"sub": str(uuid.uuid4())}, SECRET, algorithm="HS256"),  # claims missing
        jwt.encode({"typ": "access"}, "a-different-secret-" + "z" * 32, algorithm="HS256"),  # wrong signature
        "not.a.jwt",
    ],
)
def test_bad_access_tokens_are_rejected(token: str) -> None:
    with pytest.raises(tokens.InvalidToken):
        tokens.decode_access_token(token, secret=SECRET, now=NOW)


def test_unsigned_tokens_are_rejected() -> None:
    unsigned = jwt.encode({"sub": str(uuid.uuid4()), "typ": "access"}, key=None, algorithm="none")
    with pytest.raises(tokens.InvalidToken):
        tokens.decode_access_token(unsigned, secret=SECRET, now=NOW)


def test_random_tokens_are_unique_url_safe_and_hashed() -> None:
    values = {tokens.new_random_token() for _ in range(100)}
    assert len(values) == 100
    assert all(len(value) >= 43 and value.replace("-", "").replace("_", "").isalnum() for value in values)
    value = values.pop()
    assert tokens.hash_token(value) == tokens.hash_token(value)
    assert len(tokens.hash_token(value)) == 32


# ---------- CSRF ----------
def test_csrf_comparison() -> None:
    value = new_csrf_token()
    assert csrf_matches(value, value)
    assert not csrf_matches(value, new_csrf_token())
    assert not csrf_matches(None, value)
    assert not csrf_matches(value, None)
    assert not csrf_matches("", "")
