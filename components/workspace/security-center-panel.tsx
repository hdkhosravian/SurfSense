"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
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
import { PasswordChangeDialog } from "@/components/auth/password-change-dialog";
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
  redactPii,
} from "@/lib/vault-crypto/pii-redactor";
import { auditEventLabel, auditEventSummary } from "@/lib/vault-crypto/audit-labels";
import type { SecurityAuditEvent } from "@/lib/vault-crypto/types";

interface SecurityCenterPanelProps {
  activeWorkspaceId: string;
  activeWorkspaceName: string;
  onRotateActiveWorkspaceDek: () => Promise<boolean>;
  onRotateGlobalLibraryDek?: () => Promise<boolean>;
}

interface IndexingPolicy {
  isIndexed: boolean;
  isOwner: boolean;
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

type AuditFilter = "all" | "access" | "auth" | "crypto" | "warnings";

const IDLE_OPTIONS: Array<{ value: IdleTimeoutOption; label: string }> = [
  { value: 5, label: "۵ دقیقه" },
  { value: 15, label: "۱۵ دقیقه" },
  { value: 30, label: "۳۰ دقیقه" },
  { value: 60, label: "۶۰ دقیقه" },
];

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
    "Lenz Research — Key Vault Recovery Key",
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
  const [indexingPolicy, setIndexingPolicy] = useState<IndexingPolicy | null>(null);
  const [isUpdatingIndexingPolicy, setIsUpdatingIndexingPolicy] = useState(false);
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [piiSampleInput, setPiiSampleInput] = useState(PII_TEST_PRESETS[0].text);

  useEffect(() => {
    let cancelled = false;
    setIndexingPolicy(null);
    v2Client
      .listWorkspaces()
      .then(({ workspaces }) => {
        const ws = workspaces.find((w) => w.id === activeWorkspaceId);
        if (cancelled || !ws) return;
        setIndexingPolicy({
          isIndexed: !ws.vaultEnabled || Boolean(ws.vaultServerIndexingOptIn),
          isOwner: ws.accessRole === "owner",
        });
      })
      .catch(() => {
        if (!cancelled) toast.error("وضعیت نمایه‌سازی این فضای کاری خوانده نشد.");
      });
    return () => {
      cancelled = true;
    };
  }, [activeWorkspaceId]);

  const handleToggleIndexing = async (nextChecked: boolean) => {
    if (!(await vault.requestStepUp("تغییر نمایه‌سازی سرور"))) return;
    setIsUpdatingIndexingPolicy(true);
    try {
      const saved = await v2Client.updateVaultIndexingPolicy(activeWorkspaceId, {
        // Without `vaultEnabled` the server keeps indexing, whatever the opt-in says.
        vaultEnabled: true,
        vaultServerIndexingOptIn: nextChecked,
      });
      setIndexingPolicy({ isIndexed: saved.vaultServerIndexingOptIn, isOwner: true });
      if (nextChecked) {
        toast.success(`نمایه‌سازی سرور برای «${activeWorkspaceName}» روشن شد.`);
      } else if (saved.qdrantPurgeQueued) {
        toast.warning("نمایه‌سازی خاموش شد، اما بردارهای قبلی هنوز پاک نشده‌اند. سرور به‌زودی دوباره تلاش می‌کند.");
      } else {
        toast.success(
          saved.qdrantPurged
            ? `نمایه‌سازی «${activeWorkspaceName}» خاموش شد و بردارهای آن پاک شدند.`
            : `نمایه‌سازی «${activeWorkspaceName}» خاموش شد.`
        );
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "تغییر نمایه‌سازی انجام نشد.");
    } finally {
      setIsUpdatingIndexingPolicy(false);
    }
  };

