import {
  getFolderPath,
  getSubtreeFolderIds,
  refreshDocumentFolderPaths,
} from "../directory-tree";
import type { FolderItem, GlobalLibraryState, SourceDocument } from "../types";
import {
  MAX_GLOBAL_DOCUMENTS,
  MAX_GLOBAL_FOLDERS,
  resolveEffectiveFolderPolicy,
} from "./policy-engine";

export type TrashOperationResult<T> =
  | { ok: true; data: T }
  | { ok: false; error: string; status: number; code?: string };

/** Soft-deletes a single Global Library document into the Recycle Bin after checking Legal Hold & Read-Only guards. */
export function moveDocumentToGlobalTrash(
  state: GlobalLibraryState,
  docId: string,
  nowIso = new Date().toISOString()
): TrashOperationResult<{ state: GlobalLibraryState; trashedDoc: SourceDocument }> {
  const doc = state.documents.find((d) => d.id === docId);
  if (!doc) {
    return { ok: false, error: "سند مورد نظر در مخزن سراسری یافت نشد.", status: 404 };
  }

  if (doc.preventDelete) {
    return {
      ok: false,
      error: `محافظت حذف (Legal Hold) روی سند «${doc.title}» فعال است. ابتدا محافظت حذف را غیرفعال کنید.`,
      status: 403,
      code: "LEGAL_HOLD_ACTIVE",
    };
  }

  const folderPolicy = resolveEffectiveFolderPolicy(doc.folderId, state.folders);
  if (folderPolicy.readOnly) {
    return {
      ok: false,
      error: "این سند درون یک پوشه فقط‌خواندنی قرار دارد و قابل حذف نیست.",
      status: 403,
      code: "DIRECTORY_READ_ONLY",
    };
  }
  if (folderPolicy.preventDelete) {
    return {
      ok: false,
      error: "محافظت حذف روی پوشه والد این سند فعال است.",
      status: 403,
      code: "LEGAL_HOLD_ACTIVE",
    };
  }

  const originalFolderPath =
    doc.folderPath || (doc.folderId ? getFolderPath(doc.folderId, state.folders) : undefined);

  const trashedDoc: SourceDocument = {
    ...doc,
    deletedAt: nowIso,
    originalFolderId: doc.folderId,
    originalFolderPath,
  };

  const nextState: GlobalLibraryState = {
    ...state,
    updatedAt: "هم‌اکنون",
    documents: state.documents.filter((d) => d.id !== docId),
    trashedDocuments: [
      trashedDoc,
      ...state.trashedDocuments.filter((d) => d.id !== docId),
    ],
  };

  return { ok: true, data: { state: nextState, trashedDoc } };
}

/**
 * Soft-deletes a directory and its subtree into the Recycle Bin (or moves children up to parent).
 * Fails atomically if any folder or file inside the subtree is protected by Read-Only or Legal Hold.
 */
