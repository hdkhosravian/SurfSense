import test from "node:test";
import assert from "node:assert/strict";
import { generateWorkspaceDek } from "../vault-crypto/envelope";
import type { FolderItem, SourceDocument } from "../types";
import {
  buildCollaboratorDirectory,
  compileMemberGate,
  filterAccessibleContainerContent,
  getCapabilitiesForRole,
  isValidEmail,
  resolveEffectiveAccess,
  resolveResourceAccessList,
} from "./permission-resolver";
import {
  buildShareDekAad,
  buildShareUrl,
  generateLinkKeySecret,
  generateShareToken,
  hashShareTokenToLinkId,
  parseShareInput,
  unwrapDekFromShareLinkKey,
  unwrapDekFromSharePassphrase,
  wrapDekForShareLinkKey,
  wrapDekForSharePassphrase,
} from "./share-crypto";
import type { AccessGrant } from "./types";

const FOLDERS: FolderItem[] = [
  { id: "f_legal", name: "حقوقی", parentId: null, description: "" },
  { id: "f_nda", name: "قراردادهای محرمانه", parentId: "f_legal", description: "" },
  { id: "f_public", name: "عمومی", parentId: "f_legal", description: "" },
  { id: "f_finance", name: "مالی", parentId: null, description: "" },
];

const DOCS: SourceDocument[] = [
  {
    id: "d_root",
    title: "سند ریشه",
    format: "pdf",
    folderId: null,
    status: "ready",
    sizeBytes: 100,
    updatedAt: "2026-12-01",
    summary: "",
    chunks: [],
  },
  {
    id: "d_nda",
    title: "توافق محرمانگی",
    format: "pdf",
    folderId: "f_nda",
    status: "ready",
    sizeBytes: 100,
    updatedAt: "2026-12-01",
    summary: "",
    chunks: [],
  },
  {
    id: "d_public",
    title: "آیین‌نامه عمومی",
    format: "docx",
    folderId: "f_public",
    status: "ready",
    sizeBytes: 100,
    updatedAt: "2026-12-01",
    summary: "",
    chunks: [],
  },
  {
    id: "d_finance",
    title: "ترازنامه ۱۴۰۵",
    format: "xlsx",
    folderId: "f_finance",
    status: "ready",
    sizeBytes: 100,
    updatedAt: "2026-12-01",
    summary: "",
    chunks: [],
  },
];

function makeGrant(overrides: Partial<AccessGrant>): AccessGrant {
  return {
    id: "g_1",
    ownerId: "owner_1",
    ownerName: "Owner",
    granteeUid: "uid_alice",
    granteeEmailNormalized: "alice@example.com",
    granteeDisplayName: "آلیس",
    containerType: "workspace",
    containerId: "ws_1",
    containerName: "فضای ۱",
    resourceType: "workspace",
    resourceId: "ws_1",
    resourceLabel: "فضای ۱",
    role: "editor",
    status: "active",
    expiresAt: null,
    createdAt: "2026-12-01T00:00:00.000Z",
    updatedAt: "2026-12-01T00:00:00.000Z",
    ...overrides,
  };
}

test("workspace grant cascades down, subfolder deny overrides, and subfolder downgrade works", () => {
  const grants: AccessGrant[] = [
    makeGrant({ id: "g_ws", resourceType: "workspace", resourceId: "ws_1", role: "editor" }),
    makeGrant({
      id: "g_deny_nda",
      resourceType: "folder",
      resourceId: "f_nda",
      resourceLabel: "قراردادهای محرمانه",
      role: "deny",
    }),
    makeGrant({
      id: "g_view_fin",
      resourceType: "folder",
      resourceId: "f_finance",
      resourceLabel: "مالی",
      role: "viewer",
    }),
  ];

  // Inherited editor on public doc
  const pubRes = resolveEffectiveAccess({
    user: { uid: "uid_alice", email: "alice@example.com" },
    ownerId: "owner_1",
    containerType: "workspace",
    containerId: "ws_1",
    resourceType: "document",
    resourceId: "d_public",
    folderId: "f_public",
    folders: FOLDERS,
    grants,
  });
  assert.equal(pubRes.effectiveRole, "editor");
  assert.equal(pubRes.provenance, "inherited");
  assert.equal(pubRes.capabilities.canWriteContent, true);

  // Denied on NDA doc inside denied subfolder
  const ndaRes = resolveEffectiveAccess({
    user: { uid: "uid_alice", email: "alice@example.com" },
    ownerId: "owner_1",
    containerType: "workspace",
    containerId: "ws_1",
    resourceType: "document",
    resourceId: "d_nda",
    folderId: "f_nda",
    folders: FOLDERS,
    grants,
  });
  assert.equal(ndaRes.effectiveRole, "none");
  assert.equal(ndaRes.provenance, "denied");
  assert.equal(ndaRes.capabilities.canRead, false);

  // Downgraded to viewer on finance folder
  const finFolderRes = resolveEffectiveAccess({
    user: { uid: "uid_alice", email: "alice@example.com" },
    ownerId: "owner_1",
    containerType: "workspace",
    containerId: "ws_1",
    resourceType: "folder",
    resourceId: "f_finance",
    folders: FOLDERS,
    grants,
  });
  assert.equal(finFolderRes.effectiveRole, "viewer");
  assert.equal(finFolderRes.provenance, "overridden");
  assert.equal(finFolderRes.capabilities.canRead, true);
  assert.equal(finFolderRes.capabilities.canWriteContent, false);
});

