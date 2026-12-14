import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import { POST as ingestPost } from "../../app/api/rag/ingest/route";
import { INITIAL_PERSIAN_RAG_CONFIG } from "../seed-data";
import type { PersianRagConfig, SourceDocument } from "../types";
import { buildChunkEmbeddingInput } from "./embedder";
import { rerankCandidates, retrieveHybridPersian } from "./hybrid-retriever";
import { reembedDocumentsForIndex } from "./index-lifecycle";
import { orchestrateDeepPersianResearch } from "./multi-hop-orchestrator";
import {
  buildFallbackQueryPlan,
  expandPersianQueryVariants,
} from "./query-planner";
import {
  chunkPersianDocument,
  estimateMultilingualTokens,
  extractCrossReferences,
} from "./structure-chunker";

describe("Deep RAG Pipeline Audit — Chunker Hardening", () => {
  it("splits single unspaced oversized tokens strictly within maxTokens without mutating characters", () => {
    const hugeToken = `https://example.internal/payload/${"الفبپتثجچحخدذرزسشصضطظعغفقکگلمنوهی0123456789".repeat(40)}`;
    const chunks = chunkPersianDocument(hugeToken, {
      documentId: "doc-unspaced",
      documentTitle: "سند لینک طولانی",
      maxTokens: 120,
      overlapRatio: 0.12,
    });

    assert.ok(chunks.length >= 4, `expected >= 4 chunks, got ${chunks.length}`);
    for (const ch of chunks) {
      assert.ok(
        estimateMultilingualTokens(ch.text) <= 120,
        `chunk exceeded maxTokens: ${estimateMultilingualTokens(ch.text)}`
      );
      // Zero mutation: every chunk is an exact substring of the raw unspaced token
      assert.ok(hugeToken.includes(ch.text));
    }
    assert.ok(chunks[0].text.startsWith("https://example.internal/payload/"));
    assert.ok(chunks[chunks.length - 1].text.endsWith("0123456789"));
  });

  it("splits wide tables even when header row alone meets or exceeds maxTokens while repeating header", () => {
    const wideCols = Array.from({ length: 18 }, (_, i) => `ستون_مالی_تخصصی_${i + 1}`);
    const header = `| ${wideCols.join(" | ")} |`;
    const divider = `| ${wideCols.map(() => "---").join(" | ")} |`;
    const dataRows = Array.from({ length: 16 }, (_, r) =>
      `| ${wideCols.map((_, c) => `مقدار_${r + 1}_${c + 1}`).join(" | ")} |`
    );
    const totalRow = `| جمع کل | ${wideCols.slice(1).map(() => "999,000").join(" | ")} |`;
    const tableDoc = [header, divider, ...dataRows, totalRow].join("\n");

    const maxTokens = 80;
    assert.ok(
      estimateMultilingualTokens(`${header}\n${divider}`) >= maxTokens,
      "test precondition: header must meet/exceed maxTokens"
    );

    const chunks = chunkPersianDocument(tableDoc, {
      documentId: "doc-wide-table",
      documentTitle: "جدول عریض مالی",
      maxTokens,
    });

    assert.ok(chunks.length >= 2, `expected wide table to split, got ${chunks.length} chunk(s)`);
    for (const ch of chunks) {
      assert.equal(ch.isTable, true);
      assert.ok(ch.text.startsWith(header), "every split table chunk must repeat header row");
    }
    assert.ok(
      chunks[chunks.length - 1].text.includes("جمع کل"),
      "final chunk must preserve trailing summary row"
    );
  });

  it("preserves accurate multi-line boundaries and line coordinates when splitting oversized sections", () => {
    const lines = Array.from(
      { length: 24 },
      (_, idx) =>
        `بند تفصیلی شماره ${idx + 1}: الزامات نگهداری سوابق مالیاتی و کنترل داخلی واحد حسابرسی برای دوره ${1400 + (idx % 5)} الزامی است.`
    );
    const docText = `# فصل اول\n${lines.join("\n")}`;
    const chunks = chunkPersianDocument(docText, {
      documentId: "doc-multiline",
      documentTitle: "آیین‌نامه مالی",
      maxTokens: 120,
      overlapRatio: 0.1,
    });

    assert.ok(chunks.length >= 3);
    // Newlines between distinct original lines should be preserved (not flattened into one line)
    assert.ok(chunks.some((c) => c.text.includes("\n")));
    // Line ranges should advance monotonically across chunks
    for (let i = 1; i < chunks.length; i += 1) {
      assert.ok(
        (chunks[i].startLine ?? 0) >= (chunks[i - 1].startLine ?? 0),
        "startLine must advance monotonically"
      );
      assert.ok(
        (chunks[i].endLine ?? 0) >= (chunks[i].startLine ?? 0),
        "endLine must be >= startLine"
      );
    }
    assert.equal(chunks[chunks.length - 1].endLine, lines.length + 1);
  });

  it("deduplicates Persian, Arabic, and Latin digit forms in extractCrossReferences without mutating surface text", () => {
    const raw =
      "بر اساس ماده ۷ و ماده 7 و ماده ٧ و تبصره ۲ و تبصره 2 و همچنین پیوست ۱ باید بررسی شود.";
    const refs = extractCrossReferences(raw);
    assert.equal(refs.length, 3);
    assert.equal(refs[0], "ماده ۷");
    assert.equal(refs[1], "تبصره ۲");
    assert.equal(refs[2], "پیوست ۱");
  });
});

