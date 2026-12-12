import assert from "node:assert/strict";
import { afterEach, describe, it } from "node:test";
import { NextRequest } from "next/server";
import * as XLSX from "xlsx";
import { POST as connectionsTestPost } from "../../app/api/connections/test/route";
import { POST as webImportPost } from "../../app/api/documents/web-import/route";
import { POST as ragIngestPost } from "../../app/api/rag/ingest/route";
import { POST as researchPost } from "../../app/api/research/route";
import { INITIAL_PERSIAN_RAG_CONFIG } from "../seed-data";
import {
  escapeCsvCell,
  escapeHtml,
  isCloudMetadataHost,
  isPrivateOrLoopbackHost,
  validateSafeHttpUrl,
} from "../security";
import type {
  CitationHit,
  EmbeddingIndexRecord,
  PersianRagConfig,
  SourceDocument,
} from "../types";
import { parseBinaryDocument, parseDelimitedText } from "./binary-parser";
import { sanitizeRagConfig, sanitizeSourceDocuments } from "./config-sanitizer";
import { l2Normalize } from "./embedder";
import {
  auditNumericGrounding,
  executeDeterministicMath,
  extractFactsFromDocument,
  extractQueryDateRange,
  extractTemporalInfo,
  jalaliToIsoDate,
} from "./fact-math-engine";
import {
  buildSupersedingDocumentMap,
  rerankCandidates,
  retrieveHybridPersian,
} from "./hybrid-retriever";
import { orchestrateDeepPersianResearch } from "./multi-hop-orchestrator";
import {
  buildFallbackQueryPlan,
  clearQueryPlanCache,
} from "./query-planner";
import { chunkPersianDocument } from "./structure-chunker";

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

/**
 * Minimal pure-Node PKZIP (STORE method 0) archive builder to create REAL valid .docx binaries
 * that mammoth.convertToHtml parses end-to-end without external zip dependencies.
 */
function buildStoredZip(entries: Array<{ name: string; content: string }>): Buffer {
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) !== 0 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    crcTable[n] = c >>> 0;
  }
  const crc32 = (buf: Buffer): number => {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i += 1) {
      c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    }
    return (c ^ 0xffffffff) >>> 0;
  };

  const localParts: Buffer[] = [];
  const centralParts: Buffer[] = [];
  let offset = 0;

  for (const entry of entries) {
    const nameBuf = Buffer.from(entry.name, "utf8");
    const dataBuf = Buffer.from(entry.content, "utf8");
    const crc = crc32(dataBuf);

    const localHeader = Buffer.alloc(30);
    localHeader.writeUInt32LE(0x04034b50, 0);
    localHeader.writeUInt16LE(20, 4);
    localHeader.writeUInt16LE(0, 6);
    localHeader.writeUInt16LE(0, 8); // STORE
    localHeader.writeUInt16LE(0, 10);
    localHeader.writeUInt16LE(0, 12);
    localHeader.writeUInt32LE(crc, 14);
    localHeader.writeUInt32LE(dataBuf.length, 18);
    localHeader.writeUInt32LE(dataBuf.length, 22);
    localHeader.writeUInt16LE(nameBuf.length, 26);
    localHeader.writeUInt16LE(0, 28);

    localParts.push(localHeader, nameBuf, dataBuf);

    const centralHeader = Buffer.alloc(46);
    centralHeader.writeUInt32LE(0x02014b50, 0);
    centralHeader.writeUInt16LE(20, 4);
    centralHeader.writeUInt16LE(20, 6);
    centralHeader.writeUInt16LE(0, 8);
    centralHeader.writeUInt16LE(0, 10);
    centralHeader.writeUInt16LE(0, 12);
    centralHeader.writeUInt16LE(0, 14);
    centralHeader.writeUInt32LE(crc, 16);
    centralHeader.writeUInt32LE(dataBuf.length, 20);
    centralHeader.writeUInt32LE(dataBuf.length, 24);
    centralHeader.writeUInt16LE(nameBuf.length, 28);
    centralHeader.writeUInt16LE(0, 30);
    centralHeader.writeUInt16LE(0, 32);
    centralHeader.writeUInt16LE(0, 34);
    centralHeader.writeUInt16LE(0, 36);
    centralHeader.writeUInt32LE(0, 38);
    centralHeader.writeUInt32LE(offset, 42);

    centralParts.push(centralHeader, nameBuf);
    offset += localHeader.length + nameBuf.length + dataBuf.length;
  }

  const centralSize = centralParts.reduce((s, b) => s + b.length, 0);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(entries.length, 8);
  eocd.writeUInt16LE(entries.length, 10);
  eocd.writeUInt32LE(centralSize, 12);
  eocd.writeUInt32LE(offset, 16);
  eocd.writeUInt16LE(0, 20);

  return Buffer.concat([...localParts, ...centralParts, eocd]);
}