test("folder-only and file-only grants never leak upward or to siblings", () => {
  const grants: AccessGrant[] = [
    makeGrant({
      id: "g_pub_only",
      resourceType: "folder",
      resourceId: "f_public",
      resourceLabel: "عمومی",
      role: "viewer",
    }),
  ];

  const filtered = filterAccessibleContainerContent({
    user: { uid: "uid_alice" },
    ownerId: "owner_1",
    containerType: "workspace",
    containerId: "ws_1",
    folders: FOLDERS,
    documents: DOCS,
    grants,
  });

  assert.deepEqual(
    filtered.folders.map((f) => f.id),
    ["f_public"]
  );
  // Re-rooted cleanly since parent f_legal is not visible
  assert.equal(filtered.folders[0].parentId, null);
  assert.deepEqual(
    filtered.documents.map((d) => d.id),
    ["d_public"]
  );

  // File-only grant never exposes enclosing folder or sibling docs
  const fileOnlyGrants = [
    makeGrant({
      id: "g_file_only",
      resourceType: "document",
      resourceId: "d_finance",
      resourceLabel: "ترازنامه ۱۴۰۵",
      role: "viewer",
    }),
  ];
  const fileFiltered = filterAccessibleContainerContent({
    user: { uid: "uid_alice" },
    ownerId: "owner_1",
    containerType: "workspace",
    containerId: "ws_1",
    folders: FOLDERS,
    documents: DOCS,
    grants: fileOnlyGrants,
  });
  assert.deepEqual(fileFiltered.folders, []);
  assert.deepEqual(
    fileFiltered.documents.map((d) => d.id),
    ["d_finance"]
  );
  assert.equal(fileFiltered.documents[0].folderId, null);
});

test("compileMemberGate produces exact bounded allowed/editable/denied IDs", () => {
  const grants: AccessGrant[] = [
    makeGrant({ id: "g_ws", resourceType: "workspace", resourceId: "ws_1", role: "editor" }),
    makeGrant({ id: "g_deny_nda", resourceType: "folder", resourceId: "f_nda", role: "deny" }),
    makeGrant({ id: "g_view_fin", resourceType: "folder", resourceId: "f_finance", role: "viewer" }),
  ];

  const gate = compileMemberGate({
    memberUid: "uid_alice",
    memberEmail: "alice@example.com",
    ownerId: "owner_1",
    containerType: "workspace",
    containerId: "ws_1",
    folders: FOLDERS,
    documents: DOCS,
    grants,
  });

  assert.equal(gate.status, "active");
  assert.equal(gate.containerRole, "editor");
  assert.deepEqual(gate.deniedFolderIds, ["f_nda"]);
  assert.equal(gate.allowedFolderIds.includes("f_nda"), false);
  assert.equal(gate.allowedFolderIds.includes("f_finance"), true);
  assert.equal(gate.editableFolderIds.includes("f_finance"), false);
  assert.equal(gate.editableFolderIds.includes("f_public"), true);
  assert.equal(gate.deniedDocumentIds.includes("d_nda"), true);
  assert.equal(gate.allowedDocumentIds.includes("d_nda"), false);
});

