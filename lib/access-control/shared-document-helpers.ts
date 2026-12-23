import { getDescendantFolderIds } from "@/lib/directory-tree";
import { resolveEffectiveAccess } from "@/lib/access-control/permission-resolver";
import { resolveEffectiveFolderPolicy } from "@/lib/global-library/policy-engine";
import type {
  ActiveSharedSession,
  EffectiveCapabilities,
  ResourceType,
} from "@/lib/access-control/types";
import type { FolderItem, SourceDocument } from "@/lib/types";

/** The server decides. These checks only keep buttons that it would refuse off the screen. */
function capabilitiesOn(
  session: ActiveSharedSession,
  item: { resourceType: ResourceType; resourceId: string; folderId?: string | null }
): EffectiveCapabilities {
  return resolveEffectiveAccess({
    user: session.viewerIdentity,
    ownerId: session.ownerId,
    containerId: session.containerId,
    folders: session.folders,
    grants: session.containerGrants,
    ...item,
  }).capabilities;
}

/** Whether new documents may go into the folder, or into the root when it is null. */
export function canCollaboratorWriteIntoFolder(params: {
  session: ActiveSharedSession;
  folderId: string | null;
}): { allowed: boolean; reason?: string; resolvedFolderId: string | null } {
  const { session } = params;

  if (session.resourceType === "document") {
    return {
      allowed: false,
      reason: "این اشتراک فقط برای یک سند مشخص صادر شده است؛ افزودن سند جدید در پوشه مجاز نیست.",
      resolvedFolderId: null,
    };
  }

  // A shared folder is the root of what this person sees, so a new file goes there and not to the workspace root.
  const resolvedFolderId =
    params.folderId ?? (session.resourceType === "folder" ? session.resourceId : null);

  if (resolvedFolderId) {
    const folder = session.folders.find((f) => f.id === resolvedFolderId);
    if (!folder) {
      return {
        allowed: false,
        reason: "پوشه مقصد در محدوده دسترسی شما وجود ندارد.",
        resolvedFolderId,
      };
    }
    const policy = resolveEffectiveFolderPolicy(resolvedFolderId, session.folders);
    if (policy.readOnly || !policy.allowUploads || folder.allowUploads === false) {
      return {
        allowed: false,
        reason: `بارگذاری در پوشه «${folder.name}» توسط مالک محدود شده است.`,
        resolvedFolderId,
      };
    }
  }

  const capabilities = capabilitiesOn(session, {
    resourceType: resolvedFolderId ? "folder" : "workspace",
    resourceId: resolvedFolderId ?? session.containerId,
  });
  if (!capabilities.canWriteContent) {
    return {
      allowed: false,
      reason: "نقش فعلی شما در این پوشه مجاز به افزودن یا بارگذاری سند نیست.",
      resolvedFolderId,
    };
  }
  return { allowed: true, resolvedFolderId };
}

export function canCollaboratorEditDocument(params: {
  session: ActiveSharedSession;
  document: SourceDocument;
}): boolean {
  return capabilitiesOn(params.session, {
    resourceType: "document",
    resourceId: params.document.id,
    folderId: params.document.folderId,
  }).canWriteContent;
}

export function canCollaboratorDeleteDocument(params: {
  session: ActiveSharedSession;
  document: SourceDocument;
}): boolean {
  return capabilitiesOn(params.session, {
    resourceType: "document",
    resourceId: params.document.id,
    folderId: params.document.folderId,
  }).canDeleteContent;
}

/** The folders that can take an uploaded or moved document. */
export function getWritableFoldersForSession(session: ActiveSharedSession): FolderItem[] {
  return session.folders.filter(
    (folder) => canCollaboratorWriteIntoFolder({ session, folderId: folder.id }).allowed
  );
}

/** The documents in the chosen folder and in the folders under it. */
export function filterSharedSessionDocumentsByFolder(
  documents: SourceDocument[],
  folders: FolderItem[],
  selectedFolderId: string | "all"
): SourceDocument[] {
  if (selectedFolderId === "all") return documents;
  const inside = new Set([selectedFolderId, ...getDescendantFolderIds(selectedFolderId, folders)]);
  return documents.filter((d) => d.folderId !== null && inside.has(d.folderId));
}