export function moveFolderToGlobalTrash(
  state: GlobalLibraryState,
  folderId: string,
  mode: "move_up" | "trash_subtree",
  nowIso = new Date().toISOString()
): TrashOperationResult<{
  state: GlobalLibraryState;
  trashedFolderIds: string[];
  trashedDocIds: string[];
}> {
  const target = state.folders.find((f) => f.id === folderId);
  if (!target) {
    return { ok: false, error: "پوشه مورد نظر یافت نشد.", status: 404 };
  }

  const targetPolicy = resolveEffectiveFolderPolicy(folderId, state.folders);
  if (targetPolicy.readOnly) {
    return {
      ok: false,
      error: `پوشه «${target.name}» در حالت فقط‌خواندنی است و قابل حذف نیست.`,
      status: 403,
      code: "DIRECTORY_READ_ONLY",
    };
  }
  if (targetPolicy.preventDelete) {
    return {
      ok: false,
      error: `محافظت حذف (Legal Hold) روی پوشه «${target.name}» فعال است.`,
      status: 403,
      code: "LEGAL_HOLD_ACTIVE",
    };
  }

  if (mode === "move_up") {
    const parentId = target.parentId;
    const hasChildrenToMove =
      state.folders.some((f) => f.parentId === folderId) ||
      state.documents.some((d) => d.folderId === folderId);
    if (parentId && hasChildrenToMove) {
      const parentPolicy = resolveEffectiveFolderPolicy(parentId, state.folders);
      if (parentPolicy.readOnly || !parentPolicy.allowUploads) {
        return {
          ok: false,
          error:
            "پوشه والد در حالت فقط‌خواندنی یا بدون مجوز بارگذاری است؛ امکان انتقال فرزندان به سطح بالا وجود ندارد.",
          status: 403,
          code: "DIRECTORY_READ_ONLY",
        };
      }
    }
    const trashedFolder: FolderItem = {
      ...target,
      deletedAt: nowIso,
      originalParentId: target.parentId,
      originalPath: getFolderPath(target.id, state.folders),
    };
    const nextFolders = state.folders
      .filter((f) => f.id !== folderId)
      .map((f) => (f.parentId === folderId ? { ...f, parentId } : f));
    const movedDocs = state.documents.map((d) =>
      d.folderId === folderId ? { ...d, folderId: parentId } : d
    );
    const nextState: GlobalLibraryState = {
      ...state,
      updatedAt: "هم‌اکنون",
      folders: nextFolders,
      trashedFolders: [
        trashedFolder,
        ...state.trashedFolders.filter((f) => f.id !== folderId),
      ],
      documents: refreshDocumentFolderPaths(movedDocs, nextFolders),
    };
    return {
      ok: true,
      data: {
        state: nextState,
        trashedFolderIds: [folderId],
        trashedDocIds: [],
      },
    };
  }

  const subtreeIds = new Set(getSubtreeFolderIds(folderId, state.folders));

  for (const id of subtreeIds) {
    const pol = resolveEffectiveFolderPolicy(id, state.folders);
    const f = state.folders.find((item) => item.id === id);
    if (pol.readOnly) {
      return {
        ok: false,
        error: `زیرپوشه «${f?.name ?? id}» در حالت فقط‌خواندنی است و مانع حذف پوشه والد می‌شود.`,
        status: 403,
        code: "DIRECTORY_READ_ONLY",
      };
    }
    if (pol.preventDelete) {
      return {
        ok: false,
        error: `محافظت حذف روی زیرپوشه «${f?.name ?? id}» فعال است و مانع حذف کل شاخه می‌شود.`,
        status: 403,
        code: "LEGAL_HOLD_ACTIVE",
      };
    }
  }

  const docsInSubtree = state.documents.filter(
    (d) => d.folderId !== null && subtreeIds.has(d.folderId)
  );
  const protectedDoc = docsInSubtree.find((d) => d.preventDelete);
  if (protectedDoc) {
    return {
      ok: false,
      error: `سند «${protectedDoc.title}» دارای محافظت حذف (Legal Hold) است؛ ابتدا آن را آزاد کنید.`,
      status: 403,
      code: "LEGAL_HOLD_ACTIVE",
    };
  }

  const newlyTrashedFolders: FolderItem[] = state.folders
    .filter((f) => subtreeIds.has(f.id))
    .map((f) => ({
      ...f,
      deletedAt: nowIso,
      originalParentId: f.parentId,
      originalPath: getFolderPath(f.id, state.folders),
    }));

  const newlyTrashedDocs: SourceDocument[] = docsInSubtree.map((d) => ({
    ...d,
    deletedAt: nowIso,
    originalFolderId: d.folderId,
    originalFolderPath:
      d.folderPath || (d.folderId ? getFolderPath(d.folderId, state.folders) : undefined),
  }));

  const nextFolders = state.folders.filter((f) => !subtreeIds.has(f.id));
  const nextDocs = state.documents.filter(
    (d) => !(d.folderId !== null && subtreeIds.has(d.folderId))
  );

  const nextState: GlobalLibraryState = {
    ...state,
    updatedAt: "هم‌اکنون",
    folders: nextFolders,
    trashedFolders: [
      ...newlyTrashedFolders,
      ...state.trashedFolders.filter((f) => !subtreeIds.has(f.id)),
    ],
    documents: nextDocs,
    trashedDocuments: [
      ...newlyTrashedDocs,
      ...state.trashedDocuments.filter((d) => !docsInSubtree.some((t) => t.id === d.id)),
    ],
  };

  return {
    ok: true,
    data: {
      state: nextState,
      trashedFolderIds: Array.from(subtreeIds),
      trashedDocIds: newlyTrashedDocs.map((d) => d.id),
    },
  };
}

