import assert from "node:assert/strict";
import { describe, it } from "node:test";
import * as XLSX from "xlsx";
import { INITIAL_PERSIAN_RAG_CONFIG } from "../seed-data";
import type { SourceDocument } from "../types";
import {
  parseBinaryDocument,
  parseDelimitedText,
} from "./binary-parser";
import {
  auditNumericGrounding,
  executeDeterministicMath,
  extractFactsFromDocument,
  extractQueryDateRange,
  extractTablesFromMarkdown,
  extractTemporalInfo,
  jalaliToIsoDate,
  parseNumericWithUnit,
} from "./fact-math-engine";
import { retrieveHybridPersian } from "./hybrid-retriever";
import { orchestrateDeepPersianResearch } from "./multi-hop-orchestrator";
import { runPersianEvalSuite } from "./persian-eval";
import { triagePersianPages } from "./persian-triage";
import { buildFallbackQueryPlan, expandDigitQueryVariants } from "./query-planner";
import {
  chunkPersianDocument,
  extractCrossReferences,
  splitBySentenceBoundaries,
} from "./structure-chunker";

describe("Deep Persian Chunking (Decimal Safety, CSV/TSV, Headers & Cross-References)", () => {
  it("never splits decimal lab numbers, versions, or abbreviations across sentences", () => {
    const text =
      "نتیجه آزمایش HbA1c برابر 6.9% و کراتینین 1.15 mg/dL گزارش شد. طبق بند 2.1.3 توسط Dr. Ahmadi تایید گردید. پیگیری بعدی الزامی است.";
    const sentences = splitBySentenceBoundaries(text);
    assert.equal(sentences.length, 3);
    assert.ok(sentences[0].includes("6.9%"));
    assert.ok(sentences[0].includes("1.15 mg/dL"));
    assert.ok(sentences[1].includes("2.1.3"));
    assert.ok(sentences[1].includes("Dr. Ahmadi"));
  });

  it("preserves CSV headers on split and extracts legal/financial cross-references without text mutation", () => {
    const raw = [
      "ماده واحده — تسویه فاکتورهای فصلی",
      "بر اساس ماده ۷ و تبصره ۲ و پیوست ۱، تسویه بر پایه جدول زیر انجام می‌شود.",
      "",
      "شرح کالا,تاریخ,مبلغ فروش",
      ...Array.from(
        { length: 28 },
        (_, i) => `ردیف فروش تخصصی شماره ${i + 1},1403/08/${String((i % 28) + 1).padStart(2, "0")},${(i + 1) * 1000000}`
      ),
      "جمع کل,1403/08/30,406000000",
    ].join("\n");

    const chunks = chunkPersianDocument(raw, {
      documentId: "csv-doc",
      documentTitle: "گزارش فروش",
      maxTokens: 120,
    });

    const tableChunks = chunks.filter((c) => c.isTable);
    assert.ok(tableChunks.length >= 2, "Oversized CSV table should split cleanly");
    for (const tc of tableChunks) {
      assert.ok(
        tc.text.includes("شرح کالا,تاریخ,مبلغ فروش"),
        "Every split CSV chunk must repeat the header row"
      );
    }

    const refs = extractCrossReferences(raw);
    assert.ok(refs.includes("ماده ۷"));
    assert.ok(refs.includes("تبصره ۲"));
    assert.ok(refs.includes("پیوست ۱"));
  });
});

