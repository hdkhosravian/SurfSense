"""Native PostgreSQL authentication router: first-run admin bootstrap, register, login, rotating refresh cookies, step-up reauth, and logout."""

from __future__ import annotations

import hashlib
import re
import time
import uuid
from datetime import datetime, timedelta, timezone
from typing import Any

from fastapi import APIRouter, Depends, HTTPException, Request, Response
from fastapi.responses import JSONResponse
from pydantic import Field
from sqlalchemy import text

from auth.dependency import require_user
from auth.passwords import hash_password, validate_password_strength, verify_password
from auth.protocol import AuthenticatedUser
from auth.settings import AuthSettings
from auth.tokens import NativeTokenService, hash_refresh_token, mint_refresh_token
from db.rls import tenant_session
from db.schema import AuthSessionRow, UserRow
from security_guard.client_address import client_address
from security_guard.schemas import ApiModel
from security_guard.validators import sanitize_bounded_text

router = APIRouter(prefix="/auth", tags=["auth"])

REFRESH_COOKIE_NAME = "lenz_refresh_token"
_EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


class BootstrapAdminBody(ApiModel):
    display_name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=320)
    password: str = Field(min_length=8, max_length=128)


class RegisterBody(ApiModel):
    display_name: str = Field(min_length=2, max_length=120)
    email: str = Field(min_length=5, max_length=320)
    password: str = Field(min_length=8, max_length=128)


class LoginBody(ApiModel):
    email: str = Field(min_length=3, max_length=320)
    password: str = Field(min_length=1, max_length=128)


class ReauthBody(ApiModel):
    password: str = Field(min_length=1, max_length=128)


class ChangePasswordBody(ApiModel):
    current_password: str = Field(min_length=1, max_length=128)
    new_password: str = Field(min_length=8, max_length=128)


class UpdateProfileBody(ApiModel):
    display_name: str = Field(min_length=2, max_length=120)


def _normalize_email(raw: str) -> str:
    cleaned = raw.strip().lower()
    if not _EMAIL_RE.match(cleaned):
        raise HTTPException(status_code=400, detail="نشانی ایمیل معتبر نیست.")
    return cleaned


def _auth_settings(request: Request) -> AuthSettings:
    return getattr(request.app.state, "auth_settings", None) or AuthSettings()


def _token_service(request: Request) -> NativeTokenService:
    svc = getattr(request.app.state, "token_verifier", None)
    if isinstance(svc, NativeTokenService):
        return svc
    return NativeTokenService(_auth_settings(request))


def _is_https_request(request: Request, settings: AuthSettings) -> bool:
    if settings.cookie_secure == "true":
        return True
    if settings.cookie_secure == "false":
        return False
    proto = (request.headers.get("x-forwarded-proto") or request.url.scheme or "").lower()
    return proto == "https"


def _set_refresh_cookie(
    response: Response,
    request: Request,
    settings: AuthSettings,
    raw_refresh: str,
) -> None:
    secure = _is_https_request(request, settings)
    max_age = settings.refresh_token_ttl_days * 86400
    response.set_cookie(
        key=REFRESH_COOKIE_NAME,
        value=raw_refresh,
        max_age=max_age,
        httponly=True,
        secure=secure,
        samesite="lax",
        path="/api/v2/auth",
    )


def _clear_refresh_cookie(response: Response, request: Request, settings: AuthSettings) -> None:
    secure = _is_https_request(request, settings)
    response.delete_cookie(
        key=REFRESH_COOKIE_NAME,
        httponly=True,
        secure=secure,
        samesite="lax",
        path="/api/v2/auth",
    )


def _serialize_user(
    *,
    uid: str,
    email: str | None,
    display_name: str | None,
    system_role: str,
    auth_time: int,
) -> dict[str, Any]:
    return {
        "uid": uid,
        "email": email,
        "displayName": display_name,
        "systemRole": system_role,
        "authTime": auth_time,
    }


def _db_pool(request: Request) -> Any:
    pool = getattr(request.app.state, "db_pool", None)
    if pool is None:
        raise HTTPException(status_code=503, detail="پایگاه‌داده پیکربندی نشده است.")
    return pool


