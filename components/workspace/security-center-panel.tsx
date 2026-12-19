"use client";

import React, { useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Eraser,
  KeyRound,
  Loader2,
  Lock,
  LogIn,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import {
  type IdleTimeoutOption,
  useVault,
} from "@/components/providers/vault-provider";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { v2Client } from "@/lib/v2-client";
import { toPersianDigits } from "@/lib/research-engine";
import { evaluatePassphraseStrength } from "@/lib/vault-crypto/envelope";
import {
  type PiiCategory,
  redactPiiForServerIndexing,
} from "@/lib/vault-crypto/pii-redactor";
import type { SecurityAuditEventType } from "@/lib/vault-crypto/types";

interface SecurityCenterPanelProps {
  activeWorkspaceId: string;
  activeWorkspaceName: string;
  onRotateActiveWorkspaceDek: () => Promise<boolean>;
  onRotateGlobalLibraryDek?: () => Promise<boolean>;
  onWipeEncryptedLocalCache: () => Promise<void>;
}

const PII_CATEGORY_LABELS: Record<PiiCategory, string> = {
  iran_national_id: "کد ملی",
  iran_sheba: "شماره شبا",
  bank_card: "کارت بانکی",
  iran_mobile: "شماره موبایل",
  iran_landline: "تلفن ثابت",
  email: "ایمیل",
  medical_record_number: "شماره پرونده پزشکی",
  tagged_person_name: "نام شخص",
};

const VAULT_OPT_IN_STORAGE_KEY = "lenz_vault_opt_in_by_ws_v1";

function loadPersistedOptInMap(): Record<string, boolean> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(VAULT_OPT_IN_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === "object" ? (parsed as Record<string, boolean>) : {};
  } catch {
    return {};
  }
}

const PII_TEST_PRESETS: Array<{ id: string; label: string; text: string }> = [
  {
    id: "medical",
    label: "نمونه پزشکی",
    text: "بیمار: سارا محمدی · کد ملی: ۰۰۱۳۵۲۰۸۴۹ · پرونده پزشکی: MRN-88412 · موبایل: ۰۹۱۲۳۴۵۶۷۸۹ · هزینه درمان: ۱۵۰۰۰۰۰۰ ریال",
  },
  {
    id: "banking",
    label: "نمونه بانکی",
    text: "مشتری: رضا کریمی · شبا: IR820540102680020817909002 · کارت: ۶۰۳۷-۹۹۷۱-۱۲۳۴-۵۶۷۸ · مبلغ واریز: ۴۲۰ میلیون ریال",
  },
  {
    id: "contract",
    label: "نمونه قراردادی",
    text: "نماینده: مریم حسینی · ایمیل: m.hosseini@example.ir · موبایل: ۰۹۳۵۷۶۵۴۳۲۱ · سقف جریمه تأخیر: ۵ درصد مبلغ کل قرارداد",
  },
];

type AuditFilter = "all" | "auth" | "crypto" | "warnings";

const IDLE_OPTIONS: Array<{ value: IdleTimeoutOption; label: string }> = [
  { value: 5, label: "۵ دقیقه" },
  { value: 15, label: "۱۵ دقیقه" },
  { value: 30, label: "۳۰ دقیقه" },
  { value: 60, label: "۶۰ دقیقه" },
];

const EVENT_TYPE_LABELS: Record<SecurityAuditEventType, string> = {
  sign_in: "ورود به حساب",
  sign_out: "خروج از حساب",
  vault_setup: "راه‌اندازی گاوصندوق",
  vault_unlock: "بازگشایی گاوصندوق",
  vault_unlock_failed: "تلاش ناموفق بازگشایی",
  vault_locked: "قفل گاوصندوق",
  passphrase_rotated: "چرخش عبارت عبور",
  dek_rotated: "چرخش کلید فضای کاری",
  recovery_exported: "مشاهده کلید بازیابی",
  step_up_verified: "تأیید هویت مجدد",
  workspace_deleted: "حذف فضای کاری",
  local_cache_wiped: "پاک‌سازی حافظه محلی",
  global_folder_policy_changed: "تغییر سیاست پوشه سراسری",
  global_file_uploaded: "بارگذاری سند سراسری",
  global_file_trashed: "انتقال سند سراسری به سطل بازیافت",
  global_file_restored: "بازیابی از سطل بازیافت سراسری",
  global_file_purged: "حذف دائمی از مخزن سراسری",
  global_dek_rotated: "چرخش کلید مخزن سراسری",
  workspace_global_toggle: "تغییر اتصال مخزن سراسری",
  access_granted: "اعطای دسترسی جدید",
  access_role_changed: "تغییر نقش همکار",
  access_override_set: "ثبت استثنای پوشه یا سند",
  access_revoked: "لغو دسترسی همکار",
  share_link_created: "ایجاد لینک اشتراک‌گذاری",
  share_link_redeemed: "فعال‌سازی لینک اشتراک‌گذاری",
  share_link_revoked: "لغو لینک اشتراک‌گذاری",
};

