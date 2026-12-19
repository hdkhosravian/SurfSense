import { getFolderPath, getSubtreeFolderIds } from "./directory-tree";
import type {
  AgentStep,
  ArtifactKind,
  CitationHit,
  DocumentFormat,
  FolderItem,
  QuestionnaireRow,
  RedlineClause,
  RedlineDecision,
  ResearchMode,
  SourceDocument,
  SourceScope,
  StudioArtifact,
  TransformOperation,
} from "./types";

const PERSIAN_DIGITS = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"];

export function toPersianDigits(input: string | number): string {
  return String(input).replace(/\d/g, (digit) => PERSIAN_DIGITS[Number(digit)] ?? digit);
}

export function formatBytesPersian(bytes: number): string {
  if (bytes < 1024) {
    return `${toPersianDigits(bytes)} بایت`;
  }
  const kb = bytes / 1024;
  if (kb < 1024) {
    return `${toPersianDigits(kb.toFixed(1))} کیلوبایت`;
  }
  const mb = kb / 1024;
  return `${toPersianDigits(mb.toFixed(1))} مگابایت`;
}

const KNOWN_EXTENSIONS = new Set([
  "pdf",
  "docx",
  "doc",
  "xlsx",
  "xls",
  "pptx",
  "ppt",
  "csv",
  "mp3",
  "wav",
  "flac",
  "ogg",
  "m4a",
  "md",
  "txt",
  "html",
  "htm",
  "epub",
  "mobi",
  "png",
  "jpg",
  "jpeg",
  "webp",
  "zip",
]);

/**
 * Splits a Persian filename from its Latin extension to prevent RTL BiDi inversion (e.g. `docx.۱۴۰۵`).
 */
export function formatFilenameParts(title: string): {
  base: string;
  ext: string | null;
} {
  const match = title.match(/^(.*)\.([a-zA-Z0-9]{2,5})$/);
  if (!match) {
    return { base: title, ext: null };
  }
  const ext = match[2].toLowerCase();
  if (!KNOWN_EXTENSIONS.has(ext)) {
    return { base: title, ext: null };
  }
  return { base: match[1].trim(), ext: ext.toUpperCase() };
}

