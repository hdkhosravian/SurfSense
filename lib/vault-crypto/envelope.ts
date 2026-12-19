import type {
  EncryptedEnvelope,
  PassphraseStrength,
  VaultKeyringRecord,
  WrappedWorkspaceDek,
} from "./types";

export const PBKDF2_ITERATIONS = 600_000;
export const MIN_PBKDF2_ITERATIONS = 100_000;
export const MIN_PASSPHRASE_LENGTH = 12;
export const LOCAL_CACHE_DEK_ID = "__local_cache__";
export const GLOBAL_LIBRARY_DEK_ID = "__global_library__";
const VAULT_VERIFIER_SENTINEL = "LENZ_ZERO_KNOWLEDGE_VAULT_OK_V1";

const encoder = new TextEncoder();
const decoder = new TextDecoder();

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

export function bytesToBase64(bytes: Uint8Array): string {
  if (typeof Buffer !== "undefined") {
    return Buffer.from(bytes).toString("base64");
  }
  let binary = "";
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export function base64ToBytes(b64: string): Uint8Array<ArrayBuffer> {
  if (typeof Buffer !== "undefined") {
    const raw = Buffer.from(b64, "base64");
    const copy = new ArrayBuffer(raw.byteLength);
    new Uint8Array(copy).set(raw);
    return new Uint8Array(copy);
  }
  const binary = atob(b64);
  const copy = new ArrayBuffer(binary.length);
  const out = new Uint8Array(copy);
  for (let i = 0; i < binary.length; i += 1) {
    out[i] = binary.charCodeAt(i);
  }
  return out;
}

/** Evaluates passphrase strength against NIST/OWASP minimum entropy guidelines (>= 12 chars + class diversity). */
export function evaluatePassphraseStrength(passphrase: string): PassphraseStrength {
  const issues: string[] = [];
  const trimmed = passphrase.trim();
  const len = passphrase.length;

  if (len < MIN_PASSPHRASE_LENGTH) {
    issues.push("حداقل ۱۲ کاراکتر لازم است.");
  }

  const hasLower = /[a-z]/.test(passphrase);
  const hasUpper = /[A-Z]/.test(passphrase);
  const hasDigit = /[0-9۰-۹]/.test(passphrase);
  const hasSymbol = /[^a-zA-Z0-9\u0600-\u06FF\s]/.test(passphrase);
  const hasPersian = /[\u0600-\u06FF]/.test(passphrase);

  const classes = [hasLower, hasUpper, hasDigit, hasSymbol, hasPersian].filter(
    Boolean
  ).length;

  if (classes < 2) {
    issues.push("ترکیبی از حروف، اعداد یا نشانه‌ها استفاده کنید.");
  }

  const lower = trimmed.toLowerCase();
  if (
    lower === "password1234" ||
    lower === "123456789012" ||
    /^(.)\1{7,}$/.test(passphrase)
  ) {
    issues.push("عبارت عبور انتخابی بسیار قابل حدس است.");
  }

  let score: 0 | 1 | 2 | 3 | 4 = 0;
  if (len >= 8) score = 1;
  if (len >= MIN_PASSPHRASE_LENGTH && classes >= 2) score = 2;
  if (len >= 14 && classes >= 3) score = 3;
  if (len >= 18 && classes >= 3 && issues.length === 0) score = 4;

  const valid = issues.length === 0 && len >= MIN_PASSPHRASE_LENGTH && classes >= 2;
  const labels: Record<0 | 1 | 2 | 3 | 4, string> = {
    0: "بسیار ضعیف",
    1: "ضعیف",
    2: "مناسب",
    3: "قوی",
    4: "بسیار قوی",
  };

  return { score, valid, label: labels[score], issues };
}

// Unambiguous Crockford-like alphabet (no 0/O/I/1/L confusion when printed)
const RECOVERY_ALPHABET = "23456789ABCDEFGHJKMNPQRSTUVWXYZ";

/** Generates a uniformly random printable Recovery Key (rejection-sampled, zero modulo bias) in 8 groups of 6 chars. */
export function generateRecoveryKey(): string {
  const targetLen = 48;
  const alphabetLen = RECOVERY_ALPHABET.length;
  const maxUnbiasedByte = Math.floor(256 / alphabetLen) * alphabetLen;
  let chars = "";
  while (chars.length < targetLen) {
    const batch = randomBytes(64);
    for (let i = 0; i < batch.length && chars.length < targetLen; i += 1) {
      if (batch[i] < maxUnbiasedByte) {
        chars += RECOVERY_ALPHABET[batch[i] % alphabetLen];
      }
    }
  }
  const groups: string[] = [];
  for (let i = 0; i < chars.length; i += 6) {
    groups.push(chars.slice(i, i + 6));
  }
  return groups.join("-");
}

export function normalizeRecoveryKey(raw: string): string {
  return raw.replace(/[^a-zA-Z0-9]/g, "").toUpperCase();
}

/** Derives a non-extractable AES-256-GCM Key Encryption Key (KEK) using PBKDF2-HMAC-SHA256. */
export async function deriveKekFromPassphrase(
  passphrase: string,
  salt: Uint8Array,
  iterations = PBKDF2_ITERATIONS
): Promise<CryptoKey> {
  if (iterations < MIN_PBKDF2_ITERATIONS) {
    throw new Error("PBKDF2 iteration count is below the minimum security floor.");
  }
  const subtle = getSubtle();
  const baseKey = await subtle.importKey(
    "raw",
    encoder.encode(passphrase),
    { name: "PBKDF2" },
    false,
    ["deriveKey"]
  );
  return subtle.deriveKey(
    {
      name: "PBKDF2",
      salt: toArrayBuffer(salt),
      iterations,
      hash: "SHA-256",
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["wrapKey", "unwrapKey", "encrypt", "decrypt"]
  );
}

/** Derives a non-extractable AES-256-GCM Recovery KEK from the high-entropy Recovery Key via HKDF-SHA-256. */
export async function deriveKekFromRecoveryKey(
  recoveryKey: string,
  recoverySalt: Uint8Array
): Promise<CryptoKey> {
  const normalized = normalizeRecoveryKey(recoveryKey);
  if (normalized.length < 24) {
    throw new Error("کلید بازیابی واردشده کامل نیست.");
  }
  const subtle = getSubtle();
  const baseKey = await subtle.importKey(
    "raw",
    encoder.encode(normalized),
    { name: "HKDF" },
    false,
    ["deriveKey"]
  );
  return subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt: toArrayBuffer(recoverySalt),
      info: encoder.encode("lenz-vault-recovery-kek-v1"),
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["wrapKey", "unwrapKey", "encrypt", "decrypt"]
  );
}

/** Generates a random 256-bit AES-GCM Data Encryption Key (DEK) for a workspace or local cache. */
export async function generateWorkspaceDek(): Promise<CryptoKey> {
  return getSubtle().generateKey(
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}

/** Wraps a workspace DEK under both the passphrase KEK and the recovery KEK with AAD binding. */
export async function wrapWorkspaceDek(
  dek: CryptoKey,
  kek: CryptoKey,
  recoveryKek: CryptoKey,
  aad: string,
  keyVersion: number
): Promise<WrappedWorkspaceDek> {
  const subtle = getSubtle();
  const iv = randomBytes(12);
  const recoveryIv = randomBytes(12);
  const aadBytes = encoder.encode(aad);

  const [wrappedBuf, recoveryWrappedBuf] = await Promise.all([
    subtle.wrapKey("raw", dek, kek, {
      name: "AES-GCM",
      iv,
      additionalData: aadBytes,
    }),
    subtle.wrapKey("raw", dek, recoveryKek, {
      name: "AES-GCM",
      iv: recoveryIv,
      additionalData: aadBytes,
    }),
  ]);

  return {
    iv: bytesToBase64(iv),
    wrappedKey: bytesToBase64(new Uint8Array(wrappedBuf)),
    recoveryIv: bytesToBase64(recoveryIv),
    recoveryWrappedKey: bytesToBase64(new Uint8Array(recoveryWrappedBuf)),
    keyVersion,
  };
}

/** Unwraps a workspace DEK using either the passphrase KEK or Recovery KEK. */
export async function unwrapWorkspaceDek(
  wrapped: WrappedWorkspaceDek,
  unwrappingKey: CryptoKey,
  mode: "passphrase" | "recovery",
  aad: string
): Promise<CryptoKey> {
  const subtle = getSubtle();
  const iv = base64ToBytes(mode === "passphrase" ? wrapped.iv : wrapped.recoveryIv);
  const keyBytes = base64ToBytes(
    mode === "passphrase" ? wrapped.wrappedKey : wrapped.recoveryWrappedKey
  );
  if (iv.byteLength !== 12 || keyBytes.byteLength < 32) {
    throw new Error("پارامترهای بسته کلید فضای کاری نامعتبر است.");
  }

  return subtle.unwrapKey(
    "raw",
    keyBytes,
    unwrappingKey,
    {
      name: "AES-GCM",
      iv,
      additionalData: encoder.encode(aad),
    },
    { name: "AES-GCM", length: 256 },
    true,
    ["encrypt", "decrypt"]
  );
}

/** Encrypts a JSON-serializable payload with AES-256-GCM and explicit AAD binding to prevent ciphertext swapping. */
export async function encryptJsonWithDek<T>(
  dek: CryptoKey,
  data: T,
  aad: string,
  keyVersion: number
): Promise<EncryptedEnvelope> {
  const subtle = getSubtle();
  const iv = randomBytes(12);
  const plaintext = encoder.encode(JSON.stringify(data));
  const ctBuf = await subtle.encrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: encoder.encode(aad),
    },
    dek,
    plaintext
  );
  return {
    v: 1,
    iv: bytesToBase64(iv),
    ct: bytesToBase64(new Uint8Array(ctBuf)),
    keyVersion,
  };
}