describe("Per-Page PDF Triage & Real Binary Parsing (Excel, CSV, Markdown)", () => {
  it("triages PDF pages individually so clean pages stay on text_layer and scanned/BiDi pages route to VLM", () => {
    const res = triagePersianPages([
      {
        pageNumber: 1,
        text: "صورت سود و زیان شرکت نمونه برای سال مالی منتهی به ۲۹ اسفند ۱۴۰۳ به شرح زیر ارائه می‌گردد و تمامی ارقام به میلیون ریال است.",
      },
      {
        pageNumber: 2,
        text: "ص ۲",
      },
      {
        pageNumber: 3,
        text: "ﮔﺰارش آزﻣﺎﯾﺶ ﺧﻮن ﺑﯿﻤﺎر ۴۴۲۱ ﺑﺎ ﻗﻨﺪ ﻧﺎﺷﺘﺎ ۱۳۸ ﺛﺒﺖ ﺷﺪ.",
      },
    ]);

    assert.deepEqual(res.cleanPageNumbers, [1]);
    assert.deepEqual(res.vlmPageNumbers, [2, 3]);
    assert.equal(res.overallReport.passed, false);
  });

  it("parses real multi-sheet XLSX buffers into full ExtractedTable rows without truncation", async () => {
    const wb = XLSX.utils.book_new();
    const rows = [
      ["شرح فاکتور", "تاریخ", "مبلغ فروش (ریال)"],
      ...Array.from({ length: 120 }, (_, i) => [
        `فاکتور ${i + 1}`,
        `1403/08/${String((i % 28) + 1).padStart(2, "0")}`,
        1_000_000,
      ]),
    ];
    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, "فروش آبان");
    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

    const parsed = await parseBinaryDocument({
      fileName: "sales-1403.xlsx",
      buffer,
      documentId: "xlsx-1",
      documentTitle: "دفتر فروش ۱۴۰۳",
    });

    assert.equal(parsed.format, "xlsx");
    assert.equal(parsed.parseStrategy, "spreadsheet_native");
    assert.equal(parsed.tables.length, 1);
    assert.equal(parsed.tables[0].rowCount, 120);
    assert.equal(parsed.tables[0].currencyUnit, "ریال");
  });

  it("parses quoted Persian CSV with UTF-8 BOM cleanly", () => {
    const csv = `\uFEFFشرح,"مبلغ, ریال",تاریخ\n"فروش شعبه شمال, تهران","12,500,000",1403/09/10`;
    const parsed = parseDelimitedText(csv);
    assert.deepEqual(parsed.headers, ["شرح", "مبلغ, ریال", "تاریخ"]);
    assert.equal(parsed.rows.length, 1);
    assert.equal(parsed.rows[0]["شرح"], "فروش شعبه شمال, تهران");
    assert.equal(parsed.rows[0]["مبلغ, ریال"], "12,500,000");
  });
});

