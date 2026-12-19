import {
  getDescendantFolderIds,
  getFolderBreadcrumbs,
} from "@/lib/directory-tree";
import type { FolderItem, SourceDocument } from "@/lib/types";
import type {
  AccessGrant,
  AccessProvenance,
  AccessRole,
  CollaboratorResourceBreakdown,
  CollaboratorSummary,
  CompiledMemberGate,
  ContainerType,
  EffectiveAccessResult,
  EffectiveCapabilities,
  GrantRole,
  ResourceAccessEntry,
  ResourceType,
  WrappedSharedDekEnvelope,
} from "./types";

export const MAX_GATE_FOLDER_IDS = 150;
export const MAX_GATE_DOCUMENT_IDS = 400;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ROLE_RANK: Record<AccessRole, number> = {
  owner: 4,
  admin: 3,
  editor: 2,
  viewer: 1,
  none: 0,
};

function roleWeight(role: GrantRole | AccessRole): number {
  if (role === "deny") return 0;
  return ROLE_RANK[role] ?? 0;
}

export const ROLE_LABELS_FA: Record<AccessRole | GrantRole, string> = {
  owner: "مالک",
  admin: "مدیر دسترسی",
  editor: "ویرایشگر",
  viewer: "مشاهده‌گر",
  deny: "محدود / مسدود",
  none: "بدون دسترسی",
};

export const RESOURCE_TYPE_LABELS_FA: Record<ResourceType, string> = {
  workspace: "فضای کاری",
  folder: "پوشه فضای کاری",
  document: "سند فضای کاری",
  global_library: "مخزن سراسری",
  global_folder: "پوشه سراسری",
  global_document: "سند سراسری",
};

export const GRANT_STATUS_LABELS_FA: Record<AccessGrant["status"], string> = {
  active: "فعال",
  pending: "در انتظار پذیرش",
  declined: "ردشده",
  revoked: "لغوشده",
};

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(raw: string): boolean {
  const normalized = normalizeEmail(raw);
  return normalized.length >= 5 && normalized.length <= 254 && EMAIL_PATTERN.test(normalized);
}

export function isGrantExpired(
  grant: Pick<AccessGrant, "expiresAt">,
  nowMs = Date.now()
): boolean {
  if (!grant.expiresAt) return false;
  const parsed = Date.parse(grant.expiresAt);
  if (Number.isNaN(parsed)) return false;
  return parsed <= nowMs;
}

export function isGrantEffective(
  grant: AccessGrant,
  options: { includePending?: boolean; nowMs?: number } = {}
): boolean {
  const nowMs = options.nowMs ?? Date.now();
  if (grant.status === "revoked" || grant.status === "declined") return false;
  if (grant.status === "pending" && !options.includePending) return false;
  if (isGrantExpired(grant, nowMs)) return false;
  return true;
}

export function getCapabilitiesForRole(role: AccessRole): EffectiveCapabilities {
  switch (role) {
    case "owner":
      return {
        canRead: true,
        canRunAiChat: true,
        canWriteContent: true,
        canCreateFolders: true,
        canDeleteContent: true,
        canManageAccess: true,
        canDeleteContainer: true,
      };
    case "admin":
      return {
        canRead: true,
        canRunAiChat: true,
        canWriteContent: true,
        canCreateFolders: true,
        canDeleteContent: true,
        canManageAccess: true,
        canDeleteContainer: false,
      };
    case "editor":
      return {
        canRead: true,
        canRunAiChat: true,
        canWriteContent: true,
        canCreateFolders: true,
        canDeleteContent: true,
        canManageAccess: false,
        canDeleteContainer: false,
      };
    case "viewer":
      return {
        canRead: true,
        canRunAiChat: true,
        canWriteContent: false,
        canCreateFolders: false,
        canDeleteContent: false,
        canManageAccess: false,
        canDeleteContainer: false,
      };
    case "none":
    default:
      return {
        canRead: false,
        canRunAiChat: false,
        canWriteContent: false,
        canCreateFolders: false,
        canDeleteContent: false,
        canManageAccess: false,
        canDeleteContainer: false,
      };
  }
}

export function canActorAssignRole(
  actorRole: AccessRole,
  targetRole: GrantRole
): boolean {
  if (actorRole === "owner") return true;
  if (actorRole === "admin") {
    return targetRole === "admin" || targetRole === "editor" || targetRole === "viewer" || targetRole === "deny";
  }
  return false;
}

export function computeExpiryIso(
  preset: "never" | "24h" | "7d" | "30d" | "custom",
  customIso?: string | null,
  nowMs = Date.now()
): string | null {
  if (preset === "never") return null;
  if (preset === "24h") return new Date(nowMs + 24 * 60 * 60 * 1000).toISOString();
  if (preset === "7d") return new Date(nowMs + 7 * 24 * 60 * 60 * 1000).toISOString();
  if (preset === "30d") return new Date(nowMs + 30 * 24 * 60 * 60 * 1000).toISOString();
  if (preset === "custom" && customIso) {
    const parsed = Date.parse(customIso);
    if (!Number.isNaN(parsed) && parsed > nowMs) {
      return new Date(parsed).toISOString();
    }
  }
  return null;
}

