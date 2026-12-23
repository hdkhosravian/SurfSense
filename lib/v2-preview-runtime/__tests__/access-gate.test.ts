import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  compilePreviewWorkspaceGate,
  isPreviewDocumentAccessible,
  isPreviewFolderAccessible,
  resolvePreviewResearchCorpus,
} from "../access-gate";
import type { FolderItem, GlobalLibraryState, SourceDocument, WorkspaceRecord } from "../../types";
import type { PreviewAccessGrant } from "../store";

function makeDoc(overrides: Partial<SourceDocument> & { id: string }): SourceDocument {
  return {
    title: overrides.id,
    format: "pdf",
    folderId: null,
    status: "ready",
    sizeBytes: 1024,
    updatedAt: "2026-01-01T00:00:00Z",
    summary: "خلاصه سند",
    chunks: [{ id: `${overrides.id}_c1`, section: "بخش ۱", pageLabel: "صفحه ۱", text: "محتوای مستند" }],
    ...overrides,
  };
}

function makeGrant(
  overrides: Partial<PreviewAccessGrant> & Pick<PreviewAccessGrant, "targetType" | "targetId">
): PreviewAccessGrant {
  return {
    id: `g_${Math.random().toString(36).slice(2, 8)}`,
    ownerId: "owner_1",
    ownerEmail: "owner@example.com",
    ownerName: "Owner",
    invitedByUid: "owner_1",
    memberUid: "collab_1",
    memberEmail: "collab@example.com",
    memberName: "Collab",
    workspaceId: "ws_1",
    workspaceName: "فضای آزمون",
    targetLabel: "target",
    role: "editor",
    effect: "allow",
    status: "accepted",
    expiresAt: null,
    createdAt: "2026-01-01T00:00:00Z",
    ...overrides,
  };
}

const folders: FolderItem[] = [
  { id: "f_root", name: "حقوقی", description: "", parentId: null, allowUploads: true },
  { id: "f_ok", name: "عمومی", description: "", parentId: "f_root", allowUploads: true },
  { id: "f_secret", name: "محرمانه", description: "", parentId: "f_root", allowUploads: true },
  { id: "f_other", name: "مالی", description: "", parentId: null, allowUploads: true },
];

const workspace: WorkspaceRecord & { ownerId: string } = {
  id: "ws_1",
  ownerId: "owner_1",
  name: "فضای آزمون",
  description: "",
  updatedAt: "2026-01-01T00:00:00Z",
  folders,
  documents: [
    makeDoc({ id: "d_ok", folderId: "f_ok" }),
    makeDoc({ id: "d_secret", folderId: "f_secret" }),
    makeDoc({ id: "d_other", folderId: "f_other" }),
  ],
  scope: {
    all: true,
    folderIds: [],
    excludedFolderIds: [],
    documentIds: [],
    excludedDocumentIds: [],
  },
  globalLibraryPolicy: {
    enabled: true,
    scope: {
      all: true,
      folderIds: [],
      excludedFolderIds: [],
      documentIds: [],
      excludedDocumentIds: [],
    },
  },
  threads: [],
  artifacts: [],
  redlines: [],
  questionnaireRows: [],
};

const callerGlobalLib: GlobalLibraryState = {
  id: "global_library",
  quotaLimitBytes: 1024 ** 3,
  name: "کتابخانه من",
  description: "",
  updatedAt: "2026-01-01T00:00:00Z",
  folders: [
    { id: "gf_shared", name: "قوانین", description: "", parentId: null, allowUploads: true },
    {
      id: "gf_staging",
      description: "",
      name: "پیش‌نویس خصوصی",
      parentId: null,
      allowUploads: true,
      policy: { defaultSharedToWorkspaces: false },
    },
  ],
  trashedFolders: [],
  documents: [
    makeDoc({ id: "g_shared_doc", folderId: "gf_shared", origin: "global" }),
    makeDoc({ id: "g_private_doc", folderId: "gf_staging", origin: "global" }),
  ],
  trashedDocuments: [],
};

