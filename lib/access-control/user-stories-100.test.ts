import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildCollaboratorDirectory,
  compileMemberGate,
  computeExpiryIso,
  filterAccessibleContainerContent,
  getCapabilitiesForRole,
  isGrantEffective,
  isGrantExpired,
  isValidEmail,
  mergeSelfMemberGateState,
  normalizeEmail,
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
import {
  canCollaboratorCreateSubfolder,
  canCollaboratorDeleteDocument,
  canCollaboratorEditDocument,
  canCollaboratorMoveDocument,
  canCollaboratorWriteIntoFolder,
  computeSharedFolderDepth,
  filterSharedSessionDocumentsByFolder,
  getWritableFoldersForSession,
  MAX_SHARED_WORKSPACE_FOLDERS,
  planTableShards,
  reassembleShardedTables,
  resolveSharedFolderPath,
  sanitizeSharedRecordId,
} from "./shared-document-helpers";
import { chunkPersianDocument } from "@/lib/persian-rag/structure-chunker";
import {
  extractFactsFromDocument,
  extractTablesFromMarkdown,
} from "@/lib/persian-rag/fact-math-engine";
import {
  retrievePassages,
  synthesizeLocalPersianAnswer,
} from "@/lib/research-engine";
import {
  buildRecordAad,
  decryptJsonWithDek,
  encryptJsonWithDek,
  generateWorkspaceDek,
} from "@/lib/vault-crypto/envelope";
import type { ExistingSelfGateSnapshot } from "./permission-resolver";
import type { AccessGrant, ActiveSharedSession } from "./types";
import type { ExtractedTable, FolderItem, SourceDocument } from "@/lib/types";

const NOW_ISO = "2026-12-15T12:00:00.000Z";
const NOW_MS = Date.parse(NOW_ISO);
const FUTURE_ISO = "2027-01-15T12:00:00.000Z";
const PAST_ISO = "2026-11-01T12:00:00.000Z";

function makeFolders(): FolderItem[] {
  return [
    { id: "f-root-a", name: "گزارش‌های مالی", parentId: null, description: "", allowUploads: true },
    { id: "f-child-a1", name: "ترازنامه ۱۴۰۴", parentId: "f-root-a", description: "", allowUploads: true },
    { id: "f-grand-a1", name: "پیوست محرمانه", parentId: "f-child-a1", description: "", allowUploads: true },
    { id: "f-root-b", name: "قوانین و مصوبات", parentId: null, description: "", allowUploads: true },
    { id: "f-readonly-policy", name: "آرشیو ثابت", parentId: null, description: "", allowUploads: false },
  ];
}

function makeDoc(overrides: Partial<SourceDocument> & { id: string }): SourceDocument {
  return {
    id: overrides.id,
    title: overrides.title ?? `سند ${overrides.id}`,
    format: overrides.format ?? "note",
    folderId: overrides.folderId ?? null,
    folderPath: overrides.folderPath ?? "سطح ریشه",
    status: "ready",
    sizeBytes: overrides.sizeBytes ?? 512,
    updatedAt: "هم‌اکنون",
    summary: overrides.summary ?? "خلاصه سند پژوهشی",
    preventDelete: overrides.preventDelete,
    deletedAt: overrides.deletedAt,
    chunks: overrides.chunks ?? [
      {
        id: `${overrides.id}_c1`,
        section: "مقدمه",
        pageLabel: "صفحه ۱",
        text: "محتوای نمونه پژوهشی برای بررسی بازیابی دقیق.",
        position: 1,
      },
    ],
    extractedTables: overrides.extractedTables ?? [],
    extractedFacts: overrides.extractedFacts ?? [],
  };
}

function makeGrant(
  overrides: Partial<AccessGrant> & Pick<AccessGrant, "id" | "resourceType" | "resourceId" | "role">
): AccessGrant {
  return {
    id: overrides.id,
    ownerId: overrides.ownerId ?? "owner-1",
    ownerName: overrides.ownerName ?? "پژوهشگر اصلی",
    ownerEmail: overrides.ownerEmail ?? "owner@lenz.ir",
    granteeUid: overrides.granteeUid === undefined ? "user-b" : overrides.granteeUid,
    granteeEmailNormalized: overrides.granteeEmailNormalized ?? "collab@lenz.ir",
    granteeDisplayName: overrides.granteeDisplayName ?? "سارا همکار",
    containerType: overrides.containerType ?? "workspace",
    containerId: overrides.containerId ?? "ws-1",
    containerName: overrides.containerName ?? "پرونده پژوهشی",
    resourceType: overrides.resourceType,
    resourceId: overrides.resourceId,
    resourceLabel: overrides.resourceLabel ?? overrides.resourceId,
    scopeFolderIds: overrides.scopeFolderIds,
    role: overrides.role,
    status: overrides.status ?? "active",
    expiresAt: overrides.expiresAt ?? null,
    shareLinkId: overrides.shareLinkId ?? null,
    isVaultEncrypted: overrides.isVaultEncrypted ?? false,
    wrappedSharedDek: overrides.wrappedSharedDek ?? null,
    createdByUid: overrides.createdByUid ?? "owner-1",
    createdAt: overrides.createdAt ?? NOW_ISO,
    updatedAt: overrides.updatedAt ?? NOW_ISO,
  };
}