@router.get("/bootstrap-status")
async def bootstrap_status(request: Request) -> dict[str, Any]:
    """Report whether first-run admin setup is required and whether self-registration is enabled."""
    settings = _auth_settings(request)
    pool = _db_pool(request)
    async with pool.session_factory() as session:
        async with session.begin():
            count = (await session.execute(text("SELECT count_registered_users()"))).scalar_one()
    return {
        "needsBootstrap": int(count) == 0,
        "userCount": int(count),
        "allowSelfRegistration": settings.allow_self_registration,
        "authMode": "native_postgres",
        "maxAuthAgeSeconds": settings.max_auth_age_seconds,
        "hasSessionCookie": bool(request.cookies.get(REFRESH_COOKIE_NAME, "").strip()),
    }


@router.post("/bootstrap-admin", status_code=201)
async def bootstrap_admin(
    body: BootstrapAdminBody,
    request: Request,
    response: Response,
) -> dict[str, Any]:
    """Atomically claim the first administrator account; locks permanently once any user exists."""
    pw_err = validate_password_strength(body.password)
    if pw_err:
        raise HTTPException(status_code=400, detail=pw_err)
    email = _normalize_email(body.email)
    display_name = sanitize_bounded_text(body.display_name, 120)
    pw_hash = hash_password(body.password)
    uid = f"usr_{uuid.uuid4().hex[:16]}"
    session_id = f"ses_{uuid.uuid4().hex[:16]}"
    family_id = f"fam_{uuid.uuid4().hex[:16]}"
    raw_refresh, refresh_hash = mint_refresh_token()
    settings = _auth_settings(request)
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(days=settings.refresh_token_ttl_days)

    pool = _db_pool(request)
    async with pool.session_factory() as session:
        async with session.begin():
            created = (
                await session.execute(
                    text(
                        "SELECT bootstrap_initial_admin(:uid, :email, :name, :pw_hash, :sid, :fid, :rhash, :ua, :ip, :exp)"
                    ),
                    {
                        "uid": uid,
                        "email": email,
                        "name": display_name,
                        "pw_hash": pw_hash,
                        "sid": session_id,
                        "fid": family_id,
                        "rhash": refresh_hash,
                        "ua": sanitize_bounded_text(request.headers.get("user-agent", ""), 400),
                        "ip": client_address(request.scope, request.headers),
                        "exp": expires_at,
                    },
                )
            ).scalar_one()
            if not created:
                raise HTTPException(
                    status_code=409,
                    detail="حساب مدیر اولیه قبلاً ایجاد شده است. لطفاً وارد شوید.",
                )

    auth_ts = int(now.timestamp())
    access_token, exp_ts = _token_service(request).issue_access_token(
        uid=uid,
        email=email,
        display_name=display_name,
        system_role="admin",
        session_id=session_id,
        auth_time=auth_ts,
    )
    _set_refresh_cookie(response, request, settings, raw_refresh)
    return {
        "accessToken": access_token,
        "expiresAt": exp_ts,
        "expiresIn": max(60, exp_ts - int(time.time())),
        "user": _serialize_user(
            uid=uid,
            email=email,
            display_name=display_name,
            system_role="admin",
            auth_time=auth_ts,
        ),
    }


@router.post("/register", status_code=201)
async def register_user(
    body: RegisterBody,
    request: Request,
    response: Response,
) -> dict[str, Any]:
    """Create a standard member account and open an authenticated session."""
    settings = _auth_settings(request)
    if not settings.allow_self_registration:
        raise HTTPException(status_code=403, detail="ثبت‌نام آزاد در این سامانه غیرفعال است.")
    pw_err = validate_password_strength(body.password)
    if pw_err:
        raise HTTPException(status_code=400, detail=pw_err)

    email = _normalize_email(body.email)
    display_name = sanitize_bounded_text(body.display_name, 120)
    pw_hash = hash_password(body.password)
    uid = f"usr_{uuid.uuid4().hex[:16]}"
    session_id = f"ses_{uuid.uuid4().hex[:16]}"
    family_id = f"fam_{uuid.uuid4().hex[:16]}"
    raw_refresh, refresh_hash = mint_refresh_token()
    now = datetime.now(timezone.utc)
    expires_at = now + timedelta(days=settings.refresh_token_ttl_days)

    pool = _db_pool(request)
    async with pool.session_factory() as session:
        async with session.begin():
            res = (
                await session.execute(
                    text(
                        "SELECT register_native_user(:uid, :email, :name, :pw_hash, :sid, :fid, :rhash, :ua, :ip, :exp)"
                    ),
                    {
                        "uid": uid,
                        "email": email,
                        "name": display_name,
                        "pw_hash": pw_hash,
                        "sid": session_id,
                        "fid": family_id,
                        "rhash": refresh_hash,
                        "ua": sanitize_bounded_text(request.headers.get("user-agent", ""), 400),
                        "ip": client_address(request.scope, request.headers),
                        "exp": expires_at,
                    },
                )
            ).scalar_one()
            if res == "email_taken":
                raise HTTPException(status_code=409, detail="این نشانی ایمیل قبلاً ثبت شده است.")
            assigned_role = "admin" if res == "admin" else "member"

    auth_ts = int(now.timestamp())
    access_token, exp_ts = _token_service(request).issue_access_token(
        uid=uid,
        email=email,
        display_name=display_name,
        system_role=assigned_role,
        session_id=session_id,
        auth_time=auth_ts,
    )
    _set_refresh_cookie(response, request, settings, raw_refresh)
    return {
        "accessToken": access_token,
        "expiresAt": exp_ts,
        "expiresIn": max(60, exp_ts - int(time.time())),
        "user": _serialize_user(
            uid=uid,
            email=email,
            display_name=display_name,
            system_role=assigned_role,
            auth_time=auth_ts,
        ),
    }


