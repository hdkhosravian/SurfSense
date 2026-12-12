import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { NextRequest } from "next/server";
import * as XLSX from "xlsx";
import { POST as ingestPost } from "../../app/api/rag/ingest/route";
import { POST as researchPost } from "../../app/api/research/route";
import { INITIAL_PERSIAN_RAG_CONFIG } from "../seed-data";
import type { SourceDocument } from "../types";
import { parseBinaryDocument } from "./binary-parser";
import {
  auditNumericGrounding,
  detectMathIntent,
  executeDeterministicMath,
  extractFactsFromDocument,
  extractPostMathModifier,
  extractQueryDateRange,
  extractTablesFromMarkdown,
  isJalaliLeapYear,
  jalaliMonthLength,
  jalaliToIsoDate,
  parseNumericWithUnit,
} from "./fact-math-engine";
import {
  buildSupersedingDocumentMap,
  retrieveHybridPersian,
} from "./hybrid-retriever";
import { orchestrateDeepPersianResearch } from "./multi-hop-orchestrator";
import { buildFallbackQueryPlan } from "./query-planner";
import { chunkPersianDocument } from "./structure-chunker";

describe("Accounting Stress Suite: Scale, Duplicate Rows, Tax Modifiers, Multi-Currency & Leap Years", () => {
  it("computes exact SUM, AVG, COUNT, MIN, MAX over a real 2,500-row XLSX workbook with ZERO truncation", async () => {
    const wb = XLSX.utils.book_new();
    const rows: (string | number)[][] = [
      ["ردیف", "شرح فاکتور", "تاریخ", "مبلغ فروش (ریال)"],
    ];
    let expectedSum = 0;
    for (let i = 1; i <= 2500; i += 1) {
      const amount = i * 1000;
      expectedSum += amount;
      rows.push([
        i,
        `فاکتور فروش شماره ${i}`,
        `1403/08/${String(((i - 1) % 30) + 1).padStart(2, "0")}`,
        amount,
      ]);
    }
    // Add a trailing summary row that MUST NOT be double-counted!
    rows.push(["", "جمع کل", "", expectedSum]);

    const ws = XLSX.utils.aoa_to_sheet(rows);
    XLSX.utils.book_append_sheet(wb, ws, "فروش سالانه");
    const buffer = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

    const parsed = await parseBinaryDocument({
      fileName: "ledger-2500.xlsx",
      buffer,
      documentId: "xlsx-2500",
      documentTitle: "دفتر فروش ۲۵۰۰ ردیفی ۱۴۰۳",
    });

    assert.equal(parsed.tables.length, 1);
    assert.equal(parsed.tables[0].rowCount, 2501);

    const doc: SourceDocument = {
      id: "xlsx-2500",
      title: "دفتر فروش ۲۵۰۰ ردیفی ۱۴۰۳",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: buffer.byteLength,
      updatedAt: "امروز",
      summary: "دفتر فروش ۲۵۰۰ ردیفی",
      jalaliDate: "1403/08/15",
      isoDate: jalaliToIsoDate(1403, 8, 15),
      extractedTables: parsed.tables,
      chunks: chunkPersianDocument(parsed.rawText.slice(0, 6000), {
        documentId: "xlsx-2500",
        documentTitle: "دفتر فروش ۲۵۰۰ ردیفی ۱۴۰۳",
      }),
    };

    // Expected sum of 1000 * (1 + 2 + ... + 2500) = 1000 * (2500 * 2501 / 2) = 3,126,250,000
    assert.equal(expectedSum, 3_126_250_000);

    const sumRes = executeDeterministicMath({
      query: "جمع کل مبلغ فروش پاییز ۱۴۰۳ چقدر است؟",
      docs: [doc],
    });
    assert.equal(sumRes.length, 1);
    assert.equal(sumRes[0].matchedCount, 2500);
    assert.equal(sumRes[0].resultValue, 3_126_250_000);

    const avgRes = executeDeterministicMath({
      query: "میانگین مبلغ فروش پاییز ۱۴۰۳ چقدر است؟",
      docs: [doc],
    });
    assert.equal(avgRes[0].resultValue, 1_250_500);

    const minRes = executeDeterministicMath({
      query: "کمترین مبلغ فروش چقدر است؟",
      docs: [doc],
    });
    assert.equal(minRes[0].resultValue, 1_000);

    const maxRes = executeDeterministicMath({
      query: "بیشترین مبلغ فروش چقدر است؟",
      docs: [doc],
    });
    assert.equal(maxRes[0].resultValue, 2_500_000);

    const countRes = executeDeterministicMath({
      query: "تعداد کل فاکتور مبلغ فروش چند مورد است؟",
      docs: [doc],
    });
    assert.equal(countRes[0].resultValue, 2500);
  });

  it("never drops identical-amount invoices on the same date for the same customer", () => {
    const md = [
      "| ردیف | مشتری | تاریخ | مبلغ فاکتور (ریال) |",
      "| --- | --- | --- | --- |",
      "| 1 | شرکت پارس | 1403/08/10 | 5,000,000 |",
      "| 2 | شرکت پارس | 1403/08/10 | 5,000,000 |",
      "| 3 | شرکت پارس | 1403/08/10 | 5,000,000 |",
      "| 4 | شرکت پارس | 1403/08/10 | 5,000,000 |",
      "| 5 | شرکت پارس | 1403/08/10 | 5,000,000 |",
    ].join("\n");

    const tables = extractTablesFromMarkdown(md, "dup-inv", "دفتر فاکتورهای هم‌مبلغ");
    const facts = extractFactsFromDocument({
      documentId: "dup-inv",
      documentTitle: "دفتر فاکتورهای هم‌مبلغ",
      chunks: [],
      tables,
    });
    assert.equal(facts.length, 5, "All 5 identical-amount rows MUST be retained");

    const doc: SourceDocument = {
      id: "dup-inv",
      title: "دفتر فاکتورهای هم‌مبلغ",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 2000,
      updatedAt: "امروز",
      summary: "فاکتورهای هم‌مبلغ",
      extractedTables: tables,
      extractedFacts: facts,
      chunks: [],
    };
    const res = executeDeterministicMath({
      query: "جمع کل مبلغ فاکتور شرکت پارس چقدر است؟",
      docs: [doc],
    });
    assert.equal(res[0].matchedCount, 5);
    assert.equal(res[0].resultValue, 25_000_000);
  });

  it("applies Persian tax/VAT/discount modifiers (منهای ۹٪ مالیات / با احتساب ۱۰٪ ارزش افزوده) accurately", () => {
    const modSub = extractPostMathModifier("جمع کل فاکتورهای پاییز ۱۴۰۳ منهای ۹٪ مالیات چقدر است؟");
    assert.equal(modSub?.kind, "subtract_pct");
    assert.equal(modSub?.percent, 9);

    const modAdd = extractPostMathModifier("جمع فروش با احتساب ۱۰ درصد مالیات بر ارزش افزوده");
    assert.equal(modAdd?.kind, "add_pct");
    assert.equal(modAdd?.percent, 10);

    const md = [
      "| شرح | تاریخ | مبلغ فروش (ریال) |",
      "| --- | --- | --- |",
      "| فاکتور ۱ | 1403/07/15 | 60,000,000 |",
      "| فاکتور ۲ | 1403/08/20 | 40,000,000 |",
    ].join("\n");
    const doc: SourceDocument = {
      id: "tax-doc",
      title: "فاکتورهای پاییز ۱۴۰۳",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 1500,
      updatedAt: "امروز",
      summary: "فاکتورها",
      extractedTables: extractTablesFromMarkdown(md, "tax-doc", "فاکتورهای پاییز ۱۴۰۳"),
      chunks: [],
    };

    // Base = 100,000,000 -> minus 9% tax = 91,000,000
    const afterTax = executeDeterministicMath({
      query: "جمع کل مبلغ فروش پاییز ۱۴۰۳ منهای ۹٪ مالیات چقدر است؟",
      docs: [doc],
    });
    assert.equal(afterTax[0].resultValue, 91_000_000);

    // Base = 100,000,000 -> plus 10% VAT = 110,000,000
    const withVat = executeDeterministicMath({
      query: "جمع کل مبلغ فروش پاییز ۱۴۰۳ با احتساب ۱۰٪ ارزش افزوده چقدر است؟",
      docs: [doc],
    });
    assert.equal(withVat[0].resultValue, 110_000_000);
  });

  it("isolates entity-filtered accounting sums (شرکت الف vs شرکت ب) without cross-entity leakage", () => {
    const md = [
      "| ردیف | نام مشتری | تاریخ | مبلغ فروش (ریال) |",
      "| --- | --- | --- | --- |",
      "| 1 | شرکت سپهر | 1403/08/01 | 12,000,000 |",
      "| 2 | شرکت سپهر | 1403/08/15 | 8,000,000 |",
      "| 3 | شرکت کیان | 1403/08/05 | 50,000,000 |",
      "| 4 | شرکت کیان | 1403/08/20 | 30,000,000 |",
    ].join("\n");
    const doc: SourceDocument = {
      id: "ent-doc",
      title: "دفتر مشتریان",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 1500,
      updatedAt: "امروز",
      summary: "دفتر مشتریان",
      extractedTables: extractTablesFromMarkdown(md, "ent-doc", "دفتر مشتریان"),
      chunks: [],
    };

    const sepehr = executeDeterministicMath({
      query: "جمع کل مبلغ فروش شرکت سپهر چقدر است؟",
      docs: [doc],
    });
    assert.equal(sepehr[0].matchedCount, 2);
    assert.equal(sepehr[0].resultValue, 20_000_000);

    const kian = executeDeterministicMath({
      query: "جمع کل مبلغ فروش شرکت کیان چقدر است؟",
      docs: [doc],
    });
    assert.equal(kian[0].matchedCount, 2);
    assert.equal(kian[0].resultValue, 80_000_000);
  });

  it("handles RTL trailing minus, Unicode minus, statement-level scale headers, and multi-currency USD/IRR safety", () => {
    assert.equal(parseNumericWithUnit("15,000- ریال")?.value, -15_000);
    assert.equal(parseNumericWithUnit("−22,500 ریال")?.value, -22_500);
    assert.equal(
      parseNumericWithUnit("4.5", "مبلغ به میلیون ریال")?.value,
      4_500_000
    );
    // Must not double-scale if cell already includes میلیون
    assert.equal(
      parseNumericWithUnit("4.5 میلیون ریال", "مبلغ به میلیون ریال")?.value,
      4_500_000
    );

    // Incompatible USD + IRR must NEVER be blindly summed in balance or sum!
    const multiCurDoc: SourceDocument = {
      id: "cur-mix",
      title: "دفتر ارزی و ریالی",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 2000,
      updatedAt: "امروز",
      summary: "ترکیب ریال و دلار",
      extractedTables: [
        {
          id: "cur-tbl",
          documentId: "cur-mix",
          documentTitle: "دفتر ارزی و ریالی",
          headers: ["شرح", "درآمد", "هزینه"],
          rows: [
            { شرح: "فروش داخلی ۱", درآمد: "40,000,000 ریال", هزینه: "10,000,000 ریال" },
            { شرح: "فروش داخلی ۲", درآمد: "2,000,000 تومان", هزینه: "500,000 تومان" },
            { شرح: "صادرات ارزی", درآمد: "1,000 USD", هزینه: "200 USD" },
          ],
          rowCount: 3,
        },
      ],
      chunks: [],
    };

    // Domestic balance: (40M + 20M) - (10M + 5M) = 45,000,000 IRR, excluding USD rows with warning!
    const irrBal = executeDeterministicMath({
      query: "تراز و مانده خالص حساب‌ها چقدر است؟",
      docs: [multiCurDoc],
    });
    assert.equal(irrBal[0].currency, "IRR");
    assert.equal(irrBal[0].resultValue, 45_000_000);
    assert.ok(irrBal[0].currencyWarning?.includes("ریال"));
    assert.ok(irrBal[0].currencyWarning?.includes("ارز"));

    // Explicitly requesting USD isolates ONLY USD rows: 1000 - 200 = 800 USD
    const usdBal = executeDeterministicMath({
      query: "تراز و مانده خالص به دلار USD چقدر است؟",
      docs: [multiCurDoc],
    });
    assert.equal(usdBal[0].currency, "USD");
    assert.equal(usdBal[0].resultValue, 800);
  });

  it("handles Jalali leap year 1403/12/30 accurately in date parsing and fiscal year/season filters", () => {
    assert.equal(isJalaliLeapYear(1403), true);
    assert.equal(isJalaliLeapYear(1404), false);
    assert.equal(jalaliMonthLength(1403, 12), 30);
    assert.equal(jalaliMonthLength(1404, 12), 29);
    assert.equal(jalaliToIsoDate(1403, 12, 30), "2025-03-20");
    assert.equal(jalaliToIsoDate(1404, 12, 30), undefined);

    const winter1403 = extractQueryDateRange("جمع هزینه‌های زمستان ۱۴۰۳");
    assert.equal(winter1403?.endJalali, "1403/12/30");
    assert.equal(winter1403?.endIso, "2025-03-20");

    const year1403 = extractQueryDateRange("جمع فروش سال ۱۴۰۳");
    assert.equal(year1403?.endJalali, "1403/12/30");

    const closingEntryDoc: SourceDocument = {
      id: "leap-doc",
      title: "سند اختتامیه ۱۴۰۳",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 1000,
      updatedAt: "امروز",
      summary: "اختتامیه",
      extractedTables: [
        {
          id: "leap-tbl",
          documentId: "leap-doc",
          documentTitle: "سند اختتامیه ۱۴۰۳",
          headers: ["شرح", "تاریخ", "مبلغ فروش (ریال)"],
          rows: [
            { شرح: "فروش ۲۹ اسفند", تاریخ: "1403/12/29", "مبلغ فروش (ریال)": "10,000,000" },
            { شرح: "فروش ۳۰ اسفند کبیسه", تاریخ: "1403/12/30", "مبلغ فروش (ریال)": "15,000,000" },
          ],
          rowCount: 2,
          currencyUnit: "ریال",
        },
      ],
      chunks: [],
    };
    const res = executeDeterministicMath({
      query: "جمع کل مبلغ فروش زمستان ۱۴۰۳ چقدر است؟",
      docs: [closingEntryDoc],
    });
    assert.equal(res[0].matchedCount, 2, "30 Esfand 1403 MUST be included in Winter 1403!");
    assert.equal(res[0].resultValue, 25_000_000);
  });
});

