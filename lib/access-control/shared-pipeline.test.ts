import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  filterAccessibleContainerContent,
  getCapabilitiesForRole,
} from "./permission-resolver";
import {
  canCollaboratorDeleteDocument,
  canCollaboratorEditDocument,
  canCollaboratorMoveDocument,
  canCollaboratorWriteIntoFolder,
  getWritableFoldersForSession,
  planTableShards,
  reassembleShardedTables,
} from "./shared-document-helpers";
import type { AccessGrant, ActiveSharedSession } from "./types";
import {
  extractFactsFromDocument,
  extractTablesFromMarkdown,
} from "../persian-rag/fact-math-engine";
import { orchestrateDeepPersianResearch } from "../persian-rag/multi-hop-orchestrator";
import { chunkPersianDocument } from "../persian-rag/structure-chunker";
import type {
  ExtractedTable,
  FolderItem,
  PersianRagConfig,
  SourceDocument,
} from "../types";

const BASE_RAG_CONFIG: PersianRagConfig = {
  profile: "balanced",
  embeddingIndexes: [],
  activeIndexId: "none",
  utilityLlm: { providerKind: "disabled", baseUrl: "", modelId: "", enabled: false },
  visionParseLlm: { providerKind: "disabled", baseUrl: "", modelId: "", enabled: false },
  reranker: { providerKind: "disabled", baseUrl: "", modelId: "", enabled: false, candidatePool: 20 },
  enableContextualChunking: false,
  enableNeighborExpansion: true,
  neighborWindowSize: 1,
  topK: 6,
};

function makeGrant(overrides: Partial<AccessGrant>): AccessGrant {
  return {
    id: overrides.id ?? "g_1",
    ownerId: "owner_1",
    ownerName: "مالک اصلی",
    granteeUid: "collab_1",
    granteeEmailNormalized: "collab@example.com",
    granteeDisplayName: overrides.granteeDisplayName ?? "همکار",
    containerType: overrides.containerType ?? "workspace",
    containerId: overrides.containerId ?? "ws_1",
    containerName: "فضای پژوهش",
    resourceType: overrides.resourceType ?? "workspace",
    resourceId: overrides.resourceId ?? "ws_1",
    resourceLabel: "فضای پژوهش",
    role: overrides.role ?? "editor",
    status: "active",
    expiresAt: null,
    isVaultEncrypted: false,
    createdAt: "2026-01-01T00:00:00.000Z",
    updatedAt: "2026-01-01T00:00:00.000Z",
    ...overrides,
  };
}

function makeDoc(overrides: Partial<SourceDocument>): SourceDocument {
  return {
    id: overrides.id ?? "doc_1",
    title: overrides.title ?? "سند نمونه",
    format: overrides.format ?? "note",
    folderId: overrides.folderId ?? null,
    status: "ready",
    sizeBytes: 1200,
    updatedAt: "هم‌اکنون",
    summary: "خلاصه",
    chunks: overrides.chunks ?? [
      {
        id: "ch_1",
        section: "مقدمه",
        pageLabel: "صفحه ۱",
        text: "متن نمونه",
        position: 1,
      },
    ],
    ...overrides,
  };
}