function getGranteeIdentityKey(grant: Pick<AccessGrant, "granteeUid" | "granteeEmailNormalized">): string {
  const email = normalizeEmail(grant.granteeEmailNormalized);
  if (email) return `email:${email}`;
  return grant.granteeUid ? `uid:${grant.granteeUid}` : "unknown";
}

function grantMatchesUser(
  grant: AccessGrant,
  user: { uid?: string | null; email?: string | null }
): boolean {
  if (user.uid && grant.granteeUid && grant.granteeUid === user.uid) return true;
  if (user.email && normalizeEmail(user.email) === normalizeEmail(grant.granteeEmailNormalized)) {
    return true;
  }
  return false;
}

function containerRootType(containerType: ContainerType): ResourceType {
  return containerType === "global_library" ? "global_library" : "workspace";
}

function folderResourceType(containerType: ContainerType): ResourceType {
  return containerType === "global_library" ? "global_folder" : "folder";
}

function documentResourceType(containerType: ContainerType): ResourceType {
  return containerType === "global_library" ? "global_document" : "document";
}

interface AncestorNode {
  resourceType: ResourceType;
  resourceId: string;
}

function buildAncestorChain(params: {
  containerType: ContainerType;
  containerId: string;
  resourceType: ResourceType;
  resourceId: string;
  folderId?: string | null;
  folders: FolderItem[];
}): AncestorNode[] {
  const rootNode: AncestorNode = {
    resourceType: containerRootType(params.containerType),
    resourceId: params.containerId,
  };
  const fType = folderResourceType(params.containerType);
  const dType = documentResourceType(params.containerType);

  if (params.resourceType === "workspace" || params.resourceType === "global_library") {
    return [rootNode];
  }

  if (params.resourceType === "folder" || params.resourceType === "global_folder") {
    const crumbs = getFolderBreadcrumbs(params.resourceId, params.folders);
    const folderNodes: AncestorNode[] = [...crumbs]
      .reverse()
      .map((f) => ({ resourceType: fType, resourceId: f.id }));
    if (folderNodes.length === 0) {
      folderNodes.push({ resourceType: fType, resourceId: params.resourceId });
    }
    return [...folderNodes, rootNode];
  }

  // Document node -> enclosing folder chain (nearest first) -> root container
  const docNode: AncestorNode = { resourceType: dType, resourceId: params.resourceId };
  const folderNodes: AncestorNode[] = params.folderId
    ? [...getFolderBreadcrumbs(params.folderId, params.folders)]
        .reverse()
        .map((f) => ({ resourceType: fType, resourceId: f.id }))
    : [];
  return [docNode, ...folderNodes, rootNode];
}

/**
 * Resolves a user's effective role and provenance for a target workspace, folder, file, or Global Library item.
 * Nearest explicit rule in the ancestor chain wins (enabling subfolder downgrades, upgrades, and explicit 'deny' overrides)
 * while direct folder/file grants never leak upward to parent or sibling nodes.
 */
export function resolveEffectiveAccess(params: {
  user: { uid?: string | null; email?: string | null };
  ownerId: string;
  containerType: ContainerType;
  containerId: string;
  resourceType: ResourceType;
  resourceId: string;
  folderId?: string | null;
  folders: FolderItem[];
  grants: AccessGrant[];
  includePending?: boolean;
  nowMs?: number;
}): EffectiveAccessResult {
  if (params.user.uid && params.user.uid === params.ownerId) {
    return {
      effectiveRole: "owner",
      provenance: "owner",
      sourceGrant: null,
      capabilities: getCapabilitiesForRole("owner"),
    };
  }

  const relevantGrants = params.grants.filter(
    (g) =>
      g.containerType === params.containerType &&
      g.containerId === params.containerId &&
      isGrantEffective(g, {
        includePending: params.includePending,
        nowMs: params.nowMs,
      }) &&
      grantMatchesUser(g, params.user)
  );

  if (relevantGrants.length === 0) {
    return {
      effectiveRole: "none",
      provenance: "none",
      sourceGrant: null,
      capabilities: getCapabilitiesForRole("none"),
    };
  }

  const byNodeKey = new Map<string, AccessGrant>();
  for (const grant of relevantGrants) {
    const key = `${grant.resourceType}:${grant.resourceId}`;
    const prev = byNodeKey.get(key);
    // If multiple records exist for the same exact node, 'deny' takes precedence; otherwise latest updatedAt
    if (
      !prev ||
      grant.role === "deny" ||
      (prev.role !== "deny" && grant.updatedAt >= prev.updatedAt)
    ) {
      byNodeKey.set(key, grant);
    }
  }

  const chain = buildAncestorChain({
    containerType: params.containerType,
    containerId: params.containerId,
    resourceType: params.resourceType,
    resourceId: params.resourceId,
    folderId: params.folderId,
    folders: params.folders,
  });

  let nearestGrant: AccessGrant | null = null;
  let nearestDepth = -1;
  let ancestorGrant: AccessGrant | null = null;

  for (let idx = 0; idx < chain.length; idx += 1) {
    const node = chain[idx];
    const matched = byNodeKey.get(`${node.resourceType}:${node.resourceId}`);
    if (matched) {
      if (nearestGrant === null) {
        nearestGrant = matched;
        nearestDepth = idx;
      } else if (ancestorGrant === null) {
        ancestorGrant = matched;
      }
    }
  }

  if (!nearestGrant) {
    return {
      effectiveRole: "none",
      provenance: "none",
      sourceGrant: null,
      capabilities: getCapabilitiesForRole("none"),
    };
  }

  if (nearestGrant.role === "deny") {
    return {
      effectiveRole: "none",
      provenance: "denied",
      sourceGrant: nearestGrant,
      inheritedFromLabel: nearestDepth > 0 ? nearestGrant.resourceLabel : undefined,
      inheritedFromType: nearestDepth > 0 ? nearestGrant.resourceType : undefined,
      capabilities: getCapabilitiesForRole("none"),
    };
  }

  let provenance: AccessProvenance;
  if (nearestDepth === 0) {
    provenance = ancestorGrant ? "overridden" : "direct";
  } else {
    provenance = "inherited";
  }

  return {
    effectiveRole: nearestGrant.role,
    provenance,
    sourceGrant: nearestGrant,
    inheritedFromLabel: nearestDepth > 0 ? nearestGrant.resourceLabel : undefined,
    inheritedFromType: nearestDepth > 0 ? nearestGrant.resourceType : undefined,
    capabilities: getCapabilitiesForRole(nearestGrant.role),
  };
}