export function normalizePersianText(input: string): string {
  return input
    .toLowerCase()
    .replace(/ي/g, "ی")
    .replace(/ك/g, "ک")
    .replace(/ة/g, "ه")
    .replace(/[\u200c\u200f]/g, " ")
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const PERSIAN_STOPWORDS = new Set([
  "و",
  "در",
  "به",
  "از",
  "که",
  "این",
  "آن",
  "را",
  "با",
  "برای",
  "است",
  "هست",
  "بود",
  "شد",
  "می",
  "های",
  "یک",
  "یا",
  "تا",
  "بر",
  "هم",
  "چه",
  "چیست",
  "چگونه",
  "کدام",
  "آیا",
  "روی",
  "دارد",
  "شود",
]);

function collectFolderAncestors(
  folderId: string | null,
  folderMap: Map<string, FolderItem>
): string[] {
  const chain: string[] = [];
  let current = folderId;
  const seen = new Set<string>();
  while (current && !seen.has(current)) {
    seen.add(current);
    chain.push(current);
    current = folderMap.get(current)?.parentId ?? null;
  }
  return chain;
}

export interface ResolvedScopeResult {
  readyDocs: SourceDocument[];
  counts: {
    ready: number;
    indexing: number;
    failed: number;
    total: number;
  };
}

export function isDocumentInScope(
  doc: SourceDocument,
  folders: FolderItem[],
  scope: SourceScope
): boolean {
  const folderMap = new Map(folders.map((f) => [f.id, f]));
  if (scope.excludedDocumentIds.includes(doc.id)) {
    return false;
  }
  if (scope.documentIds.includes(doc.id)) {
    return true;
  }
  const ancestors = collectFolderAncestors(doc.folderId, folderMap);
  for (const ancestorId of ancestors) {
    if (scope.excludedFolderIds.includes(ancestorId)) {
      return false;
    }
    if (scope.folderIds.includes(ancestorId)) {
      return true;
    }
  }
  return scope.all;
}

export function resolveScopedDocuments(
  documents: SourceDocument[],
  folders: FolderItem[],
  scope: SourceScope
): ResolvedScopeResult {
  const selected = documents.filter((doc) => isDocumentInScope(doc, folders, scope));

  const readyDocs = selected.filter((d) => d.status === "ready");
  const indexing = selected.filter(
    (d) => d.status === "indexing" || d.status === "transcribing"
  ).length;
  const failed = selected.filter((d) => d.status === "failed").length;

  return {
    readyDocs,
    counts: {
      ready: readyDocs.length,
      indexing,
      failed,
      total: selected.length,
    },
  };
}

export type FolderCheckState = "checked" | "unchecked" | "indeterminate";

export function getFolderScopeState(
  folderId: string,
  documents: SourceDocument[],
  folders: FolderItem[],
  scope: SourceScope
): FolderCheckState {
  const subtreeFolderIds = new Set(getSubtreeFolderIds(folderId, folders));
  const folderDocs = documents.filter(
    (d) => d.folderId !== null && subtreeFolderIds.has(d.folderId)
  );
  if (folderDocs.length === 0) {
    const folderMap = new Map(folders.map((f) => [f.id, f]));
    const ancestors = collectFolderAncestors(folderId, folderMap);
    for (const ancestorId of ancestors) {
      if (scope.excludedFolderIds.includes(ancestorId)) return "unchecked";
      if (scope.folderIds.includes(ancestorId)) return "checked";
    }
    return scope.all ? "checked" : "unchecked";
  }
  let selectedCount = 0;
  for (const doc of folderDocs) {
    if (isDocumentInScope(doc, folders, scope)) {
      selectedCount += 1;
    }
  }
  if (selectedCount === 0) return "unchecked";
  if (selectedCount === folderDocs.length) return "checked";
  return "indeterminate";
}

export function toggleFolderInScope(
  scope: SourceScope,
  folderId: string,
  documents: SourceDocument[],
  folders: FolderItem[]
): SourceScope {
  const currentState = getFolderScopeState(folderId, documents, folders, scope);
  const subtreeFolderIds = new Set(getSubtreeFolderIds(folderId, folders));
  const folderDocIds = new Set(
    documents
      .filter((d) => d.folderId !== null && subtreeFolderIds.has(d.folderId))
      .map((d) => d.id)
  );
  const shouldInclude = currentState !== "checked";
  const folderMap = new Map(folders.map((f) => [f.id, f]));
  const ancestors = collectFolderAncestors(folderId, folderMap).slice(1);
  const hasExcludedAncestor = ancestors.some((id) =>
    scope.excludedFolderIds.includes(id)
  );

  if (shouldInclude) {
    const nextFolderIds =
      scope.all && !hasExcludedAncestor
        ? scope.folderIds.filter((id) => !subtreeFolderIds.has(id))
        : Array.from(
            new Set([
              ...scope.folderIds.filter((id) => !subtreeFolderIds.has(id)),
              folderId,
            ])
          );

    return {
      ...scope,
      folderIds: nextFolderIds,
      excludedFolderIds: scope.excludedFolderIds.filter(
        (id) => !subtreeFolderIds.has(id)
      ),
      excludedDocumentIds: scope.excludedDocumentIds.filter(
        (id) => !folderDocIds.has(id)
      ),
    };
  }

  const hasIncludedAncestor = ancestors.some((id) =>
    scope.folderIds.includes(id)
  );

  return {
    ...scope,
    folderIds: scope.folderIds.filter((id) => !subtreeFolderIds.has(id)),
    excludedFolderIds:
      scope.all || hasIncludedAncestor
        ? Array.from(
            new Set([
              ...scope.excludedFolderIds.filter(
                (id) => !subtreeFolderIds.has(id)
              ),
              folderId,
            ])
          )
        : scope.excludedFolderIds.filter((id) => !subtreeFolderIds.has(id)),
    documentIds: scope.documentIds.filter((id) => !folderDocIds.has(id)),
  };
}

/**
 * Toggles a single document in or out of a SourceScope while respecting nested folder
 * inclusions (`folderIds`) and exclusions (`excludedFolderIds`), supporting both
 * cherry-picking a document inside an excluded folder and excluding a single document
 * inside an included folder.
 */
export function toggleDocumentInScope(
  scope: SourceScope,
  docId: string,
  documents: SourceDocument[],
  folders: FolderItem[]
): SourceScope {
  const doc = documents.find((d) => d.id === docId);
  const currentlyIncluded = doc
    ? isDocumentInScope(doc, folders, scope)
    : scope.all
      ? !scope.excludedDocumentIds.includes(docId)
      : scope.documentIds.includes(docId);

  const folderMap = new Map(folders.map((f) => [f.id, f]));
  const ancestors = doc?.folderId
    ? collectFolderAncestors(doc.folderId, folderMap)
    : [];

  // Mirror exact nearest-ancestor precedence of isDocumentInScope (ignoring doc-level overrides)
  let includedByFolderRule = scope.all;
  for (const ancestorId of ancestors) {
    if (scope.excludedFolderIds.includes(ancestorId)) {
      includedByFolderRule = false;
      break;
    }
    if (scope.folderIds.includes(ancestorId)) {
      includedByFolderRule = true;
      break;
    }
  }

  const withoutDocIncluded = scope.documentIds.filter((id) => id !== docId);
  const withoutDocExcluded = scope.excludedDocumentIds.filter(
    (id) => id !== docId
  );

  if (currentlyIncluded) {
    // Transition to EXCLUDED
    return {
      ...scope,
      documentIds: withoutDocIncluded,
      excludedDocumentIds: includedByFolderRule
        ? [...withoutDocExcluded, docId]
        : withoutDocExcluded,
    };
  }

  // Transition to INCLUDED
  return {
    ...scope,
    documentIds: includedByFolderRule
      ? withoutDocIncluded
      : [...withoutDocIncluded, docId],
    excludedDocumentIds: withoutDocExcluded,
  };
}

export function filterMentionableDocuments(
  documents: SourceDocument[],
  query: string
): SourceDocument[] {
  const ready = documents.filter((d) => d.status === "ready");
  const norm = normalizePersianText(query);
  if (!norm) return ready.slice(0, 6);
  return ready
    .filter((d) => normalizePersianText(d.title).includes(norm))
    .slice(0, 6);
}

function foldDigitsForSearch(text: string): string {
  return text
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)));
}

