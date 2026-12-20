"""
FastAPI dependencies for auth:

* `get_auth_service` - builds the AuthService with this request's database session, clock and email queue.
* `current_user`     - the signed-in user (401 otherwise). Add it to any route that needs a signed-in user.
* `require_role`     - like current_user, but also checks the role (403 otherwise).
* `request_info`     - the caller's IP address and browser, for rate limits and the audit log.
"""

import ipaddress
from collections.abc import Callable

from fastapi import Depends, Request
from sqlalchemy.orm import Session

from app.core.clock import Clock, get_clock
from app.core.config import Settings, get_settings
from app.core.db import get_db
from app.core.errors import Forbidden
from app.core.security.cookies import ACCESS_COOKIE
from app.modules.audit.service import AuditService
from app.modules.auth.service import AuthService, RequestInfo
from app.modules.notifications.dependencies import get_notifications
from app.modules.notifications.service import NotificationService
from app.modules.users.dependencies import get_user_service
from app.modules.users.models import Role, User
from app.modules.users.service import UserService


def get_auth_service(
    db: Session = Depends(get_db),
    settings: Settings = Depends(get_settings),
    clock: Clock = Depends(get_clock),
    users: UserService = Depends(get_user_service),
    notifications: NotificationService = Depends(get_notifications),
) -> AuthService:
    return AuthService(
        db=db, settings=settings, clock=clock, users=users, audit=AuditService(db, clock), notifications=notifications
    )


def request_info(request: Request) -> RequestInfo:
    # Behind a hosting proxy the real client IP comes from the proxy's header; that's configured at launch.
    host = request.client.host if request.client else None
    try:
        ip = str(ipaddress.ip_address(host)) if host else None
    except ValueError:  # e.g. the test client's "testclient"
        ip = None
    return RequestInfo(ip=ip, user_agent=request.headers.get("user-agent"))


def current_user(request: Request, auth: AuthService = Depends(get_auth_service)) -> User:
    return auth.authenticate(request.cookies.get(ACCESS_COOKIE))


def require_role(role: Role) -> Callable[..., User]:
    """Usage: `admin: User = Depends(require_role(Role.ADMIN))`."""

    def check(user: User = Depends(current_user)) -> User:
        if user.role != role.value:
            raise Forbidden()
        return user

    return check
