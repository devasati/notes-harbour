"""
Integration-test setup: a light Argon2 setting, only here.

The real setting (64 MiB, 3 passes) costs ~100 ms per hash on purpose; tests sign up and sign in hundreds of
times, so they'd take minutes. These tests check behaviour (who can sign in, what happens to sessions), not
the hashing cost - the unit tests check the real setting.
"""

from collections.abc import Iterator

import pytest
from argon2 import PasswordHasher

from app.core.security import passwords


@pytest.fixture(autouse=True)
def light_password_hashing(monkeypatch: pytest.MonkeyPatch) -> Iterator[None]:
    monkeypatch.setattr(passwords, "_hasher", PasswordHasher(time_cost=1, memory_cost=1024, parallelism=1))
    passwords.dummy_hash.cache_clear()
    yield
    passwords.dummy_hash.cache_clear()
