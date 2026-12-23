import type { ClientAuditEventType, SecurityAuditEvent } from "./types";

const CLIENT_LABELS: Record<ClientAuditEventType, string> = {
  vault_setup: "راه‌اندازی گاوصندوق",
  vault_unlock: "بازگشایی گاوصندوق",
  vault_unlock_failed: "تلاش ناموفق بازگشایی",
  vault_locked: "قفل گاوصندوق",
  passphrase_rotated: "چرخش عبارت عبور",
  dek_rotated: "چرخش کلید فضای کاری",
  global_dek_rotated: "چرخش کلید مخزن سراسری",
  recovery_exported: "مشاهده کلید بازیابی",
  step_up_verified: "تأیید هویت مجدد",
};

const SERVER_LABELS: Record<string, string> = {
  "access.grant.created": "اعطای دسترسی",
  "access.grant.updated": "تغییر دسترسی",
  "access.grant.revoked": "لغو دسترسی",
  "access.grant.accepted": "پذیرش دعوت",
  "access.grant.declined": "رد دعوت",
  "access.link.created": "ساخت لینک اشتراک",
  "access.link.redeemed": "استفاده از لینک اشتراک",
  "access.link.revoked": "ابطال لینک اشتراک",
  "vault.keyring.created": "ثبت کلیددان گاوصندوق",
  "vault.keyring.updated": "به‌روزرسانی کلیددان گاوصندوق",
  "vault.keyring.rotated": "جایگزینی کلیددان گاوصندوق",
  "vault.indexing_policy.updated": "تغییر نمایه‌سازی سرور",
  "settings.models.updated": "تغییر تنظیمات مدل‌ها",
  "settings.egress_host.created": "افزودن میزبان مجاز",
  "settings.egress_host.updated": "تغییر میزبان مجاز",
  "settings.egress_host.deleted": "حذف میزبان مجاز",
  "job_pack.installed": "نصب بسته کاری",
  "mcp.server.created": "افزودن سرور MCP",
  "mcp.tool.invoked": "اجرای ابزار MCP",
};

const ROLE_LABELS: Record<string, string> = { admin: "مدیر", editor: "ویرایشگر", viewer: "مشاهده‌گر" };
const TARGET_LABELS: Record<string, string> = { workspace: "فضای کاری", folder: "پوشه", document: "سند" };

export function auditEventLabel(event: SecurityAuditEvent): string {
  const clientType = event.action.replace(/^client\./, "") as ClientAuditEventType;
  return SERVER_LABELS[event.action] ?? CLIENT_LABELS[clientType] ?? event.action;
}

/** One line about the event. The server stores facts, not sentences, so the words are made here. */
export function auditEventSummary(event: SecurityAuditEvent): string {
  const details = event.details ?? {};
  if (typeof details.summary === "string") return details.summary;
  if (event.action === "vault.indexing_policy.updated") {
    const isOpen = details.vaultServerIndexingOptIn === true || details.vaultEnabled === false;
    return isOpen ? "نمایه‌سازی سرور روشن شد." : "نمایه‌سازی سرور خاموش شد.";
  }
  return [
    details.effect === "deny" ? "منع دسترسی" : ROLE_LABELS[String(details.role)],
    TARGET_LABELS[String(details.targetType)],
    details.host ?? details.toolName ?? details.name,
  ]
    .filter(Boolean)
    .join(" · ");
}