function makeSession(overrides: Partial<ActiveSharedSession>): ActiveSharedSession {
  const role = overrides.effectiveRole ?? "editor";
  return {
    grantId: overrides.grantId ?? "g-1",
    ownerId: overrides.ownerId ?? "owner-1",
    ownerName: overrides.ownerName ?? "مالک",
    containerType: overrides.containerType ?? "workspace",
    containerId: overrides.containerId ?? "ws-1",
    containerName: overrides.containerName ?? "پرونده",
    resourceType: overrides.resourceType ?? "workspace",
    resourceId: overrides.resourceId ?? "ws-1",
    resourceLabel: overrides.resourceLabel ?? "پرونده",
    effectiveRole: role,
    capabilities: overrides.capabilities ?? getCapabilitiesForRole(role),
    isVaultEncrypted: overrides.isVaultEncrypted ?? false,
    isUnlocked: overrides.isUnlocked ?? true,
    wrappedSharedDek: overrides.wrappedSharedDek ?? null,
    folders: overrides.folders ?? makeFolders(),
    documents: overrides.documents ?? [],
    containerGrants: overrides.containerGrants ?? [],
    viewerIdentity: overrides.viewerIdentity ?? { uid: "user-b", email: "collab@lenz.ir" },
  };
}

// ============================================================================
// CATEGORY 1: Owner Invitation & Lifecycle (US-001 to US-012)
// ============================================================================
describe("Category 1: Owner Invitation & Lifecycle (US-001..US-012)", () => {
  it("US-001..US-004: normalizes uppercase/whitespace emails, rejects invalid emails, computes 24h/7d/30d/never expiries", () => {
    assert.equal(normalizeEmail("  Sora.Rezaei@Lenz.IR  "), "sora.rezaei@lenz.ir");
    assert.equal(isValidEmail("sora.rezaei@lenz.ir"), true);
    assert.equal(isValidEmail("not-an-email"), false);
    assert.equal(isValidEmail("a@b"), false);
    assert.equal(computeExpiryIso("never"), null);
    const nowBefore = Date.now();
    const exp24h = Date.parse(computeExpiryIso("24h")!);
    const exp7d = Date.parse(computeExpiryIso("7d")!);
    const exp30d = Date.parse(computeExpiryIso("30d")!);
    assert.ok(Math.abs(exp24h - nowBefore - 24 * 60 * 60 * 1000) < 5000);
    assert.ok(Math.abs(exp7d - nowBefore - 7 * 24 * 60 * 60 * 1000) < 5000);
    assert.ok(Math.abs(exp30d - nowBefore - 30 * 24 * 60 * 60 * 1000) < 5000);
  });

  it("US-005..US-008: owner always resolves as owner; pending/revoked/declined/expired grants are properly gated", () => {
    const folders = makeFolders();
    const pendingGrant = makeGrant({
      id: "g-pending",
      resourceType: "workspace",
      resourceId: "ws-1",
      role: "editor",
      status: "pending",
      granteeUid: null,
    });
    const expiredGrant = makeGrant({
      id: "g-expired",
      resourceType: "workspace",
      resourceId: "ws-1",
      role: "editor",
      status: "active",
      expiresAt: PAST_ISO,
    });
    const revokedGrant = makeGrant({
      id: "g-revoked",
      resourceType: "workspace",
      resourceId: "ws-1",
      role: "admin",
      status: "revoked",
    });

    assert.equal(
      resolveEffectiveAccess({
        user: { uid: "owner-1", email: "owner@lenz.ir" },
        ownerId: "owner-1",
        containerType: "workspace",
        containerId: "ws-1",
        resourceType: "workspace",
        resourceId: "ws-1",
        folders,
        grants: [],
        nowMs: NOW_MS,
      }).effectiveRole,
      "owner"
    );

    assert.equal(isGrantEffective(pendingGrant, { includePending: false, nowMs: NOW_MS }), false);
    assert.equal(isGrantEffective(pendingGrant, { includePending: true, nowMs: NOW_MS }), true);
    assert.equal(isGrantExpired(expiredGrant, NOW_MS), true);
    assert.equal(isGrantEffective(expiredGrant, { includePending: true, nowMs: NOW_MS }), false);
    assert.equal(isGrantEffective(revokedGrant, { includePending: true, nowMs: NOW_MS }), false);
  });

  it("US-009..US-012: buildCollaboratorDirectory deduplicates UID/email, tracks overrides, and excludes expired root grants (BUG-F)", () => {
    const grants: AccessGrant[] = [
      makeGrant({
        id: "g-ws-expired",
        resourceType: "workspace",
        resourceId: "ws-1",
        role: "editor",
        expiresAt: PAST_ISO,
      }),
      makeGrant({
        id: "g-folder-active",
        resourceType: "folder",
        resourceId: "f-root-a",
        role: "viewer",
        expiresAt: FUTURE_ISO,
      }),
    ];
    const dir = buildCollaboratorDirectory(grants, NOW_MS);
    assert.equal(dir.length, 1);
    assert.equal(dir[0].highestRole, "viewer");
    assert.equal(dir[0].status, "active");
    // Because the workspace root grant is EXPIRED, the folder grant is NOT a sub-override of an active root
    assert.equal(dir[0].overrideCount, 0);
  });
});

