import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  computeGlobalStorageStats,
  computeSha256Hex,
  evaluateGlobalMutationPolicy,
  evaluateGlobalUploadPolicy,
  findDuplicateBySha256,
  isGlobalFolderSharedToWorkspaces,
  resolveEffectiveFolderPolicy,
  sanitizeSafeFilename,
} from "../policy-engine";
import {
  moveDocumentToGlobalTrash,
  moveFolderToGlobalTrash,
  purgeAllGlobalTrash,
  purgeDocumentFromGlobalTrash,
  restoreDocumentFromGlobalTrash,
  restoreFolderFromGlobalTrash,
} from "../trash-manager";
import {
  computeWorkspaceUsageForGlobalDoc,
  createDefaultWorkspaceGlobalPolicy,
  resolveEffectiveKnowledgeCorpus,
} from "../corpus-resolver";
import { INITIAL_GLOBAL_LIBRARY } from "../seed";
import type { FolderItem, GlobalLibraryState, SourceDocument, WorkspaceRecord } from "../../types";

function makeDoc(overrides: Partial<SourceDocument> = {}): SourceDocument {
  return {
    id: overrides.id ?? "doc-1",
    title: overrides.title ?? "سند نمونه.pdf",
    format: overrides.format ?? "pdf",
    folderId: overrides.folderId !== undefined ? overrides.folderId : null,
    status: overrides.status ?? "ready",
    sizeBytes: overrides.sizeBytes ?? 1024 * 100,
    updatedAt: "هم‌اکنون",
    summary: "خلاصه نمونه",
    chunks: [{ id: "ch-1", section: "بخش ۱", pageLabel: "صفحه ۱", text: "متن نمونه" }],
    ...overrides,
  };
}

function makeWorkspace(overrides: Partial<WorkspaceRecord> = {}): WorkspaceRecord {
  return {
    id: overrides.id ?? "ws-1",
    name: overrides.name ?? "فضای کاری الف",
    description: "",
    updatedAt: "هم‌اکنون",
    folders: overrides.folders ?? [],
    documents: overrides.documents ?? [makeDoc({ id: "local-doc-1", title: "سند محلی.pdf" })],
    scope: overrides.scope ?? {
      all: true,
      folderIds: [],
      excludedFolderIds: [],
      documentIds: [],
      excludedDocumentIds: [],
    },
    globalLibraryPolicy: overrides.globalLibraryPolicy,
    threads: overrides.threads ?? [
      { id: "th-1", title: "گفت‌وگو ۱", updatedAt: "هم‌اکنون", mode: "grounded", messages: [] },
    ],
    artifacts: [],
    redlines: [],
    questionnaireRows: [],
  };
}

