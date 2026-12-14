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
import { useFirebaseAuth } from "@/components/providers/firebase-provider";
import {
  appendLocalAuditEvent,
  appendSecurityAuditEvent,
  loadLocalAuditEvents,
  loadLocalVaultKeyring,
  loadSecurityAuditEvents,
  loadVaultKeyringFromFirestore,
  saveLocalVaultKeyring,
  saveVaultKeyringToFirestore,
} from "@/lib/firebase/vault-repository";
import {
  sanitizeFirestoreId,
  type VaultEncryptionContext,
} from "@/lib/firebase/workspace-repository";
import { toPersianDigits } from "@/lib/research-engine";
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

const LOCAL_OWNER_ID = "local_researcher";
const STEP_UP_FRESHNESS_SECONDS = 300; // 5 minutes
export type IdleTimeoutOption = 5 | 15 | 30 | 60;

export interface StepUpPromptState {
  actionLabel: string;
  mode: "google" | "passphrase";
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
  unlockVault: (
    secret: string,
    mode: "passphrase" | "recovery"
  ) => Promise<void>;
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
  completeStepUpWithGoogle: () => Promise<boolean>;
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

export function VaultProvider({ children }: { children: React.ReactNode }) {
  const { user, authReady, sessionAuthTimeSec, performStepUpReauth } =
    useFirebaseAuth();

  const isCloudVerified = Boolean(user && user.emailVerified);
  const storageScope: "cloud" | "local" = isCloudVerified ? "cloud" : "local";
  const ownerId = isCloudVerified && user ? user.uid : LOCAL_OWNER_ID;

  const [status, setStatus] = useState<VaultStatus>("uninitialized");
  const [keyring, setKeyring] = useState<VaultKeyringRecord | null>(null);
  const [idleTimeoutMinutes, setIdleTimeoutMinutes] =
    useState<IdleTimeoutOption>(15);
  const [lockReason, setLockReason] = useState<
    "manual" | "idle" | "startup" | null
  >(null);
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutUntilMs, setLockoutUntilMs] = useState<number | null>(null);
  const [isLoadingKeyring, setIsLoadingKeyring] = useState(true);
  const [isVaultBusy, setIsVaultBusy] = useState(false);
  const [needsPassphraseResetAfterRecovery, setNeedsPassphraseResetAfterRecovery] =
    useState(false);
  const [auditEvents, setAuditEvents] = useState<SecurityAuditEvent[]>([]);
  const [auditVerification, setAuditVerification] =
    useState<AuditChainVerificationResult | null>(null);
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);
  const [isSetupDialogOpen, setIsSetupDialogOpen] = useState(false);
  const [stepUpPrompt, setStepUpPrompt] = useState<StepUpPromptState | null>(
    null
  );

  // Ephemeral RAM-only cryptographic material (strictly wiped on lock or sign-out)
  const kekRef = useRef<CryptoKey | null>(null);
  const recoveryKekRef = useRef<CryptoKey | null>(null);
  const recoveryKeyRef = useRef<string | null>(null);
  const workspaceDeksRef = useRef<Map<string, CryptoKey>>(new Map());
  const lastActivityRef = useRef<number>(Date.now());
  const lastLocalStepUpRef = useRef<number>(0);
  const stepUpResolverRef = useRef<((ok: boolean) => void) | null>(null);
  const auditTailHashRef = useRef<string | undefined>(undefined);
  const keyringExistsInCloudRef = useRef<boolean>(false);

  const wipeRamKeys = useCallback(() => {
    kekRef.current = null;
    recoveryKekRef.current = null;
    recoveryKeyRef.current = null;
    workspaceDeksRef.current.clear();
    lastLocalStepUpRef.current = 0;
  }, []);

  const logSecurityEvent = useCallback(
    async (
      eventType: SecurityAuditEventType,
      severity: SecurityAuditSeverity,
      summary: string
    ) => {
      try {
        const created =
          storageScope === "cloud"
            ? await appendSecurityAuditEvent(ownerId, {
                eventType,
                severity,
                summary,
                lastHashHint: auditTailHashRef.current,
              })
            : await appendLocalAuditEvent(ownerId, {
                eventType,
                severity,
                summary,
              });
        auditTailHashRef.current = created.eventHash;
        setAuditEvents((prev) => [...prev, created].slice(-100));
        setAuditVerification(null);
      } catch {
        // Non-blocking audit write
      }
    },
    [ownerId, storageScope]
  );

  const refreshAuditLogs = useCallback(async () => {
    setIsLoadingAudit(true);
    try {
      const events =
        storageScope === "cloud"
          ? await loadSecurityAuditEvents(ownerId, 60)
          : loadLocalAuditEvents();
      setAuditEvents(events);
      auditTailHashRef.current =
        events.length > 0 ? events[events.length - 1].eventHash : undefined;
    } catch {
      // Handled via repository
    } finally {
      setIsLoadingAudit(false);
    }
  }, [ownerId, storageScope]);

  const verifyAuditLogsIntegrity = useCallback(async () => {
    const result = await verifyAuditChain(auditEvents);
    setAuditVerification(result);
    return result;
  }, [auditEvents]);

  // Hydrate keyring & audit logs whenever auth state or identity changes
  const prevOwnerRef = useRef<string | null>(null);
  useEffect(() => {
    if (!authReady) return;
    let cancelled = false;

    const prevOwner = prevOwnerRef.current;
    prevOwnerRef.current = ownerId;
    if (prevOwner && prevOwner !== ownerId) {
      wipeRamKeys();
      setAuditVerification(null);
      setFailedAttempts(0);
      setLockoutUntilMs(null);
      setNeedsPassphraseResetAfterRecovery(false);
    }

    setIsLoadingKeyring(true);
    const loadAll = async () => {
      try {
        const loadedKeyring =
          storageScope === "cloud"
            ? await loadVaultKeyringFromFirestore(ownerId)
            : loadLocalVaultKeyring();
        if (cancelled) return;

        if (loadedKeyring) {
          keyringExistsInCloudRef.current = storageScope === "cloud";
          setKeyring(loadedKeyring);
          setIdleTimeoutMinutes(
            normalizeIdleOption(loadedKeyring.idleTimeoutMinutes)
          );
          setStatus("locked");
          setLockReason("startup");
        } else {
          keyringExistsInCloudRef.current = false;
          setKeyring(null);
          setStatus("uninitialized");
          setLockReason(null);
        }

        const events =
          storageScope === "cloud"
            ? await loadSecurityAuditEvents(ownerId, 60)
            : loadLocalAuditEvents();
        if (cancelled) return;
        setAuditEvents(events);
        auditTailHashRef.current =
          events.length > 0 ? events[events.length - 1].eventHash : undefined;

        if (storageScope === "cloud" && prevOwner !== ownerId) {
          void appendSecurityAuditEvent(ownerId, {
            eventType: "sign_in",
            severity: "info",
            summary: "ورود موفق با حساب گوگل تأییدشده.",
            lastHashHint:
              events.length > 0
                ? events[events.length - 1].eventHash
                : undefined,
          })
            .then((ev) => {
              if (!cancelled) {
                auditTailHashRef.current = ev.eventHash;
                setAuditEvents((prev) => [...prev, ev].slice(-100));
              }
            })
            .catch(() => {});
        }
      } catch {
        if (!cancelled) {
          setStatus("uninitialized");
        }
      } finally {
        if (!cancelled) setIsLoadingKeyring(false);
      }
    };

    void loadAll();
    return () => {
      cancelled = true;
    };
  }, [authReady, ownerId, storageScope, wipeRamKeys]);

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
          ? `قفل خودکار گاوصندوق پس از ${idleTimeoutMinutes} دقیقه عدم فعالیت و پاک‌سازی کلیدها از حافظه.`
          : "قفل دستی گاوصندوق و پاک‌سازی کلیدهای رمزنگاری از حافظه موقت."
      );
    },
    [status, wipeRamKeys, logSecurityEvent, idleTimeoutMinutes]
  );

  // Idle inactivity watcher (only active when vault is unlocked)
  useEffect(() => {
    if (status !== "unlocked") return;
    lastActivityRef.current = Date.now();
    let lastMouseMark = 0;

    const markActivity = () => {
      lastActivityRef.current = Date.now();
    };
    const markMouseMove = () => {
      const now = Date.now();
      if (now - lastMouseMark > 5000) {
        lastMouseMark = now;
        lastActivityRef.current = now;
      }
    };

    window.addEventListener("pointerdown", markActivity, { passive: true });
    window.addEventListener("keydown", markActivity, { passive: true });
    window.addEventListener("touchstart", markActivity, { passive: true });
    window.addEventListener("mousemove", markMouseMove, { passive: true });

    const interval = window.setInterval(() => {
      const idleMs = Date.now() - lastActivityRef.current;
      if (idleMs >= idleTimeoutMinutes * 60 * 1000) {
        lockVault("idle");
      }
    }, 10_000);

    return () => {
      window.removeEventListener("pointerdown", markActivity);
      window.removeEventListener("keydown", markActivity);
      window.removeEventListener("touchstart", markActivity);
      window.removeEventListener("mousemove", markMouseMove);
      window.clearInterval(interval);
    };
  }, [status, idleTimeoutMinutes, lockVault]);

  const persistKeyring = useCallback(
    async (nextKeyring: VaultKeyringRecord) => {
      if (storageScope === "cloud") {
        await saveVaultKeyringToFirestore(
          ownerId,
          nextKeyring,
          keyringExistsInCloudRef.current
        );
        keyringExistsInCloudRef.current = true;
      } else {
        saveLocalVaultKeyring(nextKeyring);
      }
      setKeyring(nextKeyring);
    },
    [ownerId, storageScope]
  );

  const setupVault = useCallback(
    async (passphrase: string, workspaceIds: string[]): Promise<string> => {
      setIsVaultBusy(true);
      try {
        const sanitizedIds = workspaceIds.map((id) =>
          sanitizeFirestoreId(id, "ws")
        );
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
        lastLocalStepUpRef.current = Date.now();
        setStatus("unlocked");
        setLockReason(null);
        setFailedAttempts(0);
        setLockoutUntilMs(null);
        setNeedsPassphraseResetAfterRecovery(false);

        await logSecurityEvent(
          "vault_setup",
          "info",
          `راه‌اندازی گاوصندوق رمزنگاری صفر-دانش (PBKDF2-SHA256 ۶۰۰٬۰۰۰ تکرار + AES-256-GCM) برای ${toPersianDigits(sanitizedIds.length)} فضای کاری.`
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
      if (!keyring) {
        throw new Error("کلیددان گاوصندوق هنوز ایجاد نشده است.");
      }
      if (lockoutUntilMs && Date.now() < lockoutUntilMs) {
        const remaining = Math.ceil((lockoutUntilMs - Date.now()) / 1000);
        throw new Error(
          `به دلیل تلاش‌های ناموفق متوالی، لطفاً ${remaining} ثانیه دیگر تلاش کنید.`
        );
      }

      setIsVaultBusy(true);
      try {
        const unlocked = await unlockVaultKeyring({
          uid: ownerId,
          keyring,
          secret,
          mode,
        });
        kekRef.current = unlocked.kek;
        recoveryKekRef.current = unlocked.recoveryKek;
        recoveryKeyRef.current = unlocked.recoveryKey;
        workspaceDeksRef.current = unlocked.workspaceDeks;
        lastActivityRef.current = Date.now();
        if (mode === "passphrase") {
          lastLocalStepUpRef.current = Date.now();
        }
        setStatus("unlocked");
        setLockReason(null);
        setFailedAttempts(0);
        setLockoutUntilMs(null);
        setNeedsPassphraseResetAfterRecovery(mode === "recovery");

        await logSecurityEvent(
          "vault_unlock",
          mode === "recovery" ? "warning" : "info",
          mode === "recovery"
            ? "بازگشایی گاوصندوق با کلید بازیابی اضطراری (نیاز به تنظیم عبارت عبور جدید)."
            : "بازگشایی موفق گاوصندوق با عبارت عبور کاربر."
        );
      } catch (err) {
        const nextFails = failedAttempts + 1;
        setFailedAttempts(nextFails);
        if (nextFails >= 5) {
          const cooldownSec = Math.min(300, (nextFails - 4) * 30);
          setLockoutUntilMs(Date.now() + cooldownSec * 1000);
        }
        await logSecurityEvent(
          "vault_unlock_failed",
          nextFails >= 5 ? "critical" : "warning",
          `تلاش ناموفق برای بازگشایی گاوصندوق (تعداد خطا: ${nextFails}).`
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
      if (status !== "unlocked" || !keyring) return null;
      const sanitized = sanitizeFirestoreId(workspaceId, "ws");
      const existing = workspaceDeksRef.current.get(sanitized);
      if (existing) return existing;
      if (!kekRef.current || !recoveryKekRef.current) return null;

      const provisioned = await provisionWorkspaceDek({
        uid: ownerId,
        keyring,
        workspaceId: sanitized,
        kek: kekRef.current,
        recoveryKek: recoveryKekRef.current,
      });
      workspaceDeksRef.current.set(sanitized, provisioned.dek);
      await persistKeyring(provisioned.keyring);
      return provisioned.dek;
    },
    [status, keyring, ownerId, persistKeyring]
  );

  const requestStepUp = useCallback(
    async (actionLabel: string): Promise<boolean> => {
      if (storageScope === "cloud") {
        const nowSec = Math.floor(Date.now() / 1000);
        if (
          sessionAuthTimeSec &&
          nowSec - sessionAuthTimeSec <= STEP_UP_FRESHNESS_SECONDS
        ) {
          return true;
        }
        return new Promise<boolean>((resolve) => {
          stepUpResolverRef.current = resolve;
          setStepUpPrompt({ actionLabel, mode: "google" });
        });
      }

      if (status !== "unlocked") {
        return true;
      }
      if (Date.now() - lastLocalStepUpRef.current <= STEP_UP_FRESHNESS_SECONDS * 1000) {
        return true;
      }
      return new Promise<boolean>((resolve) => {
        stepUpResolverRef.current = resolve;
        setStepUpPrompt({ actionLabel, mode: "passphrase" });
      });
    },
    [storageScope, sessionAuthTimeSec, status]
  );

  const completeStepUpWithGoogle = useCallback(async (): Promise<boolean> => {
    try {
      await performStepUpReauth();
      await logSecurityEvent(
        "step_up_verified",
        "info",
        `تأیید هویت مجدد گوگل برای «${stepUpPrompt?.actionLabel ?? "عملیات حساس"}» انجام شد.`
      );
      setStepUpPrompt(null);
      stepUpResolverRef.current?.(true);
      stepUpResolverRef.current = null;
      return true;
    } catch {
      return false;
    }
  }, [performStepUpReauth, logSecurityEvent, stepUpPrompt?.actionLabel]);

  const completeStepUpWithPassphrase = useCallback(
    async (passphrase: string): Promise<boolean> => {
      if (!keyring) return false;
      try {
        await unlockVaultKeyring({
          uid: ownerId,
          keyring,
          secret: passphrase,
          mode: "passphrase",
        });
        lastLocalStepUpRef.current = Date.now();
        await logSecurityEvent(
          "step_up_verified",
          "info",
          `تأیید هویت مجدد عبارت عبور برای «${stepUpPrompt?.actionLabel ?? "عملیات حساس"}» انجام شد.`
        );
        setStepUpPrompt(null);
        stepUpResolverRef.current?.(true);
        stepUpResolverRef.current = null;
        return true;
      } catch {
        return false;
      }
    },
    [keyring, ownerId, logSecurityEvent, stepUpPrompt?.actionLabel]
  );

  const cancelStepUp = useCallback(() => {
    setStepUpPrompt(null);
    stepUpResolverRef.current?.(false);
    stepUpResolverRef.current = null;
  }, []);

  const rotatePassphrase = useCallback(
    async (newPassphrase: string): Promise<string> => {
      if (!keyring || status !== "unlocked") {
        throw new Error("برای تغییر عبارت عبور، ابتدا گاوصندوق را باز کنید.");
      }
      const authorized = await requestStepUp("چرخش عبارت عبور گاوصندوق");
      if (!authorized) {
        throw new Error("تأیید هویت مجدد لغو شد.");
      }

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
        lastLocalStepUpRef.current = Date.now();
        setNeedsPassphraseResetAfterRecovery(false);

        await logSecurityEvent(
          "passphrase_rotated",
          "warning",
          `عبارت عبور گاوصندوق و کلید بازیابی چرخش یافتند (نسخه کلید ${toPersianDigits(rotated.keyring.keyVersion)}).`
        );
        return rotated.newRecoveryKey;
      } finally {
        setIsVaultBusy(false);
      }
    },
    [keyring, status, requestStepUp, ownerId, persistKeyring, logSecurityEvent]
  );

  const rotateActiveWorkspaceDek = useCallback(
    async (
      workspaceId: string
    ): Promise<{ newDek: CryptoKey; newDekVersion: number } | null> => {
      if (!keyring || status !== "unlocked") return null;
      if (!kekRef.current || !recoveryKekRef.current) {
        throw new Error(
          "برای چرخش کلید فضای کاری، ابتدا عبارت عبور جدید خود را تنظیم کنید."
        );
      }
      const authorized = await requestStepUp("چرخش کلید رمزنگاری فضای کاری");
      if (!authorized) return null;

      setIsVaultBusy(true);
      try {
        const sanitized = sanitizeFirestoreId(workspaceId, "ws");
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
          `کلید رمزنگاری اختصاصی (DEK) فضای کاری «${sanitized}» به نسخه ${rotated.newDekVersion} چرخش یافت.`
        );
        return {
          newDek: rotated.newDek,
          newDekVersion: rotated.newDekVersion,
        };
      } finally {
        setIsVaultBusy(false);
      }
    },
    [keyring, status, requestStepUp, ownerId, persistKeyring, logSecurityEvent]
  );

  const ensureGlobalLibraryDek = useCallback(async (): Promise<CryptoKey | null> => {
    return ensureWorkspaceDek(GLOBAL_LIBRARY_DEK_ID);
  }, [ensureWorkspaceDek]);

  const rotateGlobalLibraryDek = useCallback(async (): Promise<{
    newDek: CryptoKey;
    newDekVersion: number;
  } | null> => {
    if (!keyring || status !== "unlocked") return null;
    if (!kekRef.current || !recoveryKekRef.current) {
      throw new Error(
        "برای چرخش کلید مخزن سراسری، ابتدا عبارت عبور جدید خود را تنظیم کنید."
      );
    }
    const authorized = await requestStepUp("چرخش کلید اختصاصی مخزن سراسری");
    if (!authorized) return null;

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
        `کلید رمزنگاری اختصاصی مخزن سراسری (Global DEK) به نسخه ${toPersianDigits(rotated.newDekVersion)} چرخش یافت.`
      );
      return {
        newDek: rotated.newDek,
        newDekVersion: rotated.newDekVersion,
      };
    } finally {
      setIsVaultBusy(false);
    }
  }, [keyring, status, requestStepUp, ownerId, persistKeyring, logSecurityEvent]);

  const revealRecoveryKey = useCallback(async (): Promise<string | null> => {
    if (status !== "unlocked") return null;
    const authorized = await requestStepUp("مشاهده و پشتیبان‌گیری کلید بازیابی");
    if (!authorized) return null;
    if (!recoveryKeyRef.current) return null;
    await logSecurityEvent(
      "recovery_exported",
      "warning",
      "کلید بازیابی اضطراری گاوصندوق پس از تأیید هویت مجدد مشاهده شد."
    );
    return recoveryKeyRef.current;
  }, [status, requestStepUp, logSecurityEvent]);

  const updateIdleTimeout = useCallback(
    async (minutes: IdleTimeoutOption) => {
      setIdleTimeoutMinutes(minutes);
      lastActivityRef.current = Date.now();
      if (keyring) {
        const updated: VaultKeyringRecord = {
          ...keyring,
          idleTimeoutMinutes: minutes,
        };
        await persistKeyring(updated);
      }
    },
    [keyring, persistKeyring]
  );

  const getVaultEncryptionContext = useCallback(():
    | VaultEncryptionContext
    | undefined => {
    if (status !== "unlocked" || workspaceDeksRef.current.size === 0) {
      return undefined;
    }
    return {
      workspaceDeks: workspaceDeksRef.current,
      keyVersion: keyring?.keyVersion ?? 1,
    };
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
      completeStepUpWithGoogle,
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
      completeStepUpWithGoogle,
      completeStepUpWithPassphrase,
      cancelStepUp,
      logSecurityEvent,
      refreshAuditLogs,
      verifyAuditLogsIntegrity,
    ]
  );

  return (
    <VaultContext.Provider value={value}>{children}</VaultContext.Provider>
  );
}

export function useVault(): VaultContextValue {
  const ctx = useContext(VaultContext);
  if (!ctx) {
    throw new Error("useVault must be used within a VaultProvider.");
  }
  return ctx;
}
