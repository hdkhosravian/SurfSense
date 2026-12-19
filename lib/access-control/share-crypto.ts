import {
  base64ToBytes,
  bytesToBase64,
  deriveKekFromPassphrase,
  PBKDF2_ITERATIONS,
} from "@/lib/vault-crypto/envelope";
import type { WrappedSharedDekEnvelope } from "./types";

const encoder = new TextEncoder();
const MIN_SHARE_PBKDF2_ITERATIONS = 100_000;
const MAX_SHARE_PBKDF2_ITERATIONS = 2_000_000;
export const MIN_SHARE_PASSPHRASE_LENGTH = 8;

function validatePbkdf2Iterations(iterations: number): number {
  if (
    !Number.isInteger(iterations) ||
    iterations < MIN_SHARE_PBKDF2_ITERATIONS ||
    iterations > MAX_SHARE_PBKDF2_ITERATIONS
  ) {
    throw new Error("تعداد تکرار PBKDF2 در بسته کلید اشتراکی خارج از محدوده ایمن است.");
  }
  return iterations;
}

function getSubtle(): SubtleCrypto {
  const cryptoObj = globalThis.crypto;
  if (!cryptoObj?.subtle) {
    throw new Error("Web Crypto API is unavailable in this runtime.");
  }
  return cryptoObj.subtle;
}

function randomBytes(length: number): Uint8Array<ArrayBuffer> {
  const buf = new ArrayBuffer(length);
  const out = new Uint8Array(buf);
  globalThis.crypto.getRandomValues(out);
  return out;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  return copy;
}

export function bytesToBase64Url(bytes: Uint8Array): string {
  return bytesToBase64(bytes)
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export function base64UrlToBytes(b64url: string): Uint8Array<ArrayBuffer> {
  const padded = b64url.replace(/-/g, "+").replace(/_/g, "/");
  const mod = padded.length % 4;
  const full = mod === 0 ? padded : padded + "=".repeat(4 - mod);
  return base64ToBytes(full);
}

/** Generates a 192-bit cryptographically random URL-safe share token. */
export function generateShareToken(): string {
  return bytesToBase64Url(randomBytes(24));
}

/** Generates a 256-bit cryptographically random secret placed only in URL hash fragments for Vault link sharing. */
export function generateLinkKeySecret(): string {
  return bytesToBase64Url(randomBytes(32));
}

/** Computes a deterministic Firestore-safe document ID from the secret share token via SHA-256. */
export async function hashShareTokenToLinkId(token: string): Promise<string> {
  const trimmed = token.trim();
  if (trimmed.length < 16) {
    throw new Error("توکن لینک اشتراک‌گذاری معتبر نیست.");
  }
  const digest = await getSubtle().digest("SHA-256", encoder.encode(trimmed));
  const hex = Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `link_${hex.slice(0, 48)}`;
}

/** Builds a share URL keeping secret tokens and optional Vault link keys inside the URL fragment (never sent to servers). */
export function buildShareUrl(
  origin: string,
  token: string,
  linkSecret?: string | null
): string {
  const cleanOrigin = origin.replace(/\/+$/, "");
  const params = new URLSearchParams();
  params.set("share", token);
  if (linkSecret) {
    params.set("k", linkSecret);
  }
  return `${cleanOrigin}/#${params.toString()}`;
}

/** Parses either a full share URL (`https://.../#share=...&k=...`), a hash string, or a raw share token. */
export function parseShareInput(rawInput: string): {
  token: string;
  linkSecret: string | null;
} | null {
  const trimmed = rawInput.trim();
  if (!trimmed) return null;

  let queryPart = "";
  const hashIdx = trimmed.indexOf("#");
  if (hashIdx >= 0) {
    queryPart = trimmed.slice(hashIdx + 1);
  } else if (trimmed.includes("share=")) {
    const qIdx = trimmed.indexOf("?");
    queryPart = qIdx >= 0 ? trimmed.slice(qIdx + 1) : trimmed;
  }

  if (queryPart) {
    const params = new URLSearchParams(queryPart);
    const token = params.get("share")?.trim() ?? "";
    const linkSecret = params.get("k")?.trim() || null;
    if (token.length >= 16 && /^[a-zA-Z0-9_-]+$/.test(token)) {
      return { token, linkSecret };
    }
    return null;
  }

  // Raw token fallback
  if (trimmed.length >= 16 && trimmed.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(trimmed)) {
    return { token: trimmed, linkSecret: null };
  }
  return null;
}

export function buildShareDekAad(
  ownerUid: string,
  containerId: string,
  grantOrLinkId: string
): string {
  return `lenz:share-dek:v1:${ownerUid}:${containerId}:${grantOrLinkId}`;
}

/** Wraps a container DEK with a dedicated Share Passphrase (PBKDF2-SHA256 + AES-256-GCM + AAD). */
export async function wrapDekForSharePassphrase(params: {
  dek: CryptoKey;
  passphrase: string;
  aad: string;
  keyVersion: number;
  iterations?: number;
}): Promise<WrappedSharedDekEnvelope> {
  const normalizedPassphrase = params.passphrase.trim();
  if (normalizedPassphrase.length < MIN_SHARE_PASSPHRASE_LENGTH) {
    throw new Error("عبارت عبور اشتراک‌گذاری باید حداقل ۸ کاراکتر باشد.");
  }
  const iterations = validatePbkdf2Iterations(params.iterations ?? PBKDF2_ITERATIONS);
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const kek = await deriveKekFromPassphrase(normalizedPassphrase, salt, iterations);

  const wrappedBuf = await getSubtle().wrapKey("raw", params.dek, kek, {
    name: "AES-GCM",
    iv,
    additionalData: encoder.encode(params.aad),
  });

  return {
    v: 1,
    mode: "passphrase",
    iv: bytesToBase64(iv),
    wrappedKey: bytesToBase64(new Uint8Array(wrappedBuf)),
    salt: bytesToBase64(salt),
    iterations,
    keyVersion: params.keyVersion,
  };
}

/** Unwraps a passphrase-protected shared DEK strictly into browser RAM. */
export async function unwrapDekFromSharePassphrase(params: {
  envelope: WrappedSharedDekEnvelope;
  passphrase: string;
  aad: string;
  fallbackAads?: string[];
}): Promise<CryptoKey> {
  if (params.envelope.mode !== "passphrase") {
    throw new Error("نوع بسته کلید اشتراکی با عبارت عبور سازگار نیست.");
  }
  const salt = base64ToBytes(params.envelope.salt);
  const iv = base64ToBytes(params.envelope.iv);
  const wrappedKey = base64ToBytes(params.envelope.wrappedKey);
  if (iv.byteLength !== 12 || salt.byteLength < 16 || wrappedKey.byteLength < 32) {
    throw new Error("پارامترهای رمزنگاری بسته کلید اشتراکی نامعتبر هستند.");
  }
  const iterations = validatePbkdf2Iterations(params.envelope.iterations ?? PBKDF2_ITERATIONS);
  const normalizedPassphrase = params.passphrase.trim();
  const kek = await deriveKekFromPassphrase(normalizedPassphrase, salt, iterations);

  const candidateAads = Array.from(
    new Set([params.aad, ...(params.fallbackAads ?? [])].filter(Boolean))
  );

  for (const aad of candidateAads) {
    try {
      return await getSubtle().unwrapKey(
        "raw",
        wrappedKey,
        kek,
        {
          name: "AES-GCM",
          iv,
          additionalData: encoder.encode(aad),
        },
        { name: "AES-GCM", length: 256 },
        true,
        ["encrypt", "decrypt"]
      );
    } catch {
      // Try next candidate AAD (e.g. inherited container grant AAD) before failing
    }
  }

  throw new Error("عبارت عبور اشتراک‌گذاری نادرست است یا بسته کلید دست‌کاری شده است.");
}

async function deriveLinkWrappingKey(
  linkSecret: string,
  salt: Uint8Array
): Promise<CryptoKey> {
  const secretBytes = base64UrlToBytes(linkSecret);
  if (secretBytes.byteLength < 16) {
    throw new Error("کلید موجود در لینک اشتراک‌گذاری طول کافی ندارد.");
  }
  const subtle = getSubtle();
  const baseKey = await subtle.importKey(
    "raw",
    secretBytes,
    { name: "HKDF" },
    false,
    ["deriveKey"]
  );
  return subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: toArrayBuffer(salt),
      info: encoder.encode("lenz-share-link-dek-v1"),
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["wrapKey", "unwrapKey"]
  );
}

