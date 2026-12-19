import test from "node:test";
import assert from "node:assert/strict";
import { INITIAL_PERSIAN_RAG_CONFIG } from "../seed-data";
import type { SourceDocument } from "../types";
import { sanitizeRagConfig, sanitizeSourceDocuments } from "./config-sanitizer";
import {
  rebindDocumentIds,
  reconstructDocumentFullText,
} from "./document-id-rebinder";
import { extractTablesFromMarkdown } from "./fact-math-engine";
import { retrieveHybridPersian } from "./hybrid-retriever";
import { planPersianQuery } from "./query-planner";
import {
  applySectionMetadataToChildrenAndRollup,
  buildDeterministicSectionMetadata,
  extractAllSectionSchemas,
} from "./schema-extractor";
import { chunkDocumentUnified } from "./unified-chunker";

test("rebindDocumentIds keeps sections, childChunkIds, parentSectionId, and tables 100% consistent", () => {
  const doc: SourceDocument = {
    id: "server-doc-1",
    title: "قرارداد نمونه",
    format: "markdown",
    folderId: null,
    status: "ready",
    sizeBytes: 2048,
    updatedAt: "هم‌اکنون",
    summary: "خلاصه",
    sections: [
      {
        id: "server-doc-1-sec-1",
        documentId: "server-doc-1",
        position: 0,
        title: "ماده ۱",
        headingPath: "قرارداد نمونه > ماده ۱",
        text: "متن ماده ۱ بدون تغییر ي و ك",
        startLine: 1,
        endLine: 4,
        childChunkIds: ["server-doc-1-ch-1", "server-doc-1-ch-2"],
        tokenEstimate: 80,
        domains: ["legal"],
        sectionSummary: "خلاصه ماده ۱",
        extractionSource: "deterministic_fallback",
      },
    ],
    chunks: [
      {
        id: "server-doc-1-ch-1",
        position: 0,
        parentSectionId: "server-doc-1-sec-1",
        section: "ماده ۱",
        pageLabel: "خط ۱",
        text: "بخش اول ي و ك",
      },
      {
        id: "server-doc-1-ch-2",
        position: 1,
        parentSectionId: "server-doc-1-sec-1",
        section: "ماده ۱",
        pageLabel: "خط ۲",
        text: "بخش دوم",
      },
    ],
    extractedTables: [
      {
        id: "tbl-1",
        documentId: "server-doc-1",
        documentTitle: "قرارداد نمونه",
        parentSectionId: "server-doc-1-sec-1",
        headers: ["شرح", "مبلغ"],
        rows: [{ شرح: "جریمه", مبلغ: "۱۰۰" }],
        rowCount: 1,
      },
    ],
    extractedFacts: [
      {
        id: "fact-1",
        documentId: "server-doc-1",
        documentTitle: "قرارداد نمونه",
        metric: "جریمه",
        numericValue: 100,
        rawValueText: "۱۰۰",
      },
    ],
  };

  // Mode A: In-place docId swap (placeholder replacement)
  const swapped = rebindDocumentIds(doc, "local-placeholder-9");
  assert.equal(swapped.id, "local-placeholder-9");
  assert.equal(swapped.sections?.[0].documentId, "local-placeholder-9");
  assert.equal(swapped.extractedTables?.[0].documentId, "local-placeholder-9");
  assert.equal(swapped.extractedFacts?.[0].documentId, "local-placeholder-9");
  assert.equal(swapped.chunks[0].parentSectionId, swapped.sections?.[0].id);

  // Mode B: Full clone with idPrefix (Global Library promotion / Shared Session)
  const cloned = rebindDocumentIds(doc, "gdoc-prom-55", {
    idPrefix: "gdoc-prom-55",
    titleOverride: "قرارداد نمونه (سراسری)",
  });
  assert.equal(cloned.id, "gdoc-prom-55");
  assert.equal(cloned.sections?.[0].id, "gdoc-prom-55_sec_1");
  assert.equal(cloned.sections?.[0].documentId, "gdoc-prom-55");
  assert.deepEqual(cloned.sections?.[0].childChunkIds, [
    "gdoc-prom-55_c_1",
    "gdoc-prom-55_c_2",
  ]);
  assert.equal(cloned.chunks[0].parentSectionId, "gdoc-prom-55_sec_1");
  assert.equal(cloned.chunks[1].parentSectionId, "gdoc-prom-55_sec_1");
  assert.equal(cloned.extractedTables?.[0].parentSectionId, "gdoc-prom-55_sec_1");
  assert.equal(cloned.extractedTables?.[0].documentTitle, "قرارداد نمونه (سراسری)");
  // Zero-Normalization invariant
  assert.equal(cloned.chunks[0].text, "بخش اول ي و ك");
});

