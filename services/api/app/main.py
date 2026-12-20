"""
The API application (design: docs/lld/api-lld.md).

Run locally:  pnpm api:dev   (or: uv run uvicorn app.main:create_app --factory --reload --port 8000)

`create_app` builds a fresh app; tests call it with their own Settings. Order of the layers a request
passes through: CORS -> request ID + access log -> routes (CSRF check on /api/v1) -> error handlers.
"""

from fastapi import APIRouter, Depends, FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.routing import APIRoute

from app.core.config import Settings, get_settings
from app.core.csrf import CSRF_HEADER, verify_csrf
from app.core.errors import register_error_handlers
from app.core.logging import RequestContextMiddleware, configure_logging
from app.modules.admin.router import router as admin_router
from app.modules.auth.router import router as auth_router
from app.modules.health.router import router as health_router
from app.modules.users.router import router as users_router

API_VERSION = "0.1.0"
API_PREFIX = "/api/v1"


def _operation_id(route: APIRoute) -> str:
    """Readable operation names in openapi.json (e.g. "login"), used by the generated website types."""
    return route.name


def create_app(settings: Settings | None = None) -> FastAPI:
    settings = settings or get_settings()
    configure_logging(settings.log_level)

    app = FastAPI(
        title="Notes Harbour API",
        version=API_VERSION,
        description="Accounts and sign-in for Notes Harbour (contract: docs/api/auth-api.md).",
        docs_url="/docs" if settings.docs_enabled else None,
        redoc_url=None,
        openapi_url="/openapi.json" if settings.docs_enabled else None,
        generate_unique_id_function=_operation_id,
    )
    # Every part of the app that asks for settings gets these (matters for tests).
    app.dependency_overrides[get_settings] = lambda: settings

    # Added last = runs first. CORS must be outermost so even error responses carry its headers.
    app.add_middleware(RequestContextMiddleware)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=[settings.website_origin],  # only our website, never "*"
        allow_credentials=True,  # cookies
        allow_methods=["GET", "POST"],
        allow_headers=["Content-Type", CSRF_HEADER, "X-Request-ID"],
        expose_headers=["X-Request-ID", "Retry-After"],
        max_age=600,
    )
    register_error_handlers(app)

    api = APIRouter(prefix=API_PREFIX, dependencies=[Depends(verify_csrf)])
    api.include_router(auth_router)
    api.include_router(users_router)
    api.include_router(admin_router)
    app.include_router(api)
    app.include_router(health_router)
    return app
