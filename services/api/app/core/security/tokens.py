"""
Tokens: the short-lived access JWT, and random tokens for refresh cookies and email links.

* Access token = a signed JWT that says "user X, session Y, role Z, valid until T". It's checked on every
  request together with the session row, so signing out works immediately.
* Random tokens (refresh tokens, email links) are 32 random bytes. The database stores only their SHA-256
  hash, so a leaked database can't be used to sign in or reset passwords.
"""

import hashlib
import secrets
import uuid
from dataclasses import dataclass
from datetime import UTC, datetime

import jwt

from app.core.config import ACCESS_TOKEN_TTL, JWT_AUDIENCE, JWT_ISSUER

_ALGORITHM = "HS256"
_TOKEN_TYPE = "access"  # noqa: S105 (a token kind, not a secret)


class InvalidToken(Exception):
    """The access token is missing a claim, tampered with, expired or of the wrong kind."""


@dataclass(frozen=True)
class AccessClaims:
    user_id: uuid.UUID
    session_id: uuid.UUID
    role: str
    expires_at: datetime


def create_access_token(*, user_id: uuid.UUID, session_id: uuid.UUID, role: str, now: datetime, secret: str) -> str:
    payload = {
        "sub": str(user_id),
        "sid": str(session_id),
        "role": role,
        "iat": int(now.timestamp()),
        "exp": int((now + ACCESS_TOKEN_TTL).timestamp()),
        "iss": JWT_ISSUER,
        "aud": JWT_AUDIENCE,
        "typ": _TOKEN_TYPE,
    }
    return jwt.encode(payload, secret, algorithm=_ALGORITHM)


def decode_access_token(token: str, *, secret: str, now: datetime) -> AccessClaims:
    """Check the signature, issuer, audience, type and expiry (against our clock, so tests can move time)."""
    try:
        payload = jwt.decode(
            token,
            secret,
            algorithms=[_ALGORITHM],  # never accept "none" or another algorithm
            audience=JWT_AUDIENCE,
            issuer=JWT_ISSUER,
            options={"require": ["sub", "sid", "exp", "iat"], "verify_exp": False, "verify_iat": False},
        )
        if payload.get("typ") != _TOKEN_TYPE:
            raise InvalidToken("wrong token type")
        expires_at = datetime.fromtimestamp(int(payload["exp"]), UTC)
        if expires_at <= now:
            raise InvalidToken("expired")
        return AccessClaims(
            user_id=uuid.UUID(str(payload["sub"])),
            session_id=uuid.UUID(str(payload["sid"])),
            role=str(payload.get("role", "")),
            expires_at=expires_at,
        )
    except (jwt.PyJWTError, ValueError, KeyError) as error:
        raise InvalidToken(str(error)) from error


def new_random_token() -> str:
    """32 random bytes as URL-safe text (safe in cookies and links)."""
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> bytes:
    """SHA-256 of a random token, the only form stored in the database."""
    return hashlib.sha256(token.encode()).digest()
