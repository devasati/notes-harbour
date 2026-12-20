"""/api/v1/users/* - the signed-in user's own account."""

from fastapi import APIRouter, Depends

from app.modules.auth.dependencies import current_user
from app.modules.users.models import User
from app.modules.users.schemas import UserOut

router = APIRouter(prefix="/users", tags=["users"])


@router.get("/me")
def get_me(user: User = Depends(current_user)) -> UserOut:
    """The signed-in user. 401 when not signed in (the website then refreshes once and retries)."""
    return UserOut.model_validate(user)
