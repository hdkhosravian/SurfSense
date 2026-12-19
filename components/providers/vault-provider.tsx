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
import { v2Client } from "@/lib/v2-client";
import { verifyAuditChain } from "@/lib/vault-crypto/audit-chain";
import {
  createVaultKeyring,
  GLOBAL_LIBRARY_DEK_ID,
  LOCAL_CACHE_DEK_ID,
  provisionWorkspaceDek,
  rotateVaultPassphrase,
  rotateWorkspaceDek,
  unlockVaultKeyring,
} from "@/lib/vault-crypto/envelope";
import type {
  AuditChainVerificationResult,
  SecurityAuditEvent,
  SecurityAuditEventType,
  SecurityAuditSeverity,
  VaultKeyringRecord,
  VaultStatus,
} from "@/lib/vault-crypto/types";

export interface VaultEncryptionContext {
  workspaceDeks: Map<string, CryptoKey>;
  keyVersion: number;
}

const STEP_UP_FRESHNESS_SECONDS = 540; // 9 minutes (server enforces 10 minutes)
export type IdleTimeoutOption = 5 | 15 | 30 | 60;

export interface StepUpPromptState {
  actionLabel: string;
  mode: "password" | "passphrase";
}

interface VaultContextValue {
  status: VaultStatus;
  storageScope: "cloud" | "local";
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
  getVaultEncryptionContext: () => VaultEncryptionContext | undefined;
  getLocalCacheDek: () => CryptoKey | null;
  setupVault: (passphrase: string, workspaceIds: string[]) => Promise<string>;
  unlockVault: (secret: string, mode: "passphrase" | "recovery") => Promise<void>;
  lockVault: (reason?: "manual" | "idle") => void;
  ensureWorkspaceDek: (workspaceId: string) => Promise<CryptoKey | null>;
  ensureGlobalLibraryDek: () => Promise<CryptoKey | null>;
  rotatePassphrase: (newPassphrase: string) => Promise<string>;
  rotateActiveWorkspaceDek: (
    workspaceId: string
  ) => Promise<{ newDek: CryptoKey; newDekVersion: number } | null>;
  rotateGlobalLibraryDek: () => Promise<{
    newDek: CryptoKey;
    newDekVersion: number;
  } | null>;
  revealRecoveryKey: () => Promise<string | null>;
  updateIdleTimeout: (minutes: IdleTimeoutOption) => Promise<void>;
  requestStepUp: (actionLabel: string) => Promise<boolean>;
  completeStepUpWithPassword: (password: string) => Promise<boolean>;
  completeStepUpWithPassphrase: (passphrase: string) => Promise<boolean>;
  cancelStepUp: () => void;
  logSecurityEvent: (
    eventType: SecurityAuditEventType,
    severity: SecurityAuditSeverity,
    summary: string
  ) => Promise<void>;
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
  const ownerId = user?.uid ?? "anonymous";
  const storageScope: "cloud" | "local" = user ? "cloud" : "local";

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
  const keyringQueueRef = useRef<Promise<unknown>>(Promise.resolve());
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
      eventType: SecurityAuditEventType,
      severity: SecurityAuditSeverity,
      summary: string
    ) => {
      if (!user) return;
      try {
        const res = await v2Client.appendAuditEvent({ eventType, severity, summary });
        setAuditEvents((prev) => [...prev, res.event].slice(-100));
        setAuditVerification(null);
      } catch {
        // Non-blocking audit logging.
      }
    },
    [user]
  );

  const refreshAuditLogs = useCallback(async () => {
    if (!user) return;
    setIsLoadingAudit(true);
    try {
      const res = await v2Client.listAuditEvents();
      setAuditEvents(res.events || []);
    } catch {
      // Handled gracefully.
    } finally {
      setIsLoadingAudit(false);
    }
  }, [user]);

  const verifyAuditLogsIntegrity = useCallback(async () => {
    const result = await verifyAuditChain(auditEvents);
    setAuditVerification(result);
    return result;
  }, [auditEvents]);

  useEffect(() => {
    if (!authReady) return;
    if (!user) {
      wipeRamKeys();
      keyringRef.current = null;
      setKeyring(null);
      setStatus("uninitialized");
      setAuditEvents([]);
      setIsLoadingKeyring(false);
      return;
    }

    let cancelled = false;
    setIsLoadingKeyring(true);
    const loadAll = async () => {
      try {
        const [krRes, audRes] = await Promise.all([
          v2Client.getVaultKeyring(),
          v2Client.listAuditEvents(),
        ]);
        if (cancelled) return;
        if (krRes.keyring) {
          keyringRef.current = krRes.keyring;
          setKeyring(krRes.keyring);
          setIdleTimeoutMinutes(normalizeIdleOption(krRes.keyring.idleTimeoutMinutes));
          setStatus("locked");
          setLockReason("startup");
        } else {
          keyringRef.current = null;
          setKeyring(null);
          setStatus("uninitialized");
          setLockReason(null);
        }
        setAuditEvents(audRes.events || []);
      } catch {
        if (!cancelled) setStatus("uninitialized");
      } finally {
        if (!cancelled) setIsLoadingKeyring(false);
      }
    };
    void loadAll();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, wipeRamKeys]);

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
        stepUpResolverRef.current = resolve;
        setStepUpPrompt({ actionLabel, mode: "password" });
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
      } catch {
        return false;
      }
    },
    [performStepUpReauth, logSecurityEvent, stepUpPrompt?.actionLabel]
  );

  const completeStepUpWithPassphrase = useCallback(
    async (passphrase: string): Promise<boolean> => {
      return completeStepUpWithPassword(passphrase);
    },
    [completeStepUpWithPassword]
  );

  const cancelStepUp = useCallback(() => {
    setStepUpPrompt(null);
    stepUpResolverRef.current?.(false);
    stepUpResolverRef.current = null;
  }, []);

  const persistKeyring = useCallback(async (nextKeyring: VaultKeyringRecord) => {
    await v2Client.saveVaultKeyring(nextKeyring);
    keyringRef.current = nextKeyring;
    setKeyring(nextKeyring);
  }, []);

  const setupVault = useCallback(
    async (passphrase: string, workspaceIds: string[]): Promise<string> => {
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
          `راه‌اندازی گاوصندوق رمزنگاری صفر-دانش برای ${toPersianDigits(sanitizedIds.length)} فضای کاری.`
        );
        return created.recoveryKey;
      } finally {
        setIsVaultBusy(false);
      }
    },
    [ownerId, idleTimeoutMinutes, persistKeyring, logSecurityEvent]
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

  const ensureWorkspaceDek = useCallback(
    async (workspaceId: string): Promise<CryptoKey | null> => {
      if (status !== "unlocked" || !keyringRef.current) return null;
      const sanitized = sanitizeVaultId(workspaceId, "ws");
      const existing = workspaceDeksRef.current.get(sanitized);
      if (existing) return existing;

      const task = keyringQueueRef.current.then(async (): Promise<CryptoKey | null> => {
        const rechecked = workspaceDeksRef.current.get(sanitized);
        if (rechecked) return rechecked;
        const latestKeyring = keyringRef.current;
        if (!latestKeyring || !recoveryKekRef.current) return null;
        const ok = await requestStepUp("ثبت کلید رمزنگاری فضای کاری جدید");
        if (!ok) return null;
        const wrappingKek = kekRef.current ?? recoveryKekRef.current;
        const provisioned = await provisionWorkspaceDek({
          uid: ownerId,
          keyring: latestKeyring,
          workspaceId: sanitized,
          kek: wrappingKek,
          recoveryKek: recoveryKekRef.current,
        });
        workspaceDeksRef.current.set(sanitized, provisioned.dek);
        await persistKeyring(provisioned.keyring);
        return provisioned.dek;
      });
      keyringQueueRef.current = task.catch(() => null);
      return task;
    },
    [status, ownerId, requestStepUp, persistKeyring]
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
        await persistKeyring(rotated.keyring);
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
        workspaceDeksRef.current.set(sanitized, rotated.newDek);
        await persistKeyring(rotated.keyring);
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

  const ensureGlobalLibraryDek = useCallback(
    async () => ensureWorkspaceDek(GLOBAL_LIBRARY_DEK_ID),
    [ensureWorkspaceDek]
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
      workspaceDeksRef.current.set(GLOBAL_LIBRARY_DEK_ID, rotated.newDek);
      await persistKeyring(rotated.keyring);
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
      setIdleTimeoutMinutes(minutes);
      lastActivityRef.current = Date.now();
      const latest = keyringRef.current;
      if (latest) {
        const ok = await requestStepUp("به‌روزرسانی زمان قفل خودکار");
        if (!ok) return;
        await persistKeyring({ ...latest, idleTimeoutMinutes: minutes });
      }
    },
    [requestStepUp, persistKeyring]
  );

  const getVaultEncryptionContext = useCallback((): VaultEncryptionContext | undefined => {
    if (status !== "unlocked" || workspaceDeksRef.current.size === 0) return undefined;
    return { workspaceDeks: workspaceDeksRef.current, keyVersion: keyring?.keyVersion ?? 1 };
  }, [status, keyring?.keyVersion]);

  const getLocalCacheDek = useCallback((): CryptoKey | null => {
    if (status !== "unlocked") return null;
    return workspaceDeksRef.current.get(LOCAL_CACHE_DEK_ID) ?? null;
  }, [status]);

  const openSetupDialog = useCallback(() => setIsSetupDialogOpen(true), []);
  const closeSetupDialog = useCallback(() => setIsSetupDialogOpen(false), []);

  const value = useMemo<VaultContextValue>(
    () => ({
      status,
      storageScope,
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
      getVaultEncryptionContext,
      getLocalCacheDek,
      setupVault,
      unlockVault,
      lockVault,
      ensureWorkspaceDek,
      ensureGlobalLibraryDek,
      rotatePassphrase,
      rotateActiveWorkspaceDek,
      rotateGlobalLibraryDek,
      revealRecoveryKey,
      updateIdleTimeout,
      requestStepUp,
      completeStepUpWithPassword,
      completeStepUpWithPassphrase,
      cancelStepUp,
      logSecurityEvent,
      refreshAuditLogs,
      verifyAuditLogsIntegrity,
    }),
    [
      status,
      storageScope,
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
      getVaultEncryptionContext,
      getLocalCacheDek,
      setupVault,
      unlockVault,
      lockVault,
      ensureWorkspaceDek,
      ensureGlobalLibraryDek,
      rotatePassphrase,
      rotateActiveWorkspaceDek,
      rotateGlobalLibraryDek,
      revealRecoveryKey,
      updateIdleTimeout,
      requestStepUp,
      completeStepUpWithPassword,
      completeStepUpWithPassphrase,
      cancelStepUp,
      logSecurityEvent,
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
