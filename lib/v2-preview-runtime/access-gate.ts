import { getFolderBreadcrumbs, getSubtreeFolderIds } from "@/lib/directory-tree";
import { isGlobalFolderSharedToWorkspaces } from "@/lib/global-library/policy-engine";
import { resolveScopedDocuments } from "@/lib/research-engine";
import type {
  FolderItem,
  GlobalLibraryState,
  SourceDocument,
  SourceScope,
  WorkspaceRecord,
} from "@/lib/types";
import type { PreviewAccessGrant } from "@/lib/v2-preview-runtime/store";

export type PreviewWorkspaceRole = "owner" | "admin" | "editor" | "viewer";

export interface PreviewWorkspaceGate {
  role: PreviewWorkspaceRole;
  isOwner: boolean;
  allowedFolderIds: Set<string>;
  deniedFolderIds: Set<string>;
  allowedDocumentIds: Set<string>;
  deniedDocumentIds: Set<string>;
}

const ROLE_RANK: Record<PreviewWorkspaceRole, number> = {
  viewer: 1,
  editor: 2,
  admin: 3,
  owner: 4,
};

const DEFAULT_SCOPE: SourceScope = {
  all: true,
  folderIds: [],
  excludedFolderIds: [],
  documentIds: [],
  excludedDocumentIds: [],
};

function expandSubtrees(folders: FolderItem[], seedIds: string[]): Set<string> {
  const out = new Set<string>();
  for (const id of seedIds) {
    if (!id) continue;
    for (const subId of getSubtreeFolderIds(id, folders)) {
      out.add(subId);
    }
  }
  return out;
}

export function isPreviewGrantInForce(grant: PreviewAccessGrant): boolean {
  return grant.status === "accepted" && (!grant.expiresAt || Date.parse(grant.expiresAt) > Date.now());
}

/**
 * Compiles accepted allow/deny grants for a user on a workspace with strict deny-overrides-allow
 * semantics and recursive folder descendant expansion (matching backend `compile_member_gate_sets`).
 */
export function compilePreviewWorkspaceGate(params: {
  workspace: WorkspaceRecord & { ownerId: string };
  userId: string;
  userEmail: string;
  grants: PreviewAccessGrant[];
}): PreviewWorkspaceGate | null {
  const { workspace, userId, userEmail, grants } = params;
  if (workspace.ownerId === userId) {
    return {
      role: "owner",
      isOwner: true,
      allowedFolderIds: new Set(),
      deniedFolderIds: new Set(),
      allowedDocumentIds: new Set(),
      deniedDocumentIds: new Set(),
    };
  }

  const emailLower = userEmail.toLowerCase();
  const validFolderIds = new Set(workspace.folders.map((f) => f.id));
  const validDocIds = new Set(workspace.documents.map((d) => d.id));

  const active = grants.filter((g) => {
    if (!isPreviewGrantInForce(g)) return false;
    if (g.workspaceId && g.workspaceId !== workspace.id) return false;
    const matchesUser =
      g.memberUid === userId || g.memberEmail.toLowerCase() === emailLower;
    if (!matchesUser) return false;
    if (g.targetType === "workspace" && g.targetId === workspace.id) return true;
    if (g.targetType === "folder" && validFolderIds.has(g.targetId)) return true;
    if (g.targetType === "document" && validDocIds.has(g.targetId)) return true;
    return false;
  });

  const wsAllows = active.filter(
    (g) => g.targetType === "workspace" && g.targetId === workspace.id && g.effect === "allow"
  );
  const folderAllows = active.filter((g) => g.targetType === "folder" && g.effect === "allow");
  const docAllows = active.filter((g) => g.targetType === "document" && g.effect === "allow");
  const allAllows = [...wsAllows, ...folderAllows, ...docAllows];
  if (allAllows.length === 0) return null;
  if (active.some((g) => g.targetType === "workspace" && g.effect === "deny")) return null;

  let highestRole: PreviewWorkspaceRole = "viewer";
  for (const grant of allAllows) {
    if (ROLE_RANK[grant.role] > ROLE_RANK[highestRole]) {
      highestRole = grant.role;
    }
  }

  const deniedFolderIds = expandSubtrees(
    workspace.folders,
    active.filter((g) => g.targetType === "folder" && g.effect === "deny").map((g) => g.targetId)
  );
  const deniedDocumentIds = new Set(
    active.filter((g) => g.targetType === "document" && g.effect === "deny").map((g) => g.targetId)
  );

  let allowedFolderIds = new Set<string>();
  let allowedDocumentIds = new Set<string>();

  if (wsAllows.length === 0) {
    const expandedAllowed = expandSubtrees(
      workspace.folders,
      folderAllows.map((g) => g.targetId)
    );
    allowedFolderIds = new Set(
      Array.from(expandedAllowed).filter((fid) => !deniedFolderIds.has(fid))
    );
    allowedDocumentIds = new Set(
      docAllows.map((g) => g.targetId).filter((did) => !deniedDocumentIds.has(did))
    );
    if (allowedFolderIds.size === 0 && allowedDocumentIds.size === 0) {
      return null;
    }
  }

  return {
    role: highestRole,
    isOwner: false,
    allowedFolderIds,
    deniedFolderIds,
    allowedDocumentIds,
    deniedDocumentIds,
  };
}

