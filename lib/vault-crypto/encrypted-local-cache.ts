import { decryptJsonWithDek, encryptJsonWithDek, isEncryptedEnvelope } from "./envelope";
import type { EncryptedEnvelope } from "./types";

interface EncryptedCacheRecord {
  __lenzEncryptedCache: 1;
  uid: string;
  envelope: EncryptedEnvelope;
}

function buildLocalCacheAad(uid: string, storageKey: string): string {
  return `lenz:local-cache:v1:${uid}:${storageKey}`;
}

export function isEncryptedLocalCacheString(raw: string | null): boolean {
  if (!raw) return false;
  try {
    const parsed = JSON.parse(raw) as Partial<EncryptedCacheRecord>;
    return (
      parsed.__lenzEncryptedCache === 1 &&
      typeof parsed.uid === "string" &&
      isEncryptedEnvelope(parsed.envelope)
    );
  } catch {
    return false;
  }
}

/** Encrypts sensitive local workspace snapshot with AES-256-GCM before storing in localStorage. */
export async function encryptLocalCachePayload<T>(params: {
  uid: string;
  storageKey: string;
  cacheDek: CryptoKey;
  payload: T;
  keyVersion: number;
}): Promise<string> {
  const envelope = await encryptJsonWithDek(
    params.cacheDek,
    params.payload,
    buildLocalCacheAad(params.uid, params.storageKey),
    params.keyVersion
  );
  const wrapped: EncryptedCacheRecord = {
    __lenzEncryptedCache: 1,
    uid: params.uid,
    envelope,
  };
  return JSON.stringify(wrapped);
}

/** Decrypts an AES-256-GCM encrypted localStorage snapshot; returns null if wrong user or tampered. */
export async function decryptLocalCachePayload<T>(params: {
  uid: string;
  storageKey: string;
  cacheDek: CryptoKey;
  raw: string;
}): Promise<T | null> {
  try {
    const parsed = JSON.parse(params.raw) as Partial<EncryptedCacheRecord>;
    if (
      parsed.__lenzEncryptedCache !== 1 ||
      parsed.uid !== params.uid ||
      !isEncryptedEnvelope(parsed.envelope)
    ) {
      return null;
    }
    return await decryptJsonWithDek<T>(
      params.cacheDek,
      parsed.envelope,
      buildLocalCacheAad(params.uid, params.storageKey)
    );
  } catch {
    return null;
  }
}
