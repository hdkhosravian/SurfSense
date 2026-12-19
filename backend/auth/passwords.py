"""Server-side scrypt password hashing and strength validation (stdlib only, air-gap native)."""

from __future__ import annotations

import base64
import hashlib
import hmac
import secrets

_SCRYPT_N = 16384
_SCRYPT_R = 8
_SCRYPT_P = 1
_KEY_LEN = 32
_PREFIX = "scrypt$v1"


def validate_password_strength(password: str) -> str | None:
    """Return a Persian error message if password fails minimum security policy, else None."""
    if not isinstance(password, str) or len(password) < 8:
        return "رمز عبور باید حداقل ۸ کاراکتر باشد."
    if len(password) > 128:
        return "رمز عبور نباید بیشتر از ۱۲۸ کاراکتر باشد."
    has_letter = any(ch.isalpha() for ch in password)
    has_digit = any(ch.isdigit() for ch in password)
    if not (has_letter and has_digit):
        return "رمز عبور باید شامل حداقل یک حرف و یک عدد باشد."
    return None


def hash_password(password: str) -> str:
    """Hash a plaintext password using salted scrypt with explicit cost parameters."""
    salt = secrets.token_bytes(16)
    derived = hashlib.scrypt(
        password.encode("utf-8"),
        salt=salt,
        n=_SCRYPT_N,
        r=_SCRYPT_R,
        p=_SCRYPT_P,
        dklen=_KEY_LEN,
    )
    salt_b64 = base64.urlsafe_b64encode(salt).decode("ascii")
    dk_b64 = base64.urlsafe_b64encode(derived).decode("ascii")
    return f"{_PREFIX}${_SCRYPT_N}${_SCRYPT_R}${_SCRYPT_P}${salt_b64}${dk_b64}"


def verify_password(password: str, stored_hash: str | None) -> bool:
    """Verify a candidate password against a stored scrypt hash in constant time."""
    if not password or not stored_hash:
        return False
    parts = stored_hash.split("$")
    if len(parts) != 7 or parts[0] != "scrypt" or parts[1] != "v1":
        return False
    try:
        n = int(parts[2])
        r = int(parts[3])
        p = int(parts[4])
        salt = base64.urlsafe_b64decode(parts[5].encode("ascii"))
        expected = base64.urlsafe_b64decode(parts[6].encode("ascii"))
        if n < 1024 or r < 1 or p < 1 or len(salt) < 8 or len(expected) < 16:
            return False
        candidate = hashlib.scrypt(
            password.encode("utf-8"),
            salt=salt,
            n=n,
            r=r,
            p=p,
            dklen=len(expected),
        )
        return hmac.compare_digest(candidate, expected)
    except Exception:
        return False