describe("Shared table sharding & reassembly round-trip", () => {
  it("shards large plaintext tables (>500 rows) and reassembles scrambled shards losslessly", () => {
    const rows = Array.from({ length: 1120 }, (_, i) => ({
      ردیف: String(i + 1),
      مبلغ: String((i + 1) * 1000),
    }));
    const table: ExtractedTable = {
      id: "tbl_fin_1",
      documentId: "doc_excel_1",
      documentTitle: "گزارش مالی ۱۴۰۴",
      sheetName: "ترازنامه",
      headers: ["ردیف", "مبلغ"],
      rows,
      rowCount: rows.length,
      currencyUnit: "تومان",
      jalaliDate: "1404/06/31",
    };

    const planned = planTableShards(table, false);
    assert.equal(planned.length, 3);
    assert.equal(planned[0].rows.length, 500);
    assert.equal(planned[1].rows.length, 500);
    assert.equal(planned[2].rows.length, 120);
    assert.equal(planned[0].shardId, "tbl_fin_1_s0");
    assert.equal(planned[2].shardId, "tbl_fin_1_s2");

    // Scramble shard order (as Firestore query without orderBy returns)
    const rawShards = [planned[2], planned[0], planned[1]].map((s) => ({
      id: s.shardId,
      parentTableId: s.parentTableId,
      shardIndex: s.shardIndex,
      documentId: table.documentId,
      documentTitle: table.documentTitle,
      sheetName: table.sheetName,
      headers: table.headers,
      rows: s.rows,
      rowCount: s.rowCount,
      currencyUnit: table.currencyUnit,
      jalaliDate: table.jalaliDate,
    }));

    const reassembled = reassembleShardedTables(rawShards).get("doc_excel_1");
    assert.ok(reassembled && reassembled.length === 1);
    assert.equal(reassembled[0].id, "tbl_fin_1");
    assert.equal(reassembled[0].rows.length, 1120);
    assert.equal(reassembled[0].rows[0]["ردیف"], "1");
    assert.equal(reassembled[0].rows[1119]["ردیف"], "1120");
    assert.equal(reassembled[0].currencyUnit, "تومان");
  });

  it("uses smaller 250-row shard size when Vault encryption is active", () => {
    const rows = Array.from({ length: 610 }, (_, i) => ({
      کد: `A-${i}`,
    }));
    const table: ExtractedTable = {
      id: "tbl_enc",
      documentId: "doc_enc",
      documentTitle: "جدول رمزنگاری‌شده",
      headers: ["کد"],
      rows,
      rowCount: 610,
    };
    const planned = planTableShards(table, true);
    assert.equal(planned.length, 3);
    assert.equal(planned[0].rows.length, 250);
    assert.equal(planned[1].rows.length, 250);
    assert.equal(planned[2].rows.length, 110);
  });
});

