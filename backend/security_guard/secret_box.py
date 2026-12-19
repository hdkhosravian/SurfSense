"""Authenticated symmetric encryption for server-stored credentials (MCP auth headers, etc.)."""

from __future__ import annotations

import base64
import hashlib
import hmac
import logging
import os
import secrets
from typing import Final

logger = logging.getLogger(__name__)

_PREFIX_AESGCM: Final[str] = "enc:v1:"
_PREFIX_HMAC_CTR: Final[str] = "enc:v1s:"
_AAD: Final[bytes] = b"lenz-research:mcp-secret:v1"
_EPHEMERAL_FALLBACK_SEED: bytes | None = None


def _derive_master_key() -> bytes:
    """Derive a 32-byte encryption key from MCP_CREDENTIAL_KEY or AUTH_TOKEN_SECRET."""
    global _EPHEMERAL_FALLBACK_SEED
    raw = (
        os.environ.get("MCP_CREDENTIAL_KEY", "").strip()
        or os.environ.get("AUTH_TOKEN_SECRET", "").strip()
    )
    if raw:
        return hashlib.sha256(b"lenz-secret-box:v1:" + raw.encode("utf-8")).digest()

    if _EPHEMERAL_FALLBACK_SEED is None:
        logger.warning(
            "Neither MCP_CREDENTIAL_KEY nor AUTH_TOKEN_SECRET is configured; "
            "using process-ephemeral key for secret encryption."
        )
        _EPHEMERAL_FALLBACK_SEED = secrets.token_bytes(32)
    return hashlib.sha256(b"lenz-secret-box:ephemeral:" + _EPHEMERAL_FALLBACK_SEED).digest()


def _ctr_keystream(enc_key: bytes, nonce: bytes, length: int) -> bytes:
    out = bytearray()
    counter = 0
    while len(out) < length:
        block = hmac.new(enc_key, nonce + counter.to_bytes(4, "big"), hashlib.sha256).digest()
        out.extend(block)
        counter += 1
    return bytes(out[:length])


def encrypt_secret(plaintext: str | None) -> str | None:
    """Encrypt a non-empty secret string using AES-256-GCM (or authenticated HMAC-CTR fallback)."""
    if plaintext is None:
        return None
    cleaned = plaintext.strip()
    if not cleaned:
        return None
    if cleaned.startswith((_PREFIX_AESGCM, _PREFIX_HMAC_CTR)):
        return cleaned

    key = _derive_master_key()
    data = cleaned.encode("utf-8")

    try:
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM

        nonce = secrets.token_bytes(12)
        ciphertext = AESGCM(key).encrypt(nonce, data, _AAD)
        token = base64.urlsafe_b64encode(nonce + ciphertext).decode("ascii")
        return f"{_PREFIX_AESGCM}{token}"
    except ImportError:
        enc_key = hashlib.sha256(key + b":enc").digest()
        mac_key = hashlib.sha256(key + b":mac").digest()
        nonce = secrets.token_bytes(16)
        ks = _ctr_keystream(enc_key, nonce, len(data))
        ct = bytes(a ^ b for a, b in zip(data, ks))
        tag = hmac.new(mac_key, _AAD + nonce + ct, hashlib.sha256).digest()
        token = base64.urlsafe_b64encode(nonce + tag + ct).decode("ascii")
        return f"{_PREFIX_HMAC_CTR}{token}"


def decrypt_secret(stored: str | None) -> str | None:
    """Decrypt a secret produced by encrypt_secret; tolerates legacy plaintext rows transparently."""
    if stored is None:
        return None
    cleaned = stored.strip()
    if not cleaned:
        return None

    key = _derive_master_key()

    if cleaned.startswith(_PREFIX_AESGCM):
        from cryptography.hazmat.primitives.ciphers.aead import AESGCM

        raw = base64.urlsafe_b64decode(cleaned[len(_PREFIX_AESGCM) :].encode("ascii"))
        if len(raw) < 28:
            raise ValueError("Corrupted encrypted secret payload.")
        nonce, ct = raw[:12], raw[12:]
        return AESGCM(key).decrypt(nonce, ct, _AAD).decode("utf-8")

    if cleaned.startswith(_PREFIX_HMAC_CTR):
        raw = base64.urlsafe_b64decode(cleaned[len(_PREFIX_HMAC_CTR) :].encode("ascii"))
        if len(raw) < 48:
            raise ValueError("Corrupted encrypted secret payload.")
        nonce, tag, ct = raw[:16], raw[16:48], raw[48:]
        enc_key = hashlib.sha256(key + b":enc").digest()
        mac_key = hashlib.sha256(key + b":mac").digest()
        expected = hmac.new(mac_key, _AAD + nonce + ct, hashlib.sha256).digest()
        if not hmac.compare_digest(tag, expected):
            raise ValueError("Encrypted secret authentication failed.")
        ks = _ctr_keystream(enc_key, nonce, len(ct))
        return bytes(a ^ b for a, b in zip(ct, ks)).decode("utf-8")

    # Legacy pre-encryption row: return as-is so existing records remain readable until re-saved.
    return cleaned