describe("Global Library Policy Engine", () => {
  it("inherits stricter parent readOnly, Legal Hold, format allowlist, and size caps", () => {
    const folders: FolderItem[] = [
      {
        id: "parent",
        name: "قوانین مصوب",
        parentId: null,
        description: "",
        allowUploads: true,
        policy: {
          allowUploads: true,
          readOnly: false,
          preventDelete: true,
          allowedFormats: ["pdf", "docx", "markdown"],
          maxFileSizeMb: 10,
          defaultSharedToWorkspaces: true,
          inheritPoliciesToChildren: true,
        },
      },
      {
        id: "child",
        name: "زیرمجموعه امنیت",
        parentId: "parent",
        description: "",
        allowUploads: true,
        policy: {
          allowUploads: true,
          readOnly: false,
          preventDelete: false, // Parent Legal Hold must still apply!
          allowedFormats: ["pdf", "xlsx"], // Intersection => ["pdf"] only!
          maxFileSizeMb: 25, // Parent cap 10 MB must still win!
          defaultSharedToWorkspaces: true,
          inheritPoliciesToChildren: true,
        },
      },
    ];

    const eff = resolveEffectiveFolderPolicy("child", folders);
    assert.equal(eff.preventDelete, true);
    assert.deepEqual(eff.allowedFormats, ["pdf"]);
    assert.equal(eff.maxFileSizeMb, 10);
    assert.equal(eff.inheritedFromFolderName, "قوانین مصوب");
  });

  it("blocks path traversal and strips BiDi Trojan Source overrides in filenames", () => {
    const traversal = sanitizeSafeFilename("../../etc/passwd");
    assert.equal(traversal.ok, false);
    assert.equal(traversal.hadTraversal, true);

    const bidi = sanitizeSafeFilename("invoice_\u202Efdp.exe");
    assert.equal(bidi.hadBidiSpoof, true);
    assert.equal(bidi.sanitized.includes("\u202E"), false);
  });

  it("enforces upload lock, format allowlist, file size, folder quota, and global quota", () => {
    const folders = INITIAL_GLOBAL_LIBRARY.folders;
    const docs = INITIAL_GLOBAL_LIBRARY.documents;

    // 1. Locked parent folder blocks uploads
    const lockedRes = evaluateGlobalUploadPolicy({
      folderId: "gfolder-policies",
      folders,
      existingDocuments: docs,
      fileName: "policy.pdf",
      format: "pdf",
      sizeBytes: 100_000,
    });
    assert.equal(lockedRes.allowed, false);
    assert.equal(lockedRes.code, "DIRECTORY_UPLOAD_DISABLED");

    // 2. Format allowlist rejects xlsx inside security folder (pdf/docx/markdown/note only)
    const formatRes = evaluateGlobalUploadPolicy({
      folderId: "gfolder-policies-security",
      folders,
      existingDocuments: docs,
      fileName: "sheet.xlsx",
      format: "xlsx",
      sizeBytes: 100_000,
    });
    assert.equal(formatRes.allowed, false);
    assert.equal(formatRes.code, "FORMAT_NOT_ALLOWED");
    assert.equal(formatRes.status, 415);

    // 3. Per-file size limit (> 15MB in security folder)
    const sizeRes = evaluateGlobalUploadPolicy({
      folderId: "gfolder-policies-security",
      folders,
      existingDocuments: docs,
      fileName: "huge.pdf",
      format: "pdf",
      sizeBytes: 16 * 1024 * 1024,
    });
    assert.equal(sizeRes.allowed, false);
    assert.equal(sizeRes.code, "FILE_TOO_LARGE");
    assert.equal(sizeRes.status, 413);

    // 4. Global quota limit enforcement
    const quotaRes = evaluateGlobalUploadPolicy({
      folderId: "gfolder-policies-security",
      folders,
      existingDocuments: docs,
      fileName: "valid.pdf",
      format: "pdf",
      sizeBytes: 2 * 1024 * 1024,
      quotaLimitBytes: 2 * 1024 * 1024, // already ~1.77MB used
    });
    assert.equal(quotaRes.allowed, false);
    assert.equal(quotaRes.code, "GLOBAL_QUOTA_EXCEEDED");

    // 5. Valid upload succeeds
    const okRes = evaluateGlobalUploadPolicy({
      folderId: "gfolder-policies-security",
      folders,
      existingDocuments: docs,
      fileName: "approved.pdf",
      format: "pdf",
      sizeBytes: 500_000,
    });
    assert.equal(okRes.allowed, true);
  });

  it("computes deterministic SHA-256 hashes and detects active & trashed duplicates", async () => {
    const hash1 = await computeSha256Hex("محتوای محرمانه استاندارد ۱۴۰۵");
    const hash2 = await computeSha256Hex("محتوای محرمانه استاندارد ۱۴۰۵");
    assert.equal(hash1.length, 64);
    assert.equal(hash1, hash2);

    const activeDoc = makeDoc({ id: "a1", contentSha256: hash1 });
    const trashedDoc = makeDoc({ id: "t1", contentSha256: "b".repeat(64), deletedAt: "2026-01-01" });

    const hitActive = findDuplicateBySha256(hash1, [activeDoc], [trashedDoc]);
    assert.equal(hitActive.matched, true);
    assert.equal(hitActive.location, "active");
    assert.equal(hitActive.document?.id, "a1");

    const hitTrash = findDuplicateBySha256("b".repeat(64), [activeDoc], [trashedDoc]);
    assert.equal(hitTrash.matched, true);
    assert.equal(hitTrash.location, "trash");
  });

  it("blocks mutations on read-only folders and deletions on Legal Hold folders", () => {
    const folders: FolderItem[] = [
      {
        id: "ro",
        name: "بایگانی قفل‌شده",
        parentId: null,
        description: "",
        allowUploads: false,
        policy: { allowUploads: false, readOnly: true, preventDelete: false },
      },
      {
        id: "lh",
        name: "اسناد قانونی",
        parentId: null,
        description: "",
        allowUploads: true,
        policy: { allowUploads: true, readOnly: false, preventDelete: true },
      },
    ];

    const roCheck = evaluateGlobalMutationPolicy("ro", folders, "edit");
    assert.equal(roCheck.allowed, false);
    assert.equal(roCheck.code, "DIRECTORY_READ_ONLY");

    const lhEdit = evaluateGlobalMutationPolicy("lh", folders, "edit");
    assert.equal(lhEdit.allowed, true);

    const lhDelete = evaluateGlobalMutationPolicy("lh", folders, "delete");
    assert.equal(lhDelete.allowed, false);
    assert.equal(lhDelete.code, "LEGAL_HOLD_ACTIVE");
  });
});

