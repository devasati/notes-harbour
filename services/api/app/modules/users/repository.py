"""Database queries for users (no business rules here)."""

import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.modules.users.models import User


class UserRepository:
    def __init__(self, db: Session) -> None:
        self._db = db

    def get(self, user_id: uuid.UUID) -> User | None:
        return self._db.get(User, user_id)

    def get_by_email(self, normalised_email: str) -> User | None:
        return self._db.scalar(select(User).where(User.email == normalised_email))

    def add(self, user: User) -> None:
        self._db.add(user)
        self._db.flush()  # assigns the id now, so the caller can use it straight away

    def page(self, *, offset: int, limit: int) -> tuple[list[User], int]:
        """One page of users, newest first, plus the total count."""
        users = list(self._db.scalars(select(User).order_by(User.created_at.desc()).offset(offset).limit(limit)))
        total = self._db.scalar(select(func.count()).select_from(User)) or 0
        return users, total
