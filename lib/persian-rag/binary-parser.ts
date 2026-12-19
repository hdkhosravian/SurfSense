import { deflateSync } from "node:zlib";
import JSZip from "jszip";
import mammoth from "mammoth";
import { isDangerousObjectKey, isSafeRasterImageMimeType } from "../security";
import type {
  DocumentFormat,
  ExtractedTable,
  ParseStrategy,
  PersianTriageReport,
  RagEndpointConfig,
} from "../types";
import { callConfiguredLlm, parseDocumentWithVisionLlm } from "./llm-client";
import { triagePersianDocument, triagePersianPages } from "./persian-triage";
import { parseSafeXlsxBuffer } from "./safe-xlsx";

export interface BinaryParseInput {
  fileName: string;
  mimeType?: string;
  format?: DocumentFormat;
  buffer: Buffer;
  documentId: string;
  documentTitle: string;
  visionParseLlm?: RagEndpointConfig;
  airGapped?: boolean;
  /** Maximum number of broken/scanned PDF pages to repair with Vision LLM per document (default 20). */
  maxVlmPages?: number;
}

export interface BinaryParseResult {
  format: DocumentFormat;
  rawText: string;
  parseStrategy: ParseStrategy;
  triage: PersianTriageReport;
  tables: ExtractedTable[];
  pageCount?: number;
  vlmPageNumbers?: number[];
  usedVlm: boolean;
}

export const MAX_ROWS_PER_TABLE = 25_000;

export function inferFormatFromFileName(
  fileName: string,
  mimeType?: string
): DocumentFormat {
  const lower = fileName.toLowerCase();
  if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) return "xlsx";
  if (lower.endsWith(".csv") || lower.endsWith(".tsv")) return "csv";
  if (lower.endsWith(".docx") || lower.endsWith(".doc")) return "docx";
  if (lower.endsWith(".pdf")) return "pdf";
  if (lower.endsWith(".md") || lower.endsWith(".markdown")) return "markdown";
  if (lower.endsWith(".pptx") || lower.endsWith(".ppt")) return "pptx";
  if (lower.endsWith(".epub")) return "epub";
  if (lower.endsWith(".html") || lower.endsWith(".htm")) return "web";
  if (/\.(mp3|wav|m4a|ogg|oga|flac|aac|opus|webm)$/.test(lower)) return "audio";
  if (/\.(png|jpe?g|webp|gif|bmp|tiff?)$/.test(lower)) return "image";
  if (mimeType?.includes("spreadsheet") || mimeType?.includes("excel")) return "xlsx";
  if (mimeType?.includes("csv") || mimeType?.includes("tab-separated")) return "csv";
  if (mimeType?.includes("wordprocessingml")) return "docx";
  if (mimeType?.includes("presentationml") || mimeType?.includes("powerpoint")) return "pptx";
  if (mimeType?.includes("epub+zip")) return "epub";
  if (mimeType?.includes("text/html")) return "web";
  if (mimeType?.includes("pdf")) return "pdf";
  if (mimeType?.startsWith("audio/")) return "audio";
  if (mimeType?.startsWith("image/")) return "image";
  return "note";
}

function detectCurrencyHint(text: string): string | undefined {
  if (/میلیون\s*ریال|میلیارد\s*ریال|هزار\s*ریال|ریال|\bIRR\b/i.test(text)) return "ریال";
  if (/میلیون\s*تومان|میلیارد\s*تومان|هزار\s*تومان|تومان|\bIRT\b/i.test(text)) return "تومان";
  if (/دلار|\bUSD\b|\$/i.test(text)) return "USD";
  if (/یورو|\bEUR\b|€/i.test(text)) return "EUR";
  return undefined;
}

function escapeMdCell(cell: string): string {
  return String(cell ?? "")
    .replace(/\r?\n/g, " ")
    .replace(/\|/g, "\\|")
    .trim();
}

function tableToMarkdown(
  headers: string[],
  rows: Record<string, string>[],
  title?: string,
  bannerLines?: string[]
): string {
  if (headers.length === 0) return "";
  const lines: string[] = [];
  if (title) lines.push(`## ${title}`);
  if (bannerLines && bannerLines.length > 0) {
    lines.push(bannerLines.join(" — "));
  }
  lines.push(`| ${headers.map(escapeMdCell).join(" | ")} |`);
  lines.push(`| ${headers.map(() => "---").join(" | ")} |`);
  for (const row of rows) {
    lines.push(
      `| ${headers.map((h) => escapeMdCell(row[h] ?? "")).join(" | ")} |`
    );
  }
  return lines.join("\n");
}