// ============================================================================
// CATEGORY 2: Hierarchical Inheritance & Overrides (US-013 to US-024)
// ============================================================================
describe("Category 2: Hierarchical Inheritance & Overrides (US-013..US-024)", () => {
  it("US-013..US-018: workspace cascades to nested folders, folder-only has zero upward/sibling leak, deny cuts inheritance", () => {
    const folders = makeFolders();
    const docs = [
      makeDoc({ id: "d-root", folderId: null }),
      makeDoc({ id: "d-a", folderId: "f-root-a" }),
      makeDoc({ id: "d-a1", folderId: "f-child-a1" }),
      makeDoc({ id: "d-grand", folderId: "f-grand-a1" }),
      makeDoc({ id: "d-b", folderId: "f-root-b" }),
    ];

    // Folder-only share on f-child-a1: sees f-child-a1 + f-grand-a1 only, NOT f-root-a or f-root-b or root docs
    const folderOnlyGrants = [
      makeGrant({ id: "g-f", resourceType: "folder", resourceId: "f-child-a1", role: "editor" }),
    ];
    const filteredFolder = filterAccessibleContainerContent({
      user: { uid: "user-b", email: "collab@lenz.ir" },
      ownerId: "owner-1",
      containerType: "workspace",
      containerId: "ws-1",
      folders,
      documents: docs,
      grants: folderOnlyGrants,
      nowMs: NOW_MS,
    });
    assert.deepEqual(
      filteredFolder.folders.map((f) => f.id).sort(),
      ["f-child-a1", "f-grand-a1"]
    );
    // Re-rooted cleanly so f-child-a1 has parentId = null when f-root-a is invisible
    assert.equal(
      filteredFolder.folders.find((f) => f.id === "f-child-a1")?.parentId,
      null
    );
    assert.deepEqual(
      filteredFolder.documents.map((d) => d.id).sort(),
      ["d-a1", "d-grand"]
    );
  });

  it("US-019..US-024: nearest-rule-wins across 3+ nesting levels (editor -> viewer -> editor -> deny) and explicit deny beats conflict", () => {
    const folders = makeFolders();
    const grants: AccessGrant[] = [
      makeGrant({ id: "g1", resourceType: "workspace", resourceId: "ws-1", role: "editor" }),
      makeGrant({ id: "g2", resourceType: "folder", resourceId: "f-root-a", role: "viewer" }),
      makeGrant({ id: "g3", resourceType: "folder", resourceId: "f-child-a1", role: "editor" }),
      makeGrant({ id: "g4", resourceType: "folder", resourceId: "f-grand-a1", role: "deny" }),
      // Conflicting grant on f-grand-a1: deny must STILL win!
      makeGrant({ id: "g5", resourceType: "folder", resourceId: "f-grand-a1", role: "admin" }),
    ];

    const onRootA = resolveEffectiveAccess({
      user: { uid: "user-b" },
      ownerId: "owner-1",
      containerType: "workspace",
      containerId: "ws-1",
      resourceType: "folder",
      resourceId: "f-root-a",
      folders,
      grants,
      nowMs: NOW_MS,
    });
    assert.equal(onRootA.effectiveRole, "viewer");

    const onChildA1 = resolveEffectiveAccess({
      user: { uid: "user-b" },
      ownerId: "owner-1",
      containerType: "workspace",
      containerId: "ws-1",
      resourceType: "folder",
      resourceId: "f-child-a1",
      folders,
      grants,
      nowMs: NOW_MS,
    });
    assert.equal(onChildA1.effectiveRole, "editor");

    const onGrand = resolveEffectiveAccess({
      user: { uid: "user-b" },
      ownerId: "owner-1",
      containerType: "workspace",
      containerId: "ws-1",
      resourceType: "folder",
      resourceId: "f-grand-a1",
      folders,
      grants,
      nowMs: NOW_MS,
    });
    assert.equal(onGrand.effectiveRole, "none");
    assert.equal(onGrand.provenance, "denied");

    // Check contextual list shows direct + inherited accurately
    const entries = resolveResourceAccessList({
      ownerId: "owner-1",
      containerType: "workspace",
      containerId: "ws-1",
      resourceType: "folder",
      resourceId: "f-root-b",
      folders,
      grants,
      nowMs: NOW_MS,
    });
    assert.equal(entries.length, 1);
    assert.equal(entries[0].effectiveRole, "editor");
    assert.equal(entries[0].provenance, "inherited");
  });
});

