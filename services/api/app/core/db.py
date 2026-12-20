"""
Database connection, the base class for all tables, and the per-request database session.

Transactions: services call `db.commit()` themselves at the end of each change, so the moment data is
saved is explicit and emails are only queued after it. If anything fails, `get_db` rolls back.
"""

from collections.abc import Iterator
from functools import lru_cache

from fastapi import Depends
from sqlalchemy import Engine, MetaData, create_engine
from sqlalchemy.orm import DeclarativeBase, Session

from app.core.config import Settings, get_settings

# Predictable names for indexes and constraints, so migrations stay readable and reversible.
NAMING_CONVENTION = {
    "ix": "ix_%(table_name)s_%(column_0_N_name)s",
    "uq": "uq_%(table_name)s_%(column_0_N_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "fk": "fk_%(table_name)s_%(column_0_name)s_%(referred_table_name)s",
    "pk": "pk_%(table_name)s",
}


class Base(DeclarativeBase):
    """Every table model inherits from this."""

    metadata = MetaData(naming_convention=NAMING_CONVENTION)


@lru_cache(maxsize=4)
def engine_for(database_url: str) -> Engine:
    """One connection pool per database address, created on first use (not at import time)."""
    # pool_pre_ping: a connection dropped by the server is replaced quietly instead of failing a request.
    return create_engine(database_url, pool_pre_ping=True)


def get_db(settings: Settings = Depends(get_settings)) -> Iterator[Session]:  # noqa: B008
    """FastAPI dependency: one database session per request, always closed, rolled back on errors."""
    session = Session(engine_for(settings.database_url), expire_on_commit=False)
    try:
        yield session
    except Exception:
        session.rollback()
        raise
    finally:
        session.close()
