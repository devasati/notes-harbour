"""FastAPI dependency that builds the users service for a request."""

from fastapi import Depends
from sqlalchemy.orm import Session

from app.core.clock import Clock, get_clock
from app.core.db import get_db
from app.modules.users.service import UserService


def get_user_service(db: Session = Depends(get_db), clock: Clock = Depends(get_clock)) -> UserService:
    return UserService(db, clock)
