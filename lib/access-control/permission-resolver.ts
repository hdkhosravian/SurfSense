import { getFolderBreadcrumbs } from "@/lib/directory-tree";
import type { FolderItem } from "@/lib/types";
import type {
  AccessGrant,
  AccessProvenance,
  AccessRole,
  CollaboratorResourceBreakdown,
  CollaboratorSummary,
  EffectiveAccessResult,
  EffectiveCapabilities,
  GrantRole,
  ResourceAccessEntry,
  ResourceType,
} from "./types";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

const ROLE_RANK: Record<AccessRole, number> = {
  owner: 4,
  admin: 3,
  editor: 2,
  viewer: 1,
  none: 0,
};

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
  folder: "پوشه",
  document: "سند",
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

interface AncestorNode {
  resourceType: ResourceType;
  resourceId: string;
}

/** The item itself, then its folders from the nearest up, then the workspace. */
function buildAncestorChain(params: {
  containerId: string;
  resourceType: ResourceType;
  resourceId: string;
  folderId?: string | null;
  folders: FolderItem[];
}): AncestorNode[] {
  const root: AncestorNode = { resourceType: "workspace", resourceId: params.containerId };
  if (params.resourceType === "workspace") return [root];

  const own: AncestorNode = { resourceType: params.resourceType, resourceId: params.resourceId };
  const nearestFolder = params.resourceType === "folder" ? params.resourceId : params.folderId;
  const enclosing = getFolderBreadcrumbs(nearestFolder ?? null, params.folders)
    .filter((f) => params.resourceType !== "folder" || f.id !== params.resourceId)
    .reverse()
    .map((f): AncestorNode => ({ resourceType: "folder", resourceId: f.id }));
  return [own, ...enclosing, root];
}

/** One rule per item. When an item has several, a deny wins, and otherwise the latest. */
function indexByNode(grants: AccessGrant[]): Map<string, AccessGrant> {
  const byNode = new Map<string, AccessGrant>();
  for (const grant of grants) {
    const key = `${grant.resourceType}:${grant.resourceId}`;
    const prev = byNode.get(key);
    if (!prev || grant.role === "deny" || (prev.role !== "deny" && grant.updatedAt >= prev.updatedAt)) {
      byNode.set(key, grant);
    }
  }
  return byNode;
}

/**
 * Follows the server's rule: a deny on the item or on anything above it closes the item, and otherwise the
 * nearest rule decides. An allow below a deny does not reopen it.
 */
function decideOnChain(chain: AncestorNode[], byNode: Map<string, AccessGrant>) {
  const found = chain.flatMap((node, depth) => {
    const grant = byNode.get(`${node.resourceType}:${node.resourceId}`);
    return grant ? [{ grant, depth }] : [];
  });
  return {
    deciding: found.find((f) => f.grant.role === "deny") ?? found[0] ?? null,
    closedAbove: found.some((f) => f.depth > 0 && f.grant.role === "deny"),
    direct: found.find((f) => f.depth === 0)?.grant ?? null,
    inherited: found.find((f) => f.depth > 0)?.grant ?? null,
  };
}

/** What one person can do with one item. */
export function resolveEffectiveAccess(params: {
  user: { uid?: string | null; email?: string | null };
  ownerId: string;
  containerId: string;
  resourceType: ResourceType;
  resourceId: string;
  folderId?: string | null;
  folders: FolderItem[];
  grants: AccessGrant[];
  includePending?: boolean;
  nowMs?: number;
}): EffectiveAccessResult {
  const result = (
    effectiveRole: AccessRole,
    provenance: AccessProvenance,
    source: { grant: AccessGrant; depth: number } | null = null
  ): EffectiveAccessResult => ({
    effectiveRole,
    provenance,
    sourceGrant: source?.grant ?? null,
    inheritedFromLabel: source && source.depth > 0 ? source.grant.resourceLabel : undefined,
    inheritedFromType: source && source.depth > 0 ? source.grant.resourceType : undefined,
    capabilities: getCapabilitiesForRole(effectiveRole),
  });

  if (params.user.uid && params.user.uid === params.ownerId) return result("owner", "owner");

  const relevant = params.grants.filter(
    (g) =>
      g.containerId === params.containerId &&
      isGrantEffective(g, { includePending: params.includePending, nowMs: params.nowMs }) &&
      grantMatchesUser(g, params.user)
  );
  const { deciding, inherited } = decideOnChain(buildAncestorChain(params), indexByNode(relevant));

  if (!deciding) return result("none", "none");
  if (deciding.grant.role === "deny") return result("none", "denied", deciding);
  if (deciding.depth > 0) return result(deciding.grant.role, "inherited", deciding);
  return result(deciding.grant.role, inherited ? "overridden" : "direct", deciding);
}

/** Everyone with a rule that reaches this item, and where the rule comes from. */
export function resolveResourceAccessList(params: {
  ownerId: string;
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
      g.containerId === params.containerId &&
      isGrantEffective(g, { includePending: true, nowMs })
  );

  const chain = buildAncestorChain(params);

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
    const { deciding, closedAbove, direct, inherited } = decideOnChain(chain, indexByNode(bucket.grants));
    if (!deciding) continue;

    const { grant, depth } = deciding;
    let provenance: AccessProvenance = "direct";
    if (grant.role === "deny") provenance = "denied";
    else if (depth > 0) provenance = "inherited";
    else if (inherited) provenance = "overridden";

    entries.push({
      granteeKey: key,
      granteeUid: bucket.uid,
      granteeEmailNormalized: bucket.email,
      granteeDisplayName: bucket.displayName,
      effectiveRole: grant.role === "deny" ? "none" : grant.role,
      provenance,
      directGrant: direct,
      inheritedGrant: inherited,
      inheritedFromLabel: depth > 0 ? grant.resourceLabel : inherited?.resourceLabel,
      deniedFromAbove: closedAbove,
      status: grant.status,
      expiresAt: grant.expiresAt ?? null,
    });
  }

  entries.sort((a, b) => {
    const rankDiff = ROLE_RANK[b.effectiveRole] - ROLE_RANK[a.effectiveRole];
    if (rankDiff !== 0) return rankDiff;
    return a.granteeEmailNormalized.localeCompare(b.granteeEmailNormalized);
  });

  return entries;
}

/** One entry per person, for the access page. */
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
            g.resourceType === "workspace" &&
            g.role !== "deny" &&
            !isGrantExpired(g, nowMs)
        )
        .map((g) => g.containerId)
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

      const isSubResource = g.resourceType !== "workspace";
      const isOverride =
        g.role === "deny" ||
        (isSubResource && rootContainers.has(g.containerId));
      if (isOverride) overrideCount += 1;

      containers.add(g.containerId);
      if (!lastUpdatedAt || g.updatedAt > lastUpdatedAt) {
        lastUpdatedAt = g.updatedAt;
      }

      breakdown.push({
        grantId: g.id,
        containerId: g.containerId,
        containerName: g.containerName,
        resourceType: g.resourceType,
        resourceId: g.resourceId,
        resourceLabel: g.resourceLabel,
        role: g.role,
        status: g.status,
        expiresAt: g.expiresAt ?? null,
        isOverride,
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