/** Decrypts and authenticates an AES-256-GCM envelope; throws if ciphertext, IV, or AAD was tampered with. */
export async function decryptJsonWithDek<T>(
  dek: CryptoKey,
  envelope: EncryptedEnvelope,
  aad: string
): Promise<T> {
  if (!envelope || envelope.v !== 1 || !envelope.iv || !envelope.ct) {
    throw new Error("ساختار بسته رمزنگاری‌شده نامعتبر است.");
  }
  const subtle = getSubtle();
  const iv = base64ToBytes(envelope.iv);
  const ct = base64ToBytes(envelope.ct);
  if (iv.byteLength !== 12 || ct.byteLength < 16) {
    throw new Error("بردار اولیه یا رمزینه بسته رمزنگاری‌شده نامعتبر است.");
  }
  const plainBuf = await subtle.decrypt(
    {
      name: "AES-GCM",
      iv,
      additionalData: encoder.encode(aad),
    },
    dek,
    ct
  );
  return JSON.parse(decoder.decode(plainBuf)) as T;
}

export function isEncryptedEnvelope(value: unknown): value is EncryptedEnvelope {
  if (!value || typeof value !== "object") return false;
  const v = value as Record<string, unknown>;
  return (
    v.v === 1 &&
    typeof v.iv === "string" &&
    v.iv.length >= 12 &&
    typeof v.ct === "string" &&
    v.ct.length >= 16 &&
    typeof v.keyVersion === "number"
  );
}