test("reconstructDocumentFullText joins all sections without truncating to chunk 0", () => {
  const doc: SourceDocument = {
    id: "note-1",
    title: "یادداشت بلند",
    format: "note",
    folderId: null,
    status: "ready",
    sizeBytes: 500,
    updatedAt: "هم‌اکنون",
    summary: "خلاصه کوتاه",
    sections: [
      {
        id: "s2",
        documentId: "note-1",
        position: 1,
        title: "بخش دوم",
        headingPath: "بخش دوم",
        text: "پاراگراف دوم کامل",
        startLine: 5,
        endLine: 8,
        childChunkIds: ["c2"],
        tokenEstimate: 20,
        domains: ["general"],
        sectionSummary: "",
        extractionSource: "deterministic_fallback",
      },
      {
        id: "s1",
        documentId: "note-1",
        position: 0,
        title: "بخش اول",
        headingPath: "بخش اول",
        text: "پاراگراف اول کامل",
        startLine: 1,
        endLine: 4,
        childChunkIds: ["c1"],
        tokenEstimate: 20,
        domains: ["general"],
        sectionSummary: "",
        extractionSource: "deterministic_fallback",
      },
    ],
    chunks: [
      {
        id: "c1",
        position: 0,
        section: "بخش اول",
        pageLabel: "خط ۱",
        text: "پاراگراف اول کامل",
      },
    ],
  };

  const fullText = reconstructDocumentFullText(doc);
  assert.equal(fullText, "پاراگراف اول کامل\n\nپاراگراف دوم کامل");
});

test("sanitizeRagConfig honors full 400..4000 parentMaxTokens and 160..1000 childMaxTokens ranges", () => {
  const high = sanitizeRagConfig({
    ...INITIAL_PERSIAN_RAG_CONFIG,
    parentMaxTokens: 3200,
    childMaxTokens: 850,
    privacyCloudGate: "redact_before_cloud",
  });
  assert.equal(high.parentMaxTokens, 3200);
  assert.equal(high.childMaxTokens, 850);
  assert.equal(high.privacyCloudGate, "redact_before_cloud");

  const low = sanitizeRagConfig({
    ...INITIAL_PERSIAN_RAG_CONFIG,
    parentMaxTokens: 420,
    childMaxTokens: 165,
  });
  assert.equal(low.parentMaxTokens, 420);
  assert.equal(low.childMaxTokens, 165);
});

test("sanitizeSourceDocuments preserves Markdown tables, newlines, and Arabic/Persian characters verbatim", () => {
  const verbatimTable = "| شرح | مبلغ (ريال) |\n| --- | --- |\n| فروش كالا | 1,250,000 |";
  const sanitized = sanitizeSourceDocuments([
    {
      id: "doc-z",
      title: "گزارش",
      format: "md",
      folderId: null,
      status: "ready",
      sizeBytes: 100,
      updatedAt: "هم‌اکنون",
      summary: "خلاصه",
      sections: [
        {
          id: "doc-z-sec-1",
          documentId: "doc-z",
          position: 0,
          title: "جدول",
          headingPath: "گزارش > جدول",
          text: verbatimTable,
          startLine: 1,
          endLine: 3,
          childChunkIds: ["doc-z-ch-1"],
          tokenEstimate: 30,
          domains: ["finance"],
          sectionSummary: "جدول فروش",
          extractionSource: "deterministic_fallback",
        },
      ],
      chunks: [
        {
          id: "doc-z-ch-1",
          position: 0,
          parentSectionId: "doc-z-sec-1",
          section: "جدول",
          pageLabel: "خطوط ۱ تا ۳",
          text: verbatimTable,
        },
      ],
    },
  ]);

  assert.equal(sanitized.length, 1);
  assert.equal(sanitized[0].chunks[0].text, verbatimTable);
  assert.equal(sanitized[0].sections?.[0].text, verbatimTable);
});

