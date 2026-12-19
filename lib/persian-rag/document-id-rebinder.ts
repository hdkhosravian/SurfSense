import type { SourceDocument } from "../types";

export interface RebindDocumentIdsOptions {
  /**
   * Optional unique prefix for remapping every section, chunk, table, and fact ID
   * (used when cloning/promoting a document into another container or shared session).
   */
  idPrefix?: string;
  /** Optional title override synchronized onto tables and facts. */
  titleOverride?: string;
}

/**
 * Rebinds a SourceDocument's top-level `id` and keeps all child foreign keys
 * (`sections[].documentId`, `sections[].childChunkIds`, `chunks[].parentSectionId`,
 * `extractedTables[].documentId`, `extractedTables[].parentSectionId`, `extractedFacts[].documentId`)
 * 100% referentially intact without ever mutating raw text.
 */
export function rebindDocumentIds(
  doc: SourceDocument,
  targetDocId: string,
  options: RebindDocumentIdsOptions = {}
): SourceDocument {
  const { idPrefix, titleOverride } = options;
  const resolvedTitle = titleOverride ?? doc.title;

  if (!idPrefix) {
    return {
      ...doc,
      id: targetDocId,
      title: resolvedTitle,
      sections: doc.sections?.map((sec) => ({
        ...sec,
        documentId: targetDocId,
      })),
      extractedTables: doc.extractedTables?.map((tbl) => ({
        ...tbl,
        documentId: targetDocId,
        documentTitle: resolvedTitle,
      })),
      extractedFacts: doc.extractedFacts?.map((fact) => ({
        ...fact,
        documentId: targetDocId,
        documentTitle: resolvedTitle,
      })),
    };
  }

  const sectionIdMap = new Map<string, string>();
  (doc.sections ?? []).forEach((sec, idx) => {
    sectionIdMap.set(sec.id, `${idPrefix}_sec_${idx + 1}`);
  });

  const chunkIdMap = new Map<string, string>();
  const remappedChunks = doc.chunks.map((ch, idx) => {
    const nextChunkId = `${idPrefix}_c_${idx + 1}`;
    chunkIdMap.set(ch.id, nextChunkId);
    const mappedParentId = ch.parentSectionId
      ? sectionIdMap.get(ch.parentSectionId) ?? ch.parentSectionId
      : undefined;
    return {
      ...ch,
      id: nextChunkId,
      position: ch.position ?? idx,
      parentSectionId: mappedParentId,
    };
  });

  const remappedSections = doc.sections?.map((sec, idx) => ({
    ...sec,
    id: sectionIdMap.get(sec.id) ?? `${idPrefix}_sec_${idx + 1}`,
    documentId: targetDocId,
    childChunkIds: sec.childChunkIds.map((cid) => chunkIdMap.get(cid) ?? cid),
  }));

  const remappedTables = doc.extractedTables?.map((tbl, idx) => ({
    ...tbl,
    id: `${idPrefix}_t_${idx + 1}`,
    documentId: targetDocId,
    documentTitle: resolvedTitle,
    parentSectionId: tbl.parentSectionId
      ? sectionIdMap.get(tbl.parentSectionId) ?? tbl.parentSectionId
      : undefined,
  }));

  const remappedFacts = doc.extractedFacts?.map((fact, idx) => ({
    ...fact,
    id: `${idPrefix}_f_${idx + 1}`,
    documentId: targetDocId,
    documentTitle: resolvedTitle,
  }));

  return {
    ...doc,
    id: targetDocId,
    title: resolvedTitle,
    sections: remappedSections,
    chunks: remappedChunks,
    extractedTables: remappedTables,
    extractedFacts: remappedFacts,
  };
}

/**
 * Reconstructs the complete verbatim text of a document from its ordered parent sections
 * (preferred, overlap-free) or ordered chunks, avoiding single-chunk truncation on edit/reindex.
 */
export function reconstructDocumentFullText(doc: SourceDocument): string {
  if (doc.sections && doc.sections.length > 0) {
    const ordered = [...doc.sections].sort(
      (a, b) => (a.position ?? 0) - (b.position ?? 0)
    );
    const joined = ordered
      .map((s) => s.text)
      .filter((t) => Boolean(t && t.trim()))
      .join("\n\n");
    if (joined.trim()) return joined;
  }

  if (doc.chunks.length > 0) {
    const ordered = [...doc.chunks].sort(
      (a, b) => (a.position ?? 0) - (b.position ?? 0)
    );
    const joined = ordered
      .map((c) => c.text)
      .filter((t) => Boolean(t && t.trim()))
      .join("\n\n");
    if (joined.trim()) return joined;
  }

  return doc.summary ?? "";
}
