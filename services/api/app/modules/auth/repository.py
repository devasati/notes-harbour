"""Database queries for sessions and emailed links (no business rules here)."""

import uuid
from datetime import datetime

from sqlalchemy import select, update
from sqlalchemy.orm import Session

from app.modules.auth.models import AuthSession, OneTimeToken, TokenPurpose


class SessionRepository:
    def __init__(self, db: Session) -> None:
        self._db = db

    def add(self, session: AuthSession) -> None:
        self._db.add(session)
        self._db.flush()

    def get(self, session_id: uuid.UUID) -> AuthSession | None:
        return self._db.get(AuthSession, session_id)

    def get_by_token_hash(self, token_hash: bytes) -> AuthSession | None:
        # FOR UPDATE: two refreshes with the same token wait for each other instead of both succeeding.
        query = select(AuthSession).where(AuthSession.token_hash == token_hash).with_for_update()
        return self._db.scalar(query)

    def revoke_family(self, family_id: uuid.UUID, now: datetime) -> None:
        self._db.execute(
            update(AuthSession)
            .where(AuthSession.family_id == family_id, AuthSession.revoked_at.is_(None))
            .values(revoked_at=now)
        )

    def revoke_all_for_user(self, user_id: uuid.UUID, now: datetime) -> None:
        self._db.execute(
            update(AuthSession)
            .where(AuthSession.user_id == user_id, AuthSession.revoked_at.is_(None))
            .values(revoked_at=now)
        )


class OneTimeTokenRepository:
    def __init__(self, db: Session) -> None:
        self._db = db

    def add(self, token: OneTimeToken) -> None:
        self._db.add(token)

    def get_by_hash(self, token_hash: bytes, purpose: TokenPurpose) -> OneTimeToken | None:
        query = (
            select(OneTimeToken)
            .where(OneTimeToken.token_hash == token_hash, OneTimeToken.purpose == purpose.value)
            .with_for_update()
        )
        return self._db.scalar(query)

    def use_up_unused(self, user_id: uuid.UUID, purpose: TokenPurpose, now: datetime) -> None:
        """Older links of the same kind stop working when a new one is sent (or one is used)."""
        self._db.execute(
            update(OneTimeToken)
            .where(
                OneTimeToken.user_id == user_id,
                OneTimeToken.purpose == purpose.value,
                OneTimeToken.used_at.is_(None),
            )
            .values(used_at=now)
        )