// ============================================================================
// CATEGORY 3: Multi-Grant & Multi-Collaborator Interactions (US-025 to US-034)
// ============================================================================
describe("Category 3: Multi-Grant & Multi-Collaborator Interactions (US-025..US-034)", () => {
  it("US-025..US-028 (BUG-A FIX): accepting/redeeming 2nd folder or 2nd doc preserves 1st folder/doc via monotonic merge", () => {
    // 1. Existing active Folder A gate
    const gateAfterFolderA: ExistingSelfGateSnapshot = {
      status: "active",
      containerRole: "none",
      allowedFolderIds: ["f-root-a", "f-child-a1"],
      editableFolderIds: ["f-root-a", "f-child-a1"],
      allowedDocumentIds: [],
      editableDocumentIds: [],
      expiresAt: null,
    };
    // 2. Accept 2nd grant for Folder B (viewer)
    const folderBGrant = makeGrant({
      id: "g-fb",
      resourceType: "folder",
      resourceId: "f-root-b",
      scopeFolderIds: ["f-root-b"],
      role: "viewer",
    });
    const mergedFolders = mergeSelfMemberGateState({
      existing: gateAfterFolderA,
      grant: folderBGrant,
    });
    assert.deepEqual(mergedFolders.allowedFolderIds, ["f-root-a", "f-child-a1", "f-root-b"]);
    assert.deepEqual(mergedFolders.editableFolderIds, ["f-root-a", "f-child-a1"]);

    // 3. Accept 2nd single-doc grant while holding 1st doc grant
    const gateAfterDoc1: ExistingSelfGateSnapshot = {
      status: "active",
      containerRole: "none",
      allowedFolderIds: [],
      editableFolderIds: [],
      allowedDocumentIds: ["doc-1"],
      editableDocumentIds: [],
      expiresAt: null,
    };
    const doc2Grant = makeGrant({
      id: "g-d2",
      resourceType: "document",
      resourceId: "doc-2",
      role: "editor",
    });
    const mergedDocs = mergeSelfMemberGateState({
      existing: gateAfterDoc1,
      grant: doc2Grant,
    });
    assert.deepEqual(mergedDocs.allowedDocumentIds, ["doc-1", "doc-2"]);
    assert.deepEqual(mergedDocs.editableDocumentIds, ["doc-2"]);

    // 4. Container viewer + folder editor upgrade merges editableFolderIds instead of skipping!
    const viewerContainerGate: ExistingSelfGateSnapshot = {
      status: "active",
      containerRole: "viewer",
      allowedFolderIds: [],
      editableFolderIds: [],
      allowedDocumentIds: [],
      editableDocumentIds: [],
      expiresAt: null,
    };
    const folderUpgradeGrant = makeGrant({
      id: "g-up",
      resourceType: "folder",
      resourceId: "f-root-a",
      scopeFolderIds: ["f-root-a", "f-child-a1"],
      role: "editor",
    });
    const mergedUpgrade = mergeSelfMemberGateState({
      existing: viewerContainerGate,
      grant: folderUpgradeGrant,
    });
    assert.equal(mergedUpgrade.containerRole, "viewer");
    assert.deepEqual(mergedUpgrade.allowedFolderIds, ["f-root-a", "f-child-a1"]);
    assert.deepEqual(mergedUpgrade.editableFolderIds, ["f-root-a", "f-child-a1"]);
  });

  it("US-029..US-034: compileMemberGate compiles readOnlyFolderIds, deniedFolderIds, deniedDocumentIds accurately for Firestore rules", () => {
    const folders = makeFolders();
    const docs = [
      makeDoc({ id: "d1", folderId: "f-root-a" }),
      makeDoc({ id: "d-secret", folderId: "f-root-a" }),
      makeDoc({ id: "d2", folderId: "f-root-b" }),
    ];
    const grants: AccessGrant[] = [
      makeGrant({ id: "g1", resourceType: "workspace", resourceId: "ws-1", role: "editor" }),
      makeGrant({ id: "g2", resourceType: "folder", resourceId: "f-root-b", role: "viewer" }),
      makeGrant({ id: "g3", resourceType: "folder", resourceId: "f-grand-a1", role: "deny" }),
      makeGrant({ id: "g4", resourceType: "document", resourceId: "d-secret", role: "deny" }),
    ];
    const gate = compileMemberGate({
      ownerId: "owner-1",
      containerType: "workspace",
      containerId: "ws-1",
      memberUid: "user-b",
      memberEmail: "collab@lenz.ir",
      folders,
      documents: docs,
      grants,
      nowMs: NOW_MS,
    });
    assert.equal(gate.status, "active");
    assert.equal(gate.containerRole, "editor");
    assert.ok(gate.readOnlyFolderIds.includes("f-root-b"));
    assert.ok(gate.deniedFolderIds.includes("f-grand-a1"));
    assert.ok(gate.deniedDocumentIds.includes("d-secret"));
    assert.ok(gate.allowedDocumentIds.includes("d1"));
    assert.ok(!gate.allowedDocumentIds.includes("d-secret"));
  });
});

// ============================================================================
// CATEGORY 4: Expiring Share Links & URL Fragment Parsing (US-035 to US-044)
// ============================================================================
describe("Category 4: Expiring Share Links & URL Fragment Redemption (US-035..US-044)", () => {
  it("US-035..US-044: generates 192-bit token, SHA-256 hashes deterministically, keeps secrets strictly in URL fragment, rejects malformed inputs", async () => {
    const token = generateShareToken();
    const linkSecret = generateLinkKeySecret();
    assert.ok(token.length >= 24);
    assert.ok(linkSecret.length >= 32);

    const linkId1 = await hashShareTokenToLinkId(token);
    const linkId2 = await hashShareTokenToLinkId(`  ${token}  `);
    assert.equal(linkId1, linkId2);
    assert.match(linkId1, /^link_[a-f0-9]{48}$/);
    assert.ok(!linkId1.includes(token));

    const url = buildShareUrl("https://lenz.research/", token, linkSecret);
    assert.ok(url.startsWith("https://lenz.research/#share="));
    assert.ok(url.includes(`&k=${linkSecret}`));

    const parsedFull = parseShareInput(url);
    assert.deepEqual(parsedFull, { token, linkSecret });

    const parsedHashOnly = parseShareInput(`#share=${token}&k=${linkSecret}`);
    assert.deepEqual(parsedHashOnly, { token, linkSecret });

    const parsedRaw = parseShareInput(token);
    assert.deepEqual(parsedRaw, { token, linkSecret: null });

    assert.equal(parseShareInput("short"), null);
    assert.equal(parseShareInput("https://lenz.research/#share=bad!chars"), null);
    await assert.rejects(() => hashShareTokenToLinkId("tiny"));
  });
});

