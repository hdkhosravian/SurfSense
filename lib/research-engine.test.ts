import test from "node:test";
import assert from "node:assert/strict";
import { compileCleanDocument,
  clauseLabel,
  filterMentionableDocuments,
  filterVaultDocuments,
  formatBytesPersian,
  formatFilenameParts,
  normalizePersianText,
  resolveScopedDocuments,
  retrievePassages,
  toPersianDigits,
} from "./research-engine";
import { INITIAL_REDLINE_CLAUSES, INITIAL_DOCUMENTS, INITIAL_FOLDERS } from "./seed-data";

test("toPersianDigits converts ASCII digits to Persian numerals", () => {
  assert.equal(toPersianDigits(1405), "۱۴۰۵");
  assert.equal(toPersianDigits("صفحه 3 بند 4-2"), "صفحه ۳ بند ۴-۲");
});

test("formatBytesPersian formats KB and MB cleanly in Persian", () => {
  assert.equal(formatBytesPersian(512), "۵۱۲ بایت");
  assert.equal(formatBytesPersian(2048), "۲.۰ کیلوبایت");
  assert.equal(formatBytesPersian(2 * 1024 * 1024), "۲.۰ مگابایت");
});

test("formatFilenameParts separates Persian filename base from Latin extension cleanly", () => {
  const parts = formatFilenameParts("قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx");
  assert.equal(parts.base, "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵");
  assert.equal(parts.ext, "DOCX");

  const plainNote = formatFilenameParts("یادداشت اصول طراحی رابط کاربری فارسی");
  assert.equal(plainNote.base, "یادداشت اصول طراحی رابط کاربری فارسی");
  assert.equal(plainNote.ext, null);
});

test("normalizePersianText normalizes Arabic Yeh and Kaf to Persian", () => {
  assert.equal(normalizePersianText("قرارداد كاري و امنيتي"), "قرارداد کاری و امنیتی");
});

test("resolveScopedDocuments honors folder inclusions and document exclusions", () => {
  const result = resolveScopedDocuments(INITIAL_DOCUMENTS, INITIAL_FOLDERS, {
    all: false,
    folderIds: ["folder-legal"],
    excludedFolderIds: [],
    documentIds: [],
    excludedDocumentIds: ["doc-web-searx"],
  });

  assert.equal(result.counts.ready, 1);
  assert.equal(result.readyDocs[0].id, "doc-contract-1405");
});
test("filterMentionableDocuments finds ready Persian sources for @ mentions", () => {
  const results = filterMentionableDocuments(INITIAL_DOCUMENTS, "قرارداد");
  assert.equal(results.length, 1);
  assert.equal(results[0].id, "doc-contract-1405");
});

test("retrievePassages ranks contract termination chunk first for termination query", () => {
  const hits = retrievePassages(
    "شرایط فسخ قرارداد و جریمه تاخیر چیست؟",
    INITIAL_DOCUMENTS,
    3
  );

  assert.ok(hits.length >= 1);
  assert.equal(hits[0].documentId, "doc-contract-1405");
  assert.equal(hits[0].chunkId, "ch-c2");
  assert.equal(hits[0].index, 1);
});test("clauseLabel does not repeat the word that the server already sends", () => {
  assert.equal(clauseLabel("ماده 14"), "ماده ۱۴");
  assert.equal(clauseLabel("بند ۳"), "بند ۳");
  assert.equal(clauseLabel("۷-۱"), "ماده ۷-۱");
});test("filterVaultDocuments filters by folder, format, and Persian search query", () => {
  const pdfOnly = filterVaultDocuments(INITIAL_DOCUMENTS, "", "pdf", null);
  assert.equal(pdfOnly.length, 1);
  assert.equal(pdfOnly[0].id, "doc-security-audit");

  const byQuery = filterVaultDocuments(
    INITIAL_DOCUMENTS,
    "مالی",
    "all",
    null,
    INITIAL_FOLDERS
  );
  assert.ok(byQuery.some((d) => d.id === "doc-budget-q4"));
});

test("compileCleanDocument uses the revised text of accepted clauses", () => {
  const clauses = INITIAL_REDLINE_CLAUSES.map((c) => (c.id === "rc-1" ? { ...c, decision: "accepted" as const } : c));
  assert.ok(compileCleanDocument(clauses).includes("زیرساخت درون‌سازمانی کارفرما"));
});
