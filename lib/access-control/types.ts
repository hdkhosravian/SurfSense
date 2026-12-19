import type { FolderItem, SourceDocument } from "@/lib/types";

export type AccessRole = "owner" | "admin" | "editor" | "viewer" | "none";

/** Roles assignable via grants or folder/file overrides ('deny' explicitly restricts inherited access). */
export type GrantRole = "admin" | "editor" | "viewer" | "deny";

export type ShareLinkRole = "editor" | "viewer";

export type ContainerType = "workspace" | "global_library";

export type ResourceType =
  | "workspace"
  | "folder"
  | "document"
  | "global_library"
  | "global_folder"
  | "global_document";

export type AccessGrantStatus = "pending" | "active" | "declined" | "revoked";

export type ShareLinkStatus = "active" | "revoked";

export type ShareDekWrapMode = "passphrase" | "link_key";

/** AES-256-GCM wrapped container DEK for sharing Zero-Knowledge Vault resources without exposing plaintext keys. */
export interface WrappedSharedDekEnvelope {
  v: 1;
  mode: ShareDekWrapMode;
  iv: string;
  wrappedKey: string;
  salt: string;
  iterations?: number;
  keyVersion: number;
}

/** Direct grant or folder/file override record stored at /accessGrants/{grantId}. */
export interface AccessGrant {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerEmail?: string;
  granteeUid: string | null;
  granteeEmailNormalized: string;
  granteeDisplayName: string;
  containerType: ContainerType;
  containerId: string;
  containerName: string;
  resourceType: ResourceType;
  resourceId: string;
  resourceLabel: string;
  scopeFolderIds?: string[];
  role: GrantRole;
  status: AccessGrantStatus;
  expiresAt?: string | null;
  shareLinkId?: string | null;
  isVaultEncrypted?: boolean;
  wrappedSharedDek?: WrappedSharedDekEnvelope | null;
  createdByUid?: string;
  createdAt: string;
  updatedAt: string;
}

/** Expiring share link keyed by SHA-256 hash of a 192-bit token at /shareLinks/{linkHashId}. */
export interface ShareLinkRecord {
  id: string;
  ownerId: string;
  ownerName: string;
  containerType: ContainerType;
  containerId: string;
  containerName: string;
  resourceType: ResourceType;
  resourceId: string;
  resourceLabel: string;
  scopeFolderIds?: string[];
  role: ShareLinkRole;
  status: ShareLinkStatus;
  expiresAt: string;
  maxUses: number | null;
  usedCount: number;
  isVaultEncrypted?: boolean;
  wrappedSharedDek?: WrappedSharedDekEnvelope | null;
  /** Ephemeral full share URL kept only in local memory/session after creation so owner can copy it. */
  shareUrl?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Compiled O(1) Master Gate document stored at:
 * - /users/{ownerId}/workspaces/{workspaceId}/members/{memberUid}
 * - /users/{ownerId}/globalLibrary/main/members/{memberUid}
 */
export interface CompiledMemberGate {
  uid: string;
  ownerId: string;
  containerType: ContainerType;
  containerId: string;
  containerRole: "admin" | "editor" | "viewer" | "none";
  allowedFolderIds: string[];
  editableFolderIds: string[];
  readOnlyFolderIds: string[];
  deniedFolderIds: string[];
  allowedDocumentIds: string[];
  editableDocumentIds: string[];
  readOnlyDocumentIds: string[];
  deniedDocumentIds: string[];
  status: "active" | "revoked";
  expiresAt?: string | null;
  wrappedSharedDek?: WrappedSharedDekEnvelope | null;
  updatedAt: string;
}

export type AccessProvenance =
  | "owner"
  | "direct"
  | "inherited"
  | "overridden"
  | "denied"
  | "none";

export interface EffectiveCapabilities {
  canRead: boolean;
  canRunAiChat: boolean;
  canWriteContent: boolean;
  canCreateFolders: boolean;
  canDeleteContent: boolean;
  canManageAccess: boolean;
  canDeleteContainer: boolean;
}

export interface EffectiveAccessResult {
  effectiveRole: AccessRole;
  provenance: AccessProvenance;
  sourceGrant: AccessGrant | null;
  inheritedFromLabel?: string;
  inheritedFromType?: ResourceType;
  capabilities: EffectiveCapabilities;
}

export interface ResourceAccessEntry {
  granteeKey: string;
  granteeUid: string | null;
  granteeEmailNormalized: string;
  granteeDisplayName: string;
  effectiveRole: AccessRole;
  provenance: AccessProvenance;
  directGrant: AccessGrant | null;
  inheritedGrant: AccessGrant | null;
  inheritedFromLabel?: string;
  status: AccessGrantStatus;
  expiresAt?: string | null;
}

export interface CollaboratorResourceBreakdown {
  grantId: string;
  containerType: ContainerType;
  containerId: string;
  containerName: string;
  resourceType: ResourceType;
  resourceId: string;
  resourceLabel: string;
  role: GrantRole;
  status: AccessGrantStatus;
  expiresAt?: string | null;
  isOverride: boolean;
  isVaultEncrypted?: boolean;
}

export interface CollaboratorSummary {
  key: string;
  granteeUid: string | null;
  email: string;
  displayName: string;
  highestRole: AccessRole;
  status: "active" | "pending" | "expired" | "restricted";
  totalGrants: number;
  overrideCount: number;
  containersCount: number;
  lastUpdatedAt: string;
  grants: CollaboratorResourceBreakdown[];
}

export interface ShareTargetContext {
  containerType: ContainerType;
  containerId: string;
  containerName: string;
  resourceType: ResourceType;
  resourceId: string;
  resourceLabel: string;
  folderId?: string | null;
  isVaultEncrypted?: boolean;
}

/** Active collaborator view session when opening a resource shared by another owner. */
export interface ActiveSharedSession {
  grantId: string;
  ownerId: string;
  ownerName: string;
  containerType: ContainerType;
  containerId: string;
  containerName: string;
  resourceType: ResourceType;
  resourceId: string;
  resourceLabel: string;
  effectiveRole: AccessRole;
  capabilities: EffectiveCapabilities;
  isVaultEncrypted: boolean;
  isUnlocked: boolean;
  wrappedSharedDek?: WrappedSharedDekEnvelope | null;
  folders: FolderItem[];
  documents: SourceDocument[];
  /** All active grants for this collaborator in the container, enabling per-folder/per-file capability checks. */
  containerGrants?: AccessGrant[];
  /** Collaborator identity used when resolving per-folder or per-file overrides inside the shared session. */
  viewerIdentity?: { uid: string | null; email: string | null };
  /** True when loaded from local preview sample data rather than live multi-user Firestore. */
  isPreviewDemo?: boolean;
}
