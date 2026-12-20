"""
/api/v1/admin/* - admin-only endpoints. Step 5 has one (the user list) to prove roles work end to end;
the full admin panel (SQLAdmin) comes in Step 10.
"""

from fastapi import APIRouter, Depends, Query

from app.core.config import ADMIN_PAGE_SIZE_MAX
from app.modules.auth.dependencies import require_role
from app.modules.users.dependencies import get_user_service
from app.modules.users.models import Role, User
from app.modules.users.schemas import AdminUserOut, UserPage
from app.modules.users.service import UserService

router = APIRouter(prefix="/admin", tags=["admin"])


@router.get("/users")
def list_users(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=ADMIN_PAGE_SIZE_MAX),
    _admin: User = Depends(require_role(Role.ADMIN)),
    users: UserService = Depends(get_user_service),
) -> UserPage:
    """All users, newest first, one page at a time (admins only)."""
    items, total = users.page(page=page, page_size=page_size)
    return UserPage(
        items=[AdminUserOut.model_validate(user) for user in items], page=page, page_size=page_size, total=total
    )