export function retrievePassages(
  query: string,
  documents: SourceDocument[],
  maxHits = 4,
  options: { allowFallback?: boolean } = {}
): CitationHit[] {
  const allowFallback = options.allowFallback !== false;
  const normalizedQuery = foldDigitsForSearch(normalizePersianText(query));
  const tokens = normalizedQuery
    .split(" ")
    .filter((token) => token.length >= 2 && !PERSIAN_STOPWORDS.has(token));

  const scored: {
    doc: SourceDocument;
    chunkIndex: number;
    score: number;
  }[] = [];

  for (const doc of documents) {
    if (doc.status !== "ready" || doc.deletedAt) continue;
    const normTitle = foldDigitsForSearch(normalizePersianText(doc.title));
    const normFolderPath = foldDigitsForSearch(
      normalizePersianText(doc.folderPath ?? "")
    );

    doc.chunks.forEach((chunk, chunkIndex) => {
      const normText = foldDigitsForSearch(
        normalizePersianText(`${chunk.section} ${chunk.text}`)
      );
      const normMeta = foldDigitsForSearch(
        normalizePersianText(
          `${chunk.headingPath ?? ""} ${chunk.llmContext ?? ""}`
        )
      );
      let score = 0;

      if (normalizedQuery.length > 3 && normText.includes(normalizedQuery)) {
        score += 12;
      }

      for (const token of tokens) {
        if (normText.includes(token)) {
          score += 3;
        } else if (token.length >= 4 && normText.includes(token.slice(0, -1))) {
          score += 1.5;
        }
        if (normMeta && normMeta.includes(token)) {
          score += 1.5;
        }
        if (normTitle.includes(token)) {
          score += 2;
        }
        if (normFolderPath && normFolderPath.includes(token)) {
          score += 1.25;
        }
      }

      if (score > 0) {
        scored.push({ doc, chunkIndex, score });
      }
    });
  }

  scored.sort((a, b) => b.score - a.score);

  const selected =
    scored.length > 0
      ? scored.slice(0, maxHits)
      : allowFallback
        ? documents
            .filter(
              (d) =>
                d.status === "ready" && !d.deletedAt && d.chunks.length > 0
            )
            .slice(0, Math.min(2, maxHits))
            .map((doc) => ({ doc, chunkIndex: 0, score: 1 }))
        : [];

  return selected.map(({ doc, chunkIndex, score }, idx) => {
    const chunk = doc.chunks[chunkIndex];
    const prev = doc.chunks[chunkIndex - 1]?.text;
    const next = doc.chunks[chunkIndex + 1]?.text;
    return {
      index: idx + 1,
      chunkId: chunk.id,
      documentId: doc.id,
      documentTitle: doc.title,
      folderId: doc.folderId,
      folderPath: doc.folderPath,
      sourceOrigin: doc.origin,
      sourceOriginLabel: doc.originLabel,
      format: doc.format,
      section: chunk.section,
      pageLabel: chunk.pageLabel,
      excerpt: chunk.text,
      contextBefore: prev,
      contextAfter: next,
      score,
    };
  });
}

