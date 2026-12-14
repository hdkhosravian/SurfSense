import type { EmbeddingIndexRecord, SourceDocument } from "../types";
import { buildChunkEmbeddingInput, embedTexts } from "./embedder";

export {
  createBuildingIndex,
  getActiveEmbeddingIndex,
  getVectorTableSpec,
  promoteIndexAtomically,
} from "./index-state";

/**
 * Re-embeds all chunks across workspace documents against a target EmbeddingIndexRecord
 * without mutating existing chunks if the embedding provider fails.
 */
export async function reembedDocumentsForIndex(
  documents: SourceDocument[],
  targetIndex: EmbeddingIndexRecord,
  airGapped: boolean
): Promise<{
  ok: boolean;
  documents: SourceDocument[];
  embeddedChunkCount: number;
  actualDimensions: number;
  error?: string;
}> {
  const flatRefs: Array<{
    docIdx: number;
    chunkIdx: number;
    inputText: string;
  }> = [];

  documents.forEach((doc, docIdx) => {
    doc.chunks.forEach((chunk, chunkIdx) => {
      flatRefs.push({
        docIdx,
        chunkIdx,
        inputText: buildChunkEmbeddingInput(
          chunk,
          doc.title,
          undefined,
          doc.folderPath
        ),
      });
    });
  });

  if (flatRefs.length === 0) {
    return {
      ok: true,
      documents,
      embeddedChunkCount: 0,
      actualDimensions: targetIndex.dimensions,
    };
  }

  const embedRes = await embedTexts(
    flatRefs.map((ref) => ref.inputText),
    targetIndex,
    { mode: "document", airGapped, batchSize: 32 }
  );

  if (!embedRes.ok || embedRes.vectors.length !== flatRefs.length) {
    return {
      ok: false,
      documents,
      embeddedChunkCount: 0,
      actualDimensions: 0,
      error: embedRes.error ?? "بازبرداری‌سازی قطعات ناموفق بود.",
    };
  }

  const clonedDocs: SourceDocument[] = documents.map((doc) => ({
    ...doc,
    embeddingIndexId: doc.chunks.length > 0 ? targetIndex.id : doc.embeddingIndexId,
    chunks: doc.chunks.map((c) => ({ ...c })),
  }));

  flatRefs.forEach((ref, i) => {
    clonedDocs[ref.docIdx].chunks[ref.chunkIdx] = {
      ...clonedDocs[ref.docIdx].chunks[ref.chunkIdx],
      embedding: embedRes.vectors[i],
      embeddingIndexId: targetIndex.id,
    };
  });

  return {
    ok: true,
    documents: clonedDocs,
    embeddedChunkCount: flatRefs.length,
    actualDimensions: embedRes.actualDimensions,
  };
}