describe("Corporate Legal + Financial Fusion, Versioning & Cross-Reference Stress Suite", () => {
  it("auto-detects implicit Persian legal amendments (الحاقیه/اصلاحیه) even without manual supersedesDocId", async () => {
    const baseContract: SourceDocument = {
      id: "rent-base",
      title: "قرارداد اجاره دفتر مرکزی ۱۴۰۴",
      format: "docx",
      folderId: null,
      status: "ready",
      sizeBytes: 18_000,
      updatedAt: "امروز",
      summary: "قرارداد اجاره پایه",
      jalaliDate: "1404/01/10",
      isoDate: jalaliToIsoDate(1404, 1, 10),
      chunks: [
        {
          id: "rent-base-1",
          position: 0,
          section: "ماده ۴ — مبلغ اجاره ماهانه",
          headingPath: "قرارداد اجاره دفتر مرکزی ۱۴۰۴ > ماده ۴ — مبلغ اجاره ماهانه",
          pageLabel: "ص ۱",
          text: "مبلغ اجاره ماهانه دفتر مرکزی معادل ۱۲۰,۰۰۰,۰۰۰ تومان تعیین می‌گردد.",
        },
      ],
    };

    // Note: supersedesDocId is intentionally OMITTED!
    const implicitAmendment: SourceDocument = {
      id: "rent-amend-1",
      title: "الحاقیه شماره ۱ قرارداد اجاره دفتر مرکزی ۱۴۰۴",
      format: "docx",
      folderId: null,
      status: "ready",
      sizeBytes: 9_000,
      updatedAt: "امروز",
      summary: "تعدیل اجاره ماهانه",
      jalaliDate: "1404/06/01",
      isoDate: jalaliToIsoDate(1404, 6, 1),
      chunks: [
        {
          id: "rent-amend-1-ch-1",
          position: 0,
          section: "ماده ۴ — مبلغ اجاره ماهانه (اصلاحی)",
          headingPath: "الحاقیه شماره ۱ > ماده ۴",
          pageLabel: "ص ۱",
          text: "طبق این الحاقیه مبلغ اجاره ماهانه دفتر مرکزی از ۱۲۰ میلیون تومان به ۱۵۰,۰۰۰,۰۰۰ تومان افزایش یافت.",
        },
      ],
    };

    const map = buildSupersedingDocumentMap([baseContract, implicitAmendment]);
    assert.equal(map.get("rent-base")?.id, "rent-amend-1");

    const orch = await orchestrateDeepPersianResearch({
      query: "مبلغ اجاره ماهانه دفتر مرکزی در ماده ۴ چقدر است؟",
      docs: [baseContract, implicitAmendment],
      ragConfig: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast" },
      mode: "grounded",
      airGapped: true,
    });
    assert.equal(orch.abstained, false);
    assert.ok(
      orch.amendmentWarnings.length >= 1,
      "Must surface explicit amendment warning even when supersedesDocId was not manually linked"
    );
    assert.ok(orch.citations.some((c) => c.documentId === "rent-amend-1"));
  });

  it("enforces boundary-safe cross-reference expansion so ماده ۱ never falsely expands ماده ۱۰ or ماده ۱۴", async () => {
    const doc: SourceDocument = {
      id: "law-boundary",
      title: "آیین‌نامه مالی شرکت",
      format: "docx",
      folderId: null,
      status: "ready",
      sizeBytes: 25_000,
      updatedAt: "امروز",
      summary: "آیین‌نامه",
      chunks: [
        {
          id: "ch-m3",
          position: 0,
          section: "ماده ۳ — تنخواه‌گردان",
          headingPath: "آیین‌نامه > ماده ۳ — تنخواه‌گردان",
          pageLabel: "ص ۱",
          text: "سقف تنخواه طبق تعریف مندرج در ماده ۱ تعیین می‌شود.",
          crossReferences: ["ماده ۱"],
        },
        {
          id: "ch-m10",
          position: 1,
          section: "ماده ۱۰ — خرید تجهیزات",
          headingPath: "آیین‌نامه > ماده ۱۰ — خرید تجهیزات",
          pageLabel: "ص ۳",
          text: "خرید تجهیزات بالای ۵۰۰ میلیون ریال نیازمند مناقصه است.",
        },
        {
          id: "ch-m1",
          position: 2,
          section: "ماده ۱ — تعاریف پایه",
          headingPath: "آیین‌نامه > ماده ۱ — تعاریف پایه",
          pageLabel: "ص ۱",
          text: "منظور از سقف تنخواه مبلغ ۵۰,۰۰۰,۰۰۰ ریال در هر ماه است.",
        },
      ],
    };

    const plan = buildFallbackQueryPlan("ماده ۳ تنخواه‌گردان چه می‌گوید؟", undefined);
    const res = await retrieveHybridPersian({
      query: "ماده ۳ تنخواه‌گردان چه می‌گوید؟",
      queryPlan: plan,
      docs: [doc],
      config: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast", topK: 1 },
      airGapped: true,
      maxHits: 1,
    });

    assert.ok(
      res.citations.some((c) => c.chunkId === "ch-m1" && c.expandedReference),
      "Must expand exact ماده ۱"
    );
    assert.ok(
      !res.citations.some((c) => c.chunkId === "ch-m10"),
      "Must NEVER falsely expand ماده ۱۰ when referencing ماده ۱"
    );
  });

  it("synthesizes cross-document legal + financial multi-hop queries across distinct contract & invoice files", async () => {
    const contractDoc: SourceDocument = {
      id: "corp-contract",
      title: "قرارداد پیمانکاری پروژه سپهر",
      format: "docx",
      folderId: null,
      status: "ready",
      sizeBytes: 22_000,
      updatedAt: "امروز",
      summary: "قرارداد پیمانکاری",
      chunks: chunkPersianDocument(
        "# قرارداد پیمانکاری پروژه سپهر\nماده ۶ — جریمه تأخیر تحویل\nدر صورت تأخیر در تحویل پروژه سپهر، جریمه تأخیر معادل ۱ درصد مبلغ کل صورت‌وضعیت به ازای هر هفته اعمال می‌گردد.",
        { documentId: "corp-contract", documentTitle: "قرارداد پیمانکاری پروژه سپهر" }
      ),
    };

    const invoiceMd = [
      "# صورت‌وضعیت مالی پروژه سپهر",
      "| شرح | تاریخ | مبلغ صورت‌وضعیت (ریال) |",
      "| --- | --- | --- |",
      "| فاز اول پروژه سپهر | 1403/08/01 | 200,000,000 |",
      "| فاز دوم پروژه سپهر | 1403/09/01 | 300,000,000 |",
    ].join("\n");
    const invoiceDoc: SourceDocument = {
      id: "corp-invoice",
      title: "صورت‌وضعیت مالی پروژه سپهر",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 14_000,
      updatedAt: "امروز",
      summary: "صورت‌وضعیت مالی",
      extractedTables: extractTablesFromMarkdown(
        invoiceMd,
        "corp-invoice",
        "صورت‌وضعیت مالی پروژه سپهر"
      ),
      chunks: chunkPersianDocument(invoiceMd, {
        documentId: "corp-invoice",
        documentTitle: "صورت‌وضعیت مالی پروژه سپهر",
      }),
    };

    const orch = await orchestrateDeepPersianResearch({
      query: "جمع کل مبلغ صورت‌وضعیت پروژه سپهر طبق ماده ۶ قرارداد پیمانکاری و جریمه تأخیر چقدر است؟",
      docs: [contractDoc, invoiceDoc],
      ragConfig: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast", topK: 4 },
      mode: "agentic",
      airGapped: true,
    });

    assert.equal(orch.abstained, false);
    assert.ok(orch.mathComputations.length === 1);
    assert.equal(orch.mathComputations[0].resultValue, 500_000_000);
    const retrievedDocIds = new Set(orch.citations.map((c) => c.documentId));
    assert.ok(retrievedDocIds.has("corp-contract"), "Must pull contract clause document");
    assert.ok(retrievedDocIds.has("corp-invoice"), "Must pull financial ledger document");
  });
});

