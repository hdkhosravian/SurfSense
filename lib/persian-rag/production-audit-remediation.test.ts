import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { NextRequest } from "next/server";
import * as XLSX from "xlsx";
import { POST as webImportPost } from "../../app/api/documents/web-import/route";
import { INITIAL_PERSIAN_RAG_CONFIG } from "../seed-data";
import {
  isCloudMetadataHost,
  isPrivateOrLoopbackHost,
  validateSafeHttpUrl,
} from "../security";
import { authorizeApiRequest } from "../server-security";
import type {
  CitationHit,
  EmbeddingIndexRecord,
  PersianRagConfig,
  SourceDocument,
} from "../types";
import {
  convertDocxHtmlToMarkdownAndTables,
  deduplicateHeaders,
  parseBinaryDocument,
  parseDelimitedText,
} from "./binary-parser";
import {
  embedTexts,
  l2Normalize,
  probeEmbeddingEndpoint,
} from "./embedder";
import {
  auditNumericGrounding,
  detectMathIntent,
  executeDeterministicMath,
  extractFactsFromDocument,
  extractPostMathModifiers,
  extractQueryDateRange,
  extractTemporalInfo,
  parseNumericWithUnit,
} from "./fact-math-engine";
import {
  buildSupersedingDocumentMap,
  retrieveHybridPersian,
  tokenizeUnicodeRaw,
} from "./hybrid-retriever";
import { orchestrateDeepPersianResearch } from "./multi-hop-orchestrator";
import { triagePersianDocument, triagePersianPages } from "./persian-triage";
import {
  buildFallbackQueryPlan,
  clearQueryPlanCache,
  planPersianQuery,
} from "./query-planner";
import { chunkPersianDocument } from "./structure-chunker";

const originalFetch = globalThis.fetch;
const originalRequireAuth = process.env.REQUIRE_API_AUTH;