export function buildRecordAad(
  uid: string,
  workspaceId: string,
  collection: string,
  docId: string
): string {
  return `lenz:v1:${uid}:${workspaceId}:${collection}:${docId}`;
}

export function buildDekWrapAad(uid: string, workspaceId: string): string {
  return `lenz:dek:v1:${uid}:${workspaceId}`;
}

/** Initializes a brand-new zero-knowledge keyring, printable recovery key, and workspace DEKs in browser RAM. */
export async function createVaultKeyring(params: {
  uid: string;
  passphrase: string;
  workspaceIds: string[];
  idleTimeoutMinutes?: number;
  iterations?: number;
}): Promise<{
  keyring: VaultKeyringRecord;
  recoveryKey: string;
  kek: CryptoKey;
  recoveryKek: CryptoKey;
  workspaceDeks: Map<string, CryptoKey>;
}> {
  const iterations = params.iterations ?? PBKDF2_ITERATIONS;
  const salt = randomBytes(16);
  const recoverySalt = randomBytes(16);
  const recoveryKey = generateRecoveryKey();

  const [kek, recoveryKek] = await Promise.all([
    deriveKekFromPassphrase(params.passphrase, salt, iterations),
    deriveKekFromRecoveryKey(recoveryKey, recoverySalt),
  ]);

  const verifierAad = `lenz:verifier:v1:${params.uid}`;
  const recoveryCopyAad = `lenz:recovery-copy:v1:${params.uid}`;
  const [verifier, recoveryVerifier, wrappedRecoveryKey] = await Promise.all([
    encryptJsonWithDek(kek, { sentinel: VAULT_VERIFIER_SENTINEL }, verifierAad, 1),
    encryptJsonWithDek(
      recoveryKek,
      { sentinel: VAULT_VERIFIER_SENTINEL },
      verifierAad,
      1
    ),
    encryptJsonWithDek(kek, { recoveryKey }, recoveryCopyAad, 1),
  ]);

  const uniqueIds = Array.from(
    new Set([LOCAL_CACHE_DEK_ID, GLOBAL_LIBRARY_DEK_ID, ...params.workspaceIds])
  );
  const workspaceDeks = new Map<string, CryptoKey>();
  const wrappedWorkspaceDeks: Record<string, WrappedWorkspaceDek> = {};

  for (const wsId of uniqueIds) {
    const dek = await generateWorkspaceDek();
    workspaceDeks.set(wsId, dek);
    wrappedWorkspaceDeks[wsId] = await wrapWorkspaceDek(
      dek,
      kek,
      recoveryKek,
      buildDekWrapAad(params.uid, wsId),
      1
    );
  }

  const keyring: VaultKeyringRecord = {
    kdf: "PBKDF2-SHA256",
    iterations,
    salt: bytesToBase64(salt),
    recoverySalt: bytesToBase64(recoverySalt),
    keyVersion: 1,
    verifier,
    recoveryVerifier,
    wrappedRecoveryKey,
    wrappedWorkspaceDeks,
    idleTimeoutMinutes: params.idleTimeoutMinutes ?? 15,
  };

  return { keyring, recoveryKey, kek, recoveryKek, workspaceDeks };
}

