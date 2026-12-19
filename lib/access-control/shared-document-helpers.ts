import {
  getDescendantFolderIds,
  getFolderPath,
} from "@/lib/directory-tree";
import { resolveEffectiveAccess } from "@/lib/access-control/permission-resolver";
import {
  evaluateGlobalUploadPolicy,
  resolveEffectiveFolderPolicy,
} from "@/lib/global-library/policy-engine";
import type { ActiveSharedSession } from "@/lib/access-control/types";
import type {
  DocumentFormat,
  ExtractedTable,
  FolderItem,
  SectionExtractionSource,
  SourceDocument,
  TableColumnSemantic,
} from "@/lib/types";

export const SHARED_TABLE_SHARD_SIZE_PLAIN = 500;
export const SHARED_TABLE_SHARD_SIZE_ENCRYPTED = 250;
export const SHARED_MAX_TABLE_SHARDS = 20;

export function sanitizeSharedRecordId(
  raw: string,
  fallbackPrefix: string
): string {
  const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 110);
  return cleaned || `${fallbackPrefix}_${Date.now()}`;
}

export interface RawSharedTableShard {
  id: string;
  parentTableId: string;
  shardIndex: number;
  documentId: string;
  documentTitle: string;
  sheetName?: string;
  headers: string[];
  rows: Record<string, string>[];
  rowCount: number;
  truncatedRows?: number;
  currencyUnit?: string;
  jalaliDate?: string;
  isoDate?: string;
  parentSectionId?: string;
  tablePurpose?: string;
  columnSemantics?: TableColumnSemantic[];
  footnotes?: string[];
  keyTakeaways?: string[];
  extractionSource?: SectionExtractionSource;
}

export interface PlannedTableShard {
  shardId: string;
  parentTableId: string;
  shardIndex: number;
  shardCount: number;
  rows: Record<string, string>[];
  rowCount: number;
  truncatedRows?: number;
}

/** Splits an ExtractedTable into Firestore-safe row shards matching the owner repository schema. */
export function planTableShards(
  table: ExtractedTable,
  isEncrypted: boolean
): PlannedTableShard[] {
  const baseTableId = sanitizeSharedRecordId(table.id, "tbl");
  const effectiveShardSize = isEncrypted
    ? SHARED_TABLE_SHARD_SIZE_ENCRYPTED
    : SHARED_TABLE_SHARD_SIZE_PLAIN;
  const rows = Array.isArray(table.rows) ? table.rows : [];
  const totalShards = Math.min(
    SHARED_MAX_TABLE_SHARDS,
    Math.max(1, Math.ceil(rows.length / effectiveShardSize))
  );
  const persistTruncated =
    (table.truncatedRows ?? 0) +
    Math.max(0, rows.length - totalShards * effectiveShardSize);

  const shards: PlannedTableShard[] = [];
  for (let shardIdx = 0; shardIdx < totalShards; shardIdx += 1) {
    const shardId =
      totalShards === 1 ? baseTableId : `${baseTableId}_s${shardIdx}`;
    const shardRows = rows.slice(
      shardIdx * effectiveShardSize,
      (shardIdx + 1) * effectiveShardSize
    );
    shards.push({
      shardId,
      parentTableId: baseTableId,
      shardIndex: shardIdx,
      shardCount: totalShards,
      rows: shardRows,
      rowCount: table.rowCount,
      truncatedRows: persistTruncated > 0 ? persistTruncated : undefined,
    });
  }
  return shards;
}

/** Reassembles sharded Firestore table documents into complete ExtractedTable records grouped by documentId. */
export function reassembleShardedTables(
  shards: RawSharedTableShard[]
): Map<string, ExtractedTable[]> {
  const shardsByParent = new Map<string, RawSharedTableShard[]>();
  for (const shard of shards) {
    const parentId = shard.parentTableId || shard.id;
    const key = `${shard.documentId}::${parentId}`;
    const list = shardsByParent.get(key) ?? [];
    list.push({ ...shard, parentTableId: parentId });
    shardsByParent.set(key, list);
  }

  const tablesByDoc = new Map<string, ExtractedTable[]>();
  for (const group of shardsByParent.values()) {
    group.sort((a, b) => a.shardIndex - b.shardIndex);
    const first = group[0];
    const mergedRows = group.flatMap((s) => s.rows);
    const arr = tablesByDoc.get(first.documentId) ?? [];
    arr.push({
      id: first.parentTableId,
      documentId: first.documentId,
      documentTitle: first.documentTitle,
      sheetName: first.sheetName,
      headers: first.headers,
      rows: mergedRows,
      rowCount: Math.max(first.rowCount, mergedRows.length),
      truncatedRows: first.truncatedRows,
      currencyUnit: first.currencyUnit,
      jalaliDate: first.jalaliDate,
      isoDate: first.isoDate,
      parentSectionId: first.parentSectionId,
      tablePurpose: first.tablePurpose,
      columnSemantics: first.columnSemantics,
      footnotes: first.footnotes,
      keyTakeaways: first.keyTakeaways,
      extractionSource: first.extractionSource,
    });
    tablesByDoc.set(first.documentId, arr);
  }

  return tablesByDoc;
}

