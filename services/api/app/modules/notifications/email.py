"""
Sending email, behind a small interface (ADR-0014).

* `SmtpEmailSender` - real sending over SMTP. Locally that's Mailpit (http://localhost:8025), which catches
  every message so nothing leaves the PC. At launch the chosen provider (Resend or SES) also speaks SMTP.
* `MemoryEmailSender` - keeps messages in a list; tests read it instead of a real inbox.
"""

import logging
import smtplib
from dataclasses import dataclass
from email.message import EmailMessage as MimeMessage
from typing import Protocol

from app.core.config import Settings
from app.core.logging import mask_email

_log = logging.getLogger("app.email")
_SMTP_TIMEOUT_SECONDS = 10


@dataclass(frozen=True)
class EmailMessage:
    to: str
    subject: str
    text: str
    html: str


class EmailSender(Protocol):
    def send(self, message: EmailMessage) -> None: ...


class SmtpEmailSender:
    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def send(self, message: EmailMessage) -> None:
        mime = MimeMessage()
        mime["From"] = self._settings.email_from
        mime["To"] = message.to
        mime["Subject"] = message.subject
        mime.set_content(message.text)
        mime.add_alternative(message.html, subtype="html")
        try:
            with smtplib.SMTP(
                self._settings.smtp_host, self._settings.smtp_port, timeout=_SMTP_TIMEOUT_SECONDS
            ) as smtp:
                if self._settings.smtp_starttls:
                    smtp.starttls()
                if self._settings.smtp_username:
                    smtp.login(self._settings.smtp_username, self._settings.smtp_password.get_secret_value())
                smtp.send_message(mime)
            _log.info("email sent", extra={"fields": {"to": mask_email(message.to), "subject": message.subject}})
        except (OSError, smtplib.SMTPException):
            # Emails go out after the response (background task), so there's no user to show this to.
            # Logged for follow-up; a retrying job queue comes in Step 7.
            _log.exception("email failed", extra={"fields": {"to": mask_email(message.to)}})


class MemoryEmailSender:
    def __init__(self) -> None:
        self.outbox: list[EmailMessage] = []

    def send(self, message: EmailMessage) -> None:
        self.outbox.append(message)