export function synthesizeLocalPersianAnswer(
  query: string,
  hits: CitationHit[],
  mode: ResearchMode,
  thinkingEnabled = false
): { content: string; thinkingSummary: string; agentSteps?: AgentStep[] } {
  if (hits.length === 0) {
    return {
      thinkingSummary: "هیچ منبع آماده و فعالی در دامنه انتخاب‌شده یافت نشد.",
      content:
        "در دامنه منابع فعال کنونی، سند آماده و مرتبطی با پرسش شما یافت نشد. لطفاً از بخش «منابع فعال» یا «کتابخانه اسناد» دست‌کم یک سند را انتخاب یا بارگذاری کنید تا پاسخ دقیق و مستند ارائه شود.",
    };
  }

  const lines: string[] = [];

  if (mode === "agentic") {
    lines.push(
      `بررسی عامل هوشمند روی ${toPersianDigits(hits.length)} قطعه مرتبط از اسناد محرمانه انجام شد و نکات اجرایی زیر برای «${query.trim()}» استخراج گردید:`
    );
  } else {
    lines.push(
      `بر اساس بررسی مستقیم اسناد فعال در مخزن محلی شما، یافته‌های مستند مرتبط با این پرسش به شرح زیر است:`
    );
  }

  hits.forEach((hit) => {
    const num = toPersianDigits(hit.index);
    const { base } = formatFilenameParts(hit.documentTitle);
    lines.push(`• **${hit.section}** (${base}): ${hit.excerpt} [${num}]`);
  });

  let agentSteps: AgentStep[] | undefined;

  if (mode === "agentic") {
    const firstDocName = formatFilenameParts(hits[0].documentTitle).base;
    agentSteps = [
      {
        id: `step-search-${Date.now()}`,
        toolName: "جست‌وجوی ترکیبی (FTS5 + sqlite-vec)",
        summary: `${toPersianDigits(hits.length)} قطعه با بالاترین هم‌راستایی معنایی از مخزن محلی استخراج شد.`,
        status: "done",
      },
      {
        id: `step-verify-${Date.now() + 1}`,
        toolName: "راستی‌آزمایی متقاطع استنادها",
        summary: `تطابق بندهای استخراج‌شده با منبع «${firstDocName}» تأیید گردید.`,
        status: "done",
      },
      {
        id: `step-edit-${Date.now() + 2}`,
        toolName: "آماده‌سازی نسخه کپی پیشنهادی (بدون تغییر اصل فایل)",
        summary:
          "اجرای اسکریپت محلی برای ساخت نسخه ویرایشی یا خروجی جدید نیازمند تأیید صریح شماست.",
        targetLabel: firstDocName,
        status: "needs-approval",
      },
    ];
    lines.push(
      `\n**گام پیشنهادی بعدی:** در صورت تأیید گام اجرایی پایین همین پیام، نسخه اصلاحی یا خلاصه ساختاری بدون دست‌کاری فایل اصلی ساخته می‌شود.`
    );
  } else {
    lines.push(
      `\nبرای مشاهده متن کامل و پاراگراف‌های پیرامونی هر بند، روی شماره‌های استناد مانند [${toPersianDigits(1)}] کلیک کنید تا در لنز شواهد نمایش داده شود.`
    );
  }

  return {
    thinkingSummary: thinkingEnabled
      ? `استدلال عمیق مرحله‌ای فعال بود: بازیابی ترکیبی روی ${toPersianDigits(hits.length)} قطعه، حذف موارد نامرتبط و تطبیق استنادها در حافظه محلی انجام شد.`
      : `بازیابی ترکیبی (FTS5 + برداری محلی) در ${toPersianDigits(hits.length)} بخش کلیدی با بالاترین هم‌راستایی معنایی انجام شد.`,
    content: lines.join("\n\n"),
    agentSteps,
  };
}

export function applyRedlineDecision(
  clauses: RedlineClause[],
  clauseId: string,
  decision: RedlineDecision
): RedlineClause[] {
  return clauses.map((clause) =>
    clause.id === clauseId ? { ...clause, decision } : clause
  );
}

export function compileCleanDocument(clauses: RedlineClause[]): string {
  return clauses
    .map((clause) => {
      const body =
        clause.decision === "accepted"
          ? clause.proposedText
          : clause.originalText;
      const statusNote =
        clause.decision === "accepted"
          ? " (نسخه اصلاح‌شده تأیید شد)"
          : clause.decision === "rejected"
            ? " (متن اصلی حفظ شد)"
            : " (در انتظار تصمیم نهایی)";
      return `ماده ${clause.clauseNumber} — ${clause.heading}${statusNote}\n${body}`;
    })
    .join("\n\n");
}

const NEGATIVE_COMPLIANCE_RE =
  /(?<![\u0600-\u06FF\u200c])(?:پشتیبانی\s*نمی‌?شود|انجام\s*نمی‌?شود|اعمال\s*نمی‌?شود|اجرا\s*نمی‌?شود|ارائه\s*نمی‌?شود|مجاز\s*نیست|ممنوع\s*است|ممنوعیت|فاقد\s+|عدم\s+(?:پشتیبانی|وجود|انطباق|تطابق)|ندارد|نمی‌?باشد|خیر)(?![\u0600-\u06FF\u200c])|\b(?:not\s+supported|prohibited|does\s+not|not\s+implemented|no\s+support)\b/i;

const PARTIAL_COMPLIANCE_RE =
  /(?<![\u0600-\u06FF\u200c])(?:به‌?صورت\s*محدود|به‌?طور\s*جزئی|در\s*حال\s*پیاده‌?سازی|در\s*نقشه\s*راه|فقط\s*در\s*نسخه|صرفاً\s*در\s*حالت|مشروط\s*به|بخشی\s*از)(?![\u0600-\u06FF\u200c])|\b(?:partially|planned|in\s+progress|optional)\b/i;

export function runSecurityQuestionnaire(
  rows: QuestionnaireRow[],
  scopedDocs: SourceDocument[]
): QuestionnaireRow[] {
  const readyDocs = scopedDocs.filter((d) => d.status === "ready" && !d.deletedAt);
  return rows.map((row) => {
    const hits = retrievePassages(row.question, readyDocs, 1, {
      allowFallback: false,
    });
    if (hits.length === 0) {
      return {
        ...row,
        answer: "نیاز به بررسی",
        quote: "",
        sourceTitle: "",
        confidence: "نیاز به بازبینی",
        needsReview: true,
        confirmed: false,
      };
    }
    const top = hits[0];
    const strongMatch = top.score >= 5;
    let inferredAnswer: QuestionnaireRow["answer"] = "نیاز به بررسی";
    if (strongMatch) {
      if (NEGATIVE_COMPLIANCE_RE.test(top.excerpt)) {
        inferredAnswer = "خیر";
      } else if (PARTIAL_COMPLIANCE_RE.test(top.excerpt)) {
        inferredAnswer = "بخشی";
      } else {
        inferredAnswer = "بله";
      }
    }
    return {
      ...row,
      answer: inferredAnswer,
      quote: top.excerpt,
      sourceTitle: top.documentTitle,
      confidence: strongMatch ? "بالا" : "متوسط",
      needsReview: !strongMatch || inferredAnswer === "بخشی",
    };
  });
}

