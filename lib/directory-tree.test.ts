import test from "node:test";
import assert from "node:assert/strict";
import {
  buildFolderTree,
  canUploadToFolder,
  deleteFolderWithMode,
  filterMentionableFolders,
  flattenFolderTree,
  getDescendantFolderIds,
  getFolderPath,
  isInvalidMoveTarget,
  MAX_FOLDER_DEPTH,
  planRelativePathFolders,
  refreshDocumentFolderPaths,
  sanitizeFoldersInput,
  validateAndCreateFolder,
  validateAndUpdateFolder,
} from "./directory-tree";
import type { FolderItem, SourceDocument, SourceScope } from "./types";

const SAMPLE_FOLDERS: FolderItem[] = [
  {
    id: "f-legal",
    name: "قراردادها و اسناد حقوقی",
    parentId: null,
    description: "پوشه والد دسته‌بندی حقوقی",
    allowUploads: false,
  },
  {
    id: "f-legal-dev",
    name: "قراردادهای توسعه",
    parentId: "f-legal",
    description: "قراردادهای پیمانکاری نرم‌افزار",
    allowUploads: true,
  },
  {
    id: "f-legal-nda",
    name: "محرمانگی و ممیزی",
    parentId: "f-legal",
    description: "توافق‌نامه‌های محرمانگی",
    allowUploads: true,
  },
  {
    id: "f-finance",
    name: "مالی",
    parentId: null,
    description: "گزارش‌های مالی",
    allowUploads: true,
  },
];

const SAMPLE_DOCS: SourceDocument[] = [
  {
    id: "d-1",
    title: "قرارداد توسعه ۱۴۰۵.docx",
    format: "docx",
    folderId: "f-legal-dev",
    status: "ready",
    sizeBytes: 1200,
    updatedAt: "امروز",
    summary: "خلاصه",
    chunks: [],
  },
  {
    id: "d-2",
    title: "توافق‌نامه محرمانگی.pdf",
    format: "pdf",
    folderId: "f-legal-nda",
    status: "ready",
    sizeBytes: 2400,
    updatedAt: "امروز",
    summary: "خلاصه",
    chunks: [],
  },
  {
    id: "d-3",
    title: "بودجه ۱۴۰۵.xlsx",
    format: "xlsx",
    folderId: "f-finance",
    status: "indexing",
    sizeBytes: 900,
    updatedAt: "امروز",
    summary: "خلاصه",
    chunks: [],
  },
];

const BASE_SCOPE: SourceScope = {
  all: true,
  folderIds: ["f-legal-dev"],
  excludedFolderIds: ["f-legal-nda"],
  documentIds: ["d-1"],
  excludedDocumentIds: [],
};

test("buildFolderTree computes recursive document counts and full breadcrumb paths", () => {
  const tree = buildFolderTree(SAMPLE_FOLDERS, SAMPLE_DOCS);
  assert.equal(tree.length, 2);

  const legalNode = tree.find((n) => n.folder.id === "f-legal")!;
  assert.equal(legalNode.depth, 1);
  assert.equal(legalNode.directDocCount, 0);
  assert.equal(legalNode.recursiveDocCount, 2);
  assert.equal(legalNode.children.length, 2);

  const devNode = legalNode.children.find((c) => c.folder.id === "f-legal-dev")!;
  assert.equal(devNode.depth, 2);
  assert.equal(devNode.path, "قراردادها و اسناد حقوقی / قراردادهای توسعه");
  assert.equal(devNode.directDocCount, 1);
  assert.equal(devNode.recursiveDocCount, 1);

  assert.equal(
    getFolderPath("f-legal-dev", SAMPLE_FOLDERS),
    "قراردادها و اسناد حقوقی / قراردادهای توسعه"
  );
  assert.deepEqual(
    getDescendantFolderIds("f-legal", SAMPLE_FOLDERS).sort(),
    ["f-legal-dev", "f-legal-nda"]
  );
});

test("canUploadToFolder enforces per-directory allowUploads policy", () => {
  const locked = canUploadToFolder("f-legal", SAMPLE_FOLDERS);
  assert.equal(locked.allowed, false);
  assert.match(locked.reason ?? "", /غیرفعال/);

  const allowedSub = canUploadToFolder("f-legal-dev", SAMPLE_FOLDERS);
  assert.equal(allowedSub.allowed, true);
  assert.equal(allowedSub.folderPath, "قراردادها و اسناد حقوقی / قراردادهای توسعه");

  const rootCheck = canUploadToFolder(null, SAMPLE_FOLDERS);
  assert.equal(rootCheck.allowed, true);

  const missingCheck = canUploadToFolder("non-existent", SAMPLE_FOLDERS);
  assert.equal(missingCheck.allowed, false);
});

