"""
The auth service: every sign-in rule (API LLD §5, ADR-0014) lives here, with no HTTP details.

Each public method is one complete change: it validates, writes, records an audit event, commits, and only
then queues any email - so an email never goes out for something that wasn't saved.
"""

import uuid
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy.orm import Session

from app.core.clock import Clock
from app.core.config import (
    REFRESH_REUSE_GRACE,
    RESET_PASSWORD_LINK_TTL,
    SESSION_TTL_DEFAULT,
    SESSION_TTL_REMEMBERED,
    USER_AGENT_MAX_LENGTH,
    VERIFY_EMAIL_LINK_TTL,
    Settings,
)
from app.core.errors import InvalidCredentials, LinkInvalid, NotAuthenticated, SessionExpired, ValidationFailed
from app.core.security import passwords, tokens
from app.modules.audit.models import AuditAction
from app.modules.audit.service import AuditService
from app.modules.auth.models import AuthSession, OneTimeToken, TokenPurpose
from app.modules.auth.repository import OneTimeTokenRepository, SessionRepository
from app.modules.notifications.service import NotificationService
from app.modules.users.models import User
from app.modules.users.service import UserService


@dataclass(frozen=True)
class IssuedTokens:
    """What the router needs to set the cookies after sign-in or refresh."""

    access_token: str
    refresh_token: str
    remember: bool
    expires_at: datetime  # when the whole sign-in ends


@dataclass(frozen=True)
class SignedIn:
    user: User
    tokens: IssuedTokens


@dataclass(frozen=True)
class RequestInfo:
    """Facts about the HTTP request that the rules and the audit log need."""

    ip: str | None = None
    user_agent: str | None = None


