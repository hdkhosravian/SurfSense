"use client";

import {
  collection,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "@/lib/firebase/client";
import {
  handleFirestoreError,
  OperationType,
} from "@/lib/firebase/firestore-errors";
import {
  AUDIT_GENESIS_HASH,
  computeAuditEventHash,
} from "@/lib/vault-crypto/audit-chain";
import type {
  SecurityAuditEvent,
  SecurityAuditEventType,
  SecurityAuditSeverity,
  VaultKeyringRecord,
} from "@/lib/vault-crypto/types";

const LOCAL_KEYRING_STORAGE_KEY = "lenz-vault-keyring-local-v1";
const LOCAL_AUDIT_STORAGE_KEY = "lenz-audit-logs-local-v1";

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      out[k] = v;
    }
  }
  return out as T;
}

function generateEventId(): string {
  const bytes = new Uint8Array(6);
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  }
  const suffix = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return `ev_${Date.now()}_${suffix}`;
}

/** Loads the owner's zero-knowledge keyring from Firestore, or null if not yet initialized. */
export async function loadVaultKeyringFromFirestore(
  uid: string
): Promise<VaultKeyringRecord | null> {
  const path = `users/${uid}/vault/keyring`;
  try {
    const snap = await getDoc(doc(db, "users", uid, "vault", "keyring"));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      kdf: "PBKDF2-SHA256",
      iterations: Number(data.iterations),
      salt: String(data.salt),
      recoverySalt: String(data.recoverySalt),
      keyVersion: Number(data.keyVersion ?? 1),
      verifier: data.verifier,
      recoveryVerifier: data.recoveryVerifier,
      wrappedRecoveryKey: data.wrappedRecoveryKey,
      wrappedWorkspaceDeks: data.wrappedWorkspaceDeks ?? {},
      idleTimeoutMinutes: Number(data.idleTimeoutMinutes ?? 15),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

/** Persists the zero-knowledge keyring to Firestore while preserving immutable ownerId and createdAt. */
export async function saveVaultKeyringToFirestore(
  uid: string,
  keyring: VaultKeyringRecord,
  knownExists: boolean
): Promise<void> {
  const path = `users/${uid}/vault/keyring`;
  const ref = doc(db, "users", uid, "vault", "keyring");
  let exists = knownExists;
  if (!exists) {
    try {
      const snap = await getDoc(ref);
      exists = snap.exists();
    } catch {
      exists = false;
    }
  }

  const mutable = stripUndefined({
    kdf: keyring.kdf,
    iterations: keyring.iterations,
    salt: keyring.salt,
    recoverySalt: keyring.recoverySalt,
    keyVersion: keyring.keyVersion,
    verifier: keyring.verifier,
    recoveryVerifier: keyring.recoveryVerifier,
    wrappedRecoveryKey: keyring.wrappedRecoveryKey,
    wrappedWorkspaceDeks: keyring.wrappedWorkspaceDeks,
    idleTimeoutMinutes: keyring.idleTimeoutMinutes,
    updatedAt: serverTimestamp(),
  });

  try {
    if (exists) {
      await setDoc(ref, mutable, { merge: true });
    } else {
      await setDoc(ref, {
        ownerId: uid,
        ...mutable,
        createdAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

/** Loads owner-scoped security audit logs in chronological order (oldest -> newest) without composite indexes. */
export async function loadSecurityAuditEvents(
  uid: string,
  maxCount = 60
): Promise<SecurityAuditEvent[]> {
  const path = `users/${uid}/securityAuditLogs`;
  try {
    const q = query(
      collection(db, path),
      where("ownerId", "==", uid),
      limit(Math.min(Math.max(1, maxCount), 100))
    );
    const snap = await getDocs(q);
    const events: SecurityAuditEvent[] = snap.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id ?? d.id),
        ownerId: String(data.ownerId ?? uid),
        eventType: data.eventType as SecurityAuditEventType,
        severity: (data.severity ?? "info") as SecurityAuditSeverity,
        summary: String(data.summary ?? ""),
        prevHash: String(data.prevHash ?? AUDIT_GENESIS_HASH),
        eventHash: String(data.eventHash ?? ""),
        clientTimestampIso: String(data.clientTimestampIso ?? ""),
      };
    });
    events.sort((a, b) =>
      a.clientTimestampIso.localeCompare(b.clientTimestampIso) ||
      a.id.localeCompare(b.id)
    );
    return events;
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

/** Appends a SHA-256 hash-chained immutable security audit event to Firestore. */
export async function appendSecurityAuditEvent(
  uid: string,
  params: {
    eventType: SecurityAuditEventType;
    severity: SecurityAuditSeverity;
    summary: string;
    lastHashHint?: string;
  }
): Promise<SecurityAuditEvent> {
  const id = generateEventId();
  const path = `users/${uid}/securityAuditLogs/${id}`;
  let prevHash = params.lastHashHint;

  if (!prevHash) {
    try {
      const existing = await loadSecurityAuditEvents(uid, 60);
      prevHash =
        existing.length > 0
          ? existing[existing.length - 1].eventHash
          : AUDIT_GENESIS_HASH;
    } catch {
      prevHash = AUDIT_GENESIS_HASH;
    }
  }

  const summary = params.summary.trim().slice(0, 400) || params.eventType;
  const clientTimestampIso = new Date().toISOString();
  const eventHash = await computeAuditEventHash({
    ownerId: uid,
    prevHash,
    eventType: params.eventType,
    severity: params.severity,
    summary,
    clientTimestampIso,
  });

  const record: SecurityAuditEvent = {
    id,
    ownerId: uid,
    eventType: params.eventType,
    severity: params.severity,
    summary,
    prevHash,
    eventHash,
    clientTimestampIso,
  };

  try {
    await setDoc(doc(db, "users", uid, "securityAuditLogs", id), {
      ...record,
      createdAt: serverTimestamp(),
    });
    return record;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

/** Local-mode vault keyring persistence for privacy-first local researchers without cloud sign-in. */
export function loadLocalVaultKeyring(): VaultKeyringRecord | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(LOCAL_KEYRING_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as VaultKeyringRecord;
    if (!parsed || parsed.kdf !== "PBKDF2-SHA256" || !parsed.salt || !parsed.verifier) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveLocalVaultKeyring(keyring: VaultKeyringRecord): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LOCAL_KEYRING_STORAGE_KEY, JSON.stringify(keyring));
  } catch {
    // Ignore quota errors
  }
}

export function loadLocalAuditEvents(): SecurityAuditEvent[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(LOCAL_AUDIT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as SecurityAuditEvent[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function appendLocalAuditEvent(
  ownerId: string,
  params: {
    eventType: SecurityAuditEventType;
    severity: SecurityAuditSeverity;
    summary: string;
  }
): Promise<SecurityAuditEvent> {
  const existing = loadLocalAuditEvents();
  const prevHash =
    existing.length > 0
      ? existing[existing.length - 1].eventHash
      : AUDIT_GENESIS_HASH;
  const id = generateEventId();
  const summary = params.summary.trim().slice(0, 400) || params.eventType;
  const clientTimestampIso = new Date().toISOString();
  const eventHash = await computeAuditEventHash({
    ownerId,
    prevHash,
    eventType: params.eventType,
    severity: params.severity,
    summary,
    clientTimestampIso,
  });

  const record: SecurityAuditEvent = {
    id,
    ownerId,
    eventType: params.eventType,
    severity: params.severity,
    summary,
    prevHash,
    eventHash,
    clientTimestampIso,
  };

  if (typeof window !== "undefined") {
    try {
      const next = [...existing, record].slice(-100);
      window.localStorage.setItem(LOCAL_AUDIT_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  return record;
}