test("expired and revoked grants are excluded and resource access list shows provenance", () => {
  const past = "2020-01-01T00:00:00.000Z";
  const now = Date.parse("2026-12-14T12:00:00.000Z");
  const grants: AccessGrant[] = [
    makeGrant({ id: "g_expired", expiresAt: past }),
    makeGrant({
      id: "g_bob_ws",
      granteeUid: "uid_bob",
      granteeEmailNormalized: "bob@example.com",
      granteeDisplayName: "بابک",
      role: "admin",
    }),
  ];

  const expiredRes = resolveEffectiveAccess({
    user: { uid: "uid_alice" },
    ownerId: "owner_1",
    containerType: "workspace",
    containerId: "ws_1",
    resourceType: "workspace",
    resourceId: "ws_1",
    folders: FOLDERS,
    grants,
    nowMs: now,
  });
  assert.equal(expiredRes.effectiveRole, "none");

  const folderEntries = resolveResourceAccessList({
    ownerId: "owner_1",
    containerType: "workspace",
    containerId: "ws_1",
    resourceType: "folder",
    resourceId: "f_nda",
    folders: FOLDERS,
    grants,
    nowMs: now,
  });
  assert.equal(folderEntries.length, 1);
  assert.equal(folderEntries[0].granteeEmailNormalized, "bob@example.com");
  assert.equal(folderEntries[0].provenance, "inherited");
  assert.equal(folderEntries[0].effectiveRole, "admin");

  const directory = buildCollaboratorDirectory(grants, now);
  assert.equal(directory.length, 2);
  const aliceEntry = directory.find((c) => c.email === "alice@example.com");
  assert.equal(aliceEntry?.status, "expired");
  assert.equal(isValidEmail("alice@example.com"), true);
  assert.equal(isValidEmail("bad-email"), false);
  assert.equal(getCapabilitiesForRole("viewer").canRunAiChat, true);
  assert.equal(getCapabilitiesForRole("viewer").canWriteContent, false);
});

test("share token hashing, URL fragment parsing, and Vault DEK share wrapping round-trip securely", async () => {
  const token = generateShareToken();
  const linkSecret = generateLinkKeySecret();
  const linkId = await hashShareTokenToLinkId(token);
  assert.match(linkId, /^link_[a-f0-9]{48}$/);

  const url = buildShareUrl("https://lenz.example.com", token, linkSecret);
  assert.equal(url.includes("#share="), true);
  const parsed = parseShareInput(url);
  assert.deepEqual(parsed, { token, linkSecret });

  // Passphrase DEK wrapping round-trip (using lower iterations strictly in unit test speed)
  const dek = await generateWorkspaceDek();
  const aad = buildShareDekAad("owner_1", "ws_1", "grant_1");
  const wrappedPass = await wrapDekForSharePassphrase({
    dek,
    passphrase: "SharedSecret#2026",
    aad,
    keyVersion: 1,
    iterations: 100_000,
  });
  const unwrappedPass = await unwrapDekFromSharePassphrase({
    envelope: wrappedPass,
    passphrase: "SharedSecret#2026",
    aad,
  });
  assert.equal(unwrappedPass.type, "secret");

  // Wrong passphrase fails
  await assert.rejects(
    unwrapDekFromSharePassphrase({
      envelope: wrappedPass,
      passphrase: "WrongPassword#2026",
      aad,
    })
  );

  // Tampered AAD fails
  await assert.rejects(
    unwrapDekFromSharePassphrase({
      envelope: wrappedPass,
      passphrase: "SharedSecret#2026",
      aad: buildShareDekAad("owner_1", "ws_2", "grant_1"),
    })
  );

  // Link-key DEK wrapping round-trip
  const wrappedLink = await wrapDekForShareLinkKey({
    dek,
    linkSecret,
    aad,
    keyVersion: 1,
  });
  const unwrappedLink = await unwrapDekFromShareLinkKey({
    envelope: wrappedLink,
    linkSecret,
    aad,
  });
  assert.equal(unwrappedLink.type, "secret");

  // Reject unsafe PBKDF2 iteration counts and malformed envelopes
  await assert.rejects(
    wrapDekForSharePassphrase({
      dek,
      passphrase: "SharedSecret#2026",
      aad,
      keyVersion: 1,
      iterations: 1_000,
    })
  );
  await assert.rejects(
    unwrapDekFromSharePassphrase({
      envelope: { ...wrappedPass, iterations: 10 },
      passphrase: "SharedSecret#2026",
      aad,
    })
  );
  await assert.rejects(
    unwrapDekFromShareLinkKey({
      envelope: wrappedLink,
      linkSecret: "short",
      aad,
    })
  );
});

