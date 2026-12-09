import test from "node:test";
import assert from "node:assert/strict";
import {
  applyRedlineDecision,
  compileCleanDocument,
  confirmAllQuestionnaireSuggestions,
  createTransformedDocument,
  filterMentionableDocuments,
  filterVaultDocuments,
  formatBytesPersian,
  formatFilenameParts,
  getFolderScopeState,
  normalizePersianText,
  resolveScopedDocuments,
  retrievePassages,
  runSecurityQuestionnaire,
  synthesizeArtifactFromDocs,
  synthesizeLocalPersianAnswer,
  toggleFolderInScope,
  toPersianDigits,
} from "./research-engine";
import {
  INITIAL_DOCUMENTS,
  INITIAL_FOLDERS,
  INITIAL_QUESTIONNAIRE_ROWS,
  INITIAL_REDLINE_CLAUSES,
} from "./seed-data";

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

test("tri-state folder scoping toggles all documents in a folder cleanly", () => {
  const allScope = {
    all: true,
    folderIds: [],
    excludedFolderIds: [],
    documentIds: [],
    excludedDocumentIds: [],
  };
  assert.equal(
    getFolderScopeState("folder-legal", INITIAL_DOCUMENTS, INITIAL_FOLDERS, allScope),
    "checked"
  );

  const afterUncheck = toggleFolderInScope(
    allScope,
    "folder-legal",
    INITIAL_DOCUMENTS,
    INITIAL_FOLDERS
  );
  assert.equal(
    getFolderScopeState("folder-legal", INITIAL_DOCUMENTS, INITIAL_FOLDERS, afterUncheck),
    "unchecked"
  );

  const partialScope = {
    ...allScope,
    excludedDocumentIds: ["doc-contract-1405"],
  };
  assert.equal(
    getFolderScopeState("folder-legal", INITIAL_DOCUMENTS, INITIAL_FOLDERS, partialScope),
    "indeterminate"
  );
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
});

test("synthesizeLocalPersianAnswer embeds citations and agentic approval steps", () => {
  const hits = retrievePassages("صرفه‌جویی مالی و نقطه سر‌به‌سر", INITIAL_DOCUMENTS, 2);
  const reply = synthesizeLocalPersianAnswer(
    "صرفه‌جویی مالی چقدر است؟",
    hits,
    "agentic",
    true
  );
  assert.ok(reply.content.includes("[۱]"));
  assert.ok(reply.thinkingSummary.includes("استدلال عمیق"));
  assert.ok(reply.agentSteps?.some((s) => s.status === "needs-approval"));
});

test("applyRedlineDecision and compileCleanDocument apply accepted revisions", () => {
  const updated = applyRedlineDecision(
    INITIAL_REDLINE_CLAUSES,
    "rc-1",
    "accepted"
  );
  assert.equal(updated.find((c) => c.id === "rc-1")?.decision, "accepted");
  const compiled = compileCleanDocument(updated);
  assert.ok(compiled.includes("زیرساخت درون‌سازمانی کارفرما"));
  assert.ok(compiled.includes("نسخه اصلاح‌شده تأیید شد"));
});

test("runSecurityQuestionnaire and confirmAllQuestionnaireSuggestions ground policy answers", () => {
  const ran = runSecurityQuestionnaire(INITIAL_QUESTIONNAIRE_ROWS, INITIAL_DOCUMENTS);
  assert.equal(ran.length, INITIAL_QUESTIONNAIRE_ROWS.length);
  const confirmed = confirmAllQuestionnaireSuggestions(ran);
  assert.ok(confirmed.filter((r) => r.confirmed).length >= 2);
});

test("createTransformedDocument creates non-destructive copy with expected format", () => {
  const merged = createTransformedDocument(
    "pdf-merge",
    INITIAL_DOCUMENTS.slice(0, 2)
  );
  assert.equal(merged.format, "pdf");
  assert.equal(merged.status, "ready");
  assert.ok(merged.title.endsWith(".pdf"));
});

test("filterVaultDocuments filters by folder, format, and Persian search query", () => {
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

test("synthesizeArtifactFromDocs supports flashcards, webpage, infographic, and document", () => {
  const flashcards = synthesizeArtifactFromDocs(
    "flashcards",
    "مرور سریع امنیت",
    INITIAL_DOCUMENTS.slice(0, 2)
  );
  assert.ok((flashcards.flashcards?.length ?? 0) >= 2);

  const webpage = synthesizeArtifactFromDocs(
    "webpage",
    "پورتال وب",
    INITIAL_DOCUMENTS.slice(0, 2)
  );
  assert.ok((webpage.webpage?.sections.length ?? 0) >= 1);

  const docOutput = synthesizeArtifactFromDocs(
    "document",
    "گزارش ورد",
    INITIAL_DOCUMENTS.slice(0, 2)
  );
  assert.equal(docOutput.documentOutput?.fileFormat, "docx");
});
