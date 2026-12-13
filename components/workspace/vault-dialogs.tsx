"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  Download,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  Lock,
  LogOut,
  ShieldAlert,
  ShieldCheck,
  Unlock,
} from "lucide-react";
import { toast } from "sonner";
import { useFirebaseAuth } from "@/components/providers/firebase-provider";
import { useVault } from "@/components/providers/vault-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { toPersianDigits } from "@/lib/research-engine";
import { evaluatePassphraseStrength } from "@/lib/vault-crypto/envelope";

interface VaultDialogsProps {
  workspaceIds: string[];
}

function downloadRecoveryKeyFile(recoveryKey: string, identityLabel: string) {
  const lines = [
    "Lenz Research — Zero-Knowledge Vault Recovery Key",
    "==================================================",
    `Account / Scope: ${identityLabel}`,
    `Generated At (UTC): ${new Date().toISOString()}`,
    "",
    `RECOVERY KEY: ${recoveryKey}`,
    "",
    "IMPORTANT: Store this file offline (e.g., encrypted USB or printed paper).",
    "Lenz Research never stores your passphrase or recovery key on any server.",
  ].join("\n");

  const blob = new Blob([lines], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "lenz-vault-recovery-key.txt";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function VaultDialogs({ workspaceIds }: VaultDialogsProps) {
  const { user, signOutUser, authBusy } = useFirebaseAuth();
  const vault = useVault();

  // Unlock overlay state
  const [unlockMode, setUnlockMode] = useState<"passphrase" | "recovery">(
    "passphrase"
  );
  const [unlockSecret, setUnlockSecret] = useState("");
  const [showUnlockSecret, setShowUnlockSecret] = useState(false);
  const [unlockError, setUnlockError] = useState<string | null>(null);
  const [cooldownRemainingSec, setCooldownRemainingSec] = useState(0);

  // Setup modal state
  const [setupStep, setSetupStep] = useState<1 | 2>(1);
  const [setupPassphrase, setSetupPassphrase] = useState("");
  const [setupConfirm, setSetupConfirm] = useState("");
  const [showSetupPassphrase, setShowSetupPassphrase] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);
  const [generatedRecoveryKey, setGeneratedRecoveryKey] = useState<
    string | null
  >(null);
  const [copiedRecovery, setCopiedRecovery] = useState(false);
  const [confirmedSaved, setConfirmedSaved] = useState(false);

  // Step-up dialog state
  const [stepUpPassphrase, setStepUpPassphrase] = useState("");
  const [stepUpError, setStepUpError] = useState<string | null>(null);
  const [stepUpBusy, setStepUpBusy] = useState(false);

  const strength = useMemo(
    () => evaluatePassphraseStrength(setupPassphrase),
    [setupPassphrase]
  );

  useEffect(() => {
    if (!vault.lockoutUntilMs) {
      setCooldownRemainingSec(0);
      return;
    }
    const tick = () => {
      const diff = Math.max(
        0,
        Math.ceil(((vault.lockoutUntilMs ?? 0) - Date.now()) / 1000)
      );
      setCooldownRemainingSec(diff);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [vault.lockoutUntilMs]);

  const identityLabel = user?.email || "پژوهش محلی (این مرورگر)";

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!unlockSecret.trim()) {
      setUnlockError(
        unlockMode === "passphrase"
          ? "لطفاً عبارت عبور گاوصندوق را وارد کنید."
          : "لطفاً کلید بازیابی اضطراری را وارد کنید."
      );
      return;
    }
    setUnlockError(null);
    try {
      await vault.unlockVault(unlockSecret, unlockMode);
      setUnlockSecret("");
      toast.success(
        unlockMode === "recovery"
          ? "گاوصندوق با کلید بازیابی باز شد؛ لطفاً در مرکز امنیت عبارت عبور جدید تنظیم کنید."
          : "گاوصندوق رمزنگاری بازگشایی شد."
      );
    } catch (err) {
      setUnlockError(
        err instanceof Error ? err.message : "بازگشایی گاوصندوق ناموفق بود."
      );
    }
  };

  const handleSetupCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!strength.valid) {
      setSetupError(
        strength.issues[0] ?? "عبارت عبور حداقل الزامات امنیتی را ندارد."
      );
      return;
    }
    if (setupPassphrase !== setupConfirm) {
      setSetupError("عبارت عبور و تکرار آن یکسان نیستند.");
      return;
    }
    setSetupError(null);
    try {
      const recoveryKey = await vault.setupVault(setupPassphrase, workspaceIds);
      setGeneratedRecoveryKey(recoveryKey);
      setSetupStep(2);
      setSetupPassphrase("");
      setSetupConfirm("");
      toast.success("گاوصندوق رمزنگاری صفر-دانش ایجاد شد.");
    } catch (err) {
      setSetupError(
        err instanceof Error ? err.message : "ایجاد گاوصندوق با خطا مواجه شد."
      );
    }
  };

  const handleCloseSetupModal = () => {
    if (setupStep === 2 && !confirmedSaved) return;
    setSetupStep(1);
    setSetupPassphrase("");
    setSetupConfirm("");
    setSetupError(null);
    setGeneratedRecoveryKey(null);
    setConfirmedSaved(false);
    setCopiedRecovery(false);
    vault.closeSetupDialog();
  };

  const handleStepUpGoogle = async () => {
    setStepUpBusy(true);
    setStepUpError(null);
    try {
      const ok = await vault.completeStepUpWithGoogle();
      if (!ok) {
        setStepUpError("تأیید هویت مجدد با گوگل تکمیل نشد؛ لطفاً دوباره تلاش کنید.");
      }
    } finally {
      setStepUpBusy(false);
    }
  };

  const handleStepUpPassphrase = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stepUpPassphrase.trim()) {
      setStepUpError("وارد کردن عبارت عبور فعلی الزامی است.");
      return;
    }
    setStepUpBusy(true);
    setStepUpError(null);
    try {
      const ok = await vault.completeStepUpWithPassphrase(stepUpPassphrase);
      if (ok) {
        setStepUpPassphrase("");
      } else {
        setStepUpError("عبارت عبور واردشده نادرست است.");
      }
    } finally {
      setStepUpBusy(false);
    }
  };

  const lockReasonText =
    vault.lockReason === "idle"
      ? `قفل خودکار پس از ${toPersianDigits(vault.idleTimeoutMinutes)} دقیقه عدم فعالیت برای محافظت از اسناد شما.`
      : vault.lockReason === "manual"
        ? "گاوصندوق به‌صورت دستی قفل و کلیدهای رمزنگاری از حافظه موقت پاک شدند."
        : "برای دسترسی به اسناد رمزنگاری‌شده، عبارت عبور یا کلید بازیابی خود را وارد کنید.";

  const strengthColors = [
    "bg-destructive",
    "bg-destructive/80",
    "bg-saffron",
    "bg-primary",
    "bg-emerald-600 dark:bg-emerald-500",
  ];

  return (
    <>
      {/* 1. Full-Screen Zero-Knowledge Vault Lock Overlay */}
      {vault.status === "locked" && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="vault-lock-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-background/95 backdrop-blur-md p-4"
        >
          <div className="w-full max-w-md rounded-2xl border border-border bg-card p-6 space-y-5 shadow-xl">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-primary/10 p-2.5 text-primary shrink-0">
                <Lock className="h-5 w-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <h1
                  id="vault-lock-title"
                  className="text-base font-bold text-foreground"
                >
                  گاوصندوق رمزنگاری لنز قفل است
                </h1>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  {lockReasonText}
                </p>
                <p className="text-[11px] text-muted-foreground pt-0.5 truncate">
                  {identityLabel} · AES-256-GCM · نسخه کلید{" "}
                  <span className="persian-nums">
                    {toPersianDigits(vault.keyVersion || 1)}
                  </span>
                </p>
              </div>
            </div>

            <div
              role="tablist"
              aria-label="روش بازگشایی گاوصندوق"
              className="grid grid-cols-2 gap-1.5 rounded-xl border border-border bg-background/70 p-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={unlockMode === "passphrase"}
                onClick={() => {
                  setUnlockMode("passphrase");
                  setUnlockSecret("");
                  setUnlockError(null);
                }}
                className={`min-h-9 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  unlockMode === "passphrase"
                    ? "bg-card text-foreground border border-border"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                عبارت عبور
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={unlockMode === "recovery"}
                onClick={() => {
                  setUnlockMode("recovery");
                  setUnlockSecret("");
                  setUnlockError(null);
                }}
                className={`min-h-9 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  unlockMode === "recovery"
                    ? "bg-card text-foreground border border-border"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                کلید بازیابی اضطراری
              </button>
            </div>

            <form onSubmit={handleUnlockSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="vault-unlock-secret"
                  className="text-xs font-medium text-foreground"
                >
                  {unlockMode === "passphrase"
                    ? "عبارت عبور گاوصندوق"
                    : "کلید بازیابی (۸ بخش ۶ کاراکتری)"}
                </label>
                <div className="relative">
                  <Input
                    id="vault-unlock-secret"
                    type={
                      unlockMode === "recovery" || showUnlockSecret
                        ? "text"
                        : "password"
                    }
                    dir={unlockMode === "recovery" ? "ltr" : "auto"}
                    autoComplete="current-password"
                    disabled={vault.isVaultBusy || cooldownRemainingSec > 0}
                    value={unlockSecret}
                    onChange={(e) => {
                      setUnlockSecret(e.target.value);
                      if (unlockError) setUnlockError(null);
                    }}
                    placeholder={
                      unlockMode === "passphrase"
                        ? "عبارت عبور خصوصی خود را وارد کنید…"
                        : "XXXXXX-XXXXXX-XXXXXX-..."
                    }
                    className={
                      unlockMode === "recovery"
                        ? "font-mono text-xs"
                        : "pl-10"
                    }
                  />
                  {unlockMode === "passphrase" && (
                    <button
                      type="button"
                      onClick={() => setShowUnlockSecret((v) => !v)}
                      aria-label={
                        showUnlockSecret
                          ? "پنهان‌کردن عبارت عبور"
                          : "نمایش عبارت عبور"
                      }
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                    >
                      {showUnlockSecret ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>

              {cooldownRemainingSec > 0 && (
                <p
                  role="alert"
                  className="rounded-xl border border-destructive/30 bg-destructive/8 px-3 py-2 text-xs text-destructive persian-nums"
                >
                  قفل موقت امنیتی فعال است. لطفاً{" "}
                  {toPersianDigits(cooldownRemainingSec)} ثانیه دیگر دوباره تلاش
                  کنید.
                </p>
              )}

              {unlockError && cooldownRemainingSec === 0 && (
                <p
                  role="alert"
                  className="rounded-xl border border-destructive/30 bg-destructive/8 px-3 py-2 text-xs text-destructive"
                >
                  {unlockError}
                </p>
              )}

              <Button
                type="submit"
                disabled={vault.isVaultBusy || cooldownRemainingSec > 0}
                className="w-full min-h-10"
              >
                {vault.isVaultBusy ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>در حال مشتق‌سازی کلید (PBKDF2)…</span>
                  </>
                ) : (
                  <>
                    <Unlock className="h-4 w-4" />
                    <span>بازگشایی گاوصندوق</span>
                  </>
                )}
              </Button>
            </form>

            {user && (
              <div className="pt-3 border-t border-border flex items-center justify-between gap-2">
                <span className="text-[11px] text-muted-foreground">
                  کلیدهای رمزنگاری تنها در حافظه موقت مرورگر بازگشایی می‌شوند.
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  disabled={authBusy}
                  onClick={() => {
                    void signOutUser()
                      .then(() =>
                        toast.info("خروج و پاک‌سازی حافظه مرورگر انجام شد.")
                      )
                      .catch(() => toast.error("خروج از حساب ناموفق بود."));
                  }}
                  className="text-xs text-muted-foreground hover:text-destructive shrink-0"
                >
                  <LogOut className="h-3.5 w-3.5" />
                  <span>خروج از حساب</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. Guided Two-Step Zero-Knowledge Vault Setup Dialog */}
      <Dialog
        open={vault.isSetupDialogOpen}
        onOpenChange={(open) => {
          if (!open) handleCloseSetupModal();
        }}
      >
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-primary" />
              <span>
                {setupStep === 1
                  ? "راه‌اندازی گاوصندوق رمزنگاری صفر-دانش"
                  : "ذخیره کلید بازیابی اضطراری"}
              </span>
            </DialogTitle>
            <DialogDescription>
              {setupStep === 1
                ? "اسناد، جداول، فکت‌های عددی و گفت‌وگوهای شما پیش از ذخیره در حافظه محلی و پایگاه داده با AES-256-GCM رمزنگاری می‌شوند."
                : "این کلید تنها یک‌بار در این مرحله نمایش داده می‌شود. بدون عبارت عبور یا این کلید، هیچ سروری قادر به بازیابی اسناد نیست."}
            </DialogDescription>
          </DialogHeader>

          {setupStep === 1 ? (
            <form onSubmit={handleSetupCreate} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="setup-passphrase"
                  className="text-xs font-medium text-foreground"
                >
                  عبارت عبور گاوصندوق (حداقل ۱۲ کاراکتر)
                </label>
                <div className="relative">
                  <Input
                    id="setup-passphrase"
                    type={showSetupPassphrase ? "text" : "password"}
                    autoComplete="new-password"
                    value={setupPassphrase}
                    onChange={(e) => {
                      setSetupPassphrase(e.target.value);
                      if (setupError) setSetupError(null);
                    }}
                    placeholder="مثلاً: ترکیب حروف فارسی/لاتین، اعداد و نشانه‌ها"
                    className="pl-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowSetupPassphrase((v) => !v)}
                    aria-label={
                      showSetupPassphrase
                        ? "پنهان‌کردن عبارت عبور جدید"
                        : "نمایش عبارت عبور جدید"
                    }
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showSetupPassphrase ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Live Strength Meter */}
                <div className="space-y-1.5 pt-1">
                  <div className="grid grid-cols-4 gap-1.5">
                    {[1, 2, 3, 4].map((seg) => (
                      <div
                        key={seg}
                        className={`h-1.5 rounded-full transition-colors ${
                          strength.score >= seg
                            ? strengthColors[strength.score]
                            : "bg-border"
                        }`}
                      />
                    ))}
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-muted-foreground">
                      قدرت عبارت عبور:{" "}
                      <strong className="text-foreground">
                        {strength.label}
                      </strong>
                    </span>
                    <span className="text-muted-foreground persian-nums">
                      {toPersianDigits(setupPassphrase.length)} کاراکتر
                    </span>
                  </div>
                  {strength.issues.length > 0 && setupPassphrase.length > 0 && (
                    <ul className="space-y-0.5 text-[11px] text-muted-foreground">
                      {strength.issues.map((issue) => (
                        <li key={issue}>• {issue}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="setup-passphrase-confirm"
                  className="text-xs font-medium text-foreground"
                >
                  تکرار عبارت عبور
                </label>
                <Input
                  id="setup-passphrase-confirm"
                  type={showSetupPassphrase ? "text" : "password"}
                  autoComplete="new-password"
                  value={setupConfirm}
                  onChange={(e) => {
                    setSetupConfirm(e.target.value);
                    if (setupError) setSetupError(null);
                  }}
                  placeholder="عبارت عبور را دوباره وارد کنید"
                />
              </div>

              {setupError && (
                <p role="alert" className="text-xs text-destructive">
                  {setupError}
                </p>
              )}

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseSetupModal}
                  disabled={vault.isVaultBusy}
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  disabled={
                    vault.isVaultBusy ||
                    !strength.valid ||
                    setupPassphrase !== setupConfirm
                  }
                >
                  {vault.isVaultBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>در حال ساخت کلیدها…</span>
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4" />
                      <span>ساخت گاوصندوق و کلید بازیابی</span>
                    </>
                  )}
                </Button>
              </DialogFooter>
            </form>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-border bg-background/80 p-4 space-y-3">
                <p className="text-xs font-medium text-muted-foreground">
                  کلید بازیابی اضطراری (۲۵۶ بیتی):
                </p>
                <p
                  dir="ltr"
                  className="font-mono text-xs sm:text-[13px] font-semibold text-foreground select-all leading-relaxed"
                >
                  {generatedRecoveryKey?.split("-").map((group, idx, arr) => (
                    <React.Fragment key={`${group}-${idx}`}>
                      <span className="whitespace-nowrap">
                        {group}
                        {idx < arr.length - 1 ? "-" : ""}
                      </span>
                      {idx < arr.length - 1 && <wbr />}
                    </React.Fragment>
                  ))}
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (!generatedRecoveryKey) return;
                      void navigator.clipboard
                        ?.writeText(generatedRecoveryKey)
                        .then(() => {
                          setCopiedRecovery(true);
                          toast.success("کلید بازیابی کپی شد.");
                        });
                    }}
                  >
                    {copiedRecovery ? (
                      <Check className="h-3.5 w-3.5 text-primary" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                    <span>{copiedRecovery ? "کپی شد" : "کپی کلید"}</span>
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      if (!generatedRecoveryKey) return;
                      downloadRecoveryKeyFile(
                        generatedRecoveryKey,
                        identityLabel
                      );
                      toast.success("فایل پشتیبان کلید بازیابی دانلود شد.");
                    }}
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>دانلود فایل پشتیبان (.txt)</span>
                  </Button>
                </div>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-foreground cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={confirmedSaved}
                  onChange={(e) => setConfirmedSaved(e.target.checked)}
                  className="mt-0.5 h-4 w-4 accent-primary rounded cursor-pointer"
                />
                <span className="leading-relaxed">
                  کلید بازیابی را در جای امن (آفلاین) ذخیره کردم و می‌دانم بدون
                  عبارت عبور یا این کلید، امکان بازیابی اطلاعات وجود ندارد.
                </span>
              </label>

              <DialogFooter>
                <Button
                  type="button"
                  disabled={!confirmedSaved}
                  onClick={handleCloseSetupModal}
                  className="w-full sm:w-auto"
                >
                  تکمیل و ورود به محیط رمزنگاری‌شده
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* 3. Step-Up Re-Authentication Dialog */}
      <Dialog
        open={vault.stepUpPrompt !== null}
        onOpenChange={(open) => {
          if (!open) {
            setStepUpPassphrase("");
            setStepUpError(null);
            vault.cancelStepUp();
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <ShieldAlert className="h-5 w-5 text-saffron" />
              <span>تأیید هویت مجدد برای عملیات حساس</span>
            </DialogTitle>
            <DialogDescription>
              برای اجرای «{vault.stepUpPrompt?.actionLabel ?? "عملیات حساس"}»،
              تأیید تازگی نشست شما الزامی است.
            </DialogDescription>
          </DialogHeader>

          {vault.stepUpPrompt?.mode === "google" ? (
            <div className="space-y-4">
              <p className="text-xs text-muted-foreground leading-relaxed">
                بیش از ۵ دقیقه از آخرین ورود گوگل شما گذشته است. با تأیید مجدد
                حساب گوگل، نشست امنیتی شما به‌روزرسانی می‌شود.
              </p>
              {stepUpError && (
                <p role="alert" className="text-xs text-destructive">
                  {stepUpError}
                </p>
              )}
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={stepUpBusy}
                  onClick={() => {
                    setStepUpError(null);
                    vault.cancelStepUp();
                  }}
                >
                  انصراف
                </Button>
                <Button
                  type="button"
                  disabled={stepUpBusy}
                  onClick={() => void handleStepUpGoogle()}
                >
                  {stepUpBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>در حال تأیید با گوگل…</span>
                    </>
                  ) : (
                    <span>تأیید هویت مجدد با گوگل</span>
                  )}
                </Button>
              </DialogFooter>
            </div>
          ) : (
            <form onSubmit={handleStepUpPassphrase} className="space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="stepup-passphrase"
                  className="text-xs font-medium text-foreground"
                >
                  عبارت عبور فعلی گاوصندوق
                </label>
                <Input
                  id="stepup-passphrase"
                  type="password"
                  value={stepUpPassphrase}
                  onChange={(e) => {
                    setStepUpPassphrase(e.target.value);
                    if (stepUpError) setStepUpError(null);
                  }}
                  placeholder="عبارت عبور فعلی را وارد کنید"
                />
              </div>
              {stepUpError && (
                <p role="alert" className="text-xs text-destructive">
                  {stepUpError}
                </p>
              )}
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  disabled={stepUpBusy}
                  onClick={() => {
                    setStepUpPassphrase("");
                    setStepUpError(null);
                    vault.cancelStepUp();
                  }}
                >
                  انصراف
                </Button>
                <Button type="submit" disabled={stepUpBusy}>
                  {stepUpBusy ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>در حال بررسی…</span>
                    </>
                  ) : (
                    <span>تأیید و ادامه</span>
                  )}
                </Button>
              </DialogFooter>
            </form>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