/**
 * Lists all direct and inherited collaborators for a specific resource (Workspace, Folder, File, or Global Library),
 * used by the Contextual Share Modal so owners can inspect provenance and apply folder-level overrides.
 */
export function resolveResourceAccessList(params: {
  ownerId: string;
  containerType: ContainerType;
  containerId: string;
  resourceType: ResourceType;
  resourceId: string;
  folderId?: string | null;
  folders: FolderItem[];
  grants: AccessGrant[];
  nowMs?: number;
}): ResourceAccessEntry[] {
  const nowMs = params.nowMs ?? Date.now();
  const containerGrants = params.grants.filter(
    (g) =>
      g.containerType === params.containerType &&
      g.containerId === params.containerId &&
      isGrantEffective(g, { includePending: true, nowMs })
  );

  const chain = buildAncestorChain({
    containerType: params.containerType,
    containerId: params.containerId,
    resourceType: params.resourceType,
    resourceId: params.resourceId,
    folderId: params.folderId,
    folders: params.folders,
  });

  const userBuckets = new Map<
    string,
    {
      uid: string | null;
      email: string;
      displayName: string;
      grants: AccessGrant[];
    }
  >();

  for (const grant of containerGrants) {
    const key = getGranteeIdentityKey(grant);
    const bucket = userBuckets.get(key) ?? {
      uid: grant.granteeUid,
      email: normalizeEmail(grant.granteeEmailNormalized),
      displayName: grant.granteeDisplayName || grant.granteeEmailNormalized,
      grants: [],
    };
    if (!bucket.uid && grant.granteeUid) bucket.uid = grant.granteeUid;
    if (grant.granteeDisplayName) bucket.displayName = grant.granteeDisplayName;
    bucket.grants.push(grant);
    userBuckets.set(key, bucket);
  }

  const entries: ResourceAccessEntry[] = [];

  for (const [key, bucket] of userBuckets.entries()) {
    const byNode = new Map<string, AccessGrant>();
    for (const g of bucket.grants) {
      const nodeKey = `${g.resourceType}:${g.resourceId}`;
      const prev = byNode.get(nodeKey);
      if (
        !prev ||
        g.role === "deny" ||
        (prev.role !== "deny" && g.updatedAt >= prev.updatedAt)
      ) {
        byNode.set(nodeKey, g);
      }
    }

    const directNode = chain[0];
    const directGrant = byNode.get(`${directNode.resourceType}:${directNode.resourceId}`) ?? null;

    let inheritedGrant: AccessGrant | null = null;
    for (let i = 1; i < chain.length; i += 1) {
      const candidate = byNode.get(`${chain[i].resourceType}:${chain[i].resourceId}`);
      if (candidate) {
        inheritedGrant = candidate;
        break;
      }
    }

    if (!directGrant && !inheritedGrant) {
      continue;
    }

    const effectiveGrant = directGrant ?? inheritedGrant!;
    let effectiveRole: AccessRole = effectiveGrant.role === "deny" ? "none" : effectiveGrant.role;
    let provenance: AccessProvenance;

    if (effectiveGrant.role === "deny") {
      provenance = "denied";
      effectiveRole = "none";
    } else if (directGrant && inheritedGrant) {
      provenance = "overridden";
    } else if (directGrant) {
      provenance = "direct";
    } else {
      provenance = "inherited";
    }

    entries.push({
      granteeKey: key,
      granteeUid: bucket.uid,
      granteeEmailNormalized: bucket.email,
      granteeDisplayName: bucket.displayName,
      effectiveRole,
      provenance,
      directGrant,
      inheritedGrant,
      inheritedFromLabel:
        !directGrant && inheritedGrant
          ? inheritedGrant.resourceLabel
          : inheritedGrant
            ? inheritedGrant.resourceLabel
            : undefined,
      status: effectiveGrant.status,
      expiresAt: effectiveGrant.expiresAt ?? null,
    });
  }

  entries.sort((a, b) => {
    const rankDiff = ROLE_RANK[b.effectiveRole] - ROLE_RANK[a.effectiveRole];
    if (rankDiff !== 0) return rankDiff;
    return a.granteeEmailNormalized.localeCompare(b.granteeEmailNormalized);
  });

  return entries;
}

