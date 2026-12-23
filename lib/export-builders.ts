import JSZip from "jszip";

function escapeXml(text: string): string {
  return String(text ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
function columnIndexToLetter(index: number): string {
  let n = index + 1;
  let result = "";
  while (n > 0) {
    const rem = (n - 1) % 26;
    result = String.fromCharCode(65 + rem) + result;
    n = Math.floor((n - 1) / 26);
  }
  return result;
}

export interface DocxParagraphSpec {
  text: string;
  headingLevel?: 1 | 2 | 3;
  bold?: boolean;
  muted?: boolean;
}

/**
 * Builds a valid OOXML (.docx) archive with RTL/BiDi paragraph properties so
 * Microsoft Word and LibreOffice open Persian/English documents cleanly.
 */
export async function buildDocxBytes(
  title: string,
  paragraphs: Array<string | DocxParagraphSpec>
): Promise<Uint8Array> {
  const zip = new JSZip();

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

  const docRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="Vazirmatn" w:hAnsi="Vazirmatn" w:cs="Vazirmatn"/>
        <w:sz w:val="22"/>
        <w:szCs w:val="22"/>
        <w:rtl/>
      </w:rPr>
    </w:rPrDefault>
    <w:pPrDefault>
      <w:pPr>
        <w:bidi/>
        <w:jc w:val="right"/>
        <w:spacing w:after="140" w:line="320" w:lineRule="auto"/>
      </w:pPr>
    </w:pPrDefault>
  </w:docDefaults>
</w:styles>`;

  const normalized: DocxParagraphSpec[] = [
    { text: title.trim() || "سند خروجی", headingLevel: 1, bold: true },
    ...paragraphs.flatMap((item): DocxParagraphSpec[] => {
      if (typeof item === "string") {
        return item
          .split(/\r?\n/)
          .map((line) => line.trim())
          .filter(Boolean)
          .map((line) => {
            if (line.startsWith("### ")) {
              return { text: line.slice(4).trim(), headingLevel: 3, bold: true };
            }
            if (line.startsWith("## ")) {
              return { text: line.slice(3).trim(), headingLevel: 2, bold: true };
            }
            if (line.startsWith("# ")) {
              return { text: line.slice(2).trim(), headingLevel: 1, bold: true };
            }
            return { text: line };
          });
      }
      return item.text.trim() ? [item] : [];
    }),
  ];

  const bodyParagraphsXml = normalized
    .map((p) => {
      const sizeVal =
        p.headingLevel === 1
          ? "34"
          : p.headingLevel === 2
            ? "28"
            : p.headingLevel === 3
              ? "24"
              : "22";
      const boldXml = p.bold || p.headingLevel ? "<w:b/><w:bCs/>" : "";
      const colorXml = p.muted ? '<w:color w:val="555555"/>' : "";
      return `<w:p>
        <w:pPr>
          <w:bidi/>
          <w:jc w:val="right"/>
          <w:spacing w:before="${p.headingLevel ? "200" : "40"}" w:after="${p.headingLevel ? "120" : "120"}" w:line="320" w:lineRule="auto"/>
        </w:pPr>
        <w:r>
          <w:rPr>
            <w:rFonts w:ascii="Vazirmatn" w:hAnsi="Vazirmatn" w:cs="Vazirmatn"/>
            ${boldXml}
            ${colorXml}
            <w:sz w:val="${sizeVal}"/>
            <w:szCs w:val="${sizeVal}"/>
            <w:rtl/>
          </w:rPr>
          <w:t xml:space="preserve">${escapeXml(p.text)}</w:t>
        </w:r>
      </w:p>`;
    })
    .join("\n");

  const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:body>
    ${bodyParagraphsXml}
    <w:sectPr>
      <w:bidi/>
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>`;

  zip.file("[Content_Types].xml", contentTypesXml);
  zip.file("_rels/.rels", rootRelsXml);
  zip.file("word/_rels/document.xml.rels", docRelsXml);
  zip.file("word/styles.xml", stylesXml);
  zip.file("word/document.xml", documentXml);

  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

export async function buildDocxBlob(
  title: string,
  paragraphs: Array<string | DocxParagraphSpec>
): Promise<Blob> {
  const bytes = await buildDocxBytes(title, paragraphs);
  return new Blob([bytes as unknown as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  });
}

/**
 * Builds a valid OOXML (.xlsx) workbook with RTL sheet view and inline strings
 * compatible with Excel, LibreOffice Calc, and Google Sheets.
 */
export async function buildXlsxBytes(
  sheetName: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): Promise<Uint8Array> {
  const zip = new JSZip();
  const safeSheetName =
    sheetName.replace(/[\\/*?:[\]]/g, " ").trim().slice(0, 31) || "Sheet1";

  const contentTypesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>
  <Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>
  <Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>
</Types>`;

  const rootRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>
</Relationships>`;

  const workbookRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>
  <Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
</Relationships>`;

  const workbookXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <sheets>
    <sheet name="${escapeXml(safeSheetName)}" sheetId="1" r:id="rId1"/>
  </sheets>
</workbook>`;

  const stylesXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <fonts count="2">
    <font><sz val="11"/><name val="Vazirmatn"/></font>
    <font><b/><sz val="11"/><name val="Vazirmatn"/></font>
  </fonts>
  <fills count="2">
    <fill><patternFill patternType="none"/></fill>
    <fill><patternFill patternType="solid"><fgColor rgb="FFEAF2EF"/></patternFill></fill>
  </fills>
  <borders count="1"><border/></borders>
  <cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>
  <cellXfs count="2">
    <xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"><alignment horizontal="right" wrapText="1"/></xf>
    <xf numFmtId="0" fontId="1" fillId="1" borderId="0" xfId="0"><alignment horizontal="right" wrapText="1"/></xf>
  </cellXfs>
</styleSheet>`;

  const allRows: Array<{
    isHeader: boolean;
    cells: Array<string | number | boolean | null | undefined>;
  }> = [
    { isHeader: true, cells: headers },
    ...rows.map((cells) => ({ isHeader: false, cells })),
  ];

  const sheetRowsXml = allRows
    .map((rowObj, rowIdx) => {
      const rNum = rowIdx + 1;
      const styleIdx = rowObj.isHeader ? 1 : 0;
      const cellsXml = rowObj.cells
        .map((cell, colIdx) => {
          const ref = `${columnIndexToLetter(colIdx)}${rNum}`;
          if (typeof cell === "number" && Number.isFinite(cell)) {
            return `<c r="${ref}" s="${styleIdx}"><v>${cell}</v></c>`;
          }
          const strVal = cell === null || cell === undefined ? "" : String(cell);
          // Guard against Excel formula injection on string cells
          const safeStr = /^[=+\-@\t\r]/.test(strVal) ? `'${strVal}` : strVal;
          return `<c r="${ref}" t="inlineStr" s="${styleIdx}"><is><t xml:space="preserve">${escapeXml(safeStr)}</t></is></c>`;
        })
        .join("");
      return `<row r="${rNum}">${cellsXml}</row>`;
    })
    .join("\n");

  const worksheetXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
  <sheetViews>
    <sheetView rightToLeft="1" workbookViewId="0"/>
  </sheetViews>
  <sheetData>
    ${sheetRowsXml}
  </sheetData>
</worksheet>`;

  zip.file("[Content_Types].xml", contentTypesXml);
  zip.file("_rels/.rels", rootRelsXml);
  zip.file("xl/_rels/workbook.xml.rels", workbookRelsXml);
  zip.file("xl/workbook.xml", workbookXml);
  zip.file("xl/styles.xml", stylesXml);
  zip.file("xl/worksheets/sheet1.xml", worksheetXml);

  return zip.generateAsync({ type: "uint8array", compression: "DEFLATE" });
}

export async function buildXlsxBlob(
  sheetName: string,
  headers: string[],
  rows: Array<Array<string | number | boolean | null | undefined>>
): Promise<Blob> {
  const bytes = await buildXlsxBytes(sheetName, headers, rows);
  return new Blob([bytes as unknown as BlobPart], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
}