/** Resolves whether a collaborator may upload or create new documents inside the target folder. */
export function canCollaboratorWriteIntoFolder(params: {
  session: ActiveSharedSession;
  folderId: string | null;
  fileName?: string;
  format?: DocumentFormat;
  sizeBytes?: number;
}): { allowed: boolean; reason?: string; resolvedFolderId: string | null } {
  const { session, folderId, fileName, format, sizeBytes } = params;

  if (!session.isUnlocked) {
    return {
      allowed: false,
      reason: "ابتدا قفل گاوصندوق این منبع اشتراکی را باز کنید.",
      resolvedFolderId: folderId,
    };
  }

  // Single-file shares cannot create unrelated new files in the enclosing container
  if (
    session.resourceType === "document" ||
    session.resourceType === "global_document"
  ) {
    return {
      allowed: false,
      reason:
        "این اشتراک فقط برای یک سند مشخص صادر شده است؛ افزودن سند جدید در پوشه مجاز نیست.",
      resolvedFolderId: null,
    };
  }

  const resolvedFolderId =
    folderId ??
    (session.resourceType === "folder" ||
    session.resourceType === "global_folder"
      ? session.resourceId
      : session.folders[0]?.id ?? null);

  // Folder-level shares require every new file to land within the shared folder subtree
  if (
    (session.resourceType === "folder" ||
      session.resourceType === "global_folder") &&
    !resolvedFolderId
  ) {
    return {
      allowed: false,
      reason: "پوشه مقصد در محدوده اشتراکی معتبر نیست.",
      resolvedFolderId: null,
    };
  }

  if (resolvedFolderId) {
    const folder = session.folders.find((f) => f.id === resolvedFolderId);
    if (!folder) {
      return {
        allowed: false,
        reason: "پوشه مقصد در محدوده دسترسی شما وجود ندارد.",
        resolvedFolderId,
      };
    }
    const effectivePolicy = resolveEffectiveFolderPolicy(
      resolvedFolderId,
      session.folders
    );
    if (effectivePolicy.readOnly) {
      return {
        allowed: false,
        reason: `پوشه «${folder.name}» در حالت فقط‌خواندنی (قفل تغییر) است.`,
        resolvedFolderId,
      };
    }
    if (!effectivePolicy.allowUploads || folder.allowUploads === false) {
      return {
        allowed: false,
        reason: `بارگذاری در پوشه «${folder.name}» توسط مالک محدود (فقط‌خواندنی) شده است.`,
        resolvedFolderId,
      };
    }
    if (
      session.containerType === "global_library" &&
      fileName &&
      format &&
      typeof sizeBytes === "number"
    ) {
      const policyCheck = evaluateGlobalUploadPolicy({
        folderId: resolvedFolderId,
        folders: session.folders,
        existingDocuments: session.documents,
        fileName,
        format,
        sizeBytes,
      });
      if (!policyCheck.allowed) {
        return {
          allowed: false,
          reason:
            policyCheck.reason ??
            `بارگذاری فایل با سیاست‌های امنیتی پوشه «${folder.name}» مغایرت دارد.`,
          resolvedFolderId,
        };
      }
    }
  }

  let canWrite = session.capabilities.canWriteContent;
  if (session.containerGrants && session.viewerIdentity) {
    const res = resolveEffectiveAccess({
      user: session.viewerIdentity,
      ownerId: session.ownerId,
      containerType: session.containerType,
      containerId: session.containerId,
      resourceType: resolvedFolderId
        ? session.containerType === "global_library"
          ? "global_folder"
          : "folder"
        : session.containerType,
      resourceId: resolvedFolderId ?? session.containerId,
      folders: session.folders,
      grants: session.containerGrants,
      includePending: false,
    });
    canWrite = res.capabilities.canWriteContent;
  }

  if (!canWrite) {
    return {
      allowed: false,
      reason:
        "نقش فعلی شما در این پوشه (مشاهده‌گر) مجاز به افزودن یا بارگذاری سند نیست.",
      resolvedFolderId,
    };
  }

  return { allowed: true, resolvedFolderId };
}