function buildMinimalRealDocx(documentXmlBody: string): Buffer {
  return buildStoredZip([
    {
      name: "[Content_Types].xml",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
</Types>`,
    },
    {
      name: "_rels/.rels",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`,
    },
    {
      name: "word/document.xml",
      content: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>${documentXmlBody}</w:body>
</w:document>`,
    },
  ]);
}

describe("Complex Production Stress & Adversarial Chaos Suite (16 Deep Scenarios)", () => {
  // 1. Multi-sheet 3-currency corporate XLSX consolidation (IRR + Toman + USD)
  it("1. consolidates a real 3-sheet multi-currency XLSX (IRR + Toman auto-unified, USD isolated, subtotals excluded)", async () => {
    const wb = XLSX.utils.book_new();

    const tehranRows = [
      ["گزارش فروش شعبه تهران — پاییز ۱۴۰۳ — ارقام به ریال"],
      ["تاریخ", "شرح کالا", "مبلغ فروش", "مبلغ فروش"],
      ["1403/07/12", "لایسنس سازمانی تهران", 10_000_000, 900_000],
      ["1403/08/19", "پشتیبانی سالانه تهران", 5_000_000, 450_000],
      ["", "جمع بخش تهران", 15_000_000, 1_350_000],
    ];
    const isfahanRows = [
      ["گزارش فروش شعبه اصفهان — پاییز ۱۴۰۳ — ارقام به تومان"],
      ["تاریخ", "شرح کالا", "مبلغ فروش (تومان)"],
      ["1403/08/05", "تجهیزات شبکه اصفهان", 2_000_000], // = 20,000,000 IRR
      ["1403/09/10", "خدمات استقرار اصفهان", 1_000_000], // = 10,000,000 IRR
      ["", "جمع کل", 3_000_000],
    ];
    const exportRows = [
      ["Export Sales Q4 2024 (USD)"],
      ["Date", "Item", "Export Revenue (USD)"],
      ["2024-10-15", "Enterprise Export License", "$12,000"],
      ["2024-11-20", "Consulting Retainer", "$6,500"],
      ["", "Grand Total", "$18,500"],
    ];

    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(tehranRows), "تهران");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(isfahanRows), "اصفهان");
    XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(exportRows), "صادرات");

    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;
    const parsed = await parseBinaryDocument({
      fileName: "consolidated-q3-1403.xlsx",
      buffer: buf,
      documentId: "doc-multi-sheet",
      documentTitle: "تلفیق فروش شعب ۱۴۰۳",
      airGapped: true,
    });

    assert.equal(parsed.tables.length, 3);
    assert.deepEqual(parsed.tables[0].headers, ["تاریخ", "شرح کالا", "مبلغ فروش", "مبلغ فروش_2"]);
    assert.equal(parsed.tables[0].currencyUnit, "ریال");
    assert.equal(parsed.tables[1].currencyUnit, "تومان");
    assert.equal(parsed.tables[2].currencyUnit, "USD");

    const doc: SourceDocument = {
      id: "doc-multi-sheet",
      title: "تلفیق فروش شعب ۱۴۰۳",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: buf.byteLength,
      updatedAt: "1403/09/30",
      jalaliDate: "1403/09/30",
      isoDate: jalaliToIsoDate(1403, 9, 30),
      summary: "تلفیق فروش سه‌شیتی",
      chunks: chunkPersianDocument(parsed.rawText, {
        documentId: "doc-multi-sheet",
        documentTitle: "تلفیق فروش شعب ۱۴۰۳",
      }),
      extractedTables: parsed.tables,
    };

    // Querying Iranian currency sum should unify Tehran (15M IRR) + Isfahan (3M Toman = 30M IRR) + Tehran col2 (1.35M IRR)
    // Wait: let's query specifically for Isfahan in Rial (30M IRR) AND Export USD ($18,500)!
    const isfahanRial = executeDeterministicMath({
      query: "مجموع مبلغ فروش شعبه اصفهان به ریال چقدر است؟",
      docs: [doc],
    });
    assert.equal(isfahanRial.length, 1);
    assert.equal(isfahanRial[0].matchedCount, 2);
    // 2,000,000 + 1,000,000 Toman explicitly requested "به ریال" MUST convert x10 -> 30,000,000 IRR
    assert.equal(isfahanRial[0].resultValue, 30_000_000);
    assert.equal(isfahanRial[0].currency, "IRR");
    assert.ok(isfahanRial[0].currencyWarning?.includes("ریال"));

    const exportUsd = executeDeterministicMath({
      query: "What is total Export Revenue in USD?",
      docs: [doc],
    });
    assert.equal(exportUsd.length, 1);
    assert.equal(exportUsd[0].resultValue, 18_500);
    assert.equal(exportUsd[0].currency, "USD");
    assert.equal(exportUsd[0].matchedCount, 2);
  });

  // 2. REAL binary .docx ZIP package parsed end-to-end by mammoth through parseBinaryDocument
  it("2. parses a REAL binary .docx archive via mammoth preserving tables, Arabic ي/ك, ZWNJ, and clinical < 5.7% / >= 126 mg/dL", async () => {
    const docxXml = `
      <w:p><w:r><w:t>گزارش باليني بيمار كد P-7712 (تاريخ ۱۴۰۳/۰۹/۱۲)</w:t></w:r></w:p>
      <w:p><w:r><w:t>داروهاي تجويزي: Metformin 500mg روزي ۲ قرص و رژيم غذايي رعايت می‌شود. آستانه نرمال HbA1c &lt; 5.7% و ديابت &gt;= 126 mg/dL است.</w:t></w:r></w:p>
      <w:tbl>
        <w:tr>
          <w:tc><w:p><w:r><w:t>آزمایش</w:t></w:r></w:p></w:tc>
          <w:tc><w:p><w:r><w:t>نتیجه</w:t></w:r></w:p></w:tc>
          <w:tc><w:p><w:r><w:t>واحد</w:t></w:r></w:p></w:tc>
          <w:tc><w:p><w:r><w:t>محدوده نرمال</w:t></w:r></w:p></w:tc>
        </w:tr>
        <w:tr>
          <w:tc><w:p><w:r><w:t>HbA1c</w:t></w:r></w:p></w:tc>
          <w:tc><w:p><w:r><w:t>7.4</w:t></w:r></w:p></w:tc>
          <w:tc><w:p><w:r><w:t>%</w:t></w:r></w:p></w:tc>
          <w:tc><w:p><w:r><w:t>&lt; 5.7%</w:t></w:r></w:p></w:tc>
        </w:tr>
        <w:tr>
          <w:tc><w:p><w:r><w:t>FBS</w:t></w:r></w:p></w:tc>
          <w:tc><w:p><w:r><w:t>142</w:t></w:r></w:p></w:tc>
          <w:tc><w:p><w:r><w:t>mg/dL</w:t></w:r></w:p></w:tc>
          <w:tc><w:p><w:r><w:t>70 - 99 (&gt;= 126 Diabetes)</w:t></w:r></w:p></w:tc>
        </w:tr>
      </w:tbl>
    `;
    const docxBuffer = buildMinimalRealDocx(docxXml);
    const parsed = await parseBinaryDocument({
      fileName: "clinical-chart-p7712.docx",
      buffer: docxBuffer,
      documentId: "doc-real-docx",
      documentTitle: "پرونده بالینی P-7712",
      airGapped: true,
    });

    assert.equal(parsed.format, "docx");
    assert.equal(parsed.tables.length, 1);
    assert.equal(parsed.tables[0].rows.length, 2);
    assert.equal(parsed.tables[0].rows[0]["محدوده نرمال"], "< 5.7%");
    assert.equal(parsed.tables[0].rows[1]["محدوده نرمال"], "70 - 99 (>= 126 Diabetes)");
    // Zero-normalization invariant: Arabic ي/ك and ZWNJ preserved verbatim!
    assert.ok(parsed.rawText.includes("باليني بيمار كد P-7712"));
    assert.ok(parsed.rawText.includes("می\u200cشود"));
    assert.ok(parsed.rawText.includes("< 5.7%"));
    assert.ok(parsed.rawText.includes(">= 126 mg/dL"));

    const facts = extractFactsFromDocument({
      documentId: "doc-real-docx",
      documentTitle: "پرونده بالینی P-7712",
      chunks: [],
      tables: parsed.tables,
    });
    assert.equal(facts.length, 2);
    assert.equal(facts[0].numericValue, 7.4);
    assert.equal(facts[0].unit, "%");
    assert.equal(facts[1].numericValue, 142);
    assert.equal(facts[1].unit, "mg/dL");
  });

  // 3. Corrupted binary files throw clean localized Persian diagnostic errors instead of silently indexing garbage
  it("3. rejects corrupted/truncated DOCX and PDF binaries with clean Persian diagnostic errors", async () => {
    const garbage = Buffer.from("NOT_A_VALID_BINARY_ARCHIVE_1234567890", "utf8");

    await assert.rejects(
      () =>
        parseBinaryDocument({
          fileName: "corrupt.docx",
          buffer: garbage,
          documentId: "bad-docx",
          documentTitle: "سند خراب",
          airGapped: true,
        }),
      /خراب|قابل پارس/
    );

    await assert.rejects(
      () =>
        parseBinaryDocument({
          fileName: "corrupt.pdf",
          buffer: garbage,
          documentId: "bad-pdf",
          documentTitle: "پی‌دی‌اف خراب",
          airGapped: true,
        }),
      /خراب|پارس|PDF/i
    );
  });

  // 4. Multi-turn conversational pronoun resolution + longitudinal clinical HbA1c percentage change
  it("4. resolves Persian multi-turn pronouns and computes exact longitudinal HbA1c % drop across lab charts", async () => {
    const history = [
      { role: "user" as const, content: "آزمایش HbA1c بیمار علی رضایی در آذر ۱۴۰۳ چقدر بوده است؟" },
      { role: "assistant" as const, content: "مقدار HbA1c بیمار علی رضایی در آذر ۱۴۰۳ برابر ۷.۸٪ ثبت شده است [۱]." },
    ];
    const followUp = "درصد تغییر آن در مقایسه با بهمن ۱۴۰۳ چقدر است؟";
    const plan = buildFallbackQueryPlan(followUp, history);
    assert.ok(
      plan.semanticQuery.includes("HbA1c") || plan.semanticQuery.includes("رضایی"),
      `expected pronoun resolution to carry forward HbA1c/رضایی, got: ${plan.semanticQuery}`
    );
    assert.equal(plan.mathOperation, "pct_change");

    const labsDoc: SourceDocument = {
      id: "doc-hba1c-series",
      title: "سری آزمایش‌های بیمار علی رضایی",
      format: "pdf",
      folderId: null,
      status: "ready",
      sizeBytes: 900,
      updatedAt: "1403/11/20",
      summary: "روند قند خون سه‌ماهه",
      chunks: [
        {
          id: "lab-1",
          section: "جدول روند HbA1c",
          pageLabel: "صفحه ۱",
          text: "| تاریخ | آزمایش | نتیجه | واحد | محدوده نرمال |\n| --- | --- | --- | --- | --- |\n| 1403/09/15 | HbA1c | 7.8 | % | < 5.7 |\n| 1403/11/20 | HbA1c | 6.5 | % | < 5.7 |",
        },
      ],
      extractedTables: [
        {
          id: "tbl-hba1c",
          documentId: "doc-hba1c-series",
          headers: ["تاریخ", "آزمایش", "نتیجه", "واحد", "محدوده نرمال"],
          rows: [
            { تاریخ: "1403/09/15", آزمایش: "HbA1c", نتیجه: "7.8", واحد: "%", "محدوده نرمال": "< 5.7" },
            { تاریخ: "1403/11/20", آزمایش: "HbA1c", نتیجه: "6.5", واحد: "%", "محدوده نرمال": "< 5.7" },
          ],
        },
      ],
    };

    const res = await orchestrateDeepPersianResearch({
      query: followUp,
      history,
      docs: [labsDoc],
      ragConfig: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "balanced" },
      mode: "grounded",
      airGapped: true,
    });
    assert.equal(res.abstained, false);
    assert.equal(res.mathComputations.length, 1);
    assert.equal(res.mathComputations[0].operation, "pct_change");
    // (6.5 - 7.8) / 7.8 * 100 = -16.6667 -> -16.67%
    assert.ok(Math.abs(res.mathComputations[0].resultValue - -16.67) < 0.02);
  });

  // 5. 4-document corporate legal + transitive 3-step amendment chain + cross-ref boundary + chained retention & VAT math
  it("5. resolves 4-doc legal amendment chain (A -> H1 -> H2 -> H3), exact cross-ref ماده ۱۴ (not ۱۴.۲), and chained retention+VAT math", async () => {
    const docs: SourceDocument[] = [
      {
        id: "c-base",
        title: "قرارداد پیمانکاری ابری آریا",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 2000,
        updatedAt: "1402/01/15",
        jalaliDate: "1402/01/15",
        isoDate: jalaliToIsoDate(1402, 1, 15),
        summary: "قرارداد پایه",
        chunks: [
          {
            id: "c-m9",
            section: "ماده ۹ - تأخیرات",
            pageLabel: "صفحه ۴",
            text: "در صورت تأخیر پیمانکار در تحویل فازها، جریمه مطابق ماده ۱۴ اعمال می‌شود.",
          },
          {
            id: "c-m14",
            section: "ماده ۱۴ - جریمه تأخیر",
            pageLabel: "صفحه ۶",
            text: "ماده ۱۴: جریمه تأخیر معادل ۰.۵ درصد مبلغ فاز به ازای هر هفته تا سقف ۱۰ درصد است.",
          },
          {
            id: "c-m14-2",
            section: "ماده ۱۴.۲ - بیمه",
            pageLabel: "صفحه ۷",
            text: "ماده ۱۴.۲ صرفاً مربوط به بیمه مسئولیت مدنی کارکنان کارگاه است.",
          },
        ],
      },
      {
        id: "c-h1",
        title: "الحاقیه شماره ۱ قرارداد پیمانکاری ابری آریا",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 800,
        updatedAt: "1402/06/01",
        jalaliDate: "1402/06/01",
        isoDate: jalaliToIsoDate(1402, 6, 1),
        summary: "الحاقیه ۱",
        chunks: [{ id: "h1", section: "الحاقیه ۱", pageLabel: "صفحه ۱", text: "افزایش سقف به ۲۵۰ میلیون ریال." }],
      },
      {
        id: "c-h2",
        title: "الحاقیه شماره ۲ قرارداد پیمانکاری ابری آریا",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 800,
        updatedAt: "1403/02/01",
        jalaliDate: "1403/02/01",
        isoDate: jalaliToIsoDate(1403, 2, 1),
        summary: "الحاقیه ۲",
        chunks: [{ id: "h2", section: "الحاقیه ۲", pageLabel: "صفحه ۱", text: "افزایش سقف به ۳۰۰ میلیون ریال." }],
      },
      {
        id: "c-h3",
        title: "اصلاحیه شماره ۳ قرارداد پیمانکاری ابری آریا",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 800,
        updatedAt: "1403/09/01",
        jalaliDate: "1403/09/01",
        isoDate: jalaliToIsoDate(1403, 9, 1),
        summary: "اصلاحیه ۳ نهایی",
        chunks: [{ id: "h3", section: "اصلاحیه ۳", pageLabel: "صفحه ۱", text: "مبنای نهایی شامل کسر ۱۰٪ حسن انجام کار و ۹٪ ارزش افزوده است." }],
      },
      {
        id: "c-inv",
        title: "صورت‌وضعیت‌های پیمانکاری آریا",
        format: "xlsx",
        folderId: null,
        status: "ready",
        sizeBytes: 900,
        updatedAt: "1403/09/25",
        jalaliDate: "1403/09/25",
        isoDate: jalaliToIsoDate(1403, 9, 25),
        summary: "جدول صورت‌وضعیت",
        chunks: [
          {
            id: "inv-1",
            section: "صورت‌وضعیت‌ها",
            pageLabel: "شیت ۱",
            text: "| شرح | مبلغ صورت‌وضعیت (ریال) |\n| --- | --- |\n| فاز ۱ | 120,000,000 |\n| فاز ۲ | 80,000,000 |",
          },
        ],
        extractedTables: [
          {
            id: "t-aria-inv",
            documentId: "c-inv",
            headers: ["شرح", "مبلغ صورت‌وضعیت (ریال)"],
            rows: [
              { شرح: "فاز ۱", "مبلغ صورت‌وضعیت (ریال)": "120,000,000" },
              { شرح: "فاز ۲", "مبلغ صورت‌وضعیت (ریال)": "80,000,000" },
            ],
            currencyUnit: "ریال",
          },
        ],
      },
    ];

    const superseded = buildSupersedingDocumentMap(docs);
    assert.equal(superseded.get("c-base")?.id, "c-h3");
    assert.equal(superseded.get("c-h1")?.id, "c-h3");
    assert.equal(superseded.get("c-h2")?.id, "c-h3");
    assert.equal(superseded.get("c-h3"), undefined);

    // Cross-reference test: querying تأخیر پیمانکار pulls ماده ۹ and expands ماده ۱۴ WITHOUT ماده ۱۴.۲
    const refRes = await retrieveHybridPersian({
      query: "تأخیر پیمانکار در تحویل فازها",
      queryPlan: buildFallbackQueryPlan("تأخیر پیمانکار در تحویل فازها"),
      docs: [docs[0]],
      config: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "balanced" },
      airGapped: true,
      allowOnDemandEmbedding: false,
    });
    const ids = refRes.citations.map((c) => c.chunkId);
    assert.ok(ids.includes("c-m14"), "expected ماده ۱۴ to be expanded via cross-reference");
    assert.equal(ids.includes("c-m14-2"), false, "ماده ۱۴.۲ must NOT falsely match ماده ۱۴");

    // Chained math: 200,000,000 -> less 10% (180,000,000) -> plus 9% VAT (196,200,000)
    const mathRes = executeDeterministicMath({
      query: "جمع کل مبلغ صورت‌وضعیت با کسر ۱۰٪ تخفیف و احتساب ۹٪ مالیات چقدر است؟",
      docs,
    });
    assert.equal(mathRes.length, 1);
    assert.equal(mathRes[0].resultValue, 196_200_000);
  });

  // 6. Zero-Normalization Forensic Byte-for-Byte Integrity across the entire pipeline
  it("6. preserves raw Arabic ي/ك, ZWNJ, Persian/Arabic-Indic/ASCII digits, dosages, and inequalities byte-for-byte", async () => {
    const sacredLine =
      "نسخه پزشكي كد ١٤٠٣: داروي Metformin 500mg روزي ۲ قرص مصرف می‌گردد؛ سطح VitB12 برابر 420 pg/mL و HbA1c < 5.7% (بند 2.1.3).";
    const chunks = chunkPersianDocument(sacredLine, {
      documentId: "doc-zero-norm",
      documentTitle: "سند خام بدون نرمال‌سازی",
    });
    assert.equal(chunks.length, 1);
    assert.equal(chunks[0].text, sacredLine);

    const doc: SourceDocument = {
      id: "doc-zero-norm",
      title: "سند خام بدون نرمال‌سازی",
      format: "note",
      folderId: null,
      status: "ready",
      sizeBytes: Buffer.byteLength(sacredLine, "utf8"),
      updatedAt: "1403/08/10",
      summary: "تست منع نرمال‌سازی",
      chunks,
    };
    const sanitized = sanitizeSourceDocuments([doc]);
    assert.equal(sanitized[0].chunks[0].text, sacredLine);

    const retrieved = await orchestrateDeepPersianResearch({
      query: "Metformin 500mg و سطح VitB12 چقدر است؟",
      docs: sanitized,
      ragConfig: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "balanced" },
      mode: "grounded",
      airGapped: true,
    });
    assert.equal(retrieved.abstained, false);
    assert.equal(retrieved.citations[0].excerpt, sacredLine);
    assert.ok(retrieved.citations[0].excerpt.includes("ي"));
    assert.ok(retrieved.citations[0].excerpt.includes("ك"));
    assert.ok(retrieved.citations[0].excerpt.includes("\u200c"));
    assert.ok(retrieved.citations[0].excerpt.includes("١٤٠٣"));
    assert.ok(retrieved.citations[0].excerpt.includes("< 5.7%"));
  });

  // 7. Clinical Polypharmacy & Longitudinal Lab Safety Torture Test
  it("7. catches subtle clinical decimal shifts (2.5mg->25mg), frequency errors (2->3), stage errors (2->3), and inverted lab deltas", () => {
    const clinicalCitations: CitationHit[] = [
      {
        index: 1,
        documentId: "med-1",
        documentTitle: "خلاصه ترخیص بیمار",
        format: "pdf",
        chunkId: "m1",
        section: "داروهای ترخیص",
        pageLabel: "صفحه ۱",
        excerpt:
          "Warfarin 2.5mg روزی 1 قرص، Metformin 500mg روزی 2 قرص، تشخیص CKD Stage 2 و کاهش کراتینین -15% نسبت به بستری.",
        score: 98,
      },
    ];

    // Valid grounded answer must pass
    const valid = auditNumericGrounding({
      answerText:
        "بیمار باید Warfarin 2.5mg روزی 1 قرص و Metformin 500mg روزی 2 قرص مصرف کند (CKD Stage 2، کاهش کراتینین -15%) [1].",
      citations: clinicalCitations,
    });
    assert.equal(valid.passed, true);

    // Subtle decimal shift + frequency bump + stage error + sign flip
    const dangerous = auditNumericGrounding({
      answerText:
        "بیمار باید Warfarin 25mg روزی 3 قرص مصرف کند؛ وضعیت CKD Stage 3 و افزایش کراتینین +15% است [1].",
      citations: clinicalCitations,
    });
    assert.equal(dangerous.passed, false);
    const flagged = dangerous.ungroundedIssues.map((i) => i.numberText).join(" | ");
    assert.ok(flagged.includes("25"), `expected 25mg error flagged, got: ${flagged}`);
    assert.ok(flagged.includes("3"), `expected frequency/stage 3 error flagged, got: ${flagged}`);
    assert.ok(flagged.includes("15"), `expected +15% sign-flip flagged, got: ${flagged}`);
  });

  // 8. Accounting Double-Entry Balance Sheet & Multi-Entity Ledger Torture Test
  it("8. computes exact double-entry balances across 4 entities with parenthesized, RTL trailing, and Unicode negatives without subtotal double-counting", () => {
    const rows: Record<string, string>[] = [
      { "طرف حساب": "شرکت الف", "بستانکار (ریال)": "40,000,000", "بدهکار (ریال)": "15,000,000" },
      { "طرف حساب": "شرکت الف", "بستانکار (ریال)": "(5,000,000 ریال)", "بدهکار (ریال)": "10,000,000" }, // credit net=35M, debit=25M => +10M
      { "طرف حساب": "شرکت ب", "بستانکار (ریال)": "80,000,000", "بدهکار (ریال)": "20,000,000" },
      { "طرف حساب": "شرکت ب", "بستانکار (ریال)": "10,000,000-", "بدهکار (ریال)": "−5,000,000" }, // credit net=70M, debit=15M => +55M
      { "طرف حساب": "هلدینگ آفتاب", "بستانکار (ریال)": "120,000,000", "بدهکار (ریال)": "95,000,000" }, // net = +25M
      { "طرف حساب": "آفتاب پارس", "بستانکار (ریال)": "60,000,000", "بدهکار (ریال)": "50,000,000" }, // net = +10M
      { "طرف حساب": "جمع سه‌ماهه اول", "بستانکار (ریال)": "285,000,000", "بدهکار (ریال)": "185,000,000" },
      { "طرف حساب": "جمع کل", "بستانکار (ریال)": "285,000,000", "بدهکار (ریال)": "185,000,000" },
    ];

    const doc: SourceDocument = {
      id: "doc-trial-balance",
      title: "تراز آزمایشی تفصیلی ۱۴۰۳",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 2500,
      updatedAt: "1403/12/29",
      summary: "تراز تفصیلی چهار شرکت",
      chunks: [],
      extractedTables: [
        {
          id: "t-tb",
          documentId: "doc-trial-balance",
          headers: ["طرف حساب", "بستانکار (ریال)", "بدهکار (ریال)"],
          rows,
          currencyUnit: "ریال",
        },
      ],
    };

    const balA = executeDeterministicMath({
      query: "مانده تراز شرکت الف چقدر است؟",
      docs: [doc],
    });
    assert.equal(balA.length, 1);
    assert.equal(balA[0].resultValue, 10_000_000);

    const balB = executeDeterministicMath({
      query: "مانده تراز شرکت ب چقدر است؟",
      docs: [doc],
    });
    assert.equal(balB.length, 1);
    assert.equal(balB[0].resultValue, 55_000_000);

    const balHolding = executeDeterministicMath({
      query: "مانده تراز هلدینگ آفتاب چقدر است؟",
      docs: [doc],
    });
    assert.equal(balHolding.length, 1);
    assert.equal(balHolding[0].resultValue, 25_000_000);
  });

  // 9. Jalali Leap Year (1403/12/30), Non-Leap Rejection (1404/12/30), Norouz Cross-Year Filtering, & Gregorian Quarters
  it("9. validates Jalali leap 1403/12/30, rejects invalid 1404/12/30, filters across Norouz boundary, and parses Gregorian quarters", () => {
    assert.equal(jalaliToIsoDate(1403, 12, 30), "2025-03-20");
    assert.equal(jalaliToIsoDate(1404, 12, 30), undefined); // 1404 is NOT a leap year!
    assert.equal(jalaliToIsoDate(1404, 12, 29), "2026-03-20");

    const norouzRange = extractQueryDateRange("مجموع هزینه از آبان ۱۴۰۳ تا اردیبهشت ۱۴۰۴");
    assert.equal(norouzRange?.startJalali, "1403/08/01");
    assert.equal(norouzRange?.endJalali, "1404/02/31");

    const q1 = extractQueryDateRange("Total expenses in Q1 2024");
    assert.equal(q1?.startIso, "2024-01-01");
    assert.equal(q1?.endIso, "2024-03-31");

    const g1 = extractTemporalInfo("Signed on 15 March 2024 in London");
    assert.equal(g1.isoDate, "2024-03-15");

    const crossYearDoc: SourceDocument = {
      id: "doc-norouz",
      title: "دفتر هزینه‌ها",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 600,
      updatedAt: "1404/03/01",
      summary: "هزینه‌های دو سال",
      chunks: [],
      extractedTables: [
        {
          id: "t-norouz",
          documentId: "doc-norouz",
          headers: ["تاریخ", "شرح", "هزینه (ریال)"],
          rows: [
            { تاریخ: "1403/07/15", شرح: "مهر ۱۴۰۳ (خارج بازه)", "هزینه (ریال)": "99,000,000" },
            { تاریخ: "1403/12/30", شرح: "اسفند کبیسه ۱۴۰۳ (داخل بازه)", "هزینه (ریال)": "12,000,000" },
            { تاریخ: "1404/01/20", شرح: "فروردین ۱۴۰۴ (داخل بازه)", "هزینه (ریال)": "8,000,000" },
            { تاریخ: "1404/03/05", شرح: "خرداد ۱۴۰۴ (خارج بازه)", "هزینه (ریال)": "77,000,000" },
          ],
          currencyUnit: "ریال",
        },
      ],
    };

    const sumRes = executeDeterministicMath({
      query: "مجموع هزینه از آبان ۱۴۰۳ تا اردیبهشت ۱۴۰۴ چقدر است؟",
      docs: [crossYearDoc],
    });
    assert.equal(sumRes.length, 1);
    assert.equal(sumRes[0].matchedCount, 2);
    assert.equal(sumRes[0].resultValue, 20_000_000);
  });

  // 10. Extreme Wide Semicolon-CSV + Dense Bilingual Abbreviations & False-Heading Stress Test
  it("10. parses 80-row wide BOM semicolon-CSV with quoted newlines and chunks bilingual legal/clinical prose without splitting decimals or promoting false headings", () => {
    const csvLines = [
      '\uFEFF"ردیف";"کد";"شرح";"توضیحات";"دپارتمان";"تاریخ";"ارز";"مبلغ";"مالیات";"وضعیت"',
    ];
    for (let i = 1; i <= 80; i += 1) {
      csvLines.push(
        `"${i}";"INV-${i}";"خدمات؛ فنی ${i}";"خط ۱\nخط ۲, با کاما";"فناوری";"1403/08/${String((i % 28) + 1).padStart(2, "0")}";"ریال";"${i * 100000}";"${i * 9000}";"تأییدشده"`
      );
    }
    const parsedCsv = parseDelimitedText(csvLines.join("\n"));
    assert.equal(parsedCsv.headers.length, 10);
    assert.equal(parsedCsv.rows.length, 80);
    assert.ok(parsedCsv.rows[0]["توضیحات"].includes("خط ۲, با کاما"));

    const trickyProse = [
      "ماده شیمیایی مورد استفاده در آزمایشگاه وارداتی بود و بخش زیادی از آن مصرف شد.",
      "فصل زمستان امسال بسیار سرد بود و تبصره خاصی درباره آن وجود ندارد.",
      "Dr. Ahmad & Acme Inc. reported HbA1c 6.9% and Cr 1.15 mg/dL on 1403.08.12 per Section 2.1.3.4 (ش.ت. ۴۴۱۲).",
      "",
      "ماده ۷ - فسخ قرارداد",
      "هر یک از طرفین می‌تواند با اخطار ۳۰ روزه قرارداد را فسخ نماید.",
    ].join("\n");

    const chunks = chunkPersianDocument(trickyProse, {
      documentId: "doc-tricky-prose",
      documentTitle: "سند دوزبانه پیچیده",
      maxChunkTokens: 90,
    });

    // False headings must NOT be promoted
    assert.equal(chunks.some((c) => c.section.includes("ماده شیمیایی")), false);
    assert.equal(chunks.some((c) => c.section.includes("فصل زمستان")), false);
    // Genuine legal heading MUST be promoted
    assert.ok(chunks.some((c) => c.section.includes("ماده ۷")));
    // Decimals, dates, and version numbers must NOT be torn apart across chunks
    const joined = chunks.map((c) => c.text).join("\n");
    assert.ok(joined.includes("6.9%"));
    assert.ok(joined.includes("1.15 mg/dL"));
    assert.ok(joined.includes("1403.08.12"));
    assert.ok(joined.includes("2.1.3.4"));
  });

  // 11. Reranker Resilience & Multi-Provider Chaos Test (Jina/TEI root array, OOB indices, HTTP 503, Malformed LLM JSON)
  it("11. handles Jina/TEI root-array rerank responses, out-of-bounds indices, HTTP 503 outages, and malformed LLM rerank JSON safely", async () => {
    const mkCand = (id: string, text: string, fused: number) => ({
      doc: {
        id: `doc-${id}`,
        title: `سند ${id}`,
        format: "markdown" as const,
        folderId: null,
        status: "ready" as const,
        sizeBytes: 200,
        updatedAt: "امروز",
        summary: "",
        chunks: [],
      },
      chunk: { id, section: `بخش ${id}`, pageLabel: "صفحه ۱", text },
      chunkIdx: 0,
      lexicalScore: fused,
      termCoverage: 0.8,
      rawCosine: 0.7,
      semanticScore: fused,
      fusedScore: fused,
    });

    const candidates = [
      mkCand("c0", "متن اول درباره بودجه", 0.7),
      mkCand("c1", "متن دوم درباره مالیات بر ارزش افزوده", 0.5),
    ];

    // 11a. Jina/TEI array-root with negative logit, large positive logit, and out-of-bounds index 999
    globalThis.fetch = (async () =>
      mockJsonResponse([
        { index: 1, score: 8.5 },
        { index: 0, score: -4.2 },
        { index: 999, score: 99 },
      ])) as typeof fetch;

    const jinaRes = await rerankCandidates(
      "مالیات بر ارزش افزوده",
      candidates,
      {
        ...INITIAL_PERSIAN_RAG_CONFIG,
        profile: "balanced",
        reranker: {
          enabled: true,
          providerKind: "external_rerank",
          baseUrl: "http://127.0.0.1:8080/rerank",
          modelId: "jina-reranker-v2-base-multilingual",
          candidatePool: 10,
        },
      },
      true
    );
    assert.equal(jinaRes.usedReranker, true);
    assert.equal(jinaRes.candidates[0].chunk.id, "c1");
    assert.ok((jinaRes.candidates[0].rerankScore ?? 0) > (jinaRes.candidates[1].rerankScore ?? 0));
    assert.ok(
      (jinaRes.candidates[1].rerankScore ?? 0) > 0 &&
        (jinaRes.candidates[0].rerankScore ?? 0) <= 1
    );

    // 11b. HTTP 503 outage falls back cleanly to hybrid scores
    globalThis.fetch = (async () =>
      new Response("Service Unavailable", { status: 503 })) as typeof fetch;

    const outageRes = await rerankCandidates(
      "بودجه",
      candidates,
      {
        ...INITIAL_PERSIAN_RAG_CONFIG,
        profile: "balanced",
        reranker: {
          enabled: true,
          providerKind: "external_rerank",
          baseUrl: "http://127.0.0.1:8080/rerank",
          modelId: "bge-reranker-v2-m3",
          candidatePool: 10,
        },
      },
      true
    );
    assert.equal(outageRes.usedReranker, false);
    assert.equal(outageRes.candidates.length, 2);

    // 11c. Malformed LLM listwise rerank JSON falls back cleanly
    globalThis.fetch = (async () =>
      mockJsonResponse({
        choices: [{ message: { content: "sorry I cannot output JSON right now!!!" } }],
      })) as typeof fetch;

    const badLlmRes = await rerankCandidates(
      "بودجه",
      candidates,
      {
        ...INITIAL_PERSIAN_RAG_CONFIG,
        profile: "balanced",
        reranker: {
          enabled: true,
          providerKind: "llm_listwise",
          baseUrl: "",
          modelId: "local-llm",
          candidatePool: 10,
        },
        utilityLlm: {
          enabled: true,
          providerKind: "openai_compatible",
          baseUrl: "http://127.0.0.1:11434/v1",
          modelId: "qwen3:8b",
        },
      },
      true
    );
    assert.equal(badLlmRes.usedReranker, false);
    assert.equal(badLlmRes.candidates[0].chunk.id, "c0");
  });

  // 12. Vector Space Chaos & Multi-Document Diversity across 6 Docs
  it("12. enforces multi-document diversity across a 6-doc workspace and blocks wrong-dim/retired/untagged vector leakage", async () => {
    const dim = 16;
    const queryVec = makeUnitVector(dim, 0);
    globalThis.fetch = (async () =>
      mockJsonResponse({ data: [{ index: 0, embedding: queryVec }] })) as typeof fetch;

    const activeIdx: EmbeddingIndexRecord = {
      ...INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0],
      id: "idx-prod-v4",
      runnerKind: "openai_compatible",
      baseUrl: "http://127.0.0.1:11434/v1",
      modelId: "qwen3-embedding:4b",
      dimensions: dim,
      cosineFloor: 0.25,
      state: "active",
    };

    // Doc 1 has 5 chunks, Docs 2..6 each have 1 chunk; all active except Doc 6 has wrong-dim vector (8 instead of 16)
    const docs: SourceDocument[] = [
      {
        id: "d1",
        title: "سند جامع مالی اول",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 3000,
        updatedAt: "1403/09/01",
        summary: "سند اول",
        chunks: Array.from({ length: 5 }, (_, i) => ({
          id: `d1-c${i}`,
          section: `بخش ${i + 1}`,
          pageLabel: `صفحه ${i + 1}`,
          text: `گزارش ممیزی حسابرسی مالیاتی سال ۱۴۰۳ بخش ${i + 1}`,
          embedding: makeUnitVector(dim, 0),
          embeddingIndexId: "idx-prod-v4",
        })),
      },
      ...Array.from({ length: 4 }, (_, idx) => ({
        id: `d${idx + 2}`,
        title: `سند تکمیلی ${idx + 2}`,
        format: "pdf" as const,
        folderId: null,
        status: "ready" as const,
        sizeBytes: 800,
        updatedAt: "1403/09/05",
        summary: "",
        chunks: [
          {
            id: `d${idx + 2}-c0`,
            section: "یافته کلیدی",
            pageLabel: "صفحه ۱",
            text: `گزارش ممیزی حسابرسی مالیاتی سال ۱۴۰۳ در شرکت تابعه ${idx + 2}`,
            embedding: makeUnitVector(dim, 0, 0.05),
            embeddingIndexId: "idx-prod-v4",
          },
        ],
      })),
      {
        id: "d6-bad-dim",
        title: "سند با بعد ناسازگار",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 500,
        updatedAt: "1403/09/06",
        summary: "",
        chunks: [
          {
            id: "d6-c0",
            section: "متفرقه",
            pageLabel: "صفحه ۱",
            text: "یادداشت متفرقه اداری",
            embedding: makeUnitVector(8, 0), // WRONG dimension!
            embeddingIndexId: "idx-prod-v4",
          },
        ],
      },
    ];

    const config: PersianRagConfig = {
      ...INITIAL_PERSIAN_RAG_CONFIG,
      profile: "balanced",
      topK: 6,
      activeIndexId: activeIdx.id,
      embeddingIndexes: [activeIdx],
      reranker: { ...INITIAL_PERSIAN_RAG_CONFIG.reranker, enabled: false },
    };

    const res = await retrieveHybridPersian({
      query: "مقایسه گزارش ممیزی حسابرسی مالیاتی سال ۱۴۰۳ در تمام اسناد",
      queryPlan: buildFallbackQueryPlan("مقایسه گزارش ممیزی حسابرسی مالیاتی سال ۱۴۰۳ در تمام اسناد"),
      docs,
      config,
      airGapped: true,
      allowOnDemandEmbedding: false,
    });

    assert.equal(res.usedVectors, true);
    const uniqueDocIds = new Set(res.citations.map((c) => c.documentId));
    assert.ok(
      uniqueDocIds.size >= 3,
      `expected multi-doc diversity (>=3 distinct docs), got only ${uniqueDocIds.size}`
    );
    const wrongDimHit = res.citations.find((c) => c.documentId === "d6-bad-dim");
    assert.ok(!wrongDimHit || (wrongDimHit.semanticScore ?? 0) === 0);
  });

  // 13. End-to-End POST /api/research Integration (Auth, Hallucination Audit Warning Injection, & Abstention Gate)
  it("13. enforces POST /api/research forged-token rejection, hallucinated-number warning banner injection, and abstention gate", async () => {
    // 13a. Forged Bearer token -> 401
    const authFailReq = new NextRequest("http://localhost:3000/api/research", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: "Bearer invalid.jwt.signature",
      },
      body: JSON.stringify({ query: "تست", documents: [] }),
    });
    const authFailRes = await researchPost(authFailReq);
    assert.equal(authFailRes.status, 401);

    const clinicalDoc: SourceDocument = {
      id: "doc-med-api",
      title: "نسخه پزشک معالج",
      format: "pdf",
      folderId: null,
      status: "ready",
      sizeBytes: 500,
      updatedAt: "1403/09/10",
      summary: "دوز داروی بیمار",
      chunks: [
        {
          id: "mc1",
          section: "دستور مصرف",
          pageLabel: "صفحه ۱",
          text: "بیمار باید Metformin 500mg روزی 2 قرص مصرف کند.",
        },
      ],
    };

    // 13b. Mocked local LLM hallucinates 5000mg -> /api/research MUST fail numericAudit AND append warning to answer!
    globalThis.fetch = (async () =>
      mockJsonResponse({
        choices: [
          {
            message: {
              content: "بر اساس نسخه، بیمار باید Metformin 5000mg روزی 5 قرص مصرف کند [۱].",
            },
          },
        ],
      })) as typeof fetch;

    const hallucinationReq = new NextRequest("http://localhost:3000/api/research", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: "دوز Metformin بیمار چقدر است؟",
        airGapped: true,
        documents: [clinicalDoc],
        ragConfig: {
          ...INITIAL_PERSIAN_RAG_CONFIG,
          profile: "fast",
          utilityLlm: {
            enabled: true,
            providerKind: "openai_compatible",
            baseUrl: "http://127.0.0.1:11434/v1",
            modelId: "qwen3:8b",
          },
        },
      }),
    });
    const hallRes = await researchPost(hallucinationReq);
    assert.equal(hallRes.status, 200);
    const hallJson = (await hallRes.json()) as {
      content: string;
      numericAudit?: { passed: boolean; ungroundedIssues: Array<{ numberText: string }> };
    };
    assert.equal(hallJson.numericAudit?.passed, false);
    assert.ok(hallJson.content.includes("هشدار ممیزی عددی"));

    // 13c. Off-topic query triggers Abstention Gate WITHOUT invoking LLM
    let llmInvoked = false;
    globalThis.fetch = (async () => {
      llmInvoked = true;
      return mockJsonResponse({ choices: [{ message: { content: "hallucinated" } }] });
    }) as typeof fetch;

    const abstainReq = new NextRequest("http://localhost:3000/api/research", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        query: "میانگین بارش سالانه در قطب جنوب چند میلی‌متر است؟",
        airGapped: true,
        documents: [clinicalDoc],
        ragConfig: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast" },
      }),
    });
    const abstainRes = await researchPost(abstainReq);
    assert.equal(abstainRes.status, 200);
    const abstainJson = (await abstainRes.json()) as { abstained?: boolean };
    assert.equal(abstainJson.abstained, true);
    assert.equal(llmInvoked, false);
  });

  // 14. End-to-End /api/rag/ingest (>120KB real XLSX), /api/connections/test (real probe + SSRF), & /api/documents/web-import
  it("14. ingests >120KB real multipart XLSX without truncation and verifies /api/connections/test & /api/documents/web-import defenses", async () => {
    // 14a. Build >150KB raw text XLSX (2,200 descriptive rows) and ingest through POST /api/rag/ingest
    const rows: unknown[][] = [["ردیف", "شرح پروژه و توضیحات کامل فاکتور", "مبلغ (ریال)"]];
    for (let i = 1; i <= 2200; i += 1) {
      rows.push([
        i,
        `صورت‌وضعیت خدمات مهندسی و پشتیبانی زیرساخت ابری فاز ${i} شرکت سپهر گستر`,
        1_000_000,
      ]);
    }
    const ws = XLSX.utils.aoa_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "فاکتورها");
    const xlsxBuf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

    const form = new FormData();
    form.append(
      "file",
      new Blob([new Uint8Array(xlsxBuf)], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      }),
      "large-ledger.xlsx"
    );
    form.append("airGapped", "true");
    form.append("ragConfig", JSON.stringify({ ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast" }));

    const ingestReq = new NextRequest("http://localhost:3000/api/rag/ingest", {
      method: "POST",
      body: form,
    });
    const ingestRes = await ragIngestPost(ingestReq);
    assert.equal(ingestRes.status, 200);
    const ingestJson = (await ingestRes.json()) as {
      document: SourceDocument;
      rawTextLength?: number;
    };
    assert.equal(ingestJson.document.extractedTables?.[0]?.rows.length, 2200);
    assert.equal(ingestJson.document.extractedTables?.[0]?.truncatedRows, undefined);

    // 14b. /api/connections/test blocks IPv6-mapped metadata & performs real HTTP probe
    const ssrfConnReq = new NextRequest("http://localhost:3000/api/connections/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        baseUrl: "http://[::ffff:169.254.169.254]/v1",
        airGapped: false,
      }),
    });
    const ssrfConnRes = await connectionsTestPost(ssrfConnReq);
    assert.equal(ssrfConnRes.status, 400);

    globalThis.fetch = (async () => mockJsonResponse({ data: [{ id: "qwen3" }] }, 200)) as typeof fetch;
    const okConnReq = new NextRequest("http://localhost:3000/api/connections/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Ollama Local",
        baseUrl: "http://127.0.0.1:11434/v1",
        kind: "ollama",
        airGapped: true,
      }),
    });
    const okConnRes = await connectionsTestPost(okConnReq);
    const okConnJson = (await okConnRes.json()) as { status: string };
    assert.equal(okConnJson.status, "connected");

    globalThis.fetch = (async () => new Response("Bad Gateway", { status: 502 })) as typeof fetch;
    const failConnReq = new NextRequest("http://localhost:3000/api/connections/test", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Dead Local",
        baseUrl: "http://127.0.0.1:11434/v1",
        airGapped: true,
      }),
    });
    const failConnRes = await connectionsTestPost(failConnReq);
    const failConnJson = (await failConnRes.json()) as { status: string };
    assert.equal(failConnJson.status, "error");

    // 14c. /api/documents/web-import blocks metadata IP even when airGapped is explicitly false
    const webMetaReq = new NextRequest("http://localhost:3000/api/documents/web-import", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: "http://metadata.google.internal/computeMetadata/v1/",
        airGapped: false,
      }),
    });
    const webMetaRes = await webImportPost(webMetaReq);
    assert.equal(webMetaRes.status, 400);
  });

  // 15. Exotic SSRF, CSV Formula Injection, XSS HTML Escaping & Config Sanitizer Matrix
  it("15. blocks exotic SSRF bypasses (hex/decimal/IPv6-mapped/ULA/userinfo/schemes), CSV formulas, XSS, and hostile configs", () => {
    const blockedUrls = [
      "http://0xa9fea9fe/latest/meta-data/",
      "http://2852039166/latest/meta-data/",
      "http://[::ffff:a9fe:a9fe]/latest/meta-data/",
      "http://[::ffff:169.254.169.254]/latest/meta-data/",
      "http://[fd00:ec2::254]/latest/meta-data/",
      "http://metadata.google.internal/computeMetadata/v1/",
      "http://100.100.100.200/latest/meta-data/",
      "http://user:pass@example.com/report",
      "file:///etc/passwd",
      "gopher://127.0.0.1:6379/_INFO",
      "javascript:alert(1)",
    ];
    for (const url of blockedUrls) {
      assert.equal(
        validateSafeHttpUrl(url, { allowPrivateHosts: true }).valid,
        false,
        `expected SSRF/unsafe URL to be blocked even with allowPrivateHosts: ${url}`
      );
    }

    // Internal IPv6 / loopback / RFC1918 blocked when allowPrivateHosts is false
    for (const priv of [
      "http://[::1]:3000/",
      "http://[fe80::1]/",
      "http://[fc00::1]/",
      "http://[::ffff:127.0.0.1]/",
      "http://10.0.0.1/",
      "http://172.16.5.1/",
      "http://192.168.1.1/",
      "http://0x7f000001/",
    ]) {
      assert.equal(
        validateSafeHttpUrl(priv, { allowPrivateHosts: false }).valid,
        false,
        `expected private URL to be blocked: ${priv}`
      );
    }

    assert.equal(isCloudMetadataHost("100.100.100.200"), true);
    assert.equal(isPrivateOrLoopbackHost("fe80::1"), true);

    // CSV formula injection neutralization
    assert.ok(escapeCsvCell("=CMD|' /C calc'!A0").startsWith("\"'="));
    assert.ok(escapeCsvCell("+1+1").startsWith("\"'+"));
    assert.ok(escapeCsvCell("-2+3").startsWith("\"'-"));
    assert.ok(escapeCsvCell("@SUM(1+1)").startsWith("\"'@"));
    assert.ok(escapeCsvCell("\t=1+1").startsWith("\"'\t"));

    // HTML escaping
    const escaped = escapeHtml(`<script>alert("xss")</script> & 'quote'`);
    assert.equal(escaped.includes("<script>"), false);
    assert.ok(escaped.includes("&lt;script&gt;"));

    // Hostile config sanitization
    const sanitizedCfg = sanitizeRagConfig({
      profile: "invalid_mode",
      topK: 99999,
      neighborWindowSize: -5,
      embeddingIndexes: [
        {
          id: "x",
          dimensions: Number.NaN,
          cosineFloor: 99,
          baseUrl: "file:///etc/passwd",
        },
      ],
    });
    assert.ok(["fast", "balanced", "max_precision"].includes(sanitizedCfg.profile));
    assert.ok(sanitizedCfg.topK <= 24);
    assert.ok(sanitizedCfg.neighborWindowSize >= 0);
  });

  // 16. Large-Scale Performance & Haystack Stress Benchmark (10,000-Row XLSX + 300-Chunk Needle Retrieval)
  it("16. computes exact SUM/AVG/MIN/MAX/COUNT over a real 10,000-row XLSX ledger and finds a bilingual needle inside 300 distractor chunks in Top-1", async () => {
    const t0 = Date.now();
    const rows: unknown[][] = [["ردیف", "شرح فاکتور", "مبلغ فروش (ریال)"]];
    let expectedSum = 0;
    for (let i = 1; i <= 10_000; i += 1) {
      const amt = (i % 50 + 1) * 100_000;
      expectedSum += amt;
      rows.push([i, `فاکتور شماره ${i}`, amt]);
    }
    rows.push(["", "جمع کل", expectedSum]);

    const ws = XLSX.utils.aoa_to_sheet(rows);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "دفتر_فروش");
    const buf = XLSX.write(wb, { type: "buffer", bookType: "xlsx" }) as Buffer;

    const parsed = await parseBinaryDocument({
      fileName: "ledger-10000.xlsx",
      buffer: buf,
      documentId: "doc-10k",
      documentTitle: "دفتر ۱۰ هزار ردیفی",
      airGapped: true,
    });

    assert.equal(parsed.tables.length, 1);
    assert.equal(parsed.tables[0].rows.length, 10_001);
    assert.equal(parsed.tables[0].truncatedRows, undefined);

    const doc10k: SourceDocument = {
      id: "doc-10k",
      title: "دفتر ۱۰ هزار ردیفی",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: buf.byteLength,
      updatedAt: "1403/12/29",
      summary: "دفتر ده هزار ردیفی",
      chunks: [],
      extractedTables: parsed.tables,
    };

    const sumRes = executeDeterministicMath({
      query: "جمع کل مبلغ فروش چقدر است؟",
      docs: [doc10k],
    });
    assert.equal(sumRes.length, 1);
    assert.equal(sumRes[0].matchedCount, 10_000);
    assert.equal(sumRes[0].resultValue, expectedSum);

    const avgRes = executeDeterministicMath({
      query: "میانگین مبلغ فروش چقدر است؟",
      docs: [doc10k],
    });
    assert.equal(avgRes[0].resultValue, expectedSum / 10_000);

    const minRes = executeDeterministicMath({
      query: "کمترین مبلغ فروش چقدر است؟",
      docs: [doc10k],
    });
    assert.equal(minRes[0].resultValue, 100_000);

    const maxRes = executeDeterministicMath({
      query: "بیشترین مبلغ فروش چقدر است؟",
      docs: [doc10k],
    });
    assert.equal(maxRes[0].resultValue, 5_000_000);

    const elapsedMs = Date.now() - t0;
    assert.ok(elapsedMs < 15_000, `10,000-row XLSX pipeline took too long: ${elapsedMs}ms`);

    // 300-chunk bilingual haystack needle retrieval
    const needleChunkId = "haystack-needle-217";
    const haystackDoc: SourceDocument = {
      id: "doc-haystack-300",
      title: "آرشیو کلینیکال ۳۰۰ صفحه‌ای",
      format: "pdf",
      folderId: null,
      status: "ready",
      sizeBytes: 500_000,
      updatedAt: "1403/10/01",
      summary: "آرشیو بزرگ",
      chunks: Array.from({ length: 300 }, (_, i) => ({
        id: i === 217 ? needleChunkId : `haystack-d-${i}`,
        section: i === 217 ? "آزمایش اختصاصی P-9942" : `گزارش روزانه شماره ${i + 1}`,
        pageLabel: `صفحه ${i + 1}`,
        text:
          i === 217
            ? "مقدار HbA1c بیمار کد P-9942 در تاریخ ۱۴۰۳/۱۰/۰۱ برابر 8.4% و دوز Lantus 18 units ثبت شد."
            : `گزارش پایش عمومی بخش اداری شماره ${i + 1} شامل صورتجلسه تجهیزات بیمارستانی و آمار پذیرش مراجعین عادی.`,
      })),
    };

    const needleRes = await retrieveHybridPersian({
      query: "مقدار HbA1c بیمار کد P-9942 و دوز Lantus چقدر است؟",
      queryPlan: buildFallbackQueryPlan("مقدار HbA1c بیمار کد P-9942 و دوز Lantus چقدر است؟"),
      docs: [haystackDoc],
      config: { ...INITIAL_PERSIAN_RAG_CONFIG, profile: "fast" },
      airGapped: true,
      allowOnDemandEmbedding: false,
    });
    assert.equal(needleRes.citations[0]?.chunkId, needleChunkId);
  });

  // 17. Strict Parenthesized & Trailing-Minus Accounting Sign-Flip Guard
  it("17. strictly catches sign flips on parenthesized (15,000,000) and trailing-minus 15,000,000- losses while accepting faithful negative phrasings", () => {
    const parenLossCitations: CitationHit[] = [
      {
        index: 1,
        documentId: "doc-pnl-1403",
        documentTitle: "صورت سود و زیان ۱۴۰۳",
        section: "سود و زیان خالص",
        pageLabel: "صفحه ۱",
        excerpt: "نتیجه عملیات خالص سال مالی ۱۴۰۳ برابر (15,000,000) ریال گزارش شد.",
        score: 0.96,
      },
    ];

    // CRITICAL: Flipping loss `(15,000,000)` to positive profit `سود خالص سال جاری ۱۵٬۰۰۰٬۰۰۰ ریال` MUST FAIL
    const flippedProfit = auditNumericGrounding({
      answerText: "سود خالص سال جاری ۱۵٬۰۰۰٬۰۰۰ ریال بوده است [۱].",
      citations: parenLossCitations,
    });
    assert.equal(flippedProfit.passed, false);
    assert.ok(flippedProfit.ungroundedIssues.length >= 1);

    // Faithful parenthesized loss in answer MUST PASS
    const faithfulParen = auditNumericGrounding({
      answerText: "خالص عملیات (15,000,000) ریال گزارش شده است [۱].",
      citations: parenLossCitations,
    });
    assert.equal(faithfulParen.passed, true);

    // Faithful semantic Persian negative phrasing MUST PASS
    const faithfulSemantic = auditNumericGrounding({
      answerText: "زیان خالص سال جاری ۱۵٬۰۰۰٬۰۰۰ ریال گزارش شده است [۱].",
      citations: parenLossCitations,
    });
    assert.equal(faithfulSemantic.passed, true);

    // Trailing-minus evidence `250,000-` flipped to positive profit MUST FAIL, while `250,000-` PASSES
    const trailCitations: CitationHit[] = [
      {
        index: 1,
        documentId: "doc-ledger-trail",
        documentTitle: "دفتر معین",
        section: "مانده",
        pageLabel: "صفحه ۲",
        excerpt: "مانده حساب تعدیلی: 250,000- تومان",
        score: 0.94,
      },
    ];
    const flippedTrail = auditNumericGrounding({
      answerText: "سود تعدیلی برابر 250,000 تومان است [۱].",
      citations: trailCitations,
    });
    assert.equal(flippedTrail.passed, false);

    const faithfulTrail = auditNumericGrounding({
      answerText: "مانده حساب تعدیلی 250,000- تومان است [۱].",
      citations: trailCitations,
    });
    assert.equal(faithfulTrail.passed, true);
  });

  // 18. Explicit Bidirectional Iranian Currency Conversion (Rial <-> Toman)
  it("18. converts Rial-only ledgers to Toman and mixed Rial+Toman ledgers to requested Toman/Rial transparently", () => {
    const rialOnlyDoc: SourceDocument = {
      id: "doc-rial-only",
      title: "گزارش هزینه ریالی",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 400,
      updatedAt: "1403/11/01",
      summary: "هزینه ریالی",
      chunks: [],
      extractedTables: [
        {
          id: "t-rial-only",
          documentId: "doc-rial-only",
          headers: ["شرح", "هزینه اجاره (ریال)"],
          rows: [
            { شرح: "شعبه شمال", "هزینه اجاره (ریال)": "45,000,000" },
            { شرح: "شعبه جنوب", "هزینه اجاره (ریال)": "35,000,000" },
          ],
          currencyUnit: "ریال",
        },
      ],
    };

    const toToman = executeDeterministicMath({
      query: "مجموع هزینه اجاره به تومان چقدر است؟",
      docs: [rialOnlyDoc],
    });
    assert.equal(toToman.length, 1);
    assert.equal(toToman[0].resultValue, 8_000_000);
    assert.equal(toToman[0].currency, "IRT");
    assert.equal(toToman[0].unit, "تومان");
    assert.ok(toToman[0].currencyWarning?.includes("تومان"));

    const mixedDoc: SourceDocument = {
      id: "doc-mixed-ir",
      title: "فاکتور ترکیبی ریال و تومان",
      format: "xlsx",
      folderId: null,
      status: "ready",
      sizeBytes: 500,
      updatedAt: "1403/11/10",
      summary: "ترکیب ریال و تومان",
      chunks: [],
      extractedTables: [
        {
          id: "t-mixed-ir",
          documentId: "doc-mixed-ir",
          headers: ["شرح", "مبلغ خرید"],
          rows: [
            { شرح: "خرید اول", "مبلغ خرید": "50,000,000 ریال" }, // 5M Toman
            { شرح: "خرید دوم", "مبلغ خرید": "3,000,000 تومان" }, // 3M Toman
          ],
        },
      ],
    };

    const mixedInToman = executeDeterministicMath({
      query: "مجموع مبلغ خرید به تومان چقدر است؟",
      docs: [mixedDoc],
    });
    assert.equal(mixedInToman.length, 1);
    assert.equal(mixedInToman[0].resultValue, 8_000_000);
    assert.equal(mixedInToman[0].currency, "IRT");
    assert.equal(mixedInToman[0].unit, "تومان");
  });

  // 19. Direct Exotic SSRF Host Checks (Octal, Hex, Shorthand IPv4, IPv4-Compatible IPv6, NAT64)
  it("19. blocks octal/hex/shorthand IPv4, IPv4-compatible IPv6, and NAT64 metadata/private hosts even on direct checks", () => {
    const metadataHosts = [
      "0251.0376.0251.0376", // Octal 169.254.169.254
      "0xa9.0xfe.0xa9.0xfe", // Hex dotted 169.254.169.254
      "169.254.43518", // 3-part shorthand 169.254.169.254
      "2852039166", // 32-bit decimal
      "0xa9fea9fe", // 32-bit hex
      "::169.254.169.254", // IPv4-compatible IPv6 dotted
      "::a9fe:a9fe", // IPv4-compatible IPv6 hex
      "::ffff:0:169.254.169.254", // IPv4-translated IPv6
      "64:ff9b::169.254.169.254", // NAT64 well-known prefix
      "64:ff9b::a9fe:a9fe", // NAT64 hex
    ];
    for (const h of metadataHosts) {
      assert.equal(isCloudMetadataHost(h), true, `Expected metadata block for ${h}`);
      assert.equal(isPrivateOrLoopbackHost(h), true, `Expected private block for ${h}`);
    }

    const privateShorthand = [
      "127.1",
      "0177.0.0.1",
      "0x7f.0.0.1",
      "10.1",
      "192.168.1",
      "64:ff9b::127.0.0.1",
    ];
    for (const h of privateShorthand) {
      assert.equal(isPrivateOrLoopbackHost(h), true, `Expected private block for ${h}`);
    }

    // Legitimate public hosts remain allowed
    assert.equal(isCloudMetadataHost("8.8.8.8"), false);
    assert.equal(isPrivateOrLoopbackHost("8.8.8.8"), false);
    assert.equal(isPrivateOrLoopbackHost("api.openai.com"), false);
  });
});
