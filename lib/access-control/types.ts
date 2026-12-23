import type { FolderItem, SourceDocument } from "@/lib/types";

export type AccessRole = "owner" | "admin" | "editor" | "viewer" | "none";

/** Roles assignable via grants or folder/file overrides ('deny' explicitly restricts inherited access). */
export type GrantRole = "admin" | "editor" | "viewer" | "deny";

export type ShareLinkRole = "editor" | "viewer";

export type ResourceType = "workspace" | "folder" | "document";

export type AccessGrantStatus = "pending" | "active" | "declined" | "revoked";

export type ShareLinkStatus = "active" | "revoked";

/** One permission given to one person on a workspace, a folder or a document. */
export interface AccessGrant {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerEmail?: string;
  granteeUid: string | null;
  granteeEmailNormalized: string;
  granteeDisplayName: string;
  containerId: string;
  containerName: string;
  resourceType: ResourceType;
  resourceId: string;
  resourceLabel: string;
  role: GrantRole;
  status: AccessGrantStatus;
  expiresAt?: string | null;
  createdAt: string;
  updatedAt: string;
}

/** A share link. The server keeps only the hash of its token. */
export interface ShareLinkRecord {
  id: string;
  containerId: string;
  resourceType: ResourceType;
  resourceId: string;
  resourceLabel: string;
  role: ShareLinkRole;
  status: ShareLinkStatus;
  expiresAt: string;
  maxUses: number;
  usedCount: number;
  hasPassword: boolean;
  /** Known only right after creation, because the server never returns the token again. */
  shareUrl?: string;
  createdAt: string;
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
  /** Closed by a rule above this item, so nothing set here can open it. */
  deniedFromAbove: boolean;
  status: AccessGrantStatus;
  expiresAt?: string | null;
}

export interface CollaboratorResourceBreakdown {
  grantId: string;
  containerId: string;
  containerName: string;
  resourceType: ResourceType;
  resourceId: string;
  resourceLabel: string;
  role: GrantRole;
  status: AccessGrantStatus;
  expiresAt?: string | null;
  isOverride: boolean;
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
  containerId: string;
  containerName: string;
  resourceType: ResourceType;
  resourceId: string;
  resourceLabel: string;
  folderId?: string | null;
}

/** Active collaborator view session when opening a resource shared by another owner. */
export interface ActiveSharedSession {
  grantId: string;
  ownerId: string;
  ownerName: string;
  containerId: string;
  containerName: string;
  resourceType: ResourceType;
  resourceId: string;
  resourceLabel: string;
  effectiveRole: AccessRole;
  capabilities: EffectiveCapabilities;
  folders: FolderItem[];
  documents: SourceDocument[];
  /** Every grant of this person in the workspace, because another one can raise or close a folder or a file. */
  containerGrants: AccessGrant[];
  viewerIdentity: { uid: string | null; email: string | null };
}