/** Resolves whether a collaborator may edit/rename a specific document. */
export function canCollaboratorEditDocument(params: {
  session: ActiveSharedSession;
  document: SourceDocument;
}): { allowed: boolean; reason?: string } {
  const { session, document } = params;

  if (!session.isUnlocked) {
    return {
      allowed: false,
      reason: "ابتدا قفل گاوصندوق این منبع اشتراکی را باز کنید.",
    };
  }

  if (session.containerType === "global_library" && document.preventDelete) {
    return {
      allowed: false,
      reason:
        "این سند در مخزن سراسری تحت «نگهداری قانونی» (Legal Hold) است و قابل ویرایش توسط همکاران نیست.",
    };
  }

  if (session.containerType === "global_library" && document.deletedAt) {
    return {
      allowed: false,
      reason: "این سند در سطل بازیابی است و قابل ویرایش نیست.",
    };
  }

  let canWrite = session.capabilities.canWriteContent;
  if (session.containerGrants && session.viewerIdentity) {
    const res = resolveEffectiveAccess({
      user: session.viewerIdentity,
      ownerId: session.ownerId,
      containerType: session.containerType,
      containerId: session.containerId,
      resourceType:
        session.containerType === "global_library"
          ? "global_document"
          : "document",
      resourceId: document.id,
      folderId: document.folderId,
      folders: session.folders,
      grants: session.containerGrants,
      includePending: false,
    });
    canWrite = res.capabilities.canWriteContent;
  }

  if (!canWrite) {
    return {
      allowed: false,
      reason: "شما مجوز ویرایش این سند را ندارید.",
    };
  }

  return { allowed: true };
}

/** Resolves whether a collaborator may delete a specific document (respecting Global Library Legal Hold). */
export function canCollaboratorDeleteDocument(params: {
  session: ActiveSharedSession;
  document: SourceDocument;
}): { allowed: boolean; reason?: string } {
  const { session, document } = params;

  if (!session.isUnlocked) {
    return {
      allowed: false,
      reason: "ابتدا قفل گاوصندوق این منبع اشتراکی را باز کنید.",
    };
  }

  if (session.containerType === "global_library" && document.preventDelete) {
    return {
      allowed: false,
      reason:
        "این سند در مخزن سراسری تحت «نگهداری قانونی» (Legal Hold) است و قابل حذف توسط همکاران نیست.",
    };
  }

  let canDelete = session.capabilities.canDeleteContent;
  if (session.containerGrants && session.viewerIdentity) {
    const res = resolveEffectiveAccess({
      user: session.viewerIdentity,
      ownerId: session.ownerId,
      containerType: session.containerType,
      containerId: session.containerId,
      resourceType:
        session.containerType === "global_library"
          ? "global_document"
          : "document",
      resourceId: document.id,
      folderId: document.folderId,
      folders: session.folders,
      grants: session.containerGrants,
      includePending: false,
    });
    canDelete = res.capabilities.canDeleteContent;
  }

  if (!canDelete) {
    return {
      allowed: false,
      reason: "شما مجوز حذف این سند در منبع اشتراکی را ندارید.",
    };
  }

  return { allowed: true };
}

/** Resolves whether a collaborator may move a document from its current folder to targetFolderId. */
export function canCollaboratorMoveDocument(params: {
  session: ActiveSharedSession;
  document: SourceDocument;
  targetFolderId: string | null;
}): { allowed: boolean; reason?: string } {
  const { session, document, targetFolderId } = params;

  if (document.folderId === targetFolderId) {
    return { allowed: false, reason: "سند هم‌اکنون در همین پوشه قرار دارد." };
  }

  const editCheck = canCollaboratorEditDocument({ session, document });
  if (!editCheck.allowed) {
    return editCheck;
  }

  // Single-document shares cannot move the document into unshared folders
  if (
    session.resourceType === "document" ||
    session.resourceType === "global_document"
  ) {
    return {
      allowed: false,
      reason: "در اشتراک تک‌سندی امکان جابه‌جایی سند میان پوشه‌ها وجود ندارد.",
    };
  }

  // Moving to root (null) is only permitted for container-level Editor/Admin
  if (targetFolderId === null) {
    if (
      session.resourceType !== "workspace" &&
      session.resourceType !== "global_library"
    ) {
      return {
        allowed: false,
        reason: "در اشتراک پوشه‌ای نمی‌توان سند را به خارج از پوشه اشتراکی منتقل کرد.",
      };
    }
    if (session.containerGrants && session.viewerIdentity) {
      const rootRes = resolveEffectiveAccess({
        user: session.viewerIdentity,
        ownerId: session.ownerId,
        containerType: session.containerType,
        containerId: session.containerId,
        resourceType: session.containerType,
        resourceId: session.containerId,
        folders: session.folders,
        grants: session.containerGrants,
        includePending: false,
      });
      if (!rootRes.capabilities.canWriteContent) {
        return {
          allowed: false,
          reason: "شما مجوز انتقال سند به سطح ریشه را ندارید.",
        };
      }
    }
    return { allowed: true };
  }

  const destCheck = canCollaboratorWriteIntoFolder({
    session,
    folderId: targetFolderId,
  });
  if (!destCheck.allowed) {
    return {
      allowed: false,
      reason: destCheck.reason ?? "انتقال سند به پوشه مقصد مجاز نیست.",
    };
  }

  return { allowed: true };
}