/** Deduplicates identical, empty, or unsafe prototype-polluting header cells without mutating Persian script. */
export function deduplicateHeaders(raw: unknown[]): string[] {
  const seen = new Map<string, number>();
  return raw.map((cell, idx) => {
    let base = String(cell ?? "").trim() || `ستون_${idx + 1}`;
    if (isDangerousObjectKey(base)) {
      base = `ستون_${base}`;
    }
    const count = (seen.get(base) ?? 0) + 1;
    seen.set(base, count);
    return count === 1 ? base : `${base}_${count}`;
  });
}

/**
 * Skips leading title/banner rows in Excel sheets (e.g. "صورت فروش پاییز ۱۴۰۳ — ارقام به میلیون ریال")
 * when row 0 has only 1 non-empty cell and a subsequent row within the first 6 rows has >= 2 columns.
 */
function findBestHeaderRowIndex(matrix: unknown[][]): {
  headerIdx: number;
  bannerLines: string[];
} {
  const nonEmptyCells = (row: unknown[] | undefined): string[] =>
    (row ?? []).map((c) => String(c ?? "").trim()).filter((c) => c.length > 0);

  const firstCells = nonEmptyCells(matrix[0]);
  if (firstCells.length >= 2) {
    return { headerIdx: 0, bannerLines: [] };
  }

  const scanLimit = Math.min(matrix.length, 6);
  for (let r = 1; r < scanLimit; r += 1) {
    const cells = nonEmptyCells(matrix[r]);
    if (cells.length >= 2) {
      const bannerLines: string[] = [];
      for (let b = 0; b < r; b += 1) {
        const bannerText = nonEmptyCells(matrix[b]).join(" — ");
        if (bannerText) bannerLines.push(bannerText);
      }
      return { headerIdx: r, bannerLines };
    }
  }
  return { headerIdx: 0, bannerLines: [] };
}

function detectDelimiterFromSample(cleaned: string): "," | ";" | "\t" {
  // Inspect up to the first 2 logical lines while ignoring quoted delimiters/newlines
  let inQuotes = false;
  let logicalLines = 0;
  let tabs = 0;
  let semis = 0;
  let commas = 0;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];
    if (inQuotes) {
      if (ch === '"' && next === '"') {
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      }
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
    } else if (ch === "\t") {
      tabs += 1;
    } else if (ch === ";") {
      semis += 1;
    } else if (ch === ",") {
      commas += 1;
    } else if (ch === "\n") {
      logicalLines += 1;
      if (logicalLines >= 2) break;
    }
  }

  if (tabs >= 1 && tabs >= commas && tabs >= semis) return "\t";
  if (semis > commas) return ";";
  return ",";
}

/** RFC-4180 aware CSV/TSV parser supporting Persian UTF-8 text, 2-column TSV, semicolon CSV, and quoted commas/newlines. */
export function parseDelimitedText(
  rawCsv: string
): {
  headers: string[];
  rows: Record<string, string>[];
  totalRowCount: number;
  truncatedRows: number;
} {
  const cleaned = rawCsv.replace(/^\uFEFF/, "");
  const delimiter = detectDelimiterFromSample(cleaned);

  const matrix: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < cleaned.length; i += 1) {
    const ch = cleaned[i];
    const next = cleaned[i + 1];

    if (inQuotes) {
      if (ch === '"' && next === '"') {
        cell += '"';
        i += 1;
      } else if (ch === '"') {
        inQuotes = false;
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\n") {
      row.push(cell.trim());
      if (row.some((c) => c.length > 0)) {
        matrix.push(row);
      }
      row = [];
      cell = "";
    } else if (ch !== "\r") {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    if (row.some((c) => c.length > 0)) {
      matrix.push(row);
    }
  }

  if (matrix.length === 0) {
    return { headers: [], rows: [], totalRowCount: 0, truncatedRows: 0 };
  }

  const headers = deduplicateHeaders(matrix[0]);
  const totalRowCount = Math.max(0, matrix.length - 1);
  const rows: Record<string, string>[] = [];
  for (let r = 1; r < matrix.length && rows.length < MAX_ROWS_PER_TABLE; r += 1) {
    const record: Record<string, string> = {};
    headers.forEach((h, cIdx) => {
      record[h] = matrix[r][cIdx] ?? "";
    });
    rows.push(record);
  }
  const truncatedRows = Math.max(0, totalRowCount - rows.length);
  return { headers, rows, totalRowCount, truncatedRows };
}

function decodeHtmlEntities(input: string): string {
  return input
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&#x([0-9a-f]{1,6});/gi, (full, hex: string) => {
      const cp = parseInt(hex, 16);
      return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff
        ? String.fromCodePoint(cp)
        : full;
    })
    .replace(/&#([0-9]{1,7});/g, (full, dec: string) => {
      const cp = parseInt(dec, 10);
      return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff
        ? String.fromCodePoint(cp)
        : full;
    });
}

