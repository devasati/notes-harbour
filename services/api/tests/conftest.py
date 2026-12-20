"""
Shared test setup (test plan: docs/testing/api-test-plan.md).

* Integration tests use a real PostgreSQL database, `notes_harbour_test` (never your local data). It's built
  once per run with the real migrations, and emptied before every test.
  Start it with `pnpm db:up`; Jenkins points TEST_DATABASE_URL at its own copy on port 5434.
* Time is a FrozenClock that tests move forward, emails go to an in-memory outbox, and every test gets a
  fresh rate limiter, so tests never affect each other.
"""

import os
from collections.abc import Iterator
from datetime import UTC, datetime, timedelta
from pathlib import Path
from typing import Any

import pytest
from alembic import command
from alembic.config import Config
from fastapi import FastAPI
from fastapi.testclient import TestClient
from sqlalchemy import create_engine, text
from sqlalchemy.exc import OperationalError

from app.core.clock import get_clock
from app.core.config import Settings
from app.core.csrf import CSRF_HEADER
from app.core.db import engine_for
from app.core.rate_limit import InMemoryRateLimiter, get_rate_limiter
from app.main import create_app
from app.modules.notifications.dependencies import get_email_sender
from app.modules.notifications.email import MemoryEmailSender

API_DIR = Path(__file__).resolve().parents[1]
REPO_ROOT = API_DIR.parents[1]
TEST_DATABASE_URL = os.environ.get(
    "TEST_DATABASE_URL",
    "postgresql+psycopg://notes:notes@127.0.0.1:5433/notes_harbour_test",  # pragma: allowlist secret
)
WEBSITE_ORIGIN = "http://localhost:5180"
TABLES = ("audit_events", "one_time_tokens", "sessions", "users")


class FrozenClock:
    """A clock that only moves when the test says so."""

    def __init__(self, now: datetime) -> None:
        self._now = now

    def now(self) -> datetime:
        return self._now

    def advance(self, **delta: float) -> None:
        self._now += timedelta(**delta)


def make_settings(**overrides: Any) -> Settings:
    values: dict[str, Any] = {
        "app_env": "test",
        "database_url": TEST_DATABASE_URL,
        "jwt_secret": "test-only-jwt-secret-" + "x" * 32,  # pragma: allowlist secret
        "website_origin": WEBSITE_ORIGIN,
        "log_level": "WARNING",
        **overrides,
    }
    return Settings(**values)


def alembic_config(database_url: str = TEST_DATABASE_URL) -> Config:
    config = Config(str(API_DIR / "alembic.ini"))
    config.attributes["database_url"] = database_url
    config.attributes["skip_logging_config"] = True
    return config


# ---------- database ----------
# The tests share the app's connection pool for this address (`engine_for`), so they don't reconnect each time.
@pytest.fixture(scope="session")
def migrated_database() -> Iterator[None]:
    engine = create_engine(TEST_DATABASE_URL)
    try:
        with engine.connect():
            pass
    except OperationalError:
        pytest.exit(
            f"The test database isn't reachable ({TEST_DATABASE_URL.split('@')[-1]}). Start it with: pnpm db:up",
            returncode=2,
        )
    finally:
        engine.dispose()
    config = alembic_config()
    command.downgrade(config, "base")  # start from nothing, so the real migrations are what's tested
    command.upgrade(config, "head")
    yield


@pytest.fixture
def clean_database(migrated_database: None) -> None:
    with engine_for(TEST_DATABASE_URL).begin() as connection:
        connection.execute(text(f"TRUNCATE {', '.join(TABLES)} RESTART IDENTITY CASCADE"))


def db_value(sql: str, **params: object) -> object:
    """Read one value straight from the test database (to check what the API saved)."""
    with engine_for(TEST_DATABASE_URL).connect() as connection:
        return connection.execute(text(sql), params).scalar()


def db_execute(sql: str, **params: object) -> None:
    """Change the test database directly (to set up unusual states, e.g. a disabled user)."""
    with engine_for(TEST_DATABASE_URL).begin() as connection:
        connection.execute(text(sql), params)


# ---------- app and client ----------
@pytest.fixture
def clock() -> FrozenClock:
    return FrozenClock(datetime.now(UTC).replace(microsecond=0))


@pytest.fixture
def outbox() -> MemoryEmailSender:
    return MemoryEmailSender()


@pytest.fixture
def app(clean_database: None, clock: FrozenClock, outbox: MemoryEmailSender) -> FastAPI:
    application = create_app(make_settings())
    limiter = InMemoryRateLimiter(clock)
    application.dependency_overrides[get_clock] = lambda: clock
    application.dependency_overrides[get_email_sender] = lambda: outbox
    application.dependency_overrides[get_rate_limiter] = lambda: limiter
    return application


def csrf_client(app: FastAPI, **kwargs: Any) -> TestClient:
    """A test client that already has a CSRF value and sends it on every request, like the website does."""
    client = TestClient(app, **kwargs)
    token = client.get("/api/v1/auth/csrf").json()["csrf_token"]
    client.headers[CSRF_HEADER] = token
    return client


@pytest.fixture
def client(app: FastAPI) -> Iterator[TestClient]:
    with csrf_client(app) as test_client:
        yield test_client