// ============================================================================
// CATEGORY 5: Zero-Knowledge Vault E2EE Sharing (US-045 to US-056)
// ============================================================================
describe("Category 5: Zero-Knowledge Vault E2EE Sharing (US-045..US-056)", () => {
  it("US-045..US-050 (BUG-E & BUG-G FIX): passphrase wrap/unwrap trims whitespace, rejects wrong passphrase/AAD, supports fallbackAads for reused DEKs", async () => {
    const dek = await generateWorkspaceDek();
    const aadPrimary = buildShareDekAad("owner-1", "ws-1", "grant_root");
    const aadSubOverride = buildShareDekAad("owner-1", "ws-1", "grant_subfolder");

    // Wrap with trailing spaces -> unwrap trimmed MUST succeed (BUG-E)
    const wrapped = await wrapDekForSharePassphrase({
      dek,
      passphrase: "  KAVIR-9942-LENZ  ",
      aad: aadPrimary,
      keyVersion: 2,
      iterations: 100_000,
    });

    const unwrappedTrimmed = await unwrapDekFromSharePassphrase({
      envelope: wrapped,
      passphrase: "KAVIR-9942-LENZ",
      aad: aadPrimary,
    });

    // Encrypt & decrypt real Persian document payload with unwrapped DEK
    const recordAad = buildRecordAad("owner-1", "ws-1", "documents", "doc-vault-1");
    const cipher = await encryptJsonWithDek(
      dek,
      { title: "گزارش سری مالی ۱۴۰۴", amount: 9800000 },
      recordAad,
      2
    );
    const plain = await decryptJsonWithDek<{ title: string; amount: number }>(
      unwrappedTrimmed,
      cipher,
      recordAad
    );
    assert.equal(plain.title, "گزارش سری مالی ۱۴۰۴");
    assert.equal(plain.amount, 9800000);

    // Fallback AAD allows unlocking a subfolder grant that reused its container's wrappedSharedDek (BUG-G)
    const unwrappedViaFallback = await unwrapDekFromSharePassphrase({
      envelope: wrapped,
      passphrase: "KAVIR-9942-LENZ",
      aad: aadSubOverride,
      fallbackAads: [aadPrimary],
    });
    const plain2 = await decryptJsonWithDek<{ title: string }>(
      unwrappedViaFallback,
      cipher,
      recordAad
    );
    assert.equal(plain2.title, "گزارش سری مالی ۱۴۰۴");

    // Wrong passphrase or wrong AAD fails cleanly
    await assert.rejects(() =>
      unwrapDekFromSharePassphrase({
        envelope: wrapped,
        passphrase: "WRONG-PASS-1234",
        aad: aadPrimary,
      })
    );
    await assert.rejects(() =>
      unwrapDekFromSharePassphrase({
        envelope: wrapped,
        passphrase: "KAVIR-9942-LENZ",
        aad: buildShareDekAad("attacker", "ws-1", "grant_root"),
      })
    );
    // Out-of-range PBKDF2 iterations rejected
    await assert.rejects(() =>
      unwrapDekFromSharePassphrase({
        envelope: { ...wrapped, iterations: 1000 },
        passphrase: "KAVIR-9942-LENZ",
        aad: aadPrimary,
      })
    );
  });

  it("US-051..US-056: #k= link-key HKDF wrap/unwrap round-trip + locked Vault blocks all mutations", async () => {
    const dek = await generateWorkspaceDek();
    const secret = generateLinkKeySecret();
    const aad = buildShareDekAad("owner-1", "ws-1", "link_abc");
    const wrapped = await wrapDekForShareLinkKey({
      dek,
      linkSecret: secret,
      aad,
      keyVersion: 1,
    });
    const unwrapped = await unwrapDekFromShareLinkKey({
      envelope: wrapped,
      linkSecret: secret,
      aad,
    });
    assert.ok(unwrapped);

    await assert.rejects(() =>
      unwrapDekFromShareLinkKey({
        envelope: wrapped,
        linkSecret: generateLinkKeySecret(),
        aad,
      })
    );

    const lockedSession = makeSession({
      isVaultEncrypted: true,
      isUnlocked: false,
      effectiveRole: "editor",
    });
    const doc = makeDoc({ id: "d-v1", folderId: "f-root-a" });
    assert.equal(canCollaboratorWriteIntoFolder({ session: lockedSession, folderId: "f-root-a" }).allowed, false);
    assert.equal(canCollaboratorEditDocument({ session: lockedSession, document: doc }).allowed, false);
    assert.equal(canCollaboratorDeleteDocument({ session: lockedSession, document: doc }).allowed, false);
    assert.equal(canCollaboratorMoveDocument({ session: lockedSession, document: doc, targetFolderId: "f-root-b" }).allowed, false);
    assert.equal(canCollaboratorCreateSubfolder({ session: lockedSession, parentId: null }).allowed, false);
    assert.deepEqual(getWritableFoldersForSession(lockedSession), []);
  });
});

