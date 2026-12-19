import JSZip from "jszip";

export interface ParsedXlsxSheet {
  name: string;
  matrix: string[][];
}

const MAX_SHEETS = 64;
const MAX_ZIP_ENTRIES = 500;
const MAX_XML_CHARS = 64 * 1024 * 1024; // 64 MB decompressed XML cap against ZIP bombs
const MAX_TOTAL_DECOMPRESSED_CHARS = 128 * 1024 * 1024;
const MAX_COLUMNS_PER_ROW = 256;

const EXCEL_BUILTIN_DATE_FMT_IDS = new Set([
  14, 15, 16, 17, 18, 19, 20, 21, 22, 45, 46, 47,
]);

function decodeXmlEntities(input: string): string {
  if (!input.includes("&") && !input.includes("_x")) return input;
  return input
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&#x([0-9a-fA-F]{1,6});/g, (full, hex: string) => {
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
    })
    .replace(/_x([0-9a-fA-F]{4})_/g, (full, hex: string) => {
      const cp = parseInt(hex, 16);
      return Number.isInteger(cp) && cp >= 0x20 && cp <= 0xffff
        ? String.fromCodePoint(cp)
        : full;
    });
}

function escapeXml(input: string): string {
  return input
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

function assertSafeXml(xml: string, label: string): void {
  if (xml.length > MAX_XML_CHARS) {
    throw new Error(`XML entry exceeds safe size limit: ${label}`);
  }
  // Reject DOCTYPE / ENTITY declarations to prevent XXE / entity-expansion bombs
  if (/<!(?:DOCTYPE|ENTITY)\b/i.test(xml.slice(0, 4096))) {
    throw new Error(`Unsafe XML declaration rejected in ${label}`);
  }
}

function parseAttributes(tagAttrs: string): Map<string, string> {
  const attrs = new Map<string, string>();
  const attrRe = /([A-Za-z0-9:_-]+)\s*=\s*(?:"([^"]*)"|'([^']*)')/g;
  let m: RegExpExecArray | null;
  while ((m = attrRe.exec(tagAttrs)) !== null) {
    attrs.set(m[1], decodeXmlEntities(m[2] ?? m[3] ?? ""));
  }
  return attrs;
}

function columnLettersToIndex(col: string): number {
  let idx = 0;
  for (let i = 0; i < col.length; i += 1) {
    const code = col.charCodeAt(i);
    if (code >= 65 && code <= 90) {
      idx = idx * 26 + (code - 64);
    } else if (code >= 97 && code <= 122) {
      idx = idx * 26 + (code - 96);
    }
  }
  return idx - 1;
}

function columnIndexToLetters(index: number): string {
  let n = index + 1;
  let out = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    out = String.fromCharCode(65 + rem) + out;
    n = Math.floor((n - 1) / 26);
  }
  return out;
}

function extractInlineText(xmlSnippet: string): string {
  const parts: string[] = [];
  const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
  let m: RegExpExecArray | null;
  while ((m = tRe.exec(xmlSnippet)) !== null) {
    parts.push(decodeXmlEntities(m[1]));
  }
  return parts.join("");
}

function parseSharedStrings(xml: string): string[] {
  assertSafeXml(xml, "xl/sharedStrings.xml");
  const strings: string[] = [];
  let pos = 0;
  while (true) {
    const start = xml.indexOf("<si", pos);
    if (start === -1) break;
    const openEnd = xml.indexOf(">", start);
    if (openEnd === -1) break;
    if (xml[openEnd - 1] === "/") {
      strings.push("");
      pos = openEnd + 1;
      continue;
    }
    const end = xml.indexOf("</si>", openEnd);
    if (end === -1) break;
    const inner = xml.slice(openEnd + 1, end);
    strings.push(extractInlineText(inner));
    pos = end + 5;
  }
  return strings;
}

function parseDateStyleIndices(stylesXml: string): Set<number> {
  assertSafeXml(stylesXml, "xl/styles.xml");
  const customDateFmtIds = new Set<number>();
  const numFmtRe = /<numFmt\b([^>]*?)\/>/g;
  let m: RegExpExecArray | null;
  while ((m = numFmtRe.exec(stylesXml)) !== null) {
    const attrs = parseAttributes(m[1]);
    const id = Number(attrs.get("numFmtId"));
    const code = (attrs.get("formatCode") ?? "").replace(/"[^"]*"/g, "");
    if (Number.isInteger(id) && /[ymd]/i.test(code) && !/\[Red\]|0\.00/i.test(code)) {
      customDateFmtIds.add(id);
    }
  }

  const dateStyles = new Set<number>();
  const cellXfsMatch = stylesXml.match(/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/);
  if (!cellXfsMatch) return dateStyles;
  const xfRe = /<xf\b([^>]*?)(?:\/>|>)/g;
  let idx = 0;
  while ((m = xfRe.exec(cellXfsMatch[1])) !== null) {
    const attrs = parseAttributes(m[1]);
    const numFmtId = Number(attrs.get("numFmtId"));
    if (EXCEL_BUILTIN_DATE_FMT_IDS.has(numFmtId) || customDateFmtIds.has(numFmtId)) {
      dateStyles.add(idx);
    }
    idx += 1;
  }
  return dateStyles;
}