/**
 * Compiles all active grants and folder/file overrides for a single member inside a container into a compact
 * O(1) CompiledMemberGate document for Firestore security rules enforcement.
 */
export function compileMemberGate(params: {
  memberUid: string;
  memberEmail?: string | null;
  ownerId: string;
  containerType: ContainerType;
  containerId: string;
  folders: FolderItem[];
  documents: SourceDocument[];
  grants: AccessGrant[];
  nowMs?: number;
}): CompiledMemberGate {
  const nowMs = params.nowMs ?? Date.now();
  const userGrants = params.grants.filter(
    (g) =>
      g.containerType === params.containerType &&
      g.containerId === params.containerId &&
      isGrantEffective(g, { includePending: false, nowMs }) &&
      grantMatchesUser(g, { uid: params.memberUid, email: params.memberEmail })
  );

  const rootRes = resolveEffectiveAccess({
    user: { uid: params.memberUid, email: params.memberEmail },
    ownerId: params.ownerId,
    containerType: params.containerType,
    containerId: params.containerId,
    resourceType: containerRootType(params.containerType),
    resourceId: params.containerId,
    folders: params.folders,
    grants: userGrants,
    includePending: false,
    nowMs,
  });

  const containerRole: CompiledMemberGate["containerRole"] =
    rootRes.effectiveRole === "admin" ||
    rootRes.effectiveRole === "editor" ||
    rootRes.effectiveRole === "viewer"
      ? rootRes.effectiveRole
      : "none";

  const allowedFolderIds: string[] = [];
  const editableFolderIds: string[] = [];
  const readOnlyFolderIds: string[] = [];
  const deniedFolderIds: string[] = [];
  const fType = folderResourceType(params.containerType);

  for (const folder of params.folders) {
    const res = resolveEffectiveAccess({
      user: { uid: params.memberUid, email: params.memberEmail },
      ownerId: params.ownerId,
      containerType: params.containerType,
      containerId: params.containerId,
      resourceType: fType,
      resourceId: folder.id,
      folders: params.folders,
      grants: userGrants,
      includePending: false,
      nowMs,
    });

    if (res.provenance === "denied") {
      deniedFolderIds.push(folder.id);
    } else if (res.capabilities.canRead) {
      allowedFolderIds.push(folder.id);
      if (res.capabilities.canWriteContent) {
        editableFolderIds.push(folder.id);
      } else {
        readOnlyFolderIds.push(folder.id);
      }
    }
  }

  // Also preserve explicit folder deny grants even if folder wasn't in the passed snapshot
  for (const g of userGrants) {
    if (g.resourceType === fType && g.role === "deny") {
      const denyTargets = g.scopeFolderIds?.length ? g.scopeFolderIds : [g.resourceId];
      for (const fid of denyTargets) {
        if (!deniedFolderIds.includes(fid)) {
          deniedFolderIds.push(fid);
        }
      }
      for (const descId of getDescendantFolderIds(g.resourceId, params.folders)) {
        if (!deniedFolderIds.includes(descId)) {
          deniedFolderIds.push(descId);
        }
      }
    }
  }

  // Also preserve explicit direct positive folder grants even if the folders snapshot was partial
  for (const g of userGrants) {
    if (g.resourceType === fType && g.role !== "deny") {
      const folderIds = g.scopeFolderIds?.length ? g.scopeFolderIds : [g.resourceId];
      for (const fid of folderIds) {
        if (deniedFolderIds.includes(fid)) continue;
        if (!allowedFolderIds.includes(fid)) {
          allowedFolderIds.push(fid);
        }
        if (g.role === "admin" || g.role === "editor") {
          if (!editableFolderIds.includes(fid) && !readOnlyFolderIds.includes(fid)) {
            editableFolderIds.push(fid);
          }
        } else if (g.role === "viewer") {
          if (!readOnlyFolderIds.includes(fid) && !editableFolderIds.includes(fid)) {
            readOnlyFolderIds.push(fid);
          }
        }
      }
    }
  }

  const allowedDocumentIds: string[] = [];
  const editableDocumentIds: string[] = [];
  const readOnlyDocumentIds: string[] = [];
  const deniedDocumentIds: string[] = [];
  const dType = documentResourceType(params.containerType);

  for (const docItem of params.documents) {
    const res = resolveEffectiveAccess({
      user: { uid: params.memberUid, email: params.memberEmail },
      ownerId: params.ownerId,
      containerType: params.containerType,
      containerId: params.containerId,
      resourceType: dType,
      resourceId: docItem.id,
      folderId: docItem.folderId,
      folders: params.folders,
      grants: userGrants,
      includePending: false,
      nowMs,
    });

    if (res.provenance === "denied") {
      deniedDocumentIds.push(docItem.id);
    } else if (res.capabilities.canRead) {
      allowedDocumentIds.push(docItem.id);
      if (res.capabilities.canWriteContent) {
        editableDocumentIds.push(docItem.id);
      } else {
        readOnlyDocumentIds.push(docItem.id);
      }
    }
  }

  // Include explicit direct document grants/denies even if documents list was partial
  for (const g of userGrants) {
    if (g.resourceType === dType) {
      if (g.role === "deny") {
        if (!deniedDocumentIds.includes(g.resourceId)) deniedDocumentIds.push(g.resourceId);
      } else {
        if (!allowedDocumentIds.includes(g.resourceId) && !deniedDocumentIds.includes(g.resourceId)) {
          allowedDocumentIds.push(g.resourceId);
        }
        if (
          (g.role === "admin" || g.role === "editor") &&
          !editableDocumentIds.includes(g.resourceId) &&
          !deniedDocumentIds.includes(g.resourceId)
        ) {
          editableDocumentIds.push(g.resourceId);
        } else if (
          g.role === "viewer" &&
          !readOnlyDocumentIds.includes(g.resourceId) &&
          !editableDocumentIds.includes(g.resourceId) &&
          !deniedDocumentIds.includes(g.resourceId)
        ) {
          readOnlyDocumentIds.push(g.resourceId);
        }
      }
    }
  }

  const hasAnyReadAccess =
    containerRole !== "none" ||
    allowedFolderIds.length > 0 ||
    allowedDocumentIds.length > 0;

  // Pick the highest keyVersion (and most recently updated) non-null wrappedSharedDek from active grants
  const dekGrant = userGrants
    .filter((g) => Boolean(g.wrappedSharedDek) && g.role !== "deny")
    .sort((a, b) => {
      const vDiff = (b.wrappedSharedDek?.keyVersion ?? 0) - (a.wrappedSharedDek?.keyVersion ?? 0);
      if (vDiff !== 0) return vDiff;
      return b.updatedAt.localeCompare(a.updatedAt);
    })[0];

  // Bound gate expiry whenever any temporary positive grant contributes elevated privileges or extra scope,
  // preventing a temporary editor/admin grant from becoming permanent when combined with a permanent viewer grant.
  const positiveGrants = userGrants.filter((g) => g.role !== "deny");
  const expiringPositive = positiveGrants
    .map((g) => ({ grant: g, ts: g.expiresAt ? Date.parse(g.expiresAt) : Number.NaN }))
    .filter((entry) => Number.isFinite(entry.ts));
  const permanentPositive = positiveGrants.filter((g) => !g.expiresAt);

  let gateExpiresAt: string | null = null;
  if (positiveGrants.length > 0 && expiringPositive.length > 0) {
    if (permanentPositive.length === 0) {
      // All active positive grants expire: gate expires at the earliest expiring elevation or latest remaining grant.
      const maxRoleWeight = Math.max(
        ...expiringPositive.map((e) => roleWeight(e.grant.role))
      );
      const topRoleExpiries = expiringPositive
        .filter((e) => roleWeight(e.grant.role) === maxRoleWeight)
        .map((e) => e.ts);
      const boundedTs = Math.min(...topRoleExpiries);
      gateExpiresAt = Number.isFinite(boundedTs) ? new Date(boundedTs).toISOString() : null;
    } else {
      // Mix of permanent and expiring grants: if any expiring grant elevates role or adds scope beyond permanent grants,
      // bound gateExpiresAt to the earliest such expiring grant so Firestore forces re-compilation upon expiry.
      const maxPermContainerWeight = Math.max(
        0,
        ...permanentPositive
          .filter((g) => g.resourceType === params.containerType)
          .map((g) => roleWeight(g.role))
      );
      const permScopeSet = new Set(
        permanentPositive.map((g) => `${g.resourceType}:${g.resourceId}:${roleWeight(g.role)}`)
      );
      const elevatingExpiries = expiringPositive.filter(({ grant }) => {
        if (grant.resourceType === params.containerType) {
          return roleWeight(grant.role) > maxPermContainerWeight;
        }
        return !permScopeSet.has(
          `${grant.resourceType}:${grant.resourceId}:${roleWeight(grant.role)}`
        );
      });
      if (elevatingExpiries.length > 0) {
        const earliestElevatedTs = Math.min(...elevatingExpiries.map((e) => e.ts));
        gateExpiresAt = Number.isFinite(earliestElevatedTs)
          ? new Date(earliestElevatedTs).toISOString()
          : null;
      }
    }
  }

  // Prioritize explicit direct deny grants first; if deny lists overflow Firestore rule caps,
  // fail closed on containerRole so denied items cannot silently leak past the slice boundary.
  const explicitDeniedFolders = new Set(
    userGrants
      .filter((g) => g.resourceType === fType && g.role === "deny")
      .map((g) => g.resourceId)
  );
  const explicitDeniedDocs = new Set(
    userGrants
      .filter((g) => g.resourceType === dType && g.role === "deny")
      .map((g) => g.resourceId)
  );
  const orderedDeniedFolders = [
    ...Array.from(explicitDeniedFolders),
    ...deniedFolderIds.filter((id) => !explicitDeniedFolders.has(id)),
  ];
  const orderedDeniedDocs = [
    ...Array.from(explicitDeniedDocs),
    ...deniedDocumentIds.filter((id) => !explicitDeniedDocs.has(id)),
  ];
  const denyOverflowed =
    orderedDeniedFolders.length > MAX_GATE_FOLDER_IDS ||
    orderedDeniedDocs.length > MAX_GATE_DOCUMENT_IDS;
  const safeContainerRole = denyOverflowed ? "none" : containerRole;

  return {
    uid: params.memberUid,
    ownerId: params.ownerId,
    containerType: params.containerType,
    containerId: params.containerId,
    containerRole: safeContainerRole,
    allowedFolderIds: allowedFolderIds.slice(0, MAX_GATE_FOLDER_IDS),
    editableFolderIds: editableFolderIds.slice(0, MAX_GATE_FOLDER_IDS),
    readOnlyFolderIds: readOnlyFolderIds.slice(0, MAX_GATE_FOLDER_IDS),
    deniedFolderIds: orderedDeniedFolders.slice(0, MAX_GATE_FOLDER_IDS),
    allowedDocumentIds: allowedDocumentIds.slice(0, MAX_GATE_DOCUMENT_IDS),
    editableDocumentIds: editableDocumentIds.slice(0, MAX_GATE_DOCUMENT_IDS),
    readOnlyDocumentIds: readOnlyDocumentIds.slice(0, MAX_GATE_DOCUMENT_IDS),
    deniedDocumentIds: orderedDeniedDocs.slice(0, MAX_GATE_DOCUMENT_IDS),
    status: hasAnyReadAccess ? "active" : "revoked",
    expiresAt: gateExpiresAt,
    wrappedSharedDek: dekGrant?.wrappedSharedDek ?? null,
    updatedAt: new Date(nowMs).toISOString(),
  };
}

