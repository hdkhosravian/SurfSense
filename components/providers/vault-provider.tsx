"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { toPersianDigits } from "@/lib/research-engine";
import { V2ApiError, v2Client } from "@/lib/v2-client";
import { verifyAuditChain } from "@/lib/vault-crypto/audit-chain";
import {
  createVaultKeyring,
  GLOBAL_LIBRARY_DEK_ID,
  rotateVaultPassphrase,
  rotateWorkspaceDek,
  unlockVaultKeyring,
} from "@/lib/vault-crypto/envelope";
import type {
  AuditChainVerificationResult,
  ClientAuditEventType,
  SecurityAuditEvent,
  SecurityAuditSeverity,
  VaultKeyringRecord,
  VaultStatus,
} from "@/lib/vault-crypto/types";

const STEP_UP_FRESHNESS_SECONDS = 540; // 9 minutes (server enforces 10 minutes)
export type IdleTimeoutOption = 5 | 15 | 30 | 60;

export interface StepUpPromptState {
  actionLabel: string;
}

interface VaultContextValue {
  status: VaultStatus;
  ownerId: string;
  keyring: VaultKeyringRecord | null;
  keyVersion: number;
  idleTimeoutMinutes: IdleTimeoutOption;
  lockReason: "manual" | "idle" | "startup" | null;
  failedAttempts: number;
  lockoutUntilMs: number | null;
  isLoadingKeyring: boolean;
  isVaultBusy: boolean;
  needsPassphraseResetAfterRecovery: boolean;
  auditEvents: SecurityAuditEvent[];
  auditVerification: AuditChainVerificationResult | null;
  isLoadingAudit: boolean;
  isSetupDialogOpen: boolean;
  stepUpPrompt: StepUpPromptState | null;
  openSetupDialog: () => void;
  closeSetupDialog: () => void;
  reloadKeyring: () => Promise<void>;
  setupVault: (passphrase: string, workspaceIds: string[]) => Promise<string>;
  unlockVault: (secret: string, mode: "passphrase" | "recovery") => Promise<void>;
  lockVault: (reason?: "manual" | "idle") => void;
  rotatePassphrase: (newPassphrase: string) => Promise<string>;
  rotateActiveWorkspaceDek: (
    workspaceId: string
  ) => Promise<{ newDek: CryptoKey; newDekVersion: number } | null>;
  rotateGlobalLibraryDek: () => Promise<{
    newDek: CryptoKey;
    newDekVersion: number;
  } | null>;
  revealRecoveryKey: () => Promise<string | null>;
  /** False when the person cancelled the password check. */
  updateIdleTimeout: (minutes: IdleTimeoutOption) => Promise<boolean>;
  requestStepUp: (actionLabel: string) => Promise<boolean>;
  /** False means a wrong password. Any other failure throws. */
  completeStepUpWithPassword: (password: string) => Promise<boolean>;
  cancelStepUp: () => void;
  refreshAuditLogs: () => Promise<void>;
  verifyAuditLogsIntegrity: () => Promise<AuditChainVerificationResult>;
}

const VaultContext = createContext<VaultContextValue | null>(null);

function normalizeIdleOption(value: number): IdleTimeoutOption {
  if (value === 5 || value === 15 || value === 30 || value === 60) return value;
  return 15;
}