describe("Jalali Calendar, Format-Agnostic Fact Extraction & Deterministic Math Engine", () => {
  it("converts Jalali dates accurately and extracts query date ranges for seasons and month spans", () => {
    assert.equal(jalaliToIsoDate(1403, 1, 1), "2024-03-20");
    assert.equal(jalaliToIsoDate(1403, 9, 15), "2024-12-05");

    const temp = extractTemporalInfo("گزارش مالی مورخ ۱۵ آذر ۱۴۰۳ منتشر شد.");
    assert.equal(temp.jalaliDate, "1403/09/15");
    assert.equal(temp.isoDate, "2024-12-05");

    const range = extractQueryDateRange("جمع فروش پاییز ۱۴۰۳ چقدر است؟");
    assert.equal(range?.startJalali, "1403/07/01");
    assert.equal(range?.endJalali, "1403/09/30");
  });

  it("parses Persian/Latin numbers, parentheses negatives, scale words, and units", () => {
    const neg = parseNumericWithUnit("(25,000) ریال");
    assert.equal(neg?.value, -25000);
    assert.equal(neg?.currency, "IRR");

    const scaled = parseNumericWithUnit("۲.۵ میلیون تومان");
    assert.equal(scaled?.value, 2_500_000);
    assert.equal(scaled?.currency, "IRT");

    const lab = parseNumericWithUnit("۶.۹٪");
    assert.equal(lab?.value, 6.9);
    assert.equal(lab?.unit, "%");
  });

  it("computes exact SUM over 200+ rows across formats and auto-unifies Rial and Toman with warning", () => {
    // 200 rows in Excel (1,000,000 IRR each = 200,000,000 IRR) + 1 PDF prose invoice in Toman (5,000,000 IRT = 50,000,000 IRR)
    const bigTableRows = Array.from({ length: 200 }, (_, i) => ({
      شرح: `فاکتور ${i + 1}`,
      تاریخ: "1403/08/10",
      "مبلغ فروش": "1,000,000 ریال",
    }));
    const xlsxDoc: SourceDocument = {
      id: "doc-xlsx-200",
      title: "اکسل فروش آبان ۱۴۰۳",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 80_000,
      updatedAt: "امروز",
      summary: "۲۰۰ ردیف فاکتور فروش",
      jalaliDate: "1403/08/10",
      isoDate: jalaliToIsoDate(1403, 8, 10),
      extractedTables: [
        {
          id: "tbl-200",
          documentId: "doc-xlsx-200",
          documentTitle: "اکسل فروش آبان ۱۴۰۳",
          sheetName: "فروش",
          headers: ["شرح", "تاریخ", "مبلغ فروش"],
          rows: bigTableRows,
          rowCount: 200,
          currencyUnit: "ریال",
          jalaliDate: "1403/08/10",
          isoDate: jalaliToIsoDate(1403, 8, 10),
        },
      ],
      chunks: [
        {
          id: "doc-xlsx-200-ch-1",
          section: "شیت فروش",
          pageLabel: "صفحه ۱",
          text: "جدول فروش آبان ۱۴۰۳ شامل ۲۰۰ فاکتور فروش.",
        },
      ],
    };

    const pdfDoc: SourceDocument = {
      id: "doc-pdf-toman",
      title: "فاکتور متمم آذر ۱۴۰۳",
      format: "pdf",
      folderId: null,
      status: "ready",
      sizeBytes: 15_000,
      updatedAt: "امروز",
      summary: "فاکتور پی‌دی‌اف به تومان",
      jalaliDate: "1403/09/12",
      isoDate: jalaliToIsoDate(1403, 9, 12),
      chunks: [
        {
          id: "doc-pdf-toman-ch-1",
          section: "فاکتور فروش متمم",
          pageLabel: "صفحه ۱",
          text: "مبلغ فروش: ۵,۰۰۰,۰۰۰ تومان\nتاریخ: ۱۴۰۳/۰۹/۱۲",
        },
      ],
    };

    // Total across BOTH formats in پاییز ۱۴۰۳: 200,000,000 IRR + 50,000,000 IRR = 250,000,000 IRR
    const results = executeDeterministicMath({
      query: "جمع کل مبلغ فروش پاییز ۱۴۰۳ چقدر است؟",
      docs: [xlsxDoc, pdfDoc],
    });

    assert.equal(results.length, 1);
    assert.equal(results[0].matchedCount, 201);
    assert.equal(results[0].resultValue, 250_000_000);
    assert.equal(results[0].currency, "IRR");
    assert.ok(results[0].currencyWarning, "Must emit explicit Rial/Toman unification warning");
  });

  it("computes chronological percentage change across medical labs and catches hallucinated numbers in numeric audit", () => {
    const lab1Md = "تاریخ: ۱۴۰۳/۰۱/۲۰\nHbA1c: 8.0%";
    const lab2Md = "تاریخ: ۱۴۰۳/۰۷/۲۰\nHbA1c: 6.8%";
    const d1: SourceDocument = {
      id: "lab-1",
      title: "آزمایش فروردین ۱۴۰۳",
      format: "pdf",
      folderId: null,
      status: "ready",
      sizeBytes: 2000,
      updatedAt: "امروز",
      summary: "آزمایش اول",
      jalaliDate: "1403/01/20",
      isoDate: jalaliToIsoDate(1403, 1, 20),
      chunks: [{ id: "lab-1-ch-1", section: "آزمایش خون", pageLabel: "ص ۱", text: lab1Md }],
    };
    const d2: SourceDocument = {
      id: "lab-2",
      title: "آزمایش مهر ۱۴۰۳",
      format: "pdf",
      folderId: null,
      status: "ready",
      sizeBytes: 2000,
      updatedAt: "امروز",
      summary: "آزمایش دوم",
      jalaliDate: "1403/07/20",
      isoDate: jalaliToIsoDate(1403, 7, 20),
      chunks: [{ id: "lab-2-ch-1", section: "آزمایش خون", pageLabel: "ص ۱", text: lab2Md }],
    };

    const pct = executeDeterministicMath({
      query: "درصد تغییر HbA1c چقدر بوده است؟",
      docs: [d2, d1],
    });
    assert.equal(pct.length, 1);
    // (6.8 - 8.0) / 8.0 * 100 = -15%
    assert.equal(Math.round(pct[0].resultValue), -15);

    // Numeric Grounding Audit: grounded answer passes, hallucinated dosage fails
    const groundedAudit = auditNumericGrounding({
      answerText: "مقدار HbA1c از 8.0 درصد به 6.8 درصد کاهش یافت که معادل -15 درصد تغییر است [1].",
      citations: [
        {
          index: 1,
          chunkId: "lab-2-ch-1",
          documentId: "lab-2",
          documentTitle: d2.title,
          format: "pdf",
          section: "آزمایش خون",
          pageLabel: "ص ۱",
          excerpt: lab2Md,
          score: 95,
        },
        {
          index: 2,
          chunkId: "lab-1-ch-1",
          documentId: "lab-1",
          documentTitle: d1.title,
          format: "pdf",
          section: "آزمایش خون",
          pageLabel: "ص ۱",
          excerpt: lab1Md,
          score: 90,
        },
      ],
      mathComputations: pct,
    });
    assert.equal(groundedAudit.passed, true);

    const hallucinatedAudit = auditNumericGrounding({
      answerText: "پزشک دوز 850 میلی‌گرم تجویز کرد و HbA1c برابر 6.8 درصد بود [1].",
      citations: [
        {
          index: 1,
          chunkId: "lab-2-ch-1",
          documentId: "lab-2",
          documentTitle: d2.title,
          format: "pdf",
          section: "آزمایش خون",
          pageLabel: "ص ۱",
          excerpt: lab2Md,
          score: 95,
        },
      ],
    });
    assert.equal(hallucinatedAudit.passed, false);
    assert.ok(hallucinatedAudit.ungroundedIssues.some((i) => i.numberText === "850"));
  });
});