test("canonical email deduplication merges active UID grants with pending email-only overrides", () => {
  const grants: AccessGrant[] = [
    makeGrant({
      id: "g_ws_accepted",
      granteeUid: "uid_alice",
      granteeEmailNormalized: "alice@example.com",
      resourceType: "workspace",
      resourceId: "ws_1",
      role: "editor",
      status: "active",
    }),
    makeGrant({
      id: "g_folder_override_pending",
      granteeUid: null,
      granteeEmailNormalized: "ALICE@EXAMPLE.COM",
      resourceType: "folder",
      resourceId: "f_finance",
      resourceLabel: "مالی",
      role: "viewer",
      status: "pending",
    }),
  ];

  const entries = resolveResourceAccessList({
    ownerId: "owner_1",
    containerType: "workspace",
    containerId: "ws_1",
    resourceType: "folder",
    resourceId: "f_finance",
    folders: FOLDERS,
    grants,
  });
  // Must merge into ONE single row with overridden viewer role, not split into two rows
  assert.equal(entries.length, 1);
  assert.equal(entries[0].effectiveRole, "viewer");
  assert.equal(entries[0].provenance, "overridden");
  assert.equal(entries[0].granteeUid, "uid_alice");

  const directory = buildCollaboratorDirectory(grants);
  assert.equal(directory.length, 1);
  assert.equal(directory[0].totalGrants, 2);
});

test("compileMemberGate records readOnlyFolderIds/readOnlyDocumentIds, preserves partial folder grants, and picks latest DEK version", () => {
  const grants: AccessGrant[] = [
    makeGrant({
      id: "g_ws_editor",
      resourceType: "workspace",
      resourceId: "ws_1",
      role: "editor",
      updatedAt: "2026-12-01T00:00:00.000Z",
      wrappedSharedDek: {
        v: 1,
        mode: "passphrase",
        iv: "AAAAAAAAAAAAAAAA",
        wrappedKey: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
        salt: "AAAAAAAAAAAAAAAAAAAAAA==",
        iterations: 310000,
        keyVersion: 1,
      },
    }),
    makeGrant({
      id: "g_fin_viewer",
      resourceType: "folder",
      resourceId: "f_finance",
      role: "viewer",
      updatedAt: "2026-12-02T00:00:00.000Z",
      wrappedSharedDek: {
        v: 1,
        mode: "passphrase",
        iv: "AAAAAAAAAAAAAAAA",
        wrappedKey: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
        salt: "AAAAAAAAAAAAAAAAAAAAAA==",
        iterations: 310000,
        keyVersion: 2,
      },
    }),
    makeGrant({
      id: "g_doc_viewer",
      resourceType: "document",
      resourceId: "d_public",
      role: "viewer",
      updatedAt: "2026-12-02T00:00:00.000Z",
    }),
  ];

  const gate = compileMemberGate({
    memberUid: "uid_alice",
    memberEmail: "alice@example.com",
    ownerId: "owner_1",
    containerType: "workspace",
    containerId: "ws_1",
    folders: FOLDERS,
    documents: DOCS,
    grants,
  });

  assert.equal(gate.readOnlyFolderIds.includes("f_finance"), true);
  assert.equal(gate.editableFolderIds.includes("f_finance"), false);
  assert.equal(gate.readOnlyDocumentIds.includes("d_finance"), true);
  assert.equal(gate.readOnlyDocumentIds.includes("d_public"), true);
  assert.equal(gate.editableDocumentIds.includes("d_public"), false);
  assert.equal(gate.wrappedSharedDek?.keyVersion, 2);

  // Direct folder grant preserved even when folders snapshot is empty
  const partialGate = compileMemberGate({
    memberUid: "uid_alice",
    memberEmail: "alice@example.com",
    ownerId: "owner_1",
    containerType: "workspace",
    containerId: "ws_1",
    folders: [],
    documents: [],
    grants: [
      makeGrant({
        id: "g_folder_only",
        resourceType: "folder",
        resourceId: "f_legal",
        scopeFolderIds: ["f_legal", "f_public"],
        role: "editor",
      }),
    ],
  });
  assert.deepEqual(partialGate.allowedFolderIds, ["f_legal", "f_public"]);
  assert.deepEqual(partialGate.editableFolderIds, ["f_legal", "f_public"]);
  assert.equal(partialGate.status, "active");
});

