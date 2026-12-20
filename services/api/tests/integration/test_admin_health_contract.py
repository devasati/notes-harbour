"""Roles and the admin list, the create-admin tool, health checks, migrations and the API contract file."""

import json

import pytest
from alembic import command
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app import cli
from app.cli import create_admin
from app.main import create_app
from tests.conftest import REPO_ROOT, alembic_config, make_settings
from tests.support import EMAIL, PASSWORD, login, register, signed_in

ADMIN_EMAIL = "admin@example.com"


def test_users_cannot_open_admin_pages(client: TestClient) -> None:
    assert client.get("/api/v1/admin/users").status_code == 401  # not signed in
    signed_in(client)
    forbidden = client.get("/api/v1/admin/users")
    assert forbidden.status_code == 403
    assert forbidden.json()["error"]["code"] == "forbidden"


def test_create_admin_then_list_users_with_paging(client: TestClient) -> None:
    for number in range(3):
        register(client, email=f"user{number}@example.com")
    assert create_admin(make_settings(), email=ADMIN_EMAIL, name="The Admin", password=PASSWORD) == "created"
    assert login(client, email=ADMIN_EMAIL).json()["role"] == "admin"

    page = client.get("/api/v1/admin/users", params={"page": 1, "page_size": 2}).json()
    assert (page["page"], page["page_size"], page["total"], len(page["items"])) == (1, 2, 4, 2)
    assert {"is_active", "last_login_at", "email_verified"} <= set(page["items"][0])
    assert client.get("/api/v1/admin/users", params={"page_size": 101}).status_code == 422
    assert client.get("/api/v1/admin/users", params={"page": 0}).status_code == 422


def test_create_admin_promotes_an_existing_user(client: TestClient) -> None:
    register(client)
    assert create_admin(make_settings(), email=EMAIL, name="ignored", password=None) == "promoted"
    assert login(client).json()["role"] == "admin"


def test_health_checks(client: TestClient) -> None:
    assert client.get("/health/live").json() == {"status": "ok"}
    assert client.get("/health/ready").json() == {"status": "ok", "database": "ok"}


def test_ready_reports_an_unreachable_database() -> None:
    broken = create_app(make_settings(database_url="postgresql+psycopg://notes:x@127.0.0.1:1/none"))
    with TestClient(broken) as test_client:
        response = test_client.get("/health/ready")
    assert response.status_code == 503
    assert response.json() == {"status": "unavailable", "database": "unreachable"}


def test_migrations_go_down_and_up_again(migrated_database: None) -> None:
    config = alembic_config()
    command.downgrade(config, "base")
    command.upgrade(config, "head")


def test_docs_are_hidden_in_production(clean_database: None) -> None:
    production = create_app(make_settings(app_env="production"))
    with TestClient(production) as test_client:
        assert test_client.get("/docs").status_code == 404
        assert test_client.get("/openapi.json").status_code == 404


def test_contract_file_matches_the_code(app: FastAPI) -> None:
    """docs/api/openapi.json must be regenerated (pnpm api:openapi) whenever the API changes."""
    committed = json.loads((REPO_ROOT / "docs" / "api" / "openapi.json").read_text(encoding="utf-8"))
    assert committed == app.openapi(), "The API changed: run `pnpm api:openapi` and commit docs/api/openapi.json"


def test_cli_create_admin_command(
    clean_database: None, monkeypatch: pytest.MonkeyPatch, capsys: pytest.CaptureFixture[str]
) -> None:
    monkeypatch.setenv("NH_ADMIN_PASSWORD", PASSWORD)  # no password prompt in tests
    monkeypatch.setattr(cli, "get_settings", make_settings)
    cli.main(["create-admin", "--email", ADMIN_EMAIL, "--name", "The Admin"])
    assert "Admin created: admin@example.com" in capsys.readouterr().out