# Password checks for one account in ten minutes. The limit by address alone can be passed with many addresses.
_ACCOUNT_ATTEMPTS = 10
_ACCOUNT_WINDOW_SECONDS = 600


async def limit_password_attempts(request: Request, account: str) -> None:
    """Refuse further password checks for this account for a while, whoever sends them."""
    limiter = getattr(request.app.state, "rate_limiter", None)
    if limiter is None:
        return
    key = f"password_attempts:{hashlib.sha256(account.encode()).hexdigest()[:32]}"
    decision = await limiter.check(key, limit=_ACCOUNT_ATTEMPTS, window_seconds=_ACCOUNT_WINDOW_SECONDS)
    if not decision.allowed:
        raise HTTPException(
            status_code=429,
            detail="تلاش برای ورود به این حساب بیش از حد بود. چند دقیقه دیگر دوباره تلاش کنید.",
            headers={"Retry-After": str(decision.retry_after_sec)},
        )


@router.post("/login")
async def login_user(
    body: LoginBody,
    request: Request,
    response: Response,
) -> dict[str, Any]:
    """Authenticate an email + password credential against PostgreSQL and open a rotating session."""
    email = _normalize_email(body.email)
    await limit_password_attempts(request, email)
    settings = _auth_settings(request)
    pool = _db_pool(request)

    async with pool.session_factory() as session:
        async with session.begin():
            row = (
                await session.execute(
                    text("SELECT uid, email, display_name, password_hash, system_role, is_active FROM lookup_user_for_login(:email)"),
                    {"email": email},
                )
            ).mappings().first()

            if row is None or not bool(row["is_active"]) or not verify_password(body.password, row["password_hash"]):
                raise HTTPException(status_code=401, detail="ایمیل یا رمز عبور نادرست است.")

            uid = str(row["uid"])
            display_name = str(row["display_name"] or "")
            system_role = str(row["system_role"] or "member")
            session_id = f"ses_{uuid.uuid4().hex[:16]}"
            family_id = f"fam_{uuid.uuid4().hex[:16]}"
            raw_refresh, refresh_hash = mint_refresh_token()
            now = datetime.now(timezone.utc)
            expires_at = now + timedelta(days=settings.refresh_token_ttl_days)

            await session.execute(
                text("SELECT create_auth_session(:sid, :uid, :fid, :rhash, :ua, :ip, :exp)"),
                {
                    "sid": session_id,
                    "uid": uid,
                    "fid": family_id,
                    "rhash": refresh_hash,
                    "ua": sanitize_bounded_text(request.headers.get("user-agent", ""), 400),
                    "ip": client_address(request.scope, request.headers),
                    "exp": expires_at,
                },
            )

    auth_ts = int(now.timestamp())
    access_token, exp_ts = _token_service(request).issue_access_token(
        uid=uid,
        email=email,
        display_name=display_name,
        system_role=system_role,
        session_id=session_id,
        auth_time=auth_ts,
    )
    _set_refresh_cookie(response, request, settings, raw_refresh)
    return {
        "accessToken": access_token,
        "expiresAt": exp_ts,
        "expiresIn": max(60, exp_ts - int(time.time())),
        "user": _serialize_user(
            uid=uid,
            email=email,
            display_name=display_name,
            system_role=system_role,
            auth_time=auth_ts,
        ),
    }