/**
 * Filters a container's folders and documents strictly to what the collaborator is authorized to view.
 * Direct folder or file grants never expose sibling files or unshared parent folders.
 */
export function filterAccessibleContainerContent(params: {
  user: { uid?: string | null; email?: string | null };
  ownerId: string;
  containerType: ContainerType;
  containerId: string;
  folders: FolderItem[];
  documents: SourceDocument[];
  grants: AccessGrant[];
  nowMs?: number;
}): {
  folders: FolderItem[];
  documents: SourceDocument[];
} {
  const fType = folderResourceType(params.containerType);
  const dType = documentResourceType(params.containerType);

  const visibleFolders = params.folders.filter((folder) => {
    const res = resolveEffectiveAccess({
      user: params.user,
      ownerId: params.ownerId,
      containerType: params.containerType,
      containerId: params.containerId,
      resourceType: fType,
      resourceId: folder.id,
      folders: params.folders,
      grants: params.grants,
      includePending: false,
      nowMs: params.nowMs,
    });
    return res.capabilities.canRead;
  });

  const visibleFolderIds = new Set(visibleFolders.map((f) => f.id));

  // Re-root top-level permitted folders whose parent is NOT visible so the tree renders cleanly without leaking parents
  const normalizedFolders = visibleFolders.map((f) =>
    f.parentId && !visibleFolderIds.has(f.parentId) ? { ...f, parentId: null } : f
  );

  const visibleDocuments = params.documents
    .filter((docItem) => {
      const res = resolveEffectiveAccess({
        user: params.user,
        ownerId: params.ownerId,
        containerType: params.containerType,
        containerId: params.containerId,
        resourceType: dType,
        resourceId: docItem.id,
        folderId: docItem.folderId,
        folders: params.folders,
        grants: params.grants,
        includePending: false,
        nowMs: params.nowMs,
      });
      return res.capabilities.canRead;
    })
    .map((docItem) =>
      docItem.folderId && !visibleFolderIds.has(docItem.folderId)
        ? { ...docItem, folderId: null, folderPath: "اشتراک‌گذاری مستقیم" }
        : docItem
    );

  return {
    folders: normalizedFolders,
    documents: visibleDocuments,
  };
}

