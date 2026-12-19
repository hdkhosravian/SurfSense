import type { DocumentChunk, DocumentSection } from "../types";
import { cosineSimilarity } from "./embedder";
import {
  chunkPersianDocument,
  estimateMultilingualTokens,
  extractCrossReferences,
} from "./structure-chunker";

export const UNIFIED_CHUNKING_POLICY_VERSION = "unified-v4-adaptive-hierarchical";

export interface UnifiedChunkOptions {
  documentId: string;
  documentTitle: string;
  /** Target maximum tokens per Parent Section (default 1400). */
  parentMaxTokens?: number;
  /** Target maximum tokens per Child Chunk (default 340). */
  childMaxTokens?: number;
  /** Sentence-safe overlap ratio between sibling child chunks (default 0.12). */
  overlapRatio?: number;
  /** Minimum character floor for standalone fragments before merging with neighbor. */
  minChunkChars?: number;
  /** Enable semantic-valley splitting inside oversized heading-less prose blocks (default true). */
  enableSemanticBoundarySplit?: boolean;
  /** Optional paragraph embedding function for true vector semantic-valley splits. */
  embedParagraphs?: (paragraphs: string[]) => Promise<number[][] | null>;
}

export interface UnifiedChunkResult {
  sections: DocumentSection[];
  chunks: DocumentChunk[];
  policyVersion: string;
  stitchedPageBreaks: number;
  semanticSplitsCount: number;
}

interface AnnotatedLine {
  raw: string;
  originalLineNumber: number;
  pageNumber?: number;
}

interface ParsedBlock {
  kind: "heading" | "table" | "code" | "paragraph";
  headingLevel?: number;
  text: string;
  startLine: number;
  endLine: number;
  pageStart?: number;
  pageEnd?: number;
  tableDelimiter?: "markdown" | "csv" | "tsv";
}