@router.post("/refresh")
async def refresh_session(
    request: Request,
    response: Response,
) -> Any:
    """Rotate the HttpOnly refresh cookie and mint a fresh short-lived access token."""
    raw_cookie = request.cookies.get(REFRESH_COOKIE_NAME, "").strip()
    if not raw_cookie:
        raise HTTPException(status_code=401, detail="نشست فعالی یافت نشد.")

    settings = _auth_settings(request)
    old_hash = hash_refresh_token(raw_cookie)
    new_sid = f"ses_{uuid.uuid4().hex[:16]}"
    new_raw_refresh, new_hash = mint_refresh_token()
    now = datetime.now(timezone.utc)
    new_expires_at = now + timedelta(days=settings.refresh_token_ttl_days)
    pool = _db_pool(request)

    async with pool.session_factory() as session:
        async with session.begin():
            row = (
                await session.execute(
                    text(
                        "SELECT uid, email, display_name, system_role, auth_time FROM rotate_auth_session(:old_hash, :new_sid, :new_hash, :ua, :ip, :new_exp)"
                    ),
                    {
                        "old_hash": old_hash,
                        "new_sid": new_sid,
                        "new_hash": new_hash,
                        "ua": sanitize_bounded_text(request.headers.get("user-agent", ""), 400),
                        "ip": client_address(request.scope, request.headers),
                        "new_exp": new_expires_at,
                    },
                )
            ).mappings().first()

    if row is None:
        # Answer after the commit: raising inside the transaction would undo the revocation of a stolen token's
        # family, and FastAPI drops the cookie header of an injected response when an exception is raised.
        denied = JSONResponse(
            status_code=401, content={"detail": "نشست منقضی یا ابطال شده است. لطفاً دوباره وارد شوید."}
        )
        _clear_refresh_cookie(denied, request, settings)
        return denied

    uid = str(row["uid"])
    email = str(row["email"] or "")
    display_name = str(row["display_name"] or "")
    system_role = str(row["system_role"] or "member")
    auth_dt: datetime = row["auth_time"]
    auth_ts = int((auth_dt.replace(tzinfo=timezone.utc) if auth_dt.tzinfo is None else auth_dt).timestamp())

    access_token, exp_ts = _token_service(request).issue_access_token(
        uid=uid,
        email=email,
        display_name=display_name,
        system_role=system_role,
        session_id=new_sid,
        auth_time=auth_ts,
    )
    _set_refresh_cookie(response, request, settings, new_raw_refresh)
    return {
        "accessToken": access_token,
        "expiresAt": exp_ts,
        "expiresIn": max(60, exp_ts - int(time.time())),
        "user": _serialize_user(
            uid=uid,
            email=email,
            display_name=display_name,
            system_role=system_role,
            auth_time=auth_ts,
        ),
    }


@router.post("/logout")
async def logout(
    request: Request,
    response: Response,
) -> dict[str, Any]:
    """Revoke the current refresh session cookie if present."""
    settings = _auth_settings(request)
    raw_cookie = request.cookies.get(REFRESH_COOKIE_NAME, "").strip()
    if raw_cookie:
        pool = getattr(request.app.state, "db_pool", None)
        if pool is not None:
            async with pool.session_factory() as session:
                async with session.begin():
                    await session.execute(
                        text("SELECT revoke_refresh_session(:rhash)"),
                        {"rhash": hash_refresh_token(raw_cookie)},
                    )
    _clear_refresh_cookie(response, request, settings)
    return {"loggedOut": True}


