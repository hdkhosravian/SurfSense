"""FastAPI dependencies for native offline auth, session revocation checks, admin role, and 10-min step-up freshness."""

from __future__ import annotations

import time
from datetime import datetime, timezone
from functools import lru_cache

from fastapi import Depends, HTTPException, Request

from auth.protocol import AuthenticatedUser, AuthError, TokenVerifier
from auth.settings import AuthSettings
from auth.tokens import NativeTokenService
from db.rls import tenant_session
from db.schema import AuthSessionRow, UserRow


@lru_cache(maxsize=1)
def _default_settings() -> AuthSettings:
    return AuthSettings()


@lru_cache(maxsize=1)
def _default_verifier() -> TokenVerifier:
    return NativeTokenService(_default_settings())


def _extract_bearer(request: Request) -> str | None:
    raw = request.headers.get("authorization", "").strip()
    if not raw.lower().startswith("bearer "):
        return None
    token = raw[7:].strip()
    return token or None


def _to_utc_timestamp(dt: datetime) -> int:
    if dt.tzinfo is None:
        return int(dt.replace(tzinfo=timezone.utc).timestamp())
    return int(dt.astimezone(timezone.utc).timestamp())


async def _enforce_revocation_and_session(request: Request, user: AuthenticatedUser) -> AuthenticatedUser:
    """Verify the user is active, tokens_valid_after was not breached, and session_id is not revoked."""
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        return user
    try:
        async with tenant_session(pool.session_factory, user.uid) as session:
            row = await session.get(UserRow, user.uid)
            if row is None or not row.is_active:
                raise HTTPException(status_code=401, detail="حساب کاربری یافت نشد یا غیرفعال است.")

            if row.tokens_valid_after is not None and user.auth_time > 0:
                valid_after_sec = _to_utc_timestamp(row.tokens_valid_after)
                if user.auth_time < valid_after_sec:
                    raise HTTPException(
                        status_code=401,
                        detail="نشست شما لغو شده است. لطفاً دوباره وارد شوید.",
                    )

            effective_auth_time = user.auth_time
            if user.session_id:
                sess = await session.get(AuthSessionRow, user.session_id)
                now = datetime.now(timezone.utc)
                if sess is None or sess.revoked_at is not None or sess.expires_at <= now:
                    raise HTTPException(
                        status_code=401,
                        detail="نشست منقضی یا لغو شده است. لطفاً دوباره وارد شوید.",
                    )
                sess_auth_ts = _to_utc_timestamp(sess.auth_time)
                effective_auth_time = max(effective_auth_time, sess_auth_ts)

            return AuthenticatedUser(
                uid=row.uid,
                email=row.email,
                email_verified=row.email_verified,
                auth_time=effective_auth_time,
                display_name=row.display_name,
                photo_url=row.photo_url,
                session_id=user.session_id,
                system_role=row.system_role,
            )
    except HTTPException:
        raise
    except Exception as exc:
        settings: AuthSettings = getattr(request.app.state, "auth_settings", None) or _default_settings()
        if settings.require_api_auth:
            raise HTTPException(
                status_code=503,
                detail="امکان بررسی اعتبار نشست در پایگاه‌داده وجود ندارد.",
            ) from exc
        return user


async def require_user(request: Request) -> AuthenticatedUser:
    """Verify the caller's native bearer token, enforce revocation, and return AuthenticatedUser."""
    settings: AuthSettings = getattr(request.app.state, "auth_settings", None) or _default_settings()
    verifier: TokenVerifier = getattr(request.app.state, "token_verifier", None) or _default_verifier()

    token = _extract_bearer(request)
    if not token:
        if not settings.require_api_auth:
            return AuthenticatedUser(
                uid=settings.dev_fallback_uid,
                email="dev@lenz.local",
                email_verified=True,
                auth_time=int(time.time()),
                display_name="کاربر توسعه محلی",
                system_role="admin",
            )
        raise HTTPException(status_code=401, detail="احراز هویت الزامی است.")

    try:
        user = await verifier.verify(token)
    except AuthError as exc:
        raise HTTPException(status_code=exc.status_code, detail=str(exc)) from exc

    return await _enforce_revocation_and_session(request, user)


async def require_fresh_user(
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> AuthenticatedUser:
    """Enforce recent re-authentication (default <= 10 min) for Vault keyring & security mutations."""
    settings: AuthSettings = getattr(request.app.state, "auth_settings", None) or _default_settings()
    if not settings.require_api_auth:
        return user

    age = int(time.time()) - user.auth_time
    if age < 0 or age > settings.max_auth_age_seconds:
        raise HTTPException(
            status_code=401,
            detail="STEP_UP_REQUIRED: برای تغییر کلید خزانه یا تنظیمات حساس، تأیید مجدد رمز عبور لازم است.",
        )
    return user


async def require_system_admin(
    user: AuthenticatedUser = Depends(require_user),
) -> AuthenticatedUser:
    """Require system-level administrator role."""
    if user.system_role != "admin":
        raise HTTPException(status_code=403, detail="این عملیات نیازمند سطح دسترسی مدیر سامانه است.")
    return user
