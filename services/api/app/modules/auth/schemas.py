"""
Request bodies for the /auth endpoints, with friendly validation messages (from `app.core.messages`).

`extra="forbid"`: unknown fields are rejected, so typos and unexpected input fail loudly.
"""

from pydantic import BaseModel, ConfigDict, EmailStr, Field, ValidationInfo, field_validator

from app.core import messages
from app.core.config import EMAIL_MAX_LENGTH, FULL_NAME_MAX_LENGTH
from app.core.security.passwords import password_problem

# Generous upper bounds for fields that are only compared, never stored (stops huge bodies early).
_LOGIN_PASSWORD_MAX = 1024
_TOKEN_MAX = 200


class _Request(BaseModel):
    model_config = ConfigDict(extra="forbid")


def _check_email(value: str) -> str:
    if len(value) > EMAIL_MAX_LENGTH:
        raise ValueError(messages.EMAIL_INVALID)
    return value


class RegisterRequest(_Request):
    full_name: str
    email: EmailStr
    password: str
    accept_terms: bool

    @field_validator("full_name")
    @classmethod
    def _name(cls, value: str) -> str:
        name = " ".join(value.split())  # trims and collapses spaces, tabs and line breaks
        if not name:
            raise ValueError(messages.NAME_REQUIRED)
        if len(name) > FULL_NAME_MAX_LENGTH:
            raise ValueError(messages.NAME_TOO_LONG)
        return name

    @field_validator("email")
    @classmethod
    def _email(cls, value: str) -> str:
        return _check_email(value)

    @field_validator("accept_terms")
    @classmethod
    def _terms(cls, value: bool) -> bool:
        if not value:
            raise ValueError(messages.TERMS_REQUIRED)
        return value

    @field_validator("password")
    @classmethod
    def _password(cls, value: str, info: ValidationInfo) -> str:
        # `email` is declared before `password`, so it's already checked and available here.
        problem = password_problem(value, str(info.data.get("email", "")))
        if problem:
            raise ValueError(problem)
        return value


class LoginRequest(_Request):
    # Not format-checked: a wrong email should give "email or password is incorrect", not a form error.
    email: str = Field(max_length=EMAIL_MAX_LENGTH)
    password: str = Field(max_length=_LOGIN_PASSWORD_MAX)
    remember_me: bool = False


class EmailRequest(_Request):
    """Resend verification / forgot password."""

    email: EmailStr

    @field_validator("email")
    @classmethod
    def _email(cls, value: str) -> str:
        return _check_email(value)


class TokenRequest(_Request):
    token: str = Field(min_length=1, max_length=_TOKEN_MAX)


class ResetPasswordRequest(TokenRequest):
    password: str = Field(max_length=_LOGIN_PASSWORD_MAX)  # rules checked in the service (needs the email)


class CsrfOut(BaseModel):
    csrf_token: str