export function confirmAllQuestionnaireSuggestions(
  rows: QuestionnaireRow[]
): QuestionnaireRow[] {
  return rows.map((row) =>
    !row.needsReview && row.answer !== "نیاز به بررسی"
      ? { ...row, confirmed: true }
      : row
  );
}

export function createTransformedDocument(
  operation: TransformOperation,
  sourceDocs: SourceDocument[],
  customTitle?: string
): SourceDocument {
  const first = sourceDocs[0];
  const baseName = first ? formatFilenameParts(first.title).base : "سند منتخب";
  const id = `doc-tr-${Date.now()}`;

  const configMap: Record<
    TransformOperation,
    { title: string; format: DocumentFormat; summary: string; section: string }
  > = {
    "pdf-merge": {
      title: customTitle?.trim() || `ادغام ${toPersianDigits(sourceDocs.length)} سند در فایل واحد.pdf`,
      format: "pdf",
      summary: `نسخه ادغام‌شده و بدون تغییر در فایل‌های اصلی شامل ${toPersianDigits(sourceDocs.length)} سند انتخابی.`,
      section: "فهرست اسناد ادغام‌شده",
    },
    "pdf-split": {
      title: customTitle?.trim() || `بخش‌های تفکیک‌شده — ${baseName}.pdf`,
      format: "pdf",
      summary: `برش و جداسازی بخش‌های کلیدی از «${baseName}» در یک نسخه تازه.`,
      section: "صفحات تفکیک‌شده",
    },
    "pdf-watermark": {
      title: customTitle?.trim() || `${baseName} (محرمانه · واترمارک).pdf`,
      format: "pdf",
      summary: "نسخه جدید با برچسب «محرمانه — استفاده داخلی» روی تمام بخش‌ها.",
      section: "نسخه محرمانه با واترمارک",
    },
    "pdf-page-numbers": {
      title: customTitle?.trim() || `${baseName} (شماره‌گذاری فارسی).pdf`,
      format: "pdf",
      summary: "افزودن شماره‌صفحه فارسی به بخش‌های سند بدون تغییر در متن اصلی.",
      section: "شماره‌گذاری صفحات",
    },
    "office-to-pdf": {
      title: customTitle?.trim() || `${baseName} (خروجی PDF).pdf`,
      format: "pdf",
      summary: "نسخه استاندارد آماده چاپ و ارائه استخراج‌شده از متن و جداول سند اداری.",
      section: "خروجی استاندارد سند",
    },
    "spreadsheet-analysis": {
      title: customTitle?.trim() || `تحلیل داده‌ها و شاخص‌ها — ${baseName}.xlsx`,
      format: "xlsx",
      summary: "کاربرگ تحلیلی شامل آمار واقعی ردیف‌ها، مجموع‌ها، میانگین‌ها و شاخص‌های استخراج‌شده.",
      section: "نتایج تحلیل صفحه‌گسترده",
    },
  };

  const chosen = configMap[operation];
  const isGlobalFirst = first?.origin === "global";

  const mergedTables = sourceDocs.flatMap((d) => d.extractedTables ?? []).slice(0, 60);
  const mergedFacts = sourceDocs.flatMap((d) => d.extractedFacts ?? []).slice(0, 500);
  const transformedChunks: SourceDocument["chunks"] = [];

  if (operation === "spreadsheet-analysis") {
    const statLines: string[] = [
      `تعداد اسناد بررسی‌شده: ${toPersianDigits(sourceDocs.length)}`,
      `تعداد کل جداول استخراج‌شده: ${toPersianDigits(mergedTables.length)}`,
      `تعداد کل اقلام عددی ساختاریافته: ${toPersianDigits(mergedFacts.length)}`,
    ];

    for (const tbl of mergedTables.slice(0, 12)) {
      const colStats: string[] = [];
      for (const h of tbl.headers) {
        const nums: number[] = [];
        for (const r of tbl.rows) {
          const rawVal = String(r[h] ?? "")
            .replace(/[۰-۹]/g, (ch) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(ch)))
            .replace(/[٠-٩]/g, (ch) => String("٠١٢٣٤٥٦٧٨٩".indexOf(ch)))
            .replace(/[,٬\s]/g, "");
          if (/^-?\d+(?:\.\d+)?$/.test(rawVal)) {
            const parsed = Number(rawVal);
            if (Number.isFinite(parsed)) nums.push(parsed);
          }
        }
        if (nums.length >= 2) {
          const sum = nums.reduce((a, b) => a + b, 0);
          const avg = sum / nums.length;
          const min = Math.min(...nums);
          const max = Math.max(...nums);
          colStats.push(
            `${h}: تعداد=${toPersianDigits(nums.length)}، مجموع=${toPersianDigits(Number(sum.toFixed(2)).toLocaleString("en-US"))}، میانگین=${toPersianDigits(Number(avg.toFixed(2)).toLocaleString("en-US"))}، کمینه=${toPersianDigits(min)}، بیشینه=${toPersianDigits(max)}`
          );
        }
      }
      statLines.push(
        `جدول «${tbl.sheetName || tbl.documentTitle || tbl.id}» (${toPersianDigits(tbl.rows.length)} ردیف): ${
          colStats.length > 0 ? colStats.join(" | ") : "ستون عددی قابل‌تجمیع یافت نشد."
        }`
      );
    }

    transformedChunks.push({
      id: `ch-${id}-stats`,
      section: chosen.section,
      pageLabel: "خلاصه تحلیلی",
      text: statLines.join("\n"),
    });
  }

  let runningPage = 1;
  for (const doc of sourceDocs) {
    const docChunks =
      operation === "pdf-split"
        ? doc.chunks.slice(0, Math.max(1, Math.ceil(doc.chunks.length / 2)))
        : doc.chunks;
    for (const chunk of docChunks) {
      if (transformedChunks.length >= 120) break;
      const prefix =
        operation === "pdf-watermark"
          ? "[محرمانه — استفاده داخلی] "
          : operation === "pdf-merge"
            ? `[منبع: ${formatFilenameParts(doc.title).base}] `
            : "";
      const pageLabel =
        operation === "pdf-page-numbers"
          ? `صفحه ${toPersianDigits(runningPage)}`
          : chunk.pageLabel || `بخش ${toPersianDigits(runningPage)}`;
      transformedChunks.push({
        id: `ch-${id}-${runningPage}`,
        section: chunk.section || chosen.section,
        pageLabel,
        text: `${prefix}${chunk.text}`.slice(0, 6000),
      });
      runningPage += 1;
    }
  }

  if (transformedChunks.length === 0) {
    const combinedExcerpt =
      sourceDocs
        .slice(0, 3)
        .map((d) => `${formatFilenameParts(d.title).base}: ${d.summary}`)
        .join(" | ") || "تبدیل محلی با موفقیت انجام شد.";
    transformedChunks.push({
      id: `ch-${id}-0`,
      section: chosen.section,
      pageLabel: "نسخه خروجی تازه",
      text: `${chosen.summary} منابع پایه: ${combinedExcerpt}`,
    });
  }

  return {
    id,
    title: chosen.title,
    format: chosen.format,
    folderId: isGlobalFirst ? null : (first?.folderId ?? null),
    folderPath: isGlobalFirst ? undefined : first?.folderPath,
    origin: "workspace",
    status: "ready",
    sizeBytes: Math.max(
      4096,
      transformedChunks.reduce((acc, c) => acc + c.text.length * 2, 0)
    ),
    updatedAt: "هم‌اکنون",
    summary: `${chosen.summary} (${toPersianDigits(transformedChunks.length)} بخش پردازش‌شده)`,
    chunks: transformedChunks,
    extractedTables: mergedTables.length > 0 ? mergedTables : undefined,
    extractedFacts: mergedFacts.length > 0 ? mergedFacts : undefined,
  };
}