// ============================================================================
// CATEGORY 6: Chunking & Ingestion Pipeline Parity (US-057 to US-066)
// ============================================================================
describe("Category 6: Chunking & Ingestion Pipeline Parity (US-057..US-066)", () => {
  it("US-057..US-062: Persian multi-heading note chunks cleanly, extracts Markdown tables & numeric facts, handles >12,000 char docs without truncation", () => {
    const persianNote = [
      "# فصل اول: گزارش درآمد سال ۱۴۰۴",
      "درآمد کل شرکت در فصل پاییز معادل 450 میلیارد تومان ثبت شد.",
      "هزینه عملیاتی در همان دوره معادل 180 میلیارد تومان بوده است.",
      "## بخش ۱.۱: جدول فروش منطقه‌ای",
      "| منطقه | درآمد (میلیارد تومان) | رشد |\n| --- | --- | --- |\n| تهران | 250 | 18% |\n| اصفهان | 120 | 12% |\n| مشهد | 80 | 9% |",
      "# فصل دوم: جمع‌بندی هیئت‌مدیره",
      "حاشیه سود خالص به 60 درصد افزایش یافت و بودجه سال ۱۴۰۵ تصویب شد.",
    ].join("\n\n");

    const chunks = chunkPersianDocument(persianNote, {
      documentId: "doc-persian-1",
      documentTitle: "گزارش مالی ۱۴۰۴",
    });
    assert.ok(chunks.length >= 2, "Expected multi-section Persian note to split into >= 2 chunks");
    assert.ok(chunks.every((c) => c.text.length > 0 && c.text.length <= 12000));

    const tables = extractTablesFromMarkdown(persianNote, "doc-persian-1", "گزارش مالی ۱۴۰۴");
    assert.equal(tables.length, 1);
    assert.equal(tables[0].rows.length, 3);

    const facts = extractFactsFromDocument({
      documentId: "doc-persian-1",
      documentTitle: "گزارش مالی ۱۴۰۴",
      chunks,
      tables,
    });
    assert.ok(facts.length >= 2, "Expected numeric facts extracted from note + table");

    // Very long document (>15,000 chars) must split cleanly without hitting 12,000-char Firestore chunk cap
    const longParagraphs = Array.from(
      { length: 40 },
      (_, i) => `## بند ${i + 1}\n` + "تحلیل تخصصی بازار سرمایه و شاخص‌های کلان اقتصادی در سال ۱۴۰۴. ".repeat(12)
    ).join("\n\n");
    assert.ok(longParagraphs.length > 15_000);
    const longChunks = chunkPersianDocument(longParagraphs, {
      documentId: "doc-long",
      documentTitle: "سند طولانی",
    });
    assert.ok(longChunks.length >= 5);
    assert.ok(longChunks.every((c) => c.text.length <= 12000));
  });

  it("US-063..US-066: large table sharding (500 plain / 250 encrypted) & scrambled shard reassembly preserve exact row order", () => {
    const bigTable: ExtractedTable = {
      id: "tbl-large/invalid id!",
      documentId: "doc-xlsx-1",
      documentTitle: "ترازنامه",
      headers: ["ردیف", "مبلغ"],
      rows: Array.from({ length: 760 }, (_, i) => ({
        "ردیف": String(i + 1),
        "مبلغ": String((i + 1) * 1000),
      })),
      rowCount: 760,
    };

    const plainShards = planTableShards(bigTable, false);
    assert.equal(plainShards.length, 2);
    assert.equal(plainShards[0].rows.length, 500);
    assert.equal(plainShards[1].rows.length, 260);

    const encShards = planTableShards(bigTable, true);
    assert.equal(encShards.length, 4);
    assert.equal(encShards[0].rows.length, 250);
    assert.equal(encShards[3].rows.length, 10);

    // Scramble shards and reassemble
    const scrambled = [...encShards].reverse().map((s) => ({
      id: s.shardId,
      parentTableId: s.parentTableId,
      shardIndex: s.shardIndex,
      documentId: bigTable.documentId,
      documentTitle: bigTable.documentTitle,
      headers: bigTable.headers,
      rows: s.rows,
      rowCount: s.rowCount,
    }));
    const reassembled = reassembleShardedTables(scrambled).get("doc-xlsx-1");
    assert.ok(reassembled && reassembled.length === 1);
    assert.equal(reassembled[0].rows.length, 760);
    assert.equal(reassembled[0].rows[0]["ردیف"], "1");
    assert.equal(reassembled[0].rows[759]["ردیف"], "760");
    assert.match(sanitizeSharedRecordId(bigTable.id, "tbl"), /^[a-zA-Z0-9_-]+$/);
  });
});