/**
 * Aggregates owner-issued grants into a deduplicated Collaborator Directory for the centralized Access Hub.
 */
export function buildCollaboratorDirectory(
  grants: AccessGrant[],
  nowMs = Date.now()
): CollaboratorSummary[] {
  const nonRevoked = grants.filter((g) => g.status !== "revoked" && g.status !== "declined");
  const groups = new Map<string, AccessGrant[]>();

  for (const grant of nonRevoked) {
    const key = getGranteeIdentityKey(grant);
    const list = groups.get(key) ?? [];
    list.push(grant);
    groups.set(key, list);
  }

  const summaries: CollaboratorSummary[] = [];

  for (const [key, userGrants] of groups.entries()) {
    // Identify containers where this user has an unexpired root grant so folder/file rules on those containers are marked as overrides
    const rootContainers = new Set(
      userGrants
        .filter(
          (g) =>
            (g.resourceType === "workspace" || g.resourceType === "global_library") &&
            g.role !== "deny" &&
            !isGrantExpired(g, nowMs)
        )
        .map((g) => `${g.containerType}:${g.containerId}`)
    );

    let highestRole: AccessRole = "none";
    let hasActive = false;
    let hasPending = false;
    let allExpired = true;
    let overrideCount = 0;
    let lastUpdatedAt = "";
    const containers = new Set<string>();

    const breakdown: CollaboratorResourceBreakdown[] = [];

    for (const g of userGrants) {
      const expired = isGrantExpired(g, nowMs);
      if (!expired) {
        allExpired = false;
        if (g.status === "active") hasActive = true;
        if (g.status === "pending") hasPending = true;
        if (g.role !== "deny" && ROLE_RANK[g.role] > ROLE_RANK[highestRole]) {
          highestRole = g.role;
        }
      }

      const isSubResource =
        g.resourceType !== "workspace" && g.resourceType !== "global_library";
      const isOverride =
        g.role === "deny" ||
        (isSubResource && rootContainers.has(`${g.containerType}:${g.containerId}`));
      if (isOverride) overrideCount += 1;

      containers.add(`${g.containerType}:${g.containerId}`);
      if (!lastUpdatedAt || g.updatedAt > lastUpdatedAt) {
        lastUpdatedAt = g.updatedAt;
      }

      breakdown.push({
        grantId: g.id,
        containerType: g.containerType,
        containerId: g.containerId,
        containerName: g.containerName,
        resourceType: g.resourceType,
        resourceId: g.resourceId,
        resourceLabel: g.resourceLabel,
        role: g.role,
        status: g.status,
        expiresAt: g.expiresAt ?? null,
        isOverride,
        isVaultEncrypted: g.isVaultEncrypted,
      });
    }

    const sample = userGrants[0];
    const uid = userGrants.find((g) => g.granteeUid)?.granteeUid ?? null;
    const displayName =
      userGrants.find((g) => g.granteeDisplayName && g.granteeDisplayName !== g.granteeEmailNormalized)
        ?.granteeDisplayName ?? sample.granteeDisplayName ?? sample.granteeEmailNormalized;

    let status: CollaboratorSummary["status"];
    if (allExpired) {
      status = "expired";
    } else if (highestRole === "none") {
      status = "restricted";
    } else if (hasActive) {
      status = "active";
    } else if (hasPending) {
      status = "pending";
    } else {
      status = "active";
    }

    summaries.push({
      key,
      granteeUid: uid,
      email: normalizeEmail(sample.granteeEmailNormalized),
      displayName,
      highestRole,
      status,
      totalGrants: userGrants.length,
      overrideCount,
      containersCount: containers.size,
      lastUpdatedAt,
      grants: breakdown,
    });
  }

  summaries.sort((a, b) => {
    const rankDiff = ROLE_RANK[b.highestRole] - ROLE_RANK[a.highestRole];
    if (rankDiff !== 0) return rankDiff;
    return b.lastUpdatedAt.localeCompare(a.lastUpdatedAt);
  });

  return summaries;
}

