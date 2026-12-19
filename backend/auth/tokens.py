"""Self-contained HMAC-SHA256 access tokens and rotating SHA-256 refresh tokens (zero external network calls)."""

from __future__ import annotations

import base64
import hashlib
import hmac
import json
import secrets
import time
from typing import Any

from auth.protocol import AuthenticatedUser, AuthError
from auth.settings import AuthSettings

_HEADER_B64 = base64.urlsafe_b64encode(
    json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode("utf-8")
).rstrip(b"=").decode("ascii")


def _b64url_encode(raw: bytes) -> str:
    return base64.urlsafe_b64encode(raw).rstrip(b"=").decode("ascii")


def _b64url_decode(encoded: str) -> bytes:
    pad = "=" * (-len(encoded) % 4)
    return base64.urlsafe_b64decode((encoded + pad).encode("ascii"))


def mint_refresh_token() -> tuple[str, str]:
    """Return (raw_refresh_token, sha256_hex_hash)."""
    raw = f"lzr_{secrets.token_urlsafe(36)}"
    return raw, hash_refresh_token(raw)


def hash_refresh_token(raw_token: str) -> str:
    return hashlib.sha256(raw_token.strip().encode("utf-8")).hexdigest()


class NativeTokenService:
    """Signs and verifies short-lived bearer access tokens completely offline."""

    def __init__(self, settings: AuthSettings) -> None:
        self._settings = settings
        self._secret_bytes = settings.token_secret.encode("utf-8")

    def issue_access_token(
        self,
        *,
        uid: str,
        email: str | None,
        display_name: str | None,
        system_role: str,
        session_id: str,
        auth_time: int,
        email_verified: bool = True,
    ) -> tuple[str, int]:
        now = int(time.time())
        exp = now + self._settings.access_token_ttl_seconds
        payload: dict[str, Any] = {
            "sub": uid,
            "email": email,
            "name": display_name,
            "role": system_role,
            "sid": session_id,
            "email_verified": email_verified,
            "auth_time": int(auth_time),
            "iat": now,
            "exp": exp,
            "iss": "lenz-research",
        }
        payload_b64 = _b64url_encode(
            json.dumps(payload, separators=(",", ":"), ensure_ascii=False).encode("utf-8")
        )
        signing_input = f"{_HEADER_B64}.{payload_b64}".encode("ascii")
        sig = hmac.new(self._secret_bytes, signing_input, hashlib.sha256).digest()
        token = f"{_HEADER_B64}.{payload_b64}.{_b64url_encode(sig)}"
        return token, exp

    async def verify(self, token: str) -> AuthenticatedUser:
        parts = token.strip().split(".")
        if len(parts) != 3:
            raise AuthError("Malformed authentication token.", status_code=401)
        header_b64, payload_b64, sig_b64 = parts
        signing_input = f"{header_b64}.{payload_b64}".encode("ascii")
        expected_sig = hmac.new(self._secret_bytes, signing_input, hashlib.sha256).digest()
        try:
            actual_sig = _b64url_decode(sig_b64)
        except Exception as exc:
            raise AuthError("Invalid token signature encoding.", status_code=401) from exc

        if not hmac.compare_digest(actual_sig, expected_sig):
            raise AuthError("Invalid authentication token signature.", status_code=401)

        try:
            payload = json.loads(_b64url_decode(payload_b64).decode("utf-8"))
        except Exception as exc:
            raise AuthError("Invalid token payload.", status_code=401) from exc

        if not isinstance(payload, dict) or payload.get("iss") != "lenz-research":
            raise AuthError("Unrecognized token issuer.", status_code=401)

        now = int(time.time())
        exp = int(payload.get("exp") or 0)
        if exp <= now - 15:
            raise AuthError("Authentication token has expired.", status_code=401)

        uid = str(payload.get("sub") or "").strip()
        if not uid:
            raise AuthError("Token missing subject.", status_code=401)

        return AuthenticatedUser(
            uid=uid,
            email=str(payload["email"]) if payload.get("email") else None,
            email_verified=bool(payload.get("email_verified", True)),
            auth_time=int(payload.get("auth_time") or payload.get("iat") or now),
            display_name=str(payload["name"]) if payload.get("name") else None,
            session_id=str(payload["sid"]) if payload.get("sid") else None,
            system_role=str(payload.get("role") or "member"),
        )
