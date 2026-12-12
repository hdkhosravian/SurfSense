import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { INITIAL_PERSIAN_RAG_CONFIG } from "../seed-data";
import type { EmbeddingIndexRecord, PersianRagConfig, SourceDocument } from "../types";
import {
  sanitizeConversationHistory,
  sanitizeEmbeddingIndex,
  sanitizeRagConfig,
  sanitizeSourceDocuments,
} from "./config-sanitizer";
import { enrichChunksWithLlmContext } from "./contextual-enricher";
import {
  buildChunkEmbeddingInput,
  cosineSimilarity,
  embedTexts,
  l2Normalize,
  probeEmbeddingEndpoint,
} from "./embedder";
import {
  rescaleCosineWithFloor,
  retrieveHybridPersian,
  tokenizeUnicodeRaw,
} from "./hybrid-retriever";
import {
  createBuildingIndex,
  getActiveEmbeddingIndex,
  getVectorTableSpec,
  promoteIndexAtomically,
  reembedDocumentsForIndex,
} from "./index-lifecycle";
import {
  callConfiguredLlm,
  parseDocumentWithVisionLlm,
  parseLooseJsonObject,
} from "./llm-client";
import { runPersianEvalSuite } from "./persian-eval";
import { triagePersianDocument } from "./persian-triage";
import {
  buildFallbackQueryPlan,
  clearQueryPlanCache,
  inferIntentWithoutNormalization,
  planPersianQuery,
} from "./query-planner";
import {
  chunkPersianDocument,
  estimateMultilingualTokens,
  PERSIAN_CHUNKING_POLICY_VERSION,
} from "./structure-chunker";

const originalFetch = globalThis.fetch;

afterEach(() => {
  globalThis.fetch = originalFetch;
  clearQueryPlanCache();
});

function mockJsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

function makeUnitVector(dim: number, hotIndex: number, bias = 0): number[] {
  const vec = Array.from({ length: dim }, (_, i) => (i === hotIndex ? 1 : bias));
  return l2Normalize(vec);
}

