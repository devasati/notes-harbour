"""
The users service: the only way other modules read or change users.

It doesn't commit; the calling service (e.g. auth) decides when a whole change is saved.
"""

import uuid
from datetime import datetime

from sqlalchemy.orm import Session

from app.core.clock import Clock
from app.modules.users.models import Role, User
from app.modules.users.repository import UserRepository


def normalise_email(email: str) -> str:
    """One spelling per address: trimmed and lower-case ('Asha@Example.com ' -> 'asha@example.com')."""
    return email.strip().lower()


class UserService:
    def __init__(self, db: Session, clock: Clock) -> None:
        self._users = UserRepository(db)
        self._clock = clock

    def get(self, user_id: uuid.UUID) -> User | None:
        return self._users.get(user_id)

    def get_by_email(self, email: str) -> User | None:
        return self._users.get_by_email(normalise_email(email))

    def create(self, *, full_name: str, email: str, password_hash: str, role: Role = Role.USER) -> User:
        now = self._clock.now()
        user = User(
            email=normalise_email(email),
            full_name=full_name.strip(),
            password_hash=password_hash,
            role=role.value,
            is_active=True,
            terms_accepted_at=now,
            created_at=now,
            updated_at=now,
        )
        self._users.add(user)
        return user

    def mark_email_verified(self, user: User) -> None:
        if user.email_verified_at is None:
            user.email_verified_at = self._touch(user)

    def set_password_hash(self, user: User, password_hash: str) -> None:
        user.password_hash = password_hash
        self._touch(user)

    def record_login(self, user: User) -> None:
        user.last_login_at = self._touch(user)

    def set_role(self, user: User, role: Role) -> None:
        user.role = role.value
        self._touch(user)

    def page(self, *, page: int, page_size: int) -> tuple[list[User], int]:
        return self._users.page(offset=(page - 1) * page_size, limit=page_size)

    def _touch(self, user: User) -> datetime:
        """Stamp `updated_at` and return the time used."""
        now = self._clock.now()
        user.updated_at = now
        return now
