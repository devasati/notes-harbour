"""
Health checks for monitoring and container platforms (outside /api/v1, no cookies needed).

* /health/live  - "the process is running" (restart it if this fails).
* /health/ready - "it can serve requests": the database answers (stop sending traffic if this fails).
"""

import logging

from fastapi import APIRouter, Depends
from fastapi.responses import JSONResponse
from sqlalchemy import text
from sqlalchemy.exc import SQLAlchemyError

from app.core.config import Settings, get_settings
from app.core.db import engine_for

router = APIRouter(prefix="/health", tags=["health"])
_log = logging.getLogger("app.health")


@router.get("/live")
def live() -> dict[str, str]:
    return {"status": "ok"}


@router.get("/ready", responses={503: {"description": "The database can't be reached."}})
def ready(settings: Settings = Depends(get_settings)) -> JSONResponse:
    try:
        with engine_for(settings.database_url).connect() as connection:
            connection.execute(text("SELECT 1"))
    except SQLAlchemyError:
        _log.warning("database unreachable")
        return JSONResponse(status_code=503, content={"status": "unavailable", "database": "unreachable"})
    return JSONResponse(content={"status": "ok", "database": "ok"})