// ─────────────────────────────────────────────────────────────────────────────
// 1. PERSIAN TRIAGE TESTS
// ─────────────────────────────────────────────────────────────────────────────
describe("persian-triage: BiDi, font corruption, and false-positive guards", () => {
  it("flags Arabic Presentation Forms (broken Persian PDF font layer)", () => {
    const broken = "ﮔﺰﺍﺭﺵ ﺁﺯﻣﺎﯾﺶ ﺧﻮﻥ ﺑﯿﻤﺎﺭ ﻭ ﻗﺮﺍﺭﺩﺍﺩ ﺧﺪﻣﺎﺕ ﭘﺰﺷﮑﯽ ﺷﻤﺎﺭﻩ ۱۲";
    const rep = triagePersianDocument(broken, "pdf");
    assert.equal(rep.passed, false);
    assert.equal(rep.recommendedStrategy, "vlm_markdown");
    assert.ok(rep.presentationFormsRatio > 0.5);
  });

  it("flags visual-order BiDi reversed Persian PDF extraction", () => {
    const reversed = "هدام ۷ دادرارق تسا خسف دوش هحفص ۴ شرازگ رامیب";
    const rep = triagePersianDocument(reversed, "pdf");
    assert.equal(rep.passed, false);
    assert.equal(rep.recommendedStrategy, "vlm_markdown");
  });

  it("does NOT false-positive on clean Persian prose containing valid word 'نامرد'", () => {
    const cleanProse =
      "در این پرونده حقوقی شاهد اظهار داشت که رفتار طرف مقابل در مذاکره بسیار نامردانه و نامرد بود اما قرارداد معتبر باقی می‌ماند.";
    const rep = triagePersianDocument(cleanProse, "pdf");
    assert.equal(rep.passed, true);
    assert.equal(rep.recommendedStrategy, "text_layer");
    assert.equal(rep.score, 100);
  });

  it("flags isolated single Persian letter sequences (broken glyph spacing)", () => {
    const isolated = "ق ر ا ر د ا د خ د م ا ت پ ز ش ک ی ب ر ا ی ب ی م ا ر";
    const rep = triagePersianDocument(isolated, "pdf");
    assert.equal(rep.passed, false);
    assert.ok(rep.isolatedCharRatio > 0.8);
  });

  it("flags U+FFFD replacement characters in extracted PDF", () => {
    const corrupted = "نتایج آزمایش بیمار: هموگلوبین \uFFFD\uFFFD\uFFFD و قند خون ناشتا ۱۳۸";
    const rep = triagePersianDocument(corrupted, "pdf");
    assert.equal(rep.replacementCharCount, 3);
    assert.ok(rep.score <= 65);
  });

  it("flags excessive BiDi override control characters alongside collapsed tables", () => {
    const controlSpam =
      "\u202E\u202E\u202E\u202E\u202E\u202Eنتایج آزمایش\nFBS   138   mg/dL\nHbA1c   6.9   %\nLDL   142   mg/dL";
    const rep = triagePersianDocument(controlSpam, "pdf");
    assert.equal(rep.passed, false);
    assert.equal(rep.recommendedStrategy, "vlm_markdown");
  });

  it("flags sparse scanned PDFs (< 30 chars) and image attachments for VLM", () => {
    const sparse = triagePersianDocument("صفحه ۱", "pdf");
    assert.equal(sparse.passed, false);
    assert.equal(sparse.recommendedStrategy, "vlm_markdown");

    const img = triagePersianDocument("متن عادی و بلند فارسی بدون مشکل نوشتاری", "markdown", {
      hasImageAttachment: true,
    });
    assert.equal(img.passed, false);
    assert.equal(img.recommendedStrategy, "vlm_markdown");
  });

  it("passes clean Persian Markdown tables and recommends docx_native for Office formats", () => {
    const cleanDoc = [
      "# پرونده پزشکی",
      "| شاخص | مقدار | واحد |",
      "| --- | --- | --- |",
      "| FBS | 138 | mg/dL |",
    ].join("\n");

    const md = triagePersianDocument(cleanDoc, "markdown");
    assert.equal(md.passed, true);
    assert.equal(md.hasMarkdownTable, true);
    assert.equal(md.recommendedStrategy, "text_layer");

    const docx = triagePersianDocument(cleanDoc, "docx");
    assert.equal(docx.passed, true);
    assert.equal(docx.recommendedStrategy, "docx_native");
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 2. STRUCTURE-AWARE ZERO-NORMALIZATION CHUNKER TESTS
// ─────────────────────────────────────────────────────────────────────────────
describe("structure-chunker: zero-normalization, tables, headings, and split bounds", () => {
  it("preserves exact raw characters (Arabic ي/ك, ZWNJ, digits, dosages) with ZERO mutation", () => {
    const rawMedical = [
      "# گزارش آزمايشگاهي كبد و كليه",
      "## نتايج آزمایش خون",
      "بیمار باید قرص Metformin 500mg را صبح‌ها و شب‌ها مصرف کند؛ مقدار HbA1c برابر 6.9% و كراتينين 1.15 mg/dL است.",
      "می‌تواند در صورت سرگیجه یا افت قند (کمتر از ۷۰) به پزشک مراجعه نماید.",
    ].join("\n");

    const chunks = chunkPersianDocument(rawMedical, {
      documentId: "doc-med-raw",
      documentTitle: "پرونده پزشکی خام",
    });

    assert.equal(chunks.length, 1);
    const text = chunks[0].text;
    assert.ok(text.includes("آزمايشگاهي"));
    assert.ok(text.includes("كبد"));
    assert.ok(text.includes("كراتينين"));
    assert.ok(text.includes("می‌تواند")); // ZWNJ preserved
    assert.ok(text.includes("Metformin 500mg"));
    assert.ok(text.includes("6.9%"));
    assert.ok(text.includes("1.15 mg/dL"));
    assert.ok(text.includes("۷۰"));
    assert.equal(PERSIAN_CHUNKING_POLICY_VERSION, "persian-v3-deep-zero-norm");
  });

  it("does NOT split ordinary Persian sentences starting with 'بخش' or 'ماده' as headings", () => {
    const prose = [
      "# تحلیل قرارداد",
      "بخش زیادی از هزینه‌های پروژه در فصل اول پرداخت می‌شود.",
      "ماده اولیه تولیدی باید استاندارد ملی داشته باشد.",
      "ماده ۷ — فسخ قرارداد",
      "فسخ یک‌طرفه صرفاً با اخطار کتبی ۱۵ روزه مجاز است.",
    ].join("\n");

    const chunks = chunkPersianDocument(prose, {
      documentId: "doc-prose-hdr",
      documentTitle: "قرارداد نمونه",
    });

    // Should have 2 chunks: "تحلیل قرارداد" (containing both prose lines) + "ماده ۷ — فسخ قرارداد"
    assert.equal(chunks.length, 2);
    assert.ok(chunks[0].text.includes("بخش زیادی از هزینه‌های پروژه"));
    assert.ok(chunks[0].text.includes("ماده اولیه تولیدی"));
    assert.ok(chunks[1].headingPath?.includes("ماده ۷ — فسخ قرارداد"));
  });

  it("combines consecutive Markdown headings (# + ## + ###) without orphan title chunks", () => {
    const nested = [
      "# سند اصلی",
      "## فصل اول",
      "### بخش الف",
      "متن کامل بند الف شامل تعهدات اجرایی و زمان‌بندی تحویل است.",
    ].join("\n");

    const chunks = chunkPersianDocument(nested, {
      documentId: "doc-nested",
      documentTitle: "سند تودرتو",
    });

    assert.equal(chunks.length, 1);
    assert.equal(chunks[0].headingPath, "سند تودرتو > سند اصلی > فصل اول > بخش الف");
    assert.equal(chunks[0].startLine, 1);
    assert.equal(chunks[0].endLine, 4);
  });

  it("keeps small Markdown tables intact and repeats header + divider when splitting huge tables", () => {
    const rows = [
      "| آزمایش | نتیجه بیمار | بازه مرجع | واحد | وضعیت بالینی |",
      "| --- | --- | --- | --- | --- |",
      ...Array.from(
        { length: 16 },
        (_, i) =>
          `| شاخص آزمایشگاهی شماره ${i + 1} (Panel-${i + 1}) | ${(100 + i * 7.5).toFixed(1)} | 70-120 | mg/dL | نیازمند پیگیری تخصصی در نوبت بعدی |`
      ),
    ].join("\n");

    const chunks = chunkPersianDocument(`# پنل کامل خون\n\n${rows}`, {
      documentId: "doc-big-tbl",
      documentTitle: "پنل کامل",
      maxTokens: 110,
    });

    assert.ok(chunks.length >= 3, `Expected >= 3 chunks, got ${chunks.length}`);
    for (const ch of chunks) {
      assert.equal(ch.isTable, true);
      assert.ok(ch.text.includes("| آزمایش | نتیجه بیمار | بازه مرجع | واحد | وضعیت بالینی |"));
      assert.ok(ch.text.includes("| --- | --- | --- | --- | --- |"));
    }
  });

  it("handles tables without divider rows gracefully without crashing", () => {
    const headerlessTable = [
      "| ردیف ۱ | مقدار الف | ۱۰۰ |",
      "| ردیف ۲ | مقدار ب | ۲۰۰ |",
      "| ردیف ۳ | مقدار ج | ۳۰۰ |",
    ].join("\n");

    const chunks = chunkPersianDocument(headerlessTable, {
      documentId: "doc-nodiv",
      documentTitle: "جدول بدون خط جداکننده",
    });

    assert.equal(chunks.length, 1);
    assert.equal(chunks[0].isTable, true);
    assert.ok(chunks[0].text.includes("ردیف ۲"));
  });

  it("splits giant unpunctuated text by word boundaries with forward progress and bounded tokens", () => {
    const giantWordRun = Array.from(
      { length: 140 },
      (_, i) => `واژه${i + 1}`
    ).join(" ");

    const chunks = chunkPersianDocument(giantWordRun, {
      documentId: "doc-giant",
      documentTitle: "متن بدون نقطه‌گذاری",
      maxTokens: 70,
      overlapRatio: 0.15,
    });

    assert.ok(chunks.length >= 3);
    // Verify first and last tokens are preserved and no infinite/bloated chunks occur
    assert.ok(chunks[0].text.includes("واژه1"));
    assert.ok(chunks[chunks.length - 1].text.includes("واژه140"));
    for (const ch of chunks) {
      assert.ok(estimateMultilingualTokens(ch.text) <= 85);
    }
  });

  it("does not bloat sentence overlap past maxTokens on tight budgets", () => {
    const sentences = Array.from(
      { length: 12 },
      (_, i) =>
        `جمله شماره ${i + 1} شامل اطلاعات دقیق بالینی و حقوقی برای بررسی مرز تقسیم‌بندی در موتور فارسی است.`
    ).join(" ");

    const chunks = chunkPersianDocument(sentences, {
      documentId: "doc-tight",
      documentTitle: "بودجه فشرده",
      maxTokens: 65,
      overlapRatio: 0.15,
    });

    assert.ok(chunks.length >= 4);
    for (const ch of chunks) {
      assert.ok(
        estimateMultilingualTokens(ch.text) <= 75,
        `Chunk exceeded budget: ${estimateMultilingualTokens(ch.text)}`
      );
    }
  });

  it("merges leading and trailing micro-fragments cleanly and returns [] for empty input", () => {
    assert.deepEqual(
      chunkPersianDocument("   \n\n  ", { documentId: "empty", documentTitle: "خالی" }),
      []
    );

    const docWithMicros = [
      "یادداشت کوتاه",
      "",
      "## بخش اصلی گزارش",
      "این پاراگراف اصلی شامل جزئیات کامل گزارش آزمایشگاهی و نکات درمانی بیمار است.",
      "",
      "## پیوست",
      "انتها",
    ].join("\n");

    const chunks = chunkPersianDocument(docWithMicros, {
      documentId: "doc-micro",
      documentTitle: "خرده‌قطعه",
      minChunkChars: 30,
    });

    // Micro fragments should be absorbed into main chunk
    assert.ok(chunks.length <= 2);
    assert.ok(chunks.some((c) => c.text.includes("یادداشت کوتاه")));
    assert.ok(chunks.some((c) => c.text.includes("انتها")));
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 3. EMBEDDER & AUTO-PROBE TESTS (MOCKED HTTP)
// ─────────────────────────────────────────────────────────────────────────────
describe("embedder: vectors, OpenAI-compatible HTTP batching, security, and calibration", () => {
  it("handles l2Normalize and cosineSimilarity edge cases safely (empty, zero, NaN, mismatch)", () => {
    assert.deepEqual(l2Normalize([]), []);
    assert.deepEqual(l2Normalize([0, 0, 0]), [0, 0, 0]);
    assert.deepEqual(l2Normalize([1, Number.NaN, 2]), []);
    assert.deepEqual(l2Normalize([Number.POSITIVE_INFINITY, 1]), []);

    assert.equal(cosineSimilarity([], []), 0);
    assert.equal(cosineSimilarity([1, 0], [1, 0, 0]), 0);
    assert.equal(cosineSimilarity([0, 0], [1, 0]), 0);
    assert.equal(cosineSimilarity([Number.NaN, 1], [1, 1]), 0);
    assert.ok(Math.abs(cosineSimilarity([3, 4], [6, 8]) - 1) < 1e-6);
    assert.ok(Math.abs(cosineSimilarity([1, 0], [-1, 0]) - -1) < 1e-6);
  });

  it("builds chunk embedding input with prefix, headingPath, llmContext, and untouched raw text", () => {
    const input = buildChunkEmbeddingInput(
      {
        id: "ch-1",
        section: "آزمایش",
        headingPath: "پرونده > آزمایش خون",
        llmContext: "مقدار FBS و HbA1c بیمار",
        pageLabel: "خط ۱",
        text: "قند ناشتا FBS برابر 138 mg/dL",
      },
      "پرونده",
      "passage: "
    );
    assert.ok(input.startsWith("passage: مسیر سند: پرونده > آزمایش خون"));
    assert.ok(input.includes("زمینه بازیابی: مقدار FBS و HbA1c بیمار"));
    assert.ok(input.includes("قند ناشتا FBS برابر 138 mg/dL"));
  });

  it("embeds multi-batch (>32) texts via OpenAI-compatible URL, sorts out-of-order indices, and sends/omits dimensions", async () => {
    const capturedPayloads: Array<Record<string, unknown>> = [];

    globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as {
        input: string[];
        dimensions?: number;
      };
      capturedPayloads.push(body);
      const dim = body.dimensions ?? 64;
      // Return items in REVERSE index order to verify sorting!
      const data = body.input
        .map((_t, i) => ({
          index: i,
          embedding: makeUnitVector(dim, i % dim),
        }))
        .reverse();
      return mockJsonResponse({ data });
    }) as typeof fetch;

    const texts = Array.from({ length: 40 }, (_, i) => `قطعه فارسی شماره ${i}`);
    const baseCfg = {
      runnerKind: "openai_compatible" as const,
      baseUrl: "http://127.0.0.1:11434/v1",
      modelId: "qwen3-embedding:0.6b",
      dimensions: 64,
      sendDimensionsParam: true,
      queryPrefix: "query: ",
      documentPrefix: "passage: ",
    };

    const res = await embedTexts(texts, baseCfg, {
      mode: "document",
      airGapped: true, // localhost MUST be allowed even in air-gapped mode
      batchSize: 32,
    });

    assert.equal(res.ok, true);
    assert.equal(res.vectors.length, 40);
    assert.equal(res.actualDimensions, 64);
    assert.equal(capturedPayloads.length, 2);
    assert.equal(capturedPayloads[0].dimensions, 64);
    assert.ok(
      String((capturedPayloads[0].input as string[])[0]).startsWith("passage: ")
    );
    // Verify index 0 sorted back to position 0 (hot index 0)
    assert.ok(res.vectors[0][0] > 0.99);
    assert.ok(res.vectors[1][1] > 0.99);

    // Verify sendDimensionsParam: false omits `dimensions` field
    capturedPayloads.length = 0;
    const resNoDim = await embedTexts(
      ["تست"],
      { ...baseCfg, sendDimensionsParam: false },
      { mode: "query", airGapped: true }
    );
    assert.equal(resNoDim.ok, true);
    assert.equal("dimensions" in capturedPayloads[0], false);
    assert.ok(
      String((capturedPayloads[0].input as string[])[0]).startsWith("query: ")
    );
  });

  it("rejects NaN vectors, cross-batch dimension drift, count mismatch, HTTP errors, and timeouts", async () => {
    const cfg = {
      runnerKind: "openai_compatible" as const,
      baseUrl: "http://127.0.0.1:11434/v1",
      modelId: "test-embed",
      dimensions: 64,
      sendDimensionsParam: true,
    };

    // NaN element in embedding
    globalThis.fetch = (async () =>
      mockJsonResponse({ data: [{ index: 0, embedding: [0.5, null, 0.2] }] })) as typeof fetch;
    const nanRes = await embedTexts(["a"], cfg, { mode: "query", airGapped: true });
    assert.equal(nanRes.ok, false);

    // Cross-batch dimension drift (batch 1 returns dim 64, batch 2 returns dim 32)
    let callNum = 0;
    globalThis.fetch = (async () => {
      callNum += 1;
      return mockJsonResponse({
        data: [{ index: 0, embedding: makeUnitVector(callNum === 1 ? 64 : 32, 0) }],
      });
    }) as typeof fetch;
    const driftRes = await embedTexts(["a", "b"], cfg, {
      mode: "document",
      airGapped: true,
      batchSize: 1,
    });
    assert.equal(driftRes.ok, false);
    assert.ok(driftRes.error?.includes("یکسان نیست"));

    // Count mismatch
    globalThis.fetch = (async () =>
      mockJsonResponse({ data: [{ index: 0, embedding: makeUnitVector(64, 0) }] })) as typeof fetch;
    const countRes = await embedTexts(["a", "b"], cfg, {
      mode: "document",
      airGapped: true,
    });
    assert.equal(countRes.ok, false);

    // HTTP 500
    globalThis.fetch = (async () =>
      new Response("Internal model error", { status: 500 })) as typeof fetch;
    const errRes = await embedTexts(["a"], cfg, { mode: "query", airGapped: true });
    assert.equal(errRes.ok, false);
    assert.ok(errRes.error?.includes("500"));

    // AbortError timeout
    globalThis.fetch = (async () => {
      const e = new Error("Aborted");
      e.name = "AbortError";
      throw e;
    }) as typeof fetch;
    const timeoutRes = await embedTexts(["a"], cfg, {
      mode: "query",
      airGapped: true,
    });
    assert.equal(timeoutRes.ok, false);
    assert.ok(timeoutRes.error?.includes("مهلت"));
  });

  it("enforces air-gapped block on remote URLs and blocks cloud metadata IP 169.254.169.254", async () => {
    const remoteRes = await embedTexts(
      ["تست"],
      {
        runnerKind: "openai_compatible",
        baseUrl: "https://api.openai.com/v1",
        modelId: "text-embedding-3-large",
        dimensions: 1024,
        sendDimensionsParam: true,
      },
      { mode: "query", airGapped: true }
    );
    assert.equal(remoteRes.ok, false);
    assert.ok(remoteRes.error?.includes("آفلاین"));

    const metadataRes = await embedTexts(
      ["تست"],
      {
        runnerKind: "openai_compatible",
        baseUrl: "http://169.254.169.254/latest/meta-data",
        modelId: "evil",
        dimensions: 64,
        sendDimensionsParam: true,
      },
      { mode: "query", airGapped: false }
    );
    assert.equal(metadataRes.ok, false);
  });

  it("probeEmbeddingEndpoint reports actual dimensions, mismatch warning, and calibrates floor strictly below relatedSimilarity", async () => {
    // High-baseline isotropic vectors where unrelated ~0.80 and related ~0.85
    globalThis.fetch = (async () => {
      const base = Array.from({ length: 64 }, () => 1);
      const medFa = [...base];
      medFa[0] = 6;
      const medEn = [...base];
      medEn[0] = 5.5;
      medEn[1] = 1.5;
      const legal = [...base];
      legal[2] = 6;
      const astro = [...base];
      astro[3] = 6;
      return mockJsonResponse({
        data: [
          { index: 0, embedding: medFa },
          { index: 1, embedding: medEn },
          { index: 2, embedding: legal },
          { index: 3, embedding: astro },
        ],
      });
    }) as typeof fetch;

    const probe = await probeEmbeddingEndpoint(
      {
        runnerKind: "openai_compatible",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "bge-m3",
        dimensions: 1024, // Requested 1024, mock returns 64
        sendDimensionsParam: true,
      },
      true
    );

    assert.equal(probe.ok, true);
    assert.equal(probe.actualDimensions, 64);
    assert.equal(probe.dimensionsMatched, false);
    assert.ok(probe.relatedSimilarity > probe.unrelatedSimilarity);
    assert.ok(
      probe.calibratedCosineFloor < probe.relatedSimilarity,
      `Expected calibrated floor (${probe.calibratedCosineFloor}) < relatedSim (${probe.relatedSimilarity})`
    );
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 4. ZERO-DOWNTIME INDEX LIFECYCLE TESTS
// ─────────────────────────────────────────────────────────────────────────────
describe("index-lifecycle: building -> active -> retired & safe DDL", () => {
  it("keeps existing active index intact during build, promotes atomically, and ignores unknown IDs", () => {
    const initialActive = getActiveEmbeddingIndex(INITIAL_PERSIAN_RAG_CONFIG);
    const { config: buildingCfg, newIndex } = createBuildingIndex(
      INITIAL_PERSIAN_RAG_CONFIG,
      {
        label: "Qwen3 1024",
        runnerKind: "openai_compatible",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "qwen3-embedding:4b",
        dimensions: 1024,
        sendDimensionsParam: true,
        cosineFloor: 0.48,
        semanticWeight: 0.65,
        maxTokens: 8192,
      }
    );

    assert.equal(newIndex.state, "building");
    assert.equal(buildingCfg.activeIndexId, initialActive.id);

    // Unknown ID is a safe no-op
    const unchanged = promoteIndexAtomically(buildingCfg, "non-existent-id");
    assert.equal(unchanged.activeIndexId, initialActive.id);

    // Atomic promotion retires previous active
    const promoted = promoteIndexAtomically(buildingCfg, newIndex.id, 42);
    assert.equal(promoted.activeIndexId, newIndex.id);
    assert.equal(
      promoted.embeddingIndexes.find((i) => i.id === newIndex.id)?.state,
      "active"
    );
    assert.equal(
      promoted.embeddingIndexes.find((i) => i.id === newIndex.id)?.chunkCount,
      42
    );
    assert.equal(
      promoted.embeddingIndexes.find((i) => i.id === initialActive.id)?.state,
      "retired"
    );
  });

  it("sanitizes DDL table names and clamps invalid/NaN dimensions", () => {
    const dirtyIndex: EmbeddingIndexRecord = {
      ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
      id: "idx; DROP TABLE users;--",
      dimensions: Number.NaN,
    };
    const spec = getVectorTableSpec(dirtyIndex);
    assert.ok(/^[a-zA-Z0-9_]+$/.test(spec.tableName));
    assert.ok(spec.ddl.includes("float[1024]"));

    const emptyIdSpec = getVectorTableSpec({ ...dirtyIndex, id: "---", dimensions: 12 });
    assert.equal(emptyIdSpec.tableName, "chunk_vectors_default");
    assert.ok(emptyIdSpec.ddl.includes("float[32]"));
  });

  it("reembedDocumentsForIndex attaches vectors on success and leaves original docs untouched on failure", async () => {
    const sampleDocs: SourceDocument[] = [
      {
        id: "doc-1",
        title: "آزمایش خون",
        format: "markdown",
        folderId: null,
        status: "ready",
        sizeBytes: 500,
        updatedAt: "امروز",
        summary: "آزمایش",
        chunks: [
          {
            id: "c-1",
            section: "نتایج",
            pageLabel: "خط ۱",
            text: "قند ناشتا ۱۳۸",
          },
        ],
      },
    ];

    const targetIndex: EmbeddingIndexRecord = {
      ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
      id: "idx-new-64",
      runnerKind: "openai_compatible",
      baseUrl: "http://127.0.0.1:11434/v1",
      modelId: "qwen3-embedding:0.6b",
      dimensions: 64,
    };

    // Failure path: original docs must NOT be mutated
    globalThis.fetch = (async () => new Response("err", { status: 503 })) as typeof fetch;
    const failRes = await reembedDocumentsForIndex(sampleDocs, targetIndex, true);
    assert.equal(failRes.ok, false);
    assert.equal(sampleDocs[0].chunks[0].embedding, undefined);

    // Success path
    globalThis.fetch = (async () =>
      mockJsonResponse({
        data: [{ index: 0, embedding: makeUnitVector(64, 3) }],
      })) as typeof fetch;
    const okRes = await reembedDocumentsForIndex(sampleDocs, targetIndex, true);
    assert.equal(okRes.ok, true);
    assert.equal(okRes.embeddedChunkCount, 1);
    assert.equal(okRes.actualDimensions, 64);
    assert.equal(okRes.documents[0].chunks[0].embeddingIndexId, "idx-new-64");
    assert.equal(okRes.documents[0].chunks[0].embedding?.length, 64);
    // Original object remained immutable
    assert.equal(sampleDocs[0].chunks[0].embedding, undefined);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 5. LLM CLIENT, QUERY PLANNER & CONTEXTUAL ENRICHER TESTS
// ─────────────────────────────────────────────────────────────────────────────
describe("llm-client, query-planner & contextual-enricher", () => {
  it("parseLooseJsonObject extracts plain, fenced, prose-wrapped JSON and rejects arrays/garbage", () => {
    assert.deepEqual(parseLooseJsonObject('{"a": 1}'), { a: 1 });
    assert.deepEqual(parseLooseJsonObject('```json\n{"a": "فارسی"}\n```'), {
      a: "فارسی",
    });
    assert.deepEqual(parseLooseJsonObject('پاسخ:\n{"ok": true}\nپایان'), {
      ok: true,
    });
    assert.equal(parseLooseJsonObject("[1, 2, 3]"), null);
    assert.equal(parseLooseJsonObject("not json at all"), null);
  });

  it("planPersianQuery skips LLM in fast profile, uses LLM + LRU cache in balanced, and invalidates on endpoint change", async () => {
    let fetchCalls = 0;
    globalThis.fetch = (async () => {
      fetchCalls += 1;
      return mockJsonResponse({
        choices: [
          {
            message: {
              content: JSON.stringify({
                semantic_query: "نتیجه آزمایش قند خون ناشتا FBS و هموگلوبین HbA1c بیمار",
                lexical_variants: ["قند خون ناشتا", "FBS", "HbA1c", "هموگلوبین گلیکوزیله"],
                query_intent: "exact_lookup",
              }),
            },
          },
        ],
      });
    }) as typeof fetch;

    const localEndpoint = {
      providerKind: "openai_compatible" as const,
      baseUrl: "http://127.0.0.1:11434/v1",
      modelId: "qwen3:4b",
      enabled: true,
    };

    // Fast profile must NOT invoke LLM
    const fastPlan = await planPersianQuery({
      query: "قند ناشتا بیمار چنده؟",
      profile: "fast",
      utilityLlm: localEndpoint,
      airGapped: true,
    });
    assert.equal(fastPlan.usedLlm, false);
    assert.equal(fetchCalls, 0);

    // Balanced profile invokes LLM once, then hits cache on identical query
    const plan1 = await planPersianQuery({
      query: "قند ناشتا بیمار چنده؟",
      profile: "balanced",
      utilityLlm: localEndpoint,
      airGapped: true,
    });
    assert.equal(plan1.usedLlm, true);
    assert.equal(plan1.queryIntent, "exact_lookup");
    assert.equal(plan1.dynamicSemanticWeight, 0.45);
    assert.ok(plan1.lexicalVariants.includes("FBS"));
    assert.equal(fetchCalls, 1);

    const plan2 = await planPersianQuery({
      query: "قند ناشتا بیمار چنده؟",
      profile: "balanced",
      utilityLlm: localEndpoint,
      airGapped: true,
    });
    assert.equal(plan2.cacheHit, true);
    assert.equal(fetchCalls, 1);

    // Switching baseUrl MUST miss cache and call new endpoint
    const plan3 = await planPersianQuery({
      query: "قند ناشتا بیمار چنده؟",
      profile: "balanced",
      utilityLlm: { ...localEndpoint, baseUrl: "http://127.0.0.1:8000/v1" },
      airGapped: true,
    });
    assert.equal(plan3.cacheHit, undefined);
    assert.equal(fetchCalls, 2);
  });

  it("buildFallbackQueryPlan resolves Persian follow-up pronouns and infers all 4 intents", () => {
    assert.equal(inferIntentWithoutNormalization("دوز Metformin 500mg چقدر است؟"), "exact_lookup");
    assert.equal(inferIntentWithoutNormalization("توضیح HbA1c در گزارش"), "bilingual");
    assert.equal(inferIntentWithoutNormalization("تحلیل و مقایسه این دو قرارداد"), "analytical");
    assert.equal(inferIntentWithoutNormalization("خلاصه وضعیت کلی پرونده"), "general");

    const followUp = buildFallbackQueryPlan("دوزش و شرایط مصرفش براش چند بود؟", [
      { role: "user", content: "آیا بیمار متفورمین و آتورواستاتین مصرف می‌کند؟" },
      { role: "assistant", content: "بله، قرص Metformin 500mg تجویز شده است." },
    ]);
    assert.ok(followUp.semanticQuery.includes("Metformin"));
    assert.ok(followUp.lexicalVariants.includes("Metformin"));
  });

  it("enrichChunksWithLlmContext preserves untouched raw text and falls back gracefully on partial errors", async () => {
    let callIdx = 0;
    globalThis.fetch = (async () => {
      callIdx += 1;
      if (callIdx === 2) {
        return new Response("busy", { status: 503 });
      }
      return mockJsonResponse({
        choices: [
          {
            message: {
              content: "قطعه مربوط به نتایج قند ناشتا FBS و شاخص HbA1c در آزمایش خون.",
            },
          },
        ],
      });
    }) as typeof fetch;

    const chunks = [
      {
        id: "c1",
        section: "آزمایش خون",
        headingPath: "پرونده > آزمایش خون",
        pageLabel: "خط ۱",
        text: "مقدار FBS برابر 138 mg/dL و كراتينين 1.15 است.",
      },
      {
        id: "c2",
        section: "نسخه دارویی",
        headingPath: "پرونده > نسخه دارویی",
        pageLabel: "خط ۵",
        text: "قرص Metformin 500mg دو بار در روز.",
      },
    ];

    const res = await enrichChunksWithLlmContext({
      documentTitle: "پرونده پزشکی",
      chunks,
      utilityLlm: {
        providerKind: "openai_compatible",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "qwen3:4b",
        enabled: true,
      },
      airGapped: true,
      enabled: true,
    });

    assert.equal(res.enrichedWithLlmCount, 1);
    assert.equal(res.chunks[0].text, chunks[0].text); // 100% untouched raw text
    assert.equal(res.chunks[1].text, chunks[1].text);
    assert.ok(res.chunks[0].llmContext?.includes("FBS"));
    assert.ok(res.chunks[1].llmContext?.includes("پرونده پزشکی")); // fallback populated
  });

  it("parseDocumentWithVisionLlm recovers clean Markdown via local OpenAI-compatible VLM and falls back safely", async () => {
    globalThis.fetch = (async () =>
      mockJsonResponse({
        choices: [
          {
            message: {
              content: "## نتایج آزمایش\n| شاخص | مقدار |\n| --- | --- |\n| FBS | 138 mg/dL |",
            },
          },
        ],
      })) as typeof fetch;

    const vlmOk = await parseDocumentWithVisionLlm({
      rawBrokenText: "ﮔﺰﺍﺭﺵ ﺁﺯﻣﺎﯾﺶ 138",
      documentTitle: "آزمایش اسکن‌شده",
      endpoint: {
        providerKind: "openai_compatible",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "qwen2.5vl:7b",
        enabled: true,
      },
      airGapped: true,
    });

    assert.equal(vlmOk.usedVlm, true);
    assert.ok(vlmOk.markdown.includes("| FBS | 138 mg/dL |"));

    // Remote endpoint blocked in air-gapped mode -> returns rawBrokenText safely
    const vlmBlocked = await parseDocumentWithVisionLlm({
      rawBrokenText: "متن خام اولیه",
      documentTitle: "سند",
      endpoint: {
        providerKind: "openai_compatible",
        baseUrl: "https://api.example.com/v1",
        modelId: "vlm-cloud",
        enabled: true,
      },
      airGapped: true,
    });
    assert.equal(vlmBlocked.usedVlm, false);
    assert.equal(vlmBlocked.markdown, "متن خام اولیه");

    // Disabled endpoint returns null
    const disabledLlm = await callConfiguredLlm({
      endpoint: {
        providerKind: "disabled",
        baseUrl: "",
        modelId: "",
        enabled: false,
      },
      systemPrompt: "sys",
      userPrompt: "usr",
      airGapped: true,
    });
    assert.equal(disabledLlm, null);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 6. HYBRID RETRIEVER, RERANKER & NEIGHBOR WINDOW TESTS
// ─────────────────────────────────────────────────────────────────────────────
describe("hybrid-retriever: zero-norm lexical, index isolation, rerankers, and neighbor expansion", () => {
  it("tokenizes raw Unicode without mutating Arabic/Persian letters and rescales cosineFloor cleanly", () => {
    const tokens = tokenizeUnicodeRaw("گزارش كراتينين HbA1c و Metformin 500mg");
    assert.ok(tokens.includes("كراتينين")); // Arabic ك/ي NOT normalized
    assert.ok(tokens.includes("hba1c")); // ASCII lowercased
    assert.ok(tokens.includes("metformin"));

    assert.equal(rescaleCosineWithFloor(0.4, 0.45), 0);
    assert.equal(rescaleCosineWithFloor(0.45, 0.45), 0);
    assert.equal(rescaleCosineWithFloor(1.0, 0.45), 1);
    assert.ok(Math.abs(rescaleCosineWithFloor(0.725, 0.45) - 0.5) < 1e-6);
  });

  it("CRITICAL: never mixes stored embeddings from a retired index with the active index", async () => {
    const dim = 64;
    const queryVec = makeUnitVector(dim, 0);
    const retiredWrongSpaceVec = makeUnitVector(dim, 0); // Would falsely score cosine=1.0 if mixed!
    const activeTrueMatchVec = makeUnitVector(dim, 0);
    const activeNoiseVec = makeUnitVector(dim, 5);

    globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as { input: string[] };
      // Only query embedding should be fetched when allowOnDemandEmbedding is false
      assert.equal(body.input.length, 1);
      return mockJsonResponse({
        data: [{ index: 0, embedding: queryVec }],
      });
    }) as typeof fetch;

    const activeIdx: EmbeddingIndexRecord = {
      ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
      id: "idx-active-v2",
      runnerKind: "openai_compatible",
      baseUrl: "http://127.0.0.1:11434/v1",
      modelId: "qwen3-embedding:4b",
      dimensions: dim,
      cosineFloor: 0.4,
      state: "active",
    };

    const docs: SourceDocument[] = [
      {
        id: "doc-mix",
        title: "اسناد ترکیبی",
        format: "markdown",
        folderId: null,
        status: "ready",
        sizeBytes: 1000,
        updatedAt: "امروز",
        summary: "تست ایزولاسیون ایندکس",
        chunks: [
          {
            id: "ch-retired",
            section: "قطعه قدیمی",
            pageLabel: "خط ۱",
            text: "متن کاملاً نامرتبط درباره آب و هوا",
            embedding: retiredWrongSpaceVec,
            embeddingIndexId: "idx-retired-v1", // DIFFERENT index!
          },
          {
            id: "ch-active-match",
            section: "قطعه جدید",
            pageLabel: "خط ۵",
            text: "متن پزشکی مرتبط با آزمایش خون",
            embedding: activeTrueMatchVec,
            embeddingIndexId: "idx-active-v2", // ACTIVE index!
          },
          {
            id: "ch-active-noise",
            section: "قطعه نویز",
            pageLabel: "خط ۹",
            text: "متن نامرتبط دیگر",
            embedding: activeNoiseVec,
            embeddingIndexId: "idx-active-v2",
          },
        ],
      },
    ];

    const config: PersianRagConfig = {
      ...INITIAL_PERSIAN_RAG_CONFIG,
      profile: "fast",
      activeIndexId: activeIdx.id,
      embeddingIndexes: [activeIdx],
      reranker: { ...INITIAL_PERSIAN_RAG_CONFIG.reranker, enabled: false },
    };

    const res = await retrieveHybridPersian({
      query: "آزمایش خون",
      queryPlan: buildFallbackQueryPlan("آزمایش خون", undefined),
      docs,
      config,
      airGapped: true,
      allowOnDemandEmbedding: false,
    });

    assert.equal(res.usedVectors, true);
    assert.equal(res.citations[0].chunkId, "ch-active-match");
    // The retired-index chunk must NOT receive semanticScore = 100 from mismatched vector space
    const retiredHit = res.citations.find((c) => c.chunkId === "ch-retired");
    assert.ok(!retiredHit || (retiredHit.semanticScore ?? 0) === 0);
  });

  it("sigmoid-normalizes raw external /rerank logits (negative and >1) cleanly into [1, 100]", async () => {
    globalThis.fetch = (async () =>
      mockJsonResponse({
        results: [
          { index: 0, relevance_score: -3.2 },
          { index: 1, relevance_score: 6.4 },
        ],
      })) as typeof fetch;

    const docs: SourceDocument[] = [
      {
        id: "doc-rr",
        title: "سند آزمایشی",
        format: "markdown",
        folderId: null,
        status: "ready",
        sizeBytes: 400,
        updatedAt: "امروز",
        summary: "سند",
        chunks: [
          {
            id: "c-low",
            section: "بخش ۱",
            pageLabel: "خط ۱",
            text: "توضیح عمومی درباره قرارداد و ماده ۷.",
          },
          {
            id: "c-high",
            section: "بخش ۲",
            pageLabel: "خط ۵",
            text: "سقف جریمه تاخیر در ماده ۷ دقیقاً ۱۰ درصد مبلغ کل قرارداد است.",
          },
        ],
      },
    ];

    const config: PersianRagConfig = {
      ...INITIAL_PERSIAN_RAG_CONFIG,
      profile: "balanced",
      activeIndexId: "idx-lex",
      embeddingIndexes: [
        {
          ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
          id: "idx-lex",
          runnerKind: "local_lexical_fallback",
          state: "active",
        },
      ],
      reranker: {
        providerKind: "external_rerank",
        baseUrl: "http://127.0.0.1:8080/rerank",
        modelId: "BAAI/bge-reranker-v2-m3",
        enabled: true,
        candidatePool: 10,
      },
    };

    const res = await retrieveHybridPersian({
      query: "ماده ۷ قرارداد",
      queryPlan: buildFallbackQueryPlan("ماده ۷ قرارداد", undefined),
      docs,
      config,
      airGapped: true,
    });

    assert.equal(res.usedReranker, true);
    assert.equal(res.citations[0].chunkId, "c-high");
    for (const hit of res.citations) {
      assert.ok(hit.score >= 1 && hit.score <= 100, `Out-of-bounds score: ${hit.score}`);
      assert.ok(
        (hit.rerankScore ?? 0) >= 0 && (hit.rerankScore ?? 0) <= 100,
        `Out-of-bounds rerankScore: ${hit.rerankScore}`
      );
    }
  });

  it("LLM Listwise Rerank handles duplicate chunk.id across two documents without collision or dropping", async () => {
    globalThis.fetch = (async () =>
      mockJsonResponse({
        choices: [
          {
            message: {
              // Rank slot c2 (second doc) ahead of slot c1 (first doc)
              content: JSON.stringify({ ranked_ids: ["c2", "c1"] }),
            },
          },
        ],
      })) as typeof fetch;

    const docs: SourceDocument[] = [
      {
        id: "doc-A",
        title: "سند الف",
        format: "markdown",
        folderId: null,
        status: "ready",
        sizeBytes: 300,
        updatedAt: "امروز",
        summary: "الف",
        chunks: [
          {
            id: "ch-1", // SAME chunk.id as doc-B!
            section: "بخش الف",
            pageLabel: "خط ۱",
            text: "اطلاعات کلی درباره آزمایش قند خون.",
          },
        ],
      },
      {
        id: "doc-B",
        title: "سند ب",
        format: "markdown",
        folderId: null,
        status: "ready",
        sizeBytes: 300,
        updatedAt: "امروز",
        summary: "ب",
        chunks: [
          {
            id: "ch-1", // SAME chunk.id as doc-A!
            section: "بخش ب",
            pageLabel: "خط ۱",
            text: "دقیقاً قند خون ناشتا ۱۳۸ و HbA1c برابر 6.9% است.",
          },
        ],
      },
    ];

    const config: PersianRagConfig = {
      ...INITIAL_PERSIAN_RAG_CONFIG,
      profile: "balanced",
      activeIndexId: "idx-lex",
      embeddingIndexes: [
        {
          ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
          id: "idx-lex",
          runnerKind: "local_lexical_fallback",
          state: "active",
        },
      ],
      utilityLlm: {
        providerKind: "openai_compatible",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "qwen3:4b",
        enabled: true,
      },
      reranker: {
        providerKind: "llm_listwise",
        baseUrl: "",
        modelId: "qwen3:4b",
        enabled: true,
        candidatePool: 10,
      },
    };

    const res = await retrieveHybridPersian({
      query: "قند خون",
      queryPlan: buildFallbackQueryPlan("قند خون", undefined),
      docs,
      config,
      airGapped: true,
    });

    assert.equal(res.usedReranker, true);
    assert.equal(res.citations.length, 2);
    const docIds = new Set(res.citations.map((c) => c.documentId));
    assert.equal(docIds.size, 2, "Duplicate chunk.id across docs must NOT drop either document");
  });

  it("expands neighbor window accurately for window=1, window=2, and disabled, and handles empty/punctuation queries", async () => {
    const doc: SourceDocument = {
      id: "doc-win",
      title: "سند پنج‌قطعه‌ای",
      format: "markdown",
      folderId: null,
      status: "ready",
      sizeBytes: 1200,
      updatedAt: "امروز",
      summary: "تست پنجره همسایگی",
      chunks: [
        { id: "w0", section: "۰", pageLabel: "خط ۱", text: "قطعه صفرم پیش‌زمینه" },
        { id: "w1", section: "۱", pageLabel: "خط ۵", text: "قطعه یکم قبل هدف" },
        { id: "w2", section: "۲", pageLabel: "خط ۱۰", text: "قطعه دوم هدف: شاخص HbA1c برابر 6.9%" },
        { id: "w3", section: "۳", pageLabel: "خط ۱۵", text: "قطعه سوم بعد هدف" },
        { id: "w4", section: "۴", pageLabel: "خط ۲۰", text: "قطعه چهارم پیگیری نهایی" },
      ],
    };

    const baseLexConfig: PersianRagConfig = {
      ...INITIAL_PERSIAN_RAG_CONFIG,
      profile: "fast",
      activeIndexId: "idx-lex",
      embeddingIndexes: [
        {
          ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
          id: "idx-lex",
          runnerKind: "local_lexical_fallback",
          state: "active",
        },
      ],
      reranker: { ...INITIAL_PERSIAN_RAG_CONFIG.reranker, enabled: false },
    };

    // Window = 1
    const r1 = await retrieveHybridPersian({
      query: "HbA1c 6.9",
      queryPlan: buildFallbackQueryPlan("HbA1c 6.9", undefined),
      docs: [doc],
      config: { ...baseLexConfig, enableNeighborExpansion: true, neighborWindowSize: 1 },
      airGapped: true,
      maxHits: 1,
    });
    assert.equal(r1.citations[0].chunkId, "w2");
    assert.ok(r1.citations[0].contextBefore?.includes("قطعه یکم"));
    assert.ok(!r1.citations[0].contextBefore?.includes("قطعه صفرم"));
    assert.ok(r1.citations[0].contextAfter?.includes("قطعه سوم"));
    assert.ok(!r1.citations[0].contextAfter?.includes("قطعه چهارم"));

    // Window = 2
    const r2 = await retrieveHybridPersian({
      query: "HbA1c 6.9",
      queryPlan: buildFallbackQueryPlan("HbA1c 6.9", undefined),
      docs: [doc],
      config: { ...baseLexConfig, enableNeighborExpansion: true, neighborWindowSize: 2 },
      airGapped: true,
      maxHits: 1,
    });
    assert.ok(r2.citations[0].contextBefore?.includes("قطعه صفرم"));
    assert.ok(r2.citations[0].contextBefore?.includes("قطعه یکم"));
    assert.ok(r2.citations[0].contextAfter?.includes("قطعه سوم"));
    assert.ok(r2.citations[0].contextAfter?.includes("قطعه چهارم"));

    // Disabled
    const r0 = await retrieveHybridPersian({
      query: "HbA1c 6.9",
      queryPlan: buildFallbackQueryPlan("HbA1c 6.9", undefined),
      docs: [doc],
      config: { ...baseLexConfig, enableNeighborExpansion: false },
      airGapped: true,
      maxHits: 1,
    });
    assert.equal(r0.citations[0].expandedNeighbor, false);
    assert.equal(r0.citations[0].contextBefore, undefined);
    assert.equal(r0.citations[0].contextAfter, undefined);

    // Empty docs / non-ready docs
    const emptyRes = await retrieveHybridPersian({
      query: "تست",
      queryPlan: buildFallbackQueryPlan("تست", undefined),
      docs: [{ ...doc, status: "indexing" }],
      config: baseLexConfig,
      airGapped: true,
    });
    assert.equal(emptyRes.citations.length, 0);

    // Punctuation-only query cleanly triggers the Abstention Gate without crashing or returning random noise
    const punctRes = await retrieveHybridPersian({
      query: "؟؟؟ !!! ...",
      queryPlan: buildFallbackQueryPlan("؟؟؟ !!! ...", undefined),
      docs: [doc],
      config: baseLexConfig,
      airGapped: true,
      maxHits: 2,
    });
    assert.equal(punctRes.abstained, true);
    assert.equal(punctRes.citations.length, 0);
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 7. CONFIG & PAYLOAD SANITIZER TESTS
// ─────────────────────────────────────────────────────────────────────────────
describe("config-sanitizer: bounds untrusted client configs and documents", () => {
  it("clamps invalid profile, dimensions, cosineFloor, topK, neighborWindowSize, and strips NaN embeddings", () => {
    const cfg = sanitizeRagConfig({
      profile: "invalid_mode",
      topK: 999,
      neighborWindowSize: 99,
      embeddingIndexes: [
        {
          id: "idx-test",
          runnerKind: "openai_compatible",
          modelId: "bge-m3",
          baseUrl: "http://127.0.0.1:11434/v1",
          dimensions: 999999,
          cosineFloor: 5.2,
          semanticWeight: -1,
        },
      ],
    });

    assert.equal(cfg.profile, "balanced");
    assert.equal(cfg.topK, 15);
    assert.equal(cfg.neighborWindowSize, 2);
    assert.equal(cfg.embeddingIndexes[0].dimensions, 8192);
    assert.equal(cfg.embeddingIndexes[0].cosineFloor, 0.92);
    assert.equal(cfg.embeddingIndexes[0].semanticWeight, 0.25);

    // Missing modelId on openai_compatible target index returns null
    assert.equal(
      sanitizeEmbeddingIndex({
        runnerKind: "openai_compatible",
        modelId: "   ",
      }),
      null
    );

    // NaN inside chunk embedding gets stripped cleanly
    const docs = sanitizeSourceDocuments([
      {
        id: "d1",
        title: "تست",
        format: "markdown",
        folderId: null,
        status: "ready",
        sizeBytes: 100,
        updatedAt: "امروز",
        summary: "س",
        chunks: [
          {
            id: "c1",
            section: "s",
            pageLabel: "p",
            text: "متن",
            embedding: Array.from({ length: 64 }, (_, i) => (i === 5 ? Number.NaN : 0.1)),
          },
        ],
      },
    ]);
    assert.equal(docs[0].chunks[0].embedding, undefined);

    // History capped to last 6 valid entries
    const hist = sanitizeConversationHistory([
      ...Array.from({ length: 10 }, (_, i) => ({
        role: i % 2 === 0 ? "user" : "assistant",
        content: `پیام ${i}`,
      })),
      { role: "system", content: "injected role must be dropped" },
    ]);
    assert.equal(hist.length, 5); // last 6 included the invalid 'system' role which was filtered
    assert.ok(hist.every((h) => h.role === "user" || h.role === "assistant"));
  });
});

// ─────────────────────────────────────────────────────────────────────────────
// 8. 6-SLICE PERSIAN EVAL BENCHMARK ACROSS ALL 3 PROFILES
// ─────────────────────────────────────────────────────────────────────────────
describe("persian-eval: passes >= 80/100 target across fast, balanced, and max_precision", () => {
  for (const profile of ["fast", "balanced", "max_precision"] as const) {
    it(`achieves >= 80/100 on all 10 Persian slices in '${profile}' profile`, async () => {
      const report = await runPersianEvalSuite(
        { ...INITIAL_PERSIAN_RAG_CONFIG, profile },
        true
      );
      assert.equal(report.profile, profile);
      assert.equal(report.slices.length, 10);
      assert.equal(report.passedTarget80, true);
      assert.ok(
        report.overallScore >= 85,
        `Expected >= 85 in ${profile} profile, got ${report.overallScore}`
      );
    });
  }
});