export function formatPersianTimestamp(iso: string): string {
  try {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return iso;
    const formatted = new Intl.DateTimeFormat("fa-IR-u-ca-persian", {
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    }).format(d);
    return toPersianDigits(formatted.replace(/,\s*/g, " · "));
  } catch {
    return iso;
  }
}

function downloadRecoveryKeyTxt(key: string, label: string) {
  const content = [
    "Lenz Research — Zero-Knowledge Vault Recovery Key",
    `Identity: ${label}`,
    `Exported At (UTC): ${new Date().toISOString()}`,
    "",
    `RECOVERY KEY: ${key}`,
  ].join("\n");
  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "lenz-vault-recovery-key.txt";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function SecurityCenterPanel({
  activeWorkspaceId,
  activeWorkspaceName,
  onRotateActiveWorkspaceDek,
  onRotateGlobalLibraryDek,
  onWipeEncryptedLocalCache,
}: SecurityCenterPanelProps) {
  const {
    user,
    authBusy,
    sessionAuthTimeSec,
    logoutAll,
  } = useAuth();
  const vault = useVault();

  const [newPassphrase, setNewPassphrase] = useState("");
  const [confirmPassphrase, setConfirmPassphrase] = useState("");
  const [rotateError, setRotateError] = useState<string | null>(null);
  const [isRotatingPassphrase, setIsRotatingPassphrase] = useState(false);
  const [isRotatingDek, setIsRotatingDek] = useState(false);
  const [isRotatingGlobalDek, setIsRotatingGlobalDek] = useState(false);
  const [revealedRecoveryKey, setRevealedRecoveryKey] = useState<string | null>(
    null
  );
  const [copiedKey, setCopiedKey] = useState(false);
  const [copiedRedacted, setCopiedRedacted] = useState(false);
  const [auditFilter, setAuditFilter] = useState<AuditFilter>("all");
  const [isVerifyingChain, setIsVerifyingChain] = useState(false);
  const [optInByWorkspace, setOptInByWorkspace] = useState<Record<string, boolean>>(
    () => loadPersistedOptInMap()
  );
  const [isUpdatingIndexingPolicy, setIsUpdatingIndexingPolicy] = useState(false);
  const [piiSampleInput, setPiiSampleInput] = useState(PII_TEST_PRESETS[0].text);
  const vaultServerOptIn = Boolean(optInByWorkspace[activeWorkspaceId]);

  const updateOptInByWorkspace = (workspaceId: string, enabled: boolean) => {
    setOptInByWorkspace((prev) => {
      const next = { ...prev, [workspaceId]: enabled };
      try {
        window.localStorage.setItem(VAULT_OPT_IN_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };
  const piiPreview = useMemo(
    () => redactPiiForServerIndexing(piiSampleInput),
    [piiSampleInput]
  );

  const strength = useMemo(
    () => evaluatePassphraseStrength(newPassphrase),
    [newPassphrase]
  );

  const sessionFreshness = useMemo(() => {
    if (!sessionAuthTimeSec) return null;
    const ageMin = Math.max(
      0,
      Math.floor((Date.now() / 1000 - sessionAuthTimeSec) / 60)
    );
    return {
      isFresh: ageMin < 5,
      ageMin,
      formattedTime: formatPersianTimestamp(
        new Date(sessionAuthTimeSec * 1000).toISOString()
      ),
    };
  }, [sessionAuthTimeSec]);

  const filteredAuditEvents = useMemo(() => {
    const newestFirst = [...vault.auditEvents].reverse();
    if (auditFilter === "all") return newestFirst;
    if (auditFilter === "warnings") {
      return newestFirst.filter(
        (e) => e.severity === "warning" || e.severity === "critical"
      );
    }
    if (auditFilter === "auth") {
      return newestFirst.filter((e) =>
        ["sign_in", "sign_out", "step_up_verified", "vault_locked"].includes(
          e.eventType
        )
      );
    }
    return newestFirst.filter((e) =>
      [
        "vault_setup",
        "vault_unlock",
        "vault_unlock_failed",
        "passphrase_rotated",
        "dek_rotated",
        "recovery_exported",
        "local_cache_wiped",
      ].includes(e.eventType)
    );
  }, [vault.auditEvents, auditFilter]);

  const handleRotatePassphrase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!strength.valid) {
      setRotateError(
        strength.issues[0] ?? "عبارت عبور جدید الزامات امنیتی را برآورده نمی‌کند."
      );
      return;
    }
    if (newPassphrase !== confirmPassphrase) {
      setRotateError("عبارت عبور جدید و تکرار آن یکسان نیستند.");
      return;
    }
    setRotateError(null);
    setIsRotatingPassphrase(true);
    try {
      const nextRecovery = await vault.rotatePassphrase(newPassphrase);
      setNewPassphrase("");
      setConfirmPassphrase("");
      setRevealedRecoveryKey(nextRecovery);
      toast.success(
        "عبارت عبور گاوصندوق چرخش یافت؛ لطفاً کلید بازیابی جدید را ذخیره کنید."
      );
    } catch (err) {
      setRotateError(
        err instanceof Error ? err.message : "چرخش عبارت عبور انجام نشد."
      );
    } finally {
      setIsRotatingPassphrase(false);
    }
  };

  const handleRevealRecovery = async () => {
    const key = await vault.revealRecoveryKey();
    if (key) {
      setRevealedRecoveryKey(key);
      setCopiedKey(false);
      toast.success("کلید بازیابی پس از تأیید هویت مجدد نمایش داده شد.");
    } else if (vault.status === "unlocked") {
      toast.info("برای مشاهده کلید بازیابی، تأیید هویت مجدد لازم است.");
    }
  };

  const handleVerifyChain = async () => {
    setIsVerifyingChain(true);
    try {
      const res = await vault.verifyAuditLogsIntegrity();
      if (res.valid) {
        toast.success(
          `زنجیره هش SHA-256 برای ${toPersianDigits(res.checkedCount)} رویداد بدون دست‌کاری تأیید شد.`
        );
      } else {
        toast.error(res.reason ?? "ناهماهنگی در زنجیره هش شناسایی شد.");
      }
    } finally {
      setIsVerifyingChain(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* 1. Zero-Knowledge Vault Posture */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-primary/10 p-2.5 text-primary shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h2 className="text-base font-bold text-foreground">
                گاوصندوق رمزنگاری صفر-دانش{" "}
                <span dir="ltr" className="inline-block">
                  (Zero-Knowledge Envelope)
                </span>
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
                {vault.status === "unlocked"
                  ? "رمزنگاری سرتاسری فعال است؛ اسناد، جداول، فکت‌های عددی، گفت‌وگوها و حافظه محلی مرورگر با کلید اختصاصی هر فضای کاری رمزنگاری می‌شوند."
                  : "با فعال‌سازی گاوصندوق صفر-دانش، کلیدهای AES-256-GCM تنها در حافظه موقت مرورگر شما مشتق می‌شوند و هیچ سروری به متن اسناد دسترسی نخواهد داشت."}
              </p>
              <p className="text-[11px] text-muted-foreground pt-1 persian-nums">
                وضعیت:{" "}
                <strong
                  className={
                    vault.status === "unlocked"
                      ? "text-emerald-700 dark:text-emerald-400"
                      : "text-foreground"
                  }
                >
                  {vault.status === "unlocked"
                    ? "فعال و بازگشایی‌شده"
                    : vault.status === "locked"
                      ? "قفل‌شده"
                      : "غیرفعال"}
                </strong>
                {" · "}
                الگوریتم: AES-256-GCM · PBKDF2-SHA256 (۶۰۰٬۰۰۰ تکرار)
                {vault.keyVersion > 0 && (
                  <>
                    {" · "}نسخه کلید: {toPersianDigits(vault.keyVersion)}
                  </>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {vault.status === "uninitialized" ? (
              <Button
                type="button"
                size="sm"
                className="min-h-10"
                onClick={vault.openSetupDialog}
              >
                <KeyRound className="h-4 w-4" />
                <span>فعال‌سازی گاوصندوق</span>
              </Button>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10"
                onClick={() => {
                  vault.lockVault("manual");
                  toast.info("گاوصندوق قفل شد و کلیدها از حافظه پاک شدند.");
                }}
              >
                <Lock className="h-4 w-4" />
                <span>قفل فوری گاوصندوق</span>
              </Button>
            )}
          </div>
        </div>

        {vault.needsPassphraseResetAfterRecovery && (
          <div
            role="alert"
            className="rounded-xl border border-saffron/40 bg-saffron/10 px-4 py-3 text-xs text-foreground flex items-center gap-2"
          >
            <ShieldAlert className="h-4 w-4 text-saffron shrink-0" />
            <span>
              گاوصندوق با کلید بازیابی باز شده است. برای امنیت کامل و امکان چرخش
              کلید فضاهای کاری، لطفاً در بخش زیر یک عبارت عبور جدید تنظیم کنید.
            </span>
          </div>
        )}
      </section>

      {/* 1.5 Opt-In Server Indexing + Browser-Local PII/PHI Redaction for Vault */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
          <div className="space-y-1">
            <h3 className="text-sm font-bold text-foreground">
              نمایه‌سازی اختیاری سرور{" "}
              <span dir="ltr" className="inline-block">
                (Qdrant)
              </span>{" "}
              با حذف محلی اطلاعات هویتی{" "}
              <span dir="ltr" className="inline-block">
                (PII / PHI)
              </span>
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
              فضای کاری فعال:{" "}
              <strong className="text-foreground">{activeWorkspaceName}</strong>.
              به‌طور پیش‌فرض خاموش است و در حالت گاوصندوق صفر-دانش هیچ متنی به
              موتور برداری سرور ارسال نمی‌شود. در صورت فعال‌سازی، پیش از ارسال
              متن، کد ملی (Mod-11)، شماره شبا، کارت بانکی، موبایل، ایمیل، شماره
              پرونده پزشکی و نام افراد به‌صورت قطعی در مرورگر شما سانسور می‌شود.
            </p>
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 rounded-xl bg-background/70 border border-border px-3.5 py-2.5">
            <span className="text-xs font-semibold text-foreground whitespace-nowrap">
              {vaultServerOptIn ? "فعال (سانسور محلی اجباری)" : "خاموش (صفر-دانش کامل)"}
            </span>
            <Switch
              checked={vaultServerOptIn}
              disabled={isUpdatingIndexingPolicy}
              aria-label="فعال‌سازی نمایه‌سازی سرور با حذف محلی PII"
              onCheckedChange={async (nextChecked) => {
                updateOptInByWorkspace(activeWorkspaceId, nextChecked);
                if (!user) {
                  toast.info(
                    nextChecked
                      ? "سیاست حذف محلی PII به‌صورت محلی فعال شد (پس از ورود و اتصال به بک‌اند همگام می‌شود)."
                      : "سیاست صفر-دانش کامل فعال شد."
                  );
                  return;
                }
                setIsUpdatingIndexingPolicy(true);
                try {
                  await v2Client.updateVaultIndexingPolicy(activeWorkspaceId, {
                    vaultServerIndexingOptIn: nextChecked,
                    piiRedactionMode: nextChecked ? "local_strict" : "none",
                  });
                  toast.success(
                    nextChecked
                      ? `نمایه‌سازی سرور با حذف اجباری PII محلی برای «${activeWorkspaceName}» فعال شد.`
                      : `نمایه‌سازی سرور برای «${activeWorkspaceName}» غیرفعال شد و پاک‌سازی بردارهای Qdrant ثبت گردید.`
                  );
                } catch {
                  toast.info(
                    nextChecked
                      ? "سیاست حذف محلی PII به‌صورت محلی فعال شد (پس از اتصال به بک‌اند همگام می‌شود)."
                      : "سیاست صفر-دانش کامل فعال شد و بردارهای سرور پس از اتصال پاک‌سازی می‌شوند."
                  );
                } finally {
                  setIsUpdatingIndexingPolicy(false);
                }
              }}
            />
          </div>
        </div>

        {vaultServerOptIn && (
          <div
            role="status"
            className="rounded-xl border border-saffron/40 bg-saffron/10 px-3.5 py-2.5 text-xs text-foreground flex items-center gap-2"
          >
            <ShieldAlert className="h-4 w-4 text-saffron shrink-0" />
            <span>
              متن سانسورشده این فضای کاری برای جست‌وجوی سریع در Qdrant نمایه‌سازی
              می‌شود؛ با خاموش‌کردن این گزینه، کل بردارهای این فضای کاری بلافاصله
              از Qdrant پاک می‌شوند.
            </span>
          </div>
        )}

        <div className="border-t border-border pt-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="pii-redactor-preview"
              className="text-xs font-semibold text-foreground"
            >
              آزمایش زنده فیلتر سانسور محلی (پیش از ارسال به سرور)
            </label>
            <div className="flex flex-wrap items-center gap-1.5">
              {PII_TEST_PRESETS.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => {
                    setPiiSampleInput(preset.text);
                    setCopiedRedacted(false);
                  }}
                  className="min-h-8 rounded-lg border border-border bg-background px-2.5 text-[11px] font-medium text-muted-foreground hover:text-foreground hover:border-primary/40 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  {preset.label}
                </button>
              ))}
              {piiSampleInput.length > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    setPiiSampleInput("");
                    setCopiedRedacted(false);
                  }}
                  className="min-h-8 rounded-lg border border-border bg-background px-2.5 text-[11px] font-medium text-muted-foreground hover:text-foreground whitespace-nowrap shrink-0 cursor-pointer transition-colors"
                >
                  پاک کردن
                </button>
              )}
            </div>
          </div>
          <Input
            id="pii-redactor-preview"
            value={piiSampleInput}
            onChange={(e) => {
              setPiiSampleInput(e.target.value);
              setCopiedRedacted(false);
            }}
            placeholder="متن نمونه شامل کد ملی، موبایل، شبا یا شماره پرونده پزشکی وارد کنید..."
            className="text-xs"
          />
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2.5 rounded-lg border border-border/70 bg-background/60 px-3 py-2.5 text-xs text-muted-foreground leading-relaxed">
            <div className="space-y-1 min-w-0">
              <div>
                <span className="font-semibold text-foreground ml-1.5">خروجی امن:</span>
                <span>
                  {piiPreview.redactedText || "متنی برای آزمایش وارد نشده است."}
                </span>
              </div>
              <p className="text-[11px] text-muted-foreground persian-nums tabular-nums">
                <strong className="text-primary">
                  {toPersianDigits(piiPreview.replacementCount)} مورد حساس
                </strong>{" "}
                جایگزین شد
                {piiPreview.categoriesDetected.length > 0 && (
                  <>
                    {" · "}
                    {piiPreview.categoriesDetected
                      .map((cat) => PII_CATEGORY_LABELS[cat])
                      .join(" · ")}
                  </>
                )}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={!piiPreview.redactedText}
              className="shrink-0 whitespace-nowrap"
              onClick={() => {
                void navigator.clipboard
                  ?.writeText(piiPreview.redactedText)
                  .then(() => {
                    setCopiedRedacted(true);
                    toast.success("متن سانسورشده کپی شد.");
                  });
              }}
            >
              {copiedRedacted ? (
                <Check className="h-3.5 w-3.5 text-primary" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
              <span>{copiedRedacted ? "کپی شد" : "کپی خروجی"}</span>
            </Button>
          </div>
        </div>
      </section>

      {/* 2. Session Freshness, Idle Auto-Lock & Encrypted Local Cache */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3.5">
          <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
            <Clock className="h-4 w-4 text-primary" />
            <span>مهلت قفل خودکار عدم فعالیت</span>
          </h3>
          <p className="text-xs text-muted-foreground leading-relaxed">
            پس از این مدت بدون تعامل کاربر، کلیدهای رمزنگاری و داده‌های حساس از
            حافظه موقت مرورگر پاک و صفحه قفل می‌شود.
          </p>
          <div
            role="radiogroup"
            aria-label="مهلت قفل خودکار عدم فعالیت"
            className="grid grid-cols-4 gap-2"
          >
            {IDLE_OPTIONS.map((opt) => {
              const selected = vault.idleTimeoutMinutes === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => {
                    void vault.updateIdleTimeout(opt.value).then(() => {
                      toast.success(
                        `مهلت قفل خودکار روی ${opt.label} تنظیم شد.`
                      );
                    });
                  }}
                  className={`min-h-10 rounded-xl border px-2 py-2 text-xs font-medium cursor-pointer transition-colors persian-nums ${
                    selected
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3.5">
          <h3 className="text-sm font-bold text-foreground">
            نشست کاربری و حافظه نهان محلی
          </h3>
          {user ? (
            <div className="space-y-1 text-xs text-muted-foreground">
              <p className="text-foreground font-medium truncate" dir="ltr">
                {user.email}
              </p>
              <p className="persian-nums">
                تأیید ایمیل:{" "}
                <strong className="text-emerald-700 dark:text-emerald-400">
                  {user.emailVerified ? "تأییدشده" : "تأییدنشده"}
                </strong>
                {sessionFreshness && (
                  <>
                    {" · "}آخرین احراز هویت: {sessionFreshness.formattedTime}
                  </>
                )}
              </p>
            </div>
          ) : (
            <p className="text-xs text-muted-foreground leading-relaxed">
              اکنون در حالت محلی کار می‌کنید. با ورود از طریق گوگل، کلیددان
              رمزنگاری‌شده و زنجیره رویدادهای امنیتی در پایگاه داده اختصاصی شما
              همگام می‌شوند.
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {user && (
              <>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={authBusy}
                  onClick={() => {
                    void vault
                      .requestStepUp("تازه‌سازی نشست امنیتی")
                      .then((ok) => {
                        if (ok) toast.success("نشست امنیتی با موفقیت تازه‌سازی شد.");
                      });
                  }}
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>تازه‌سازی نشست امنیتی</span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={authBusy}
                  onClick={() => {
                    void logoutAll()
                      .then(() => toast.info("تمام نشست‌های فعال شما ابطال شدند."))
                      .catch(() => toast.error("ابطال نشست‌ها ناموفق بود."));
                  }}
                >
                  <LogIn className="h-3.5 w-3.5" />
                  <span>خروج از همه دستگاه‌ها</span>
                </Button>
              </>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void onWipeEncryptedLocalCache()}
            >
              <Eraser className="h-3.5 w-3.5" />
              <span>پاک‌سازی حافظه نهان محلی</span>
            </Button>
          </div>
        </section>
      </div>

      {/* 3. Key Rotation & Recovery Key Management */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-foreground">
              چرخش کلیدها و مدیریت کلید بازیابی
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              تمامی عملیات حساس چرخش کلید و نمایش کلید بازیابی نیازمند تأیید
              هویت مجدد هستند.
            </p>
          </div>
          {vault.status === "unlocked" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void handleRevealRecovery()}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>مشاهده کلید بازیابی</span>
            </Button>
          )}
        </div>

        <Separator />

        {vault.status !== "unlocked" ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-2">
            <p className="text-xs text-muted-foreground">
              برای استفاده از چرخش عبارت عبور، چرخش کلید اختصاصی فضای کاری و
              پشتیبان‌گیری کلید بازیابی، ابتدا گاوصندوق صفر-دانش را فعال کنید.
            </p>
            <Button
              type="button"
              size="sm"
              onClick={vault.openSetupDialog}
              className="shrink-0"
            >
              راه‌اندازی گاوصندوق
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Passphrase Rotation Form */}
            <form onSubmit={handleRotatePassphrase} className="space-y-3.5">
              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  چرخش عبارت عبور گاوصندوق
                </h3>
                <p className="text-xs text-muted-foreground mt-0.5">
                  کلیدهای همه فضاهای کاری با نمک (Salt) و عبارت عبور جدید
                  بازپوشانی می‌شوند و کلید بازیابی تازه صادر می‌گردد.
                </p>
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="rotate-passphrase-new"
                  className="text-xs font-medium text-foreground"
                >
                  عبارت عبور جدید (حداقل ۱۲ کاراکتر)
                </label>
                <Input
                  id="rotate-passphrase-new"
                  type="password"
                  autoComplete="new-password"
                  value={newPassphrase}
                  onChange={(e) => {
                    setNewPassphrase(e.target.value);
                    if (rotateError) setRotateError(null);
                  }}
                  placeholder="عبارت عبور قوی جدید را وارد کنید"
                />
                {newPassphrase.length > 0 && (
                  <p className="text-[11px] text-muted-foreground">
                    قدرت:{" "}
                    <strong className="text-foreground">{strength.label}</strong>
                    {strength.issues[0] ? ` · ${strength.issues[0]}` : ""}
                  </p>
                )}
              </div>
              <div className="space-y-1.5">
                <label
                  htmlFor="rotate-passphrase-confirm"
                  className="text-xs font-medium text-foreground"
                >
                  تکرار عبارت عبور جدید
                </label>
                <Input
                  id="rotate-passphrase-confirm"
                  type="password"
                  autoComplete="new-password"
                  value={confirmPassphrase}
                  onChange={(e) => {
                    setConfirmPassphrase(e.target.value);
                    if (rotateError) setRotateError(null);
                  }}
                  placeholder="تکرار عبارت عبور جدید"
                />
              </div>
              {rotateError && (
                <p role="alert" className="text-xs text-destructive">
                  {rotateError}
                </p>
              )}
              <Button
                type="submit"
                size="sm"
                disabled={
                  isRotatingPassphrase ||
                  !strength.valid ||
                  newPassphrase !== confirmPassphrase
                }
              >
                {isRotatingPassphrase ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>در حال چرخش کلیدها…</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="h-3.5 w-3.5" />
                    <span>چرخش عبارت عبور</span>
                  </>
                )}
              </Button>
            </form>

            {/* Active Workspace DEK Rotation + Recovery Key Display */}
            <div className="space-y-4">
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-foreground">
                  چرخش کلید اختصاصی فضای کاری{" "}
                  <span dir="ltr" className="inline-block">
                    (Workspace DEK)
                  </span>
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  فضای کاری فعال:{" "}
                  <strong className="text-foreground">
                    {activeWorkspaceName}
                  </strong>
                  . با چرخش DEK، یک کلید ۲۵۶ بیتی تصادفی جدید ساخته شده و اسناد
                  این فضای کاری مجدداً رمزنگاری می‌شوند.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={
                    isRotatingDek || vault.needsPassphraseResetAfterRecovery
                  }
                  onClick={async () => {
                    setIsRotatingDek(true);
                    try {
                      await onRotateActiveWorkspaceDek();
                    } finally {
                      setIsRotatingDek(false);
                    }
                  }}
                >
                  {isRotatingDek ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>در حال بازرمزنگاری فضای کاری…</span>
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" />
                      <span>چرخش کلید فضای کاری فعال</span>
                    </>
                  )}
                </Button>
              </div>

              {onRotateGlobalLibraryDek && (
                <div className="space-y-2 border-t border-border pt-3">
                  <h3 className="text-sm font-semibold text-foreground">
                    چرخش کلید اختصاصی مخزن سراسری{" "}
                    <span dir="ltr" className="inline-block">
                      (Global DEK)
                    </span>
                  </h3>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    کلید مستقل AES-256-GCM مخزن سراسری را بازتولید کرده و تمام اسناد مشترک سیستم را مجدداً رمزنگاری می‌کند.
                  </p>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={
                      isRotatingGlobalDek || vault.needsPassphraseResetAfterRecovery
                    }
                    onClick={async () => {
                      setIsRotatingGlobalDek(true);
                      try {
                        await onRotateGlobalLibraryDek();
                      } finally {
                        setIsRotatingGlobalDek(false);
                      }
                    }}
                  >
                    {isRotatingGlobalDek ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>در حال بازرمزنگاری مخزن سراسری…</span>
                      </>
                    ) : (
                      <>
                        <KeyRound className="h-3.5 w-3.5" />
                        <span>چرخش کلید مخزن سراسری</span>
                      </>
                    )}
                  </Button>
                </div>
              )}

              {revealedRecoveryKey && (
                <div className="rounded-xl border border-border bg-background/80 p-3.5 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground">
                      کلید بازیابی اضطراری فعال
                    </span>
                    <button
                      type="button"
                      onClick={() => setRevealedRecoveryKey(null)}
                      className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      پنهان‌کردن
                    </button>
                  </div>
                  <p
                    dir="ltr"
                    className="font-mono text-xs font-semibold text-foreground select-all leading-relaxed"
                  >
                    {revealedRecoveryKey.split("-").map((group, idx, arr) => (
                      <React.Fragment key={`${group}-${idx}`}>
                        <span className="whitespace-nowrap">
                          {group}
                          {idx < arr.length - 1 ? "-" : ""}
                        </span>
                        {idx < arr.length - 1 && <wbr />}
                      </React.Fragment>
                    ))}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        void navigator.clipboard
                          ?.writeText(revealedRecoveryKey)
                          .then(() => {
                            setCopiedKey(true);
                            toast.success("کلید بازیابی کپی شد.");
                          });
                      }}
                    >
                      {copiedKey ? (
                        <Check className="h-3.5 w-3.5 text-primary" />
                      ) : (
                        <Copy className="h-3.5 w-3.5" />
                      )}
                      <span>{copiedKey ? "کپی شد" : "کپی"}</span>
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        downloadRecoveryKeyTxt(
                          revealedRecoveryKey,
                          user?.email || "local"
                        );
                        toast.success("فایل پشتیبان کلید بازیابی دانلود شد.");
                      }}
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>دانلود (.txt)</span>
                    </Button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {/* 4. Tamper-Evident SHA-256 Hash-Chained Security Audit Log */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-foreground">
              دفتر ثبت رویدادهای امنیتی (زنجیره هش SHA-256)
            </h2>
            <p className="text-xs text-muted-foreground mt-0.5">
              فقط-افزودنی (Append-Only) و غیرقابل ویرایش؛ هر رویداد با هش
              رمزنگاری به رویداد قبلی متصل می‌شود.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={vault.isLoadingAudit}
              onClick={() => void vault.refreshAuditLogs()}
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${vault.isLoadingAudit ? "animate-spin" : ""}`}
              />
              <span>بروزرسانی</span>
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isVerifyingChain}
              onClick={() => void handleVerifyChain()}
            >
              {isVerifyingChain ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="h-3.5 w-3.5" />
              )}
              <span>بررسی یکپارچگی زنجیره</span>
            </Button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            {(
              [
                { id: "all", label: "همه رویدادها" },
                { id: "crypto", label: "کلیدها و رمزنگاری" },
                { id: "auth", label: "ورود و نشست" },
                { id: "warnings", label: "هشدارها" },
              ] as const
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setAuditFilter(item.id)}
                className={`min-h-8 rounded-lg border px-2.5 text-xs font-medium cursor-pointer transition-colors ${
                  auditFilter === item.id
                    ? "border-primary bg-primary/10 text-primary"
                    : "border-border bg-background text-muted-foreground hover:text-foreground"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
          <span className="text-xs text-muted-foreground persian-nums">
            {toPersianDigits(filteredAuditEvents.length)} رویداد ثبت‌شده
          </span>
        </div>

        {vault.auditVerification && (
          <div
            role="status"
            className={`rounded-xl border px-3.5 py-2.5 text-xs flex items-center gap-2 ${
              vault.auditVerification.valid
                ? "border-emerald-600/30 bg-emerald-500/8 text-emerald-800 dark:text-emerald-300"
                : "border-destructive/40 bg-destructive/10 text-destructive"
            }`}
          >
            {vault.auditVerification.valid ? (
              <CheckCircle2 className="h-4 w-4 shrink-0" />
            ) : (
              <ShieldAlert className="h-4 w-4 shrink-0" />
            )}
            <span className="persian-nums">
              {vault.auditVerification.valid
                ? `یکپارچگی زنجیره هش تأیید شد (${toPersianDigits(vault.auditVerification.checkedCount)} رویداد بدون دست‌کاری).`
                : vault.auditVerification.reason}
            </span>
          </div>
        )}

        {filteredAuditEvents.length === 0 ? (
          <div className="rounded-xl border border-dashed border-border bg-background/50 p-6 text-center text-xs text-muted-foreground">
            هنوز رویداد امنیتی مطابق این فیلتر ثبت نشده است. با فعال‌سازی
            گاوصندوق، قفل دستی یا تغییر کلیدها، رویدادها با زنجیره هش SHA-256
            در این دفتر ثبت می‌شوند.
          </div>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full text-right text-xs">
              <thead className="border-b border-border bg-background/80 text-muted-foreground">
                <tr>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                    رویداد
                  </th>
                  <th className="py-2.5 px-3 font-medium">شرح</th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                    زمان
                  </th>
                  <th className="py-2.5 px-3 font-medium whitespace-nowrap">
                    اثرانگشت هش
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border bg-card">
                {filteredAuditEvents.slice(0, 30).map((ev) => (
                  <tr key={ev.id} className="hover:bg-background/60">
                    <td className="py-2.5 px-3 whitespace-nowrap font-medium">
                      <span
                        className={
                          ev.severity === "critical"
                            ? "text-destructive"
                            : ev.severity === "warning"
                              ? "text-saffron"
                              : "text-foreground"
                        }
                      >
                        {EVENT_TYPE_LABELS[ev.eventType] ?? ev.eventType}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-muted-foreground leading-relaxed">
                      {ev.summary}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-muted-foreground persian-nums">
                      {formatPersianTimestamp(ev.clientTimestampIso)}
                    </td>
                    <td
                      dir="ltr"
                      className="py-2.5 px-3 whitespace-nowrap font-mono text-[11px] text-muted-foreground"
                      title={ev.eventHash}
                    >
                      {ev.eventHash.slice(0, 12)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