@router.post("/logout-all")
async def logout_all_sessions(
    request: Request,
    response: Response,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Revoke every active session for the caller and advance tokens_valid_after."""
    settings = _auth_settings(request)
    pool = _db_pool(request)
    now = datetime.now(timezone.utc)
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(UserRow, user.uid)
        if row is not None:
            row.tokens_valid_after = now
        await session.execute(
            text("UPDATE auth_sessions SET revoked_at = :now WHERE user_id = :uid AND revoked_at IS NULL"),
            {"now": now, "uid": user.uid},
        )
    _clear_refresh_cookie(response, request, settings)
    return {"loggedOutAll": True}


@router.get("/me")
async def get_me(
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    return {
        "user": _serialize_user(
            uid=user.uid,
            email=user.email,
            display_name=user.display_name,
            system_role=user.system_role,
            auth_time=user.auth_time,
        )
    }


@router.patch("/me")
async def update_me(
    body: UpdateProfileBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    pool = _db_pool(request)
    clean_name = sanitize_bounded_text(body.display_name, 120)
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(UserRow, user.uid)
        if row is None:
            raise HTTPException(status_code=404, detail="کاربر یافت نشد.")
        row.display_name = clean_name
    return {
        "user": _serialize_user(
            uid=user.uid,
            email=user.email,
            display_name=clean_name,
            system_role=user.system_role,
            auth_time=user.auth_time,
        )
    }


@router.post("/reauth")
async def step_up_reauth(
    body: ReauthBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Verify current password and issue a fresh access token with updated auth_time for 10-min Step-Up.

    A wrong password is 403: 401 tells the client that the access token expired and makes it retry.
    """
    await limit_password_attempts(request, user.uid)
    pool = _db_pool(request)
    now = datetime.now(timezone.utc)
    auth_ts = int(now.timestamp())
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(UserRow, user.uid)
        if row is None or not verify_password(body.password, row.password_hash):
            raise HTTPException(status_code=403, detail="رمز عبور فعلی نادرست است.")
        row.last_auth_at = now
        if user.session_id:
            sess = await session.get(AuthSessionRow, user.session_id)
            if sess is not None and sess.revoked_at is None:
                sess.auth_time = now

    access_token, exp_ts = _token_service(request).issue_access_token(
        uid=user.uid,
        email=user.email,
        display_name=user.display_name,
        system_role=user.system_role,
        session_id=user.session_id or f"ses_{uuid.uuid4().hex[:12]}",
        auth_time=auth_ts,
    )
    return {
        "accessToken": access_token,
        "expiresAt": exp_ts,
        "expiresIn": max(60, exp_ts - int(time.time())),
        "authTime": auth_ts,
        "stepUpVerified": True,
        "user": _serialize_user(
            uid=user.uid,
            email=user.email,
            display_name=user.display_name,
            system_role=user.system_role,
            auth_time=auth_ts,
        ),
    }


@router.post("/change-password")
async def change_password(
    body: ChangePasswordBody,
    request: Request,
    user: AuthenticatedUser = Depends(require_user),
) -> dict[str, Any]:
    """Change the caller's password and revoke all other sessions."""
    pw_err = validate_password_strength(body.new_password)
    if pw_err:
        raise HTTPException(status_code=400, detail=pw_err)

    await limit_password_attempts(request, user.uid)
    pool = _db_pool(request)
    now = datetime.now(timezone.utc)
    auth_ts = int(now.timestamp())
    async with tenant_session(pool.session_factory, user.uid) as session:
        row = await session.get(UserRow, user.uid)
        if row is None or not verify_password(body.current_password, row.password_hash):
            raise HTTPException(status_code=403, detail="رمز عبور فعلی نادرست است.")
        row.password_hash = hash_password(body.new_password)
        row.last_auth_at = now
        # Revoke all OTHER sessions so stolen sessions immediately expire.
        await session.execute(
            text(
                "UPDATE auth_sessions SET revoked_at = :now "
                "WHERE user_id = :uid AND revoked_at IS NULL AND (CAST(:sid AS varchar) IS NULL OR id <> :sid)"
            ),
            {"now": now, "uid": user.uid, "sid": user.session_id},
        )
        if user.session_id:
            sess = await session.get(AuthSessionRow, user.session_id)
            if sess is not None:
                sess.auth_time = now

    access_token, exp_ts = _token_service(request).issue_access_token(
        uid=user.uid,
        email=user.email,
        display_name=user.display_name,
        system_role=user.system_role,
        session_id=user.session_id or f"ses_{uuid.uuid4().hex[:12]}",
        auth_time=auth_ts,
    )
    return {
        "changed": True,
        "passwordChanged": True,
        "accessToken": access_token,
        "expiresAt": exp_ts,
        "expiresIn": max(60, exp_ts - int(time.time())),
        "authTime": auth_ts,
        "user": _serialize_user(
            uid=user.uid,
            email=user.email,
            display_name=user.display_name,
            system_role=user.system_role,
            auth_time=auth_ts,
        ),
    }
