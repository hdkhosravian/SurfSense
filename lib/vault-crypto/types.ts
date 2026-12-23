/** Authenticated AES-256-GCM ciphertext envelope. */
export interface EncryptedEnvelope {
  v: 1;
  iv: string;
  ct: string;
  keyVersion: number;
}

/** Per-workspace Data Encryption Key wrapped twice: once with the passphrase KEK and once with the Recovery Key KEK. */
export interface WrappedWorkspaceDek {
  iv: string;
  wrappedKey: string;
  recoveryIv: string;
  recoveryWrappedKey: string;
  keyVersion: number;
}

/** Zero-knowledge keyring stored in `vault_keyrings` (contains zero plaintext secrets). */
export interface VaultKeyringRecord {
  kdf: "PBKDF2-SHA256";
  iterations: number;
  salt: string;
  recoverySalt: string;
  keyVersion: number;
  verifier: EncryptedEnvelope;
  recoveryVerifier: EncryptedEnvelope;
  wrappedRecoveryKey?: EncryptedEnvelope;
  wrappedWorkspaceDeks: Record<string, WrappedWorkspaceDek>;
  idleTimeoutMinutes: number;
}

/** `load_failed`: keys may exist on the server, so nothing may create or replace them. */
export type VaultStatus = "uninitialized" | "load_failed" | "locked" | "unlocked";

/** Things that happen only in the browser. The server records the rest itself. */
export type ClientAuditEventType =
  | "vault_setup"
  | "vault_unlock"
  | "vault_unlock_failed"
  | "vault_locked"
  | "passphrase_rotated"
  | "dek_rotated"
  | "global_dek_rotated"
  | "recovery_exported"
  | "step_up_verified";

export type SecurityAuditSeverity = "info" | "warning" | "critical";

export interface SecurityAuditEvent {
  id: string;
  seq: number;
  ownerId: string;
  workspaceId: string | null;
  actorUid: string;
  /** `client.<ClientAuditEventType>` for the browser's own events. */
  action: string;
  severity: SecurityAuditSeverity;
  details: Record<string, unknown>;
  prevHash: string;
  entryHash: string;
  createdAt: string;
}

export interface AuditChainVerificationResult {
  valid: boolean;
  checkedCount: number;
  brokenEventId?: string;
  reason?: string;
}

export interface PassphraseStrength {
  score: 0 | 1 | 2 | 3 | 4;
  valid: boolean;
  label: string;
  issues: string[];
}