function formatExcelSerialDate(serial: number, use1904DateSystem = false): string {
  if (!Number.isFinite(serial) || serial < 0 || serial > 2958465) {
    return String(serial);
  }
  const adjustedSerial = use1904DateSystem ? serial + 1462 : serial;
  const utcMs = Math.round((adjustedSerial - 25569) * 86400 * 1000);
  const d = new Date(utcMs);
  if (Number.isNaN(d.getTime())) return String(serial);
  const yyyy = d.getUTCFullYear();
  const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(d.getUTCDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

function parseWorksheetMatrix(
  xml: string,
  sharedStrings: string[],
  dateStyleIndices: Set<number>,
  use1904DateSystem = false
): string[][] {
  assertSafeXml(xml, "worksheet");
  const sheetDataStart = xml.indexOf("<sheetData");
  if (sheetDataStart === -1) return [];
  const sheetDataEnd = xml.indexOf("</sheetData>", sheetDataStart);
  const dataSlice =
    sheetDataEnd === -1
      ? xml.slice(sheetDataStart)
      : xml.slice(sheetDataStart, sheetDataEnd);

  const matrix: string[][] = [];
  let pos = 0;

  while (true) {
    const rowStart = dataSlice.indexOf("<row", pos);
    if (rowStart === -1) break;
    const rowOpenEnd = dataSlice.indexOf(">", rowStart);
    if (rowOpenEnd === -1) break;
    if (dataSlice[rowOpenEnd - 1] === "/") {
      pos = rowOpenEnd + 1;
      continue;
    }
    const rowEnd = dataSlice.indexOf("</row>", rowOpenEnd);
    if (rowEnd === -1) break;

    const rowBody = dataSlice.slice(rowOpenEnd + 1, rowEnd);
    const rowValues: string[] = [];
    let colCursor = 0;
    let cPos = 0;

    while (true) {
      const cStart = rowBody.indexOf("<c", cPos);
      if (cStart === -1) break;
      const nextChar = rowBody[cStart + 2];
      if (nextChar !== " " && nextChar !== ">" && nextChar !== "/") {
        cPos = cStart + 2;
        continue;
      }
      const cOpenEnd = rowBody.indexOf(">", cStart);
      if (cOpenEnd === -1) break;

      const isSelfClosing = rowBody[cOpenEnd - 1] === "/";
      const attrStr = rowBody.slice(cStart + 2, isSelfClosing ? cOpenEnd - 1 : cOpenEnd);
      const cEnd = isSelfClosing ? cOpenEnd + 1 : rowBody.indexOf("</c>", cOpenEnd);
      if (cEnd === -1) break;
      const cellInner = isSelfClosing ? "" : rowBody.slice(cOpenEnd + 1, cEnd);
      cPos = isSelfClosing ? cOpenEnd + 1 : cEnd + 4;

      const attrs = parseAttributes(attrStr);
      const ref = attrs.get("r");
      let colIdx = colCursor;
      if (ref) {
        const colMatch = ref.match(/^([A-Za-z]+)/);
        if (colMatch) {
          colIdx = columnLettersToIndex(colMatch[1]);
        }
      }
      if (colIdx < 0 || colIdx >= MAX_COLUMNS_PER_ROW) {
        colCursor += 1;
        continue;
      }
      colCursor = colIdx + 1;

      const cellType = attrs.get("t") ?? "";
      let value = "";

      if (cellType === "inlineStr") {
        value = extractInlineText(cellInner);
      } else {
        const vStart = cellInner.indexOf("<v");
        if (vStart !== -1) {
          const vOpenEnd = cellInner.indexOf(">", vStart);
          const vEnd = vOpenEnd !== -1 ? cellInner.indexOf("</v>", vOpenEnd) : -1;
          if (vOpenEnd !== -1 && vEnd !== -1) {
            const rawVal = decodeXmlEntities(cellInner.slice(vOpenEnd + 1, vEnd));
            if (cellType === "s") {
              const ssIdx = Number(rawVal);
              value =
                Number.isInteger(ssIdx) && ssIdx >= 0 && ssIdx < sharedStrings.length
                  ? sharedStrings[ssIdx]
                  : "";
            } else if (cellType === "b") {
              value = rawVal === "1" ? "TRUE" : "FALSE";
            } else if (cellType === "str" || cellType === "e") {
              value = rawVal;
            } else {
              const styleIdx = attrs.has("s") ? Number(attrs.get("s")) : -1;
              if (dateStyleIndices.has(styleIdx)) {
                value = formatExcelSerialDate(Number(rawVal), use1904DateSystem);
              } else {
                value = rawVal;
              }
            }
          }
        }
      }

      while (rowValues.length < colIdx) {
        rowValues.push("");
      }
      rowValues[colIdx] = value;
    }

    if (rowValues.some((v) => v.trim().length > 0)) {
      matrix.push(rowValues);
    }

    pos = rowEnd + 6;
  }

  return matrix;
}

function normalizeZipPath(target: string): string {
  if (!target || target.includes("\0") || target.includes("\\")) {
    throw new Error("Unsafe path in XLSX relationship target");
  }
  const cleaned = target.replace(/^\/+/, "");
  const segments = cleaned.split("/").filter(Boolean);
  if (segments.some((seg) => seg === "..")) {
    throw new Error("Path traversal rejected in XLSX relationship target");
  }
  const normalizedSegments = segments.filter((seg) => seg !== ".");
  const joined = normalizedSegments.join("/");
  if (!joined) {
    throw new Error("Empty path in XLSX relationship target");
  }
  if (joined.startsWith("xl/")) return joined;
  return `xl/${joined}`;
}

/**
 * Parses an OOXML `.xlsx` buffer safely using JSZip + linear XML parsing.
 * Immune to SheetJS prototype pollution & ReDoS CVEs, XXE declarations, path traversal, and ZIP bombs.
 */
export async function parseSafeXlsxBuffer(buffer: Buffer): Promise<ParsedXlsxSheet[]> {
  if (!Buffer.isBuffer(buffer) || buffer.byteLength < 4) {
    throw new Error("Empty or invalid XLSX buffer");
  }
  if (
    buffer[0] === 0xd0 &&
    buffer[1] === 0xcf &&
    buffer[2] === 0x11 &&
    buffer[3] === 0xe0
  ) {
    throw new Error(
      "قالب قدیمی اکسل (.xls باینری OLE2) پشتیبانی نمی‌شود؛ لطفاً فایل را با فرمت .xlsx ذخیره و دوباره بارگذاری کنید."
    );
  }
  if (buffer[0] !== 0x50 || buffer[1] !== 0x4b) {
    throw new Error("Unsupported legacy binary spreadsheet format; expected OOXML .xlsx");
  }

  const zip = await JSZip.loadAsync(buffer);
  const entryNames = Object.keys(zip.files);
  if (entryNames.length > MAX_ZIP_ENTRIES) {
    throw new Error("XLSX archive exceeded safe ZIP entry count limit");
  }
  let totalDecompressed = 0;

  const readZipText = async (path: string): Promise<string | null> => {
    const entry = zip.file(path);
    if (!entry) return null;
    const text = await entry.async("string");
    totalDecompressed += text.length;
    if (totalDecompressed > MAX_TOTAL_DECOMPRESSED_CHARS) {
      throw new Error("XLSX archive exceeded safe decompressed size limit");
    }
    return text;
  };

  const sharedStringsXml = await readZipText("xl/sharedStrings.xml");
  const sharedStrings = sharedStringsXml ? parseSharedStrings(sharedStringsXml) : [];

  const stylesXml = await readZipText("xl/styles.xml");
  const dateStyleIndices = stylesXml ? parseDateStyleIndices(stylesXml) : new Set<number>();

  const relMap = new Map<string, string>();
  const relsXml = await readZipText("xl/_rels/workbook.xml.rels");
  if (relsXml) {
    assertSafeXml(relsXml, "xl/_rels/workbook.xml.rels");
    const relRe = /<Relationship\b([^>]*?)\/>/g;
    let m: RegExpExecArray | null;
    while ((m = relRe.exec(relsXml)) !== null) {
      const attrs = parseAttributes(m[1]);
      const id = attrs.get("Id");
      const target = attrs.get("Target");
      if (id && target) {
        relMap.set(id, normalizeZipPath(target));
      }
    }
  }

  const sheetSpecs: Array<{ name: string; path: string }> = [];
  let use1904DateSystem = false;
  const workbookXml = await readZipText("xl/workbook.xml");
  if (workbookXml) {
    assertSafeXml(workbookXml, "xl/workbook.xml");
    const wbPrMatch = workbookXml.match(/<workbookPr\b([^>]*?)\/?>/);
    if (wbPrMatch) {
      const wbPrAttrs = parseAttributes(wbPrMatch[1]);
      const d1904 = wbPrAttrs.get("date1904");
      use1904DateSystem = d1904 === "1" || d1904 === "true";
    }
    const sheetRe = /<sheet\b([^>]*?)\/>/g;
    let m: RegExpExecArray | null;
    let idx = 1;
    while ((m = sheetRe.exec(workbookXml)) !== null && sheetSpecs.length < MAX_SHEETS) {
      const attrs = parseAttributes(m[1]);
      const name = attrs.get("name") || `Sheet${idx}`;
      const rId = attrs.get("r:id") || attrs.get("id");
      const targetPath = (rId && relMap.get(rId)) || `xl/worksheets/sheet${idx}.xml`;
      sheetSpecs.push({ name, path: targetPath });
      idx += 1;
    }
  }

  if (sheetSpecs.length === 0) {
    const fallbackPaths = Object.keys(zip.files)
      .filter((k) => /^xl\/worksheets\/sheet\d+\.xml$/i.test(k))
      .sort()
      .slice(0, MAX_SHEETS);
    fallbackPaths.forEach((path, i) => {
      sheetSpecs.push({ name: `Sheet${i + 1}`, path });
    });
  }

  const sheets: ParsedXlsxSheet[] = [];
  for (const spec of sheetSpecs) {
    const sheetXml = await readZipText(spec.path);
    if (!sheetXml) continue;
    const matrix = parseWorksheetMatrix(
      sheetXml,
      sharedStrings,
      dateStyleIndices,
      use1904DateSystem
    );
    sheets.push({ name: spec.name, matrix });
  }

  return sheets;
}

/**
 * Builds a valid OOXML `.xlsx` buffer from sheet matrices without depending on vulnerable packages.
 */
export async function buildSafeXlsxBuffer(
  sheets: Array<{ name: string; rows: unknown[][] }>
): Promise<Buffer> {
  const zip = new JSZip();

  const contentTypesOverrides = sheets
    .map(
      (_, i) =>
        `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`
    )
    .join("");

  zip.file(
    "[Content_Types].xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
      `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` +
      `<Default Extension="xml" ContentType="application/xml"/>` +
      `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` +
      contentTypesOverrides +
      `</Types>`
  );

  zip.file(
    "_rels/.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` +
      `</Relationships>`
  );

  const sheetTags = sheets
    .map(
      (s, i) =>
        `<sheet name="${escapeXml(s.name.slice(0, 31) || `Sheet${i + 1}`)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`
    )
    .join("");

  zip.file(
    "xl/workbook.xml",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` +
      `<sheets>${sheetTags}</sheets>` +
      `</workbook>`
  );

  const wbRels = sheets
    .map(
      (_, i) =>
        `<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`
    )
    .join("");

  zip.file(
    "xl/_rels/workbook.xml.rels",
    `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
      `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
      wbRels +
      `</Relationships>`
  );

  sheets.forEach((sheet, idx) => {
    const rowXmlParts: string[] = [];
    for (let r = 0; r < sheet.rows.length; r += 1) {
      const row = sheet.rows[r] ?? [];
      const cellParts: string[] = [];
      for (let c = 0; c < row.length; c += 1) {
        const val = row[c];
        if (val === null || val === undefined || val === "") continue;
        const ref = `${columnIndexToLetters(c)}${r + 1}`;
        if (typeof val === "number" && Number.isFinite(val)) {
          cellParts.push(`<c r="${ref}"><v>${val}</v></c>`);
        } else if (typeof val === "boolean") {
          cellParts.push(`<c r="${ref}" t="b"><v>${val ? 1 : 0}</v></c>`);
        } else {
          cellParts.push(
            `<c r="${ref}" t="inlineStr"><is><t>${escapeXml(String(val))}</t></is></c>`
          );
        }
      }
      rowXmlParts.push(`<row r="${r + 1}">${cellParts.join("")}</row>`);
    }

    zip.file(
      `xl/worksheets/sheet${idx + 1}.xml`,
      `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` +
        `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` +
        `<sheetData>${rowXmlParts.join("")}</sheetData>` +
        `</worksheet>`
    );
  });

  const out = await zip.generateAsync({ type: "nodebuffer", compression: "DEFLATE" });
  return Buffer.from(out);
}