describe("Medical Clinical Safety, Lab Table Unit Extraction & Numeric Audit Stress Suite", () => {
  it("extracts medical lab tables with separate واحد columns, skips بازه مرجع, and tracks 3-point longitudinal HbA1c trend", () => {
    const makeLabDoc = (id: string, jalali: string, hba1c: string, fbs: string): SourceDocument => {
      const md = [
        `# آزمایش خون بیمار ۴۴۲۱ مورخ ${jalali}`,
        "| شاخص آزمایش | مقدار ثبت‌شده | واحد | بازه مرجع | وضعیت |",
        "| --- | --- | --- | --- | --- |",
        `| FBS (قند خون ناشتا) | ${fbs} | mg/dL | 70 - 99 | بالا |`,
        `| HbA1c (قند سه‌ماهه) | ${hba1c} | % | < 5.7 | بالا |`,
        "| Creatinine | 1.05 | mg/dL | 0.7 - 1.3 | طبیعی |",
      ].join("\n");
      const [y, m, d] = jalali.split("/").map(Number);
      const temporal = { jalaliDate: jalali, isoDate: jalaliToIsoDate(y, m, d) };
      const tables = extractTablesFromMarkdown(md, id, `آزمایش ${jalali}`, temporal);
      const chunks = chunkPersianDocument(md, { documentId: id, documentTitle: `آزمایش ${jalali}` });
      const facts = extractFactsFromDocument({
        documentId: id,
        documentTitle: `آزمایش ${jalali}`,
        chunks,
        tables,
        temporal,
      });
      return {
        id,
        title: `آزمایش ${jalali}`,
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 3000,
        updatedAt: "امروز",
        summary: "گزارش آزمایش",
        jalaliDate: temporal.jalaliDate,
        isoDate: temporal.isoDate,
        extractedTables: tables,
        extractedFacts: facts,
        chunks,
      };
    };

    const lab1 = makeLabDoc("med-1", "1403/01/15", "8.0", "160");
    const lab2 = makeLabDoc("med-2", "1403/04/15", "7.4", "142");
    const lab3 = makeLabDoc("med-3", "1403/07/15", "6.4", "124");

    // Verify units were linked from the dedicated `واحد` column and reference ranges (`70 - 99`, `< 5.7`) were skipped!
    const lab1Facts = lab1.extractedFacts ?? [];
    assert.equal(lab1Facts.length, 3, "Only 3 measured lab values (FBS, HbA1c, Creatinine); NO reference ranges!");
    const fbsFact = lab1Facts.find((f) => f.metric.includes("FBS"));
    assert.equal(fbsFact?.numericValue, 160);
    assert.equal(fbsFact?.unit, "mg/dL");
    const hba1cFact = lab1Facts.find((f) => f.metric.includes("HbA1c"));
    assert.equal(hba1cFact?.numericValue, 8.0);
    assert.equal(hba1cFact?.unit, "%");

    // Longitudinal % change of HbA1c from 8.0% -> 6.4% = -20%
    const trend = executeDeterministicMath({
      query: "درصد تغییر HbA1c در آزمایش‌ها چقدر بوده است؟",
      docs: [lab3, lab1, lab2], // deliberately unsorted!
    });
    assert.equal(trend.length, 1);
    assert.equal(trend[0].resultValue, -20);

    // Ensure drug name Metformin never falsely triggers `min` math intent
    assert.equal(detectMathIntent("دوز مصرفی Metformin 500mg چقدر است؟").needsMath, false);
  });

  it("audits negative values, Persian scale words, and catches hallucinated clinical dosages", () => {
    const citations = [
      {
        index: 1,
        chunkId: "c1",
        documentId: "d1",
        documentTitle: "نسخه بیمار ۱۴۰۳",
        format: "pdf" as const,
        section: "نسخه دارویی",
        pageLabel: "ص ۱",
        excerpt: "قرص Metformin 500mg روزی دو نوبت و هزینه درمان 25,000,000 ریال در سال ۱۴۰۳ ثبت شد.",
        score: 95,
      },
    ];

    const passScale = auditNumericGrounding({
      answerText: "هزینه درمان در سال ۱۴۰۳ معادل ۲۵ میلیون ریال و دوز Metformin 500mg است [۱].",
      citations,
    });
    assert.equal(passScale.passed, true);

    const failDosage = auditNumericGrounding({
      answerText: "پزشک دوز 1000 میلی‌گرم تجویز کرده است [۱].",
      citations,
    });
    assert.equal(failDosage.passed, false);
    assert.ok(failDosage.ungroundedIssues.some((i) => i.numberText === "1000"));
  });
});

