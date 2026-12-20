"""Unit tests: the real SMTP sender (with a stand-in mail server) and the command-line tool."""

import json
import logging
import smtplib
from email.message import EmailMessage as MimeMessage
from pathlib import Path
from typing import Any, ClassVar, Self

import pytest

from app import cli
from app.modules.notifications import email as email_module
from app.modules.notifications.email import EmailMessage, SmtpEmailSender
from tests.conftest import REPO_ROOT, make_settings

MESSAGE = EmailMessage(to="asha@example.com", subject="Hello", text="plain body", html="<p>html body</p>")


class FakeSmtp:
    """Records what the sender does instead of talking to a mail server."""

    instances: ClassVar[list["FakeSmtp"]] = []
    fail_with: ClassVar[Exception | None] = None

    def __init__(self, host: str, port: int, timeout: float) -> None:
        self.address = (host, port, timeout)
        self.calls: list[str] = []
        self.sent: list[MimeMessage] = []
        FakeSmtp.instances.append(self)
        if FakeSmtp.fail_with:
            raise FakeSmtp.fail_with

    def __enter__(self) -> Self:
        return self

    def __exit__(self, *args: Any) -> None:
        self.calls.append("quit")

    def starttls(self) -> None:
        self.calls.append("starttls")

    def login(self, user: str, password: str) -> None:
        self.calls.append(f"login:{user}:{password}")

    def send_message(self, message: MimeMessage) -> None:
        self.sent.append(message)


@pytest.fixture
def fake_smtp(monkeypatch: pytest.MonkeyPatch) -> type[FakeSmtp]:
    FakeSmtp.instances = []
    FakeSmtp.fail_with = None
    monkeypatch.setattr(email_module.smtplib, "SMTP", FakeSmtp)
    return FakeSmtp


def test_smtp_sender_builds_a_text_and_html_email(fake_smtp: type[FakeSmtp]) -> None:
    SmtpEmailSender(make_settings(smtp_host="mail.local", smtp_port=2525)).send(MESSAGE)
    server = fake_smtp.instances[0]
    assert server.address == ("mail.local", 2525, 10)
    assert server.calls == ["quit"]  # no TLS or login configured locally
    sent = server.sent[0]
    assert (sent["To"], sent["Subject"]) == ("asha@example.com", "Hello")
    assert sent["From"] == "Notes Harbour <no-reply@notesharbour.example>"
    assert [part.get_content_type() for part in sent.iter_parts()] == ["text/plain", "text/html"]


def test_smtp_sender_uses_tls_and_login_when_configured(fake_smtp: type[FakeSmtp]) -> None:
    settings = make_settings(smtp_starttls=True, smtp_username="user", smtp_password="pass")
    SmtpEmailSender(settings).send(MESSAGE)
    assert fake_smtp.instances[0].calls == ["starttls", "login:user:pass", "quit"]


def test_smtp_failures_are_logged_not_raised(fake_smtp: type[FakeSmtp], caplog: pytest.LogCaptureFixture) -> None:
    fake_smtp.fail_with = smtplib.SMTPConnectError(421, b"busy")
    with caplog.at_level(logging.ERROR, logger="app.email"):
        SmtpEmailSender(make_settings()).send(MESSAGE)  # must not raise: it runs after the response
    assert "email failed" in caplog.text
    assert "asha@example.com" not in caplog.text  # masked


def test_cli_exports_the_contract(tmp_path: Path, capsys: pytest.CaptureFixture[str]) -> None:
    out = tmp_path / "openapi.json"
    cli.main(["export-openapi", "--out", str(out)])
    exported = json.loads(out.read_text(encoding="utf-8"))
    assert exported == json.loads((REPO_ROOT / "docs" / "api" / "openapi.json").read_text(encoding="utf-8"))
    assert "Wrote" in capsys.readouterr().out


def test_cli_password_prompt_checks_the_rules(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("NH_ADMIN_PASSWORD", raising=False)
    answers = iter(["short", "short"])
    monkeypatch.setattr(cli.getpass, "getpass", lambda prompt: next(answers))
    with pytest.raises(SystemExit, match="at least 8"):
        cli._read_password("admin@example.com")

    answers = iter(["a-long-passphrase", "a-different-one"])
    with pytest.raises(SystemExit, match="don't match"):
        cli._read_password("admin@example.com")

    monkeypatch.setenv("NH_ADMIN_PASSWORD", "from-the-environment")
    assert cli._read_password("admin@example.com") == "from-the-environment"