export const MAX_SHARED_WORKSPACE_FOLDERS = 100;
export const MAX_SHARED_GLOBAL_FOLDERS = 150;
export const MAX_SHARED_FOLDER_DEPTH = 6;

/** Computes 1-based depth of a folder inside a folder list (0 for root). */
export function computeSharedFolderDepth(
  folderId: string | null,
  folders: FolderItem[]
): number {
  if (!folderId) return 0;
  const byId = new Map(folders.map((f) => [f.id, f]));
  let depth = 0;
  let cursor: string | null = folderId;
  const visited = new Set<string>();
  while (cursor && !visited.has(cursor)) {
    visited.add(cursor);
    const item = byId.get(cursor);
    if (!item) break;
    depth += 1;
    cursor = item.parentId;
  }
  return depth;
}

/** Validates whether a collaborator may create a new folder under parentId inside the active shared session. */
export function canCollaboratorCreateSubfolder(params: {
  session: ActiveSharedSession;
  parentId: string | null;
}): { allowed: boolean; reason?: string } {
  const { session, parentId } = params;

  if (!session.isUnlocked) {
    return {
      allowed: false,
      reason: "ابتدا قفل گاوصندوق این منبع اشتراکی را باز کنید.",
    };
  }

  if (
    !session.capabilities.canCreateFolders ||
    (session.resourceType !== "workspace" &&
      session.resourceType !== "global_library")
  ) {
    return {
      allowed: false,
      reason: "ایجاد پوشه فقط برای ویرایشگر یا مدیر کل فضای اشتراکی مجاز است.",
    };
  }

  const maxFolders =
    session.containerType === "global_library"
      ? MAX_SHARED_GLOBAL_FOLDERS
      : MAX_SHARED_WORKSPACE_FOLDERS;
  if (session.folders.length >= maxFolders) {
    return {
      allowed: false,
      reason: `حداکثر ظرفیت پوشه‌های این مخزن (${maxFolders} پوشه) تکمیل شده است.`,
    };
  }

  if (parentId !== null) {
    const parentWriteCheck = canCollaboratorWriteIntoFolder({
      session,
      folderId: parentId,
    });
    if (!parentWriteCheck.allowed) {
      return {
        allowed: false,
        reason:
          parentWriteCheck.reason ??
          "ایجاد زیرپوشه در این پوشه مجاز نیست.",
      };
    }

    const parentDepth = computeSharedFolderDepth(parentId, session.folders);
    if (parentDepth >= MAX_SHARED_FOLDER_DEPTH) {
      return {
        allowed: false,
        reason: `حداکثر عمق مجاز پوشه‌ها (${MAX_SHARED_FOLDER_DEPTH} سطح) پر شده است.`,
      };
    }
  }

  return { allowed: true };
}

/** Returns all folders in the active shared session where the collaborator can upload/move documents. */
export function getWritableFoldersForSession(
  session: ActiveSharedSession
): FolderItem[] {
  if (!session.isUnlocked) return [];
  if (
    session.resourceType === "document" ||
    session.resourceType === "global_document"
  ) {
    return [];
  }
  return session.folders.filter((folder) => {
    const check = canCollaboratorWriteIntoFolder({
      session,
      folderId: folder.id,
    });
    return check.allowed;
  });
}

/** Computes the documents in a shared session matching an optional selected folder (including descendants). */
export function filterSharedSessionDocumentsByFolder(
  documents: SourceDocument[],
  folders: FolderItem[],
  selectedFolderId: string | "all"
): SourceDocument[] {
  if (selectedFolderId === "all") return documents;
  const allowedSet = new Set<string>([
    selectedFolderId,
    ...getDescendantFolderIds(selectedFolderId, folders),
  ]);
  return documents.filter(
    (d) => d.folderId !== null && allowedSet.has(d.folderId)
  );
}

/** Resolves a display folder path for a folder ID inside a shared session. */
export function resolveSharedFolderPath(
  folderId: string | null,
  folders: FolderItem[]
): string {
  if (!folderId) return "سطح ریشه";
  return getFolderPath(folderId, folders) || "سطح ریشه";
}
