import type { DocumentChunk } from "../types";

export const PERSIAN_CHUNKING_POLICY_VERSION = "persian-v3-deep-zero-norm";

export interface StructureChunkOptions {
  documentId: string;
  documentTitle: string;
  /** Target maximum token budget per chunk (multilingual-adjusted, default 520 tokens ≈ 380-450 Persian words). */
  maxTokens?: number;
  /** Soft overlap ratio (0.10 to 0.15) at sentence boundaries. */
  overlapRatio?: number;
  /** Minimum character floor for standalone fragments before merging with neighbor. */
  minChunkChars?: number;
}

interface RawBlock {
  kind: "heading" | "table" | "paragraph";
  headingLevel?: number;
  text: string;
  startLine: number;
  endLine: number;
  tableDelimiter?: "markdown" | "csv" | "tsv";
}

/**
 * Estimates multilingual token count without penalizing Persian with English BPE ratios.
 * ~3.2 chars/token for Persian/Arabic script, ~4.0 chars/token for Latin/digits.
 */
export function estimateMultilingualTokens(text: string): number {
  if (!text) return 0;
  let persianChars = 0;
  let otherChars = 0;
  for (let i = 0; i < text.length; i += 1) {
    const code = text.charCodeAt(i);
    if ((code >= 0x0600 && code <= 0x06ff) || (code >= 0xfb50 && code <= 0xfeff)) {
      persianChars += 1;
    } else {
      otherChars += 1;
    }
  }
  return Math.ceil(persianChars / 3.2 + otherChars / 4.0);
}

const MARKDOWN_HEADING_RE = /^(#{1,4})\s+(.+)$/;

// Expanded Persian legal, accounting/financial, and medical structural headers.
// Numbered keywords (`ماده`, `بخش`, `فصل`, `بند`, `تبصره`, ...) REQUIRE an explicit numeral, ordinal, letter, `واحده`, or colon/dash separator
// so ordinary prose like "ماده اولیه پروژه از آلمان تامین شد" never turns into a false heading.
const PERSIAN_NUMBERED_HEADER_RE =
  /^(?:ماده\s+واحده(?:[\s:–—-].{0,80})?|(?:ماده|تبصره|بند|فصل|بخش|جدول|پیوست|الحاقیه|اصلاحیه|متمم|شیت|صفحه)\s+(?:[۰-۹0-9٠-٩]+(?:[./-][۰-۹0-9٠-٩]+)?|اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم|واحده|[الفبپتثجچحخدذرزسشصضطظعغفقکگلمنوهی](?=\s*[:–—\-\)\.]|\s*$))(?:[\s:–—-].{0,85})?|(?:ماده|تبصره|بند|فصل|بخش|جدول|پیوست|الحاقیه|اصلاحیه|متمم)\s*[:–—-]\s*.{1,80})$/;

const PERSIAN_SECTION_TITLE_RE =
  /^(?:نتایج آزمایش|شرح حال|شرح عمل|یافته‌های|گزارش پاتولوژی|گزارش سونوگرافی|گزارش رادیولوژی|گزارش MRI|گزارش CT|تشخیص|نسخه دارویی|سیر بیماری|خلاصه پرونده|ترازنامه|صورت سود و زیان|صورت جریان وجوه نقد|یادداشت توضیحی|یادداشت‌های توضیحی|تراز آزمایشی|صورت‌وضعیت|صورت وضعیت|خلاصه مالی|سند حسابداری|فاکتور فروش)(?:\s+[^\n.!؟]{1,70})?:?$/;

const ENGLISH_STRUCTURAL_HEADER_RE =
  /^(?:(?:Article|Clause|Section|Appendix|Schedule|Annex|Part|Chapter|Note|Table)\s+(?:[0-9]+(?:\.[0-9]+)*|[IVXLCDM]+|[A-Z])(?:\s*[:–—.-]\s*.{0,80})?|(?:Balance Sheet|Income Statement|Cash Flow Statement|Financial Highlights|Pathology Report|Clinical Summary|Laboratory Results|Lab Results|Operative Note|Discharge Summary|Medication List|Executive Summary)(?:\s*[:–—-]\s*[^\n.!?]{0,60})?:?)$/i;

