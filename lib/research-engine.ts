import { getFolderPath, getSubtreeFolderIds } from "./directory-tree";
import type {
  CitationHit,
  DocumentFormat,
  FolderItem,
  RedlineClause,
  SourceDocument,
  SourceScope,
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
}export function filterMentionableDocuments(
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
}/** Servers send a full label ("ماده ۱۴", "بند ۳"), and older rows only the number. */
export function clauseLabel(clauseNumber: string): string {
  const label = toPersianDigits(clauseNumber.trim());
  return /^[۰-۹]/.test(label) ? `ماده ${label}` : label;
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
      return `${clauseLabel(clause.clauseNumber)} — ${clause.heading}${statusNote}\n${body}`;
    })
    .join("\n\n");
}export function filterVaultDocuments(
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