describe("Abstention Gate, Digit Variants, Reference Expansion, Multi-Hop & 10-Slice Stress Eval", () => {
  it("expands Persian <-> Latin digit query variants without mutating stored text", () => {
    const variants = expandDigitQueryVariants(["ماده ۷", "FBS", "138"]);
    assert.ok(variants.includes("ماده 7"));
    assert.ok(variants.includes("۱۳۸"));
  });

  it("enforces Abstention Gate on unrelated queries and auto-expands cross-references & amendments", async () => {
    const contract: SourceDocument = {
      id: "c-base",
      title: "قرارداد پایه ۱۴۰۴",
      format: "docx",
      folderId: null,
      status: "ready",
      sizeBytes: 12000,
      updatedAt: "امروز",
      summary: "قرارداد پایه",
      chunks: [
        {
          id: "c-base-1",
          position: 0,
          section: "ماده ۳ — پرداخت",
          headingPath: "قرارداد پایه ۱۴۰۴ > ماده ۳ — پرداخت",
          pageLabel: "ص ۱",
          text: "تأخیر در پرداخت مشمول جریمه مندرج در ماده ۷ می‌باشد.",
          crossReferences: ["ماده ۷"],
        },
        {
          id: "c-base-2",
          position: 1,
          section: "ماده ۷ — جریمه تأخیر",
          headingPath: "قرارداد پایه ۱۴۰۴ > ماده ۷ — جریمه تأخیر",
          pageLabel: "ص ۲",
          text: "جریمه تأخیر معادل ۱ درصد در ماه تا سقف ۱۰ درصد مبلغ کل است.",
        },
      ],
    };

    // 1. Abstention on unrelated query
    const unrelatedPlan = buildFallbackQueryPlan("آب و هوای قطب جنوب در ژانویه", undefined);
    const unrelatedRes = await retrieveHybridPersian({
      query: "آب و هوای قطب جنوب در ژانویه",
      queryPlan: unrelatedPlan,
      docs: [contract],
      config: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast" },
      airGapped: true,
    });
    assert.equal(unrelatedRes.abstained, true);
    assert.equal(unrelatedRes.citations.length, 0);

    // 2. Reference Expansion: querying ماده ۳ automatically pulls in referenced ماده ۷!
    const refPlan = buildFallbackQueryPlan("ماده ۳ پرداخت قرارداد چه می‌گوید؟", undefined);
    const refRes = await retrieveHybridPersian({
      query: "ماده ۳ پرداخت قرارداد چه می‌گوید؟",
      queryPlan: refPlan,
      docs: [contract],
      config: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast", topK: 1 },
      airGapped: true,
      maxHits: 1,
    });
    assert.equal(refRes.abstained, false);
    assert.ok(
      refRes.citations.some((c) => c.chunkId === "c-base-2" && c.expandedReference === true),
      "Referenced clause ماده ۷ must be auto-expanded alongside ماده ۳"
    );
  });

  it("runs 3-step multi-hop orchestrator and passes 10-slice Persian stress evaluation >= 80", async () => {
    const tableMd = [
      "| حساب | بستانکار (ریال) | بدهکار (ریال) |",
      "| --- | --- | --- |",
      "| فروش محصول الف | 50,000,000 | 0 |",
      "| هزینه اجاره دفتر | 0 | 18,000,000 |",
    ].join("\n");
    const tbls = extractTablesFromMarkdown(tableMd, "bal-1", "ترازنامه ۱۴۰۴");
    const chs = chunkPersianDocument(tableMd, {
      documentId: "bal-1",
      documentTitle: "ترازنامه ۱۴۰۴",
    });
    const facts = extractFactsFromDocument({
      documentId: "bal-1",
      documentTitle: "ترازنامه ۱۴۰۴",
      chunks: chs,
      tables: tbls,
    });
    const balDoc: SourceDocument = {
      id: "bal-1",
      title: "ترازنامه ۱۴۰۴",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 4000,
      updatedAt: "امروز",
      summary: "ترازنامه",
      extractedTables: tbls,
      extractedFacts: facts,
      chunks: chs,
    };

    const orch = await orchestrateDeepPersianResearch({
      query: "تراز و مانده خالص حساب‌ها چقدر است؟",
      docs: [balDoc],
      ragConfig: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast" },
      mode: "grounded",
      airGapped: true,
    });

    assert.equal(orch.abstained, false);
    assert.equal(orch.multiHopTrace.length, 3);
    assert.equal(orch.mathComputations.length, 1);
    assert.equal(orch.mathComputations[0].resultValue, 32_000_000);

    // Run full 10-slice stress eval benchmark
    const evalReport = await runPersianEvalSuite(
      { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast" },
      true
    );
    assert.equal(evalReport.slices.length, 10);
    assert.ok(
      evalReport.overallScore >= 80,
      `Expected 10-slice stress eval >= 80, got ${evalReport.overallScore}`
    );
  });
});
