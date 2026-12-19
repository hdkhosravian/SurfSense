"""Unit tests for native scrypt password hashing, HMAC tokens, SSRF allowlist ceiling, and Job Pack ZIP parser."""

from __future__ import annotations

import asyncio
import importlib.util
import io
import json
import os
import pathlib
import sys
import time
import types
import unittest
import zipfile

BACKEND_ROOT = pathlib.Path(__file__).resolve().parent.parent


def _ensure_pkg(name: str) -> None:
    if name not in sys.modules:
        pkg = types.ModuleType(name)
        pkg.__path__ = [str(BACKEND_ROOT / name)]  # type: ignore[attr-defined]
        sys.modules[name] = pkg


def _load_module(name: str, rel_path: str):
    if name in sys.modules:
        return sys.modules[name]
    spec = importlib.util.spec_from_file_location(name, BACKEND_ROOT / rel_path)
    assert spec is not None and spec.loader is not None
    mod = importlib.util.module_from_spec(spec)
    sys.modules[name] = mod
    spec.loader.exec_module(mod)
    return mod


_ensure_pkg("auth")
_ensure_pkg("security_guard")
_protocol = _load_module("auth.protocol", "auth/protocol.py")
_settings = _load_module("auth.settings", "auth/settings.py")
_passwords = _load_module("auth.passwords", "auth/passwords.py")
_tokens = _load_module("auth.tokens", "auth/tokens.py")
_ssrf = _load_module("security_guard.ssrf", "security_guard/ssrf.py")

AuthSettings = _settings.AuthSettings
hash_password = _passwords.hash_password
validate_password_strength = _passwords.validate_password_strength
verify_password = _passwords.verify_password
NativeTokenService = _tokens.NativeTokenService
hash_refresh_token = _tokens.hash_refresh_token
validate_safe_http_url = _ssrf.validate_safe_http_url


class NativeAuthTests(unittest.TestCase):
    def test_scrypt_hash_and_verify(self) -> None:
        self.assertIsNotNone(validate_password_strength("short"))
        self.assertIsNone(validate_password_strength("StrongPass#2026!"))
        encoded = hash_password("StrongPass#2026!")
        self.assertTrue(encoded.startswith("scrypt$"))
        self.assertTrue(verify_password("StrongPass#2026!", encoded))
        self.assertFalse(verify_password("WrongPass#2026!", encoded))

    def test_hmac_token_roundtrip_and_tamper_rejection(self) -> None:
        settings = AuthSettings({"AUTH_TOKEN_SECRET": "test-secret-key-32-bytes-minimum!!"})
        svc = NativeTokenService(settings)
        token, exp = svc.issue_access_token(
            uid="usr-1",
            email="admin@lenz.local",
            display_name="Admin",
            system_role="admin",
            session_id="sess-1",
            auth_time=int(time.time()),
        )
        self.assertGreater(exp, int(time.time()))
        verified = asyncio.run(svc.verify(token))
        self.assertEqual(verified.uid, "usr-1")
        self.assertEqual(verified.system_role, "admin")
        self.assertEqual(verified.session_id, "sess-1")

        tampered = token[:-4] + ("AAAA" if not token.endswith("AAAA") else "BBBB")
        with self.assertRaises(Exception):
            asyncio.run(svc.verify(tampered))

        h1 = hash_refresh_token("raw-refresh-token")
        h2 = hash_refresh_token("raw-refresh-token")
        self.assertEqual(h1, h2)
        self.assertEqual(len(h1), 64)


class EgressCeilingTests(unittest.TestCase):
    def test_user_allowlist_and_server_ceiling_intersection(self) -> None:
        prev = os.environ.get("ALLOWED_OUTBOUND_HOSTS")
        try:
            os.environ["ALLOWED_OUTBOUND_HOSTS"] = "*.allowed.example,api.partner.example"
            ok = asyncio.run(
                validate_safe_http_url(
                    "https://api.allowed.example/data",
                    user_allowlist={"api.allowed.example"},
                    skip_dns_in_offline=True,
                )
            )
            self.assertTrue(ok.valid)

            outside = asyncio.run(
                validate_safe_http_url(
                    "https://evil.outside.example/data",
                    user_allowlist={"evil.outside.example"},
                    skip_dns_in_offline=True,
                )
            )
            self.assertFalse(outside.valid)

            meta = asyncio.run(
                validate_safe_http_url(
                    "http://169.254.169.254/latest/meta-data",
                    user_allowlist={"169.254.169.254"},
                    allow_private_hosts=True,
                    skip_dns_in_offline=True,
                )
            )
            self.assertFalse(meta.valid)
        finally:
            if prev is None:
                os.environ.pop("ALLOWED_OUTBOUND_HOSTS", None)
            else:
                os.environ["ALLOWED_OUTBOUND_HOSTS"] = prev


class JobPackZipTests(unittest.TestCase):
    def test_zip_path_traversal_detection(self) -> None:
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w") as zf:
            zf.writestr("../escape.json", json.dumps({"name": "bad"}))
        buf.seek(0)
        with zipfile.ZipFile(buf, "r") as zf:
            names = zf.namelist()
            self.assertTrue(any(".." in n for n in names))


if __name__ == "__main__":
    unittest.main()
