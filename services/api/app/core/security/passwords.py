"""
Password hashing (Argon2id) and the password rules.

* Argon2id is deliberately slow and memory-hungry, which makes stolen hashes very expensive to crack.
  `argon2-cffi`'s defaults follow RFC 9106's recommended low-memory profile.
* Rules follow NIST SP 800-63B: length matters, forced "1 symbol + 1 capital" rules don't.
"""

from functools import lru_cache

from argon2 import PasswordHasher
from argon2.exceptions import InvalidHashError, VerificationError, VerifyMismatchError

from app.core import messages
from app.core.config import PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH

_hasher = PasswordHasher()


def hash_password(password: str) -> str:
    return _hasher.hash(password)


def verify_password(password_hash: str, password: str) -> bool:
    try:
        return _hasher.verify(password_hash, password)
    except (VerifyMismatchError, VerificationError, InvalidHashError):
        return False


def needs_rehash(password_hash: str) -> bool:
    """True when the hash was made with older settings; it's then re-hashed at the next sign-in."""
    return _hasher.check_needs_rehash(password_hash)


@lru_cache(maxsize=1)
def dummy_hash() -> str:
    """A hash to check against when the email doesn't exist, so sign-in takes the same time either way."""
    return _hasher.hash("not-a-real-password-used-only-for-timing")


def password_problem(password: str, email: str) -> str | None:
    """The first rule the password breaks (a message for the user), or None if it's fine."""
    if len(password) < PASSWORD_MIN_LENGTH:
        return messages.PASSWORD_TOO_SHORT
    if len(password) > PASSWORD_MAX_LENGTH:
        return messages.PASSWORD_TOO_LONG
    if password.strip().casefold() == email.strip().casefold():
        return messages.PASSWORD_SAME_AS_EMAIL
    return None