test("extractAllSectionSchemas preserves verbatim PHI/PII text and falls back deterministically when air-gapped", async () => {
  const phiSection = buildDeterministicSectionMetadata(
    {
      id: "doc-phi-sec-1",
      documentId: "doc-phi",
      position: 0,
      title: "نتایج آزمایش",
      headingPath: "پرونده پزشکی > نتایج آزمایش",
      text: "نام بیمار: سارا رضایی | کد ملی: 0012345678 | HbA1c: 7.4% | FBS: 145 mg/dL",
      startLine: 1,
      endLine: 2,
      childChunkIds: ["doc-phi-ch-1"],
      tokenEstimate: 45,
      domains: ["health"],
      sectionSummary: "آزمایش خون",
      extractionSource: "deterministic_fallback",
    },
    "پرونده پزشکی"
  );

  const res = await extractAllSectionSchemas({
    documentTitle: "پرونده پزشکی",
    sections: [phiSection],
    utilityLlm: {
      enabled: true,
      providerKind: "gemini",
      baseUrl: "https://generativelanguage.googleapis.com",
      modelId: "gemini-4-hydrogen",
    },
    airGapped: true,
    enabled: true,
    privacyCloudGate: "redact_before_cloud",
  });

  assert.equal(res.llmExtractedCount, 0);
  assert.equal(res.sections[0].extractionSource, "deterministic_fallback");
  assert.ok(res.sections[0].sensitivityFlags?.includes("phi"));
  assert.ok(res.sections[0].sensitivityFlags?.includes("pii"));
  assert.ok(res.sections[0].text.includes("0012345678"));
});

test("chunkDocumentUnified splits oversized single-paragraph wall-of-text into multiple parent sections", async () => {
  const sentence =
    "راوی در شب بارانی از میان کوچه‌های قدیمی شهر عبور کرد و صدای ساعت برج را در سکوت مطلق شنید و به یاد نامه قدیمی افتاد. ";
  const wallOfText = Array.from({ length: 45 }, (_, i) => `جمله شماره ${i + 1}: ${sentence}`).join(
    ""
  );

  const res = await chunkDocumentUnified(wallOfText, {
    documentId: "story-wall",
    documentTitle: "داستان بلند بدون تیتر",
    parentMaxTokens: 550,
    childMaxTokens: 220,
    enableSemanticBoundarySplit: true,
  });

  assert.ok(
    res.sections.length >= 2,
    `Expected oversized wall-of-text to split into >= 2 parent sections, got ${res.sections.length}`
  );
  assert.ok(res.chunks.length >= res.sections.length);
});