test("validateAndCreateFolder allows subdirectories inside upload-locked parent and enforces sibling uniqueness & max depth", () => {
  // Subdirectory creation inside an upload-locked parent IS allowed (container mode)
  const sub = validateAndCreateFolder(SAMPLE_FOLDERS, {
    name: "الحاقیه‌های ۱۴۰۵",
    parentId: "f-legal",
    allowUploads: true,
  });
  assert.equal(sub.ok, true);
  if (sub.ok) {
    assert.equal(sub.data.folder.parentId, "f-legal");
    assert.equal(sub.data.folder.allowUploads, true);
  }

  // Duplicate sibling name rejected
  const dup = validateAndCreateFolder(SAMPLE_FOLDERS, {
    name: "قراردادهای توسعه",
    parentId: "f-legal",
  });
  assert.equal(dup.ok, false);
  if (!dup.ok) assert.equal(dup.status, 409);

  // Depth limit enforced
  let chainFolders: FolderItem[] = [];
  let parentId: string | null = null;
  for (let level = 1; level <= MAX_FOLDER_DEPTH; level += 1) {
    const res = validateAndCreateFolder(chainFolders, {
      name: `سطح ${level}`,
      parentId,
      id: `lvl-${level}`,
    });
    assert.equal(res.ok, true);
    if (res.ok) {
      chainFolders = res.data.folders;
      parentId = res.data.folder.id;
    }
  }
  const tooDeep = validateAndCreateFolder(chainFolders, {
    name: "سطح بیش از حد",
    parentId,
  });
  assert.equal(tooDeep.ok, false);
});

test("validateAndUpdateFolder prevents parent-child cycles and toggles allowUploads cleanly", () => {
  const cycleCheck = isInvalidMoveTarget("f-legal", "f-legal-dev", SAMPLE_FOLDERS);
  assert.equal(cycleCheck.invalid, true);

  const badMove = validateAndUpdateFolder(SAMPLE_FOLDERS, {
    folderId: "f-legal",
    parentId: "f-legal-dev",
  });
  assert.equal(badMove.ok, false);

  const toggled = validateAndUpdateFolder(SAMPLE_FOLDERS, {
    folderId: "f-legal",
    allowUploads: true,
  });
  assert.equal(toggled.ok, true);
  if (toggled.ok) {
    assert.equal(canUploadToFolder("f-legal", toggled.data.folders).allowed, true);
  }
});

test("deleteFolderWithMode supports safe move_up and destructive cascade", () => {
  const movedUp = deleteFolderWithMode(
    SAMPLE_FOLDERS,
    SAMPLE_DOCS,
    BASE_SCOPE,
    "f-legal",
    "move_up"
  );
  assert.equal(movedUp.ok, true);
  if (movedUp.ok) {
    assert.equal(movedUp.data.movedSubfolderCount, 2);
    assert.equal(movedUp.data.removedDocumentIds.length, 0);
    const promotedDev = movedUp.data.folders.find((f) => f.id === "f-legal-dev");
    assert.equal(promotedDev?.parentId, null);
    const updatedDoc = movedUp.data.documents.find((d) => d.id === "d-1");
    assert.equal(updatedDoc?.folderPath, "قراردادهای توسعه");
  }

  const cascaded = deleteFolderWithMode(
    SAMPLE_FOLDERS,
    SAMPLE_DOCS,
    BASE_SCOPE,
    "f-legal",
    "cascade"
  );
  assert.equal(cascaded.ok, true);
  if (cascaded.ok) {
    assert.equal(cascaded.data.removedFolderIds.length, 3);
    assert.deepEqual(cascaded.data.removedDocumentIds.sort(), ["d-1", "d-2"]);
    assert.equal(cascaded.data.documents.length, 1);
    assert.equal(cascaded.data.scope.folderIds.includes("f-legal-dev"), false);
    assert.equal(cascaded.data.scope.documentIds.includes("d-1"), false);
  }
});

test("planRelativePathFolders mirrors nested OS directories and strips path traversal segments", () => {
  const planned = planRelativePathFolders(SAMPLE_FOLDERS, "f-finance", [
    "../گزارش۱۴۰۵/فصل۱/ترازنامه.xlsx",
    "گزارش۱۴۰۵/فصل۲/سود.csv",
  ]);
  assert.equal(planned.createdFolders.length, 3);
  const target1 = planned.pathToFolderId.get("../گزارش۱۴۰۵/فصل۱/ترازنامه.xlsx");
  const target2 = planned.pathToFolderId.get("گزارش۱۴۰۵/فصل۲/سود.csv");
  assert.ok(target1);
  assert.ok(target2);
  assert.equal(getFolderPath(target1!, planned.folders), "مالی / گزارش۱۴۰۵ / فصل۱");
  assert.equal(getFolderPath(target2!, planned.folders), "مالی / گزارش۱۴۰۵ / فصل۲");
});

test("sanitizeFoldersInput breaks cyclic parent graphs and refreshDocumentFolderPaths syncs paths", () => {
  const cyclic = sanitizeFoldersInput([
    { id: "a", name: "الف", parentId: "b", description: "" },
    { id: "b", name: "ب", parentId: "a", description: "" },
  ]);
  assert.equal(cyclic.every((f) => f.parentId === null), true);

  const synced = refreshDocumentFolderPaths(SAMPLE_DOCS, SAMPLE_FOLDERS);
  assert.equal(synced[0].folderPath, "قراردادها و اسناد حقوقی / قراردادهای توسعه");

  const flat = flattenFolderTree(buildFolderTree(SAMPLE_FOLDERS, SAMPLE_DOCS));
  assert.equal(flat.length, 4);

  const mentionable = filterMentionableFolders(SAMPLE_FOLDERS, SAMPLE_DOCS, "حقوقی");
  assert.equal(mentionable.length, 3);
  assert.equal(mentionable[0].readyDocCount, 2);
});