/** Restores a trashed document back to its original folder if active, or to the Global Library root otherwise. */
export function restoreDocumentFromGlobalTrash(
  state: GlobalLibraryState,
  docId: string
): TrashOperationResult<{ state: GlobalLibraryState; restoredDoc: SourceDocument }> {
  const doc = state.trashedDocuments.find((d) => d.id === docId);
  if (!doc) {
    return { ok: false, error: "سند مورد نظر در سطل بازیافت یافت نشد.", status: 404 };
  }

  if (state.documents.length >= MAX_GLOBAL_DOCUMENTS) {
    return {
      ok: false,
      error: `سقف اسناد فعال مخزن سراسری (${MAX_GLOBAL_DOCUMENTS} سند) تکمیل شده است.`,
      status: 403,
      code: "MAX_DOCUMENTS_EXCEEDED",
    };
  }

  const candidateFolderId = doc.originalFolderId ?? doc.folderId ?? null;
  const folderStillExists =
    candidateFolderId !== null &&
    state.folders.some((f) => f.id === candidateFolderId);
  const candidatePolicy = folderStillExists
    ? resolveEffectiveFolderPolicy(candidateFolderId, state.folders)
    : null;
  const restoredFolderId =
    folderStillExists &&
    candidatePolicy &&
    !candidatePolicy.readOnly &&
    candidatePolicy.allowUploads
      ? candidateFolderId
      : null;

  const [syncedRestoredDoc] = refreshDocumentFolderPaths(
    [
      {
        ...doc,
        folderId: restoredFolderId,
        deletedAt: undefined,
        originalFolderId: undefined,
        originalFolderPath: undefined,
        updatedAt: "بازیابی‌شده",
      },
    ],
    state.folders
  );

  const nextState: GlobalLibraryState = {
    ...state,
    updatedAt: "هم‌اکنون",
    documents: [
      syncedRestoredDoc,
      ...state.documents.filter((d) => d.id !== docId),
    ],
    trashedDocuments: state.trashedDocuments.filter((d) => d.id !== docId),
  };

  return { ok: true, data: { state: nextState, restoredDoc: syncedRestoredDoc } };
}