const PAGE_MARKER_RE = /^#{1,3}\s+(?:صفحه|Page)\s+([۰-۹0-9٠-٩]+)(?:\s*\([^)]*\))?\s*$/i;
const MARKDOWN_HEADING_RE = /^(#{1,4})\s+(.+)$/;
const FENCED_CODE_RE = /^(`{3,}|~{3,})/;

// Universal Persian & English structural + narrative headings
const PERSIAN_UNIVERSAL_HEADER_RE =
  /^(?:ماده\s+واحده(?:[\s:–—-].{0,80})?|(?:ماده|تبصره|بند|فصل|بخش|پرده|صحنه|اپیزود|قسمت|جدول|پیوست|الحاقیه|اصلاحیه|متمم|شیت|صفحه)\s+(?:[۰-۹0-9٠-٩]+(?:[./-][۰-۹0-9٠-٩]+)?|اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم|واحده|پایانی|آخر|[الفبپتثجچحخدذرزسشصضطظعغفقکگلمنوهی](?=\s*[:–—\-\)\.]|\s*$))(?:[\s:–—-].{0,85})?|(?:ماده|تبصره|بند|فصل|بخش|پرده|صحنه|جدول|پیوست|الحاقیه|اصلاحیه|متمم|مقدمه|پیشگفتار|موخره|خلاصه)\s*[:–—-]\s*.{1,80}|(?:مقدمه|پیشگفتار|موخره|نتیجه‌گیری|خاتمه|نتایج آزمایش|شرح حال|شرح عمل|یافته‌های|گزارش پاتولوژی|گزارش سونوگرافی|گزارش رادیولوژی|گزارش MRI|گزارش CT|تشخیص|نسخه دارویی|سیر بیماری|خلاصه پرونده|ترازنامه|صورت سود و زیان|صورت جریان وجوه نقد|یادداشت توضیحی|یادداشت‌های توضیحی|تراز آزمایشی|صورت‌وضعیت|صورت وضعیت|خلاصه مالی|سند حسابداری|فاکتور فروش)(?:\s+[^\n.!؟]{1,70})?:?)$/;

const ENGLISH_UNIVERSAL_HEADER_RE =
  /^(?:(?:Article|Clause|Section|Appendix|Schedule|Annex|Part|Chapter|Act|Scene|Episode|Note|Table)\s+(?:[0-9]+(?:\.[0-9]+)*|[IVXLCDM]+|[A-Z]|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten)(?:\s*[:–—.-]\s*.{0,80})?|(?:Prologue|Epilogue|Introduction|Conclusion|Abstract|References|Balance Sheet|Income Statement|Cash Flow Statement|Financial Highlights|Pathology Report|Clinical Summary|Laboratory Results|Lab Results|Operative Note|Discharge Summary|Medication List|Executive Summary)(?:\s*[:–—-]\s*[^\n.!?]{0,60})?:?)$/i;

function parsePageNumberDigits(raw: string): number | undefined {
  const ascii = raw
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660));
  const num = Number(ascii);
  return Number.isFinite(num) && num > 0 ? Math.floor(num) : undefined;
}

function isUniversalStructuralHeader(trimmed: string): boolean {
  if (trimmed.length === 0 || trimmed.length > 112) return false;
  if (/[.!؟?]$/.test(trimmed)) return false;
  if (trimmed.startsWith("|")) return false;
  return (
    PERSIAN_UNIVERSAL_HEADER_RE.test(trimmed) ||
    ENGLISH_UNIVERSAL_HEADER_RE.test(trimmed)
  );
}

function isMarkdownTableLine(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith("|") && (trimmed.match(/\|/g)?.length ?? 0) >= 2;
}

function isTableDividerLine(line: string): boolean {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
}

function countMarkdownCols(line: string): number {
  const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
  return trimmed.split("|").length;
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

function detectDelimitedTableAt(
  lines: AnnotatedLine[],
  startIdx: number
): { delimiter: "csv" | "tsv"; endIdx: number } | null {
  const first = lines[startIdx]?.raw.trim() ?? "";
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
      const candidate = lines[end].raw.trim();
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

function annotateLinesWithPages(rawText: string): AnnotatedLine[] {
  const rawLines = rawText.split(/\r?\n/);
  const annotated: AnnotatedLine[] = [];
  let currentPage: number | undefined;

  for (let i = 0; i < rawLines.length; i += 1) {
    const line = rawLines[i];
    const trimmed = line.trim();
    const pageMatch = trimmed.match(PAGE_MARKER_RE);
    if (pageMatch) {
      currentPage = parsePageNumberDigits(pageMatch[1]) ?? currentPage;
    }
    annotated.push({
      raw: line,
      originalLineNumber: i + 1,
      pageNumber: currentPage,
    });
  }
  return annotated;
}

/**
 * Parses raw text into structural blocks while tracking page coordinates
 * and stitching cross-page PDF tables and mid-sentence paragraph continuations.
 * Performs ZERO character normalization on document text.
 */
export function parseAndStitchLayoutBlocks(rawText: string): {
  blocks: ParsedBlock[];
  stitchedPageBreaks: number;
} {
  const lines = annotateLinesWithPages(rawText);
  const rawBlocks: Array<ParsedBlock & { isPageMarker?: boolean }> = [];
  let i = 0;

  while (i < lines.length) {
    const cur = lines[i];
    const trimmed = cur.raw.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    if (PAGE_MARKER_RE.test(trimmed)) {
      rawBlocks.push({
        kind: "heading",
        headingLevel: 2,
        text: cur.raw,
        startLine: cur.originalLineNumber,
        endLine: cur.originalLineNumber,
        pageStart: cur.pageNumber,
        pageEnd: cur.pageNumber,
        isPageMarker: true,
      });
      i += 1;
      continue;
    }

    const fenceMatch = trimmed.match(FENCED_CODE_RE);
    if (fenceMatch) {
      const fenceToken = fenceMatch[1][0];
      const start = i;
      const codeLines: string[] = [cur.raw];
      i += 1;
      while (i < lines.length) {
        codeLines.push(lines[i].raw);
        if (lines[i].raw.trim().startsWith(fenceToken.repeat(3))) {
          i += 1;
          break;
        }
        i += 1;
      }
      const last = lines[Math.min(i - 1, lines.length - 1)];
      rawBlocks.push({
        kind: "code",
        text: codeLines.join("\n"),
        startLine: lines[start].originalLineNumber,
        endLine: last.originalLineNumber,
        pageStart: lines[start].pageNumber,
        pageEnd: last.pageNumber,
      });
      continue;
    }

    const mdHeading = trimmed.match(MARKDOWN_HEADING_RE);
    if (mdHeading) {
      rawBlocks.push({
        kind: "heading",
        headingLevel: mdHeading[1].length,
        text: cur.raw,
        startLine: cur.originalLineNumber,
        endLine: cur.originalLineNumber,
        pageStart: cur.pageNumber,
        pageEnd: cur.pageNumber,
      });
      i += 1;
      continue;
    }

    if (isMarkdownTableLine(cur.raw)) {
      const start = i;
      const tableLines: string[] = [];
      while (i < lines.length && isMarkdownTableLine(lines[i].raw)) {
        tableLines.push(lines[i].raw);
        i += 1;
      }
      const last = lines[i - 1];
      rawBlocks.push({
        kind: "table",
        tableDelimiter: "markdown",
        text: tableLines.join("\n"),
        startLine: lines[start].originalLineNumber,
        endLine: last.originalLineNumber,
        pageStart: lines[start].pageNumber,
        pageEnd: last.pageNumber,
      });
      continue;
    }

    const delimited = detectDelimitedTableAt(lines, i);
    if (delimited) {
      const start = i;
      const tableLines = lines.slice(start, delimited.endIdx).map((l) => l.raw);
      const last = lines[delimited.endIdx - 1];
      rawBlocks.push({
        kind: "table",
        tableDelimiter: delimited.delimiter,
        text: tableLines.join("\n"),
        startLine: lines[start].originalLineNumber,
        endLine: last.originalLineNumber,
        pageStart: lines[start].pageNumber,
        pageEnd: last.pageNumber,
      });
      i = delimited.endIdx;
      continue;
    }

    if (isUniversalStructuralHeader(trimmed)) {
      rawBlocks.push({
        kind: "heading",
        headingLevel: 2,
        text: cur.raw,
        startLine: cur.originalLineNumber,
        endLine: cur.originalLineNumber,
        pageStart: cur.pageNumber,
        pageEnd: cur.pageNumber,
      });
      i += 1;
      continue;
    }

    const start = i;
    const paraLines: string[] = [];
    while (i < lines.length) {
      const lineObj = lines[i];
      const t = lineObj.raw.trim();
      if (!t) break;
      if (
        i > start &&
        (PAGE_MARKER_RE.test(t) ||
          MARKDOWN_HEADING_RE.test(t) ||
          FENCED_CODE_RE.test(t) ||
          isMarkdownTableLine(lineObj.raw) ||
          detectDelimitedTableAt(lines, i) ||
          isUniversalStructuralHeader(t))
      ) {
        break;
      }
      paraLines.push(lineObj.raw);
      i += 1;
    }
    const last = lines[i - 1];
    rawBlocks.push({
      kind: "paragraph",
      text: paraLines.join("\n"),
      startLine: lines[start].originalLineNumber,
      endLine: last.originalLineNumber,
      pageStart: lines[start].pageNumber,
      pageEnd: last.pageNumber,
    });
  }

  // Stitch cross-page continuations interrupted only by a `## صفحه N` marker
  const stitched: ParsedBlock[] = [];
  let stitchedPageBreaks = 0;

  for (let idx = 0; idx < rawBlocks.length; idx += 1) {
    const block = rawBlocks[idx];
    if (block.isPageMarker) {
      const prev = stitched[stitched.length - 1];
      const next = rawBlocks[idx + 1];

      // Case A: Table continued across page break with compatible column count
      if (
        prev &&
        next &&
        prev.kind === "table" &&
        next.kind === "table" &&
        prev.tableDelimiter === "markdown" &&
        next.tableDelimiter === "markdown"
      ) {
        const prevRows = prev.text.split("\n");
        const nextRows = next.text.split("\n");
        const prevCols = countMarkdownCols(prevRows[0] ?? "");
        const nextCols = countMarkdownCols(nextRows[0] ?? "");

        if (Math.abs(prevCols - nextCols) <= 1) {
          // Drop duplicate repeated header + divider on continuation page if identical
          let skipNextRows = 0;
          if (
            nextRows.length >= 2 &&
            prevRows[0]?.trim() === nextRows[0]?.trim() &&
            isTableDividerLine(nextRows[1] ?? "")
          ) {
            skipNextRows = 2;
          } else if (nextRows.length >= 1 && prevRows[0]?.trim() === nextRows[0]?.trim()) {
            skipNextRows = 1;
          }
          const continuationRows = nextRows.slice(skipNextRows);
          if (continuationRows.length > 0) {
            prev.text = `${prev.text}\n${continuationRows.join("\n")}`;
            prev.endLine = next.endLine;
            prev.pageEnd = next.pageEnd ?? prev.pageEnd;
            stitchedPageBreaks += 1;
            idx += 1; // consume `next`
            continue;
          }
        }
      }

      // Case B: Mid-sentence paragraph continued directly onto next page
      if (
        prev &&
        next &&
        prev.kind === "paragraph" &&
        next.kind === "paragraph" &&
        !/[.!؟?:؛»"'\])]\s*$/.test(prev.text.trim())
      ) {
        prev.text = `${prev.text}\n${next.text}`;
        prev.endLine = next.endLine;
        prev.pageEnd = next.pageEnd ?? prev.pageEnd;
        stitchedPageBreaks += 1;
        idx += 1; // consume `next`
        continue;
      }

      // Keep page marker only if the document has no other non-page headings right after it
      if (next && next.kind === "heading" && !next.isPageMarker) {
        continue;
      }
    }

    stitched.push({
      kind: block.kind,
      headingLevel: block.headingLevel,
      text: block.text,
      startLine: block.startLine,
      endLine: block.endLine,
      pageStart: block.pageStart,
      pageEnd: block.pageEnd,
      tableDelimiter: block.tableDelimiter,
    });
  }

  return { blocks: stitched, stitchedPageBreaks };
}

function lexicalSimilarity(a: string, b: string): number {
  const tokA = new Set(
    (a.match(/[\p{L}\p{N}]{2,}/gu) ?? []).map((t) => t.toLowerCase())
  );
  const tokB = new Set(
    (b.match(/[\p{L}\p{N}]{2,}/gu) ?? []).map((t) => t.toLowerCase())
  );
  if (tokA.size === 0 || tokB.size === 0) return 0;
  let inter = 0;
  for (const t of tokA) {
    if (tokB.has(t)) inter += 1;
  }
  return inter / Math.sqrt(tokA.size * tokB.size);
}

/**
 * Splits a sequence of body blocks exceeding `parentMaxTokens` at the strongest
 * semantic-similarity valley (vector cosine if embeddings are provided, otherwise
 * lexical discourse shift) within `[0.45 * parentMaxTokens, parentMaxTokens]`.
 */
function splitOversizedParagraphBlocks(
  blocks: ParsedBlock[],
  parentMaxTokens: number
): ParsedBlock[] {
  const out: ParsedBlock[] = [];
  const maxSingleBlockTokens = Math.max(360, Math.floor(parentMaxTokens * 1.15));
  const subBlockTarget = Math.max(220, Math.floor(parentMaxTokens * 0.42));

  for (const block of blocks) {
    if (
      block.kind !== "paragraph" ||
      estimateMultilingualTokens(block.text) <= maxSingleBlockTokens
    ) {
      out.push(block);
      continue;
    }

    const sentences = block.text
      .split(/(?<=[.!؟?؛\n])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);
    if (sentences.length <= 1) {
      out.push(block);
      continue;
    }

    let acc: string[] = [];
    let accTokens = 0;
    for (const sentence of sentences) {
      const sTokens = estimateMultilingualTokens(sentence);
      if (acc.length > 0 && accTokens + sTokens > subBlockTarget) {
        out.push({
          ...block,
          text: acc.join(" "),
        });
        acc = [sentence];
        accTokens = sTokens;
      } else {
        acc.push(sentence);
        accTokens += sTokens;
      }
    }
    if (acc.length > 0) {
      out.push({
        ...block,
        text: acc.join(" "),
      });
    }
  }
  return out;
}

async function partitionBlocksBySemanticValleys(
  rawBlocks: ParsedBlock[],
  parentMaxTokens: number,
  enableSemanticSplit: boolean,
  embedParagraphs?: (paragraphs: string[]) => Promise<number[][] | null>
): Promise<{ groups: ParsedBlock[][]; semanticSplits: number }> {
  const blocks = splitOversizedParagraphBlocks(rawBlocks, parentMaxTokens);
  const totalTokens = blocks.reduce(
    (acc, b) => acc + estimateMultilingualTokens(b.text),
    0
  );
  if (blocks.length <= 1 || totalTokens <= parentMaxTokens) {
    return { groups: blocks.length > 0 ? [blocks] : [], semanticSplits: 0 };
  }

  let pairSims: number[] = [];
  if (enableSemanticSplit && blocks.length >= 3) {
    let vectors: number[][] | null = null;
    if (embedParagraphs && blocks.length <= 96) {
      try {
        vectors = await embedParagraphs(blocks.map((b) => b.text.slice(0, 1200)));
      } catch {
        vectors = null;
      }
    }
    for (let i = 0; i < blocks.length - 1; i += 1) {
      if (vectors && vectors.length === blocks.length) {
        pairSims.push(cosineSimilarity(vectors[i], vectors[i + 1]));
      } else {
        pairSims.push(lexicalSimilarity(blocks[i].text, blocks[i + 1].text));
      }
    }
  } else {
    pairSims = blocks.slice(0, -1).map(() => 0.5);
  }

  const groups: ParsedBlock[][] = [];
  let cursor = 0;
  let semanticSplits = 0;
  const minWindowTokens = Math.max(180, Math.floor(parentMaxTokens * 0.45));

  while (cursor < blocks.length) {
    let accTokens = 0;
    let maxReach = cursor;

    while (maxReach < blocks.length) {
      const bTokens = estimateMultilingualTokens(blocks[maxReach].text);
      if (maxReach > cursor && accTokens + bTokens > parentMaxTokens) {
        break;
      }
      accTokens += bTokens;
      maxReach += 1;
    }

    if (maxReach >= blocks.length) {
      groups.push(blocks.slice(cursor));
      break;
    }

    // Find deepest semantic valley inside [cursor..maxReach-1] once past minWindowTokens
    let bestSplitIdx = maxReach;
    let lowestSim = Number.POSITIVE_INFINITY;
    let runningTokens = 0;

    for (let k = cursor; k < maxReach; k += 1) {
      runningTokens += estimateMultilingualTokens(blocks[k].text);
      if (runningTokens >= minWindowTokens && k < blocks.length - 1) {
        const sim = pairSims[k] ?? 0.5;
        if (sim < lowestSim) {
          lowestSim = sim;
          bestSplitIdx = k + 1;
        }
      }
    }

    if (bestSplitIdx > cursor && bestSplitIdx < maxReach) {
      semanticSplits += 1;
    } else {
      bestSplitIdx = Math.max(cursor + 1, maxReach);
    }

    groups.push(blocks.slice(cursor, bestSplitIdx));
    cursor = bestSplitIdx;
  }

  return { groups, semanticSplits };
}

function buildPageLabel(
  startLine: number,
  endLine: number,
  pageStart?: number,
  pageEnd?: number
): string {
  const linePart =
    startLine === endLine ? `خط ${startLine}` : `خطوط ${startLine} تا ${endLine}`;
  if (pageStart && pageEnd && pageEnd !== pageStart) {
    return `صفحات ${pageStart} تا ${pageEnd} · ${linePart}`;
  }
  if (pageStart) {
    return `صفحه ${pageStart} · ${linePart}`;
  }
  return linePart;
}

/**
 * Single Unified Adaptive Hierarchical Chunker (`unified-v4-adaptive-hierarchical`):
 * - Short texts (<= childMaxTokens) collapse cleanly to 1 unified Parent=Child node.
 * - Medium & very long texts across ANY genre (finance, legal, health, narrative/stories, technical)
 *   are organized into Parent Sections (1,000–1,600 tokens) via layout stitching + structure-first
 *   breaks + semantic-valley splitting for heading-less prose, then subdivided into retrieval-optimal
 *   Child Chunks (240–360 tokens, 12% overlap) with zero character normalization.
 */
export async function chunkDocumentUnified(
  rawText: string,
  options: UnifiedChunkOptions
): Promise<UnifiedChunkResult> {
  if (!rawText || !rawText.trim()) {
    return {
      sections: [],
      chunks: [],
      policyVersion: UNIFIED_CHUNKING_POLICY_VERSION,
      stitchedPageBreaks: 0,
      semanticSplitsCount: 0,
    };
  }

  const parentMaxTokens = Math.max(400, Math.min(4000, options.parentMaxTokens ?? 1400));
  const childMaxTokens = Math.max(
    160,
    Math.min(1000, Math.floor(parentMaxTokens * 0.65), options.childMaxTokens ?? 340)
  );
  const overlapRatio = Math.min(0.2, Math.max(0.08, options.overlapRatio ?? 0.12));
  const minChunkChars = options.minChunkChars ?? 24;
  const enableSemanticSplit = options.enableSemanticBoundarySplit !== false;
  const docTitle = options.documentTitle?.trim() || "متن سند";

  const { blocks, stitchedPageBreaks } = parseAndStitchLayoutBlocks(rawText);
  const totalTokens = estimateMultilingualTokens(rawText);

  // Fast-path natural collapse for short documents (notes, FAQs, short stories)
  const shortCollapseCeiling = Math.max(400, childMaxTokens);
  if (totalTokens <= shortCollapseCeiling) {
    const trimmed = rawText.trim();
    const linesCount = Math.max(1, trimmed.split(/\r?\n/).length);
    const firstBlock = blocks[0];
    const lastBlock = blocks[blocks.length - 1];
    const hasTable = blocks.some((b) => b.kind === "table");
    const sectionTitle =
      firstBlock?.kind === "heading"
        ? firstBlock.text.replace(/^#{1,4}\s+/, "").trim() || docTitle
        : docTitle;
    const headingPath =
      sectionTitle === docTitle ? docTitle : `${docTitle} > ${sectionTitle}`;
    const pageStart = firstBlock?.pageStart;
    const pageEnd = lastBlock?.pageEnd ?? pageStart;
    const crossRefs = extractCrossReferences(trimmed);

    const sectionId = `${options.documentId}-sec-1`;
    const chunkId = `${options.documentId}-ch-1`;

    const childChunk: DocumentChunk = {
      id: chunkId,
      position: 0,
      parentSectionId: sectionId,
      section: sectionTitle,
      headingPath,
      pageLabel: buildPageLabel(1, linesCount, pageStart, pageEnd),
      startLine: 1,
      endLine: linesCount,
      pageStart,
      pageEnd,
      isTable: hasTable,
      crossReferences: crossRefs.length > 0 ? crossRefs : undefined,
      text: trimmed,
    };

    const parentSection: DocumentSection = {
      id: sectionId,
      documentId: options.documentId,
      position: 0,
      title: sectionTitle,
      headingPath,
      text: trimmed,
      startLine: 1,
      endLine: linesCount,
      pageStart,
      pageEnd,
      childChunkIds: [chunkId],
      isTableSection: hasTable,
      tokenEstimate: totalTokens,
      domains: ["general"],
      sectionSummary: `${docTitle} · ${sectionTitle}`,
      crossReferences: crossRefs.length > 0 ? crossRefs : undefined,
      extractionSource: "deterministic_fallback",
    };

    return {
      sections: [parentSection],
      chunks: [childChunk],
      policyVersion: UNIFIED_CHUNKING_POLICY_VERSION,
      stitchedPageBreaks,
      semanticSplitsCount: 0,
    };
  }

  // Group blocks into logical heading-bounded segments before parent partitioning
  interface HeadingSegment {
    title: string;
    headingPath: string;
    headingPrefixText: string;
    headingStartLine?: number;
    headingPageStart?: number;
    bodyBlocks: ParsedBlock[];
  }

  const headingStack: Array<{ level: number; label: string }> = [];
  const segments: HeadingSegment[] = [];

  const getHeadingPath = () =>
    headingStack.length === 0
      ? docTitle
      : [docTitle, ...headingStack.map((h) => h.label)].join(" > ");
  const getSectionTitle = () =>
    headingStack.length > 0 ? headingStack[headingStack.length - 1].label : docTitle;

  let activeSegment: HeadingSegment = {
    title: docTitle,
    headingPath: docTitle,
    headingPrefixText: "",
    bodyBlocks: [],
  };

  for (const block of blocks) {
    if (block.kind === "heading") {
      if (activeSegment.bodyBlocks.length > 0) {
        segments.push(activeSegment);
        activeSegment = {
          title: getSectionTitle(),
          headingPath: getHeadingPath(),
          headingPrefixText: "",
          bodyBlocks: [],
        };
      }
      const cleanLabel = block.text.replace(/^#{1,4}\s+/, "").trim();
      const level = block.headingLevel ?? 2;
      while (
        headingStack.length > 0 &&
        headingStack[headingStack.length - 1].level >= level
      ) {
        headingStack.pop();
      }
      headingStack.push({ level, label: cleanLabel });
      activeSegment.title = getSectionTitle();
      activeSegment.headingPath = getHeadingPath();
      activeSegment.headingPrefixText = activeSegment.headingPrefixText
        ? `${activeSegment.headingPrefixText}\n${block.text}`
        : block.text;
      activeSegment.headingStartLine =
        activeSegment.headingStartLine ?? block.startLine;
      activeSegment.headingPageStart =
        activeSegment.headingPageStart ?? block.pageStart;
      continue;
    }

    activeSegment.bodyBlocks.push(block);
  }

  if (activeSegment.bodyBlocks.length > 0 || activeSegment.headingPrefixText) {
    segments.push(activeSegment);
  }

  // Build Parent Sections from segments, applying semantic-valley splits when a segment exceeds parentMaxTokens
  interface DraftParent {
    title: string;
    headingPath: string;
    text: string;
    startLine: number;
    endLine: number;
    pageStart?: number;
    pageEnd?: number;
    isTableSection: boolean;
  }

  const draftParents: DraftParent[] = [];
  let semanticSplitsCount = 0;

  for (const seg of segments) {
    if (seg.bodyBlocks.length === 0) {
      if (seg.headingPrefixText.trim()) {
        draftParents.push({
          title: seg.title,
          headingPath: seg.headingPath,
          text: seg.headingPrefixText.trim(),
          startLine: seg.headingStartLine ?? 1,
          endLine: seg.headingStartLine ?? 1,
          pageStart: seg.headingPageStart,
          pageEnd: seg.headingPageStart,
          isTableSection: false,
        });
      }
      continue;
    }

    const prefixTokens = seg.headingPrefixText
      ? estimateMultilingualTokens(seg.headingPrefixText)
      : 0;
    const effectiveBudget = Math.max(360, parentMaxTokens - Math.min(180, prefixTokens));

    const { groups, semanticSplits } = await partitionBlocksBySemanticValleys(
      seg.bodyBlocks,
      effectiveBudget,
      enableSemanticSplit,
      options.embedParagraphs
    );
    semanticSplitsCount += semanticSplits;

    groups.forEach((grp, gIdx) => {
      const bodyText = grp.map((b) => b.text).join("\n\n").trim();
      const fullText =
        gIdx === 0 && seg.headingPrefixText
          ? `${seg.headingPrefixText}\n\n${bodyText}`.trim()
          : bodyText;
      const firstB = grp[0];
      const lastB = grp[grp.length - 1];
      const startLine =
        gIdx === 0 && seg.headingStartLine ? seg.headingStartLine : firstB.startLine;
      const endLine = lastB.endLine;
      const pageStart =
        gIdx === 0 && seg.headingPageStart
          ? seg.headingPageStart
          : firstB.pageStart;
      const pageEnd = lastB.pageEnd ?? firstB.pageEnd ?? pageStart;
      const isTableSection = grp.some((b) => b.kind === "table");
      const partLabel =
        groups.length > 1 ? `${seg.title} (بخش ${gIdx + 1} از ${groups.length})` : seg.title;

      draftParents.push({
        title: partLabel,
        headingPath:
          groups.length > 1 ? `${seg.headingPath} · بخش ${gIdx + 1}` : seg.headingPath,
        text: fullText,
        startLine,
        endLine,
        pageStart,
        pageEnd,
        isTableSection,
      });
    });
  }

  // Merge adjacent tiny non-table parent sections (< 120 tokens) sharing compatible boundaries
  const compactParents: DraftParent[] = [];
  for (const p of draftParents) {
    const prev = compactParents[compactParents.length - 1];
    if (
      prev &&
      !prev.isTableSection &&
      !p.isTableSection &&
      estimateMultilingualTokens(p.text) < 110 &&
      estimateMultilingualTokens(`${prev.text}\n\n${p.text}`) <= parentMaxTokens
    ) {
      prev.text = `${prev.text}\n\n${p.text}`;
      prev.endLine = p.endLine;
      prev.pageEnd = p.pageEnd ?? prev.pageEnd;
    } else {
      compactParents.push({ ...p });
    }
  }

  // Subdivide each Parent Section into retrieval-optimal Child Chunks
  const sections: DocumentSection[] = [];
  const chunks: DocumentChunk[] = [];
  let globalChunkPos = 0;

  for (let sIdx = 0; sIdx < compactParents.length; sIdx += 1) {
    const parent = compactParents[sIdx];
    const sectionId = `${options.documentId}-sec-${sIdx + 1}`;
    const parentTokens = estimateMultilingualTokens(parent.text);
    const parentCrossRefs = extractCrossReferences(parent.text);
    const childIds: string[] = [];

    // Keep compact parent as 1 child without unnecessary splitting
    if (parentTokens <= Math.round(childMaxTokens * 1.15)) {
      const chunkId = `${options.documentId}-ch-${globalChunkPos + 1}`;
      childIds.push(chunkId);
      chunks.push({
        id: chunkId,
        position: globalChunkPos,
        parentSectionId: sectionId,
        section: parent.title,
        headingPath: parent.headingPath,
        pageLabel: buildPageLabel(
          parent.startLine,
          parent.endLine,
          parent.pageStart,
          parent.pageEnd
        ),
        startLine: parent.startLine,
        endLine: parent.endLine,
        pageStart: parent.pageStart,
        pageEnd: parent.pageEnd,
        isTable: parent.isTableSection,
        crossReferences: parentCrossRefs.length > 0 ? parentCrossRefs : undefined,
        text: parent.text,
      });
      globalChunkPos += 1;
    } else {
      // Reuse battle-tested zero-norm structure/table/sentence splitter within this parent span
      const subChunks = chunkPersianDocument(parent.text, {
        documentId: `${options.documentId}-s${sIdx + 1}`,
        documentTitle: parent.title,
        maxTokens: childMaxTokens,
        overlapRatio,
        minChunkChars,
      });

      const parentLineCount = Math.max(1, parent.text.split("\n").length);
      const parentLineSpan = Math.max(0, parent.endLine - parent.startLine);

      for (const sub of subChunks) {
        const chunkId = `${options.documentId}-ch-${globalChunkPos + 1}`;
        childIds.push(chunkId);

        const relStartRatio = Math.max(
          0,
          Math.min(1, ((sub.startLine ?? 1) - 1) / Math.max(1, parentLineCount - 1))
        );
        const relEndRatio = Math.max(
          relStartRatio,
          Math.min(1, ((sub.endLine ?? parentLineCount) - 1) / Math.max(1, parentLineCount - 1))
        );
        const mappedStartLine =
          parent.startLine + Math.round(relStartRatio * parentLineSpan);
        const mappedEndLine = Math.max(
          mappedStartLine,
          Math.min(parent.endLine, parent.startLine + Math.round(relEndRatio * parentLineSpan))
        );

        let mappedPageStart = parent.pageStart;
        let mappedPageEnd = parent.pageEnd;
        if (
          parent.pageStart !== undefined &&
          parent.pageEnd !== undefined &&
          parent.pageEnd > parent.pageStart
        ) {
          const pageSpan = parent.pageEnd - parent.pageStart;
          mappedPageStart = parent.pageStart + Math.floor(relStartRatio * pageSpan);
          mappedPageEnd = Math.max(
            mappedPageStart,
            Math.min(parent.pageEnd, parent.pageStart + Math.round(relEndRatio * pageSpan))
          );
        }

        const subCrossRefs =
          sub.crossReferences && sub.crossReferences.length > 0
            ? sub.crossReferences
            : undefined;

        chunks.push({
          id: chunkId,
          position: globalChunkPos,
          parentSectionId: sectionId,
          section: parent.title,
          headingPath: parent.headingPath,
          pageLabel: buildPageLabel(
            mappedStartLine,
            mappedEndLine,
            mappedPageStart,
            mappedPageEnd
          ),
          startLine: mappedStartLine,
          endLine: mappedEndLine,
          pageStart: mappedPageStart,
          pageEnd: mappedPageEnd,
          isTable: sub.isTable ?? parent.isTableSection,
          crossReferences: subCrossRefs,
          text: sub.text,
        });
        globalChunkPos += 1;
      }
    }

    sections.push({
      id: sectionId,
      documentId: options.documentId,
      position: sIdx,
      title: parent.title,
      headingPath: parent.headingPath,
      text: parent.text,
      startLine: parent.startLine,
      endLine: parent.endLine,
      pageStart: parent.pageStart,
      pageEnd: parent.pageEnd,
      childChunkIds: childIds,
      isTableSection: parent.isTableSection,
      tokenEstimate: parentTokens,
      domains: ["general"],
      sectionSummary: `${docTitle} · ${parent.title}`,
      crossReferences: parentCrossRefs.length > 0 ? parentCrossRefs : undefined,
      extractionSource: "deterministic_fallback",
    });
  }

  return {
    sections,
    chunks,
    policyVersion: UNIFIED_CHUNKING_POLICY_VERSION,
    stitchedPageBreaks,
    semanticSplitsCount,
  };
}
