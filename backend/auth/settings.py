"""Environment-injected settings for native offline-capable PostgreSQL authentication."""

from __future__ import annotations

import os
import secrets
from collections.abc import Mapping

_PROCESS_FALLBACK_SECRET = secrets.token_hex(32)


class AuthSettings:
    def __init__(self, env: Mapping[str, str] = os.environ) -> None:
        raw_secret = env.get("AUTH_TOKEN_SECRET", "").strip()
        self.token_secret = raw_secret if len(raw_secret) >= 32 else _PROCESS_FALLBACK_SECRET
        self.using_ephemeral_secret = len(raw_secret) < 32
        self.require_api_auth = (
            env.get("REQUIRE_API_AUTH", "true").strip().lower()
            not in {"false", "0", "no", "off"}
        )
        self.allow_self_registration = (
            env.get("ALLOW_SELF_REGISTRATION", "true").strip().lower()
            not in {"false", "0", "no", "off"}
        )
        self.access_token_ttl_seconds = max(
            300, min(86400, int(env.get("ACCESS_TOKEN_TTL_SECONDS", "1800")))
        )
        self.refresh_token_ttl_days = max(
            1, min(90, int(env.get("REFRESH_TOKEN_TTL_DAYS", "30")))
        )
        # Fresh-session window for Vault keyring rotation and sensitive security mutations.
        self.max_auth_age_seconds = max(
            60, int(env.get("MAX_AUTH_AGE_SECONDS", "600"))
        )
        self.cookie_secure = (
            env.get("AUTH_COOKIE_SECURE", "auto").strip().lower()
        )
        self.dev_fallback_uid = env.get("DEV_FALLBACK_UID", "local-dev-user").strip()
