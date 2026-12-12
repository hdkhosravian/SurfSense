import type { DocumentFormat, PersianTriageReport } from "../types";

// Unicode Arabic Presentation Forms-A (FB50-FDFF) & Forms-B (FE70-FEFF)
// Produced by broken Persian PDF text layers (non-ToUnicode font glyphs).
const PRESENTATION_FORM_RE = /[\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const PERSIAN_ARABIC_LETTER_RE = /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const REPLACEMENT_CHAR_RE = /\uFFFD/g;

const BIDI_OVERRIDE_RE = /[\u202A-\u202E\u2066-\u2069]/g;

// Unambiguous reversed Persian function/domain words typical of visual-order PDF extraction.
// Excludes valid Persian words (e.g., never include "نامرد") to prevent false positives.
const REVERSED_PERSIAN_TOKENS = new Set([
  "تسا", // است
  "دراد", // دارد
  "دوش", // شود
  "دشاب", // باشد
  "دنک", // کند
  "دادرارق", // قرارداد
  "هحفص", // صفحه
  "هدام", // ماده
  "خسف", // فسخ
  "رامیب", // بیمار
  "راميب", // بیمار (Arabic yeh)
  "شیامزآ", // آزمایش
  "شرازگ", // گزارش
  "یارب", // برای
  "تكرش", // شرکت
  "تکرش", // شرکت
  "ناریا", // ایران
  "غلبم", // مبلغ
  "خیرات", // تاریخ
  "روتكاف", // فاکتور
  "روتکاف", // فاکتور
  "تخادرپ", // پرداخت
  "سناژروا", // اورژانس
  "هخسن", // نسخه
  "یرامیب", // بیماری
  "دوجوم", // موجود
]);

/**
 * Inspects extracted document text for Persian PDF BiDi corruption, Arabic presentation
 * forms, isolated glyph runs, garbled Unicode, or sparse scanned pages.
 * Never modifies the input text (strict zero-normalization policy).
 */
export function triagePersianDocument(
  rawText: string,
  format: DocumentFormat,
  options: { hasImageAttachment?: boolean } = {}
): PersianTriageReport {
  const trimmed = rawText.trim();
  const reasons: string[] = [];

  if (format === "image" || options.hasImageAttachment) {
    return {
      passed: false,
      recommendedStrategy: "vlm_markdown",
      score: 15,
      reasons: ["سند تصویری یا اسکن‌شده است و باید با Vision LLM به Markdown تبدیل شود."],
      presentationFormsRatio: 0,
      replacementCharCount: 0,
      isolatedCharRatio: 0,
      hasMarkdownTable: false,
    };
  }

  const nonEmptyLines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const looksLikeHeaderFooterOnlyScan =
    format === "pdf" &&
    nonEmptyLines.length <= 2 &&
    trimmed.length < 75 &&
    /(?:صفحه\s*[۰-۹0-9]+|\bpage\s*\d+)/i.test(trimmed);

  if ((trimmed.length < 30 || looksLikeHeaderFooterOnlyScan) && format === "pdf") {
    return {
      passed: false,
      recommendedStrategy: "vlm_markdown",
      score: 10,
      reasons: ["لایه متنی PDF خالی یا صرفاً شامل سرصفحه/پاصفحه است (احتمال اسکن تصویری)."],
      presentationFormsRatio: 0,
      replacementCharCount: 0,
      isolatedCharRatio: 0,
      hasMarkdownTable: false,
    };
  }

  const persianLetters = trimmed.match(PERSIAN_ARABIC_LETTER_RE) ?? [];
  const presentationForms = trimmed.match(PRESENTATION_FORM_RE) ?? [];
  const replacementChars = trimmed.match(REPLACEMENT_CHAR_RE) ?? [];

  const totalPersian = Math.max(persianLetters.length, 1);
  const presentationFormsRatio = presentationForms.length / totalPersian;
  const replacementCharCount = replacementChars.length;

  // Detect isolated single Persian letter sequences like "ق ر ا ر د ا د"
  const whitespaceTokens = trimmed.split(/\s+/).filter(Boolean);
  const singlePersianTokens = whitespaceTokens.filter(
    (tok) => tok.length === 1 && /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(tok)
  );
  const isolatedCharRatio =
    whitespaceTokens.length > 0
      ? singlePersianTokens.length / whitespaceTokens.length
      : 0;

  let reversedHits = 0;
  for (const tok of whitespaceTokens) {
    if (REVERSED_PERSIAN_TOKENS.has(tok)) {
      reversedHits += 1;
    }
  }

  const lines = trimmed.split(/\r?\n/);
  const hasMarkdownTable = lines.some(
    (line) => (line.match(/\|/g)?.length ?? 0) >= 2
  );
  const hasCollapsedTabularLines =
    format === "pdf" &&
    !hasMarkdownTable &&
    lines.filter((line) => /\S+\s{3,}\S+\s{3,}\S+/.test(line)).length >= 3;

  const bidiOverrideCount = (trimmed.match(BIDI_OVERRIDE_RE) ?? []).length;

  let score = 100;

  if (presentationFormsRatio >= 0.08) {
    score -= 48;
    reasons.push(
      `نسبت بالای کاراکترهای نمایشی عربی (${Math.round(presentationFormsRatio * 100)}٪) ناشی از فونت معیوب PDF.`
    );
  }
  if (replacementCharCount >= 2) {
    score -= 35;
    reasons.push(`وجود ${replacementCharCount} نویسه خراب (U+FFFD) در لایه متنی.`);
  }
  if (isolatedCharRatio >= 0.25 && whitespaceTokens.length >= 8) {
    score -= 40;
    reasons.push(
      `گسستگی حروف فارسی (${Math.round(isolatedCharRatio * 100)}٪ تک‌حرف جداافتاده) در استخراج PDF.`
    );
  }
  if (reversedHits >= 2 || (reversedHits >= 1 && presentationFormsRatio >= 0.01)) {
    score -= 42;
    reasons.push("الگوی معکوس‌شدگی ترتیب حروف فارسی (BiDi Reversal) شناسایی شد.");
  }
  if (bidiOverrideCount >= 6) {
    score -= 25;
    reasons.push("تراکم غیرعادی نویسه‌های کنترلی جهت‌دهی BiDi در متن استخراج‌شده.");
  }
  if (hasCollapsedTabularLines) {
    score -= 22;
    reasons.push("ساختار جدولی غیرساخت‌یافته در PDF شناسایی شد؛ تبدیل جدولی با VLM توصیه می‌شود.");
  }

  score = Math.max(0, Math.min(100, score));
  const passed = score >= 65;

  let recommendedStrategy: PersianTriageReport["recommendedStrategy"] = "text_layer";
  if (!passed) {
    recommendedStrategy = "vlm_markdown";
  } else if (format === "docx" || format === "xlsx" || format === "pptx") {
    recommendedStrategy = "docx_native";
  }

  return {
    passed,
    recommendedStrategy,
    score,
    reasons,
    presentationFormsRatio: Number(presentationFormsRatio.toFixed(3)),
    replacementCharCount,
    isolatedCharRatio: Number(isolatedCharRatio.toFixed(3)),
    hasMarkdownTable,
  };
}

export interface PageTriageItem {
  pageNumber: number;
  report: PersianTriageReport;
  needsVlm: boolean;
}

export interface DocumentPagesTriageResult {
  pages: PageTriageItem[];
  cleanPageNumbers: number[];
  vlmPageNumbers: number[];
  overallReport: PersianTriageReport;
}

/**
 * Evaluates a PDF page-by-page so clean digital pages stay on fast lossless text extraction
 * while only scanned, image-heavy, or BiDi-corrupted pages route to Vision LLM.
 */
export function triagePersianPages(
  pages: Array<{ pageNumber: number; text: string }>
): DocumentPagesTriageResult {
  if (pages.length === 0) {
    const empty = triagePersianDocument("", "pdf");
    return {
      pages: [],
      cleanPageNumbers: [],
      vlmPageNumbers: [],
      overallReport: empty,
    };
  }

  const items: PageTriageItem[] = pages.map((page) => {
    const report = triagePersianDocument(page.text, "pdf");
    return {
      pageNumber: page.pageNumber,
      report,
      needsVlm: !report.passed,
    };
  });

  const cleanPageNumbers = items.filter((p) => !p.needsVlm).map((p) => p.pageNumber);
  const vlmPageNumbers = items.filter((p) => p.needsVlm).map((p) => p.pageNumber);
  const avgScore = Math.round(
    items.reduce((acc, p) => acc + p.report.score, 0) / items.length
  );
  const maxPresRatio = Math.max(...items.map((p) => p.report.presentationFormsRatio));
  const totalReplacements = items.reduce(
    (acc, p) => acc + p.report.replacementCharCount,
    0
  );
  const maxIsolated = Math.max(...items.map((p) => p.report.isolatedCharRatio));
  const anyTable = items.some((p) => p.report.hasMarkdownTable);

  const reasons: string[] = [];
  if (vlmPageNumbers.length > 0) {
    reasons.push(
      `${vlmPageNumbers.length} صفحه از ${items.length} صفحه (صفحات ${vlmPageNumbers.slice(0, 8).join("، ")}) نیازمند پردازش تصویری VLM تشخیص داده شد.`
    );
  }
  const uniquePageReasons = Array.from(
    new Set(items.flatMap((p) => p.report.reasons))
  ).slice(0, 4);
  reasons.push(...uniquePageReasons);

  return {
    pages: items,
    cleanPageNumbers,
    vlmPageNumbers,
    overallReport: {
      passed: vlmPageNumbers.length === 0,
      recommendedStrategy: vlmPageNumbers.length > 0 ? "vlm_markdown" : "text_layer",
      score: avgScore,
      reasons,
      presentationFormsRatio: Number(maxPresRatio.toFixed(3)),
      replacementCharCount: totalReplacements,
      isolatedCharRatio: Number(maxIsolated.toFixed(3)),
      hasMarkdownTable: anyTable,
    },
  };
}