export interface ExistingSelfGateSnapshot {
  status: "active" | "revoked";
  containerRole: "admin" | "editor" | "viewer" | "none";
  allowedFolderIds: string[];
  editableFolderIds: string[];
  allowedDocumentIds: string[];
  editableDocumentIds: string[];
  expiresAt?: string | null;
  wrappedSharedDek?: WrappedSharedDekEnvelope | null;
}

export interface MergedSelfGateFields {
  containerRole: "admin" | "editor" | "viewer" | "none";
  allowedFolderIds: string[];
  editableFolderIds: string[];
  allowedDocumentIds: string[];
  editableDocumentIds: string[];
  status: "active";
  expiresAt: string | null;
  sourceGrantId: string;
  wrappedSharedDek: WrappedSharedDekEnvelope | null;
}

const CONTAINER_ROLE_ORDER: Record<"none" | "viewer" | "editor" | "admin", number> = {
  none: 0,
  viewer: 1,
  editor: 2,
  admin: 3,
};

function unionBoundedIds(existing: string[], added: string[], maxLen: number): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const id of [...existing, ...added]) {
    if (!id || seen.has(id)) continue;
    seen.add(id);
    out.push(id);
    if (out.length >= maxLen) break;
  }
  return out;
}

/**
 * Pure monotonic merge for a collaborator's own CompiledMemberGate when accepting an additional
 * pending grant or redeeming a share link in a container where they already hold an active gate.
 * Never touches owner-managed denied/readOnly fields and mirrors Firestore rules `selfMemberGateUpdateMatchesGrant`.
 */
