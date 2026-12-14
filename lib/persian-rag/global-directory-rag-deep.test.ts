import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";

import { POST as postArtifacts } from "../../app/api/artifacts/route";
import { POST as postWebImport } from "../../app/api/documents/web-import/route";
import { POST as postQuestionnaire } from "../../app/api/jobs/questionnaire/route";
import { POST as postIngest } from "../../app/api/rag/ingest/route";
import { POST as postResearch } from "../../app/api/research/route";
import {
  deleteFolderWithMode,
  getFolderPath,
  refreshDocumentFolderPaths,
  renameDocumentMetadata,
  validateAndUpdateFolder,
} from "../directory-tree";
import {
  createDefaultWorkspaceGlobalPolicy,
  resolveEffectiveKnowledgeCorpus,
} from "../global-library/corpus-resolver";
import {
  moveDocumentToGlobalTrash,
  moveFolderToGlobalTrash,
  restoreDocumentFromGlobalTrash,
} from "../global-library/trash-manager";
import {
  createTransformedDocument,
  isDocumentInScope,
  runSecurityQuestionnaire,
  toggleDocumentInScope,
  toggleFolderInScope,
} from "../research-engine";
import { INITIAL_PERSIAN_RAG_CONFIG } from "../seed-data";
import type {
  FolderItem,
  GlobalLibraryState,
  PersianRagConfig,
  QuestionnaireRow,
  SourceDocument,
  SourceScope,
  WorkspaceRecord,
} from "../types";
import { sanitizeSourceDocuments } from "./config-sanitizer";
import { buildChunkEmbeddingInput } from "./embedder";
import {
  executeDeterministicMath,
  extractFactsFromDocument,
  extractTablesFromMarkdown,
} from "./fact-math-engine";
import { retrieveHybridPersian } from "./hybrid-retriever";
import { orchestrateDeepPersianResearch } from "./multi-hop-orchestrator";
import { chunkPersianDocument } from "./structure-chunker";