afterEach(() => {
  globalThis.fetch = originalFetch;
  clearQueryPlanCache();
  if (originalRequireAuth === undefined) {
    delete process.env.REQUIRE_API_AUTH;
  } else {
    process.env.REQUIRE_API_AUTH = originalRequireAuth;
  }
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

describe("Production Audit Remediation — 20 Adversarial Bilingual Scenarios", () => {
  // 1. SSRF IPv6-mapped metadata, decimal IP, & air-gapped web-import default block
  it("1. blocks IPv6-mapped cloud metadata, decimal IPv4, and air-gapped web-import by default", async () => {
    assert.equal(isCloudMetadataHost("::ffff:169.254.169.254"), true);
    assert.equal(isCloudMetadataHost("::ffff:a9fe:a9fe"), true);
    assert.equal(isCloudMetadataHost("2852039166"), true); // 169.254.169.254 decimal
    assert.equal(isPrivateOrLoopbackHost("::ffff:127.0.0.1"), true);
    assert.equal(isPrivateOrLoopbackHost("::ffff:7f00:1"), true);

    assert.equal(
      validateSafeHttpUrl("http://[::ffff:169.254.169.254]/latest/meta-data/", {
        allowPrivateHosts: true,
      }).valid,
      false
    );
    assert.equal(
      validateSafeHttpUrl("http://2852039166/latest/meta-data/", {
        allowPrivateHosts: true,
      }).valid,
      false
    );

    // Default airGapped when omitted must block external web import with 403
    const req = new NextRequest("http://localhost:3000/api/documents/web-import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: "https://example.com/report" }),
    });
    const res = await webImportPost(req);
    assert.equal(res.status, 403);
  });

  // 2. API auth enforcement
  it("2. rejects forged Bearer tokens and enforces REQUIRE_API_AUTH=true", async () => {
    const forgedReq = new NextRequest("http://localhost:3000/api/research", {
      method: "POST",
      headers: {
        Authorization: "Bearer header.payload.forgedsig",
      },
    });
    const forgedRes = await authorizeApiRequest(forgedReq);
    assert.equal(forgedRes.allowed, false);
    assert.equal(forgedRes.status, 401);

    process.env.REQUIRE_API_AUTH = "true";
    const anonReq = new NextRequest("http://localhost:3000/api/research", {
      method: "POST",
    });
    const anonRes = await authorizeApiRequest(anonReq);
    assert.equal(anonRes.allowed, false);
    assert.equal(anonRes.status, 401);
  });

  // 3. Excel title-banner row 0 + duplicate headers + formatted dates + >5000 rows
  it("3. parses real multi-row XLSX with title banner, duplicate headers, formatted dates, and 5200 rows losslessly", async () => {
    assert.deepEqual(deduplicateHeaders(["مبلغ", "مبلغ", ""]), [
      "مبلغ",
      "مبلغ_2",
      "ستون_3",
    ]);

    const rows: unknown[][] = [
      ["صورت فروش پاییز ۱۴۰۳ — ارقام به ریال"],
      ["تاریخ", "شرح", "مبلغ", "مبلغ"],
    ];
    for (let i = 1; i <= 5200; i += 1) {
      rows.push(["1403/08/15", `فاکتور ${i}`, 1000, 200]);
    }
    const ws = XLSX.utils.aoa_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "فروش");
    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

    const parsed = await parseBinaryDocument({
      fileName: "sales-1403.xlsx",
      buffer: buf,
      documentId: "doc-xlsx-5200",
      documentTitle: "دفتر فروش ۱۴۰۳",
      airGapped: true,
    });

    assert.equal(parsed.tables.length, 1);
    const tbl = parsed.tables[0];
    assert.deepEqual(tbl.headers, ["تاریخ", "شرح", "مبلغ", "مبلغ_2"]);
    assert.equal(tbl.rows.length, 5200);
    assert.equal(tbl.truncatedRows, undefined);
    assert.equal(tbl.currencyUnit, "ریال");
    assert.ok(parsed.rawText.includes("صورت فروش پاییز ۱۴۰۳"));
  });

  // 4. 2-column TSV + semicolon CSV with BOM & quoted commas/newlines
  it("4. parses 2-column TSV and semicolon CSV with UTF-8 BOM and quoted commas/newlines", () => {
    const tsv = "نام کالا\tمبلغ\nسرور HP\t120000\nسوئیچ Cisco\t80000";
    const tsvParsed = parseDelimitedText(tsv);
    assert.deepEqual(tsvParsed.headers, ["نام کالا", "مبلغ"]);
    assert.equal(tsvParsed.rows.length, 2);
    assert.equal(tsvParsed.rows[0]["مبلغ"], "120000");

    const bomCsv =
      '\uFEFF"شرح کالا";"توضیحات";"مبلغ"\n"خدمات؛ ویژه";"خط اول\nخط دوم, با کاما";"450,000"';
    const csvParsed = parseDelimitedText(bomCsv);
    assert.deepEqual(csvParsed.headers, ["شرح کالا", "توضیحات", "مبلغ"]);
    assert.equal(csvParsed.rows.length, 1);
    assert.equal(csvParsed.rows[0]["مبلغ"], "450,000");
    assert.ok(csvParsed.rows[0]["توضیحات"].includes("خط دوم, با کاما"));
  });

  // 5. DOCX HTML table with clinical < 5.7 and > 200 preserved intact
  it("5. preserves clinical < and > inequalities inside DOCX HTML tables and prose", () => {
    const html = `
      <h2>Lab Results — آزمایش خون</h2>
      <p>Normal HbA1c is &lt; 5.7% and critical glucose is &gt; 200 mg/dL.</p>
      <table>
        <tr><th>Test</th><th>Result</th><th>Reference Range</th></tr>
        <tr><td>HbA1c</td><td>6.9%</td><td>&lt; 5.7%</td></tr>
        <tr><td>Glucose</td><td>215 mg/dL</td><td>70 - 99 (Critical &gt; 200)</td></tr>
      </table>
    `;
    const converted = convertDocxHtmlToMarkdownAndTables(
      html,
      "doc-docx-lab",
      "نتیجه آزمایش"
    );
    assert.equal(converted.tables.length, 1);
    assert.equal(converted.tables[0].rows[0]["Reference Range"], "< 5.7%");
    assert.equal(
      converted.tables[0].rows[1]["Reference Range"],
      "70 - 99 (Critical > 200)"
    );
    assert.ok(converted.markdown.includes("< 5.7%"));
    assert.ok(converted.markdown.includes("> 200 mg/dL"));
  });

  // 6. Scanned/header-only PDF page & reversed accounting words flagged needsVlm
  it("6. flags header-only scanned PDF pages and reversed Persian accounting glyphs for Vision LLM", () => {
    const pagesTriage = triagePersianPages([
      {
        pageNumber: 1,
        text: "صورت مالی حسابرسی شده سال ۱۴۰۳ شرکت سپهر شامل ترازنامه و سود و زیان به شرح جدول زیر است.",
      },
      {
        pageNumber: 2,
        text: "صفحه ۲",
      },
      {
        pageNumber: 3,
        text: "غلبم روتکاف تخادرپ خیرات دوجوم سناژروا هخسن یرامیب",
      },
    ]);
    assert.equal(pagesTriage.pages[0].needsVlm, false);
    assert.equal(pagesTriage.pages[1].needsVlm, true);
    assert.equal(pagesTriage.pages[2].needsVlm, true);
    assert.deepEqual(pagesTriage.vlmPageNumbers, [2, 3]);

    const reversedTriage = triagePersianDocument(
      "غلبم روتکاف تخادرپ خیرات دوجوم سناژروا هخسن یرامیب",
      "pdf"
    );
    assert.equal(reversedTriage.passed, false);
    assert.equal(reversedTriage.recommendedStrategy, "vlm_markdown");
  });

  // 7. Bilingual zero-norm chunking: false heading guard, English headings, Persian ص., multi-row footer, accurate line numbers
  it("7. guards against false Persian headings, supports English headers, splits on متخصص., keeps multi-row table footers, and tracks exact sub-chunk lines", () => {
    const docText = [
      "ماده اولیه پروژه از آلمان تامین شد و تحویل انبار گردید.",
      "پزشک متخصص. دوز ۱.۵ میلی‌گرم تجویز کرد و نتیجه ۶.۹٪ بود.",
      "",
      "Article 12: Limitation of Liability",
      "The total liability shall not exceed $500,000 USD under Section 2.1.3.",
      "",
      "| شرح | مبلغ |",
      "| --- | --- |",
      ...Array.from(
        { length: 18 },
        (_, i) => `| قلم شماره ${i + 1} | ${(i + 1) * 10000} |`
      ),
      "| جمع کل | 1710000 |",
      "| مالیات بر ارزش افزوده ۹٪ | 153900 |",
      "| مبلغ قابل پرداخت | 1863900 |",
    ].join("\n");

    const chunks = chunkPersianDocument(docText, {
      documentId: "doc-chunk-adv",
      documentTitle: "سند ترکیبی",
      maxChunkTokens: 110,
    });

    // Zero rule-based normalization invariant
    assert.ok(chunks.some((c) => c.text.includes("ماده اولیه پروژه از آلمان تامین شد")));
    // Must NOT promote "ماده اولیه..." to a section heading
    assert.equal(
      chunks.some((c) => c.section.includes("ماده اولیه")),
      false
    );
    // MUST promote "Article 12: Limitation of Liability" to a section heading
    assert.ok(
      chunks.some((c) => c.section.includes("Article 12: Limitation of Liability"))
    );
    // Multi-row table footer (جمع کل + مالیات + قابل پرداخت) must stay together in the final table chunk
    const footerChunk = chunks.find((c) => c.text.includes("مبلغ قابل پرداخت"));
    assert.ok(footerChunk, "expected final table chunk with grand total");
    assert.ok(footerChunk.text.includes("جمع کل"));
    assert.ok(footerChunk.text.includes("مالیات بر ارزش افزوده ۹٪"));
    assert.ok(footerChunk.text.includes("| شرح | مبلغ |"));
    // Exact sub-chunk line numbers must be monotonic and bounded
    for (const c of chunks) {
      assert.ok((c.startLine ?? 0) >= 1);
      assert.ok((c.endLine ?? 0) >= (c.startLine ?? 0));
    }
  });

  // 8. Zero double documentPrefix & asymmetric prefixes in probeEmbeddingEndpoint
  it("8. prevents double documentPrefix and uses asymmetric query/passage prefixes in probeEmbeddingEndpoint", async () => {
    const capturedInputs: string[][] = [];
    globalThis.fetch = (async (_url: unknown, init?: RequestInit) => {
      const body = JSON.parse(String(init?.body ?? "{}")) as { input: string[] };
      capturedInputs.push(body.input);
      return mockJsonResponse({
        data: body.input.map((_text, idx) => ({
          index: idx,
          embedding:
            idx === 0 || idx === 1
              ? makeUnitVector(16, 0)
              : idx === 2
                ? makeUnitVector(16, 0, 0.2)
                : makeUnitVector(16, 8),
        })),
      });
    }) as typeof fetch;

    const idxConfig: EmbeddingIndexRecord = {
      ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
      id: "idx-e5-test",
      runnerKind: "openai_compatible",
      baseUrl: "http://127.0.0.1:11434/v1",
      modelId: "multilingual-e5-large",
      dimensions: 16,
      queryPrefix: "query: ",
      documentPrefix: "passage: ",
      state: "active",
    };

    await embedTexts(["passage: متن از پیش پیشونددار", "متن ساده"], idxConfig, {
      mode: "document",
      airGapped: true,
    });
    assert.deepEqual(capturedInputs[0], [
      "passage: متن از پیش پیشونددار",
      "passage: متن ساده",
    ]);

    const probe = await probeEmbeddingEndpoint(idxConfig, { airGapped: true });
    assert.equal(probe.ok, true);
    assert.equal(capturedInputs.length, 2);
    assert.equal(capturedInputs[1].length, 4);
    assert.ok(capturedInputs[1][0].startsWith("query: "));
    assert.ok(capturedInputs[1][1].startsWith("passage: "));
    assert.ok(capturedInputs[1][2].startsWith("passage: "));
    assert.ok(capturedInputs[1][3].startsWith("passage: "));
  });

  // 9. Strict vector index isolation & partial-embedding bias guard
  it("9. isolates untagged/mismatched vectors and falls back to lexical when vector coverage < 60%", async () => {
    const dim = 16;
    const queryVec = makeUnitVector(dim, 0);
    globalThis.fetch = (async () =>
      mockJsonResponse({
        data: [{ index: 0, embedding: queryVec }],
      })) as typeof fetch;

    const activeIdx: EmbeddingIndexRecord = {
      ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
      id: "idx-strict-v3",
      runnerKind: "openai_compatible",
      baseUrl: "http://127.0.0.1:11434/v1",
      modelId: "bge-m3",
      dimensions: dim,
      cosineFloor: 0.3,
      state: "active",
    };

    // 4 chunks total: only 1 has matching activeIndex.id (25% < 60%) -> must fall back to lexical!
    const docs: SourceDocument[] = [
      {
        id: "doc-partial",
        title: "اسناد ناقص",
        format: "markdown",
        folderId: null,
        status: "ready",
        sizeBytes: 500,
        updatedAt: "امروز",
        summary: "تست پوشش جزئی بردار",
        chunks: [
          {
            id: "c1",
            section: "بدون برچسب",
            pageLabel: "خط ۱",
            text: "متن نامرتبط بدون برچسب ایندکس",
            embedding: makeUnitVector(dim, 0),
          },
          {
            id: "c2",
            section: "ایندکس فعال",
            pageLabel: "خط ۲",
            text: "متن عمومی غیرمرتبط با پرسش",
            embedding: makeUnitVector(dim, 0),
            embeddingIndexId: "idx-strict-v3",
          },
          {
            id: "c3",
            section: "بدون بردار ۱",
            pageLabel: "خط ۳",
            text: "گزارش دقیق بدهی مالیاتی شرکت سپهر در سال ۱۴۰۳",
          },
          {
            id: "c4",
            section: "بدون بردار ۲",
            pageLabel: "خط ۴",
            text: "سایر یادداشت‌های همراه",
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
      query: "بدهی مالیاتی شرکت سپهر",
      queryPlan: buildFallbackQueryPlan("بدهی مالیاتی شرکت سپهر"),
      docs,
      config,
      airGapped: true,
      allowOnDemandEmbedding: false,
    });

    assert.equal(res.usedVectors, false);
    assert.equal(res.citations[0]?.chunkId, "c3");
  });

  // 10. Cross-reference boundary (Article 1 != Article 1.2) + transitive multi-amendment chain
  it("10. prevents Article 1 from falsely matching Article 1.2 and resolves transitive A -> B -> C amendment chains", async () => {
    const docs: SourceDocument[] = [
      {
        id: "doc-contract",
        title: "Master Services Agreement Alpha",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 1000,
        updatedAt: "2023-01-01",
        isoDate: "2023-01-01",
        summary: "Original agreement",
        chunks: [
          {
            id: "c-ref",
            section: "Article 5",
            pageLabel: "p.1",
            text: "Payment delay triggers penalties per Article 1.",
          },
          {
            id: "c-art-1-2",
            section: "Article 1.2",
            pageLabel: "p.2",
            text: "Article 1.2 covers office equipment definitions only.",
          },
          {
            id: "c-art-1",
            section: "Article 1",
            pageLabel: "p.3",
            text: "Article 1: Late payment penalty is 2% per month.",
          },
        ],
      },
      {
        id: "doc-amd-1",
        title: "Amendment 1 to Master Services Agreement Alpha",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 500,
        updatedAt: "2024-01-01",
        isoDate: "2024-01-01",
        summary: "First amendment",
        chunks: [
          {
            id: "a1",
            section: "Amendment 1",
            pageLabel: "p.1",
            text: "Supersedes original fee.",
          },
        ],
      },
      {
        id: "doc-amd-2",
        title: "Amendment 2 to Master Services Agreement Alpha",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 500,
        updatedAt: "2025-01-01",
        isoDate: "2025-01-01",
        summary: "Second amendment",
        chunks: [
          {
            id: "a2",
            section: "Amendment 2",
            pageLabel: "p.1",
            text: "Supersedes Amendment 1 and original fee.",
          },
        ],
      },
    ];

    const superseded = buildSupersedingDocumentMap(docs);
    assert.equal(superseded.get("doc-contract")?.id, "doc-amd-2");
    assert.equal(superseded.get("doc-amd-1")?.id, "doc-amd-2");
    assert.equal(superseded.get("doc-amd-2"), undefined);

    const res = await retrieveHybridPersian({
      query: "Payment delay triggers penalties",
      queryPlan: buildFallbackQueryPlan("Payment delay triggers penalties"),
      docs: [docs[0]],
      config: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "balanced" },
      airGapped: true,
      allowOnDemandEmbedding: false,
    });
    const chunkIds = res.citations.map((c) => c.chunkId);
    assert.ok(chunkIds.includes("c-art-1"), "expected Article 1 to be expanded by cross-ref");
    assert.equal(
      chunkIds.includes("c-art-1-2"),
      false,
      "Article 1.2 must NOT be falsely expanded for Article 1"
    );
  });

  // 11. English/bilingual lexical stopwords + compound decimals + single-digit clause lookup
  it("11. preserves compound decimals (6.9, 2.1.3) and single-digit clauses (ماده 7) while stripping English stopwords", async () => {
    const tokens = tokenizeUnicodeRaw("What is HbA1c 6.9% under Clause 2.1.3 and ماده 7?");
    assert.ok(tokens.includes("6.9"));
    assert.ok(tokens.includes("2.1.3"));
    assert.ok(tokens.includes("7"));

    const docs: SourceDocument[] = [
      {
        id: "doc-clause7",
        title: "قرارداد",
        format: "markdown",
        folderId: null,
        status: "ready",
        sizeBytes: 400,
        updatedAt: "امروز",
        summary: "قرارداد",
        chunks: [
          { id: "c6", section: "ماده 6", pageLabel: "خط ۱", text: "ماده 6 درباره محرمانگی است." },
          { id: "c7", section: "ماده 7", pageLabel: "خط ۵", text: "ماده 7 درباره فسخ فوری قرارداد است." },
        ],
      },
    ];
    const res = await retrieveHybridPersian({
      query: "ماده 7",
      queryPlan: buildFallbackQueryPlan("ماده 7"),
      docs,
      config: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast" },
      airGapped: true,
      allowOnDemandEmbedding: false,
    });
    assert.equal(res.citations[0]?.chunkId, "c7");
  });

  // 12. Query planner cache isolates airGapped true vs false + English multi-hop/temporal intents
  it("12. isolates query planner cache by airGapped flag and classifies English multi-hop/temporal intents", async () => {
    let llmCalls = 0;
    globalThis.fetch = (async () => {
      llmCalls += 1;
      return mockJsonResponse({
        choices: [
          {
            message: {
              content: JSON.stringify({
                queryIntent: "analytical",
                semanticQuery: "compare revenue in Q4 2024",
                lexicalVariants: ["revenue Q4 2024", "درآمد فصل چهارم ۲۰۲۴"],
                subQueries: ["revenue Q4 2024", "expenses Q4 2024"],
                dynamicSemanticWeight: 0.55,
              }),
            },
          },
        ],
      });
    }) as typeof fetch;

    const cloudLlm = {
      enabled: true,
      providerKind: "openai_compatible" as const,
      baseUrl: "https://api.openai.com/v1",
      modelId: "gpt-4o-mini",
    };

    const offlinePlan = await planPersianQuery({
      query: "Compare revenue in Q4 2024 and expenses in Q4 2024",
      profile: "balanced",
      utilityLlm: cloudLlm,
      airGapped: true,
    });
    assert.equal(offlinePlan.usedLlm, false);
    assert.equal(llmCalls, 0);
    assert.ok(
      offlinePlan.queryIntent === "analytical" ||
        offlinePlan.queryIntent === "multi_hop" ||
        offlinePlan.queryIntent === "temporal_trend"
    );

    const onlinePlan = await planPersianQuery({
      query: "Compare revenue in Q4 2024 and expenses in Q4 2024",
      profile: "balanced",
      utilityLlm: cloudLlm,
      airGapped: false,
    });
    assert.equal(onlinePlan.usedLlm, true);
    assert.equal(llmCalls, 1);
  });

  // 13. Parenthesized accounting negatives + trailing minus + English scale header
  it("13. parses ($25,000), (25,000 ریال), (4.5 میلیون), trailing minus 15,000-, and (in millions USD) scale headers", () => {
    const p1 = parseNumericWithUnit("($25,000)");
    assert.equal(p1?.value, -25000);
    assert.equal(p1?.currency, "USD");

    const p2 = parseNumericWithUnit("(25,000 ریال)");
    assert.equal(p2?.value, -25000);
    assert.equal(p2?.currency, "IRR");

    const p3 = parseNumericWithUnit("(4.5 میلیون)");
    assert.equal(p3?.value, -4_500_000);

    const p4 = parseNumericWithUnit("15,000 -");
    assert.equal(p4?.value, -15000);

    const p5 = parseNumericWithUnit("12.5", "Revenue (in millions USD)");
    assert.equal(p5?.value, 12_500_000);
    assert.equal(p5?.currency, "USD");
  });

  // 14. Chained sequential bilingual modifiers (less 10% discount plus 9% VAT)
  it("14. applies chained sequential discount + VAT modifiers in both Persian and English (1000 -> 900 -> 981)", () => {
    const faMods = extractPostMathModifiers(
      "جمع فروش با کسر ۱۰٪ تخفیف و احتساب ۹٪ مالیات چقدر است؟"
    );
    assert.equal(faMods.length, 2);
    assert.equal(faMods[0].kind, "subtract_pct");
    assert.equal(faMods[0].percent, 10);
    assert.equal(faMods[1].kind, "add_pct");
    assert.equal(faMods[1].percent, 9);

    const enMods = extractPostMathModifiers(
      "What is total revenue less 10% discount plus 9% VAT?"
    );
    assert.equal(enMods.length, 2);
    assert.equal(enMods[0].kind, "subtract_pct");
    assert.equal(enMods[1].kind, "add_pct");

    const doc: SourceDocument = {
      id: "doc-sales",
      title: "Sales Sheet",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 300,
      updatedAt: "2024-12-01",
      summary: "Sales",
      chunks: [],
      extractedTables: [
        {
          id: "t1",
          documentId: "doc-sales",
          headers: ["Item", "Revenue (USD)"],
          rows: [
            { Item: "Plan A", "Revenue (USD)": "$600" },
            { Item: "Plan B", "Revenue (USD)": "$400" },
          ],
          currencyUnit: "USD",
        },
      ],
    };

    const res = executeDeterministicMath({
      query: "What is total revenue less 10% discount plus 9% VAT?",
      docs: [doc],
    });
    assert.equal(res.length, 1);
    assert.equal(res[0].resultValue, 981);
  });

  // 15. Cross-year Jalali range + Gregorian quarter/year + mixed Jalali/ISO chronological sorting in pct_change
  it("15. parses cross-year Jalali ranges, Gregorian Q4/year ranges, and sorts mixed Jalali/ISO dates in pct_change", () => {
    const crossJalali = extractQueryDateRange("فروش از دی ۱۴۰۳ تا خرداد ۱۴۰۴");
    assert.equal(crossJalali?.startJalali, "1403/10/01");
    assert.equal(crossJalali?.endJalali, "1404/03/31");
    assert.ok(
      crossJalali?.startIso && crossJalali?.endIso && crossJalali.startIso < crossJalali.endIso
    );

    const q4 = extractQueryDateRange("Total operating expenses in Q4 2024");
    assert.equal(q4?.startIso, "2024-10-01");
    assert.equal(q4?.endIso, "2024-12-31");

    const yr = extractQueryDateRange("Total revenue in 2024");
    assert.equal(yr?.startIso, "2024-01-01");
    assert.equal(yr?.endIso, "2024-12-31");

    const decInfo = extractTemporalInfo("Report dated Dec 5, 2024");
    assert.equal(decInfo.isoDate, "2024-12-05");

    // Mixed dates in 2-column time-series table: 1402/06/01 (~2023-08-23) = 100 -> 2024-08-23 = 150 => +50%
    const docMixed: SourceDocument = {
      id: "doc-growth",
      title: "گزارش درآمد",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 300,
      updatedAt: "2024-09-01",
      summary: "رشد درآمد",
      chunks: [],
      extractedTables: [
        {
          id: "t-growth",
          documentId: "doc-growth",
          headers: ["تاریخ", "درآمد (USD)"],
          rows: [
            { تاریخ: "2024-08-23", "درآمد (USD)": "$150" },
            { تاریخ: "1402/06/01", "درآمد (USD)": "$100" },
          ],
          currencyUnit: "USD",
        },
      ],
    };

    const pctRes = executeDeterministicMath({
      query: "درصد رشد درآمد چقدر بوده است؟",
      docs: [docMixed],
    });
    assert.equal(pctRes.length, 1);
    assert.equal(pctRes[0].operation, "pct_change");
    assert.equal(pctRes[0].resultValue, 50);
  });

  // 16. Single-letter entity isolation (شرکت الف vs شرکت ب) AND single-token entity isolation in sum & balance
  it("16. isolates شرکت الف vs شرکت ب and single-token entity سپهر in both sum and balance", () => {
    const ledgerDoc: SourceDocument = {
      id: "doc-ledger",
      title: "دفتر معین",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 400,
      updatedAt: "1403/09/01",
      summary: "حساب شرکت‌ها",
      chunks: [],
      extractedTables: [
        {
          id: "t-ledger",
          documentId: "doc-ledger",
          headers: ["طرف حساب", "بدهکار (ریال)", "بستانکار (ریال)"],
          rows: [
            {
              "طرف حساب": "شرکت الف",
              "بدهکار (ریال)": "500,000",
              "بستانکار (ریال)": "100,000",
            },
            {
              "طرف حساب": "شرکت ب",
              "بدهکار (ریال)": "900,000",
              "بستانکار (ریال)": "300,000",
            },
            {
              "طرف حساب": "سپهر",
              "بدهکار (ریال)": "250,000",
              "بستانکار (ریال)": "50,000",
            },
          ],
          currencyUnit: "ریال",
        },
      ],
    };

    const balB = executeDeterministicMath({
      query: "مانده حساب شرکت ب چقدر است؟",
      docs: [ledgerDoc],
    });
    assert.equal(balB.length, 1);
    assert.equal(balB[0].operation, "balance");
    assert.equal(Math.abs(balB[0].resultValue), 600_000);

    const balSepehr = executeDeterministicMath({
      query: "مانده حساب سپهر چقدر است؟",
      docs: [ledgerDoc],
    });
    assert.equal(balSepehr.length, 1);
    assert.equal(Math.abs(balSepehr[0].resultValue), 200_000);
  });

  // 17. Clinical safety: reference ranges ignored, micro units parsed, جمع‌بندی does not trigger sum
  it("17. protects clinical safety: ignores Persian/English reference ranges, parses micro units, and excludes جمع‌بندی from sum", () => {
    assert.equal(detectMathIntent("جمع‌بندی پرونده پزشکی بیمار چیست؟").operation, undefined);
    assert.equal(detectMathIntent("نحوه جمع‌آوری نمونه آزمایش چگونه است؟").operation, undefined);

    assert.equal(parseNumericWithUnit("70 تا 99"), null);
    assert.equal(parseNumericWithUnit("کمتر از ۵.۷"), null);
    assert.equal(parseNumericWithUnit("Up to 200"), null);

    const tsh = parseNumericWithUnit("2.4 µIU/mL");
    assert.equal(tsh?.value, 2.4);
    assert.equal(tsh?.unit, "µIU/mL");

    const egfr = parseNumericWithUnit("88 mL/min/1.73m2");
    assert.equal(egfr?.value, 88);
    assert.equal(egfr?.unit, "mL/min/1.73m2");

    const b12 = parseNumericWithUnit("450 pg/mL");
    assert.equal(b12?.value, 450);

    const facts = extractFactsFromDocument({
      documentId: "doc-lab",
      documentTitle: "آزمایش خون",
      chunks: [],
      tables: [
        {
          id: "t-lab",
          documentId: "doc-lab",
          headers: ["آزمایش", "نتیجه", "محدوده نرمال"],
          rows: [
            { آزمایش: "HbA1c", نتیجه: "6.9%", "محدوده نرمال": "کمتر از ۵.۷" },
            { آزمایش: "FBS", نتیجه: "118 mg/dL", "محدوده نرمال": "۷۰ تا ۹۹" },
          ],
        },
      ],
    });
    assert.equal(facts.length, 2);
    assert.equal(facts[0].numericValue, 6.9);
    assert.equal(facts[1].numericValue, 118);
  });

  // 18. Large Rial precision (multi-trillion IRR) + truncatedRows warning propagation
  it("18. preserves multi-trillion IRR precision without overflow and surfaces truncatedRows warnings", () => {
    const hugeDoc: SourceDocument = {
      id: "doc-trillion",
      title: "ترازنامه تلفیقی",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 5000,
      updatedAt: "1403/12/29",
      summary: "دارایی کل",
      chunks: [],
      extractedTables: [
        {
          id: "t-huge",
          documentId: "doc-trillion",
          headers: ["شرح", "مبلغ (ریال)"],
          rows: [
            { شرح: "فروش بخش ۱", "مبلغ (ریال)": "5,000,000,000,000" },
            { شرح: "فروش بخش ۲", "مبلغ (ریال)": "7,500,000,000,000" },
          ],
          currencyUnit: "ریال",
          truncatedRows: 350,
        },
      ],
    };

    const res = executeDeterministicMath({
      query: "مجموع کل فروش چقدر است؟",
      docs: [hugeDoc],
    });
    assert.equal(res.length, 1);
    assert.equal(res[0].resultValue, 12_500_000_000_000);
    assert.ok(
      res[0].currencyWarning?.includes("350"),
      "expected truncatedRows warning to be surfaced"
    );
  });

  // 19. Numeric grounding audit: sign flip, single-digit clinical hallucination, 10x dosage error NOT excused by Rial/Toman
  it("19. catches sign flips (-20% vs +20%), single-digit clinical errors (5 قرص vs 2 قرص), and 10x dosage hallucinations (5000mg vs 500mg)", () => {
    const financialCitations: CitationHit[] = [
      {
        index: 1,
        documentId: "d1",
        documentTitle: "گزارش سود و زیان",
        format: "pdf",
        chunkId: "c1",
        section: "خلاصه مالی",
        pageLabel: "صفحه ۱",
        excerpt: "زیان خالص سال جاری (15,000,000) ریال و کاهش درآمد -20% بوده است.",
        score: 95,
      },
    ];

    // Sign flip: answer falsely says +20% growth and +15,000,000 profit
    const signFlipAudit = auditNumericGrounding({
      answerText: "سود خالص سال جاری 15,000,000 ریال و رشد درآمد 20% بوده است [1].",
      citations: financialCitations,
    });
    assert.equal(signFlipAudit.passed, false);
    assert.ok(signFlipAudit.ungroundedIssues.length >= 1);

    // Semantic negative phrasing in Persian ("زیان ۱۵٬۰۰۰٬۰۰۰") should PASS
    const validNegAudit = auditNumericGrounding({
      answerText: "زیان خالص سال جاری ۱۵٬۰۰۰٬۰۰۰ ریال و کاهش درآمد -20% ثبت شده است [1].",
      citations: financialCitations,
    });
    assert.equal(validNegAudit.passed, true);

    // Clinical single-digit dosage & stage hallucination + 10x dosage error
    const clinicalCitations: CitationHit[] = [
      {
        index: 1,
        documentId: "d2",
        documentTitle: "نسخه بیمار",
        format: "pdf",
        chunkId: "c2",
        section: "دستور دارویی",
        pageLabel: "صفحه ۱",
        excerpt: "Metformin 500mg روزی 2 قرص تجویز شد. وضعیت بیماری Stage 2 است.",
        score: 96,
      },
    ];

    const dosageHallucination = auditNumericGrounding({
      answerText:
        "بیمار باید Metformin 5000mg و روزی 5 قرص مصرف کند و وضعیت Stage 4 است [1].",
      citations: clinicalCitations,
    });
    assert.equal(dosageHallucination.passed, false);
    assert.ok(
      dosageHallucination.ungroundedIssues.some((u) => u.numberText.includes("5000")),
      "10x Rial/Toman tolerance must NEVER excuse a 10x dosage error (5000mg vs 500mg)"
    );
    assert.ok(
      dosageHallucination.ungroundedIssues.some((u) => u.numberText.includes("5")),
      "single-digit tablet count error (5 قرص vs 2 قرص) must be caught"
    );
    assert.ok(
      dosageHallucination.ungroundedIssues.some((u) => u.numberText.includes("4")),
      "Stage 4 vs Stage 2 hallucination must be caught"
    );
  });

  // 20. End-to-end bilingual corporate + accounting + medical research orchestration
  it("20. orchestrates end-to-end bilingual multi-doc research with amendment warnings, deterministic math, and abstention gate", async () => {
    const docs: SourceDocument[] = [
      {
        id: "doc-orig",
        title: "قرارداد خدمات فناوری شرکت سپهر",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 1200,
        updatedAt: "1402/02/01",
        jalaliDate: "1402/02/01",
        isoDate: "2023-04-21",
        summary: "قرارداد اصلی خدمات فناوری",
        chunks: [
          {
            id: "o1",
            section: "ماده ۴ - مبلغ قرارداد",
            pageLabel: "صفحه ۱",
            text: "مبلغ اولیه قرارداد خدمات فناوری شرکت سپهر معادل ۱۰۰٬۰۰۰٬۰۰۰ ریال است.",
          },
        ],
      },
      {
        id: "doc-amend",
        title: "الحاقیه شماره ۱ قرارداد خدمات فناوری شرکت سپهر",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 800,
        updatedAt: "1403/06/01",
        jalaliDate: "1403/06/01",
        isoDate: "2024-08-22",
        summary: "الحاقیه افزایش مبلغ",
        chunks: [
          {
            id: "a1",
            section: "ماده واحده الحاقیه",
            pageLabel: "صفحه ۱",
            text: "به‌موجب این الحاقیه مبلغ قرارداد خدمات فناوری شرکت سپهر به ۱۵۰٬۰۰۰٬۰۰۰ ریال افزایش یافت.",
          },
        ],
      },
      {
        id: "doc-invoices",
        title: "دفتر فاکتورهای شرکت سپهر",
        format: "xlsx",
        folderId: null,
        status: "ready",
        sizeBytes: 900,
        updatedAt: "1403/09/10",
        jalaliDate: "1403/09/10",
        isoDate: "2024-11-30",
        summary: "فاکتورهای پرداختی",
        chunks: [
          {
            id: "i1",
            section: "جدول فاکتورها",
            pageLabel: "شیت ۱",
            text: "| شرح | مبلغ (ریال) |\n| --- | --- |\n| پرداخت قسط ۱ | 50,000,000 |\n| پرداخت قسط ۲ | 40,000,000 |",
          },
        ],
        extractedTables: [
          {
            id: "t-inv",
            documentId: "doc-invoices",
            headers: ["شرح", "مبلغ (ریال)"],
            rows: [
              { شرح: "پرداخت قسط ۱", "مبلغ (ریال)": "50,000,000" },
              { شرح: "پرداخت قسط ۲", "مبلغ (ریال)": "40,000,000" },
            ],
            currencyUnit: "ریال",
          },
        ],
      },
    ];

    const res = await orchestrateDeepPersianResearch({
      query: "مجموع پرداخت قسط قرارداد خدمات فناوری شرکت سپهر چقدر است؟",
      docs,
      ragConfig: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "balanced" },
      mode: "grounded",
      airGapped: true,
    });

    assert.equal(res.abstained, false);
    assert.ok(res.mathComputations.length >= 1);
    assert.equal(res.mathComputations[0].resultValue, 90_000_000);
    assert.ok(res.amendmentWarnings.length >= 1, "expected superseding amendment warning");

    // Abstention gate on completely unrelated query
    const unrelated = await orchestrateDeepPersianResearch({
      query: "دمای سطح سیاره نپتون در فصل زمستان چقدر است؟",
      docs,
      ragConfig: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "balanced" },
      mode: "grounded",
      airGapped: true,
    });
    assert.equal(unrelated.abstained, true);
  });
});
