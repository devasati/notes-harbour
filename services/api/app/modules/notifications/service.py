"""
Builds each email from its template and hands it to the sender.

`enqueue` decides *when* it's sent: in the API it adds a background task (sent after the response, so a
slow mail server never slows sign-up); elsewhere it can send straight away.
"""

from collections.abc import Callable
from datetime import timedelta
from pathlib import Path
from typing import Any

from jinja2 import Environment, FileSystemLoader, StrictUndefined, select_autoescape

from app.core.config import RESET_PASSWORD_LINK_TTL, VERIFY_EMAIL_LINK_TTL, Settings
from app.modules.notifications import content
from app.modules.notifications.email import EmailMessage

_templates = Environment(
    loader=FileSystemLoader(Path(__file__).parent / "templates"),
    # HTML templates escape every value (a name like "<script>" shows as text); plain-text ones don't need to.
    autoescape=select_autoescape(enabled_extensions=("html",), default_for_string=False),
    undefined=StrictUndefined,  # a missing value is an error, not a silent blank
    keep_trailing_newline=True,
)


def _hours(ttl: timedelta) -> int:
    return int(ttl.total_seconds() // 3600)


class NotificationService:
    def __init__(self, settings: Settings, enqueue: Callable[[EmailMessage], None]) -> None:
        self._settings = settings
        self._enqueue = enqueue

    def send_verification(self, *, to: str, name: str, token: str) -> None:
        self._send(
            "verify_email",
            to=to,
            subject=content.SUBJECT_VERIFY_EMAIL,
            name=name,
            link=self._link(content.PATH_VERIFY_EMAIL, token),
            valid_hours=_hours(VERIFY_EMAIL_LINK_TTL),
        )

    def send_account_exists(self, *, to: str, name: str) -> None:
        self._send(
            "account_exists",
            to=to,
            subject=content.SUBJECT_ACCOUNT_EXISTS,
            name=name,
            sign_in_link=self._link(content.PATH_SIGN_IN),
            forgot_link=self._link(content.PATH_FORGOT_PASSWORD),
        )

    def send_password_reset(self, *, to: str, name: str, token: str) -> None:
        self._send(
            "reset_password",
            to=to,
            subject=content.SUBJECT_RESET_PASSWORD,
            name=name,
            link=self._link(content.PATH_RESET_PASSWORD, token),
            valid_hours=_hours(RESET_PASSWORD_LINK_TTL),
        )

    def send_password_changed(self, *, to: str, name: str) -> None:
        self._send(
            "password_changed",
            to=to,
            subject=content.SUBJECT_PASSWORD_CHANGED,
            name=name,
            forgot_link=self._link(content.PATH_FORGOT_PASSWORD),
        )

    # ---------- helpers ----------
    def _link(self, path: str, token: str | None = None) -> str:
        link = f"{self._settings.website_origin}{path}"
        return f"{link}#token={token}" if token else link

    def _send(self, template: str, *, to: str, subject: str, **values: Any) -> None:
        values = {"product": content.PRODUCT_NAME, "subject": subject, **values}
        self._enqueue(
            EmailMessage(
                to=to,
                subject=subject,
                text=_templates.get_template(f"{template}.txt").render(values),
                html=_templates.get_template(f"{template}.html").render(values),
            )
        )