const TOTAL_ROW_RE =
  /(?:جمع\s*کل|جمع\s*نهایی|جمع\s*بخش|جمع|مجموع|مانده\s*کل|خالص\s*قابل\s*پرداخت|قابل\s*پرداخت|مالیات\s*بر\s*ارزش\s*افزوده|مالیات|تخفیف|total|subtotal|grand\s*total|net\s*total|net\s*payable|vat|tax|discount)/i;

function isPersianStructuralHeader(trimmed: string): boolean {
  if (trimmed.length === 0 || trimmed.length > 108) return false;
  if (/[.!؟?]$/.test(trimmed)) return false;
  if (trimmed.startsWith("|")) return false;
  return (
    PERSIAN_NUMBERED_HEADER_RE.test(trimmed) ||
    PERSIAN_SECTION_TITLE_RE.test(trimmed) ||
    ENGLISH_STRUCTURAL_HEADER_RE.test(trimmed)
  );
}

function isMarkdownTableLine(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith("|") && (trimmed.match(/\|/g)?.length ?? 0) >= 2;
}

function isTableDividerLine(line: string): boolean {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
}

function countUnquotedDelimiters(line: string, delimiter: "," | ";" | "\t"): number {
  let count = 0;
  let inQuotes = false;
  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
    } else if (ch === delimiter && !inQuotes) {
      count += 1;
    }
  }
  return count;
}

/** Detects contiguous CSV (comma/semicolon) or TSV table blocks (>= 3 lines with consistent column count). */
function detectDelimitedTableAt(
  lines: string[],
  startIdx: number
): { delimiter: "csv" | "tsv"; endIdx: number } | null {
  const first = lines[startIdx]?.trim() ?? "";
  if (!first || first.startsWith("|") || first.startsWith("#")) return null;

  for (const [kind, sep, minCols] of [
    ["tsv", "\t", 1],
    ["csv", ";", 2],
    ["csv", ",", 2],
  ] as const) {
    const firstCols = countUnquotedDelimiters(first, sep);
    if (firstCols < minCols) continue;
    let end = startIdx + 1;
    while (end < lines.length) {
      const candidate = lines[end].trim();
      if (!candidate) break;
      const cols = countUnquotedDelimiters(candidate, sep);
      if (Math.abs(cols - firstCols) > 1 || cols < minCols) break;
      end += 1;
    }
    if (end - startIdx >= 3) {
      return { delimiter: kind, endIdx: end };
    }
  }
  return null;
}

/**
 * Extracts explicit cross-references (legal articles, addenda, footnotes, financial notes, tables)
 * directly from untouched raw text so retrieval can auto-expand referenced clauses.
 */
export function extractCrossReferences(rawText: string): string[] {
  if (!rawText) return [];
  const refs = new Map<string, string>();
  const patterns = [
    /(?:یادداشت\s*توضیحی|ماده|تبصره|بند|پیوست|جدول|یادداشت|الحاقیه|اصلاحیه|متمم|فصل|بخش|شماره\s*سند|سند\s*شماره)\s+(?:واحده|[۰-۹0-9٠-٩]+(?:[./-][۰-۹0-9٠-٩]+)?|الف|ب|پ|ت|ج|د|اول|دوم|سوم|چهارم|پنجم)/g,
    /(?:Article|Clause|Section|Appendix|Note|Table|Annex)\s+[0-9]+(?:\.[0-9]+)?/gi,
  ];
  const canonicalizeRefKey = (val: string) =>
    val
      .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
      .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
      .toLowerCase();

  for (const re of patterns) {
    let match: RegExpExecArray | null;
    while ((match = re.exec(rawText)) !== null) {
      const cleaned = match[0].replace(/\s+/g, " ").trim();
      if (cleaned.length >= 3 && cleaned.length <= 48) {
        const key = canonicalizeRefKey(cleaned);
        if (!refs.has(key)) {
          refs.set(key, cleaned);
        }
        if (refs.size >= 16) break;
      }
    }
    if (refs.size >= 16) break;
  }
  return Array.from(refs.values());
}

/**
 * Parses raw document text into structural blocks while preserving exact raw lines
 * and exact 1-based line coordinates. Performs ZERO character normalization.
 */