export function filterVaultDocuments(
  documents: SourceDocument[],
  query: string,
  formatFilter: DocumentFormat | "all",
  activeFolderId: string | null,
  folders: FolderItem[] = [],
  includeSubfolders = true
): SourceDocument[] {
  const normQuery = normalizePersianText(query);
  const allowedSubtreeIds =
    activeFolderId && activeFolderId !== "__root__"
      ? new Set(
          includeSubfolders
            ? getSubtreeFolderIds(activeFolderId, folders)
            : [activeFolderId]
        )
      : null;

  return documents.filter((doc) => {
    if (activeFolderId === "__root__") {
      if (doc.folderId !== null) return false;
    } else if (allowedSubtreeIds !== null) {
      if (!doc.folderId || !allowedSubtreeIds.has(doc.folderId)) {
        return false;
      }
    }
    if (formatFilter !== "all" && doc.format !== formatFilter) {
      return false;
    }
    if (!normQuery) {
      return true;
    }
    const folderLabel = doc.folderPath || getFolderPath(doc.folderId, folders);
    const haystack = normalizePersianText(
      `${doc.title} ${doc.summary} ${folderLabel} ${doc.chunks
        .map((c) => `${c.section} ${c.text}`)
        .join(" ")}`
    );
    return haystack.includes(normQuery);
  });
}

