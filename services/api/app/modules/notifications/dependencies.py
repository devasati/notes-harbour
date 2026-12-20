"""FastAPI dependencies for sending email (tests replace `get_email_sender` with a MemoryEmailSender)."""

from fastapi import BackgroundTasks, Depends

from app.core.config import Settings, get_settings
from app.modules.notifications.email import EmailSender, SmtpEmailSender
from app.modules.notifications.service import NotificationService


def get_email_sender(settings: Settings = Depends(get_settings)) -> EmailSender:
    return SmtpEmailSender(settings)


def get_notifications(
    background: BackgroundTasks,
    settings: Settings = Depends(get_settings),
    sender: EmailSender = Depends(get_email_sender),
) -> NotificationService:
    # Emails are sent after the response has gone out, so a slow mail server never slows the page.
    return NotificationService(settings, enqueue=lambda message: background.add_task(sender.send, message))
