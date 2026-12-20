"""
Rate limiting: "at most N attempts per time window" for sign-in and email-sending actions.

`RateLimiter` is an interface. The in-memory version is enough for one API instance; if the API ever runs
as several copies, add a PostgreSQL- or Redis-backed version with the same methods (ADR-0014).
"""

import math
import threading
from datetime import datetime
from typing import Protocol

from app.core.clock import Clock, SystemClock
from app.core.config import Limit
from app.core.errors import RateLimited


class RateLimiter(Protocol):
    def hit(self, key: str, limit: Limit) -> int | None:
        """Count one attempt for `key`. Returns None if allowed, else the seconds to wait."""
        ...


class InMemoryRateLimiter:
    """Fixed windows: the first attempt opens a window; after `limit.count` attempts, wait until it ends."""

    # Forget finished windows now and then, so memory doesn't grow with every IP address ever seen.
    _PRUNE_EVERY = 1000

    def __init__(self, clock: Clock) -> None:
        self._clock = clock
        self._windows: dict[str, tuple[datetime, int]] = {}  # key -> (window end, attempts so far)
        self._lock = threading.Lock()  # sync endpoints run in a thread pool
        self._hits = 0

    def hit(self, key: str, limit: Limit) -> int | None:
        now = self._clock.now()
        with self._lock:
            self._hits += 1
            if self._hits % self._PRUNE_EVERY == 0:
                self._windows = {k: v for k, v in self._windows.items() if v[0] > now}

            window_end, attempts = self._windows.get(key, (now + limit.window, 0))
            if window_end <= now:  # the previous window is over: start a new one
                window_end, attempts = now + limit.window, 0
            if attempts >= limit.count:
                return max(1, math.ceil((window_end - now).total_seconds()))
            self._windows[key] = (window_end, attempts + 1)
            return None


def enforce(limiter: RateLimiter, key: str, limit: Limit) -> None:
    """Raise `RateLimited` (HTTP 429 with Retry-After) when the limit is reached."""
    retry_after = limiter.hit(key, limit)
    if retry_after is not None:
        raise RateLimited(retry_after)


_limiter = InMemoryRateLimiter(SystemClock())


def get_rate_limiter() -> RateLimiter:
    """FastAPI dependency: the process-wide limiter (tests override it with a fresh one)."""
    return _limiter