function parseRawBlocks(rawText: string): RawBlock[] {
  const lines = rawText.split(/\r?\n/);
  const blocks: RawBlock[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    const mdHeading = trimmed.match(MARKDOWN_HEADING_RE);
    if (mdHeading) {
      blocks.push({
        kind: "heading",
        headingLevel: mdHeading[1].length,
        text: line,
        startLine: i + 1,
        endLine: i + 1,
      });
      i += 1;
      continue;
    }

    if (isMarkdownTableLine(line)) {
      const start = i;
      const tableLines: string[] = [];
      while (i < lines.length && isMarkdownTableLine(lines[i])) {
        tableLines.push(lines[i]);
        i += 1;
      }
      blocks.push({
        kind: "table",
        tableDelimiter: "markdown",
        text: tableLines.join("\n"),
        startLine: start + 1,
        endLine: i,
      });
      continue;
    }

    const delimitedTable = detectDelimitedTableAt(lines, i);
    if (delimitedTable) {
      const start = i;
      const tableLines = lines.slice(start, delimitedTable.endIdx);
      blocks.push({
        kind: "table",
        tableDelimiter: delimitedTable.delimiter,
        text: tableLines.join("\n"),
        startLine: start + 1,
        endLine: delimitedTable.endIdx,
      });
      i = delimitedTable.endIdx;
      continue;
    }

    if (isPersianStructuralHeader(trimmed)) {
      blocks.push({
        kind: "heading",
        headingLevel: 2,
        text: line,
        startLine: i + 1,
        endLine: i + 1,
      });
      i += 1;
      continue;
    }

    const start = i;
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (!curTrim) break;
      if (i > start && (MARKDOWN_HEADING_RE.test(curTrim) || isMarkdownTableLine(cur))) {
        break;
      }
      if (i > start && detectDelimitedTableAt(lines, i)) {
        break;
      }
      if (i > start && isPersianStructuralHeader(curTrim)) {
        break;
      }
      paraLines.push(cur);
      i += 1;
    }
    blocks.push({
      kind: "paragraph",
      text: paraLines.join("\n"),
      startLine: start + 1,
      endLine: i,
    });
  }

  return blocks;
}

/**
 * Splits an oversized Markdown or CSV/TSV table while repeating header rows in every sub-chunk
 * and keeping trailing Total/Summary rows attached to their header + preceding context.
 */
function splitOversizedTable(
  tableBlock: RawBlock,
  maxTokens: number
): Array<{ text: string; startLine: number; endLine: number }> {
  const rows = tableBlock.text.split("\n");
  if (rows.length <= 2 || estimateMultilingualTokens(tableBlock.text) <= maxTokens) {
    return [
      {
        text: tableBlock.text,
        startLine: tableBlock.startLine,
        endLine: tableBlock.endLine,
      },
    ];
  }

  const isMarkdown = tableBlock.tableDelimiter !== "csv" && tableBlock.tableDelimiter !== "tsv";
  const hasMdDivider = isMarkdown && rows.length >= 2 && isTableDividerLine(rows[1]);
  const headerRows = hasMdDivider ? [rows[0], rows[1]] : [rows[0]];
  const headerCount = headerRows.length;
  const dataRows = rows.slice(headerCount);
  const headerTokens = estimateMultilingualTokens(headerRows.join("\n"));

  // Detect trailing multi-row summary/footer block (up to 3 rows: Subtotal + VAT + Grand Total)
  let footerStartIdx = dataRows.length;
  for (let k = dataRows.length - 1; k >= Math.max(0, dataRows.length - 3); k -= 1) {
    if (TOTAL_ROW_RE.test(dataRows[k])) {
      footerStartIdx = k;
    } else {
      break;
    }
  }

  const out: Array<{ text: string; startLine: number; endLine: number }> = [];
  let currentRows: string[] = [...headerRows];
  let currentStartOffset = 0;

  for (let idx = 0; idx < dataRows.length; idx += 1) {
    const row = dataRows[idx];
    const inTrailingFooter = idx >= footerStartIdx;
    const budget = inTrailingFooter ? Math.round(maxTokens * 1.24) : maxTokens;
    // Allow wide tables whose header alone meets/exceeds maxTokens to still split across row groups
    const effectiveBudget =
      headerTokens < maxTokens
        ? budget
        : Math.max(budget, headerTokens + Math.max(120, Math.floor(maxTokens * 0.6)));
    const candidate = [...currentRows, row].join("\n");

    if (
      currentRows.length > headerCount &&
      estimateMultilingualTokens(candidate) > effectiveBudget
    ) {
      out.push({
        text: currentRows.join("\n"),
        startLine: tableBlock.startLine + currentStartOffset,
        endLine: tableBlock.startLine + headerCount + idx - 1,
      });
      currentRows = [...headerRows, row];
      currentStartOffset = headerCount + idx;
    } else {
      currentRows.push(row);
    }
  }

  if (currentRows.length > headerCount || out.length === 0) {
    out.push({
      text: currentRows.join("\n"),
      startLine: tableBlock.startLine + currentStartOffset,
      endLine: tableBlock.endLine,
    });
  }
  return out;
}