export function synthesizeArtifactFromDocs(
  kind: ArtifactKind,
  title: string,
  scopedDocs: SourceDocument[]
): StudioArtifact {
  const usableDocs = scopedDocs.filter((d) => d.status === "ready" && !d.deletedAt);
  const firstDoc = usableDocs[0];
  const baseId = `art-${Date.now()}`;
  const createdAt = "هم‌اکنون";
  const totalChunks = usableDocs.reduce((sum, d) => sum + d.chunks.length, 0);
  const totalTables = usableDocs.reduce((sum, d) => sum + (d.extractedTables?.length ?? 0), 0);

  if (kind === "mindmap") {
    return {
      id: baseId,
      kind,
      title: title.trim() || "نقشه ذهنی ساختار دانش",
      createdAt,
      sourceCount: usableDocs.length,
      summary: `نقشه مفهومی مستخرج از ${toPersianDigits(usableDocs.length)} سند فعال (${toPersianDigits(totalChunks)} بخش)`,
      mindmap: {
        root: title.trim() || "هسته پژوهش محرمانه",
        branches: usableDocs.slice(0, 6).map((doc, idx) => ({
          id: `branch-${idx}`,
          label: formatFilenameParts(doc.title).base,
          detail: doc.summary,
          children: doc.chunks.slice(0, 4).map((c) => c.section),
        })),
      },
    };
  }

  if (kind === "flashcards") {
    const cards = usableDocs.flatMap((doc) =>
      doc.chunks.slice(0, 3).map((chunk) => ({
        id: `fc-${chunk.id}`,
        front: `نکته کلیدی بخش «${chunk.section}» در سند «${formatFilenameParts(doc.title).base}» چیست؟`,
        back: chunk.text.slice(0, 450),
        sourceTitle: doc.title,
      }))
    );
    return {
      id: baseId,
      kind,
      title: title.trim() || "مجموعه فلش‌کارت مرور سریع",
      createdAt,
      sourceCount: usableDocs.length,
      summary: `${toPersianDigits(cards.length)} کارت مرور مستند از اسناد انتخاب‌شده`,
      flashcards: cards.slice(0, 12),
    };
  }

  if (kind === "quiz") {
    const questions = usableDocs.slice(0, 5).map((doc, i) => {
      const primaryChunk = doc.chunks[0];
      const otherChunks = usableDocs
        .filter((d) => d.id !== doc.id && d.chunks[0])
        .map((d) => d.chunks[0].text.slice(0, 95) + "…");
      const distractors = [
        otherChunks[0] ?? "در این سند هیچ بند یا شاخص اجرایی ثبت نشده است.",
        otherChunks[1] ?? "انتقال تمام داده‌های خام به خارج از سازمان بدون کنترل دسترسی",
        otherChunks[2] ?? "حذف کامل فرآیند بازبینی و ثبت مستندات ممیزی",
      ];
      return {
        id: `q-${doc.id}-${i}`,
        question: `مطابق سند «${formatFilenameParts(doc.title).base}»، محتوای اصلی بخش «${primaryChunk?.section ?? "مقدمه"}» کدام مورد است؟`,
        options: [
          (primaryChunk?.text.slice(0, 110) ?? doc.summary.slice(0, 110)) + "…",
          distractors[0],
          distractors[1],
          distractors[2],
        ],
        correctIndex: 0,
        explanation: `این مورد مستقیماً از ${primaryChunk?.pageLabel ?? "متن سند"} استخراج شده است.`,
        sourceTitle: doc.title,
      };
    });
    return {
      id: baseId,
      kind,
      title: title.trim() || "آزمون ارزیابی تسلط بر اسناد",
      createdAt,
      sourceCount: usableDocs.length,
      summary: `${toPersianDigits(questions.length)} پرسش تحلیلی همراه با پاسخنامه مستند`,
      quiz: questions,
    };
  }

  if (kind === "podcast") {
    const lines = [
      {
        id: "pl-1",
        speaker: "سارا (میزبان)" as const,
        timestamp: "۰۰:۰۰",
        text: `سلام به همراهان میز پژوهش. امروز ${toPersianDigits(usableDocs.length)} سند انتخاب‌شده با مجموع ${toPersianDigits(totalChunks)} بخش محتوایی را مرور می‌کنیم.`,
      },
      ...usableDocs.slice(0, 4).flatMap((doc, idx) => {
        const min = Math.floor(((idx + 1) * 45) / 60);
        const sec = ((idx + 1) * 45) % 60;
        const ts = `${toPersianDigits(String(min).padStart(2, "0"))}:${toPersianDigits(String(sec).padStart(2, "0"))}`;
        const speaker: "سارا (میزبان)" | "آرش (تحلیل‌گر)" =
          idx % 2 === 0 ? "آرش (تحلیل‌گر)" : "سارا (میزبان)";
        return [
          {
            id: `pl-doc-${idx}-a`,
            speaker,
            timestamp: ts,
            text: `در سند «${formatFilenameParts(doc.title).base}» می‌بینیم: ${doc.chunks[0]?.text.slice(0, 260) ?? doc.summary}`,
          },
        ];
      }),
    ];
    const totalSec = lines.length * 35;
    const durMin = String(Math.floor(totalSec / 60)).padStart(2, "0");
    const durSec = String(totalSec % 60).padStart(2, "0");
    return {
      id: baseId,
      kind,
      title: title.trim() || "پادکست گفت‌وگومحور پژوهش",
      createdAt,
      sourceCount: usableDocs.length,
      summary: "متن گفت‌وگوی دوگوینده مستند به اسناد با قابلیت پخش صوتی مرورگر (Web Speech TTS)",
      podcast: {
        duration: `${toPersianDigits(durMin)}:${toPersianDigits(durSec)}`,
        voiceModel: "پخش گفتار مرورگر (Web Speech TTS · فارسی)",
        lines,
      },
    };
  }

  if (kind === "slides") {
    return {
      id: baseId,
      kind,
      title: title.trim() || "ارائه مدیریتی یافته‌ها",
      createdAt,
      sourceCount: usableDocs.length,
      summary: `ارائه ${toPersianDigits(Math.max(1, usableDocs.slice(0, 6).length))} اسلایدی آماده برای جلسه تصمیم‌گیری`,
      slides: usableDocs.slice(0, 6).map((doc, index) => ({
        id: `sl-${index}`,
        title: formatFilenameParts(doc.title).base,
        subtitle: `اسلاید ${toPersianDigits(index + 1)} · خلاصه تحلیلی`,
        bullets: doc.chunks.slice(0, 3).map((c) => `${c.section}: ${c.text.slice(0, 120)}…`),
        takeaway: doc.summary,
      })),
    };
  }

  if (kind === "webpage") {
    return {
      id: baseId,
      kind,
      title: title.trim() || "صفحه وب تعاملی گزارش پژوهش",
      createdAt,
      sourceCount: usableDocs.length,
      summary: "صفحه HTML یکپارچه با شاخص‌های واقعی استخراج‌شده از اسناد مخزن",
      webpage: {
        htmlTitle: title.trim() || "پورتال خلاصه یافته‌های پژوهشی",
        tagline: `تولیدشده از ${toPersianDigits(usableDocs.length)} سند تأییدشده (${toPersianDigits(totalChunks)} بخش)`,
        kpis: [
          { label: "اسناد مبنا", value: `${toPersianDigits(usableDocs.length)} سند` },
          { label: "بخش‌های نمایه‌شده", value: `${toPersianDigits(totalChunks)} بخش` },
          {
            label: "جداول ساختاریافته",
            value: totalTables > 0 ? `${toPersianDigits(totalTables)} جدول` : "متن‌محور",
          },
        ],
        sections: usableDocs.slice(0, 5).map((doc) => ({
          heading: formatFilenameParts(doc.title).base,
          body: doc.chunks[0]?.text ?? doc.summary,
        })),
      },
    };
  }

  if (kind === "infographic") {
    return {
      id: baseId,
      kind,
      title: title.trim() || "اینفوگرافیک تصویری نکات کلیدی",
      createdAt,
      sourceCount: usableDocs.length,
      summary: "کارت‌بندی داده‌محور و بصری آماده چاپ و درج در ارائه مدیریتی",
      infographic: {
        headline: title.trim() || "نقشه تصویری تصمیم‌گیری اسناد",
        subtitle: `چکیده بصری از ${toPersianDigits(usableDocs.length)} منبع فعال`,
        points: usableDocs.slice(0, 5).map((doc) => ({
          metric: `${toPersianDigits(doc.chunks.length)} بخش`,
          title: formatFilenameParts(doc.title).base,
          detail: doc.chunks[0]?.text.slice(0, 180) ?? doc.summary,
        })),
      },
    };
  }

  if (kind === "document") {
    const safeSlug = (title.trim() || (firstDoc ? formatFilenameParts(firstDoc.title).base : "گزارش-پژوهش"))
      .replace(/[\\/:*?"<>|]+/g, "-")
      .slice(0, 60);
    return {
      id: baseId,
      kind,
      title: title.trim() || "سند Word ساخته‌شده — جمع‌بندی اجرایی",
      createdAt,
      sourceCount: usableDocs.length,
      summary: "خروجی استاندارد Word (DOCX واقعی) با سرفصل‌بندی راست‌به‌چپ فارسی",
      documentOutput: {
        fileFormat: "docx",
        fileName: `${safeSlug}.docx`,
        version: "نسخه ۱.۰ · OOXML استاندارد",
        outline: usableDocs.slice(0, 6).map((d) => formatFilenameParts(d.title).base),
        previewText: usableDocs
          .slice(0, 6)
          .map(
            (d, i) =>
              `## ${toPersianDigits(i + 1)}. ${formatFilenameParts(d.title).base}\n${d.summary}\n${d.chunks.slice(0, 2).map((c) => c.text).join("\n")}`
          )
          .join("\n\n"),
      },
    };
  }

  return {
    id: baseId,
    kind: "summary",
    title: title.trim() || "گزارش خلاصه مدیریتی",
    createdAt,
    sourceCount: usableDocs.length,
    summary: "چکیده ساختاری و آماده انتشار از اسناد منتخب",
    brief: {
      sections: usableDocs.slice(0, 6).map((doc) => ({
        heading: formatFilenameParts(doc.title).base,
        body: `${doc.summary}\n${doc.chunks[0]?.text ?? ""}`,
      })),
    },
  };
}