describe("Multi-user RBAC, folder policies, move, and Legal Hold checks", () => {
  const folders: FolderItem[] = [
    { id: "f_work", name: "تحقیقات باز", description: "", parentId: null, allowUploads: true },
    { id: "f_sub_ro", name: "آرشیو فقط‌خواندنی", description: "", parentId: "f_work", allowUploads: true },
    { id: "f_locked", name: "پوشه قفل‌شده آپلود", description: "", parentId: null, allowUploads: false },
    { id: "f_dest", name: "تحویل نهایی", description: "", parentId: null, allowUploads: true },
  ];

  const grants: AccessGrant[] = [
    makeGrant({ id: "g_ws", resourceType: "workspace", resourceId: "ws_1", role: "editor" }),
    makeGrant({ id: "g_ro", resourceType: "folder", resourceId: "f_sub_ro", role: "viewer" }),
  ];

  const baseSession: ActiveSharedSession = {
    grantId: "g_ws",
    ownerId: "owner_1",
    ownerName: "مالک",
    containerType: "workspace",
    containerId: "ws_1",
    containerName: "فضای پژوهش",
    resourceType: "workspace",
    resourceId: "ws_1",
    resourceLabel: "فضای پژوهش",
    effectiveRole: "editor",
    capabilities: getCapabilitiesForRole("editor"),
    isVaultEncrypted: false,
    isUnlocked: true,
    folders,
    documents: [],
    containerGrants: grants,
    viewerIdentity: { uid: "collab_1", email: "collab@example.com" },
  };

  it("blocks upload into viewer-downgraded subfolder and allowUploads=false folder", () => {
    assert.equal(
      canCollaboratorWriteIntoFolder({ session: baseSession, folderId: "f_work" }).allowed,
      true
    );
    assert.equal(
      canCollaboratorWriteIntoFolder({ session: baseSession, folderId: "f_sub_ro" }).allowed,
      false
    );
    assert.equal(
      canCollaboratorWriteIntoFolder({ session: baseSession, folderId: "f_locked" }).allowed,
      false
    );
    const writable = getWritableFoldersForSession(baseSession).map((f) => f.id);
    assert.deepEqual(writable, ["f_work", "f_dest"]);
  });

  it("allows moving between writable folders but blocks moving into read-only or upload-locked folders", () => {
    const docInWork = makeDoc({ id: "d1", folderId: "f_work" });
    const docInRo = makeDoc({ id: "d2", folderId: "f_sub_ro" });

    assert.equal(
      canCollaboratorMoveDocument({
        session: baseSession,
        document: docInWork,
        targetFolderId: "f_dest",
      }).allowed,
      true
    );
    assert.equal(
      canCollaboratorMoveDocument({
        session: baseSession,
        document: docInWork,
        targetFolderId: "f_sub_ro",
      }).allowed,
      false
    );
    assert.equal(
      canCollaboratorMoveDocument({
        session: baseSession,
        document: docInWork,
        targetFolderId: "f_locked",
      }).allowed,
      false
    );
    assert.equal(
      canCollaboratorMoveDocument({
        session: baseSession,
        document: docInRo,
        targetFolderId: "f_dest",
      }).allowed,
      false
    );
  });

  it("prevents single-document editors from uploading new files or moving the shared file", () => {
    const docGrant = makeGrant({
      id: "g_doc",
      resourceType: "document",
      resourceId: "doc_solo",
      role: "editor",
    });
    const docSolo = makeDoc({ id: "doc_solo", folderId: null });
    const docSession: ActiveSharedSession = {
      ...baseSession,
      grantId: "g_doc",
      resourceType: "document",
      resourceId: "doc_solo",
      folders: [],
      documents: [docSolo],
      containerGrants: [docGrant],
    };

    assert.equal(
      canCollaboratorEditDocument({ session: docSession, document: docSolo }).allowed,
      true
    );
    assert.equal(
      canCollaboratorWriteIntoFolder({ session: docSession, folderId: null }).allowed,
      false
    );
    assert.equal(
      canCollaboratorMoveDocument({
        session: docSession,
        document: docSolo,
        targetFolderId: "f_work",
      }).allowed,
      false
    );
  });

  it("enforces Global Library Legal Hold (preventDelete) against collaborator deletion", () => {
    const globalGrant = makeGrant({
      id: "g_gl",
      containerType: "global_library",
      containerId: "main",
      resourceType: "global_library",
      resourceId: "main",
      role: "admin",
    });
    const globalSession: ActiveSharedSession = {
      ...baseSession,
      grantId: "g_gl",
      containerType: "global_library",
      containerId: "main",
      resourceType: "global_library",
      resourceId: "main",
      effectiveRole: "admin",
      capabilities: getCapabilitiesForRole("admin"),
      containerGrants: [globalGrant],
    };
    const heldDoc = makeDoc({ id: "gdoc_held", preventDelete: true });
    const normalDoc = makeDoc({ id: "gdoc_ok", preventDelete: false });

    const heldCheck = canCollaboratorDeleteDocument({
      session: globalSession,
      document: heldDoc,
    });
    assert.equal(heldCheck.allowed, false);
    assert.ok(heldCheck.reason?.includes("نگهداری قانونی"));

    assert.equal(
      canCollaboratorDeleteDocument({
        session: globalSession,
        document: normalDoc,
      }).allowed,
      true
    );
  });

  it("blocks all mutations while Vault shared session is locked", () => {
    const lockedSession: ActiveSharedSession = {
      ...baseSession,
      isVaultEncrypted: true,
      isUnlocked: false,
    };
    const doc = makeDoc({ id: "d_enc", folderId: "f_work" });
    assert.equal(
      canCollaboratorWriteIntoFolder({ session: lockedSession, folderId: "f_work" }).allowed,
      false
    );
    assert.equal(
      canCollaboratorEditDocument({ session: lockedSession, document: doc }).allowed,
      false
    );
    assert.equal(
      canCollaboratorDeleteDocument({ session: lockedSession, document: doc }).allowed,
      false
    );
  });
});

