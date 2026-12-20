"""
Command-line tools for the API (run from services/api, or via the pnpm shortcuts in the root package.json).

    uv run python -m app.cli create-admin --email you@example.com --name "Your Name"
        Makes an admin. Asks for the password twice (or reads NH_ADMIN_PASSWORD, for scripts).
        If the email already has an account, that account becomes an admin instead.

    uv run python -m app.cli export-openapi --out ../../docs/api/openapi.json
        Writes the API contract file (Jenkins checks it's up to date).
"""

import argparse
import getpass
import json
import os
import sys
from pathlib import Path

from sqlalchemy.orm import Session

from app.core.clock import SystemClock
from app.core.config import Settings, get_settings
from app.core.db import engine_for
from app.core.security.passwords import hash_password, password_problem
from app.modules.audit.models import AuditAction
from app.modules.audit.service import AuditService
from app.modules.users.models import Role
from app.modules.users.service import UserService

# Placeholder values for exporting the contract without a real database or secret (nothing connects).
_EXPORT_SETTINGS = {"database_url": "postgresql+psycopg://export@localhost/none", "jwt_secret": "x" * 32}


def _read_password(email: str) -> str:
    password = os.environ.get("NH_ADMIN_PASSWORD") or getpass.getpass("Password: ")
    if "NH_ADMIN_PASSWORD" not in os.environ and getpass.getpass("Repeat password: ") != password:
        sys.exit("The passwords don't match.")
    problem = password_problem(password, email)
    if problem:
        sys.exit(problem)
    return password


def create_admin(settings: Settings, *, email: str, name: str, password: str | None = None) -> str:
    """Create (or promote) an admin. Returns what happened, for the message."""
    clock = SystemClock()
    with Session(engine_for(settings.database_url)) as db:
        users = UserService(db, clock)
        audit = AuditService(db, clock)
        user = users.get_by_email(email)
        if user is not None:
            users.set_role(user, Role.ADMIN)
            outcome = "promoted"
        else:
            password = password or _read_password(email)
            user = users.create(full_name=name, email=email, password_hash=hash_password(password), role=Role.ADMIN)
            users.mark_email_verified(user)
            outcome = "created"
        audit.record(AuditAction.USER_ROLE_CHANGED, target_id=user.id, details={"role": "admin", "via": "cli"})
        db.commit()
    return outcome


def export_openapi(out: Path) -> None:
    from app.main import create_app  # imported here: building the app isn't needed for create-admin

    app = create_app(Settings(app_env="local", **_EXPORT_SETTINGS))  # type: ignore[arg-type]
    out.write_text(json.dumps(app.openapi(), indent=2, ensure_ascii=False) + "\n", encoding="utf-8", newline="\n")


def main(argv: list[str] | None = None) -> None:
    parser = argparse.ArgumentParser(prog="python -m app.cli", description="Notes Harbour API tools")
    commands = parser.add_subparsers(dest="command", required=True)
    admin = commands.add_parser("create-admin", help="create an admin (or make an existing user an admin)")
    admin.add_argument("--email", required=True)
    admin.add_argument("--name", required=True)
    export = commands.add_parser("export-openapi", help="write the OpenAPI contract file")
    export.add_argument("--out", type=Path, required=True)
    args = parser.parse_args(argv)

    if args.command == "create-admin":
        outcome = create_admin(get_settings(), email=args.email, name=args.name)
        print(f"Admin {outcome}: {args.email}")
    else:
        export_openapi(args.out)
        print(f"Wrote {args.out}")


if __name__ == "__main__":
    main()
