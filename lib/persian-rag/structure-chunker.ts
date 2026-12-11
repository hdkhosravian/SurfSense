import type { DocumentChunk } from "../types";

export const PERSIAN_CHUNKING_POLICY_VERSION = "persian-v2-zero-norm";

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
}

/**
 * Estimates multilingual token count without penalizing Persian with English BPE ratios.
 * Empirical average on modern multilingual tokenizers (Qwen3, BGE-M3, Gemini):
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
// Matches genuine Persian legal/medical structural headers (e.g., "ماده ۷ — ...", "تبصره ۱:",
// "فصل اول", "نتایج آزمایش:", "یافته‌های MRI:") while excluding normal prose sentences ending in `.` or `؟`.
const PERSIAN_STRUCTURAL_HEADER_RE =
  /^(?:(?:ماده|تبصره|بند|فصل|بخش|جدول)\s+(?:[۰-۹0-9]+|اول|دوم|سوم|چهارم|پنجم|الف|ب|ج|د)(?:[\s:–—-].{0,80})?|(?:نتایج آزمایش|شرح حال|یافته‌های|تشخیص|نسخه دارویی)(?:\s+[^\n.!؟]{1,60})?:?)$/;

function isPersianStructuralHeader(trimmed: string): boolean {
  if (trimmed.length > 96) return false;
  if (/[.!؟]$/.test(trimmed)) return false;
  return PERSIAN_STRUCTURAL_HEADER_RE.test(trimmed);
}

function isTableLine(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith("|") && (trimmed.match(/\|/g)?.length ?? 0) >= 2;
}

function isTableDividerLine(line: string): boolean {
  return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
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

    if (isTableLine(line)) {
      const start = i;
      const tableLines: string[] = [];
      while (i < lines.length && isTableLine(lines[i])) {
        tableLines.push(lines[i]);
        i += 1;
      }
      blocks.push({
        kind: "table",
        text: tableLines.join("\n"),
        startLine: start + 1,
        endLine: i,
      });
      continue;
    }

    // Check if a short standalone line is a Persian legal/medical section header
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

    // Collect contiguous paragraph lines until blank line, heading, or table
    const start = i;
    const paraLines: string[] = [];
    while (i < lines.length) {
      const cur = lines[i];
      const curTrim = cur.trim();
      if (!curTrim) break;
      if (i > start && (MARKDOWN_HEADING_RE.test(curTrim) || isTableLine(cur))) {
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

/** Splits an oversized Markdown table while repeating header + divider rows in every sub-chunk. */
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

  const hasHeader = rows.length >= 2 && isTableDividerLine(rows[1]);
  const headerRows = hasHeader ? [rows[0], rows[1]] : [];
  const dataRows = hasHeader ? rows.slice(2) : rows;
  const headerTokens = estimateMultilingualTokens(headerRows.join("\n"));

  const out: Array<{ text: string; startLine: number; endLine: number }> = [];
  let currentRows: string[] = [...headerRows];
  let currentStartOffset = 0;

  for (let idx = 0; idx < dataRows.length; idx += 1) {
    const row = dataRows[idx];
    const candidate = [...currentRows, row].join("\n");
    if (
      currentRows.length > headerRows.length &&
      estimateMultilingualTokens(candidate) > maxTokens &&
      headerTokens < maxTokens
    ) {
      out.push({
        text: currentRows.join("\n"),
        startLine: tableBlock.startLine + currentStartOffset,
        endLine: tableBlock.startLine + (hasHeader ? 2 : 0) + idx - 1,
      });
      currentRows = [...headerRows, row];
      currentStartOffset = (hasHeader ? 2 : 0) + idx;
    } else {
      currentRows.push(row);
    }
  }

  if (currentRows.length > headerRows.length || out.length === 0) {
    out.push({
      text: currentRows.join("\n"),
      startLine: tableBlock.startLine + currentStartOffset,
      endLine: tableBlock.endLine,
    });
  }
  return out;
}

/** Splits long prose at Persian/English sentence boundaries without mutating characters. */
function splitBySentenceBoundaries(text: string): string[] {
  const matches = text.match(/[^.!؟؛\n]+[.!؟؛\n]*/g);
  if (!matches) return [text];
  return matches.map((s) => s.trim()).filter(Boolean);
}

function splitOversizedText(
  text: string,
  maxTokens: number,
  overlapRatio: number
): string[] {
  if (estimateMultilingualTokens(text) <= maxTokens) {
    return [text];
  }

  const sentences = splitBySentenceBoundaries(text);
  const chunks: string[] = [];
  let current: string[] = [];

  for (const sentence of sentences) {
    // Handle a single giant sentence without punctuation by word boundary
    if (estimateMultilingualTokens(sentence) > maxTokens) {
      if (current.length > 0) {
        chunks.push(current.join(" "));
        current = [];
      }
      const words = sentence.split(/\s+/);
      let wordBuf: string[] = [];
      for (const word of words) {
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

    const candidate = [...current, sentence].join(" ");
    if (current.length > 0 && estimateMultilingualTokens(candidate) > maxTokens) {
      chunks.push(current.join(" "));
      // Carry 10-15% trailing sentences as overlap only if they fit alongside the next sentence
      const targetOverlapTokens = Math.max(20, Math.floor(maxTokens * overlapRatio));
      const overlapSentences: string[] = [];
      let accTokens = 0;
      for (let j = current.length - 1; j >= 0; j -= 1) {
        const sTokens = estimateMultilingualTokens(current[j]);
        if (accTokens + sTokens > targetOverlapTokens) {
          break;
        }
        const nextWithOverlap = [...overlapSentences, current[j], sentence].join(" ");
        if (estimateMultilingualTokens(nextWithOverlap) > maxTokens) {
          break;
        }
        overlapSentences.unshift(current[j]);
        accTokens += sTokens;
      }
      current = [...overlapSentences, sentence];
    } else {
      current.push(sentence);
    }
  }

  if (current.length > 0) {
    chunks.push(current.join(" "));
  }
  return chunks;
}

/**
 * Structure-aware Persian chunker with zero character normalization.
 * Preserves exact raw document text, Markdown tables (repeating headers on split),
 * heading breadcrumbs, legal clauses, medical sections, and exact line ranges.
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

  let bufferText = "";
  let bufferHasBody = false;
  let bufferStartLine = 1;
  let bufferEndLine = 1;
  let bufferSection = options.documentTitle;
  let bufferHeadingPath = options.documentTitle;

  const currentHeadingPath = () => {
    if (headingStack.length === 0) return options.documentTitle;
    return [options.documentTitle, ...headingStack.map((h) => h.label)].join(" > ");
  };

  const currentSection = () =>
    headingStack.length > 0
      ? headingStack[headingStack.length - 1].label
      : options.documentTitle;

  const flushBuffer = () => {
    const trimmed = bufferText.trim();
    if (!trimmed) {
      bufferText = "";
      bufferHasBody = false;
      return;
    }
    const parts = splitOversizedText(trimmed, maxTokens, overlapRatio);
    for (const part of parts) {
      draftChunks.push({
        section: bufferSection,
        headingPath: bufferHeadingPath,
        text: part,
        startLine: bufferStartLine,
        endLine: bufferEndLine,
        isTable: false,
      });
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
      // Combine consecutive headings (e.g., # Title followed by ## Section) instead of emitting orphan title chunks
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
      // Flush preceding prose only if adding the table would exceed budget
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

    // Paragraph block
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

  // Merge micro-fragments (< minChunkChars) into adjacent chunk so no orphaned headings remain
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

  return merged.map((chunk, idx) => ({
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
    text: chunk.text,
  }));
}
