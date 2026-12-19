/** Authenticated AES-256-GCM ciphertext envelope persisted to Firestore or localStorage. */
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

/** Zero-knowledge keyring stored at /users/{uid}/vault/keyring (contains zero plaintext secrets). */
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

export type VaultStatus = "uninitialized" | "locked" | "unlocked";

export type SecurityAuditEventType =
  | "sign_in"
  | "sign_out"
  | "vault_setup"
  | "vault_unlock"
  | "vault_unlock_failed"
  | "vault_locked"
  | "passphrase_rotated"
  | "dek_rotated"
  | "recovery_exported"
  | "step_up_verified"
  | "workspace_deleted"
  | "local_cache_wiped"
  | "global_folder_policy_changed"
  | "global_file_uploaded"
  | "global_file_trashed"
  | "global_file_restored"
  | "global_file_purged"
  | "global_dek_rotated"
  | "workspace_global_toggle"
  | "access_granted"
  | "access_role_changed"
  | "access_override_set"
  | "access_revoked"
  | "share_link_created"
  | "share_link_redeemed"
  | "share_link_revoked";

export type SecurityAuditSeverity = "info" | "warning" | "critical";

export interface SecurityAuditEvent {
  id: string;
  ownerId: string;
  eventType: SecurityAuditEventType;
  severity: SecurityAuditSeverity;
  summary: string;
  prevHash: string;
  eventHash: string;
  clientTimestampIso: string;
}

export interface AuditChainVerificationResult {
  valid: boolean;
  checkedCount: number;
  brokenAtIndex?: number;
  brokenEventId?: string;
  reason?: string;
}

export interface PassphraseStrength {
  score: 0 | 1 | 2 | 3 | 4;
  valid: boolean;
  label: string;
  issues: string[];
}
