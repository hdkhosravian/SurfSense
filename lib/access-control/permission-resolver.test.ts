import assert from "node:assert/strict";
import test from "node:test";
import {
  buildCollaboratorDirectory,
  getCapabilitiesForRole,
  isValidEmail,
  resolveEffectiveAccess,
  resolveResourceAccessList,
} from "./permission-resolver";
import { buildShareUrl, parseShareInput } from "./share-crypto";
import {
  canCollaboratorDeleteDocument,
  canCollaboratorEditDocument,
  canCollaboratorWriteIntoFolder,
  filterSharedSessionDocumentsByFolder,
  getWritableFoldersForSession,
} from "./shared-document-helpers";
import type { FolderItem, SourceDocument } from "../types";
import type { AccessGrant, ActiveSharedSession, GrantRole, ResourceType } from "./types";

const FOLDERS: FolderItem[] = [
  { id: "f_legal", name: "حقوقی", parentId: null, description: "" },
  { id: "f_nda", name: "محرمانه", parentId: "f_legal", description: "" },
  { id: "f_nda_old", name: "بایگانی", parentId: "f_nda", description: "" },
  { id: "f_finance", name: "مالی", parentId: null, description: "" },
];

function doc(id: string, folderId: string | null): SourceDocument {
  return { id, folderId, title: id, format: "note", status: "ready", sizeBytes: 1, updatedAt: "", summary: "", chunks: [] };
}

function rule(resourceType: ResourceType, resourceId: string, role: GrantRole, extra: Partial<AccessGrant> = {}): AccessGrant {
  return {
    id: `${resourceId}:${role}`,
    ownerId: "owner",
    ownerName: "مالک",
    granteeUid: "sara",
    granteeEmailNormalized: "sara@example.com",
    granteeDisplayName: "سارا",
    containerId: "ws",
    containerName: "فضا",
    resourceType,
    resourceId,
    resourceLabel: resourceId,
    role,
    status: "active",
    createdAt: "2026-12-01",
    updatedAt: "2026-12-01",
    ...extra,
  };
}

function access(grants: AccessGrant[], resourceType: ResourceType, resourceId: string, folderId: string | null = null) {
  const res = resolveEffectiveAccess({
    user: { uid: "sara", email: "sara@example.com" },
    ownerId: "owner",
    containerId: "ws",
    resourceType,
    resourceId,
    folderId,
    folders: FOLDERS,
    grants,
  });
  return [res.effectiveRole, res.provenance];
}

function session(grants: AccessGrant[], overrides: Partial<ActiveSharedSession> = {}): ActiveSharedSession {
  return {
    grantId: "g",
    ownerId: "owner",
    ownerName: "مالک",
    containerId: "ws",
    containerName: "فضا",
    resourceType: "workspace",
    resourceId: "ws",
    resourceLabel: "فضا",
    effectiveRole: "editor",
    capabilities: getCapabilitiesForRole("editor"),
    folders: FOLDERS,
    documents: [],
    containerGrants: grants,
    viewerIdentity: { uid: "sara", email: "sara@example.com" },
    ...overrides,
  };
}

test("the nearest rule decides, and it does not reach upwards or sideways", () => {
  const grants = [rule("workspace", "ws", "editor"), rule("folder", "f_legal", "viewer"), rule("document", "d", "admin")];
  assert.deepEqual(access(grants, "folder", "f_finance"), ["editor", "inherited"]);
  assert.deepEqual(access(grants, "folder", "f_legal"), ["viewer", "overridden"]);
  assert.deepEqual(access(grants, "document", "other", "f_nda"), ["viewer", "inherited"]);
  assert.deepEqual(access(grants, "document", "d", "f_nda"), ["admin", "overridden"]);

  const folderOnly = [rule("folder", "f_nda", "editor")];
  assert.deepEqual(access(folderOnly, "folder", "f_nda_old"), ["editor", "inherited"]);
  assert.deepEqual(access(folderOnly, "folder", "f_legal"), ["none", "none"]);
  assert.deepEqual(access(folderOnly, "workspace", "ws"), ["none", "none"]);
});