function makeJsonRequest(url: string, body: unknown): NextRequest {
  return new NextRequest(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function makeDoc(params: {
  id: string;
  title: string;
  rawText: string;
  folderId?: string | null;
  folders?: FolderItem[];
  origin?: "workspace" | "global";
  supersedesDocId?: string;
  deletedAt?: string;
  embedding?: number[];
  embeddingIndexId?: string;
  jalaliDate?: string;
  isoDate?: string;
}): SourceDocument {
  const folderId = params.folderId ?? null;
  const folderPath =
    folderId && params.folders
      ? getFolderPath(folderId, params.folders) || undefined
      : undefined;
  const chunks = chunkPersianDocument(params.rawText, {
    documentId: params.id,
    documentTitle: folderPath ? `${folderPath} / ${params.title}` : params.title,
  }).map((ch) => ({
    ...ch,
    ...(params.embedding ? { embedding: params.embedding } : {}),
    ...(params.embeddingIndexId ? { embeddingIndexId: params.embeddingIndexId } : {}),
  }));
  const extractedTables = extractTablesFromMarkdown(
    params.rawText,
    params.id,
    params.title,
    { jalaliDate: params.jalaliDate, isoDate: params.isoDate }
  );
  const extractedFacts = extractFactsFromDocument({
    documentId: params.id,
    documentTitle: params.title,
    chunks,
    tables: extractedTables,
    temporal: { jalaliDate: params.jalaliDate, isoDate: params.isoDate },
  });

  return {
    id: params.id,
    title: params.title,
    format: "markdown",
    folderId,
    folderPath,
    origin: params.origin,
    originLabel: params.origin === "global" ? "مخزن سراسری" : undefined,
    supersedesDocId: params.supersedesDocId,
    deletedAt: params.deletedAt,
    status: "ready",
    sizeBytes: params.rawText.length * 2,
    updatedAt: "۱۴۰۴/۰۱/۱۰",
    summary: params.rawText.slice(0, 140),
    jalaliDate: params.jalaliDate,
    isoDate: params.isoDate,
    embeddingIndexId: params.embeddingIndexId,
    chunks,
    extractedTables,
    extractedFacts,
  };
}

function makeWorkspace(params: {
  id: string;
  name: string;
  folders: FolderItem[];
  documents: SourceDocument[];
  scope?: SourceScope;
  globalEnabled?: boolean;
  globalScope?: SourceScope;
  threads?: WorkspaceRecord["threads"];
}): WorkspaceRecord {
  return {
    id: params.id,
    name: params.name,
    description: "",
    updatedAt: "هم‌اکنون",
    folders: params.folders,
    documents: params.documents,
    scope: params.scope ?? {
      all: true,
      folderIds: [],
      excludedFolderIds: [],
      documentIds: [],
      excludedDocumentIds: [],
    },
    globalLibraryPolicy: {
      enabled: params.globalEnabled ?? true,
      scope: params.globalScope ?? createDefaultWorkspaceGlobalPolicy().scope,
    },
    threads: params.threads ?? [
      {
        id: `${params.id}-th-1`,
        title: "گفت‌وگوی اصلی",
        updatedAt: "هم‌اکنون",
        mode: "grounded",
        messages: [],
      },
    ],
    artifacts: [],
    redlines: [],
    questionnaireRows: [],
  };
}

function makeGlobalState(params: {
  folders: FolderItem[];
  documents: SourceDocument[];
  trashedFolders?: FolderItem[];
  trashedDocuments?: SourceDocument[];
}): GlobalLibraryState {
  return {
    id: "main",
    name: "مخزن سراسری",
    description: "اسناد مشترک سازمان",
    updatedAt: "هم‌اکنون",
    quotaLimitBytes: 500 * 1024 * 1024,
    folders: params.folders,
    trashedFolders: params.trashedFolders ?? [],
    documents: params.documents,
    trashedDocuments: params.trashedDocuments ?? [],
  };
}

const AIR_GAPPED_RAG: PersianRagConfig = {
  ...INITIAL_PERSIAN_RAG_CONFIG,
  profile: "balanced",
};

describe("Deep Global Library & Directory RAG Pipeline End-to-End", () => {
  it("1. Global Library Enabled vs Workspace-Disabled vs Per-Thread-Disabled (zero leakage + abstention)", async () => {
    const wsFolders: FolderItem[] = [
      { id: "ws-f-1", name: "پروژه محلی", parentId: null, allowUploads: true },
    ];
    const globalFolders: FolderItem[] = [
      {
        id: "gf-sec",
        name: "سیاست‌های امنیت",
        parentId: null,
        allowUploads: true,
        policy: { defaultSharedToWorkspaces: true },
      },
      {
        id: "gf-sec-sub",
        name: "رمزنگاری سازمانی",
        parentId: "gf-sec",
        allowUploads: true,
      },
    ];

    const wsDoc = makeDoc({
      id: "ws-doc-1",
      title: "گزارش فروش داخلی.md",
      folderId: "ws-f-1",
      folders: wsFolders,
      origin: "workspace",
      rawText:
        "## گزارش فروش\nدرآمد کل شعبه اصفهان در سه‌ماهه اول سال ۱۴۰۴ برابر ۴۵۰ میلیون تومان بود.",
    });

    const globalDoc = makeDoc({
      id: "g-doc-hsm",
      title: "دستورالعمل کلیدهای سخت‌افزاری.md",
      folderId: "gf-sec-sub",
      folders: globalFolders,
      origin: "global",
      rawText:
        "## ماده ۱ — ماژول امنیتی سخت‌افزاری (HSM)\nتمامی کلیدهای ریشه سازمانی باید داخل ماژول سخت‌افزاری FIPS-140-3 با چرخش اجباری هر ۹۰ روز نگهداری شوند.",
    });

    const globalState = makeGlobalState({
      folders: globalFolders,
      documents: [globalDoc],
    });

    const wsEnabled = makeWorkspace({
      id: "ws-a",
      name: "فضای فعال",
      folders: wsFolders,
      documents: [wsDoc],
      globalEnabled: true,
      threads: [
        {
          id: "th-inherit",
          title: "گفت‌وگو با مخزن سراسری",
          updatedAt: "هم‌اکنون",
          mode: "grounded",
          messages: [],
        },
        {
          id: "th-isolated",
          title: "گفت‌وگو ایزوله بدون مخزن سراسری",
          updatedAt: "هم‌اکنون",
          mode: "grounded",
          includeGlobalLibrary: false,
          messages: [],
        },
      ],
    });

    const wsDisabled = makeWorkspace({
      id: "ws-b",
      name: "فضای غیرفعال",
      folders: wsFolders,
      documents: [wsDoc],
      globalEnabled: false,
    });

    const query = "دوره چرخش کلیدهای ریشه در ماژول سخت‌افزاری HSM چند روز است؟";

    // (A) Workspace enabled + thread inherits -> retrieves Global doc with full lineage
    const corpusEnabled = resolveEffectiveKnowledgeCorpus({
      workspace: wsEnabled,
      globalLibrary: globalState,
      thread: wsEnabled.threads[0],
    });
    assert.equal(corpusEnabled.globalEnabledForThread, true);
    assert.equal(corpusEnabled.globalReadyDocs.length, 1);

    const resEnabled = await postResearch(
      makeJsonRequest("http://localhost:3000/api/research", {
        query,
        mode: "grounded",
        thinkingEnabled: false,
        useRemoteModel: false,
        airGapped: true,
        folders: [...wsFolders, ...globalFolders],
        documents: corpusEnabled.readyDocs,
        ragConfig: AIR_GAPPED_RAG,
      })
    );
    const jsonEnabled = await resEnabled.json();
    assert.equal(resEnabled.status, 200);
    assert.equal(jsonEnabled.abstained, false);
    assert.ok(jsonEnabled.citations.length >= 1);
    assert.equal(jsonEnabled.citations[0].documentId, "g-doc-hsm");
    assert.equal(jsonEnabled.citations[0].sourceOrigin, "global");
    assert.equal(jsonEnabled.citations[0].sourceOriginLabel, "مخزن سراسری");
    assert.equal(
      jsonEnabled.citations[0].folderPath,
      "سیاست‌های امنیت / رمزنگاری سازمانی"
    );

    // (B) Workspace disabled -> strictly zero leakage + Abstention Gate triggers!
    const corpusWsDisabled = resolveEffectiveKnowledgeCorpus({
      workspace: wsDisabled,
      globalLibrary: globalState,
      thread: wsDisabled.threads[0],
    });
    assert.equal(corpusWsDisabled.globalEnabledForWorkspace, false);
    assert.equal(corpusWsDisabled.globalEnabledForThread, false);
    assert.equal(corpusWsDisabled.globalReadyDocs.length, 0);

    const resWsDisabled = await postResearch(
      makeJsonRequest("http://localhost:3000/api/research", {
        query,
        mode: "grounded",
        thinkingEnabled: false,
        useRemoteModel: false,
        airGapped: true,
        folders: wsFolders,
        documents: corpusWsDisabled.readyDocs,
        ragConfig: AIR_GAPPED_RAG,
      })
    );
    const jsonWsDisabled = await resWsDisabled.json();
    assert.equal(resWsDisabled.status, 200);
    assert.equal(jsonWsDisabled.abstained, true);
    assert.equal(jsonWsDisabled.citations.length, 0);

    // (C) Workspace enabled BUT Thread has includeGlobalLibrary: false -> strictly isolated!
    const corpusThreadDisabled = resolveEffectiveKnowledgeCorpus({
      workspace: wsEnabled,
      globalLibrary: globalState,
      thread: wsEnabled.threads[1],
    });
    assert.equal(corpusThreadDisabled.globalEnabledForWorkspace, true);
    assert.equal(corpusThreadDisabled.globalEnabledForThread, false);
    assert.equal(corpusThreadDisabled.globalReadyDocs.length, 0);

    const resThreadDisabled = await postResearch(
      makeJsonRequest("http://localhost:3000/api/research", {
        query,
        mode: "grounded",
        thinkingEnabled: false,
        useRemoteModel: false,
        airGapped: true,
        folders: wsFolders,
        documents: corpusThreadDisabled.readyDocs,
        ragConfig: AIR_GAPPED_RAG,
      })
    );
    const jsonThreadDisabled = await resThreadDisabled.json();
    assert.equal(jsonThreadDisabled.abstained, true);
    assert.equal(jsonThreadDisabled.citations.length, 0);
  });

  it("2. 3-Level Nested Subdirectory Scope Matrix + toggleDocumentInScope cherry-pick & single-doc exclude", async () => {
    const folders: FolderItem[] = [
      { id: "f-l1", name: "حقوقی", parentId: null },
      { id: "f-l2", name: "قراردادها", parentId: "f-l1" },
      { id: "f-l3", name: "پیمانکاری", parentId: "f-l2" },
      { id: "f-sib", name: "منابع انسانی", parentId: null },
    ];

    const docKeep = makeDoc({
      id: "g-d-keep",
      title: "قرارداد پیمانکاری الف.md",
      folderId: "f-l3",
      folders,
      origin: "global",
      rawText:
        "## ماده ۹ — ضمانت‌نامه حسن انجام کار\nمبلغ ضمانت‌نامه حسن انجام کار پروژه زاگرس معادل ده درصد کل قرارداد است.",
    });
    const docHide = makeDoc({
      id: "g-d-hide",
      title: "دستورالعمل اطفای حریق انبار.md",
      folderId: "f-l3",
      folders,
      origin: "global",
      rawText:
        "## ماده ۴ — سیستم اطفای حریق انبار البرز\nتست سالانه کپسول‌های گاز دی‌اکسیدکربن و حسگرهای دود هر شش ماه انجام می‌شود.",
    });
    const docSibling = makeDoc({
      id: "g-d-hr",
      title: "آیین‌نامه مرخصی.md",
      folderId: "f-sib",
      folders,
      origin: "global",
      rawText: "## مرخصی استحقاقی\nسقف مرخصی استحقاقی سالانه سی روز کاری است.",
    });

    const docs = [docKeep, docHide, docSibling];

    // Part A: scope.all = true -> exclude root folder f-l1 -> cherry-pick ONLY g-d-keep inside excluded f-l3
    let scope: SourceScope = {
      all: true,
      folderIds: [],
      excludedFolderIds: [],
      documentIds: [],
      excludedDocumentIds: [],
    };
    scope = toggleFolderInScope(scope, "f-l1", docs, folders);
    assert.equal(isDocumentInScope(docKeep, folders, scope), false);
    assert.equal(isDocumentInScope(docHide, folders, scope), false);
    assert.equal(isDocumentInScope(docSibling, folders, scope), true);

    // Cherry-pick g-d-keep inside excluded ancestor f-l1
    scope = toggleDocumentInScope(scope, "g-d-keep", docs, folders);
    assert.equal(isDocumentInScope(docKeep, folders, scope), true);
    assert.equal(isDocumentInScope(docHide, folders, scope), false);
    assert.equal(scope.documentIds.includes("g-d-keep"), true);
    assert.equal(scope.excludedDocumentIds.includes("g-d-keep"), false);

    // Toggle g-d-keep back OFF -> cleanly removed from both arrays
    const scopeReExcluded = toggleDocumentInScope(scope, "g-d-keep", docs, folders);
    assert.equal(isDocumentInScope(docKeep, folders, scopeReExcluded), false);
    assert.equal(scopeReExcluded.documentIds.includes("g-d-keep"), false);
    assert.equal(scopeReExcluded.excludedDocumentIds.includes("g-d-keep"), false);

    // Part B: scope.all = false -> include f-l1 -> exclude ONLY g-d-hide at depth 3
    let explicitScope: SourceScope = {
      all: false,
      folderIds: [],
      excludedFolderIds: [],
      documentIds: [],
      excludedDocumentIds: [],
    };
    explicitScope = toggleFolderInScope(explicitScope, "f-l1", docs, folders);
    assert.equal(isDocumentInScope(docKeep, folders, explicitScope), true);
    assert.equal(isDocumentInScope(docHide, folders, explicitScope), true);
    assert.equal(isDocumentInScope(docSibling, folders, explicitScope), false);

    explicitScope = toggleDocumentInScope(explicitScope, "g-d-hide", docs, folders);
    assert.equal(isDocumentInScope(docKeep, folders, explicitScope), true);
    assert.equal(isDocumentInScope(docHide, folders, explicitScope), false);
    assert.equal(explicitScope.excludedDocumentIds.includes("g-d-hide"), true);

    // Verify end-to-end retrieval with explicitScope: docKeep answers, docHide abstains
    const ws = makeWorkspace({
      id: "ws-nested",
      name: "تست عمق",
      folders: [],
      documents: [],
      globalEnabled: true,
      globalScope: explicitScope,
    });
    const corpus = resolveEffectiveKnowledgeCorpus({
      workspace: ws,
      globalLibrary: makeGlobalState({ folders, documents: docs }),
    });
    assert.deepEqual(
      corpus.readyDocs.map((d) => d.id),
      ["g-d-keep"]
    );

    const resAllowed = await orchestrateDeepPersianResearch({
      query: "مبلغ ضمانت‌نامه حسن انجام کار پروژه زاگرس چقدر است؟",
      docs: corpus.readyDocs,
      ragConfig: AIR_GAPPED_RAG,
      mode: "grounded",
      airGapped: true,
    });
    assert.equal(resAllowed.abstained, false);
    assert.equal(resAllowed.citations[0].documentId, "g-d-keep");

    const resExcluded = await orchestrateDeepPersianResearch({
      query: "زمان‌بندی تست کپسول‌های اطفای حریق و حسگرهای دود انبار البرز چگونه است؟",
      docs: corpus.readyDocs,
      ragConfig: AIR_GAPPED_RAG,
      mode: "grounded",
      airGapped: true,
    });
    assert.equal(resExcluded.abstained, true);
    assert.equal(resExcluded.citations.length, 0);
  });

  it("3. Staging/Draft-Only Global Folders (inherited) & Recycle Bin (deletedAt) never leak even via crafted API payloads", async () => {
    const globalFolders: FolderItem[] = [
      {
        id: "gf-staging",
        name: "پیش‌نویس‌های محرمانه",
        parentId: null,
        policy: { defaultSharedToWorkspaces: false },
      },
      {
        id: "gf-staging-child",
        name: "زیرپوشه پیش‌نویس",
        parentId: "gf-staging",
        // Inherits defaultSharedToWorkspaces: false from parent!
      },
      {
        id: "gf-live",
        name: "اسناد مصوب",
        parentId: null,
        policy: { defaultSharedToWorkspaces: true },
      },
    ];

    const stagingDoc = makeDoc({
      id: "g-staging-doc",
      title: "طرح ادغام محرمانه.md",
      folderId: "gf-staging-child",
      folders: globalFolders,
      origin: "global",
      rawText:
        "## طرح ادغام سری\nکد پروژه ادغام محرمانه کوانتوم-۹۹ برای سال آینده در دست بررسی است.",
    });

    const liveDoc = makeDoc({
      id: "g-live-doc",
      title: "آیین‌نامه مصوب.md",
      folderId: "gf-live",
      folders: globalFolders,
      origin: "global",
      rawText:
        "## ماده ۱ — استاندارد مصوب\nساعات کاری رسمی از ساعت ۸ صبح تا ۱۶ بعدازظهر تعیین شده است.",
    });

    let globalState = makeGlobalState({
      folders: globalFolders,
      documents: [stagingDoc, liveDoc],
    });
    const ws = makeWorkspace({
      id: "ws-stage",
      name: "فضای بررسی",
      folders: [],
      documents: [],
      globalEnabled: true,
    });

    // (A) Staging child folder inherits staging exclusion automatically
    const corpus1 = resolveEffectiveKnowledgeCorpus({
      workspace: ws,
      globalLibrary: globalState,
    });
    assert.deepEqual(
      corpus1.allGlobalShareableDocs.map((d) => d.id),
      ["g-live-doc"]
    );
    assert.deepEqual(
      corpus1.readyDocs.map((d) => d.id),
      ["g-live-doc"]
    );

    // (B) Move liveDoc to Recycle Bin -> disappears from corpus immediately
    const trashedRes = moveDocumentToGlobalTrash(globalState, "g-live-doc");
    assert.equal(trashedRes.ok, true);
    if (!trashedRes.ok) throw new Error("expected trash ok");
    globalState = trashedRes.data.state;
    const trashedDoc = trashedRes.data.trashedDoc;
    assert.ok(trashedDoc.deletedAt);

    const corpusAfterTrash = resolveEffectiveKnowledgeCorpus({
      workspace: ws,
      globalLibrary: globalState,
    });
    assert.equal(corpusAfterTrash.readyDocs.length, 0);

    // (C) Security boundary: even if a crafted request sends a soft-deleted doc directly to API routes,
    // sanitizeSourceDocuments MUST strip it unconditionally!
    const sanitized = sanitizeSourceDocuments([trashedDoc, liveDoc]);
    assert.deepEqual(
      sanitized.map((d) => d.id),
      ["g-live-doc"]
    );

    const craftedResearch = await postResearch(
      makeJsonRequest("http://localhost:3000/api/research", {
        query: "ساعات کاری رسمی از چند تا چند است؟",
        mode: "grounded",
        thinkingEnabled: false,
        useRemoteModel: false,
        airGapped: true,
        folders: globalFolders,
        documents: [trashedDoc],
        ragConfig: AIR_GAPPED_RAG,
      })
    );
    const craftedJson = await craftedResearch.json();
    assert.equal(craftedJson.abstained, true);
    assert.equal(craftedJson.citations.length, 0);

    // (D) Rename gf-live while g-live-doc is in trash, then restore -> headingPath & folderPath sync cleanly!
    const renamed = validateAndUpdateFolder(globalState.folders, {
      folderId: "gf-live",
      name: "مقررات تاییدشده",
    });
    assert.equal(renamed.ok, true);
    if (!renamed.ok) throw new Error("rename failed");
    globalState = { ...globalState, folders: renamed.data.folders };

    const restoredRes = restoreDocumentFromGlobalTrash(globalState, "g-live-doc");
    assert.equal(restoredRes.ok, true);
    if (!restoredRes.ok) throw new Error("restore failed");
    assert.equal(restoredRes.data.restoredDoc.folderPath, "مقررات تاییدشده");
    assert.equal(restoredRes.data.restoredDoc.deletedAt, undefined);
    assert.ok(
      restoredRes.data.restoredDoc.chunks[0].headingPath?.startsWith("مقررات تاییدشده / ")
    );

    // (E) Trash entire subtree removes both folder and child docs from active corpus
    const subtreeTrash = moveFolderToGlobalTrash(
      restoredRes.data.state,
      "gf-live",
      "trash_subtree"
    );
    assert.equal(subtreeTrash.ok, true);
    if (!subtreeTrash.ok) throw new Error("subtree trash failed");
    const corpusAfterSubtreeTrash = resolveEffectiveKnowledgeCorpus({
      workspace: ws,
      globalLibrary: subtreeTrash.data.state,
    });
    assert.equal(corpusAfterSubtreeTrash.readyDocs.length, 0);
  });

  it("4. Cross-Boundary RAG: Cross-Reference Expansion, Superseding Amendment Chain, and Deterministic Math across Workspace + Global", async () => {
    const wsFolders: FolderItem[] = [
      { id: "ws-fin", name: "اسناد مالی پروژه", parentId: null },
    ];
    const globalFolders: FolderItem[] = [
      { id: "gf-law", name: "مقررات مرکزی", parentId: null },
    ];

    // Base contract in workspace referencing Article 7 (which lives in Global Library) + Financial Table 1
    const wsContract = makeDoc({
      id: "ws-contract-base",
      title: "قرارداد پایه پروژه کیان.md",
      folderId: "ws-fin",
      folders: wsFolders,
      origin: "workspace",
      jalaliDate: "1403/02/01",
      isoDate: "2024-04-20",
      rawText: [
        "## ماده ۳ — شرایط اجرایی پروژه کیان",
        "نحوه جبران خسارت تأخیر پروژه کیان دقیقاً مطابق ماده ۷ آیین‌نامه مرکزی اعمال می‌شود.",
        "",
        "## جدول پرداخت‌های محلی پروژه کیان",
        "| ردیف | شرح پرداخت | مبلغ (ریال) |",
        "| --- | --- | --- |",
        "| ۱ | پرداخت مرحله اول کیان | 100,000,000 |",
      ].join("\n"),
    });

    // Global Library policy containing Article 7 + Global Superseding Amendment + Financial Table 2
    const globalPolicy = makeDoc({
      id: "g-policy-art7",
      title: "آیین‌نامه مرکزی خسارت.md",
      folderId: "gf-law",
      folders: globalFolders,
      origin: "global",
      rawText:
        "## ماده ۷ — فرمول جبران خسارت\nسقف جریمه تأخیر مطابق ماده ۷ برابر پنج درصد مبلغ کل قرارداد به ازای هر ماه تأخیر است.",
    });

    const globalAmendment = makeDoc({
      id: "g-amend-2",
      title: "الحاقیه شماره ۲ قرارداد پایه پروژه کیان.md",
      folderId: "gf-law",
      folders: globalFolders,
      origin: "global",
      supersedesDocId: "ws-contract-base",
      jalaliDate: "1404/01/15",
      isoDate: "2025-04-04",
      rawText: [
        "## ماده ۱ — اصلاحیه نهایی پروژه کیان",
        "به موجب این الحاقیه، سقف ضمانت پروژه کیان افزایش یافت.",
        "",
        "## جدول پرداخت‌های سراسری پروژه کیان",
        "| ردیف | شرح پرداخت | مبلغ (ریال) |",
        "| --- | --- | --- |",
        "| ۱ | پرداخت مرحله دوم کیان | 250,000,000 |",
      ].join("\n"),
    });

    const globalState = makeGlobalState({
      folders: globalFolders,
      documents: [globalPolicy, globalAmendment],
    });
    const wsEnabled = makeWorkspace({
      id: "ws-cross-on",
      name: "فضای ترکیبی فعال",
      folders: wsFolders,
      documents: [wsContract],
      globalEnabled: true,
    });
    const wsDisabled = makeWorkspace({
      id: "ws-cross-off",
      name: "فضای ترکیبی غیرفعال",
      folders: wsFolders,
      documents: [wsContract],
      globalEnabled: false,
    });

    const corpusOn = resolveEffectiveKnowledgeCorpus({
      workspace: wsEnabled,
      globalLibrary: globalState,
    });
    const corpusOff = resolveEffectiveKnowledgeCorpus({
      workspace: wsDisabled,
      globalLibrary: globalState,
    });

    // (A) Cross-Reference Expansion + Superseding Amendment Detection with Global ENABLED
    const crossResOn = await orchestrateDeepPersianResearch({
      query: "شرایط اجرایی پروژه کیان در ماده ۳ چیست؟",
      docs: corpusOn.readyDocs,
      ragConfig: AIR_GAPPED_RAG,
      mode: "grounded",
      airGapped: true,
    });
    assert.equal(crossResOn.abstained, false);
    const hasExpandedGlobalArt7 = crossResOn.citations.some(
      (c) => c.documentId === "g-policy-art7" && c.sourceOrigin === "global"
    );
    assert.equal(
      hasExpandedGlobalArt7,
      true,
      "Expected cross-reference expansion to pull referenced Global Library ماده ۷"
    );
    assert.ok(
      crossResOn.amendmentWarnings.some((w) => w.includes("الحاقیه شماره ۲")),
      "Expected superseding Global Library amendment warning when Global is enabled"
    );

    // (B) With Global DISABLED: NO Global cross-reference expansion and NO Global amendment warning!
    const crossResOff = await orchestrateDeepPersianResearch({
      query: "شرایط اجرایی پروژه کیان در ماده ۳ چیست؟",
      docs: corpusOff.readyDocs,
      ragConfig: AIR_GAPPED_RAG,
      mode: "grounded",
      airGapped: true,
    });
    assert.equal(crossResOff.abstained, false);
    assert.equal(
      crossResOff.citations.some((c) => c.sourceOrigin === "global"),
      false,
      "Global Library citations must NEVER leak when disabled"
    );
    assert.equal(crossResOff.amendmentWarnings.length, 0);

    // (C) Deterministic Math sums Workspace (100M) + Global (250M) = 350M when enabled, and ONLY 100M when disabled!
    const mathQuery = "مجموع کل مبلغ پرداخت پروژه کیان به ریال چقدر است؟";
    const mathOn = await orchestrateDeepPersianResearch({
      query: mathQuery,
      docs: corpusOn.readyDocs,
      ragConfig: AIR_GAPPED_RAG,
      mode: "grounded",
      airGapped: true,
    });
    assert.ok(mathOn.mathComputations.length >= 1);
    assert.equal(mathOn.mathComputations[0].resultValue, 350_000_000);

    const mathOff = await orchestrateDeepPersianResearch({
      query: mathQuery,
      docs: corpusOff.readyDocs,
      ragConfig: AIR_GAPPED_RAG,
      mode: "grounded",
      airGapped: true,
    });
    assert.ok(mathOff.mathComputations.length >= 1);
    assert.equal(mathOff.mathComputations[0].resultValue, 100_000_000);
  });

  it("5. @mention Folder & Exact mentionedDocIds Scoping (incl. Global subtree preservation & out-of-scope abstention)", async () => {
    const wsFolders: FolderItem[] = [
      { id: "ws-f-root", name: "اسناد محلی", parentId: null },
    ];
    const globalFolders: FolderItem[] = [
      { id: "gf-parent", name: "فنی", parentId: null },
      { id: "gf-child", name: "معماری ابری", parentId: "gf-parent" },
      { id: "gf-other", name: "بازاریابی", parentId: null },
    ];

    const docShortTitle = makeDoc({
      id: "doc-short",
      title: "قرارداد.md",
      folderId: "ws-f-root",
      folders: wsFolders,
      origin: "workspace",
      rawText:
        "## ماده ۱ — موضوع قرارداد\nسقف تعهد مالی قرارداد کوتاه معادل ۵۰۰ میلیون ریال است.",
    });
    const docLongTitle = makeDoc({
      id: "doc-long",
      title: "قرارداد پیمانکاری توسعه.md",
      folderId: "ws-f-root",
      folders: wsFolders,
      origin: "workspace",
      rawText:
        "## ماده ۱ — موضوع قرارداد پیمانکاری\nسقف تعهد مالی قرارداد پیمانکاری توسعه معادل ۹ میلیارد ریال است.",
    });
    const docGlobalCloud = makeDoc({
      id: "g-doc-cloud",
      title: "معماری کوبرنتیز.md",
      folderId: "gf-child",
      folders: globalFolders,
      origin: "global",
      rawText:
        "## کلاستر پردازشی\nتمامی سرویس‌های میکروسرویس در کلاستر ایزوله با ۳ گره پشتیبان مستقر می‌شوند.",
    });
    const docGlobalMkt = makeDoc({
      id: "g-doc-mkt",
      title: "برنامه کمپین.md",
      folderId: "gf-other",
      folders: globalFolders,
      origin: "global",
      rawText:
        "## کمپین تبلیغاتی\nکلاستر تبلیغاتی در شبکه‌های اجتماعی با بودجه ۲۰۰ میلیون تومان اجرا می‌شود.",
    });

    const allDocs = [docShortTitle, docLongTitle, docGlobalCloud, docGlobalMkt];

    // (A) @mention exact doc by mentionedDocIds disambiguates "قرارداد" vs "قرارداد پیمانکاری توسعه"
    const resExactId = await postResearch(
      makeJsonRequest("http://localhost:3000/api/research", {
        query: "سقف تعهد مالی چقدر است؟",
        mode: "grounded",
        thinkingEnabled: false,
        useRemoteModel: false,
        airGapped: true,
        mentionedDocIds: ["doc-short"],
        mentionedDocTitles: ["قرارداد"],
        folders: [...wsFolders, ...globalFolders],
        documents: allDocs,
        ragConfig: AIR_GAPPED_RAG,
      })
    );
    const jsonExactId = await resExactId.json();
    assert.equal(jsonExactId.abstained, false);
    assert.ok(jsonExactId.citations.every((c: { documentId: string }) => c.documentId === "doc-short"));

    // (B) @mention Global parent folder "gf-parent" includes nested child "gf-child" and excludes "gf-other"
    const resFolder = await postResearch(
      makeJsonRequest("http://localhost:3000/api/research", {
        query: "کلاستر چگونه مستقر می‌شود؟",
        mode: "grounded",
        thinkingEnabled: false,
        useRemoteModel: false,
        airGapped: true,
        mentionedFolderIds: ["gf-parent"],
        folders: [...wsFolders, ...globalFolders],
        documents: allDocs,
        ragConfig: AIR_GAPPED_RAG,
      })
    );
    const jsonFolder = await resFolder.json();
    assert.equal(jsonFolder.abstained, false);
    assert.ok(jsonFolder.citations.every((c: { documentId: string }) => c.documentId === "g-doc-cloud"));
    assert.equal(jsonFolder.citations[0].folderPath, "فنی / معماری ابری");

    // (C) Partial body.folders (only wsFolders sent) MUST NOT wipe Global doc's folderId/folderPath!
    const resPartialFolders = await postResearch(
      makeJsonRequest("http://localhost:3000/api/research", {
        query: "تعداد گره‌های پشتیبان کلاستر کوبرنتیز چقدر است؟",
        mode: "grounded",
        thinkingEnabled: false,
        useRemoteModel: false,
        airGapped: true,
        folders: wsFolders, // Intentionally omits globalFolders
        documents: allDocs,
        ragConfig: AIR_GAPPED_RAG,
      })
    );
    const jsonPartial = await resPartialFolders.json();
    assert.equal(jsonPartial.abstained, false);
    assert.equal(jsonPartial.citations[0].documentId, "g-doc-cloud");
    assert.equal(jsonPartial.citations[0].folderPath, "فنی / معماری ابری");

    // (D) @mention a doc ID that is NOT in the active corpus -> MUST abstain instead of silently searching all docs!
    const resOutOfScope = await postResearch(
      makeJsonRequest("http://localhost:3000/api/research", {
        query: "سقف تعهد مالی چقدر است؟",
        mode: "grounded",
        thinkingEnabled: false,
        useRemoteModel: false,
        airGapped: true,
        mentionedDocIds: ["g-excluded-nonexistent"],
        mentionedDocTitles: ["سند خارج از دامنه"],
        folders: wsFolders,
        documents: [docShortTitle, docLongTitle],
        ragConfig: AIR_GAPPED_RAG,
      })
    );
    const jsonOutOfScope = await resOutOfScope.json();
    assert.equal(jsonOutOfScope.abstained, true);
    assert.equal(jsonOutOfScope.citations.length, 0);
  });

  it("6. Folder Rename, Move, and Delete (move_up & cascade) sync chunk.headingPath while keeping chunk.text 100% immutable (Zero-Norm)", () => {
    const folders: FolderItem[] = [
      { id: "f-old", name: "دپارتمان قدیم", parentId: null },
      { id: "f-sub", name: "زیرشاخه حقوقی", parentId: "f-old" },
      { id: "f-other", name: "بایگانی جدید", parentId: null },
    ];

    // Includes Arabic ي / ك and ZWNJ to verify Zero-Normalization invariance
    const rawText =
      "## ماده ۱ — شرایط كاري و محرمانگي\nقرارداد‌نامه اصلي شركت در تاريخ ۱۴۰۴/۰۱/۰۵ امضا شد.";
    const doc = makeDoc({
      id: "doc-zn",
      title: "سند محرمانه.md",
      folderId: "f-sub",
      folders,
      origin: "workspace",
      rawText,
    });
    const originalChunkTexts = doc.chunks.map((c) => c.text);
    assert.equal(doc.folderPath, "دپارتمان قدیم / زیرشاخه حقوقی");
    assert.ok(doc.chunks[0].headingPath?.startsWith("دپارتمان قدیم / زیرشاخه حقوقی / "));

    // (A) Rename parent folder "دپارتمان قدیم" -> "دپارتمان نوین"
    const renameRes = validateAndUpdateFolder(folders, {
      folderId: "f-old",
      name: "دپارتمان نوین",
    });
    assert.equal(renameRes.ok, true);
    if (!renameRes.ok) throw new Error("rename failed");
    const [afterRename] = refreshDocumentFolderPaths([doc], renameRes.data.folders);

    assert.equal(afterRename.folderPath, "دپارتمان نوین / زیرشاخه حقوقی");
    assert.ok(
      afterRename.chunks[0].headingPath?.startsWith("دپارتمان نوین / زیرشاخه حقوقی / ")
    );
    assert.equal(afterRename.chunks[0].headingPath?.includes("دپارتمان قدیم"), false);
    assert.deepEqual(
      afterRename.chunks.map((c) => c.text),
      originalChunkTexts,
      "Zero-Norm invariant violated: chunk.text must NEVER mutate on folder rename"
    );

    // (B) Move document to root (folderId: null) -> strips leading folder prefix from headingPath
    const [afterRootMove] = refreshDocumentFolderPaths(
      [{ ...afterRename, folderId: null }],
      renameRes.data.folders
    );
    assert.equal(afterRootMove.folderPath, undefined);
    assert.equal(afterRootMove.chunks[0].headingPath?.startsWith("سند محرمانه.md"), true);
    assert.deepEqual(
      afterRootMove.chunks.map((c) => c.text),
      originalChunkTexts
    );

    // (C) deleteFolderWithMode("move_up") preserves doc and promotes path to parent
    const baseScope: SourceScope = {
      all: true,
      folderIds: [],
      excludedFolderIds: [],
      documentIds: [],
      excludedDocumentIds: [],
    };
    const moveUp = deleteFolderWithMode(
      renameRes.data.folders,
      [afterRename],
      baseScope,
      "f-sub",
      "move_up"
    );
    assert.equal(moveUp.ok, true);
    if (!moveUp.ok) throw new Error("move_up failed");
    assert.equal(moveUp.data.documents.length, 1);
    assert.equal(moveUp.data.documents[0].folderId, "f-old");
    assert.equal(moveUp.data.documents[0].folderPath, "دپارتمان نوین");
    assert.ok(
      moveUp.data.documents[0].chunks[0].headingPath?.startsWith("دپارتمان نوین / ")
    );

    // (D) deleteFolderWithMode("cascade") removes folder & contained docs cleanly from docs and scope
    const cascade = deleteFolderWithMode(
      renameRes.data.folders,
      [afterRename],
      {
        all: false,
        folderIds: ["f-old"],
        excludedFolderIds: [],
        documentIds: ["doc-zn"],
        excludedDocumentIds: [],
      },
      "f-old",
      "cascade"
    );
    assert.equal(cascade.ok, true);
    if (!cascade.ok) throw new Error("cascade failed");
    assert.equal(cascade.data.documents.length, 0);
    assert.equal(cascade.data.scope.folderIds.length, 0);
    assert.equal(cascade.data.scope.documentIds.length, 0);
  });

  it("7. Security Questionnaire & Studio Artifacts respect Global Toggle & never fabricate fake citations", async () => {
    const wsDoc = makeDoc({
      id: "ws-cooking",
      title: "برنامه ناهار اداری.md",
      origin: "workspace",
      rawText: "## منوی هفتگی\nشنبه زرشک‌پلو و یکشنبه قورمه‌سبزی سرو می‌شود.",
    });
    const globalSecDoc = makeDoc({
      id: "g-sec-iso",
      title: "گواهی امنیت ISO27001.md",
      origin: "global",
      rawText:
        "## رمزنگاری کلیدهای سخت‌افزاری HSM\nتمامی کلیدهای رمزنگاری با استاندارد AES-256-GCM و ماژول HSM محافظت می‌شوند.",
    });
    const trashedSecDoc = makeDoc({
      id: "g-sec-trashed",
      title: "سند حذف‌شده امنیت.md",
      origin: "global",
      deletedAt: "2026-12-10T00:00:00.000Z",
      rawText: "## رمزنگاری کلیدهای سخت‌افزاری HSM\nپشتیبان‌گیری رمزنگاری‌شده.",
    });

    const rows: QuestionnaireRow[] = [
      {
        id: "q-1",
        question: "آیا رمزنگاری کلیدهای سخت‌افزاری HSM با AES-256-GCM فعال است؟",
        answer: "نیاز به بررسی",
        quote: "",
        sourceTitle: "",
        confidence: "نیاز به بازبینی",
        needsReview: true,
        confirmed: false,
      },
    ];

    // (A) Global ENABLED -> POST /api/jobs/questionnaire answers accurately from Global doc
    const qResOn = await postQuestionnaire(
      makeJsonRequest("http://localhost:3000/api/jobs/questionnaire", {
        rows,
        documents: [wsDoc, globalSecDoc],
      })
    );
    const qJsonOn = await qResOn.json();
    assert.equal(qResOn.status, 200);
    assert.equal(qJsonOn.rows[0].answer, "بله");
    assert.equal(qJsonOn.rows[0].sourceTitle, "گواهی امنیت ISO27001.md");
    assert.equal(qJsonOn.rows[0].needsReview, false);

    // (B) Global DISABLED (only unrelated wsDoc + soft-deleted trashedSecDoc sent)
    // MUST return "نیاز به بررسی" with EMPTY quote & sourceTitle (no fake fallback citation!)
    const qResOff = await postQuestionnaire(
      makeJsonRequest("http://localhost:3000/api/jobs/questionnaire", {
        rows,
        documents: [wsDoc, trashedSecDoc],
      })
    );
    const qJsonOff = await qResOff.json();
    assert.equal(qResOff.status, 200);
    assert.equal(qJsonOff.rows[0].answer, "نیاز به بررسی");
    assert.equal(qJsonOff.rows[0].needsReview, true);
    assert.equal(qJsonOff.rows[0].quote, "");
    assert.equal(qJsonOff.rows[0].sourceTitle, "");

    // Also verify pure runSecurityQuestionnaire directly
    const pureOff = runSecurityQuestionnaire(rows, [wsDoc, trashedSecDoc]);
    assert.equal(pureOff[0].quote, "");
    assert.equal(pureOff[0].sourceTitle, "");

    // (C) Studio Artifacts (/api/artifacts) respects Global docs and strips deletedAt docs
    const artResOn = await postArtifacts(
      makeJsonRequest("http://localhost:3000/api/artifacts", {
        kind: "summary",
        title: "خلاصه امنیتی",
        documents: [wsDoc, globalSecDoc, trashedSecDoc],
      })
    );
    const artJsonOn = await artResOn.json();
    assert.equal(artResOn.status, 200);
    assert.equal(artJsonOn.artifact.sourceCount, 2); // wsDoc + globalSecDoc (trashedSecDoc stripped!)
  });

  it("8. Multi-Workspace Isolation + Shared Global Library + Unified Active-Index Vector Retrieval", async () => {
    const globalFolders: FolderItem[] = [
      { id: "gf-legal", name: "حقوقی", parentId: null },
      { id: "gf-fin", name: "مالی", parentId: null },
    ];

    const vecLegal = Array.from({ length: 64 }, (_, i) => (i === 0 ? 1 : 0));
    const vecFin = Array.from({ length: 64 }, (_, i) => (i === 1 ? 1 : 0));
    const vecWs = Array.from({ length: 64 }, (_, i) => (i === 2 ? 1 : 0));
    const activeIndexId = "idx-unified-64";
    const retiredIndexId = "idx-retired-old";

    const gLegal = makeDoc({
      id: "g-legal",
      title: "سیاست انطباق حقوقی.md",
      folderId: "gf-legal",
      folders: globalFolders,
      origin: "global",
      embedding: vecLegal,
      embeddingIndexId: activeIndexId,
      rawText: "## انطباق حقوقی\nماده ۲۱ قانون تجارت الکترونیکی لازم‌الاجرا است.",
    });
    const gFin = makeDoc({
      id: "g-fin",
      title: "گزارش بودجه کلان.md",
      folderId: "gf-fin",
      folders: globalFolders,
      origin: "global",
      embedding: vecFin,
      embeddingIndexId: activeIndexId,
      rawText: "## بودجه سالانه\nبودجه کلان سازمان برای سال ۱۴۰۴ تصویب شد.",
    });
    const wsLocalRetired = makeDoc({
      id: "ws-retired",
      title: "پیش‌نویس قدیمی.md",
      origin: "workspace",
      embedding: vecLegal, // Same vector as query, but on RETIRED index -> must be ignored for vector score!
      embeddingIndexId: retiredIndexId,
      rawText: "## یادداشت متفرقه\nمتن غیرمرتبط با پرسش.",
    });
    const wsLocalActive = makeDoc({
      id: "ws-active",
      title: "گزارش محلی فضای ج.md",
      origin: "workspace",
      embedding: vecWs,
      embeddingIndexId: activeIndexId,
      rawText: "## عملیات محلی\nتجهیزات شبکه محلی نصب و راه‌اندازی شد.",
    });

    const globalState = makeGlobalState({
      folders: globalFolders,
      documents: [gLegal, gFin],
    });

    // Verify buildChunkEmbeddingInput includes folderPath for semantic directory search
    const embInput = buildChunkEmbeddingInput(
      gLegal.chunks[0],
      gLegal.title,
      undefined,
      gLegal.folderPath
    );
    assert.ok(embInput.includes("حقوقی"));

    const wsA = makeWorkspace({
      id: "ws-A",
      name: "فضای الف (سراسری کامل)",
      folders: [],
      documents: [wsLocalActive],
      globalEnabled: true,
    });
    const wsB = makeWorkspace({
      id: "ws-B",
      name: "فضای ب (سراسری خاموش)",
      folders: [],
      documents: [wsLocalActive],
      globalEnabled: false,
    });
    const wsC = makeWorkspace({
      id: "ws-C",
      name: "فضای ج (فقط پوشه حقوقی سراسری)",
      folders: [],
      documents: [wsLocalActive, wsLocalRetired],
      globalEnabled: true,
      globalScope: {
        all: false,
        folderIds: ["gf-legal"],
        excludedFolderIds: [],
        documentIds: [],
        excludedDocumentIds: [],
      },
    });

    const corpusA = resolveEffectiveKnowledgeCorpus({ workspace: wsA, globalLibrary: globalState });
    const corpusB = resolveEffectiveKnowledgeCorpus({ workspace: wsB, globalLibrary: globalState });
    const corpusC = resolveEffectiveKnowledgeCorpus({ workspace: wsC, globalLibrary: globalState });

    assert.deepEqual(corpusA.globalReadyDocs.map((d) => d.id).sort(), ["g-fin", "g-legal"]);
    assert.equal(corpusB.globalReadyDocs.length, 0);
    assert.deepEqual(corpusC.globalReadyDocs.map((d) => d.id), ["g-legal"]);

    // Run unified hybrid vector retrieval on Workspace C with active index
    const unifiedRagConfig: PersianRagConfig = {
      ...AIR_GAPPED_RAG,
      embeddingIndexes: [
        {
          id: activeIndexId,
          label: "ایندکس یکپارچه ۶۴",
          runnerKind: "gemini_api",
          baseUrl: "",
          modelId: "gemini-embedding-2",
          dimensions: 64,
          sendDimensionsParam: true,
          cosineFloor: 0.25,
          semanticWeight: 0.7,
          maxTokens: 2048,
          state: "active",
          createdAt: new Date().toISOString(),
          chunkCount: 3,
        },
      ],
    };

    const hybrid = await retrieveHybridPersian({
      query: "انطباق قانونی",
      queryPlan: {
        semanticQuery: "انطباق قانونی",
        lexicalVariants: ["انطباق قانونی"],
        queryIntent: "general",
        dynamicSemanticWeight: 0.7,
        usedLlm: false,
        latencyMs: 0,
      },
      docs: corpusC.readyDocs,
      config: unifiedRagConfig,
      airGapped: true,
      allowOnDemandEmbedding: false,
      precomputedQueryEmbedding: vecLegal,
    });

    assert.equal(hybrid.usedVectors, true);
    assert.ok(hybrid.citations.length >= 1);
    assert.equal(hybrid.citations[0].documentId, "g-legal");
    assert.equal(hybrid.citations[0].sourceOrigin, "global");
    assert.ok((hybrid.citations[0].semanticScore ?? 0) > 0.9);
    // Ensure retired-index doc never gets semantic vector match on activeIndexId
    const retiredHit = hybrid.citations.find((h) => h.documentId === "ws-retired");
    assert.ok(!retiredHit || (retiredHit.semanticScore ?? 0) === 0);
  });

  it("9. Real POST /api/rag/ingest (JSON with Jalali-dated title + Multipart binary) into Global nested folders, policy rejections & immediate POST /api/research", async () => {
    const globalFolders: FolderItem[] = [
      { id: "gf-parent", name: "مالی و بودجه", parentId: null, allowUploads: true },
      { id: "gf-child", name: "سال ۱۴۰۴", parentId: "gf-parent", allowUploads: true },
      {
        id: "gf-readonly",
        name: "بایگانی قفل‌شده",
        parentId: null,
        allowUploads: true,
        policy: { allowUploads: true, readOnly: true, preventDelete: true },
      },
      {
        id: "gf-pdf-only",
        name: "فقط پی‌دی‌اف",
        parentId: null,
        allowUploads: true,
        policy: { allowUploads: true, allowedFormats: ["pdf"] },
      },
    ];

    // (A) JSON ingest with Jalali date slash in title ("گزارش مالی ۱۴۰۴/۰۲/۱۵") into Global child folder
    const jsonIngestRes = await postIngest(
      makeJsonRequest("http://localhost:3000/api/rag/ingest", {
        action: "ingest_document",
        title: "گزارش مالی ۱۴۰۴/۰۲/۱۵",
        format: "note",
        rawText:
          "## بخش ۱ — تخصیص اعتبار ارزی\nسقف اعتبار پروژه زاگرس در تاریخ ۱۴۰۴/۰۲/۱۵ مبلغ ۴۵۰ میلیون تومان تعیین شد.",
        folderId: "gf-child",
        folders: globalFolders,
        isGlobal: true,
        ragConfig: AIR_GAPPED_RAG,
        airGapped: true,
      })
    );
    assert.equal(jsonIngestRes.status, 200);
    const jsonIngestBody = await jsonIngestRes.json();
    const ingestedGlobalNote: SourceDocument = jsonIngestBody.document;
    assert.equal(ingestedGlobalNote.origin, "global");
    assert.equal(ingestedGlobalNote.originLabel, "مخزن سراسری");
    assert.equal(ingestedGlobalNote.folderId, "gf-child");
    assert.equal(ingestedGlobalNote.folderPath, "مالی و بودجه / سال ۱۴۰۴");
    assert.ok(
      ingestedGlobalNote.chunks[0].headingPath?.startsWith("مالی و بودجه / سال ۱۴۰۴ / ")
    );

    // (B) Multipart binary upload (.md) into Global nested folder
    const form = new FormData();
    const mdBytes = new TextEncoder().encode(
      "## ماده ۴ — استاندارد کلید امنیتی\nچرخش خودکار کلیدهای رمزنگاری هر ۹۰ روز در سامانه سپهر الزامی است."
    );
    form.append("file", new File([mdBytes], "security-policy.md", { type: "text/markdown" }));
    form.append("title", "سیاست کلید سپهر.md");
    form.append("folderId", "gf-child");
    form.append("folders", JSON.stringify(globalFolders));
    form.append("isGlobal", "true");
    form.append("airGapped", "true");
    form.append("ragConfig", JSON.stringify(AIR_GAPPED_RAG));

    const binRes = await postIngest(
      new NextRequest("http://localhost:3000/api/rag/ingest", {
        method: "POST",
        body: form,
      })
    );
    assert.equal(binRes.status, 200);
    const binBody = await binRes.json();
    const ingestedBinDoc: SourceDocument = binBody.document;
    assert.equal(ingestedBinDoc.origin, "global");
    assert.equal(ingestedBinDoc.folderPath, "مالی و بودجه / سال ۱۴۰۴");
    assert.ok(ingestedBinDoc.contentSha256 && ingestedBinDoc.contentSha256.length === 64);

    // (C) Immediate query via POST /api/research finds both newly ingested Global docs with exact folderPath & origin
    const researchRes = await postResearch(
      makeJsonRequest("http://localhost:3000/api/research", {
        query: "دوره چرخش خودکار کلیدهای رمزنگاری در سامانه سپهر چند روز است؟",
        mode: "grounded",
        thinkingEnabled: false,
        useRemoteModel: false,
        airGapped: true,
        folders: globalFolders,
        documents: [ingestedGlobalNote, ingestedBinDoc],
        ragConfig: AIR_GAPPED_RAG,
      })
    );
    assert.equal(researchRes.status, 200);
    const researchJson = await researchRes.json();
    assert.equal(researchJson.abstained, false);
    assert.equal(researchJson.citations[0].documentId, ingestedBinDoc.id);
    assert.equal(researchJson.citations[0].sourceOrigin, "global");
    assert.equal(researchJson.citations[0].folderPath, "مالی و بودجه / سال ۱۴۰۴");

    // (D) Rejections: Read-Only folder (403), Format-Restricted folder (415), and Root path-traversal filename (400)
    const roRes = await postIngest(
      makeJsonRequest("http://localhost:3000/api/rag/ingest", {
        action: "ingest_document",
        title: "تلاش غیرمجاز",
        format: "note",
        rawText: "متن آزمایشی برای پوشه فقط‌خواندنی.",
        folderId: "gf-readonly",
        folders: globalFolders,
        isGlobal: true,
        ragConfig: AIR_GAPPED_RAG,
        airGapped: true,
      })
    );
    assert.equal(roRes.status, 403);

    const fmtRes = await postIngest(
      makeJsonRequest("http://localhost:3000/api/rag/ingest", {
        action: "ingest_document",
        title: "یادداشت متنی",
        format: "note",
        rawText: "متن آزمایشی برای پوشه مخصوص پی‌دی‌اف.",
        folderId: "gf-pdf-only",
        folders: globalFolders,
        isGlobal: true,
        ragConfig: AIR_GAPPED_RAG,
        airGapped: true,
      })
    );
    assert.equal(fmtRes.status, 415);

    const traversalForm = new FormData();
    traversalForm.append(
      "file",
      new File([new TextEncoder().encode("test")], "..\\secret.md", {
        type: "text/markdown",
      })
    );
    traversalForm.append("airGapped", "true");
    traversalForm.append("ragConfig", JSON.stringify(AIR_GAPPED_RAG));
    const traversalRes = await postIngest(
      new NextRequest("http://localhost:3000/api/rag/ingest", {
        method: "POST",
        body: traversalForm,
      })
    );
    assert.equal(traversalRes.status, 400);
  });

  it("10. Defense-in-Depth: Direct retrieveHybridPersian, orchestrateDeepPersianResearch, and executeDeterministicMath ignore soft-deleted (deletedAt) docs", async () => {
    const activeDoc = makeDoc({
      id: "doc-live-fin",
      title: "گزارش فعال مالی.md",
      origin: "workspace",
      rawText: [
        "## جدول درآمد فعال",
        "| ردیف | عنوان | مبلغ (ریال) |",
        "| --- | --- | --- |",
        "| ۱ | فروش فصل بهار | 80,000,000 |",
      ].join("\n"),
    });
    const trashedDoc = makeDoc({
      id: "doc-trashed-fin",
      title: "گزارش حذف‌شده مالی.md",
      origin: "global",
      deletedAt: "2026-12-14T00:00:00.000Z",
      rawText: [
        "## جدول درآمد حذف‌شده",
        "| ردیف | عنوان | مبلغ (ریال) |",
        "| --- | --- | --- |",
        "| ۱ | فروش فصل تابستان محرمانه | 500,000,000 |",
      ].join("\n"),
    });

    // Direct retrieveHybridPersian bypassing sanitizeSourceDocuments
    const hybrid = await retrieveHybridPersian({
      query: "فروش فصل تابستان محرمانه چقدر است؟",
      queryPlan: {
        semanticQuery: "فروش فصل تابستان محرمانه چقدر است؟",
        lexicalVariants: ["فروش", "تابستان", "محرمانه"],
        queryIntent: "general",
        dynamicSemanticWeight: 0,
        usedLlm: false,
        latencyMs: 0,
      },
      docs: [trashedDoc],
      config: AIR_GAPPED_RAG,
      airGapped: true,
    });
    assert.equal(hybrid.abstained, true);
    assert.equal(hybrid.citations.length, 0);

    // Direct executeDeterministicMath bypassing sanitizeSourceDocuments
    const math = executeDeterministicMath({
      query: "مجموع کل مبلغ فروش به ریال چقدر است؟",
      docs: [activeDoc, trashedDoc],
    });
    assert.equal(math.length, 1);
    assert.equal(math[0].resultValue, 80_000_000);

    // Direct orchestrateDeepPersianResearch bypassing sanitizeSourceDocuments
    const orch = await orchestrateDeepPersianResearch({
      query: "مجموع کل مبلغ فروش به ریال چقدر است؟",
      docs: [activeDoc, trashedDoc],
      ragConfig: AIR_GAPPED_RAG,
      mode: "grounded",
      airGapped: true,
    });
    assert.equal(
      orch.citations.some((c) => c.documentId === "doc-trashed-fin"),
      false
    );
    assert.equal(orch.mathComputations[0]?.resultValue, 80_000_000);
  });

  it("11. Document Rename Metadata Sync (Zero-Norm) & Global-to-Workspace Transform Folder Isolation", () => {
    const globalFolders: FolderItem[] = [
      { id: "gf-finance", name: "مالی سراسری", parentId: null },
    ];
    const originalRawText = [
      "## ماده ۱ — بودجه كاري شركت",
      "| ردیف | بخش | مبلغ (ریال) |",
      "| --- | --- | --- |",
      "| ۱ | زیرساخت | 120,000,000 |",
    ].join("\n");

    const globalDoc = makeDoc({
      id: "g-doc-rename",
      title: "بودجه قدیم.md",
      folderId: "gf-finance",
      folders: globalFolders,
      origin: "global",
      rawText: originalRawText,
    });
    const originalTexts = globalDoc.chunks.map((c) => c.text);

    const renamed = renameDocumentMetadata(globalDoc, "بودجه نهایی ۱۴۰۴.md");
    assert.equal(renamed.title, "بودجه نهایی ۱۴۰۴.md");
    assert.ok(
      renamed.chunks[0].headingPath?.startsWith("مالی سراسری / بودجه نهایی ۱۴۰۴.md"),
      `Expected synced headingPath, got: ${renamed.chunks[0].headingPath}`
    );
    assert.ok(
      renamed.extractedTables?.every((t) => t.documentTitle === "بودجه نهایی ۱۴۰۴.md")
    );
    assert.ok(
      renamed.extractedFacts?.every((f) => f.documentTitle === "بودجه نهایی ۱۴۰۴.md")
    );
    // Zero-Normalization invariant: chunk.text MUST remain 100% untouched
    assert.deepEqual(
      renamed.chunks.map((c) => c.text),
      originalTexts
    );

    // Transforming a Global Library doc inside a Workspace MUST NOT copy Global folderId onto the workspace copy
    const transformed = createTransformedDocument("pdf-watermark", [renamed]);
    assert.equal(transformed.origin, "workspace");
    assert.equal(transformed.folderId, null);
    assert.equal(transformed.folderPath, undefined);
  });

  it("12. Web-Import Folder Policy accepts Jalali-dated titles and enforces upload-disabled / read-only directories", async () => {
    const folders: FolderItem[] = [
      { id: "gf-open", name: "منابع وب باز", parentId: null, allowUploads: true },
      {
        id: "gf-locked",
        name: "بایگانی وب قفل",
        parentId: null,
        allowUploads: false,
      },
    ];

    // (A) Locked folder rejects web import with 403 even before air-gap check
    const lockedRes = await postWebImport(
      makeJsonRequest("http://localhost:3000/api/documents/web-import", {
        url: "https://example.com/report",
        title: "گزارش وب ۱۴۰۴/۰۳/۱۰",
        folderId: "gf-locked",
        folders,
        airGapped: true,
      })
    );
    assert.equal(lockedRes.status, 403);
    const lockedJson = await lockedRes.json();
    assert.equal(lockedJson.code, "DIRECTORY_UPLOAD_DISABLED");

    // (B) Open folder with Jalali slash in title passes folder policy (reaches air-gap 403, NOT 400 INVALID_FILENAME!)
    const openRes = await postWebImport(
      makeJsonRequest("http://localhost:3000/api/documents/web-import", {
        url: "https://example.com/report",
        title: "گزارش وب ۱۴۰۴/۰۳/۱۰",
        folderId: "gf-open",
        folders,
        airGapped: true,
      })
    );
    assert.equal(openRes.status, 403);
    const openJson = await openRes.json();
    assert.notEqual(openJson.code, "INVALID_FILENAME");
    assert.ok(String(openJson.error).includes("آفلاین"));
  });
});