function stripTags(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]+>/g, " "))
    .replace(/[ \t]+/g, " ")
    .trim();
}

/**
 * Converts Mammoth HTML output into structured Markdown + ExtractedTable records without mutating Persian text.
 * Uses placeholders for Markdown tables before stripping HTML tags so `< 5.7` and `> 200` clinical ranges are preserved intact.
 */
export function convertDocxHtmlToMarkdownAndTables(
  html: string,
  documentId: string,
  documentTitle: string
): { markdown: string; tables: ExtractedTable[] } {
  const tables: ExtractedTable[] = [];
  const tableMarkdowns: string[] = [];
  let tableIdx = 0;

  const withPlaceholders = html.replace(
    /<table[\s\S]*?<\/table>/gi,
    (tableHtml) => {
      const trMatches = tableHtml.match(/<tr[\s\S]*?<\/tr>/gi) ?? [];
      const matrix: string[][] = trMatches
        .map((tr) => {
          const cells = tr.match(/<(?:td|th)[\s\S]*?<\/(?:td|th)>/gi) ?? [];
          return cells.map((c) => stripTags(c));
        })
        .filter((row) => row.some((c) => c.length > 0));

      if (matrix.length === 0) return "";
      tableIdx += 1;
      const headers = deduplicateHeaders(matrix[0]);
      const allRows: Record<string, string>[] = matrix.slice(1).map((vals) => {
        const obj: Record<string, string> = {};
        headers.forEach((h, i) => {
          obj[h] = vals[i] ?? "";
        });
        return obj;
      });

      const keptRows = allRows.slice(0, MAX_ROWS_PER_TABLE);
      const truncatedRows = Math.max(0, allRows.length - keptRows.length);
      const tableTextSample = `${headers.join(" ")} ${keptRows
        .slice(0, 5)
        .map((r) => Object.values(r).join(" "))
        .join(" ")}`;

      tables.push({
        id: `${documentId}-tbl-${tableIdx}`,
        documentId,
        documentTitle,
        sheetName: `جدول ${tableIdx}`,
        headers,
        rows: keptRows,
        rowCount: allRows.length,
        truncatedRows: truncatedRows > 0 ? truncatedRows : undefined,
        currencyUnit: detectCurrencyHint(tableTextSample),
      });

      const placeholder = `@@LENZ_DOCX_TABLE_${tableIdx}@@`;
      tableMarkdowns.push(tableToMarkdown(headers, keptRows));
      return `\n\n${placeholder}\n\n`;
    }
  );

  let markdown = decodeHtmlEntities(
    withPlaceholders
      .replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, "\n# $1\n")
      .replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, "\n## $1\n")
      .replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, "\n### $1\n")
      .replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, "\n#### $1\n")
      .replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "\n- $1")
      .replace(/<br\s*\/?>/gi, "\n")
      .replace(/<\/p>/gi, "\n\n")
      .replace(/<[^>]+>/g, "")
  );

  tableMarkdowns.forEach((mdTable, idx) => {
    markdown = markdown.replace(`@@LENZ_DOCX_TABLE_${idx + 1}@@`, mdTable);
  });

  markdown = markdown.replace(/\n{3,}/g, "\n\n").trim();
  return { markdown, tables };
}

// Pure-Node PNG encoder for scanned PDF embedded images when native canvas is unavailable.
const CRC_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let n = 0; n < 256; n += 1) {
    let c = n;
    for (let k = 0; k < 8; k += 1) {
      c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    }
    table[n] = c >>> 0;
  }
  return table;
})();

