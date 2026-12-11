import type {
  EmbeddingIndexRecord,
  PersianRagConfig,
  SourceDocument,
} from "../types";
import { buildChunkEmbeddingInput, embedTexts } from "./embedder";

/**
 * Generates the physical sqlite-vec DDL contract for a zero-downtime embedding index
 * whose vector width (`float[D]`) is strictly isolated per index record.
 */
export function getVectorTableSpec(index: EmbeddingIndexRecord): {
  tableName: string;
  ddl: string;
} {
  const safeSuffix =
    index.id.replace(/[^a-zA-Z0-9_]/g, "_").replace(/^_+|_+$/g, "").slice(0, 48) ||
    "default";
  const tableName = `chunk_vectors_${safeSuffix}`;
  const rawDims = Number.isFinite(index.dimensions) ? index.dimensions : 1024;
  const dims = Math.max(32, Math.min(8192, Math.floor(rawDims)));
  const ddl = `CREATE VIRTUAL TABLE IF NOT EXISTS ${tableName} USING vec0(chunk_id TEXT PRIMARY KEY, embedding float[${dims}]);`;
  return { tableName, ddl };
}

/**
 * Adds a new embedding index in `building` state without disturbing the currently
 * `active` index, guaranteeing zero search downtime while chunks are being re-embedded.
 */
export function createBuildingIndex(
  config: PersianRagConfig,
  draft: Omit<EmbeddingIndexRecord, "id" | "state" | "chunkCount" | "createdAt"> & {
    id?: string;
  }
): { config: PersianRagConfig; newIndex: EmbeddingIndexRecord } {
  const id =
    draft.id?.trim() ||
    `idx-${draft.modelId.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 18)}-${draft.dimensions}-${Date.now().toString(36).slice(-4)}`;

  const newIndex: EmbeddingIndexRecord = {
    ...draft,
    id,
    state: "building",
    chunkCount: 0,
    createdAt: new Date().toLocaleTimeString("fa-IR", {
      hour: "2-digit",
      minute: "2-digit",
    }),
  };

  return {
    newIndex,
    config: {
      ...config,
      embeddingIndexes: [newIndex, ...config.embeddingIndexes],
    },
  };
}

/**
 * Atomically promotes a finished `building` (or existing) index to `active`
 * and marks all previously active indexes as `retired`.
 */
export function promoteIndexAtomically(
  config: PersianRagConfig,
  targetIndexId: string,
  chunkCount?: number
): PersianRagConfig {
  const exists = config.embeddingIndexes.some((idx) => idx.id === targetIndexId);
  if (!exists) return config;

  return {
    ...config,
    activeIndexId: targetIndexId,
    embeddingIndexes: config.embeddingIndexes.map((idx) => {
      if (idx.id === targetIndexId) {
        return {
          ...idx,
          state: "active",
          chunkCount: chunkCount ?? idx.chunkCount,
        };
      }
      if (idx.state === "active") {
        return { ...idx, state: "retired" };
      }
      return idx;
    }),
  };
}

/** Returns the currently active EmbeddingIndexRecord (falls back to first record). */
export function getActiveEmbeddingIndex(
  config: PersianRagConfig
): EmbeddingIndexRecord {
  return (
    config.embeddingIndexes.find((idx) => idx.id === config.activeIndexId) ??
    config.embeddingIndexes.find((idx) => idx.state === "active") ??
    config.embeddingIndexes[0]
  );
}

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
          targetIndex.documentPrefix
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