describe("Global Library Two-Stage Recycle Bin (Trash Manager)", () => {
  it("prevents trashing Legal Hold documents and allows soft-delete + restore + purge for unlocked items", () => {
    const baseState: GlobalLibraryState = structuredClone(INITIAL_GLOBAL_LIBRARY);

    // Legal hold doc cannot be trashed
    const blocked = moveDocumentToGlobalTrash(baseState, "gdoc-iso27001-policy");
    assert.equal(blocked.ok, false);
    if (!blocked.ok) assert.equal(blocked.code, "LEGAL_HOLD_ACTIVE");

    // Unlocked NDA playbook can be trashed safely
    const trashed = moveDocumentToGlobalTrash(baseState, "gdoc-master-nda-playbook");
    assert.equal(trashed.ok, true);
    if (!trashed.ok) return;
    assert.equal(
      trashed.data.state.documents.some((d) => d.id === "gdoc-master-nda-playbook"),
      false
    );
    assert.equal(trashed.data.state.trashedDocuments.length, 1);
    assert.equal(
      trashed.data.state.trashedDocuments[0].originalFolderId,
      "gfolder-policies-templates"
    );

    // Restore returns doc to its original folder
    const restored = restoreDocumentFromGlobalTrash(
      trashed.data.state,
      "gdoc-master-nda-playbook"
    );
    assert.equal(restored.ok, true);
    if (!restored.ok) return;
    const restoredDoc = restored.data.state.documents.find(
      (d) => d.id === "gdoc-master-nda-playbook"
    );
    assert.equal(restoredDoc?.folderId, "gfolder-policies-templates");
    assert.equal(restoredDoc?.deletedAt, undefined);

    // Trash again and permanently purge
    const trashedAgain = moveDocumentToGlobalTrash(
      restored.data.state,
      "gdoc-master-nda-playbook"
    );
    assert.equal(trashedAgain.ok, true);
    if (!trashedAgain.ok) return;
    const purged = purgeDocumentFromGlobalTrash(
      trashedAgain.data.state,
      "gdoc-master-nda-playbook"
    );
    assert.equal(purged.ok, true);
    if (!purged.ok) return;
    assert.deepEqual(purged.data.purgedDocIds, ["gdoc-master-nda-playbook"]);
    assert.equal(purged.data.state.trashedDocuments.length, 0);
  });

  it("blocks subtree trashing if any child folder or doc has Legal Hold, and restores folder+docs atomically", () => {
    const baseState: GlobalLibraryState = structuredClone(INITIAL_GLOBAL_LIBRARY);

    // gfolder-policies contains gfolder-policies-security which has Legal Hold -> must block atomically!
    const blockedSubtree = moveFolderToGlobalTrash(
      baseState,
      "gfolder-policies",
      "trash_subtree"
    );
    assert.equal(blockedSubtree.ok, false);

    // gfolder-staging has no Legal Hold -> trashes folder and its draft doc together
    const trashedStaging = moveFolderToGlobalTrash(
      baseState,
      "gfolder-staging",
      "trash_subtree"
    );
    assert.equal(trashedStaging.ok, true);
    if (!trashedStaging.ok) return;
    assert.deepEqual(trashedStaging.data.trashedFolderIds, ["gfolder-staging"]);
    assert.deepEqual(trashedStaging.data.trashedDocIds, ["gdoc-staging-draft-note"]);

    // Restore folder restores its trashed document too
    const restoredFolder = restoreFolderFromGlobalTrash(
      trashedStaging.data.state,
      "gfolder-staging"
    );
    assert.equal(restoredFolder.ok, true);
    if (!restoredFolder.ok) return;
    assert.equal(restoredFolder.data.restoredFolderCount, 1);
    assert.equal(restoredFolder.data.restoredDocCount, 1);
    assert.equal(
      restoredFolder.data.state.documents.some((d) => d.id === "gdoc-staging-draft-note"),
      true
    );

    const emptied = purgeAllGlobalTrash(trashedStaging.data.state);
    assert.deepEqual(emptied.purgedDocIds, ["gdoc-staging-draft-note"]);
    assert.equal(emptied.purgedFolderCount, 1);
  });
});