function sanitizeVaultId(raw: string, prefix: string): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_\-.]/g, "_").slice(0, 100);
  return cleaned || `${prefix}_default`;
}

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const { user, authReady, sessionAuthTimeSec, performStepUpReauth } = useAuth();
  // Every token refresh makes a new `user` object, so effects must follow the id: reloading the keyring locks it.
  const uid = user?.uid;
  const ownerId = uid ?? "anonymous";

  const [status, setStatus] = useState<VaultStatus>("uninitialized");
  const [keyring, setKeyring] = useState<VaultKeyringRecord | null>(null);
  const [idleTimeoutMinutes, setIdleTimeoutMinutes] = useState<IdleTimeoutOption>(15);
  const [lockReason, setLockReason] = useState<"manual" | "idle" | "startup" | null>(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntilMs, setLockoutUntilMs] = useState<number | null>(null);
  const [isLoadingKeyring, setIsLoadingKeyring] = useState(true);
  const [isVaultBusy, setIsVaultBusy] = useState(false);
  const [needsPassphraseResetAfterRecovery, setNeedsPassphraseResetAfterRecovery] = useState(false);
  const [auditEvents, setAuditEvents] = useState<SecurityAuditEvent[]>([]);
  const [auditVerification, setAuditVerification] = useState<AuditChainVerificationResult | null>(null);
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);
  const [isSetupDialogOpen, setIsSetupDialogOpen] = useState(false);
  const [stepUpPrompt, setStepUpPrompt] = useState<StepUpPromptState | null>(null);

  const kekRef = useRef<CryptoKey | null>(null);
  const recoveryKekRef = useRef<CryptoKey | null>(null);
  const recoveryKeyRef = useRef<string | null>(null);
  const workspaceDeksRef = useRef<Map<string, CryptoKey>>(new Map());
  const keyringRef = useRef<VaultKeyringRecord | null>(null);
  const keyringVersionRef = useRef<number | null>(null);
  const lastActivityRef = useRef<number>(Date.now());
  const stepUpResolverRef = useRef<((ok: boolean) => void) | null>(null);

  const wipeRamKeys = useCallback(() => {
    kekRef.current = null;
    recoveryKekRef.current = null;
    recoveryKeyRef.current = null;
    workspaceDeksRef.current.clear();
  }, []);

  const logSecurityEvent = useCallback(
    async (
      eventType: ClientAuditEventType,
      severity: SecurityAuditSeverity,
      summary: string
    ) => {
      if (!uid) return;
      try {
        const res = await v2Client.appendAuditEvent({ eventType, severity, summary });
        setAuditEvents((prev) => [res.event, ...prev].slice(0, 100));
        setAuditVerification(null);
      } catch {
        // The action itself already succeeded, so a missing log line must not report it as failed.
      }
    },
    [uid]
  );

  const loadAuditEvents = useCallback(async () => {
    setIsLoadingAudit(true);
    try {
      const { events } = await v2Client.listAuditEvents();
      setAuditEvents(events);
      setAuditVerification(null);
      return events;
    } finally {
      setIsLoadingAudit(false);
    }
  }, []);

  const refreshAuditLogs = useCallback(async () => {
    await loadAuditEvents();
  }, [loadAuditEvents]);

  const verifyAuditLogsIntegrity = useCallback(async () => {
    // The server adds events of its own between the browser's, so the list on screen can have holes.
    const result = await verifyAuditChain(await loadAuditEvents());
    setAuditVerification(result);
    return result;
  }, [loadAuditEvents]);

  const reloadKeyring = useCallback(async () => {
    setIsLoadingKeyring(true);
    try {
      const { keyring: stored, version } = await v2Client.getVaultKeyring();
      wipeRamKeys();
      keyringRef.current = stored;
      keyringVersionRef.current = version;
      setKeyring(stored);
      if (stored) setIdleTimeoutMinutes(normalizeIdleOption(stored.idleTimeoutMinutes));
      setStatus(stored ? "locked" : "uninitialized");
      setLockReason(stored ? "startup" : null);
    } catch {
      setStatus("load_failed");
    } finally {
      setIsLoadingKeyring(false);
    }
  }, [wipeRamKeys]);

  useEffect(() => {
    if (!authReady) return;
    if (!uid) {
      wipeRamKeys();
      keyringRef.current = null;
      keyringVersionRef.current = null;
      setKeyring(null);
      setStatus("uninitialized");
      setAuditEvents([]);
      setIsLoadingKeyring(false);
      return;
    }
    void reloadKeyring();
    // The audit screen has its own refresh button, so a failure here must not block the vault.
    void loadAuditEvents().catch(() => undefined);
  }, [authReady, uid, wipeRamKeys, reloadKeyring, loadAuditEvents]);

  const lockVault = useCallback(
    (reason: "manual" | "idle" = "manual") => {
      if (status !== "unlocked") return;
      wipeRamKeys();
      setStatus("locked");
      setLockReason(reason);
      setNeedsPassphraseResetAfterRecovery(false);
      void logSecurityEvent(
        "vault_locked",
        reason === "idle" ? "warning" : "info",
        reason === "idle"
          ? `قفل خودکار گاوصندوق پس از ${idleTimeoutMinutes} دقیقه عدم فعالیت.`
          : "قفل دستی گاوصندوق و پاک‌سازی کلیدها از حافظه."
      );
    },
    [status, wipeRamKeys, logSecurityEvent, idleTimeoutMinutes]
  );

  useEffect(() => {
    if (status !== "unlocked") return;
    lastActivityRef.current = Date.now();
    const markActivity = () => {
      lastActivityRef.current = Date.now();
    };
    window.addEventListener("pointerdown", markActivity, { passive: true });
    window.addEventListener("keydown", markActivity, { passive: true });
    const interval = window.setInterval(() => {
      if (Date.now() - lastActivityRef.current >= idleTimeoutMinutes * 60 * 1000) {
        lockVault("idle");
      }
    }, 10_000);
    return () => {
      window.removeEventListener("pointerdown", markActivity);
      window.removeEventListener("keydown", markActivity);
      window.clearInterval(interval);
    };
  }, [status, idleTimeoutMinutes, lockVault]);

  const requestStepUp = useCallback(
    async (actionLabel: string): Promise<boolean> => {
      const nowSec = Math.floor(Date.now() / 1000);
      if (sessionAuthTimeSec && nowSec - sessionAuthTimeSec <= STEP_UP_FRESHNESS_SECONDS) {
        return true;
      }
      return new Promise<boolean>((resolve) => {
        stepUpResolverRef.current?.(false);
        stepUpResolverRef.current = resolve;
        setStepUpPrompt({ actionLabel });
      });
    },
    [sessionAuthTimeSec]
  );

  const completeStepUpWithPassword = useCallback(
    async (password: string): Promise<boolean> => {
      try {
        await performStepUpReauth(password);
        await logSecurityEvent(
          "step_up_verified",
          "info",
          `تأیید هویت مجدد برای «${stepUpPrompt?.actionLabel ?? "عملیات حساس"}» انجام شد.`
        );
        setStepUpPrompt(null);
        stepUpResolverRef.current?.(true);
        stepUpResolverRef.current = null;
        return true;
      } catch (err) {
        if (err instanceof V2ApiError && err.status === 403) return false;
        throw err;
      }
    },
    [performStepUpReauth, logSecurityEvent, stepUpPrompt?.actionLabel]
  );

  const cancelStepUp = useCallback(() => {
    setStepUpPrompt(null);
    stepUpResolverRef.current?.(false);
    stepUpResolverRef.current = null;
  }, []);

  const persistKeyring = useCallback(async (nextKeyring: VaultKeyringRecord, rotate = false) => {
    const saved = await v2Client.saveVaultKeyring({
      keyring: nextKeyring,
      expectedVersion: keyringVersionRef.current ?? undefined,
      rotate,
    });
    keyringRef.current = saved.keyring;
    keyringVersionRef.current = saved.version;
    setKeyring(saved.keyring);
  }, []);

  const setupVault = useCallback(
    async (passphrase: string, workspaceIds: string[]): Promise<string> => {
      if (status !== "uninitialized") {
        throw new Error("تا کلیددان ذخیره‌شده خوانده نشود، گاوصندوق تازه ساخته نمی‌شود.");
      }
      setIsVaultBusy(true);
      try {
        const sanitizedIds = workspaceIds.map((id) => sanitizeVaultId(id, "ws"));
        const created = await createVaultKeyring({
          uid: ownerId,
          passphrase,
          workspaceIds: sanitizedIds,
          idleTimeoutMinutes,
        });
        await persistKeyring(created.keyring);
        kekRef.current = created.kek;
        recoveryKekRef.current = created.recoveryKek;
        recoveryKeyRef.current = created.recoveryKey;
        workspaceDeksRef.current = created.workspaceDeks;
        lastActivityRef.current = Date.now();
        setStatus("unlocked");
        setLockReason(null);
        setFailedAttempts(0);
        setLockoutUntilMs(null);
        setNeedsPassphraseResetAfterRecovery(false);
        await logSecurityEvent(
          "vault_setup",
          "info",
          `راه‌اندازی گاوصندوق کلیدها برای ${toPersianDigits(sanitizedIds.length)} فضای کاری.`
        );
        return created.recoveryKey;
      } finally {
        setIsVaultBusy(false);
      }
    },
    [status, ownerId, idleTimeoutMinutes, persistKeyring, logSecurityEvent]
  );

  const unlockVault = useCallback(
    async (secret: string, mode: "passphrase" | "recovery") => {
      if (!keyring) throw new Error("کلیددان گاوصندوق هنوز ایجاد نشده است.");
      if (lockoutUntilMs && Date.now() < lockoutUntilMs) {
        const remaining = Math.ceil((lockoutUntilMs - Date.now()) / 1000);
        throw new Error(`لطفاً ${remaining} ثانیه دیگر مجدداً تلاش کنید.`);
      }
      setIsVaultBusy(true);
      try {
        const unlocked = await unlockVaultKeyring({ uid: ownerId, keyring, secret, mode });
        kekRef.current = unlocked.kek;
        recoveryKekRef.current = unlocked.recoveryKek;
        recoveryKeyRef.current = unlocked.recoveryKey;
        workspaceDeksRef.current = unlocked.workspaceDeks;
        lastActivityRef.current = Date.now();
        setStatus("unlocked");
        setLockReason(null);
        setFailedAttempts(0);
        setLockoutUntilMs(null);
        setNeedsPassphraseResetAfterRecovery(mode === "recovery");
        await logSecurityEvent(
          "vault_unlock",
          mode === "recovery" ? "warning" : "info",
          mode === "recovery"
            ? "بازگشایی گاوصندوق با کلید بازیابی اضطراری."
            : "بازگشایی موفق گاوصندوق با عبارت عبور."
        );
      } catch (err) {
        const nextFails = failedAttempts + 1;
        setFailedAttempts(nextFails);
        if (nextFails >= 5) {
          setLockoutUntilMs(Date.now() + Math.min(300, (nextFails - 4) * 30) * 1000);
        }
        await logSecurityEvent(
          "vault_unlock_failed",
          nextFails >= 5 ? "critical" : "warning",
          `تلاش ناموفق برای بازگشایی گاوصندوق (خطای شماره ${nextFails}).`
        );
        throw err;
      } finally {
        setIsVaultBusy(false);
      }
    },
    [keyring, lockoutUntilMs, ownerId, failedAttempts, logSecurityEvent]
  );

  const rotatePassphrase = useCallback(
    async (newPassphrase: string): Promise<string> => {
      if (!keyring || status !== "unlocked") {
        throw new Error("ابتدا گاوصندوق را باز کنید.");
      }
      const ok = await requestStepUp("چرخش عبارت عبور گاوصندوق");
      if (!ok) throw new Error("تأیید هویت مجدد لغو شد.");
      setIsVaultBusy(true);
      try {
        const rotated = await rotateVaultPassphrase({
          uid: ownerId,
          keyring,
          newPassphrase,
          workspaceDeks: workspaceDeksRef.current,
        });
        await persistKeyring(rotated.keyring, true);
        kekRef.current = rotated.kek;
        recoveryKekRef.current = rotated.recoveryKek;
        recoveryKeyRef.current = rotated.newRecoveryKey;
        setNeedsPassphraseResetAfterRecovery(false);
        await logSecurityEvent(
          "passphrase_rotated",
          "warning",
          `عبارت عبور گاوصندوق چرخش یافت (نسخه ${toPersianDigits(rotated.keyring.keyVersion)}).`
        );
        return rotated.newRecoveryKey;
      } finally {
        setIsVaultBusy(false);
      }
    },
    [keyring, status, requestStepUp, ownerId, persistKeyring, logSecurityEvent]
  );

  const rotateActiveWorkspaceDek = useCallback(
    async (workspaceId: string) => {
      if (!keyring || status !== "unlocked" || !kekRef.current || !recoveryKekRef.current) return null;
      const ok = await requestStepUp("چرخش کلید رمزنگاری فضای کاری");
      if (!ok) return null;
      setIsVaultBusy(true);
      try {
        const sanitized = sanitizeVaultId(workspaceId, "ws");
        const rotated = await rotateWorkspaceDek({
          uid: ownerId,
          keyring,
          workspaceId: sanitized,
          kek: kekRef.current,
          recoveryKek: recoveryKekRef.current,
        });
        await persistKeyring(rotated.keyring);
        workspaceDeksRef.current.set(sanitized, rotated.newDek);
        await logSecurityEvent(
          "dek_rotated",
          "warning",
          `کلید رمزنگاری اختصاصی (DEK) فضای کاری چرخش یافت (نسخه ${rotated.newDekVersion}).`
        );
        return { newDek: rotated.newDek, newDekVersion: rotated.newDekVersion };
      } finally {
        setIsVaultBusy(false);
      }
    },
    [keyring, status, requestStepUp, ownerId, persistKeyring, logSecurityEvent]
  );

  const rotateGlobalLibraryDek = useCallback(async () => {
    if (!keyring || status !== "unlocked" || !kekRef.current || !recoveryKekRef.current) return null;
    const ok = await requestStepUp("چرخش کلید رمزنگاری مخزن سراسری");
    if (!ok) return null;
    setIsVaultBusy(true);
    try {
      const rotated = await rotateWorkspaceDek({
        uid: ownerId,
        keyring,
        workspaceId: GLOBAL_LIBRARY_DEK_ID,
        kek: kekRef.current,
        recoveryKek: recoveryKekRef.current,
      });
      await persistKeyring(rotated.keyring);
      workspaceDeksRef.current.set(GLOBAL_LIBRARY_DEK_ID, rotated.newDek);
      await logSecurityEvent(
        "global_dek_rotated",
        "warning",
        `کلید اختصاصی مخزن سراسری به نسخه ${toPersianDigits(rotated.newDekVersion)} چرخش یافت.`
      );
      return { newDek: rotated.newDek, newDekVersion: rotated.newDekVersion };
    } finally {
      setIsVaultBusy(false);
    }
  }, [keyring, status, requestStepUp, ownerId, persistKeyring, logSecurityEvent]);

  const revealRecoveryKey = useCallback(async () => {
    if (status !== "unlocked") return null;
    const ok = await requestStepUp("مشاهده کلید بازیابی اضطراری");
    if (!ok || !recoveryKeyRef.current) return null;
    await logSecurityEvent("recovery_exported", "warning", "کلید بازیابی اضطراری مشاهده شد.");
    return recoveryKeyRef.current;
  }, [status, requestStepUp, logSecurityEvent]);

  const updateIdleTimeout = useCallback(
    async (minutes: IdleTimeoutOption) => {
      const latest = keyringRef.current;
      if (latest) {
        const ok = await requestStepUp("به‌روزرسانی زمان قفل خودکار");
        if (!ok) return false;
        await persistKeyring({ ...latest, idleTimeoutMinutes: minutes });
      }
      lastActivityRef.current = Date.now();
      setIdleTimeoutMinutes(minutes);
      return true;
    },
    [requestStepUp, persistKeyring]
  );

  const openSetupDialog = useCallback(() => setIsSetupDialogOpen(true), []);
  const closeSetupDialog = useCallback(() => setIsSetupDialogOpen(false), []);

  const value = useMemo<VaultContextValue>(
    () => ({
      status,
      ownerId,
      keyring,
      keyVersion: keyring?.keyVersion ?? 0,
      idleTimeoutMinutes,
      lockReason,
      failedAttempts,
      lockoutUntilMs,
      isLoadingKeyring,
      isVaultBusy,
      needsPassphraseResetAfterRecovery,
      auditEvents,
      auditVerification,
      isLoadingAudit,
      isSetupDialogOpen,
      stepUpPrompt,
      openSetupDialog,
      closeSetupDialog,
      reloadKeyring,
      setupVault,
      unlockVault,
      lockVault,
      rotatePassphrase,
      rotateActiveWorkspaceDek,
      rotateGlobalLibraryDek,
      revealRecoveryKey,
      updateIdleTimeout,
      requestStepUp,
      completeStepUpWithPassword,
      cancelStepUp,
      refreshAuditLogs,
      verifyAuditLogsIntegrity,
    }),
    [
      status,
      ownerId,
      keyring,
      idleTimeoutMinutes,
      lockReason,
      failedAttempts,
      lockoutUntilMs,
      isLoadingKeyring,
      isVaultBusy,
      needsPassphraseResetAfterRecovery,
      auditEvents,
      auditVerification,
      isLoadingAudit,
      isSetupDialogOpen,
      stepUpPrompt,
      openSetupDialog,
      closeSetupDialog,
      reloadKeyring,
      setupVault,
      unlockVault,
      lockVault,
      rotatePassphrase,
      rotateActiveWorkspaceDek,
      rotateGlobalLibraryDek,
      revealRecoveryKey,
      updateIdleTimeout,
      requestStepUp,
      completeStepUpWithPassword,
      cancelStepUp,
      refreshAuditLogs,
      verifyAuditLogsIntegrity,
    ]
  );

  return <VaultContext.Provider value={value}>{children}</VaultContext.Provider>;
}

export function useVault(): VaultContextValue {
  const ctx = useContext(VaultContext);
  if (!ctx) {
    throw new Error("useVault must be used within a VaultProvider.");
  }
  return ctx;
}