describe("End-to-End API Routes: Multipart Binary Upload, Abstention Gate & 100-Chunk Haystack", () => {
  it("ingests a real multipart .xlsx file through POST /api/rag/ingest and extracts full tables & facts", async () => {
    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([
      ["شرح هزینه", "تاریخ", "مبلغ (ریال)"],
      ["خرید سرور محلی", "1403/09/05", 180_000_000],
      ["لایسنس نرم‌افزار", "1403/09/12", 45_000_000],
    ]);
    XLSX.utils.book_append_sheet(wb, ws, "هزینه‌ها");
    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

    const form = new FormData();
    form.append(
      "file",
      new File([new Uint8Array(buf)], "expenses-1403.xlsx", {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      })
    );
    form.append("airGapped", "true");
    form.append(
      "ragConfig",
      JSON.stringify({ ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast" })
    );

    const req = new NextRequest("http://localhost:3000/api/rag/ingest", {
      method: "POST",
      body: form,
    });
    const res = await ingestPost(req);
    assert.equal(res.status, 200);
    const json = (await res.json()) as {
      tableCount: number;
      factCount: number;
      document: SourceDocument;
    };
    assert.equal(json.tableCount, 1);
    assert.equal(json.factCount, 2);
    assert.equal(json.document.format, "xlsx");
    assert.equal(json.document.documentCategory, "accounting");
    assert.equal(json.document.jalaliDate, "1403/09/05");
  });

  it("blocks LLM hallucination via Abstention Gate in POST /api/research when corpus lacks evidence", async () => {
    const req = new NextRequest("http://localhost:3000/api/research", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: "دمای سطح سیاره مریخ در دهانه جیزرو چقدر است؟",
        mode: "grounded",
        airGapped: true,
        documents: [
          {
            id: "acc-only",
            title: "ترازنامه شرکت ۱۴۰۳",
            format: "xlsx",
            folderId: null,
            status: "ready",
            sizeBytes: 3000,
            updatedAt: "امروز",
            summary: "ترازنامه",
            chunks: [
              {
                id: "acc-ch-1",
                section: "دارایی‌ها",
                pageLabel: "ص ۱",
                text: "موجودی نقد و بانک معادل ۸۵۰,۰۰۰,۰۰۰ ریال است.",
              },
            ],
          },
        ],
        ragConfig: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast" },
      }),
    });

    const res = await researchPost(req);
    assert.equal(res.status, 200);
    const json = (await res.json()) as {
      abstained: boolean;
      citations: unknown[];
      content: string;
    };
    assert.equal(json.abstained, true);
    assert.equal(json.citations.length, 0);
    assert.ok(json.content.includes("پاسخ مستند یافت نشد"));
  });

  it("finds a buried accounting clause inside a 100-chunk Persian distractor haystack in Top-1", async () => {
    const chunks = Array.from({ length: 100 }, (_, i) => ({
      id: `hay-${i + 1}`,
      position: i,
      section: `بخش مکاتبات عمومی ${i + 1}`,
      pageLabel: `ص ${i + 1}`,
      text: `صورتجلسه هماهنگی اداری شماره ${i + 1} درباره برنامه‌ریزی جلسات هفتگی و امور پشتیبانی عمومی ساختمان اداری.`,
    }));
    chunks[67] = {
      id: "hay-needle",
      position: 67,
      section: "یادداشت توضیحی ۱۹ — ذخیره مالیات عملکرد",
      pageLabel: "ص ۶۸",
      text: "ذخیره مالیات عملکرد سال مالی ۱۴۰۳ پس از حسابرسی قطعی معادل ۴۱۲,۵۰۰,۰۰۰ ریال در حساب‌های پرداختنی ثبت گردید.",
    };
    const haystackDoc: SourceDocument = {
      id: "hay-doc",
      title: "گزارش جامع صد صفحه‌ای ۱۴۰۳",
      format: "pdf",
      folderId: null,
      status: "ready",
      sizeBytes: 1_500_000,
      updatedAt: "امروز",
      summary: "گزارش صد صفحه‌ای",
      chunks,
    };

    const plan = buildFallbackQueryPlan(
      "ذخیره مالیات عملکرد سال ۱۴۰۳ در یادداشت ۱۹ چقدر است؟",
      undefined
    );
    const res = await retrieveHybridPersian({
      query: "ذخیره مالیات عملکرد سال ۱۴۰۳ در یادداشت ۱۹ چقدر است؟",
      queryPlan: plan,
      docs: [haystackDoc],
      config: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast", topK: 3 },
      airGapped: true,
    });
    assert.equal(res.abstained, false);
    assert.equal(res.citations[0]?.chunkId, "hay-needle");
  });
});