  const piiPreview = useMemo(
    () => redactPii(piiSampleInput),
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
    const isSession = (e: SecurityAuditEvent) => e.action === "client.step_up_verified";
    if (auditFilter === "warnings") return vault.auditEvents.filter((e) => e.severity !== "info");
    if (auditFilter === "auth") return vault.auditEvents.filter(isSession);
    if (auditFilter === "access") return vault.auditEvents.filter((e) => e.action.startsWith("access."));
    if (auditFilter === "crypto") {
      return vault.auditEvents.filter((e) => /^(client|vault)\./.test(e.action) && !isSession(e));
    }
    return vault.auditEvents;
  }, [vault.auditEvents, auditFilter]);

  const runOrReport = async (action: () => Promise<unknown>, fallback: string) => {
    try {
      await action();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : fallback);
    }
  };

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
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "رویدادها برای بررسی خوانده نشدند.");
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
                گاوصندوق کلیدها{" "}
                <span dir="ltr" className="inline-block">
                  (Key Vault)
                </span>
              </h2>
              <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
                {vault.status === "unlocked"
                  ? "کلیدهای هر فضای کاری در مرورگر باز شده‌اند. سرور فقط نسخه پوشانده‌شده آن‌ها را دارد."
                  : "گاوصندوق برای هر فضای کاری یک کلید می‌سازد و فقط نسخه پوشانده‌شده آن را به سرور می‌فرستد."}{" "}
                این کلیدها سندها را رمزنگاری نمی‌کنند؛ متن سندها در
                پایگاه داده خوانا است.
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
                      : vault.status === "load_failed"
                        ? "نامشخص؛ کلیددان خوانده نشد"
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
            {vault.status === "load_failed" ? (
              <Button
                type="button"
                size="sm"
                className="min-h-10"
                disabled={vault.isLoadingKeyring}
                onClick={() => void vault.reloadKeyring()}
              >
                <RefreshCw className="h-4 w-4" />
                <span>تلاش دوباره برای خواندن کلیددان</span>
              </Button>
            ) : vault.status === "uninitialized" ? (
              <Button
                type="button"
                size="sm"
                className="min-h-10"
                disabled={vault.isLoadingKeyring}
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
              نمایه‌سازی سرور{" "}
              <span dir="ltr" className="inline-block">
                (Qdrant)
              </span>
            </h3>
            <p className="text-xs text-muted-foreground leading-relaxed max-w-2xl">
              فضای کاری فعال:{" "}
              <strong className="text-foreground">{activeWorkspaceName}</strong>.
              نمایه‌سازی به‌طور پیش‌فرض روشن است. با خاموش‌کردن آن، بردارهای این
              فضا از سرور پاک می‌شوند و سرور سند تازه‌ای برای آن نمی‌پذیرد.
              متن‌های قبلی در پایگاه داده می‌مانند.
            </p>
          </div>
          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 rounded-xl bg-background/70 border border-border px-3.5 py-2.5">
            <span className="text-xs font-semibold text-foreground whitespace-nowrap">
              {indexingPolicy === null
                ? "در حال خواندن…"
                : indexingPolicy.isIndexed
                  ? "روشن"
                  : "خاموش"}
            </span>
            <Switch
              checked={indexingPolicy?.isIndexed ?? false}
              disabled={!indexingPolicy?.isOwner || isUpdatingIndexingPolicy}
              aria-label="نمایه‌سازی سرور"
              onCheckedChange={(next) => void handleToggleIndexing(next)}
            />
          </div>
        </div>

        {indexingPolicy?.isOwner === false && (
          <p className="text-xs text-muted-foreground">
            تنها مالک فضای کاری می‌تواند این گزینه را تغییر دهد.
          </p>
        )}

        <div className="border-t border-border pt-3.5 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label
              htmlFor="pii-redactor-preview"
              className="text-xs font-semibold text-foreground"
            >
              پوشاندن اطلاعات هویتی یک متن (سندهای بارگذاری‌شده تغییر نمی‌کنند)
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
                <span className="font-semibold text-foreground ml-1.5">خروجی فیلتر:</span>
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
            پس از این مدت بدون تعامل، کلیدهای گاوصندوق از حافظه مرورگر پاک و صفحه
            قفل می‌شود.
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
                    void runOrReport(async () => {
                      if (await vault.updateIdleTimeout(opt.value)) {
                        toast.success(`مهلت قفل خودکار روی ${opt.label} تنظیم شد.`);
                      }
                    }, "مهلت قفل خودکار تغییر نکرد.");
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
            نشست کاربری
          </h3>
          {user && (
            <div className="space-y-1 text-xs text-muted-foreground">
              <p className="text-foreground font-medium truncate" dir="ltr">
                {user.email}
              </p>
              {sessionFreshness && (
                <p className="persian-nums">
                  آخرین احراز هویت: {sessionFreshness.formattedTime}
                </p>
              )}
            </div>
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
              onClick={() => setIsPasswordDialogOpen(true)}
            >
              <KeyRound className="h-3.5 w-3.5" />
              <span>تغییر گذرواژه</span>
            </Button>
          </div>
        </section>
      </div>
      <PasswordChangeDialog open={isPasswordDialogOpen} onClose={() => setIsPasswordDialogOpen(false)} />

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
              پشتیبان‌گیری کلید بازیابی، ابتدا گاوصندوق را فعال کنید.
            </p>
            {vault.status === "uninitialized" && (
              <Button
                type="button"
                size="sm"
                disabled={vault.isLoadingKeyring}
                onClick={vault.openSetupDialog}
                className="shrink-0"
              >
                راه‌اندازی گاوصندوق
              </Button>
            )}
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
                  . یک کلید تصادفی ۲۵۶ بیتی جای کلید قبلی را می‌گیرد.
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
                      await runOrReport(onRotateActiveWorkspaceDek, "چرخش کلید انجام نشد.");
                    } finally {
                      setIsRotatingDek(false);
                    }
                  }}
                >
                  {isRotatingDek ? (
                    <>
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      <span>در حال چرخش کلید…</span>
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
                    یک کلید تصادفی تازه جای کلید قبلی مخزن سراسری را می‌گیرد.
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
                        await runOrReport(onRotateGlobalLibraryDek, "چرخش کلید انجام نشد.");
                      } finally {
                        setIsRotatingGlobalDek(false);
                      }
                    }}
                  >
                    {isRotatingGlobalDek ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>در حال چرخش کلید…</span>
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
              onClick={() => void runOrReport(vault.refreshAuditLogs, "رویدادها خوانده نشدند.")}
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
                { id: "access", label: "دسترسی‌ها" },
                { id: "crypto", label: "گاوصندوق" },
                { id: "auth", label: "تأیید هویت" },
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
                        {auditEventLabel(ev)}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-muted-foreground leading-relaxed">
                      {auditEventSummary(ev)}
                    </td>
                    <td className="py-2.5 px-3 whitespace-nowrap text-muted-foreground persian-nums">
                      {formatPersianTimestamp(ev.createdAt)}
                    </td>
                    <td
                      dir="ltr"
                      className="py-2.5 px-3 whitespace-nowrap font-mono text-[11px] text-muted-foreground"
                      title={ev.entryHash}
                    >
                      {ev.entryHash.slice(0, 12)}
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