/** Restores a trashed directory (and any trashed descendant folders/files belonging to it). */
export function restoreFolderFromGlobalTrash(
  state: GlobalLibraryState,
  folderId: string
): TrashOperationResult<{
  state: GlobalLibraryState;
  restoredFolderCount: number;
  restoredDocCount: number;
}> {
  const target = state.trashedFolders.find((f) => f.id === folderId);
  if (!target) {
    return { ok: false, error: "پوشه مورد نظر در سطل بازیافت یافت نشد.", status: 404 };
  }

  const trashedSubtreeIds = new Set(
    getSubtreeFolderIds(folderId, state.trashedFolders)
  );
  const activeFolderIdSet = new Set(state.folders.map((f) => f.id));

  const restoredFolders: FolderItem[] = state.trashedFolders
    .filter((f) => trashedSubtreeIds.has(f.id))
    .map((f) => {
      const desiredParent = f.originalParentId ?? f.parentId ?? null;
      const parentInActive =
        desiredParent !== null && activeFolderIdSet.has(desiredParent);
      const parentPolicy = parentInActive
        ? resolveEffectiveFolderPolicy(desiredParent, state.folders)
        : null;
      const parentAvailable =
        desiredParent !== null &&
        ((parentInActive && !parentPolicy?.readOnly) ||
          trashedSubtreeIds.has(desiredParent));
      return {
        ...f,
        parentId: parentAvailable ? desiredParent : null,
        deletedAt: undefined,
        originalParentId: undefined,
        originalPath: undefined,
      };
    });

  if (state.folders.length + restoredFolders.length > MAX_GLOBAL_FOLDERS) {
    return {
      ok: false,
      error: `سقف پوشه‌های فعال مخزن سراسری (${MAX_GLOBAL_FOLDERS} پوشه) اجازه بازیابی این شاخه را نمی‌دهد.`,
      status: 403,
      code: "MAX_FOLDERS_EXCEEDED",
    };
  }

  const nextFolders = [...state.folders, ...restoredFolders];

  const matchingTrashedDocs = state.trashedDocuments.filter((d) => {
    const orig = d.originalFolderId ?? d.folderId;
    return orig !== null && trashedSubtreeIds.has(orig);
  });

  if (state.documents.length + matchingTrashedDocs.length > MAX_GLOBAL_DOCUMENTS) {
    return {
      ok: false,
      error: `سقف اسناد فعال مخزن سراسری (${MAX_GLOBAL_DOCUMENTS} سند) اجازه بازیابی فایل‌های این پوشه را نمی‌دهد.`,
      status: 403,
      code: "MAX_DOCUMENTS_EXCEEDED",
    };
  }

  const restoredDocs: SourceDocument[] = matchingTrashedDocs.map((d) => {
    const orig = d.originalFolderId ?? d.folderId ?? null;
    return {
      ...d,
      folderId: orig,
      folderPath: orig ? getFolderPath(orig, nextFolders) || undefined : undefined,
      deletedAt: undefined,
      originalFolderId: undefined,
      originalFolderPath: undefined,
      updatedAt: "بازیابی‌شده",
    };
  });

  const restoredDocIdSet = new Set(restoredDocs.map((d) => d.id));

  const nextState: GlobalLibraryState = {
    ...state,
    updatedAt: "هم‌اکنون",
    folders: nextFolders,
    trashedFolders: state.trashedFolders.filter((f) => !trashedSubtreeIds.has(f.id)),
    documents: refreshDocumentFolderPaths(
      [...restoredDocs, ...state.documents],
      nextFolders
    ),
    trashedDocuments: state.trashedDocuments.filter(
      (d) => !restoredDocIdSet.has(d.id)
    ),
  };

  return {
    ok: true,
    data: {
      state: nextState,
      restoredFolderCount: restoredFolders.length,
      restoredDocCount: restoredDocs.length,
    },
  };
}

/** Permanently purges one trashed document and returns its ID for Firestore cascade cleanup. */
export function purgeDocumentFromGlobalTrash(
  state: GlobalLibraryState,
  docId: string
): TrashOperationResult<{ state: GlobalLibraryState; purgedDocIds: string[] }> {
  const exists = state.trashedDocuments.some((d) => d.id === docId);
  if (!exists) {
    return { ok: false, error: "سند در سطل بازیافت یافت نشد.", status: 404 };
  }
  return {
    ok: true,
    data: {
      state: {
        ...state,
        updatedAt: "هم‌اکنون",
        trashedDocuments: state.trashedDocuments.filter((d) => d.id !== docId),
      },
      purgedDocIds: [docId],
    },
  };
}

/** Permanently empties the entire Global Library Recycle Bin (folders + documents). */
export function purgeAllGlobalTrash(state: GlobalLibraryState): {
  state: GlobalLibraryState;
  purgedDocIds: string[];
  purgedFolderCount: number;
} {
  const purgedDocIds = state.trashedDocuments.map((d) => d.id);
  const purgedFolderCount = state.trashedFolders.length;
  return {
    state: {
      ...state,
      updatedAt: "هم‌اکنون",
      trashedFolders: [],
      trashedDocuments: [],
    },
    purgedDocIds,
    purgedFolderCount,
  };
}