const ABBREVIATION_END_RE =
  /(?:\b(?:Dr|Mr|Mrs|Ms|Prof|St|No|Fig|Inc|Ltd|Co|Corp|Est|Art|Sec|vs|etc|e\.g|i\.e|U\.S|a\.m|p\.m|b\.i\.d|t\.i\.d|q\.d|q\.i\.d|p\.r\.n)|(?:^|[\s(«\[،])(?:ش\.ت|ش\.م|ج\.ا|م\.ع|هـ\.ش|هـ\.ق|ق\.م|ص))$/i;

/**
 * Decimal-safe and abbreviation-safe sentence splitter (zero character normalization).
 * Never splits decimals (`6.9%`, `1.15 mg/dL`, `2.1.3`), dates (`1403.08.12`), or titles (`Dr.`).
 */
export function splitBySentenceBoundaries(text: string): string[] {
  if (!text || !text.trim()) return [];
  const sentences: string[] = [];
  let start = 0;

  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    const next = text[i + 1] ?? "";
    const prev = text[i - 1] ?? "";

    if (ch === "\n") {
      const piece = text.slice(start, i).trim();
      if (piece) sentences.push(piece);
      start = i + 1;
      continue;
    }

    if (ch === "!" || ch === "؟" || ch === "؛" || ch === "?") {
      const piece = text.slice(start, i + 1).trim();
      if (piece) sentences.push(piece);
      start = i + 1;
      continue;
    }

    if (ch === ".") {
      const prevIsDigit = /[0-9۰-۹٠-٩]/.test(prev);
      const nextIsDigit = /[0-9۰-۹٠-٩]/.test(next);
      // Protect decimals (6.9, 1.15), version/clause chains (2.1.3), and ellipses (...)
      if ((prevIsDigit && nextIsDigit) || prev === "." || next === ".") {
        continue;
      }
      // Only break on a period followed by whitespace, quote/bracket, or end of text
      if (next && !/[\s\n)"'»\]،]/.test(next)) {
        continue;
      }
      const beforeDot = text.slice(start, i);
      if (ABBREVIATION_END_RE.test(beforeDot)) {
        continue;
      }
      const piece = text.slice(start, i + 1).trim();
      if (piece) sentences.push(piece);
      start = i + 1;
    }
  }

  const tail = text.slice(start).trim();
  if (tail) sentences.push(tail);
  return sentences.length > 0 ? sentences : [text.trim()];
}

/**
 * Splits a single unspaced oversized token (e.g., long URL, base64, unspaced string)
 * at Unicode code-point boundaries with bounded overlap and zero character mutation.
 */
function splitOversizedToken(
  token: string,
  maxTokens: number,
  overlapRatio: number
): string[] {
  const codePoints = Array.from(token);
  const out: string[] = [];
  let start = 0;

  while (start < codePoints.length) {
    // Initial conservative slice (~3.2 chars/token) then refine to stay <= maxTokens
    let end = Math.min(codePoints.length, start + Math.max(24, Math.floor(maxTokens * 3)));
    let slice = codePoints.slice(start, end).join("");
    while (end > start + 1 && estimateMultilingualTokens(slice) > maxTokens) {
      end = Math.max(start + 1, Math.floor(start + (end - start) * 0.85));
      slice = codePoints.slice(start, end).join("");
    }
    while (end < codePoints.length) {
      const nextEnd = Math.min(codePoints.length, end + 16);
      const nextSlice = codePoints.slice(start, nextEnd).join("");
      if (estimateMultilingualTokens(nextSlice) <= maxTokens) {
        end = nextEnd;
        slice = nextSlice;
      } else {
        break;
      }
    }
    out.push(slice);
    if (end >= codePoints.length) break;
    const stepLen = end - start;
    const overlapChars = Math.min(
      Math.max(0, stepLen - 1),
      Math.max(8, Math.floor(stepLen * overlapRatio))
    );
    start = Math.max(start + 1, end - overlapChars);
  }
  return out;
}

interface SentenceUnit {
  text: string;
  /** Separator that preceded this sentence in the original text (`\n` or ` `). */
  joinerBefore: "\n" | " ";
}

function splitSentenceUnitsWithJoiners(text: string): SentenceUnit[] {
  const lines = text.split("\n");
  const units: SentenceUnit[] = [];
  lines.forEach((line, lineIdx) => {
    const trimmed = line.trim();
    if (!trimmed) return;
    const lineSentences = splitBySentenceBoundaries(trimmed);
    lineSentences.forEach((s, sIdx) => {
      units.push({
        text: s,
        joinerBefore: sIdx === 0 && lineIdx > 0 ? "\n" : " ",
      });
    });
  });
  return units.length > 0 ? units : [{ text: text.trim(), joinerBefore: " " }];
}

function joinSentenceUnits(units: SentenceUnit[]): string {
  let out = "";
  for (let i = 0; i < units.length; i += 1) {
    if (i > 0) out += units[i].joinerBefore;
    out += units[i].text;
  }
  return out;
}

function splitOversizedText(
  text: string,
  maxTokens: number,
  overlapRatio: number
): string[] {
  if (estimateMultilingualTokens(text) <= maxTokens) {
    return [text];
  }

  const units = splitSentenceUnitsWithJoiners(text);
  const chunks: string[] = [];
  let current: SentenceUnit[] = [];

  for (const unit of units) {
    const sentence = unit.text;
    if (estimateMultilingualTokens(sentence) > maxTokens) {
      if (current.length > 0) {
        chunks.push(joinSentenceUnits(current));
        current = [];
      }
      const words = sentence.split(/\s+/);
      let wordBuf: string[] = [];
      for (const word of words) {
        if (estimateMultilingualTokens(word) > maxTokens) {
          if (wordBuf.length > 0) {
            chunks.push(wordBuf.join(" "));
            wordBuf = [];
          }
          chunks.push(...splitOversizedToken(word, maxTokens, overlapRatio));
          continue;
        }
        const candidate = [...wordBuf, word].join(" ");
        if (wordBuf.length > 0 && estimateMultilingualTokens(candidate) > maxTokens) {
          chunks.push(wordBuf.join(" "));
          const overlapWords = Math.min(
            Math.max(0, wordBuf.length - 1),
            Math.max(2, Math.floor(wordBuf.length * overlapRatio))
          );
          const carried = overlapWords > 0 ? wordBuf.slice(-overlapWords) : [];
          wordBuf =
            estimateMultilingualTokens([...carried, word].join(" ")) <= maxTokens
              ? [...carried, word]
              : [word];
        } else {
          wordBuf.push(word);
        }
      }
      if (wordBuf.length > 0) {
        chunks.push(wordBuf.join(" "));
      }
      continue;
    }

    const candidate = joinSentenceUnits([...current, unit]);
    if (current.length > 0 && estimateMultilingualTokens(candidate) > maxTokens) {
      chunks.push(joinSentenceUnits(current));
      const targetOverlapTokens = Math.max(20, Math.floor(maxTokens * overlapRatio));
      const overlapUnits: SentenceUnit[] = [];
      let accTokens = 0;
      for (let j = current.length - 1; j >= 0; j -= 1) {
        const sTokens = estimateMultilingualTokens(current[j].text);
        if (accTokens + sTokens > targetOverlapTokens) {
          break;
        }
        const nextWithOverlap = joinSentenceUnits([...overlapUnits, current[j], unit]);
        if (estimateMultilingualTokens(nextWithOverlap) > maxTokens) {
          break;
        }
        overlapUnits.unshift(current[j]);
        accTokens += sTokens;
      }
      current = [...overlapUnits, unit];
    } else {
      current.push(unit);
    }
  }

  if (current.length > 0) {
    chunks.push(joinSentenceUnits(current));
  }
  return chunks;
}

/**
 * Structure-aware Persian chunker with zero character normalization.
 * Preserves exact raw document text, Markdown/CSV/TSV tables (repeating headers + preserving totals),
 * decimal-safe sentence boundaries, heading breadcrumbs, cross-references, and exact line ranges.
 */
export function chunkPersianDocument(
  rawText: string,
  options: StructureChunkOptions
): DocumentChunk[] {
  const maxTokens = Math.max(60, options.maxTokens ?? 520);
  const overlapRatio = Math.min(0.2, Math.max(0.08, options.overlapRatio ?? 0.12));
  const minChunkChars = options.minChunkChars ?? 24;

  if (!rawText || !rawText.trim()) return [];

  const blocks = parseRawBlocks(rawText);
  const headingStack: Array<{ level: number; label: string }> = [];

  const draftChunks: Array<{
    section: string;
    headingPath: string;
    text: string;
    startLine: number;
    endLine: number;
    isTable: boolean;
  }> = [];

  const docTitle = options.documentTitle?.trim() || "متن سند";
  let bufferText = "";
  let bufferHasBody = false;
  let bufferStartLine = 1;
  let bufferEndLine = 1;
  let bufferSection = docTitle;
  let bufferHeadingPath = docTitle;

  const currentHeadingPath = () => {
    if (headingStack.length === 0) return docTitle;
    return [docTitle, ...headingStack.map((h) => h.label)].join(" > ");
  };

  const currentSection = () =>
    headingStack.length > 0
      ? headingStack[headingStack.length - 1].label
      : docTitle;

  const flushBuffer = () => {
    const trimmed = bufferText.trim();
    if (!trimmed) {
      bufferText = "";
      bufferHasBody = false;
      return;
    }
    const parts = splitOversizedText(trimmed, maxTokens, overlapRatio);
    if (parts.length === 1) {
      draftChunks.push({
        section: bufferSection,
        headingPath: bufferHeadingPath,
        text: parts[0],
        startLine: bufferStartLine,
        endLine: bufferEndLine,
        isTable: false,
      });
    } else {
      const bufLines = trimmed.split("\n");
      const totalSpan = Math.max(0, bufferEndLine - bufferStartLine);
      let searchFromLine = 0;

      for (let pIdx = 0; pIdx < parts.length; pIdx += 1) {
        const part = parts[pIdx];
        const partLines = part.split("\n").map((l) => l.trim()).filter(Boolean);
        const firstLine = partLines[0] ?? part;
        const lastLine = partLines[partLines.length - 1] ?? part;
        const firstAnchor = firstLine.slice(0, Math.min(36, firstLine.length)).trim();
        const firstShortAnchor = firstLine.split(/\s+/).slice(0, 4).join(" ").trim();
        const lastAnchor = lastLine.slice(Math.max(0, lastLine.length - 36)).trim();
        const lastShortAnchor = lastLine.split(/\s+/).slice(-4).join(" ").trim();

        let relStart = -1;
        for (const anchor of [firstAnchor, firstShortAnchor]) {
          if (!anchor || relStart !== -1) continue;
          for (let li = searchFromLine; li < bufLines.length; li += 1) {
            if (bufLines[li].includes(anchor)) {
              relStart = li;
              break;
            }
          }
        }
        if (relStart === -1) {
          relStart = Math.floor((pIdx / parts.length) * Math.max(1, bufLines.length));
        }

        let relEnd = -1;
        for (const anchor of [lastAnchor, lastShortAnchor]) {
          if (!anchor || relEnd !== -1) continue;
          for (let li = relStart; li < bufLines.length; li += 1) {
            if (bufLines[li].includes(anchor)) {
              relEnd = li;
              break;
            }
          }
        }
        if (relEnd === -1) {
          relEnd = Math.max(
            relStart,
            Math.min(
              bufLines.length - 1,
              Math.floor(((pIdx + 1) / parts.length) * bufLines.length) - 1
            )
          );
        }

        const scale = bufLines.length > 1 ? totalSpan / (bufLines.length - 1) : 0;
        const partStartLine = Math.min(
          bufferEndLine,
          bufferStartLine + Math.round(relStart * scale)
        );
        const partEndLine = Math.max(
          partStartLine,
          Math.min(bufferEndLine, bufferStartLine + Math.round(relEnd * scale))
        );
        searchFromLine = Math.max(searchFromLine, relStart);

        draftChunks.push({
          section: bufferSection,
          headingPath: bufferHeadingPath,
          text: part,
          startLine: partStartLine,
          endLine: partEndLine,
          isTable: false,
        });
      }
    }
    bufferText = "";
    bufferHasBody = false;
  };

  for (const block of blocks) {
    if (block.kind === "heading") {
      if (bufferHasBody) {
        flushBuffer();
      }
      const cleanLabel = block.text.replace(/^#{1,4}\s+/, "").trim();
      const level = block.headingLevel ?? 2;
      while (headingStack.length > 0 && headingStack[headingStack.length - 1].level >= level) {
        headingStack.pop();
      }
      headingStack.push({ level, label: cleanLabel });
      bufferSection = currentSection();
      bufferHeadingPath = currentHeadingPath();
      if (bufferText && !bufferHasBody) {
        bufferText = `${bufferText}\n${block.text}`;
        bufferEndLine = block.endLine;
      } else {
        bufferText = block.text;
        bufferStartLine = block.startLine;
        bufferEndLine = block.endLine;
      }
      continue;
    }

    if (block.kind === "table") {
      const combined = bufferText ? `${bufferText}\n\n${block.text}` : block.text;
      if (bufferText && bufferHasBody && estimateMultilingualTokens(combined) > maxTokens) {
        flushBuffer();
      }
      const tableSegments = splitOversizedTable(block, maxTokens);
      if (tableSegments.length === 1 && bufferText && estimateMultilingualTokens(combined) <= maxTokens) {
        draftChunks.push({
          section: currentSection(),
          headingPath: currentHeadingPath(),
          text: combined,
          startLine: bufferStartLine,
          endLine: block.endLine,
          isTable: true,
        });
        bufferText = "";
        bufferHasBody = false;
      } else {
        if (bufferText && bufferHasBody) flushBuffer();
        const headingPrefix = bufferText && !bufferHasBody ? `${bufferText}\n\n` : "";
        const prefixStartLine = bufferText && !bufferHasBody ? bufferStartLine : undefined;
        bufferText = "";
        bufferHasBody = false;
        tableSegments.forEach((seg, segIdx) => {
          draftChunks.push({
            section: currentSection(),
            headingPath: currentHeadingPath(),
            text: segIdx === 0 && headingPrefix ? `${headingPrefix}${seg.text}` : seg.text,
            startLine: segIdx === 0 && prefixStartLine ? prefixStartLine : seg.startLine,
            endLine: seg.endLine,
            isTable: true,
          });
        });
      }
      continue;
    }

    if (!bufferText) {
      bufferText = block.text;
      bufferHasBody = true;
      bufferStartLine = block.startLine;
      bufferEndLine = block.endLine;
      bufferSection = currentSection();
      bufferHeadingPath = currentHeadingPath();
    } else {
      const candidate = `${bufferText}\n\n${block.text}`;
      if (estimateMultilingualTokens(candidate) <= maxTokens) {
        bufferText = candidate;
        bufferHasBody = true;
        bufferEndLine = block.endLine;
      } else {
        flushBuffer();
        bufferText = block.text;
        bufferHasBody = true;
        bufferStartLine = block.startLine;
        bufferEndLine = block.endLine;
        bufferSection = currentSection();
        bufferHeadingPath = currentHeadingPath();
      }
    }
  }

  flushBuffer();

  const merged: typeof draftChunks = [];
  for (const item of draftChunks) {
    if (
      merged.length > 0 &&
      item.text.length < minChunkChars &&
      !item.isTable &&
      estimateMultilingualTokens(`${merged[merged.length - 1].text}\n${item.text}`) <=
        maxTokens * 1.15
    ) {
      merged[merged.length - 1] = {
        ...merged[merged.length - 1],
        text: `${merged[merged.length - 1].text}\n${item.text}`,
        endLine: item.endLine,
      };
    } else if (
      merged.length === 1 &&
      merged[0].text.length < minChunkChars &&
      !merged[0].isTable &&
      estimateMultilingualTokens(`${merged[0].text}\n${item.text}`) <=
        maxTokens * 1.15
    ) {
      merged[0] = {
        ...item,
        text: `${merged[0].text}\n${item.text}`,
        startLine: merged[0].startLine,
      };
    } else {
      merged.push({ ...item });
    }
  }

  return merged.map((chunk, idx) => {
    const crossRefs = extractCrossReferences(chunk.text);
    return {
      id: `${options.documentId}-ch-${idx + 1}`,
      position: idx,
      section: chunk.section,
      headingPath: chunk.headingPath,
      pageLabel:
        chunk.startLine === chunk.endLine
          ? `خط ${chunk.startLine}`
          : `خطوط ${chunk.startLine} تا ${chunk.endLine}`,
      startLine: chunk.startLine,
      endLine: chunk.endLine,
      isTable: chunk.isTable,
      crossReferences: crossRefs.length > 0 ? crossRefs : undefined,
      text: chunk.text,
    };
  });
}