test("a deny above an allow keeps the item closed, as on the server", () => {
  const grants = [rule("workspace", "ws", "admin"), rule("folder", "f_nda", "deny"), rule("folder", "f_nda_old", "editor")];
  assert.deepEqual(access(grants, "folder", "f_nda_old"), ["none", "denied"]);
  assert.deepEqual(access([...grants, rule("document", "d", "editor")], "document", "d", "f_nda_old"), ["none", "denied"]);
  assert.deepEqual(access(grants, "folder", "f_legal"), ["admin", "inherited"]);
});

test("an expired, waiting or declined rule gives nothing", () => {
  for (const extra of [{ expiresAt: "2020-01-01T00:00:00Z" }, { status: "pending" }, { status: "declined" }] as const) {
    assert.deepEqual(access([rule("workspace", "ws", "editor", extra)], "workspace", "ws"), ["none", "none"]);
  }
});

test("the list for one item says when only the level above can open it", () => {
  const list = (grants: AccessGrant[]) =>
    resolveResourceAccessList({ ownerId: "owner", containerId: "ws", resourceType: "folder", resourceId: "f_nda_old", folders: FOLDERS, grants });

  const [closed] = list([rule("workspace", "ws", "viewer"), rule("folder", "f_nda", "deny"), rule("folder", "f_nda_old", "editor")]);
  assert.equal(closed.provenance, "denied");
  assert.equal(closed.deniedFromAbove, true);
  assert.equal(closed.inheritedFromLabel, "f_nda");
  assert.equal(closed.directGrant?.role, "editor");

  const [closedHere] = list([rule("workspace", "ws", "viewer"), rule("folder", "f_nda_old", "deny")]);
  assert.equal(closedHere.deniedFromAbove, false);
  assert.equal(list([rule("folder", "f_finance", "viewer")]).length, 0);
});

test("the directory has one entry per person", () => {
  const [sara, ...others] = buildCollaboratorDirectory([
    rule("workspace", "ws", "viewer"),
    rule("folder", "f_nda", "deny"),
    rule("folder", "f_legal", "editor", { granteeUid: null, granteeEmailNormalized: "Sara@Example.com" }),
  ]);
  assert.equal(others.length, 0);
  assert.equal(sara.highestRole, "editor");
  assert.equal(sara.overrideCount, 2);
});

test("write buttons follow the rule of the folder or document", () => {
  const shared = session([rule("workspace", "ws", "editor"), rule("folder", "f_legal", "viewer")]);
  assert.deepEqual(getWritableFoldersForSession(shared).map((f) => f.id), ["f_finance"]);
  assert.equal(canCollaboratorEditDocument({ session: shared, document: doc("a", "f_nda") }), false);
  assert.equal(canCollaboratorDeleteDocument({ session: shared, document: doc("b", null) }), true);
});

test("a new file in a shared folder goes into that folder, and a shared document takes none", () => {
  const folderShare = session([rule("folder", "f_nda", "editor")], { resourceType: "folder", resourceId: "f_nda" });
  assert.deepEqual(canCollaboratorWriteIntoFolder({ session: folderShare, folderId: null }), {
    allowed: true,
    resolvedFolderId: "f_nda",
  });
  const documentShare = session([rule("document", "d", "editor")], { resourceType: "document", resourceId: "d", folders: [] });
  assert.equal(canCollaboratorWriteIntoFolder({ session: documentShare, folderId: null }).allowed, false);
});

test("choosing a folder also shows the documents of the folders under it", () => {
  const documents = [doc("a", "f_legal"), doc("b", "f_nda_old"), doc("c", "f_finance"), doc("d", null)];
  assert.deepEqual(filterSharedSessionDocumentsByFolder(documents, FOLDERS, "f_legal").map((d) => d.id), ["a", "b"]);
});

test("a share link keeps its token in the fragment and is read back in every form", () => {
  const token = "Zk3_9-abcdefghijklmnop";
  const url = buildShareUrl("https://lenz.example/", token);
  assert.equal(new URL(url).search, "");
  for (const input of [url, `#share=${token}`, ` ${token} `]) assert.deepEqual(parseShareInput(input), { token });
  for (const input of ["", "short", "https://lenz.example/#share=bad!token!!!!!!!"]) assert.equal(parseShareInput(input), null);
});

test("email addresses are checked before they are sent", () => {
  assert.equal(isValidEmail(" Sara@Example.com "), true);
  assert.equal(isValidEmail("sara@localhost"), false);
});
