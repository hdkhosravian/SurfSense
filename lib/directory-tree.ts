import type { FolderItem, SourceDocument, SourceScope } from "./types";

export const MAX_FOLDERS_PER_WORKSPACE = 100;
export const MAX_FOLDER_DEPTH = 6;
export const MAX_FOLDER_NAME_LENGTH = 120;
export const MAX_FOLDER_DESC_LENGTH = 400;
const FOLDER_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;

export interface FolderTreeNode {
  folder: FolderItem;
  depth: number;
  path: string;
  directDocCount: number;
  recursiveDocCount: number;
  children: FolderTreeNode[];
}

export interface UploadPolicyCheck {
  allowed: boolean;
  reason?: string;
  folder?: FolderItem;
  folderPath?: string;
}

export type DeleteDirectoryMode = "move_up" | "cascade";

export type DirectoryOperationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status: number };

function sanitizeText(raw: unknown, maxLen: number): string {
  if (typeof raw !== "string") return "";
  return raw
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, maxLen);
}

function normalizeNameForComparison(name: string): string {
  return name
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[\u200c\u200f]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function normalizeFolderItem(raw: Partial<FolderItem>): FolderItem {
  const idRaw = typeof raw.id === "string" ? raw.id.trim() : "";
  const id = FOLDER_ID_PATTERN.test(idRaw)
    ? idRaw
    : `folder-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const parentRaw =
    typeof raw.parentId === "string" && raw.parentId.trim()
      ? raw.parentId.trim()
      : null;
  const parentId =
    parentRaw && FOLDER_ID_PATTERN.test(parentRaw) && parentRaw !== id
      ? parentRaw
      : null;

  const allowUploads =
    raw.policy && typeof raw.policy.allowUploads === "boolean"
      ? raw.policy.allowUploads
      : raw.allowUploads !== false;

  const normalized: FolderItem = {
    id,
    name: sanitizeText(raw.name, MAX_FOLDER_NAME_LENGTH) || "پوشه بدون نام",
    parentId,
    description: sanitizeText(raw.description, MAX_FOLDER_DESC_LENGTH),
    allowUploads,
    createdAt:
      typeof raw.createdAt === "string" ? raw.createdAt.slice(0, 64) : undefined,
    updatedAt:
      typeof raw.updatedAt === "string" ? raw.updatedAt.slice(0, 64) : undefined,
  };

  if (raw.policy && typeof raw.policy === "object") {
    normalized.policy = {
      ...raw.policy,
      allowUploads,
    };
  }
  if (typeof raw.deletedAt === "string") {
    normalized.deletedAt = raw.deletedAt.slice(0, 64);
  }
  if (raw.originalParentId !== undefined) {
    normalized.originalParentId =
      typeof raw.originalParentId === "string" && FOLDER_ID_PATTERN.test(raw.originalParentId)
        ? raw.originalParentId
        : null;
  }
  if (typeof raw.originalPath === "string") {
    normalized.originalPath = sanitizeText(raw.originalPath, 400);
  }

  return normalized;
}

/** Sanitizes an untrusted array of folders from client payloads, breaking cycles and dropping orphans. */
export function sanitizeFoldersInput(
  raw: unknown,
  maxFolders = MAX_FOLDERS_PER_WORKSPACE
): FolderItem[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const prelim: FolderItem[] = [];

  for (const item of raw.slice(0, maxFolders)) {
    if (!item || typeof item !== "object") continue;
    const norm = normalizeFolderItem(item as Partial<FolderItem>);
    if (seen.has(norm.id)) continue;
    seen.add(norm.id);
    prelim.push(norm);
  }

  const byId = new Map(prelim.map((f) => [f.id, f]));

  // Null out missing parents and break any cycles deterministically
  return prelim.map((folder) => {
    if (!folder.parentId || !byId.has(folder.parentId)) {
      return { ...folder, parentId: null };
    }
    const visited = new Set<string>([folder.id]);
    let cur: string | null = folder.parentId;
    let depth = 1;
    while (cur) {
      if (visited.has(cur) || depth > MAX_FOLDER_DEPTH) {
        return { ...folder, parentId: null };
      }
      visited.add(cur);
      cur = byId.get(cur)?.parentId ?? null;
      depth += 1;
    }
    return folder;
  });
}

export function getFolderBreadcrumbs(
  folderId: string | null,
  folders: FolderItem[]
): FolderItem[] {
  if (!folderId) return [];
  const byId = new Map(folders.map((f) => [f.id, f]));
  const chain: FolderItem[] = [];
  const seen = new Set<string>();
  let cur: string | null = folderId;

  while (cur && !seen.has(cur)) {
    seen.add(cur);
    const node = byId.get(cur);
    if (!node) break;
    chain.unshift(node);
    cur = node.parentId;
  }
  return chain;
}

export function getFolderPath(
  folderId: string | null,
  folders: FolderItem[]
): string {
  const crumbs = getFolderBreadcrumbs(folderId, folders);
  return crumbs.map((f) => f.name).join(" / ");
}

export function getFolderDepth(
  folderId: string | null,
  folders: FolderItem[]
): number {
  if (!folderId) return 0;
  return getFolderBreadcrumbs(folderId, folders).length;
}

export function getDescendantFolderIds(
  folderId: string,
  folders: FolderItem[]
): string[] {
  const childrenByParent = new Map<string, string[]>();
  for (const f of folders) {
    if (f.parentId) {
      const list = childrenByParent.get(f.parentId) ?? [];
      list.push(f.id);
      childrenByParent.set(f.parentId, list);
    }
  }

  const descendants: string[] = [];
  const visited = new Set<string>([folderId]);
  const queue: string[] = [...(childrenByParent.get(folderId) ?? [])];

  while (queue.length > 0) {
    const id = queue.shift()!;
    if (visited.has(id)) continue;
    visited.add(id);
    descendants.push(id);
    const kids = childrenByParent.get(id);
    if (kids) queue.push(...kids);
  }
  return descendants;
}

export function getSubtreeFolderIds(
  folderId: string,
  folders: FolderItem[]
): string[] {
  return [folderId, ...getDescendantFolderIds(folderId, folders)];
}

export function getSubtreeMaxRelativeDepth(
  folderId: string,
  folders: FolderItem[]
): number {
  const childrenByParent = new Map<string, string[]>();
  for (const f of folders) {
    if (f.parentId) {
      const list = childrenByParent.get(f.parentId) ?? [];
      list.push(f.id);
      childrenByParent.set(f.parentId, list);
    }
  }

  const seen = new Set<string>();
  const dfs = (id: string): number => {
    if (seen.has(id)) return 0;
    seen.add(id);
    const kids = childrenByParent.get(id) ?? [];
    if (kids.length === 0) return 0;
    return 1 + Math.max(...kids.map((k) => dfs(k)));
  };

  return dfs(folderId);
}

export function getSubtreeDocuments(
  folderId: string,
  documents: SourceDocument[],
  folders: FolderItem[]
): SourceDocument[] {
  const allowedIds = new Set(getSubtreeFolderIds(folderId, folders));
  return documents.filter((doc) => doc.folderId !== null && allowedIds.has(doc.folderId));
}

export function buildFolderTree(
  folders: FolderItem[],
  documents: SourceDocument[]
): FolderTreeNode[] {
  const normalized = folders.map(normalizeFolderItem);
  const byId = new Map(normalized.map((f) => [f.id, f]));
  const directCounts = new Map<string, number>();

  for (const doc of documents) {
    if (doc.folderId) {
      directCounts.set(doc.folderId, (directCounts.get(doc.folderId) ?? 0) + 1);
    }
  }

  const childrenMap = new Map<string | null, FolderItem[]>();
  for (const folder of normalized) {
    const validParent =
      folder.parentId && byId.has(folder.parentId) ? folder.parentId : null;
    const list = childrenMap.get(validParent) ?? [];
    list.push(folder);
    childrenMap.set(validParent, list);
  }

  const visited = new Set<string>();

  const buildNodes = (
    parentId: string | null,
    depth: number,
    parentPath: string
  ): FolderTreeNode[] => {
    const items = childrenMap.get(parentId) ?? [];
    const result: FolderTreeNode[] = [];

    for (const folder of items) {
      if (visited.has(folder.id)) continue;
      visited.add(folder.id);
      const path = parentPath ? `${parentPath} / ${folder.name}` : folder.name;
      const children = buildNodes(folder.id, depth + 1, path);
      const directDocCount = directCounts.get(folder.id) ?? 0;
      const recursiveDocCount =
        directDocCount +
        children.reduce((acc, child) => acc + child.recursiveDocCount, 0);

      result.push({
        folder,
        depth,
        path,
        directDocCount,
        recursiveDocCount,
        children,
      });
    }
    return result;
  };

  return buildNodes(null, 1, "");
}

export function flattenFolderTree(nodes: FolderTreeNode[]): FolderTreeNode[] {
  const out: FolderTreeNode[] = [];
  const walk = (items: FolderTreeNode[]) => {
    for (const item of items) {
      out.push(item);
      if (item.children.length > 0) {
        walk(item.children);
      }
    }
  };
  walk(nodes);
  return out;
}

export function canUploadToFolder(
  folderId: string | null | undefined,
  folders: FolderItem[]
): UploadPolicyCheck {
  if (!folderId) {
    return { allowed: true, folderPath: "ریشه فضای کاری" };
  }

  const target = folders.find((f) => f.id === folderId);
  if (!target) {
    return {
      allowed: false,
      reason: "پوشه مقصد در این فضای کاری یافت نشد.",
    };
  }

  const folderPath = getFolderPath(target.id, folders) || target.name;
  if (target.allowUploads === false) {
    return {
      allowed: false,
      folder: target,
      folderPath,
      reason: `بارگذاری یا انتقال مستقیم فایل در پوشه «${folderPath}» غیرفعال است. لطفاً یک زیرپوشه مجاز انتخاب کنید یا مجوز بارگذاری این پوشه را فعال نمایید.`,
    };
  }

  return {
    allowed: true,
    folder: target,
    folderPath,
  };
}

export function isInvalidMoveTarget(
  folderId: string,
  candidateParentId: string | null,
  folders: FolderItem[]
): { invalid: boolean; reason?: string } {
  if (candidateParentId === null) {
    return { invalid: false };
  }
  if (candidateParentId === folderId) {
    return { invalid: true, reason: "پوشه نمی‌تواند زیرمجموعه خودش باشد." };
  }
  const targetExists = folders.some((f) => f.id === candidateParentId);
  if (!targetExists) {
    return { invalid: true, reason: "پوشه والد انتخاب‌شده وجود ندارد." };
  }
  const descendants = new Set(getDescendantFolderIds(folderId, folders));
  if (descendants.has(candidateParentId)) {
    return {
      invalid: true,
      reason: "انتقال پوشه به داخل زیرپوشه‌های خودش باعث ایجاد حلقه می‌شود و مجاز نیست.",
    };
  }
  const parentDepth = getFolderDepth(candidateParentId, folders);
  const subtreeHeight = getSubtreeMaxRelativeDepth(folderId, folders);
  if (parentDepth + 1 + subtreeHeight > MAX_FOLDER_DEPTH) {
    return {
      invalid: true,
      reason: `حداکثر عمق مجاز پوشه‌بندی (${MAX_FOLDER_DEPTH} سطح) با این انتقال نقض می‌شود.`,
    };
  }
  return { invalid: false };
}

function hasDuplicateSiblingName(
  folders: FolderItem[],
  name: string,
  parentId: string | null,
  excludeFolderId?: string
): boolean {
  const norm = normalizeNameForComparison(name);
  return folders.some(
    (f) =>
      f.id !== excludeFolderId &&
      f.parentId === parentId &&
      normalizeNameForComparison(f.name) === norm
  );
}

export function validateAndCreateFolder(
  folders: FolderItem[],
  input: {
    name: string;
    parentId: string | null;
    description?: string;
    allowUploads?: boolean;
    policy?: FolderItem["policy"];
    maxFolders?: number;
    id?: string;
  }
): DirectoryOperationResult<{ folder: FolderItem; folders: FolderItem[] }> {
  const cleanName = sanitizeText(input.name, MAX_FOLDER_NAME_LENGTH);
  if (!cleanName) {
    return { ok: false, error: "نام پوشه نمی‌تواند خالی باشد.", status: 400 };
  }
  const limitCount = input.maxFolders ?? MAX_FOLDERS_PER_WORKSPACE;
  if (folders.length >= limitCount) {
    return {
      ok: false,
      error: `سقف مجاز تعداد پوشه‌ها (${limitCount} پوشه) تکمیل شده است.`,
      status: 400,
    };
  }

  const parentId =
    typeof input.parentId === "string" && input.parentId.trim()
      ? input.parentId.trim()
      : null;

  if (parentId) {
    const parent = folders.find((f) => f.id === parentId);
    if (!parent) {
      return { ok: false, error: "پوشه والد انتخاب‌شده یافت نشد.", status: 404 };
    }
    const parentDepth = getFolderDepth(parentId, folders);
    if (parentDepth >= MAX_FOLDER_DEPTH) {
      return {
        ok: false,
        error: `حداکثر عمق مجاز برای زیرپوشه‌ها (${MAX_FOLDER_DEPTH} سطح) رسیده است.`,
        status: 400,
      };
    }
  }

  if (hasDuplicateSiblingName(folders, cleanName, parentId)) {
    return {
      ok: false,
      error: "پوشه‌ای با این نام در همین سطح از قبل وجود دارد.",
      status: 409,
    };
  }

  const nowIso = new Date().toISOString();
  const effectiveAllowUploads =
    input.policy && typeof input.policy.allowUploads === "boolean"
      ? input.policy.allowUploads
      : input.allowUploads !== false;
  const folder: FolderItem = normalizeFolderItem({
    id: input.id,
    name: cleanName,
    parentId,
    description: sanitizeText(input.description, MAX_FOLDER_DESC_LENGTH),
    allowUploads: effectiveAllowUploads,
    policy: input.policy
      ? { ...input.policy, allowUploads: effectiveAllowUploads }
      : undefined,
    createdAt: nowIso,
    updatedAt: nowIso,
  });

  return {
    ok: true,
    data: {
      folder,
      folders: [...folders, folder],
    },
  };
}

export function validateAndUpdateFolder(
  folders: FolderItem[],
  input: {
    folderId: string;
    name?: string;
    description?: string;
    parentId?: string | null;
    allowUploads?: boolean;
    policy?: FolderItem["policy"];
  }
): DirectoryOperationResult<{ folder: FolderItem; folders: FolderItem[] }> {
  const existing = folders.find((f) => f.id === input.folderId);
  if (!existing) {
    return { ok: false, error: "پوشه مورد نظر یافت نشد.", status: 404 };
  }

  const nextName =
    input.name !== undefined
      ? sanitizeText(input.name, MAX_FOLDER_NAME_LENGTH)
      : existing.name;
  if (!nextName) {
    return { ok: false, error: "نام پوشه نمی‌تواند خالی باشد.", status: 400 };
  }

  const nextParentId =
    input.parentId !== undefined ? input.parentId : existing.parentId;

  if (nextParentId !== existing.parentId) {
    const moveCheck = isInvalidMoveTarget(existing.id, nextParentId, folders);
    if (moveCheck.invalid) {
      return {
        ok: false,
        error: moveCheck.reason ?? "مقصد انتقال پوشه معتبر نیست.",
        status: 400,
      };
    }
  }

  if (hasDuplicateSiblingName(folders, nextName, nextParentId, existing.id)) {
    return {
      ok: false,
      error: "در پوشه مقصد، پوشه دیگری با همین نام وجود دارد.",
      status: 409,
    };
  }

  const nextAllowUploads =
    input.policy && typeof input.policy.allowUploads === "boolean"
      ? input.policy.allowUploads
      : input.allowUploads !== undefined
        ? Boolean(input.allowUploads)
        : existing.allowUploads !== false;

  const nextPolicy =
    input.policy !== undefined
      ? { ...input.policy, allowUploads: nextAllowUploads }
      : existing.policy
        ? { ...existing.policy, allowUploads: nextAllowUploads }
        : undefined;

  const updated: FolderItem = {
    ...existing,
    name: nextName,
    parentId: nextParentId,
    description:
      input.description !== undefined
        ? sanitizeText(input.description, MAX_FOLDER_DESC_LENGTH)
        : existing.description,
    allowUploads: nextAllowUploads,
    ...(nextPolicy ? { policy: nextPolicy } : {}),
    updatedAt: new Date().toISOString(),
  };

  return {
    ok: true,
    data: {
      folder: updated,
      folders: folders.map((f) => (f.id === existing.id ? updated : f)),
    },
  };
}

function syncChunkHeadingPathForFolderChange(
  headingPath: string | undefined,
  docTitle: string,
  oldFolderPath: string | undefined,
  newFolderPath: string | undefined
): string | undefined {
  if (!headingPath) return headingPath;
  const oldPrefix = oldFolderPath ? `${oldFolderPath} / ` : "";
  const newPrefix = newFolderPath ? `${newFolderPath} / ` : "";

  if (oldPrefix && headingPath.startsWith(oldPrefix)) {
    return `${newPrefix}${headingPath.slice(oldPrefix.length)}`;
  }

  // If moving from root into a folder, prepend newPrefix only when headingPath starts with docTitle
  if (!oldPrefix && newPrefix && docTitle && headingPath.startsWith(docTitle)) {
    return `${newPrefix}${headingPath}`;
  }

  // Fallback: if headingPath has an earlier "folder / docTitle..." prefix that differs from newPrefix
  if (docTitle) {
    const titleMarker = ` / ${docTitle}`;
    const idx = headingPath.indexOf(titleMarker);
    if (idx > 0) {
      const rest = headingPath.slice(idx + 3); // starts with docTitle
      return `${newPrefix}${rest}`;
    }
  }

  return headingPath;
}

export function refreshDocumentFolderPaths(
  documents: SourceDocument[],
  folders: FolderItem[],
  options: { preserveMissingFolders?: boolean } = {}
): SourceDocument[] {
  const byId = new Set(folders.map((f) => f.id));
  const preserveMissing = options.preserveMissingFolders === true;

  return documents.map((doc) => {
    const folderFound = Boolean(doc.folderId && byId.has(doc.folderId));
    if (!folderFound && preserveMissing && doc.folderId) {
      return doc;
    }

    const validFolderId = folderFound ? doc.folderId : null;
    const nextFolderPath = validFolderId
      ? getFolderPath(validFolderId, folders) || undefined
      : undefined;

    const folderChanged =
      doc.folderId !== validFolderId || doc.folderPath !== nextFolderPath;
    if (!folderChanged) {
      return doc;
    }

    // Keep chunk.headingPath synchronized with directory renames/moves without EVER touching chunk.text
    let chunksChanged = false;
    const syncedChunks = doc.chunks.map((chunk) => {
      const nextHeading = syncChunkHeadingPathForFolderChange(
        chunk.headingPath,
        doc.title,
        doc.folderPath,
        nextFolderPath
      );
      if (nextHeading !== chunk.headingPath) {
        chunksChanged = true;
        return { ...chunk, headingPath: nextHeading };
      }
      return chunk;
    });

    return {
      ...doc,
      folderId: validFolderId,
      folderPath: nextFolderPath,
      chunks: chunksChanged ? syncedChunks : doc.chunks,
    };
  });
}

/**
 * Updates a document's title along with derived citation metadata (`chunk.headingPath`,
 * `extractedTables[].documentTitle`, `extractedFacts[].documentTitle`) while strictly
 * preserving raw `chunk.text` bit-for-bit (Zero-Normalization invariant).
 */
export function renameDocumentMetadata(
  doc: SourceDocument,
  nextTitle: string
): SourceDocument {
  const cleaned = nextTitle.trim();
  if (!cleaned || cleaned === doc.title) return doc;

  const oldPrefix = doc.folderPath ? `${doc.folderPath} / ${doc.title}` : doc.title;
  const newPrefix = doc.folderPath ? `${doc.folderPath} / ${cleaned}` : cleaned;

  let chunksChanged = false;
  const syncedChunks = doc.chunks.map((chunk) => {
    if (!chunk.headingPath) return chunk;
    if (chunk.headingPath.startsWith(oldPrefix)) {
      chunksChanged = true;
      return {
        ...chunk,
        headingPath: `${newPrefix}${chunk.headingPath.slice(oldPrefix.length)}`,
      };
    }
    if (chunk.headingPath.startsWith(doc.title)) {
      chunksChanged = true;
      return {
        ...chunk,
        headingPath: `${cleaned}${chunk.headingPath.slice(doc.title.length)}`,
      };
    }
    return chunk;
  });

  return {
    ...doc,
    title: cleaned,
    updatedAt: "هم‌اکنون",
    chunks: chunksChanged ? syncedChunks : doc.chunks,
    extractedTables: doc.extractedTables?.map((tbl) => ({
      ...tbl,
      documentTitle: cleaned,
    })),
    extractedFacts: doc.extractedFacts?.map((fact) => ({
      ...fact,
      documentTitle: cleaned,
    })),
  };
}

export function deleteFolderWithMode(
  folders: FolderItem[],
  documents: SourceDocument[],
  scope: SourceScope,
  folderId: string,
  mode: DeleteDirectoryMode
): DirectoryOperationResult<{
  folders: FolderItem[];
  documents: SourceDocument[];
  scope: SourceScope;
  removedFolderIds: string[];
  removedDocumentIds: string[];
  movedSubfolderCount: number;
  movedDocumentCount: number;
}> {
  const target = folders.find((f) => f.id === folderId);
  if (!target) {
    return { ok: false, error: "پوشه مورد نظر برای حذف یافت نشد.", status: 404 };
  }

  if (mode === "cascade") {
    const subtreeIds = new Set(getSubtreeFolderIds(folderId, folders));
    const removedDocs = documents.filter(
      (d) => d.folderId !== null && subtreeIds.has(d.folderId)
    );
    const removedDocIdSet = new Set(removedDocs.map((d) => d.id));
    const nextFolders = folders.filter((f) => !subtreeIds.has(f.id));
    const nextDocuments = refreshDocumentFolderPaths(
      documents.filter((d) => !removedDocIdSet.has(d.id)),
      nextFolders
    );

    const nextScope: SourceScope = {
      ...scope,
      folderIds: scope.folderIds.filter((id) => !subtreeIds.has(id)),
      excludedFolderIds: scope.excludedFolderIds.filter((id) => !subtreeIds.has(id)),
      documentIds: scope.documentIds.filter((id) => !removedDocIdSet.has(id)),
      excludedDocumentIds: scope.excludedDocumentIds.filter(
        (id) => !removedDocIdSet.has(id)
      ),
    };

    return {
      ok: true,
      data: {
        folders: nextFolders,
        documents: nextDocuments,
        scope: nextScope,
        removedFolderIds: Array.from(subtreeIds),
        removedDocumentIds: Array.from(removedDocIdSet),
        movedSubfolderCount: 0,
        movedDocumentCount: 0,
      },
    };
  }

  // Safe default: move_up (re-parent immediate child folders & documents to target.parentId)
  const fallbackParentId = target.parentId;
  let movedSubfolderCount = 0;
  let movedDocumentCount = 0;

  const remainingFolders = folders
    .filter((f) => f.id !== folderId)
    .map((f) => {
      if (f.parentId !== folderId) return f;
      movedSubfolderCount += 1;
      // Avoid sibling name collision if parent already has a folder with the same name
      let safeName = f.name;
      if (hasDuplicateSiblingName(folders, safeName, fallbackParentId, f.id)) {
        safeName = sanitizeText(`${f.name} (منتقل‌شده)`, MAX_FOLDER_NAME_LENGTH);
      }
      return {
        ...f,
        name: safeName,
        parentId: fallbackParentId,
        updatedAt: new Date().toISOString(),
      };
    });

  const nextDocsRaw = documents.map((d) => {
    if (d.folderId !== folderId) return d;
    movedDocumentCount += 1;
    return {
      ...d,
      folderId: fallbackParentId,
    };
  });
  const nextDocuments = refreshDocumentFolderPaths(nextDocsRaw, remainingFolders);

  const nextScope: SourceScope = {
    ...scope,
    folderIds: scope.folderIds.filter((id) => id !== folderId),
    excludedFolderIds: scope.excludedFolderIds.filter((id) => id !== folderId),
  };

  return {
    ok: true,
    data: {
      folders: remainingFolders,
      documents: nextDocuments,
      scope: nextScope,
      removedFolderIds: [folderId],
      removedDocumentIds: [],
      movedSubfolderCount,
      movedDocumentCount,
    },
  };
}

/**
 * Sanitizes browser `webkitRelativePath` entries (e.g. `Contracts/2026/NDA.pdf`)
 * and creates any missing nested subdirectories under `baseParentId` safely,
 * preventing path traversal (`..`), honoring max depth & max folder count.
 */
export function planRelativePathFolders(
  existingFolders: FolderItem[],
  baseParentId: string | null,
  relativePaths: string[]
): {
  folders: FolderItem[];
  createdFolders: FolderItem[];
  pathToFolderId: Map<string, string | null>;
  warnings: string[];
} {
  let workingFolders = [...existingFolders];
  const createdFolders: FolderItem[] = [];
  const pathToFolderId = new Map<string, string | null>();
  const warnings: string[] = [];

  for (const rawRelPath of relativePaths) {
    const cleanedSegments = rawRelPath
      .replace(/\\/g, "/")
      .split("/")
      .map((seg) => sanitizeText(seg, MAX_FOLDER_NAME_LENGTH))
      .filter((seg) => seg && seg !== "." && seg !== "..");

    // Drop the filename itself (last segment) to get directory path segments
    const dirSegments = cleanedSegments.slice(0, -1);
    let currentParentId = baseParentId;

    for (const seg of dirSegments) {
      const existingSibling = workingFolders.find(
        (f) =>
          f.parentId === currentParentId &&
          normalizeNameForComparison(f.name) === normalizeNameForComparison(seg)
      );
      if (existingSibling) {
        currentParentId = existingSibling.id;
        continue;
      }

      const created = validateAndCreateFolder(workingFolders, {
        name: seg,
        parentId: currentParentId,
        description: "ایجادشده خودکار هنگام بارگذاری پوشه محلی",
        allowUploads: true,
      });

      if (!created.ok) {
        warnings.push(`${seg}: ${created.error}`);
        break;
      }
      workingFolders = created.data.folders;
      createdFolders.push(created.data.folder);
      currentParentId = created.data.folder.id;
    }

    pathToFolderId.set(rawRelPath, currentParentId);
  }

  return {
    folders: workingFolders,
    createdFolders,
    pathToFolderId,
    warnings: Array.from(new Set(warnings)),
  };
}

export interface MentionableFolderEntry {
  folder: FolderItem;
  path: string;
  depth: number;
  readyDocCount: number;
  totalDocCount: number;
}

export function filterMentionableFolders(
  folders: FolderItem[],
  documents: SourceDocument[],
  query: string
): MentionableFolderEntry[] {
  const tree = flattenFolderTree(buildFolderTree(folders, documents));
  const norm = normalizeNameForComparison(query);

  const entries: MentionableFolderEntry[] = tree.map((node) => {
    const subtreeDocs = getSubtreeDocuments(node.folder.id, documents, folders);
    const readyDocCount = subtreeDocs.filter((d) => d.status === "ready").length;
    return {
      folder: node.folder,
      path: node.path,
      depth: node.depth,
      readyDocCount,
      totalDocCount: subtreeDocs.length,
    };
  });

  if (!norm) return entries.slice(0, 8);
  return entries
    .filter(
      (entry) =>
        normalizeNameForComparison(entry.folder.name).includes(norm) ||
        normalizeNameForComparison(entry.path).includes(norm)
    )
    .slice(0, 8);
}