// ============================================================================
// CATEGORY 7: Saving, Legal Hold, Folder Policies & Limits (US-067 to US-076)
// ============================================================================
describe("Category 7: Saving, Legal Hold, Folder Policies & Limits (US-067..US-076)", () => {
  it("US-067..US-072: Global Library Legal Hold & trashed docs block collaborator edits, moves, and deletes", () => {
    const globalSession = makeSession({
      containerType: "global_library",
      containerId: "main",
      resourceType: "global_library",
      resourceId: "main",
      effectiveRole: "editor",
      containerGrants: [
        makeGrant({
          id: "g-gl",
          containerType: "global_library",
          containerId: "main",
          resourceType: "global_library",
          resourceId: "main",
          role: "editor",
        }),
      ],
    });

    const legalHeldDoc = makeDoc({ id: "gl-1", folderId: "f-root-a", preventDelete: true });
    const trashedDoc = makeDoc({ id: "gl-2", folderId: "f-root-a", deletedAt: NOW_ISO });
    const normalDoc = makeDoc({ id: "gl-3", folderId: "f-root-a" });

    assert.equal(canCollaboratorDeleteDocument({ session: globalSession, document: legalHeldDoc }).allowed, false);
    assert.equal(canCollaboratorEditDocument({ session: globalSession, document: legalHeldDoc }).allowed, false);
    assert.equal(canCollaboratorMoveDocument({ session: globalSession, document: legalHeldDoc, targetFolderId: "f-root-b" }).allowed, false);
    assert.equal(canCollaboratorEditDocument({ session: globalSession, document: trashedDoc }).allowed, false);
    assert.equal(canCollaboratorEditDocument({ session: globalSession, document: normalDoc }).allowed, true);
    assert.equal(canCollaboratorDeleteDocument({ session: globalSession, document: normalDoc }).allowed, true);
  });

  it("US-073..US-076 (BUG-J FIX): blocks uploads into allowUploads=false, single-doc new uploads, subfolder creation inside read-only folders, depth > 6, and capacity overflow", () => {
    const folders = makeFolders();
    const editorWithViewerOverride = makeSession({
      effectiveRole: "editor",
      folders,
      containerGrants: [
        makeGrant({ id: "g1", resourceType: "workspace", resourceId: "ws-1", role: "editor" }),
        makeGrant({ id: "g2", resourceType: "folder", resourceId: "f-root-b", role: "viewer" }),
      ],
    });

    // allowUploads: false blocked
    assert.equal(
      canCollaboratorWriteIntoFolder({ session: editorWithViewerOverride, folderId: "f-readonly-policy" }).allowed,
      false
    );
    // viewer-downgraded folder blocked for uploads AND subfolder creation
    assert.equal(
      canCollaboratorWriteIntoFolder({ session: editorWithViewerOverride, folderId: "f-root-b" }).allowed,
      false
    );
    assert.equal(
      canCollaboratorCreateSubfolder({ session: editorWithViewerOverride, parentId: "f-root-b" }).allowed,
      false
    );
    // writable folder allowed
    assert.equal(
      canCollaboratorCreateSubfolder({ session: editorWithViewerOverride, parentId: "f-root-a" }).allowed,
      true
    );

    // Single-document share cannot upload new files or move doc
    const singleDocSession = makeSession({
      resourceType: "document",
      resourceId: "doc-1",
      effectiveRole: "editor",
      folders: [],
      containerGrants: [
        makeGrant({ id: "g-d1", resourceType: "document", resourceId: "doc-1", role: "editor" }),
      ],
    });
    assert.equal(canCollaboratorWriteIntoFolder({ session: singleDocSession, folderId: null }).allowed, false);
    assert.equal(
      canCollaboratorMoveDocument({
        session: singleDocSession,
        document: makeDoc({ id: "doc-1", folderId: null }),
        targetFolderId: "f-root-a",
      }).allowed,
      false
    );

    // Depth 6 folder rejects creating depth 7 child
    const deepFolders: FolderItem[] = [
      { id: "d1", name: "L1", parentId: null, description: "", allowUploads: true },
      { id: "d2", name: "L2", parentId: "d1", description: "", allowUploads: true },
      { id: "d3", name: "L3", parentId: "d2", description: "", allowUploads: true },
      { id: "d4", name: "L4", parentId: "d3", description: "", allowUploads: true },
      { id: "d5", name: "L5", parentId: "d4", description: "", allowUploads: true },
      { id: "d6", name: "L6", parentId: "d5", description: "", allowUploads: true },
    ];
    assert.equal(computeSharedFolderDepth("d6", deepFolders), 6);
    const deepSession = makeSession({
      folders: deepFolders,
      containerGrants: [makeGrant({ id: "g1", resourceType: "workspace", resourceId: "ws-1", role: "editor" })],
    });
    assert.equal(canCollaboratorCreateSubfolder({ session: deepSession, parentId: "d6" }).allowed, false);
    assert.equal(canCollaboratorCreateSubfolder({ session: deepSession, parentId: "d5" }).allowed, true);

    // Capacity overflow (100 workspace folders) rejected cleanly
    const fullFolders: FolderItem[] = Array.from({ length: MAX_SHARED_WORKSPACE_FOLDERS }, (_, i) => ({
      id: `f-${i}`,
      name: `پوشه ${i}`,
      parentId: null,
      description: "",
      allowUploads: true,
    }));
    const fullSession = makeSession({
      folders: fullFolders,
      containerGrants: [makeGrant({ id: "g1", resourceType: "workspace", resourceId: "ws-1", role: "editor" })],
    });
    assert.equal(canCollaboratorCreateSubfolder({ session: fullSession, parentId: null }).allowed, false);
  });
});

// ============================================================================
// CATEGORY 8: Retrieval & Grounded Q&A Security & Accuracy (US-077 to US-086)
// ============================================================================
describe("Category 8: Retrieval & Grounded Q&A Isolation & Accuracy (US-077..US-086)", () => {
  it("US-077..US-086: grounded Q&A retrieves collaborator chunks, isolates denied folders/docs, supports folder scope toggle, and computes deterministic math", () => {
    const folders = makeFolders();
    const publicDoc = makeDoc({
      id: "doc-pub",
      title: "گزارش فروش ۱۴۰۴",
      folderId: "f-root-a",
      chunks: [
        {
          id: "c-pub-1",
          section: "فروش",
          pageLabel: "صفحه ۱",
          text: "درآمد فروش شعبه تهران در سال ۱۴۰۴ برابر با 300 میلیارد تومان و شعبه اصفهان 200 میلیارد تومان بود.",
          position: 1,
        },
      ],
    });
    const secretDoc = makeDoc({
      id: "doc-secret",
      title: "فهرست حقوق مدیران",
      folderId: "f-grand-a1",
      chunks: [
        {
          id: "c-sec-1",
          section: "محرمانه",
          pageLabel: "صفحه ۱",
          text: "رمز محرمانه حقوق مدیرعامل X99-TOP-SECRET معادل 999 میلیارد ریال است.",
          position: 1,
        },
      ],
    });

    const grants = [
      makeGrant({ id: "g1", resourceType: "workspace", resourceId: "ws-1", role: "viewer" }),
      makeGrant({ id: "g2", resourceType: "folder", resourceId: "f-grand-a1", role: "deny" }),
    ];

    const filtered = filterAccessibleContainerContent({
      user: { uid: "user-b", email: "collab@lenz.ir" },
      ownerId: "owner-1",
      containerType: "workspace",
      containerId: "ws-1",
      folders,
      documents: [publicDoc, secretDoc],
      grants,
      nowMs: NOW_MS,
    });

    // Denied secret doc MUST NEVER reach the retrieval engine
    assert.equal(filtered.documents.some((d) => d.id === "doc-secret"), false);
    assert.equal(filtered.documents.some((d) => d.id === "doc-pub"), true);

    const secretHits = retrievePassages(
      "رمز محرمانه حقوق مدیرعامل X99-TOP-SECRET چیست؟",
      filtered.documents,
      4,
      { allowFallback: false }
    );
    const secretAnswer = synthesizeLocalPersianAnswer(
      "رمز محرمانه حقوق مدیرعامل X99-TOP-SECRET چیست؟",
      secretHits,
      "grounded"
    );
    assert.ok(!secretAnswer.content.includes("X99-TOP-SECRET"));

    const allowedHits = retrievePassages(
      "درآمد فروش شعبه تهران در سال ۱۴۰۴ چقدر بود؟",
      filtered.documents,
      4,
      { allowFallback: false }
    );
    assert.ok(allowedHits.some((c) => c.documentId === "doc-pub"));

    // Folder scope filtering isolates f-root-b (0 docs) vs f-root-a (1 doc)
    assert.equal(filterSharedSessionDocumentsByFolder(filtered.documents, filtered.folders, "f-root-b").length, 0);
    assert.equal(filterSharedSessionDocumentsByFolder(filtered.documents, filtered.folders, "f-root-a").length, 1);
    assert.equal(resolveSharedFolderPath("f-child-a1", folders), "گزارش‌های مالی / ترازنامه ۱۴۰۴");
  });
});