/** Unlocks an existing keyring using either the user passphrase or printed Recovery Key. */
export async function unlockVaultKeyring(params: {
  uid: string;
  keyring: VaultKeyringRecord;
  secret: string;
  mode: "passphrase" | "recovery";
}): Promise<{
  unwrappingKey: CryptoKey;
  kek: CryptoKey | null;
  recoveryKek: CryptoKey | null;
  recoveryKey: string | null;
  workspaceDeks: Map<string, CryptoKey>;
}> {
  const unwrappingKey =
    params.mode === "passphrase"
      ? await deriveKekFromPassphrase(
          params.secret,
          base64ToBytes(params.keyring.salt),
          params.keyring.iterations
        )
      : await deriveKekFromRecoveryKey(
          params.secret,
          base64ToBytes(params.keyring.recoverySalt)
        );

  const verifierAad = `lenz:verifier:v1:${params.uid}`;
  const targetVerifier =
    params.mode === "passphrase"
      ? params.keyring.verifier
      : params.keyring.recoveryVerifier;

  let verified: { sentinel?: string };
  try {
    verified = await decryptJsonWithDek<{ sentinel?: string }>(
      unwrappingKey,
      targetVerifier,
      verifierAad
    );
  } catch {
    throw new Error(
      params.mode === "passphrase"
        ? "عبارت عبور گاوصندوق نادرست است."
        : "کلید بازیابی نامعتبر است."
    );
  }

  if (verified.sentinel !== VAULT_VERIFIER_SENTINEL) {
    throw new Error("تأیید هویت کلید گاوصندوق ناموفق بود.");
  }

  const workspaceDeks = new Map<string, CryptoKey>();
  for (const [wsId, wrapped] of Object.entries(
    params.keyring.wrappedWorkspaceDeks
  )) {
    const dek = await unwrapWorkspaceDek(
      wrapped,
      unwrappingKey,
      params.mode,
      buildDekWrapAad(params.uid, wsId)
    );
    workspaceDeks.set(wsId, dek);
  }

  let recoveryKey: string | null = null;
  let recoveryKek: CryptoKey | null =
    params.mode === "recovery" ? unwrappingKey : null;
  const kek: CryptoKey | null =
    params.mode === "passphrase" ? unwrappingKey : null;

  if (params.mode === "passphrase" && params.keyring.wrappedRecoveryKey) {
    try {
      const recovered = await decryptJsonWithDek<{ recoveryKey?: string }>(
        unwrappingKey,
        params.keyring.wrappedRecoveryKey,
        `lenz:recovery-copy:v1:${params.uid}`
      );
      if (recovered.recoveryKey) {
        recoveryKey = recovered.recoveryKey;
        recoveryKek = await deriveKekFromRecoveryKey(
          recovered.recoveryKey,
          base64ToBytes(params.keyring.recoverySalt)
        );
      }
    } catch {
      // Non-fatal for legacy keyrings without wrappedRecoveryKey
    }
  } else if (params.mode === "recovery") {
    recoveryKey = params.secret.trim().toUpperCase();
  }

  return { unwrappingKey, kek, recoveryKek, recoveryKey, workspaceDeks };
}

/**
 * Rotates the user's vault passphrase (and generates a fresh Recovery Key) by re-wrapping all existing
 * workspace DEKs under fresh salts and KEKs without needing to re-encrypt every document chunk.
 */