test("End-to-end Unified Ingest -> Hybrid Retrieval attaches parentSectionText and boundDefinitions", async () => {
  const rawDoc = [
    "# قرارداد جامع خدمات ابری و مالی ۱۴۰۴",
    "",
    "## ماده ۱: تعاریف",
    "در این قرارداد منظور از «سقف جریمه قراردادی» عبارت است از حداکثر ۱۰ درصد مبلغ کل قرارداد پایه بدون احتساب مالیات بر ارزش افزوده.",
    "تاریخ شروع اعتبار قرارداد ۱۴۰۴/۰۱/۱۵ تعیین می‌گردد و طرفین متعهد به رعایت محرمانگی هستند.",
    "",
    "## ماده ۲: تعهدات مالی و جدول پرداخت",
    "در صورت تأخیر بیش از ۱۵ روز کاری در تحویل سامانه، محاسبه جریمه بر مبنای سقف جریمه قراردادی انجام خواهد شد و از صورت‌وضعیت کسر می‌گردد.",
    "",
    "| مرحله پرداخت | مبلغ (میلیون ریال) | سررسید |",
    "| --- | --- | --- |",
    "| پیش‌پرداخت | ۴۵۰ | ۱۴۰۴/۰۲/۰۱ |",
    "| تحویل نهایی | ۱,۵۵۰ | ۱۴۰۴/۰۶/۳۰ |",
    "",
    "پیمانکار موظف است گزارش مالی هر فصل را با ذکر دقیق اعداد و ارقام ارائه دهد تا سقف جریمه قراردادی قابل ممیزی باشد.",
  ].join("\n");

  const chunked = await chunkDocumentUnified(rawDoc, {
    documentId: "doc-e2e-1",
    documentTitle: "قرارداد جامع خدمات ابری و مالی ۱۴۰۴",
    parentMaxTokens: 450,
    childMaxTokens: 180,
  });

  const enrichedSections = chunked.sections.map((s) =>
    buildDeterministicSectionMetadata(s, "قرارداد جامع خدمات ابری و مالی ۱۴۰۴")
  );
  const rollup = applySectionMetadataToChildrenAndRollup({
    sections: enrichedSections,
    chunks: chunked.chunks,
    documentTitle: "قرارداد جامع خدمات ابری و مالی ۱۴۰۴",
  });

  const tables = extractTablesFromMarkdown(
    rawDoc,
    "doc-e2e-1",
    "قرارداد جامع خدمات ابری و مالی ۱۴۰۴"
  );

  const doc: SourceDocument = {
    id: "doc-e2e-1",
    title: "قرارداد جامع خدمات ابری و مالی ۱۴۰۴",
    format: "markdown",
    folderId: null,
    status: "ready",
    sizeBytes: rawDoc.length,
    updatedAt: "هم‌اکنون",
    summary: "قرارداد خدمات ابری",
    sections: enrichedSections,
    chunks: rollup.chunks,
    extractedTables: tables,
    domains: rollup.domains,
    sectionCount: rollup.sectionCount,
    glossaryCount: rollup.glossaryCount,
  };

  assert.ok(rollup.glossaryCount >= 1, "Expected defined term to be extracted");
  assert.ok(rollup.domains.includes("legal"));
  assert.ok(rollup.domains.includes("finance"));

  const query = "سقف جریمه قراردادی در صورت تأخیر در تحویل سامانه چگونه محاسبه می‌شود؟";
  const queryPlan = await planPersianQuery({
    query,
    profile: "balanced",
    utilityLlm: INITIAL_PERSIAN_RAG_CONFIG.utilityLlm,
    airGapped: true,
  });

  const retrieval = await retrieveHybridPersian({
    query,
    queryPlan,
    docs: [doc],
    config: {
      ...INITIAL_PERSIAN_RAG_CONFIG,
      activeEmbeddingIndexId: "idx-lexical-only",
      embeddingIndexes: [
        {
          id: "idx-lexical-only",
          label: "واژگانی محلی",
          runnerKind: "local_lexical_fallback",
          baseUrl: "",
          modelId: "lexical",
          dimensions: 0,
          sendDimensionsParam: false,
          cosineFloor: 0.45,
          createdAt: "2026-01-01",
          status: "active",
        },
      ],
    },
    airGapped: true,
  });

  assert.equal(retrieval.abstained, false);
  assert.ok(retrieval.citations.length >= 1);
  const topHit = retrieval.citations[0];
  assert.ok(topHit.parentSectionId, "Expected parentSectionId on citation");
  assert.ok(topHit.parentSectionText, "Expected parentSectionText on citation");
  assert.ok(
    topHit.boundDefinitions?.some((d) => d.term === "سقف جریمه قراردادی"),
    "Expected document-wide defined term to be automatically bound to retrieved citation"
  );
});