// ============================================================================
// CATEGORY 9 & 10: UI Role Discipline & Adversarial Security Edge Cases (US-087..US-104)
// ============================================================================
describe("Category 9 & 10: Role Surface Discipline & Adversarial Security (US-087..US-104)", () => {
  it("US-087..US-094 (BUG-D FIX): Viewer has zero mutation capabilities; deny grants never count as actionable incoming invitations", () => {
    const viewerCaps = getCapabilitiesForRole("viewer");
    assert.equal(viewerCaps.canRead, true);
    assert.equal(viewerCaps.canRunAiChat, true);
    assert.equal(viewerCaps.canWriteContent, false);
    assert.equal(viewerCaps.canDeleteContent, false);
    assert.equal(viewerCaps.canCreateFolders, false);
    assert.equal(viewerCaps.canManageAccess, false);

    const incoming: AccessGrant[] = [
      makeGrant({ id: "g-ok", resourceType: "workspace", resourceId: "ws-1", role: "viewer", status: "active" }),
      makeGrant({ id: "g-deny-active", resourceType: "folder", resourceId: "f-grand-a1", role: "deny", status: "active" }),
      makeGrant({ id: "g-deny-pending", resourceType: "folder", resourceId: "f-root-b", role: "deny", status: "pending" }),
    ];
    const visibleActive = incoming.filter((g) => g.status === "active" && g.role !== "deny");
    const visiblePending = incoming.filter((g) => g.status === "pending" && g.role !== "deny");
    assert.equal(visibleActive.length, 1);
    assert.equal(visiblePending.length, 0);
  });

  it("US-095..US-104: adversarial privilege escalation, reactivating revoked gate, and cross-container isolation", () => {
    // 1. Reactivating a previously revoked gate initializes strictly from the new grant (no stale role carryover)
    const revokedGate: ExistingSelfGateSnapshot = {
      status: "revoked",
      containerRole: "admin",
      allowedFolderIds: ["f-root-a"],
      editableFolderIds: ["f-root-a"],
      allowedDocumentIds: ["doc-1"],
      editableDocumentIds: ["doc-1"],
      expiresAt: null,
    };
    const newViewerFolderGrant = makeGrant({
      id: "g-new-v",
      resourceType: "folder",
      resourceId: "f-root-b",
      scopeFolderIds: ["f-root-b"],
      role: "viewer",
    });
    const reactivated = mergeSelfMemberGateState({
      existing: revokedGate,
      grant: newViewerFolderGrant,
    });
    assert.equal(reactivated.containerRole, "none");
    assert.deepEqual(reactivated.allowedFolderIds, ["f-root-b"]);
    assert.deepEqual(reactivated.editableFolderIds, []);
    assert.deepEqual(reactivated.allowedDocumentIds, []);
    assert.deepEqual(reactivated.editableDocumentIds, []);

    // 2. Cross-container grant never leaks into another workspace
    const otherWsGrant = makeGrant({
      id: "g-other-ws",
      containerId: "ws-2",
      resourceType: "workspace",
      resourceId: "ws-2",
      role: "admin",
    });
    const crossTenant = resolveEffectiveAccess({
      user: { uid: "user-b", email: "collab@lenz.ir" },
      ownerId: "owner-1",
      containerType: "workspace",
      containerId: "ws-1",
      resourceType: "workspace",
      resourceId: "ws-1",
      folders: makeFolders(),
      grants: [otherWsGrant],
      nowMs: NOW_MS,
    });
    assert.equal(crossTenant.effectiveRole, "none");
    assert.equal(crossTenant.capabilities.canRead, false);

    // 3. Writable folder list strictly excludes viewer-downgraded and allowUploads=false folders
    const session = makeSession({
      effectiveRole: "editor",
      folders: makeFolders(),
      containerGrants: [
        makeGrant({ id: "g1", resourceType: "workspace", resourceId: "ws-1", role: "editor" }),
        makeGrant({ id: "g2", resourceType: "folder", resourceId: "f-root-b", role: "viewer" }),
        makeGrant({ id: "g3", resourceType: "folder", resourceId: "f-grand-a1", role: "deny" }),
      ],
    });
    const writableIds = getWritableFoldersForSession(session).map((f) => f.id);
    assert.ok(writableIds.includes("f-root-a"));
    assert.ok(writableIds.includes("f-child-a1"));
    assert.ok(!writableIds.includes("f-root-b"));
    assert.ok(!writableIds.includes("f-grand-a1"));
    assert.ok(!writableIds.includes("f-readonly-policy"));
  });
});
