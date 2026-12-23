import type { AuditChainVerificationResult, SecurityAuditEvent } from "./types";

export const AUDIT_GENESIS_HASH = "0".repeat(64);

function sortKeys(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(sortKeys);
  if (value === null || typeof value !== "object") return value;
  return Object.fromEntries(
    Object.entries(value)
      .sort(([a], [b]) => (a < b ? -1 : 1))
      .map(([key, item]) => [key, sortKeys(item)])
  );
}

/** Must give the same hash as `compute_audit_entry_hash` in backend/vault/router.py. */
export async function computeAuditEntryHash(
  event: Pick<
    SecurityAuditEvent,
    "prevHash" | "ownerId" | "actorUid" | "workspaceId" | "action" | "severity" | "details"
  >
): Promise<string> {
  const canonical = JSON.stringify(
    sortKeys({
      v: "lenz-audit-v2",
      prev: event.prevHash,
      owner: event.ownerId,
      actor: event.actorUid,
      ws: event.workspaceId,
      action: event.action,
      severity: event.severity,
      details: event.details ?? {},
    })
  );
  const digest = await globalThis.crypto.subtle.digest("SHA-256", new TextEncoder().encode(canonical));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

/**
 * Check that each event has its own hash and names the event before it.
 * Takes events newest first, as the server sends them. The oldest one may follow events that are not in the list.
 */
export async function verifyAuditChain(
  newestFirst: SecurityAuditEvent[]
): Promise<AuditChainVerificationResult> {
  const events = [...newestFirst].reverse();
  for (const [index, event] of events.entries()) {
    const broken = (reason: string): AuditChainVerificationResult => ({
      valid: false,
      checkedCount: index + 1,
      brokenEventId: event.id,
      reason,
    });
    if (index > 0 && event.prevHash !== events[index - 1].entryHash) {
      return broken("پیوند هش بین دو رویداد متوالی گسسته است.");
    }
    if ((await computeAuditEntryHash(event)) !== event.entryHash) {
      return broken("محتوای یکی از رویدادهای ثبت‌شده تغییر کرده است.");
    }
  }
  return { valid: true, checkedCount: events.length };
}
