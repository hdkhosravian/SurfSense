import type {
  AuditChainVerificationResult,
  SecurityAuditEvent,
  SecurityAuditEventType,
  SecurityAuditSeverity,
} from "./types";

export const AUDIT_GENESIS_HASH = "0".repeat(64);

const encoder = new TextEncoder();

function bytesToHex(bytes: Uint8Array): string {
  let hex = "";
  for (let i = 0; i < bytes.length; i += 1) {
    hex += bytes[i].toString(16).padStart(2, "0");
  }
  return hex;
}

function canonicalSortJsonValue(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(canonicalSortJsonValue);
  }
  if (value !== null && typeof value === "object") {
    const sorted: Record<string, unknown> = {};
    for (const key of Object.keys(value as Record<string, unknown>).sort()) {
      sorted[key] = canonicalSortJsonValue((value as Record<string, unknown>)[key]);
    }
    return sorted;
  }
  return value;
}

/**
 * Computes a deterministic SHA-256 hash matching backend `compute_audit_entry_hash` (lenz-audit-v2).
 * Uses compact, recursively key-sorted JSON identical to Python `json.dumps(..., sort_keys=True, separators=(",", ":"))`.
 */
export async function computeBackendAuditEventHash(params: {
  prevHash: string;
  ownerId: string;
  actorUid: string;
  workspaceId: string | null;
  action: string;
  severity: string;
  details?: Record<string, unknown>;
}): Promise<string> {
  const payload = canonicalSortJsonValue({
    v: "lenz-audit-v2",
    prev: params.prevHash,
    owner: params.ownerId,
    actor: params.actorUid,
    ws: params.workspaceId ?? null,
    action: params.action,
    severity: params.severity,
    details: params.details ?? {},
  });
  const canonical = JSON.stringify(payload);
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    encoder.encode(canonical)
  );
  return bytesToHex(new Uint8Array(digest));
}

/** Computes a deterministic SHA-256 hash linking an audit event to its predecessor (client v1 format). */
export async function computeAuditEventHash(params: {
  ownerId: string;
  prevHash: string;
  eventType: SecurityAuditEventType;
  severity: SecurityAuditSeverity;
  summary: string;
  clientTimestampIso: string;
}): Promise<string> {
  const canonical = [
    "lenz-audit-v1",
    params.ownerId,
    params.prevHash,
    params.eventType,
    params.severity,
    params.summary,
    params.clientTimestampIso,
  ].join("|");
  const digest = await globalThis.crypto.subtle.digest(
    "SHA-256",
    encoder.encode(canonical)
  );
  return bytesToHex(new Uint8Array(digest));
}

export interface VerifiableBackendAuditEvent {
  id: string;
  ownerId: string;
  workspaceId?: string | null;
  actorUid: string;
  action: string;
  severity: string;
  details?: Record<string, unknown>;
  prevHash: string;
  entryHash: string;
  hashVersion?: "lenz-audit-v2";
}

function isBackendV2Event(
  ev: SecurityAuditEvent | VerifiableBackendAuditEvent
): ev is VerifiableBackendAuditEvent {
  return (
    "entryHash" in ev &&
    "action" in ev &&
    "actorUid" in ev &&
    typeof ev.entryHash === "string"
  );
}

/**
 * Verifies cryptographic continuity and integrity of an ordered (oldest-to-newest) list of audit events.
 * Supports both client-side `lenz-audit-v1` events and server-side `lenz-audit-v2` events.
 */
export async function verifyAuditChain(
  chronologicalEvents: Array<SecurityAuditEvent | VerifiableBackendAuditEvent>
): Promise<AuditChainVerificationResult> {
  if (chronologicalEvents.length === 0) {
    return { valid: true, checkedCount: 0 };
  }

  for (let i = 0; i < chronologicalEvents.length; i += 1) {
    const ev = chronologicalEvents[i];
    const currentHash = isBackendV2Event(ev) ? ev.entryHash : ev.eventHash;

    if (i > 0) {
      const previous = chronologicalEvents[i - 1];
      const previousHash = isBackendV2Event(previous)
        ? previous.entryHash
        : previous.eventHash;
      if (ev.prevHash !== previousHash) {
        return {
          valid: false,
          checkedCount: i + 1,
          brokenAtIndex: i,
          brokenEventId: ev.id,
          reason: "گسستگی در پیوند هش بین دو رویداد متوالی شناسایی شد.",
        };
      }
    }

    const recomputed = isBackendV2Event(ev)
      ? await computeBackendAuditEventHash({
          prevHash: ev.prevHash,
          ownerId: ev.ownerId,
          actorUid: ev.actorUid,
          workspaceId: ev.workspaceId ?? null,
          action: ev.action,
          severity: ev.severity,
          details: ev.details,
        })
      : await computeAuditEventHash({
          ownerId: ev.ownerId,
          prevHash: ev.prevHash,
          eventType: ev.eventType,
          severity: ev.severity,
          summary: ev.summary,
          clientTimestampIso: ev.clientTimestampIso,
        });

    if (recomputed !== currentHash) {
      return {
        valid: false,
        checkedCount: i + 1,
        brokenAtIndex: i,
        brokenEventId: ev.id,
        reason: "تغییر غیرمجاز در محتوای رویداد ثبت‌شده شناسایی شد.",
      };
    }
  }

  return {
    valid: true,
    checkedCount: chronologicalEvents.length,
  };
}