function crc32(buf: Buffer): number {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i += 1) {
    c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, "ascii");
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodeRawPixelsToPngDataUrl(
  data: Uint8Array | Uint8ClampedArray,
  width: number,
  height: number,
  channels: number
): string | undefined {
  if (width <= 0 || height <= 0 || width * height > 25_000_000) return undefined;
  const colorType = channels === 1 ? 0 : channels === 4 ? 6 : 2;
  const bytesPerPixel = colorType === 0 ? 1 : colorType === 6 ? 4 : 3;
  const stride = width * bytesPerPixel;
  if (data.length < stride * height) return undefined;

  const raw = Buffer.alloc((stride + 1) * height);
  for (let y = 0; y < height; y += 1) {
    const rowStart = y * (stride + 1);
    raw[rowStart] = 0; // filter type None
    const srcStart = y * stride;
    for (let x = 0; x < stride; x += 1) {
      raw[rowStart + 1 + x] = data[srcStart + x];
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = colorType;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const idat = deflateSync(raw, { level: 6 });
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const png = Buffer.concat([
    sig,
    pngChunk("IHDR", ihdr),
    pngChunk("IDAT", idat),
    pngChunk("IEND", Buffer.alloc(0)),
  ]);
  return `data:image/png;base64,${png.toString("base64")}`;
}

async function extractPdfPageImageDataUrl(
  pdf: unknown,
  pageNumber: number,
  unpdfMod: Record<string, unknown>
): Promise<string | undefined> {
  // 1. Try full page rasterization if canvas support is available
  if (typeof unpdfMod.renderPageAsImage === "function") {
    try {
      const rendered = await (
        unpdfMod.renderPageAsImage as (
          doc: unknown,
          page: number,
          opts?: Record<string, unknown>
        ) => Promise<unknown>
      )(pdf, pageNumber, { scale: 1.5, toDataURL: true });
      if (typeof rendered === "string" && rendered.startsWith("data:image/")) {
        return rendered;
      }
      if (rendered instanceof ArrayBuffer) {
        return `data:image/png;base64,${Buffer.from(rendered).toString("base64")}`;
      }
    } catch {
      // Fall back to embedded image extraction (zero native canvas dependency)
    }
  }

  // 2. Fallback: extract largest embedded scanned image from PDF page and encode to PNG
  if (typeof unpdfMod.extractImages === "function") {
    try {
      const images = (await (
        unpdfMod.extractImages as (
          doc: unknown,
          page: number
        ) => Promise<
          Array<{
            data?: Uint8Array | Uint8ClampedArray;
            width?: number;
            height?: number;
            channels?: number;
          }>
        >
      )(pdf, pageNumber)) ?? [];

      const best = images
        .filter((img) => img.data && (img.width ?? 0) * (img.height ?? 0) >= 64)
        .sort((a, b) => (b.width ?? 0) * (b.height ?? 0) - (a.width ?? 0) * (a.height ?? 0))[0];

      if (best?.data && best.width && best.height) {
        return encodeRawPixelsToPngDataUrl(
          best.data,
          best.width,
          best.height,
          best.channels ?? 3
        );
      }
    } catch {
      return undefined;
    }
  }

  return undefined;
}

/**
 * Parses uploaded binary files natively on the server:
 * - Excel (.xlsx/.xls): full multi-sheet parsing with banner-row detection & formatted dates
 * - CSV/TSV: RFC-4180 parsing (comma/semicolon/tab, deduplicated headers)
 * - Word (.docx): native Mammoth HTML -> headings + paragraphs + ExtractedTable (clinical `<`/`>` safe)
 * - PDF (.pdf): page-by-page extraction via unpdf + per-page Persian BiDi/scan triage & VLM image repair
 * - Images: Vision LLM Markdown conversion when configured
 * - Markdown/Text: zero-mutation raw UTF-8 decode
 */
export async function parseBinaryDocument(
  input: BinaryParseInput
): Promise<BinaryParseResult> {
  const format = input.format ?? inferFormatFromFileName(input.fileName, input.mimeType);

  // 1. Excel workbooks (.xlsx) via hardened zero-CVE OOXML parser
  if (format === "xlsx") {
    let parsedSheets: Awaited<ReturnType<typeof parseSafeXlsxBuffer>>;
    try {
      parsedSheets = await parseSafeXlsxBuffer(input.buffer);
    } catch {
      throw new Error(
        `فایل اکسل «${input.fileName}» خراب، با قالب قدیمی یا رمزگذاری‌شده است و قابل خواندن نیست.`
      );
    }

    const tables: ExtractedTable[] = [];
    const mdSections: string[] = [];

    parsedSheets.forEach(({ name: sheetName, matrix }, sheetIdx) => {
      if (matrix.length === 0) return;

      const { headerIdx, bannerLines } = findBestHeaderRowIndex(matrix);
      const rawHeaders = deduplicateHeaders(matrix[headerIdx] ?? []);
      const rows: Record<string, string>[] = [];
      let totalNonEmptyRows = 0;

      for (let r = headerIdx + 1; r < matrix.length; r += 1) {
        const line = matrix[r] ?? [];
        if (!line.some((c) => String(c ?? "").trim().length > 0)) continue;
        totalNonEmptyRows += 1;
        if (rows.length < MAX_ROWS_PER_TABLE) {
          const record: Record<string, string> = {};
          rawHeaders.forEach((h, cIdx) => {
            if (!isDangerousObjectKey(h)) {
              record[h] = String(line[cIdx] ?? "").trim();
            }
          });
          rows.push(record);
        }
      }

      const truncatedRows = Math.max(0, totalNonEmptyRows - rows.length);
      const sample = `${sheetName} ${bannerLines.join(" ")} ${rawHeaders.join(" ")} ${rows
        .slice(0, 5)
        .map((r) => Object.values(r).join(" "))
        .join(" ")}`;

      tables.push({
        id: `${input.documentId}-sheet-${sheetIdx + 1}`,
        documentId: input.documentId,
        documentTitle: input.documentTitle,
        sheetName: bannerLines.length > 0 ? `${sheetName} — ${bannerLines[0]}` : sheetName,
        headers: rawHeaders,
        rows,
        rowCount: totalNonEmptyRows,
        truncatedRows: truncatedRows > 0 ? truncatedRows : undefined,
        currencyUnit: detectCurrencyHint(sample),
      });

      mdSections.push(
        tableToMarkdown(rawHeaders, rows.slice(0, 250), `شیت ${sheetName}`, bannerLines)
      );
    });

    const rawText = mdSections.join("\n\n").trim();
    const triage = triagePersianDocument(rawText, "xlsx");
    return {
      format: "xlsx",
      rawText,
      parseStrategy: "spreadsheet_native",
      triage: { ...triage, passed: true, score: Math.max(92, triage.score) },
      tables,
      usedVlm: false,
    };
  }

  // 2. CSV / TSV files
  if (format === "csv") {
    const rawCsv = input.buffer.toString("utf-8");
    const parsed = parseDelimitedText(rawCsv);
    const tables: ExtractedTable[] = [];
    let rawText = rawCsv;

    if (parsed.headers.length > 0) {
      const sample = `${parsed.headers.join(" ")} ${parsed.rows
        .slice(0, 5)
        .map((r) => Object.values(r).join(" "))
        .join(" ")}`;
      tables.push({
        id: `${input.documentId}-csv-1`,
        documentId: input.documentId,
        documentTitle: input.documentTitle,
        sheetName: input.documentTitle,
        headers: parsed.headers,
        rows: parsed.rows,
        rowCount: parsed.totalRowCount,
        truncatedRows: parsed.truncatedRows > 0 ? parsed.truncatedRows : undefined,
        currencyUnit: detectCurrencyHint(sample),
      });
      rawText = tableToMarkdown(
        parsed.headers,
        parsed.rows.slice(0, 250),
        input.documentTitle
      );
    }

    const triage = triagePersianDocument(rawText, "csv");
    return {
      format: "csv",
      rawText,
      parseStrategy: "spreadsheet_native",
      triage: { ...triage, passed: true, score: Math.max(92, triage.score) },
      tables,
      usedVlm: false,
    };
  }

  // 3. Word (.docx)
  if (format === "docx") {
    let html: string;
    try {
      const converted = await mammoth.convertToHtml({ buffer: input.buffer });
      html = converted.value;
    } catch {
      throw new Error(
        `فایل Word «${input.fileName}» خراب یا با قالب قدیمی (.doc) است و قابل پارس نیست.`
      );
    }
    const { markdown, tables } = convertDocxHtmlToMarkdownAndTables(
      html,
      input.documentId,
      input.documentTitle
    );
    const triage = triagePersianDocument(markdown, "docx");
    return {
      format: "docx",
      rawText: markdown,
      parseStrategy: "docx_native",
      triage,
      tables,
      usedVlm: false,
    };
  }

  // 4. PDF (.pdf) — page-by-page extraction + per-page Persian BiDi/scan triage + VLM image repair
  if (format === "pdf") {
    let unpdfMod: Record<string, unknown>;
    let pdf: unknown;
    let pageTexts: string[];
    try {
      unpdfMod = (await import("unpdf")) as unknown as Record<string, unknown>;
      const getDocumentProxy = unpdfMod.getDocumentProxy as (
        data: Uint8Array
      ) => Promise<unknown>;
      const extractText = unpdfMod.extractText as (
        doc: unknown,
        opts: { mergePages: boolean }
      ) => Promise<{ text: string | string[] }>;

      pdf = await getDocumentProxy(new Uint8Array(input.buffer));
      const extracted = await extractText(pdf, { mergePages: false });
      pageTexts = Array.isArray(extracted.text)
        ? extracted.text
        : [String(extracted.text ?? "")];
    } catch {
      throw new Error(
        `فایل PDF «${input.fileName}» آسیب‌دیده یا رمزگذاری‌شده است و قابل استخراج نیست.`
      );
    }

    const pageEntries = pageTexts.map((text, idx) => ({
      pageNumber: idx + 1,
      text: String(text ?? "").trim(),
    }));
    const pagesTriage = triagePersianPages(pageEntries);
    const maxVlmPages = Math.max(1, input.maxVlmPages ?? 20);

    const renderedPages: string[] = [];
    let usedVlm = false;
    let vlmRepairedCount = 0;
    let unrepairedVlmPages = 0;

    for (const entry of pageEntries) {
      const pageTriage = pagesTriage.pages[entry.pageNumber - 1];
      if (pageTriage?.needsVlm) {
        if (
          input.visionParseLlm?.enabled &&
          input.visionParseLlm.providerKind !== "disabled" &&
          vlmRepairedCount < maxVlmPages
        ) {
          const imageDataUrl = await extractPdfPageImageDataUrl(
            pdf,
            entry.pageNumber,
            unpdfMod
          );
          if (imageDataUrl || entry.text.length >= 4) {
            const repaired = await parseDocumentWithVisionLlm({
              rawBrokenText: entry.text || undefined,
              imageDataUrl,
              documentTitle: `${input.documentTitle} — صفحه ${entry.pageNumber}`,
              endpoint: input.visionParseLlm,
              airGapped: Boolean(input.airGapped),
            });
            if (repaired.usedVlm && repaired.markdown.trim().length > 0) {
              usedVlm = true;
              vlmRepairedCount += 1;
              renderedPages.push(`## صفحه ${entry.pageNumber}\n${repaired.markdown.trim()}`);
              continue;
            }
          }
        }
        unrepairedVlmPages += 1;
        renderedPages.push(
          `## صفحه ${entry.pageNumber} (هشدار لایه متنی / نیازمند VLM)\n${
            entry.text || "[صفحه تصویری یا اسکن‌شده بدون لایه متنی قابل‌خواندن]"
          }`
        );
      } else {
        renderedPages.push(`## صفحه ${entry.pageNumber}\n${entry.text}`);
      }
    }

    const rawText = renderedPages.join("\n\n").trim();
    const parseStrategy: ParseStrategy =
      pagesTriage.vlmPageNumbers.length === 0
        ? "text_layer"
        : pagesTriage.cleanPageNumbers.length > 0
          ? "hybrid_pdf_vlm"
          : "vlm_markdown";

    const extraReasons: string[] = [];
    if (vlmRepairedCount > 0) {
      extraReasons.push(`${vlmRepairedCount} صفحه معیوب/اسکن‌شده با Vision Parse LLM بازسازی شد.`);
    }
    if (unrepairedVlmPages > 0) {
      extraReasons.push(
        `${unrepairedVlmPages} صفحه اسکن‌شده یا معیوب بازسازی نشد؛ برای استخراج کامل، مدل Vision LLM را فعال یا سقف صفحات را بررسی کنید.`
      );
    }

    return {
      format: "pdf",
      rawText,
      parseStrategy,
      triage:
        usedVlm || extraReasons.length > 0
          ? {
              ...pagesTriage.overallReport,
              passed: unrepairedVlmPages === 0,
              score:
                unrepairedVlmPages === 0
                  ? Math.max(88, pagesTriage.overallReport.score)
                  : pagesTriage.overallReport.score,
              reasons: [...pagesTriage.overallReport.reasons, ...extraReasons],
            }
          : pagesTriage.overallReport,
      tables: [],
      pageCount: pageEntries.length,
      vlmPageNumbers: pagesTriage.vlmPageNumbers,
      usedVlm,
    };
  }

  // 5. Image files -> Vision LLM Markdown conversion
  if (format === "image") {
    const safeMime = isSafeRasterImageMimeType(input.mimeType)
      ? input.mimeType.trim().toLowerCase()
      : "image/png";
    const base64DataUrl = `data:${safeMime};base64,${input.buffer.toString("base64")}`;
    let extractedMarkdown = "";
    let usedVlm = false;

    if (
      input.visionParseLlm?.enabled &&
      input.visionParseLlm.providerKind !== "disabled"
    ) {
      const vlmRes = await callConfiguredLlm({
        endpoint: input.visionParseLlm,
        systemPrompt:
          "تمام متن فارسی و انگلیسی و جداول تصویر سند را دقیقاً با حفظ اعداد، دوزها، مبالغ و تاریخ‌های شمسی به Markdown تمیز تبدیل کن. هیچ عددی را تغییر نده.",
        userPrompt: `تصویر سند «${input.documentTitle}» را دقیق استخراج کن.`,
        imageDataUrl: base64DataUrl,
        airGapped: Boolean(input.airGapped),
        maxOutputTokens: 2048,
        timeoutMs: 20_000,
      });
      if (vlmRes?.text?.trim()) {
        extractedMarkdown = vlmRes.text.trim();
        usedVlm = true;
      }
    }

    const triage = triagePersianDocument(extractedMarkdown, "image", {
      hasImageAttachment: !usedVlm,
    });
    return {
      format: "image",
      rawText:
        extractedMarkdown ||
        `[سند تصویری: ${input.documentTitle} — برای استخراج خودکار، مدل Vision Parse LLM را در تنظیمات فعال کنید.]`,
      parseStrategy: "vlm_markdown",
      triage: usedVlm
        ? {
            ...triage,
            passed: true,
            score: 88,
            reasons: ["استخراج ساختاریافته توسط Vision LLM انجام شد."],
          }
        : triage,
      tables: [],
      usedVlm,
    };
  }

  // 6. PowerPoint (.pptx) via hardened JSZip XML slide + speaker-notes extractor
  if (format === "pptx") {
    if (
      input.buffer.byteLength >= 4 &&
      input.buffer[0] === 0xd0 &&
      input.buffer[1] === 0xcf &&
      input.buffer[2] === 0x11 &&
      input.buffer[3] === 0xe0
    ) {
      throw new Error(
        `قالب قدیمی پاورپوینت (.ppt) برای «${input.fileName}» پشتیبانی نمی‌شود؛ لطفاً با فرمت .pptx ذخیره کنید.`
      );
    }
    if (input.buffer.byteLength < 4 || input.buffer[0] !== 0x50 || input.buffer[1] !== 0x4b) {
      throw new Error(`فایل ارائه «${input.fileName}» فرمت معتبر .pptx ندارد.`);
    }
    const zip = await JSZip.loadAsync(input.buffer);
    const entryNames = Object.keys(zip.files);
    if (entryNames.length > 1000) {
      throw new Error(`فایل ارائه «${input.fileName}» از سقف امنیتی تعداد اجزای آرشیو فراتر رفته است.`);
    }
    const slidePaths = entryNames
      .filter((name) => /^ppt\/slides\/slide\d+\.xml$/i.test(name))
      .sort((a, b) => {
        const na = Number(a.match(/slide(\d+)\.xml$/i)?.[1] ?? 0);
        const nb = Number(b.match(/slide(\d+)\.xml$/i)?.[1] ?? 0);
        return na - nb;
      })
      .slice(0, 300);

    if (slidePaths.length === 0) {
      throw new Error(`هیچ اسلاید متنی معتبری در فایل «${input.fileName}» یافت نشد.`);
    }

    const extractDrawingMlParagraphs = (xml: string): string => {
      if (/<!(?:DOCTYPE|ENTITY)\b/i.test(xml.slice(0, 4096))) {
        throw new Error("ساختار XML ناامن در فایل ارائه رد شد.");
      }
      const paragraphs: string[] = [];
      const pRe = /<a:p\b[^>]*>([\s\S]*?)<\/a:p>/g;
      let pm: RegExpExecArray | null;
      while ((pm = pRe.exec(xml)) !== null) {
        const runs: string[] = [];
        const tRe = /<a:t\b[^>]*>([\s\S]*?)<\/a:t>/g;
        let tm: RegExpExecArray | null;
        while ((tm = tRe.exec(pm[1])) !== null) {
          runs.push(decodeHtmlEntities(tm[1]));
        }
        const line = runs.join("").trim();
        if (line) paragraphs.push(line);
      }
      return paragraphs.join("\n");
    };

    const slideBlocks: string[] = [];
    for (const slidePath of slidePaths) {
      const slideNum = Number(slidePath.match(/slide(\d+)\.xml$/i)?.[1] ?? 0);
      const slideXml = await zip.file(slidePath)?.async("string");
      if (!slideXml) continue;
      const body = extractDrawingMlParagraphs(slideXml);
      const notesPath = `ppt/notesSlides/notesSlide${slideNum}.xml`;
      const notesXml = await zip.file(notesPath)?.async("string");
      const notes = notesXml ? extractDrawingMlParagraphs(notesXml) : "";
      if (body || notes) {
        const parts = [`## اسلاید ${slideNum}`];
        if (body) parts.push(body);
        if (notes) parts.push(`یادداشت ارائه‌دهنده:\n${notes}`);
        slideBlocks.push(parts.join("\n"));
      }
    }

    const rawText = slideBlocks.join("\n\n").trim();
    if (!rawText) {
      throw new Error(`اسلایدهای فایل «${input.fileName}» فاقد متن قابل استخراج هستند.`);
    }
    const triage = triagePersianDocument(rawText, "pptx");
    return {
      format: "pptx",
      rawText,
      parseStrategy: "text_layer",
      triage: { ...triage, passed: true, score: Math.max(88, triage.score) },
      tables: [],
      pageCount: slidePaths.length,
      usedVlm: false,
    };
  }

  // 7. EPUB eBooks (.epub) via hardened JSZip XHTML/spine extractor
  if (format === "epub") {
    if (input.buffer.byteLength < 4 || input.buffer[0] !== 0x50 || input.buffer[1] !== 0x4b) {
      throw new Error(`فایل EPUB «${input.fileName}» فرمت معتبر ندارد.`);
    }
    const zip = await JSZip.loadAsync(input.buffer);
    const entryNames = Object.keys(zip.files);
    if (entryNames.length > 1500) {
      throw new Error(`فایل EPUB «${input.fileName}» از سقف امنیتی تعداد فایل‌های داخلی فراتر است.`);
    }
    const htmlEntries = entryNames
      .filter((name) => /\.(?:xhtml|html|htm)$/i.test(name) && !/toc|nav/i.test(name))
      .sort()
      .slice(0, 200);
    const chapterParts: string[] = [];
    const tables: ExtractedTable[] = [];
    for (const entryPath of htmlEntries) {
      const html = await zip.file(entryPath)?.async("string");
      if (!html) continue;
      const cleanedHtml = html
        .replace(/<script[\s\S]*?<\/script>/gi, "")
        .replace(/<style[\s\S]*?<\/style>/gi, "");
      const converted = convertDocxHtmlToMarkdownAndTables(
        cleanedHtml,
        `${input.documentId}-${chapterParts.length + 1}`,
        input.documentTitle
      );
      if (converted.markdown.trim()) {
        chapterParts.push(converted.markdown.trim());
      }
      if (converted.tables.length > 0) {
        tables.push(...converted.tables);
      }
    }
    const rawText = chapterParts.join("\n\n").trim();
    if (!rawText) {
      throw new Error(`هیچ متن قابل خواندنی در فایل EPUB «${input.fileName}» یافت نشد.`);
    }
    const triage = triagePersianDocument(rawText, "epub");
    return {
      format: "epub",
      rawText,
      parseStrategy: "text_layer",
      triage: { ...triage, passed: true, score: Math.max(88, triage.score) },
      tables,
      usedVlm: false,
    };
  }

  // 8. HTML documents (.html / .htm)
  if (
    format === "web" &&
    (/\.(?:html?)$/i.test(input.fileName) || input.mimeType?.includes("text/html"))
  ) {
    const rawHtml = input.buffer.toString("utf-8").replace(/^\uFEFF/, "");
    const cleanedHtml = rawHtml
      .replace(/<script[\s\S]*?<\/script>/gi, "")
      .replace(/<style[\s\S]*?<\/style>/gi, "")
      .replace(/<noscript[\s\S]*?<\/noscript>/gi, "");
    const { markdown, tables } = convertDocxHtmlToMarkdownAndTables(
      cleanedHtml,
      input.documentId,
      input.documentTitle
    );
    const triage = triagePersianDocument(markdown, "web");
    return {
      format: "web",
      rawText: markdown,
      parseStrategy: "text_layer",
      triage,
      tables,
      usedVlm: false,
    };
  }

  // 9. Audio files — reject cleanly instead of decoding MP3/WAV binary bytes as UTF-8
  if (format === "audio") {
    throw new Error(
      `پردازش مستقیم فایل صوتی «${input.fileName}» نیازمند سرویس رونویسی صوت (ASR/Whisper) است و به‌صورت باینری خام قابل نمایه‌سازی نیست.`
    );
  }

  // 10. Plain text / Markdown / Note — reject binary files with NUL bytes or OLE2/ZIP headers
  const sampleSlice = input.buffer.subarray(0, Math.min(input.buffer.byteLength, 2048));
  if (sampleSlice.includes(0x00)) {
    throw new Error(
      `فرمت باینری فایل «${input.fileName}» برای استخراج متن پشتیبانی نمی‌شود. از فرمت‌های PDF، DOCX، XLSX، PPTX، EPUB، CSV، HTML، Markdown یا TXT استفاده کنید.`
    );
  }

  const rawText = input.buffer.toString("utf-8").replace(/^\uFEFF/, "");
  const triage = triagePersianDocument(rawText, format);
  return {
    format,
    rawText,
    parseStrategy: "text_layer",
    triage,
    tables: [],
    usedVlm: false,
  };
}