export function isPreviewFolderAccessible(
  gate: PreviewWorkspaceGate,
  folderId: string | null,
  folders: FolderItem[]
): boolean {
  if (gate.isOwner) return true;
  const chainIds = folderId
    ? getFolderBreadcrumbs(folderId, folders).map((f) => f.id)
    : [];
  if (folderId) {
    if (gate.deniedFolderIds.has(folderId) || chainIds.some((id) => gate.deniedFolderIds.has(id))) {
      return false;
    }
  }
  if (gate.allowedFolderIds.size > 0 || gate.allowedDocumentIds.size > 0) {
    if (!folderId) return false;
    return (
      gate.allowedFolderIds.has(folderId) ||
      chainIds.some((id) => gate.allowedFolderIds.has(id))
    );
  }
  return true;
}

export function isPreviewDocumentAccessible(
  gate: PreviewWorkspaceGate,
  documentId: string,
  folderId: string | null,
  folders: FolderItem[]
): boolean {
  if (gate.isOwner) return true;
  if (gate.deniedDocumentIds.has(documentId)) return false;
  if (folderId) {
    const chainIds = getFolderBreadcrumbs(folderId, folders).map((f) => f.id);
    if (gate.deniedFolderIds.has(folderId) || chainIds.some((id) => gate.deniedFolderIds.has(id))) {
      return false;
    }
  }
  if (gate.allowedFolderIds.size > 0 || gate.allowedDocumentIds.size > 0) {
    if (gate.allowedDocumentIds.has(documentId)) return true;
    if (folderId) {
      const chainIds = getFolderBreadcrumbs(folderId, folders).map((f) => f.id);
      if (
        gate.allowedFolderIds.has(folderId) ||
        chainIds.some((id) => gate.allowedFolderIds.has(id))
      ) {
        return true;
      }
    }
    return false;
  }
  return true;
}

export function resolvePreviewResearchCorpus(params: {
  workspace: WorkspaceRecord & { ownerId: string };
  globalLibrary?: GlobalLibraryState | null;
  gate: PreviewWorkspaceGate;
  includeGlobal: boolean;
  mentionedDocIds?: string[];
  mentionedFolderIds?: string[];
}): SourceDocument[] {
  const {
    workspace,
    globalLibrary,
    gate,
    includeGlobal,
    mentionedDocIds = [],
    mentionedFolderIds = [],
  } = params;

  // 1. Workspace branch: RBAC gate -> workspace SourceScope -> ready docs.
  const accessibleWsDocs = workspace.documents.filter((d) =>
    isPreviewDocumentAccessible(gate, d.id, d.folderId, workspace.folders)
  );
  const wsScope = workspace.scope || DEFAULT_SCOPE;
  const scopedWsDocs = resolveScopedDocuments(
    accessibleWsDocs,
    workspace.folders,
    wsScope
  ).readyDocs;

  // 2. Global Library branch: strictly caller's own library, respecting workspace policy & folder sharing.
  const glPolicy = workspace.globalLibraryPolicy;
  const glEnabled = includeGlobal && glPolicy?.enabled !== false;
  let scopedGlobalDocs: SourceDocument[] = [];
  if (glEnabled && globalLibrary) {
    const sharedGlobalDocs = globalLibrary.documents.filter((d) =>
      isGlobalFolderSharedToWorkspaces(d.folderId, globalLibrary.folders)
    );
    const glScope = glPolicy?.scope || DEFAULT_SCOPE;
    scopedGlobalDocs = resolveScopedDocuments(
      sharedGlobalDocs,
      globalLibrary.folders,
      glScope
    ).readyDocs;
  }

  const combined = [...scopedWsDocs, ...scopedGlobalDocs];

  // 3. Explicit @doc and #folder mentions (union of doc IDs & expanded folder subtrees; fail-closed if empty).
  const cleanDocIds = mentionedDocIds.filter(Boolean);
  const cleanFolderIds = mentionedFolderIds.filter(Boolean);
  if (cleanDocIds.length === 0 && cleanFolderIds.length === 0) {
    return combined;
  }

  const allFolders = [...workspace.folders, ...(globalLibrary?.folders || [])];
  const expandedMentionFolders = expandSubtrees(allFolders, cleanFolderIds);
  const mentionDocSet = new Set(cleanDocIds);

  return combined.filter((doc) => {
    if (mentionDocSet.has(doc.id)) return true;
    if (doc.folderId && expandedMentionFolders.has(doc.folderId)) return true;
    return false;
  });
}

/** Keeps a file made from other documents closed to people who may not open one of them, like the backend. */
export function copyPreviewDenials(
  grants: Record<string, PreviewAccessGrant>,
  workspace: WorkspaceRecord,
  sources: SourceDocument[],
  made: SourceDocument
): void {
  const chain = (folderId?: string | null) =>
    folderId ? getFolderBreadcrumbs(folderId, workspace.folders).map((f) => f.id) : [];
  const covered = new Set(chain(made.folderId));
  const closed = new Set(sources.flatMap((s) => [s.id, ...chain(s.folderId)]).filter((id) => !covered.has(id)));
  for (const grant of Object.values(grants)) {
    if (grant.workspaceId !== workspace.id || grant.effect !== "deny" || !closed.has(grant.targetId)) continue;
    const id = `${grant.id}_${made.id}`;
    grants[id] = { ...grant, id, targetType: "document", targetId: made.id, targetLabel: made.title };
  }
}
