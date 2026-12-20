# Production-style image for the API (ADR-0014). Locally: docs/runbooks/local-backend.md §7.
# Small, no dev tools, runs as a non-root user. Settings come from environment variables, never baked in.
FROM python:3.12-slim

# uv, the same pinned version as requirements-tools.txt, copied from its official image.
COPY --from=ghcr.io/astral-sh/uv:0.14.0 /uv /usr/local/bin/uv

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    UV_COMPILE_BYTECODE=1 \
    UV_LINK_MODE=copy \
    UV_PROJECT_ENVIRONMENT=/opt/venv \
    PATH="/opt/venv/bin:$PATH"

WORKDIR /app

# Dependencies first, so this layer is reused when only the code changes. --no-dev: no test tools.
COPY pyproject.toml uv.lock ./
RUN uv sync --frozen --no-dev --no-install-project

COPY alembic.ini ./
COPY migrations ./migrations
COPY app ./app

RUN useradd --system --uid 10001 api && chown -R api /app
USER api

EXPOSE 8000
# Health check for platforms that use Docker's own (most hosts use /health/ready over HTTP instead).
HEALTHCHECK --interval=30s --timeout=3s CMD python -c "import urllib.request; urllib.request.urlopen('http://127.0.0.1:8000/health/live')"
CMD ["uvicorn", "app.main:create_app", "--factory", "--host", "0.0.0.0", "--port", "8000"]