export function mergeSelfMemberGateState(params: {
  existing: ExistingSelfGateSnapshot | null;
  grant: AccessGrant;
  nowMs?: number;
}): MergedSelfGateFields {
  const { existing, grant } = params;
  const nowMs = params.nowMs ?? Date.now();
  const isContainerGrant =
    grant.resourceType === "workspace" || grant.resourceType === "global_library";
  const isFolderGrant =
    grant.resourceType === "folder" || grant.resourceType === "global_folder";
  const isDocGrant =
    grant.resourceType === "document" || grant.resourceType === "global_document";
  const isEditableRole = grant.role === "editor" || grant.role === "admin";
  const folderScope =
    grant.scopeFolderIds && grant.scopeFolderIds.length > 0
      ? grant.scopeFolderIds
      : [grant.resourceId];

  const existingExpired =
    Boolean(existing?.expiresAt) &&
    Number.isFinite(Date.parse(existing!.expiresAt!)) &&
    Date.parse(existing!.expiresAt!) <= nowMs;

  // Fresh gate (or reactivating a revoked/expired gate): initialize strictly from the newly activated grant
  if (!existing || existing.status !== "active" || existingExpired) {
    return {
      containerRole:
        isContainerGrant && grant.role !== "deny" ? grant.role : "none",
      allowedFolderIds: isFolderGrant ? unionBoundedIds([], folderScope, 150) : [],
      editableFolderIds:
        isFolderGrant && isEditableRole ? unionBoundedIds([], folderScope, 150) : [],
      allowedDocumentIds: isDocGrant ? [grant.resourceId] : [],
      editableDocumentIds: isDocGrant && isEditableRole ? [grant.resourceId] : [],
      status: "active",
      expiresAt: grant.expiresAt ?? null,
      sourceGrantId: grant.id,
      wrappedSharedDek: grant.wrappedSharedDek ?? null,
    };
  }

  // Active unexpired existing gate: monotonically union the newly activated grant without wiping prior folders/docs
  const existingRole = existing.containerRole ?? "none";
  const grantContainerRole: "none" | "viewer" | "editor" | "admin" =
    isContainerGrant && grant.role !== "deny" ? grant.role : "none";
  const elevatesContainerRole =
    CONTAINER_ROLE_ORDER[grantContainerRole] > CONTAINER_ROLE_ORDER[existingRole];
  const nextContainerRole =
    CONTAINER_ROLE_ORDER[grantContainerRole] >= CONTAINER_ROLE_ORDER[existingRole]
      ? grantContainerRole
      : existingRole;

  const allowedFolderIds = isFolderGrant
    ? unionBoundedIds(existing.allowedFolderIds, folderScope, 150)
    : existing.allowedFolderIds;
  const editableFolderIds =
    isFolderGrant && isEditableRole
      ? unionBoundedIds(existing.editableFolderIds, folderScope, 150)
      : existing.editableFolderIds;

  const allowedDocumentIds = isDocGrant
    ? unionBoundedIds(existing.allowedDocumentIds, [grant.resourceId], 400)
    : existing.allowedDocumentIds;
  const editableDocumentIds =
    isDocGrant && isEditableRole
      ? unionBoundedIds(existing.editableDocumentIds, [grant.resourceId], 400)
      : existing.editableDocumentIds;

  // If a temporary grant elevates containerRole over a permanent gate, bound gate expiry to grant.expiresAt so temporary privilege cannot become permanent
  let nextExpiresAt: string | null = grant.expiresAt ?? null;
  if (elevatesContainerRole && grant.expiresAt != null) {
    nextExpiresAt = grant.expiresAt;
  } else if (existing.expiresAt == null || grant.expiresAt == null) {
    nextExpiresAt = null;
  } else {
    const existingMs = Date.parse(existing.expiresAt);
    const grantMs = Date.parse(grant.expiresAt);
    nextExpiresAt =
      Number.isFinite(existingMs) && Number.isFinite(grantMs) && existingMs > grantMs
        ? existing.expiresAt
        : grant.expiresAt;
  }

  return {
    containerRole: nextContainerRole,
    allowedFolderIds,
    editableFolderIds,
    allowedDocumentIds,
    editableDocumentIds,
    status: "active",
    expiresAt: nextExpiresAt,
    sourceGrantId: grant.id,
    wrappedSharedDek: existing.wrappedSharedDek ?? grant.wrappedSharedDek ?? null,
  };
}
