"""What the API returns about users (never the password hash)."""

import uuid
from datetime import datetime

from pydantic import BaseModel, ConfigDict


class UserOut(BaseModel):
    """The signed-in user, as the website sees them."""

    model_config = ConfigDict(from_attributes=True)

    id: uuid.UUID
    email: str
    full_name: str
    role: str
    email_verified: bool
    created_at: datetime


class AdminUserOut(UserOut):
    """A row in the admin user list: a bit more than a user sees about themselves."""

    is_active: bool
    last_login_at: datetime | None


class UserPage(BaseModel):
    items: list[AdminUserOut]
    page: int
    page_size: int
    total: int
