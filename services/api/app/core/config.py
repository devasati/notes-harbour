"""
Settings and fixed limits for the API.

* `Settings` is read once from environment variables (or `services/api/.env` locally). The app refuses to
  start if something essential is missing or unsafe, e.g. a short JWT secret ("fail fast").
* The constants below are product and security decisions from ADR-0014. They live in code, not in the
  environment, because changing them is a design decision that should be reviewed.
"""

from dataclasses import dataclass
from datetime import timedelta
from functools import lru_cache
from typing import Literal

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

Environment = Literal["local", "test", "staging", "production"]

# ---------- Token and link lifetimes (ADR-0014) ----------
ACCESS_TOKEN_TTL = timedelta(minutes=15)
SESSION_TTL_REMEMBERED = timedelta(days=30)  # "Remember me" ticked
SESSION_TTL_DEFAULT = timedelta(hours=12)  # not ticked: browser-session cookies, ended by the server after 12 h
VERIFY_EMAIL_LINK_TTL = timedelta(hours=24)
RESET_PASSWORD_LINK_TTL = timedelta(hours=1)
# Two browser tabs can refresh at the same moment with the same cookie. A reuse this soon after rotation
# is treated as that harmless race (the request just fails), not as theft (which ends the whole sign-in).
REFRESH_REUSE_GRACE = timedelta(seconds=20)

# ---------- Input limits ----------
PASSWORD_MIN_LENGTH = 8
PASSWORD_MAX_LENGTH = 128
FULL_NAME_MAX_LENGTH = 100
EMAIL_MAX_LENGTH = 254  # the longest address allowed by the email standards
USER_AGENT_MAX_LENGTH = 255
ADMIN_PAGE_SIZE_MAX = 100


# ---------- Rate limits (ADR-0014) ----------
@dataclass(frozen=True)
class Limit:
    """At most `count` attempts per `window`."""

    count: int
    window: timedelta


LOGIN_LIMIT_PER_IP_AND_EMAIL = Limit(5, timedelta(minutes=1))
LOGIN_LIMIT_PER_IP = Limit(20, timedelta(minutes=1))
EMAIL_ACTION_LIMIT_PER_IP = Limit(5, timedelta(hours=1))  # register, resend verification, forgot password

JWT_ISSUER = "notes-harbour-api"
JWT_AUDIENCE = "notes-harbour"
JWT_SECRET_MIN_LENGTH = 32


class Settings(BaseSettings):
    """Everything that differs between the PC, the tests, staging and production."""

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    app_env: Environment = "local"
    database_url: str = Field(min_length=1)
    jwt_secret: SecretStr
    # The website's address: the only origin allowed by CORS, and the base of links in emails.
    website_origin: str = "http://localhost:5180"

    smtp_host: str = "localhost"
    smtp_port: int = 1025
    smtp_username: str = ""
    smtp_password: SecretStr = SecretStr("")
    smtp_starttls: bool = False
    email_from: str = "Notes Harbour <no-reply@notesharbour.example>"

    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR"] = "INFO"

    @field_validator("jwt_secret")
    @classmethod
    def _secret_long_enough(cls, value: SecretStr) -> SecretStr:
        if len(value.get_secret_value()) < JWT_SECRET_MIN_LENGTH:
            raise ValueError(f"JWT_SECRET must be at least {JWT_SECRET_MIN_LENGTH} characters")
        return value

    @field_validator("website_origin")
    @classmethod
    def _origin_without_trailing_slash(cls, value: str) -> str:
        # CORS compares origins exactly, and links are built as f"{origin}/path".
        return value.rstrip("/")

    @property
    def cookie_secure(self) -> bool:
        """Cookies need HTTPS everywhere except plain-http local development and tests."""
        return self.app_env not in ("local", "test")

    @property
    def docs_enabled(self) -> bool:
        """The interactive API docs (/docs) are hidden in production."""
        return self.app_env != "production"


@lru_cache
def get_settings() -> Settings:
    """The settings for this process, read once. Tests pass their own `Settings` to `create_app`."""
    return Settings()  # values come from the environment
