"""
The current time, behind a small interface.

Business code never calls `datetime.now()` directly; it asks a `Clock`. Production uses the real clock,
tests use one they can move forward ("25 hours later, the link has expired") without waiting.
"""

from datetime import UTC, datetime
from typing import Protocol


class Clock(Protocol):
    def now(self) -> datetime:
        """The current time, timezone-aware, in UTC."""
        ...


class SystemClock:
    def now(self) -> datetime:
        return datetime.now(UTC)


_system_clock = SystemClock()


def get_clock() -> Clock:
    """FastAPI dependency: the clock used by services (tests override it)."""
    return _system_clock