class AuthService:
    def __init__(
        self,
        *,
        db: Session,
        settings: Settings,
        clock: Clock,
        users: UserService,
        audit: AuditService,
        notifications: NotificationService,
    ) -> None:
        self._db = db
        self._settings = settings
        self._clock = clock
        self._users = users
        self._audit = audit
        self._notify = notifications
        self._sessions = SessionRepository(db)
        self._links = OneTimeTokenRepository(db)

    # ---------- Create account and verify email ----------
    def register(self, *, full_name: str, email: str, password: str, request: RequestInfo) -> None:
        """Same outcome for new and existing emails (no account guessing); the email differs."""
        existing = self._users.get_by_email(email)
        if existing is not None:
            self._notify.send_account_exists(to=existing.email, name=existing.full_name)
            return

        user = self._users.create(full_name=full_name, email=email, password_hash=passwords.hash_password(password))
        link = self._new_link(user, TokenPurpose.VERIFY_EMAIL)
        self._audit.record(AuditAction.USER_REGISTERED, actor_id=user.id, target_id=user.id, ip=request.ip)
        self._db.commit()
        self._notify.send_verification(to=user.email, name=user.full_name, token=link)

    def verify_email(self, *, token: str, request: RequestInfo) -> None:
        link = self._use_link(token, TokenPurpose.VERIFY_EMAIL)
        user = self._users.get(link.user_id)
        if user is None:
            raise LinkInvalid()
        if not user.email_verified:
            self._users.mark_email_verified(user)
            self._audit.record(AuditAction.USER_EMAIL_VERIFIED, actor_id=user.id, target_id=user.id, ip=request.ip)
        self._db.commit()

    def resend_verification(self, *, email: str) -> None:
        user = self._users.get_by_email(email)
        if user is None or not user.is_active or user.email_verified:
            return  # same answer either way
        link = self._new_link(user, TokenPurpose.VERIFY_EMAIL)
        self._db.commit()
        self._notify.send_verification(to=user.email, name=user.full_name, token=link)

    # ---------- Sign in, refresh, sign out ----------
    def login(self, *, email: str, password: str, remember: bool, request: RequestInfo) -> SignedIn:
        user = self._users.get_by_email(email)
        # Check a password even when the user doesn't exist, so the response time doesn't reveal it.
        password_ok = passwords.verify_password(user.password_hash if user else passwords.dummy_hash(), password)
        if user is None or not password_ok or not user.is_active:
            self._audit.record(
                AuditAction.LOGIN_FAILED,
                target_id=user.id if user else None,
                ip=request.ip,
                details={"reason": "unknown_email" if user is None else "wrong_password_or_inactive"},
            )
            self._db.commit()
            raise InvalidCredentials()

        if passwords.needs_rehash(user.password_hash):
            self._users.set_password_hash(user, passwords.hash_password(password))
        now = self._clock.now()
        ttl = SESSION_TTL_REMEMBERED if remember else SESSION_TTL_DEFAULT
        issued, _ = self._start_session(
            user, family_id=uuid.uuid4(), remember=remember, expires_at=now + ttl, user_agent=request.user_agent
        )
        self._users.record_login(user)
        self._audit.record(
            AuditAction.LOGIN_SUCCEEDED,
            actor_id=user.id,
            target_id=user.id,
            ip=request.ip,
            details={"remember": remember},
        )
        self._db.commit()
        return SignedIn(user=user, tokens=issued)

    def refresh(self, *, refresh_token: str | None, request: RequestInfo) -> IssuedTokens:
        now = self._clock.now()
        session = self._sessions.get_by_token_hash(tokens.hash_token(refresh_token)) if refresh_token else None
        if session is None:
            raise SessionExpired()

        if session.replaced_by_id is not None:
            # This token was already swapped for a newer one. Within a few seconds that's two tabs refreshing
            # at once (harmless); later, someone is using a copied token: end the whole sign-in.
            if session.replaced_at is not None and now - session.replaced_at <= REFRESH_REUSE_GRACE:
                raise SessionExpired()
            self._sessions.revoke_family(session.family_id, now)
            self._audit.record(
                AuditAction.REFRESH_REUSE_DETECTED,
                target_id=session.user_id,
                ip=request.ip,
                details={"family_id": str(session.family_id)},
            )
            self._db.commit()
            raise SessionExpired()

        user = self._users.get(session.user_id)
        if not session.is_usable(now) or user is None or not user.is_active:
            raise SessionExpired()

        issued, new_session = self._start_session(
            user,
            family_id=session.family_id,
            remember=session.remember,
            expires_at=session.expires_at,  # refreshing never extends the sign-in
            user_agent=session.user_agent,
        )
        session.replaced_by_id = new_session.id
        session.replaced_at = now
        self._db.commit()
        return issued

    def logout(self, *, refresh_token: str | None, access_token: str | None, request: RequestInfo) -> None:
        """Ends the whole sign-in (every token in its family). Works even if already signed out."""
        now = self._clock.now()
        session = self._session_from_cookies(refresh_token, access_token)
        if session is None:
            return
        self._sessions.revoke_family(session.family_id, now)
        self._audit.record(AuditAction.LOGOUT, actor_id=session.user_id, target_id=session.user_id, ip=request.ip)
        self._db.commit()

    def authenticate(self, access_token: str | None) -> User:
        """The user behind an access token, if the token is valid AND its session is still active."""
        if not access_token:
            raise NotAuthenticated()
        now = self._clock.now()
        try:
            claims = tokens.decode_access_token(access_token, secret=self._secret, now=now)
        except tokens.InvalidToken as error:
            raise NotAuthenticated() from error
        session = self._sessions.get(claims.session_id)
        if session is None or session.user_id != claims.user_id or not session.is_usable(now):
            raise NotAuthenticated()
        user = self._users.get(claims.user_id)
        if user is None or not user.is_active:
            raise NotAuthenticated()
        return user

    # ---------- Forgot and reset password ----------
    def forgot_password(self, *, email: str, request: RequestInfo) -> None:
        user = self._users.get_by_email(email)
        if user is None or not user.is_active:
            return  # same answer either way
        link = self._new_link(user, TokenPurpose.RESET_PASSWORD)
        self._audit.record(AuditAction.PASSWORD_RESET_REQUESTED, target_id=user.id, ip=request.ip)
        self._db.commit()
        self._notify.send_password_reset(to=user.email, name=user.full_name, token=link)

    def reset_password(self, *, token: str, new_password: str, request: RequestInfo) -> None:
        link = self._find_usable_link(token, TokenPurpose.RESET_PASSWORD)
        user = self._users.get(link.user_id)
        if user is None or not user.is_active:
            raise LinkInvalid()
        problem = passwords.password_problem(new_password, user.email)
        if problem:
            # The link stays valid, so the user can simply try a better password.
            raise ValidationFailed(fields={"password": problem})

        now = self._clock.now()
        link.used_at = now
        self._users.set_password_hash(user, passwords.hash_password(new_password))
        self._users.mark_email_verified(user)  # they proved they can read this inbox
        self._sessions.revoke_all_for_user(user.id, now)  # sign out everywhere
        self._audit.record(AuditAction.PASSWORD_RESET_COMPLETED, actor_id=user.id, target_id=user.id, ip=request.ip)
        self._db.commit()
        self._notify.send_password_changed(to=user.email, name=user.full_name)

    # ---------- helpers ----------
    @property
    def _secret(self) -> str:
        return self._settings.jwt_secret.get_secret_value()

    def _start_session(
        self, user: User, *, family_id: uuid.UUID, remember: bool, expires_at: datetime, user_agent: str | None
    ) -> tuple[IssuedTokens, AuthSession]:
        """Create one session row (one refresh token) and the matching access token."""
        now = self._clock.now()
        refresh_token = tokens.new_random_token()
        session = AuthSession(
            user_id=user.id,
            family_id=family_id,
            token_hash=tokens.hash_token(refresh_token),
            remember=remember,
            expires_at=expires_at,
            user_agent=user_agent[:USER_AGENT_MAX_LENGTH] if user_agent else None,
            created_at=now,
        )
        self._sessions.add(session)
        access_token = tokens.create_access_token(
            user_id=user.id, session_id=session.id, role=user.role, now=now, secret=self._secret
        )
        issued = IssuedTokens(
            access_token=access_token, refresh_token=refresh_token, remember=remember, expires_at=expires_at
        )
        return issued, session

    def _session_from_cookies(self, refresh_token: str | None, access_token: str | None) -> AuthSession | None:
        if refresh_token:
            session = self._sessions.get_by_token_hash(tokens.hash_token(refresh_token))
            if session is not None:
                return session
        if access_token:
            try:
                claims = tokens.decode_access_token(access_token, secret=self._secret, now=self._clock.now())
            except tokens.InvalidToken:
                return None
            return self._sessions.get(claims.session_id)
        return None

    def _new_link(self, user: User, purpose: TokenPurpose) -> str:
        """Create an emailed link token (older unused ones of the same kind stop working)."""
        now = self._clock.now()
        self._links.use_up_unused(user.id, purpose, now)
        ttl = VERIFY_EMAIL_LINK_TTL if purpose is TokenPurpose.VERIFY_EMAIL else RESET_PASSWORD_LINK_TTL
        token = tokens.new_random_token()
        self._links.add(
            OneTimeToken(
                user_id=user.id,
                purpose=purpose.value,
                token_hash=tokens.hash_token(token),
                expires_at=now + ttl,
                created_at=now,
            )
        )
        return token

    def _find_usable_link(self, token: str, purpose: TokenPurpose) -> OneTimeToken:
        link = self._links.get_by_hash(tokens.hash_token(token), purpose)
        if link is None or not link.is_usable(self._clock.now()):
            raise LinkInvalid()
        return link

    def _use_link(self, token: str, purpose: TokenPurpose) -> OneTimeToken:
        link = self._find_usable_link(token, purpose)
        link.used_at = self._clock.now()
        return link