describe("Preview Runtime Folder & File RBAC + Scoped Retrieval", () => {
  it("enforces folder-level allow with recursive subfolder deny override", () => {
    const gate = compilePreviewWorkspaceGate({
      workspace,
      userId: "collab_1",
      userEmail: "collab@example.com",
      grants: [
        makeGrant({ targetType: "folder", targetId: "f_root", effect: "allow", role: "editor" }),
        makeGrant({ targetType: "folder", targetId: "f_secret", effect: "deny", role: "viewer" }),
      ],
    });
    assert.ok(gate);
    assert.equal(gate.role, "editor");
    assert.equal(isPreviewFolderAccessible(gate, "f_ok", folders), true);
    assert.equal(isPreviewFolderAccessible(gate, "f_secret", folders), false);
    assert.equal(isPreviewFolderAccessible(gate, "f_other", folders), false);
    assert.equal(isPreviewDocumentAccessible(gate, "d_ok", "f_ok", folders), true);
    assert.equal(isPreviewDocumentAccessible(gate, "d_secret", "f_secret", folders), false);
    assert.equal(isPreviewDocumentAccessible(gate, "d_other", "f_other", folders), false);
  });

  it("supports document-only grants and revokes gate if explicitly denied", () => {
    const gate = compilePreviewWorkspaceGate({
      workspace,
      userId: "collab_1",
      userEmail: "collab@example.com",
      grants: [makeGrant({ targetType: "document", targetId: "d_other", effect: "allow", role: "viewer" })],
    });
    assert.ok(gate);
    assert.equal(isPreviewDocumentAccessible(gate, "d_other", "f_other", folders), true);
    assert.equal(isPreviewDocumentAccessible(gate, "d_ok", "f_ok", folders), false);

    const revoked = compilePreviewWorkspaceGate({
      workspace,
      userId: "collab_1",
      userEmail: "collab@example.com",
      grants: [
        makeGrant({ targetType: "document", targetId: "d_other", effect: "allow", role: "viewer" }),
        makeGrant({ targetType: "document", targetId: "d_other", effect: "deny", role: "viewer" }),
      ],
    });
    assert.equal(revoked, null);
  });

  it("resolves research corpus honoring RBAC, ws.scope, global sharing, and subtree #folder mentions", () => {
    const gate = compilePreviewWorkspaceGate({
      workspace,
      userId: "collab_1",
      userEmail: "collab@example.com",
      grants: [
        makeGrant({ targetType: "folder", targetId: "f_root", effect: "allow", role: "viewer" }),
        makeGrant({ targetType: "folder", targetId: "f_secret", effect: "deny", role: "viewer" }),
      ],
    });
    assert.ok(gate);

    const corpus = resolvePreviewResearchCorpus({
      workspace,
      globalLibrary: callerGlobalLib,
      gate,
      includeGlobal: true,
    });
    const ids = corpus.map((d) => d.id).sort();
    // Includes d_ok (accessible) and g_shared_doc (shared global folder), excludes d_secret, d_other, g_private_doc.
    assert.deepEqual(ids, ["d_ok", "g_shared_doc"]);

    // Subtree #folder mention on f_root returns d_ok (not d_secret, not global doc).
    const folderMentionCorpus = resolvePreviewResearchCorpus({
      workspace,
      globalLibrary: callerGlobalLib,
      gate,
      includeGlobal: true,
      mentionedFolderIds: ["f_root"],
    });
    assert.deepEqual(folderMentionCorpus.map((d) => d.id), ["d_ok"]);

    // Explicit mention of a denied doc fails closed (empty array, never falls back to all docs).
    const deniedMentionCorpus = resolvePreviewResearchCorpus({
      workspace,
      globalLibrary: callerGlobalLib,
      gate,
      includeGlobal: true,
      mentionedDocIds: ["d_secret"],
    });
    assert.deepEqual(deniedMentionCorpus, []);
  });
});