export async function rotateVaultPassphrase(params: {
  uid: string;
  keyring: VaultKeyringRecord;
  newPassphrase: string;
  workspaceDeks: Map<string, CryptoKey>;
  iterations?: number;
}): Promise<{
  keyring: VaultKeyringRecord;
  newRecoveryKey: string;
  kek: CryptoKey;
  recoveryKek: CryptoKey;
}> {
  const nextVersion = params.keyring.keyVersion + 1;
  const iterations = params.iterations ?? PBKDF2_ITERATIONS;
  const salt = randomBytes(16);
  const recoverySalt = randomBytes(16);
  const newRecoveryKey = generateRecoveryKey();

  const [kek, recoveryKek] = await Promise.all([
    deriveKekFromPassphrase(params.newPassphrase, salt, iterations),
    deriveKekFromRecoveryKey(newRecoveryKey, recoverySalt),
  ]);

  const verifierAad = `lenz:verifier:v1:${params.uid}`;
  const recoveryCopyAad = `lenz:recovery-copy:v1:${params.uid}`;
  const [verifier, recoveryVerifier, wrappedRecoveryKey] = await Promise.all([
    encryptJsonWithDek(
      kek,
      { sentinel: VAULT_VERIFIER_SENTINEL },
      verifierAad,
      nextVersion
    ),
    encryptJsonWithDek(
      recoveryKek,
      { sentinel: VAULT_VERIFIER_SENTINEL },
      verifierAad,
      nextVersion
    ),
    encryptJsonWithDek(
      kek,
      { recoveryKey: newRecoveryKey },
      recoveryCopyAad,
      nextVersion
    ),
  ]);

  const wrappedWorkspaceDeks: Record<string, WrappedWorkspaceDek> = {};
  for (const [wsId, dek] of params.workspaceDeks.entries()) {
    const existingVersion =
      params.keyring.wrappedWorkspaceDeks[wsId]?.keyVersion ?? 1;
    wrappedWorkspaceDeks[wsId] = await wrapWorkspaceDek(
      dek,
      kek,
      recoveryKek,
      buildDekWrapAad(params.uid, wsId),
      existingVersion
    );
  }

  return {
    keyring: {
      ...params.keyring,
      kdf: "PBKDF2-SHA256",
      iterations,
      salt: bytesToBase64(salt),
      recoverySalt: bytesToBase64(recoverySalt),
      keyVersion: nextVersion,
      verifier,
      recoveryVerifier,
      wrappedRecoveryKey,
      wrappedWorkspaceDeks,
    },
    newRecoveryKey,
    kek,
    recoveryKek,
  };
}

/** Rotates a single workspace's random 256-bit DEK so all documents in that workspace can be re-encrypted cleanly. */
export async function rotateWorkspaceDek(params: {
  uid: string;
  keyring: VaultKeyringRecord;
  workspaceId: string;
  kek: CryptoKey;
  recoveryKek: CryptoKey;
}): Promise<{
  newDek: CryptoKey;
  keyring: VaultKeyringRecord;
  newDekVersion: number;
}> {
  const currentDekVersion =
    params.keyring.wrappedWorkspaceDeks[params.workspaceId]?.keyVersion ?? 1;
  const newDekVersion = currentDekVersion + 1;
  const newDek = await generateWorkspaceDek();
  const wrapped = await wrapWorkspaceDek(
    newDek,
    params.kek,
    params.recoveryKek,
    buildDekWrapAad(params.uid, params.workspaceId),
    newDekVersion
  );

  return {
    newDek,
    newDekVersion,
    keyring: {
      ...params.keyring,
      wrappedWorkspaceDeks: {
        ...params.keyring.wrappedWorkspaceDeks,
        [params.workspaceId]: wrapped,
      },
    },
  };
}

/** Generates and wraps a fresh DEK for a newly created workspace without rotating existing keys. */
export async function provisionWorkspaceDek(params: {
  uid: string;
  keyring: VaultKeyringRecord;
  workspaceId: string;
  kek: CryptoKey;
  recoveryKek: CryptoKey;
}): Promise<{
  dek: CryptoKey;
  keyring: VaultKeyringRecord;
}> {
  const dek = await generateWorkspaceDek();
  const wrapped = await wrapWorkspaceDek(
    dek,
    params.kek,
    params.recoveryKek,
    buildDekWrapAad(params.uid, params.workspaceId),
    1
  );
  return {
    dek,
    keyring: {
      ...params.keyring,
      wrappedWorkspaceDeks: {
        ...params.keyring.wrappedWorkspaceDeks,
        [params.workspaceId]: wrapped,
      },
    },
  };
}