describe("Deep RAG Pipeline Audit — Embedding & Folder Path Consistency", () => {
  it("includes folderPath consistently in buildChunkEmbeddingInput without duplicating when already in headingPath", () => {
    const baseChunk = {
      id: "ch-1",
      position: 0,
      section: "ماده ۴",
      headingPath: "قرارداد پیمانکاری > ماده ۴",
      pageLabel: "صفحه ۱",
      text: "سقف جریمه تاخیر ۱۰ درصد است.",
    };
    const withFolder = buildChunkEmbeddingInput(
      baseChunk,
      "قرارداد پیمانکاری",
      undefined,
      "حقوقی / قراردادهای ۱۴۰۴"
    );
    assert.ok(withFolder.includes("پوشه: حقوقی / قراردادهای ۱۴۰۴"));
    assert.ok(withFolder.includes("سقف جریمه تاخیر ۱۰ درصد است."));

    const chunkAlreadyHavingFolder = {
      ...baseChunk,
      headingPath: "حقوقی / قراردادهای ۱۴۰۴ / قرارداد پیمانکاری > ماده ۴",
    };
    const noDup = buildChunkEmbeddingInput(
      chunkAlreadyHavingFolder,
      "قرارداد پیمانکاری",
      undefined,
      "حقوقی / قراردادهای ۱۴۰۴"
    );
    assert.equal(
      noDup.split("حقوقی / قراردادهای ۱۴۰۴").length - 1,
      1,
      "folderPath should not be duplicated when already embedded in headingPath"
    );
  });

  it("forwards doc.folderPath inside reembedDocumentsForIndex so train/serve embedding inputs match", async () => {
    const capturedInputs: string[] = [];
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as { input?: string[] };
      if (Array.isArray(body.input)) {
        capturedInputs.push(...body.input);
      }
      return new Response(
        JSON.stringify({
          data: (body.input ?? []).map((_, index) => ({
            index,
            embedding: [0.6, 0.8, 0, 0],
          })),
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }) as typeof fetch;

    try {
      const doc: SourceDocument = {
        id: "doc-folder-reembed",
        title: "سیاست خرید",
        format: "markdown",
        folderId: "f-fin",
        folderPath: "مالی / تدارکات",
        status: "ready",
        sizeBytes: 1024,
        updatedAt: "هم‌اکنون",
        summary: "سیاست خرید",
        chunks: [
          {
            id: "ch-1",
            position: 0,
            section: "بند ۱",
            headingPath: "سیاست خرید > بند ۱",
            pageLabel: "خط ۱",
            text: "سقف خرید مستقیم ۵۰ میلیون ریال است.",
          },
        ],
      };

      const res = await reembedDocumentsForIndex(
        [doc],
        {
          id: "idx-local-test",
          label: "Local Test",
          runnerKind: "openai_compatible",
          baseUrl: "http://127.0.0.1:11434/v1",
          modelId: "bge-m3",
          dimensions: 4,
          sendDimensionsParam: false,
          cosineFloor: 0.45,
          semanticWeight: 0.65,
          maxTokens: 2048,
          status: "building",
          createdAt: "هم‌اکنون",
          chunkCount: 0,
        },
        true
      );

      assert.equal(res.ok, true);
      assert.equal(capturedInputs.length, 1);
      assert.ok(capturedInputs[0].includes("پوشه: مالی / تدارکات"));
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});

describe("Deep RAG Pipeline Audit — Orthographic Recall, Monotonic Reranker & Multi-Hop Deduplication", () => {
  it("recalls Arabic-script (ك/ي/ة) and ZWNJ corpus chunks in fast/offline mode while keeping stored chunk.text untouched", async () => {
    const rawArabicText =
      "شركت پارس در گزارش مالي خود اعلام كرد كه پرداخت سود سهامداران به‌صورت سالانه انجام مي شود.";
    const doc: SourceDocument = {
      id: "doc-arabic-pdf",
      title: "گزارش مالي شركت پارس",
      format: "pdf",
      folderId: null,
      status: "ready",
      sizeBytes: 2048,
      updatedAt: "هم‌اکنون",
      summary: rawArabicText,
      chunks: [
        {
          id: "ch-ar-1",
          position: 0,
          section: "بخش مالی",
          headingPath: "گزارش مالي > بخش مالی",
          pageLabel: "صفحه ۱",
          text: rawArabicText,
        },
      ],
    };

    const variants = expandPersianQueryVariants(["شرکت", "مالی", "می‌شود"]);
    assert.ok(variants.includes("شركت"));
    assert.ok(variants.includes("مالي"));
    assert.ok(variants.includes("میشود"));

    const query = "وضعیت گزارش مالی شرکت پارس چیست؟";
    const plan = buildFallbackQueryPlan(query, undefined);
    const lexicalOnlyConfig: PersianRagConfig = {
      ...INITIAL_PERSIAN_RAG_CONFIG,
      profile: "fast",
      activeIndexId: "idx-lexical",
      embeddingIndexes: [
        {
          id: "idx-lexical",
          label: "Lexical Only",
          runnerKind: "local_lexical_fallback",
          baseUrl: "",
          modelId: "bm25",
          dimensions: 0,
          sendDimensionsParam: false,
          cosineFloor: 0.45,
          semanticWeight: 0.5,
          maxTokens: 2048,
          status: "active",
          createdAt: "هم‌اکنون",
          chunkCount: 1,
        },
      ],
    };

    const res = await retrieveHybridPersian({
      query,
      queryPlan: plan,
      docs: [doc],
      config: lexicalOnlyConfig,
      airGapped: true,
    });

    assert.equal(res.abstained, false);
    assert.equal(res.citations.length, 1);
    // Zero-normalization invariant: returned excerpt is bit-for-bit identical to stored Arabic text
    assert.equal(res.citations[0].excerpt, rawArabicText);
  });

  it("maintains strict monotonic reranker scores so omitted candidates never outscore ranked items", async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () =>
      new Response(
        JSON.stringify({
          choices: [
            {
              message: {
                content: JSON.stringify({ ranked_ids: ["c2", "c3"] }),
              },
            },
          ],
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      )) as typeof fetch;

    try {
      const makeCand = (id: string, fusedScore: number) => ({
        doc: {
          id: "doc-r",
          title: "سند آزمون",
          format: "markdown" as const,
          folderId: null,
          status: "ready" as const,
          sizeBytes: 512,
          updatedAt: "هم‌اکنون",
          summary: "",
          chunks: [],
        },
        chunk: {
          id,
          position: 0,
          section: id,
          pageLabel: "خط ۱",
          text: `متن نمونه ${id}`,
        },
        chunkIdx: 0,
        lexicalScore: fusedScore,
        termCoverage: 0.8,
        rawCosine: 0,
        semanticScore: 0,
        fusedScore,
      });

      const candidates = [
        makeCand("ch-high-fused-omitted", 0.95),
        makeCand("ch-rank-1", 0.4),
        makeCand("ch-rank-2", 0.3),
      ];

      const config: PersianRagConfig = {
        ...INITIAL_PERSIAN_RAG_CONFIG,
        profile: "balanced",
        reranker: {
          ...INITIAL_PERSIAN_RAG_CONFIG.reranker,
          enabled: true,
          providerKind: "llm_listwise",
        },
        utilityLlm: {
          enabled: true,
          providerKind: "openai_compatible",
          baseUrl: "http://127.0.0.1:11434/v1",
          modelId: "qwen3:8b",
        },
      };

      const res = await rerankCandidates("پرسش نمونه", candidates, config, true);
      assert.equal(res.usedReranker, true);
      assert.equal(res.candidates[0].chunk.id, "ch-rank-1");
      assert.equal(res.candidates[1].chunk.id, "ch-rank-2");
      assert.equal(res.candidates[2].chunk.id, "ch-high-fused-omitted");

      const s0 = res.candidates[0].rerankScore ?? 0;
      const s1 = res.candidates[1].rerankScore ?? 0;
      const s2 = res.candidates[2].rerankScore ?? 0;
      assert.ok(s0 > s1, `expected rank-1 (${s0}) > rank-2 (${s1})`);
      assert.ok(
        s1 > s2,
        `expected rank-2 (${s1}) > omitted item (${s2}) to prevent score inversion`
      );
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it("embeds missing corpus chunks ONCE across multi-hop primary + sub-queries instead of 4x in parallel", async () => {
    let documentEmbedCalls = 0;
    let queryEmbedCalls = 0;
    const origFetch = globalThis.fetch;

    globalThis.fetch = (async (_url: string | URL | Request, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as { input?: string[] };
      const inputs = Array.isArray(body.input) ? body.input : [];
      if (inputs.length === 1 && inputs[0].startsWith("query: ")) {
        queryEmbedCalls += 1;
      } else {
        documentEmbedCalls += 1;
      }
      return new Response(
        JSON.stringify({
          data: inputs.map((_, index) => ({
            index,
            embedding: [0.8, 0.6, 0, 0],
          })),
        }),
        { status: 200, headers: { "Content-Type": "application/json" } }
      );
    }) as typeof fetch;

    try {
      const unembeddedDocs: SourceDocument[] = [
        {
          id: "doc-contract",
          title: "قرارداد پیمانکاری ۱۴۰۴",
          format: "markdown",
          folderId: null,
          status: "ready",
          sizeBytes: 1200,
          updatedAt: "هم‌اکنون",
          summary: "قرارداد",
          chunks: [
            {
              id: "ch-c1",
              position: 0,
              section: "ماده ۵",
              pageLabel: "خط ۱",
              text: "بر اساس قرارداد، سقف جریمه تأخیر ۱۰ درصد مبلغ کل فاکتور است.",
            },
          ],
        },
        {
          id: "doc-invoice",
          title: "فاکتور پرداخت پیمانکاری ۱۴۰۴",
          format: "markdown",
          folderId: null,
          status: "ready",
          sizeBytes: 1200,
          updatedAt: "هم‌اکنون",
          summary: "فاکتور",
          chunks: [
            {
              id: "ch-i1",
              position: 0,
              section: "جدول فاکتور",
              pageLabel: "خط ۱",
              text: "مبلغ جریمه کسرشده در فاکتور ۱۲ درصد ثبت شده که با قرارداد تعارض دارد.",
            },
          ],
        },
      ];

      const ragConfig: PersianRagConfig = {
        ...INITIAL_PERSIAN_RAG_CONFIG,
        profile: "fast",
        activeIndexId: "idx-local-vec",
        embeddingIndexes: [
          {
            id: "idx-local-vec",
            label: "Local Vector",
            runnerKind: "openai_compatible",
            baseUrl: "http://127.0.0.1:11434/v1",
            modelId: "bge-m3",
            dimensions: 4,
            sendDimensionsParam: false,
            cosineFloor: 0.45,
            semanticWeight: 0.65,
            queryPrefix: "query: ",
            documentPrefix: "passage: ",
            maxTokens: 2048,
            status: "active",
            createdAt: "هم‌اکنون",
            chunkCount: 2,
          },
        ],
      };

      const multiHopQuery =
        "تطبیق سقف جریمه قرارداد پیمانکاری در مقایسه با مبلغ کسرشده در فاکتور پرداخت چگونه است؟";

      const result = await orchestrateDeepPersianResearch({
        query: multiHopQuery,
        docs: unembeddedDocs,
        ragConfig,
        mode: "agentic",
        airGapped: true,
      });

      assert.equal(result.abstained, false);
      assert.equal(result.usedVectors, true);
      assert.ok(
        (result.queryPlan.subQueries?.length ?? 0) >= 2,
        "test precondition: multi-hop query should generate >= 2 sub-queries"
      );
      assert.equal(
        documentEmbedCalls,
        1,
        `missing chunks should be embedded exactly ONCE across all hops, got ${documentEmbedCalls}`
      );
      assert.ok(queryEmbedCalls >= 3, `expected primary + sub-query embeddings, got ${queryEmbedCalls}`);
    } finally {
      globalThis.fetch = origFetch;
    }
  });
});

describe("Deep RAG Pipeline Audit — Ingest Route Error Handling & Quota", () => {
  it("returns HTTP 422 with a clear Persian parse error instead of HTTP 500 for corrupted .xlsx uploads", async () => {
    const formData = new FormData();
    const corruptXlsx = new File(
      [new Uint8Array([0xde, 0xad, 0xbe, 0xef, 0x00, 0x01])],
      "corrupt-report.xlsx",
      {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }
    );
    formData.append("file", corruptXlsx);
    formData.append("airGapped", "true");

    const req = new NextRequest("http://localhost:3000/api/rag/ingest", {
      method: "POST",
      body: formData,
    });
    const res = await ingestPost(req);
    assert.equal(res.status, 422);
    const body = (await res.json()) as { error?: string; code?: string };
    assert.equal(body.code, "BINARY_PARSE_FAILED");
    assert.ok(typeof body.error === "string" && body.error.length > 5);
  });

  it("enforces quotaLimitBytes passed via multipart FormData on POST /api/rag/ingest", async () => {
    const formData = new FormData();
    const bigTxt = new File(["متن آزمایشی ".repeat(300)], "over-quota.md", {
      type: "text/markdown",
    });
    formData.append("file", bigTxt);
    formData.append("airGapped", "true");
    formData.append("quotaLimitBytes", "100");

    const req = new NextRequest("http://localhost:3000/api/rag/ingest", {
      method: "POST",
      body: formData,
    });
    const res = await ingestPost(req);
    assert.equal(res.status, 413);
    const body = (await res.json()) as { code?: string };
    assert.equal(body.code, "QUOTA_EXCEEDED");
  });
});
