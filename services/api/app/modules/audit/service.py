"""
Recording audit events. The app only ever adds rows (there's no update or delete code on purpose).

Events are saved in the same transaction as the change they describe, so they can't disagree.
"""

import uuid
from typing import Any

from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.clock import Clock
from app.modules.audit.models import AuditAction, AuditEvent


class AuditService:
    def __init__(self, db: Session, clock: Clock) -> None:
        self._db = db
        self._clock = clock

    def record(
        self,
        action: AuditAction,
        *,
        actor_id: uuid.UUID | None = None,
        target_id: uuid.UUID | None = None,
        ip: str | None = None,
        details: dict[str, Any] | None = None,
    ) -> None:
        self._db.add(
            AuditEvent(
                actor_user_id=actor_id,
                target_user_id=target_id,
                action=action.value,
                ip=ip,
                details=details or {},
                created_at=self._clock.now(),
            )
        )

    def actions_for(self, user_id: uuid.UUID) -> list[str]:
        """The actions recorded about a user, oldest first (used by support tools and tests)."""
        query = select(AuditEvent.action).where(AuditEvent.target_user_id == user_id).order_by(AuditEvent.id)
        return list(self._db.scalars(query))