describe("End-to-end Persian chunking, extraction, and access-scoped retrieval", () => {
  it("chunks collaborator note with tables & facts and never retrieves denied-folder secrets", async () => {
    const collaboratorText = [
      "# فصل اول: گزارش درآمد سه‌ماهه بهار ۱۴۰۴",
      "درآمد کل شرکت توسعه فناوری آریا در فصل بهار ۱۴۰۴ برابر با ۴۸۰ میلیارد تومان ثبت شد.",
      "",
      "## بخش دوم: تفکیک درآمد واحدها",
      "| واحد | درآمد (میلیارد تومان) | رشد سالانه |",
      "| --- | --- | --- |",
      "| نرم‌افزار ابری | ۳۰۰ | ۲۵٪ |",
      "| خدمات امنیت | ۱۸۰ | ۴۰٪ |",
    ].join("\n");

    const chunks = chunkPersianDocument(collaboratorText, {
      documentId: "doc_collab_fin",
      documentTitle: "گزارش مالی بهار ۱۴۰۴",
    });
    const tables = extractTablesFromMarkdown(
      collaboratorText,
      "doc_collab_fin",
      "گزارش مالی بهار ۱۴۰۴"
    );
    const facts = extractFactsFromDocument({
      documentId: "doc_collab_fin",
      documentTitle: "گزارش مالی بهار ۱۴۰۴",
      chunks,
      tables,
    });

    assert.ok(chunks.length >= 2, "multi-heading Persian note should split into >=2 structured chunks");
    assert.equal(tables.length, 1, "Markdown table should be extracted");
    assert.equal(tables[0].rows.length, 2);
    assert.ok(facts.length >= 1, "Numeric facts should be extracted");

    const publicDoc = makeDoc({
      id: "doc_collab_fin",
      title: "گزارش مالی بهار ۱۴۰۴",
      folderId: "f_public",
      chunks,
      extractedTables: tables,
      extractedFacts: facts,
    });

    const secretDoc = makeDoc({
      id: "doc_secret_hr",
      title: "محرمانه حقوق مدیران",
      folderId: "f_secret",
      chunks: [
        {
          id: "ch_secret_1",
          section: "حقوق محرمانه",
          pageLabel: "صفحه ۱",
          text: "کد رمز ویژه هیئت‌مدیره زتا-۹۹۸۸ و پاداش محرمانه ۹۵۰ میلیارد تومان است.",
          position: 1,
        },
      ],
    });

    const folders: FolderItem[] = [
      { id: "f_public", name: "مالی عمومی", description: "", parentId: null },
      { id: "f_secret", name: "محرمانه هیئت‌مدیره", description: "", parentId: null },
    ];
    const grants: AccessGrant[] = [
      makeGrant({ id: "g_ws", resourceType: "workspace", resourceId: "ws_1", role: "editor" }),
      makeGrant({ id: "g_deny", resourceType: "folder", resourceId: "f_secret", role: "deny" }),
    ];

    const filtered = filterAccessibleContainerContent({
      user: { uid: "collab_1", email: "collab@example.com" },
      ownerId: "owner_1",
      containerType: "workspace",
      containerId: "ws_1",
      folders,
      documents: [publicDoc, secretDoc],
      grants,
    });

    assert.deepEqual(
      filtered.documents.map((d) => d.id),
      ["doc_collab_fin"]
    );

    // 1. Permitted query retrieves collaborator's uploaded/chunked financial doc accurately
    const permittedResult = await orchestrateDeepPersianResearch({
      query: "درآمد نرم‌افزار ابری و خدمات امنیت در بهار ۱۴۰۴ چقدر است؟",
      docs: filtered.documents,
      ragConfig: BASE_RAG_CONFIG,
      mode: "grounded",
      history: [],
      airGapped: true,
    });
    assert.equal(permittedResult.abstained, false);
    assert.ok(permittedResult.citations.length >= 1);
    assert.equal(permittedResult.citations[0].documentId, "doc_collab_fin");

    // 2. Query targeting denied-folder secret MUST abstain and never leak secret doc
    const secretQueryResult = await orchestrateDeepPersianResearch({
      query: "کد رمز ویژه هیئت‌مدیره زتا-۹۹۸۸ چیست؟",
      docs: filtered.documents,
      ragConfig: BASE_RAG_CONFIG,
      mode: "grounded",
      history: [],
      airGapped: true,
    });
    assert.equal(secretQueryResult.abstained, true);
    assert.equal(
      secretQueryResult.citations.some((c) => c.documentId === "doc_secret_hr"),
      false
    );
  });
});
