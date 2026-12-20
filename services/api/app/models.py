"""
Imports every table model so they're all registered on `Base.metadata`.

Used by Alembic (migrations) and the tests. Add new modules' models here.
"""

from app.core.db import Base
from app.modules.audit.models import AuditEvent
from app.modules.auth.models import AuthSession, OneTimeToken
from app.modules.users.models import User

__all__ = ["AuditEvent", "AuthSession", "Base", "OneTimeToken", "User"]
