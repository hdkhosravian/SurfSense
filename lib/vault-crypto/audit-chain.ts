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

/** Computes a deterministic SHA-256 hash linking an audit event to its predecessor. */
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

/**
 * Verifies cryptographic continuity and integrity of an ordered (oldest-to-newest) list of audit events.
 * Detects any modified summary/eventType/timestamp or deleted/reordered intermediate entry.
 */
export async function verifyAuditChain(
  chronologicalEvents: SecurityAuditEvent[]
): Promise<AuditChainVerificationResult> {
  if (chronologicalEvents.length === 0) {
    return { valid: true, checkedCount: 0 };
  }

  for (let i = 0; i < chronologicalEvents.length; i += 1) {
    const ev = chronologicalEvents[i];
    if (i > 0) {
      const previous = chronologicalEvents[i - 1];
      if (ev.prevHash !== previous.eventHash) {
        return {
          valid: false,
          checkedCount: i + 1,
          brokenAtIndex: i,
          brokenEventId: ev.id,
          reason: "گسستگی در پیوند هش بین دو رویداد متوالی شناسایی شد.",
        };
      }
    }

    const recomputed = await computeAuditEventHash({
      ownerId: ev.ownerId,
      prevHash: ev.prevHash,
      eventType: ev.eventType,
      severity: ev.severity,
      summary: ev.summary,
      clientTimestampIso: ev.clientTimestampIso,
    });

    if (recomputed !== ev.eventHash) {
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