/** Wraps a container DEK using a high-entropy URL-fragment link secret via HKDF-SHA256. */
export async function wrapDekForShareLinkKey(params: {
  dek: CryptoKey;
  linkSecret: string;
  aad: string;
  keyVersion: number;
}): Promise<WrappedSharedDekEnvelope> {
  const salt = randomBytes(16);
  const iv = randomBytes(12);
  const kek = await deriveLinkWrappingKey(params.linkSecret, salt);

  const wrappedBuf = await getSubtle().wrapKey("raw", params.dek, kek, {
    name: "AES-GCM",
    iv,
    additionalData: encoder.encode(params.aad),
  });

  return {
    v: 1,
    mode: "link_key",
    iv: bytesToBase64(iv),
    wrappedKey: bytesToBase64(new Uint8Array(wrappedBuf)),
    salt: bytesToBase64(salt),
    keyVersion: params.keyVersion,
  };
}

/** Unwraps a link-key-protected shared DEK strictly into browser RAM. */
export async function unwrapDekFromShareLinkKey(params: {
  envelope: WrappedSharedDekEnvelope;
  linkSecret: string;
  aad: string;
  fallbackAads?: string[];
}): Promise<CryptoKey> {
  if (params.envelope.mode !== "link_key") {
    throw new Error("نوع بسته کلید با لینک امن سازگار نیست.");
  }
  const salt = base64ToBytes(params.envelope.salt);
  const iv = base64ToBytes(params.envelope.iv);
  const wrappedKey = base64ToBytes(params.envelope.wrappedKey);
  if (iv.byteLength !== 12 || salt.byteLength < 16 || wrappedKey.byteLength < 32) {
    throw new Error("پارامترهای رمزنگاری لینک اشتراک‌گذاری نامعتبر هستند.");
  }
  const kek = await deriveLinkWrappingKey(params.linkSecret, salt);

  const candidateAads = Array.from(
    new Set([params.aad, ...(params.fallbackAads ?? [])].filter(Boolean))
  );

  for (const aad of candidateAads) {
    try {
      return await getSubtle().unwrapKey(
        "raw",
        wrappedKey,
        kek,
        {
          name: "AES-GCM",
          iv,
          additionalData: encoder.encode(aad),
        },
        { name: "AES-GCM", length: 256 },
        true,
        ["encrypt", "decrypt"]
      );
    } catch {
      // Try next candidate AAD before failing
    }
  }

  throw new Error("کلید موجود در لینک اشتراک‌گذاری نامعتبر است.");
}