describe("Unified Cross-System Corpus Resolver & Workspace Isolation", () => {
  it("auto-includes active non-staging global docs, excludes staging docs, and respects workspace & per-chat disable switches", () => {
    const globalLib: GlobalLibraryState = structuredClone(INITIAL_GLOBAL_LIBRARY);
    assert.equal(isGlobalFolderSharedToWorkspaces("gfolder-staging", globalLib.folders), false);
    assert.equal(
      isGlobalFolderSharedToWorkspaces("gfolder-policies-security", globalLib.folders),
      true
    );

    // 1. Default workspace inherits active non-staging global docs (2 shared, 1 staging excluded)
    const wsDefault = makeWorkspace({ id: "ws-default" });
    const resDefault = resolveEffectiveKnowledgeCorpus({
      workspace: wsDefault,
      globalLibrary: globalLib,
      thread: wsDefault.threads[0],
    });
    assert.equal(resDefault.globalEnabledForWorkspace, true);
    assert.equal(resDefault.globalEnabledForThread, true);
    assert.equal(resDefault.counts.workspaceReady, 1);
    assert.equal(resDefault.counts.globalReady, 2); // iso27001 + nda playbook; staging excluded!
    assert.equal(resDefault.counts.ready, 3);
    assert.equal(
      resDefault.readyDocs.some((d) => d.id === "gdoc-staging-draft-note"),
      false
    );

    // 2. Workspace with Global Library explicitly DISABLED gets zero global docs
    const wsDisabled = makeWorkspace({
      id: "ws-isolated",
      globalLibraryPolicy: {
        enabled: false,
        scope: createDefaultWorkspaceGlobalPolicy().scope,
      },
    });
    const resDisabled = resolveEffectiveKnowledgeCorpus({
      workspace: wsDisabled,
      globalLibrary: globalLib,
      thread: wsDisabled.threads[0],
    });
    assert.equal(resDisabled.globalEnabledForWorkspace, false);
    assert.equal(resDisabled.counts.globalReady, 0);
    assert.equal(resDisabled.counts.ready, 1);

    // 3. Per-chat thread disable override excludes global docs only for that chat
    const resThreadOff = resolveEffectiveKnowledgeCorpus({
      workspace: wsDefault,
      globalLibrary: globalLib,
      thread: { ...wsDefault.threads[0], includeGlobalLibrary: false },
    });
    assert.equal(resThreadOff.globalEnabledForWorkspace, true);
    assert.equal(resThreadOff.globalEnabledForThread, false);
    assert.equal(resThreadOff.counts.globalReady, 0);

    // 4. Workspace usage matrix accurately reflects active, disabled, and staging statuses
    const usageShared = computeWorkspaceUsageForGlobalDoc(
      globalLib.documents[0],
      globalLib.folders,
      [wsDefault, wsDisabled]
    );
    assert.equal(usageShared[0].status, "active");
    assert.equal(usageShared[1].status, "disabled");

    const usageStaging = computeWorkspaceUsageForGlobalDoc(
      globalLib.documents[2],
      globalLib.folders,
      [wsDefault]
    );
    assert.equal(usageStaging[0].status, "staging");

    // 5. Storage stats accurately count shared vs staging docs
    const stats = computeGlobalStorageStats(
      globalLib.documents,
      globalLib.trashedDocuments,
      globalLib.folders,
      globalLib.quotaLimitBytes
    );
    assert.equal(stats.sharedDocCount, 2);
    assert.equal(stats.stagingDocCount, 1);
    assert.equal(stats.activeDocCount, 3);
  });
});
