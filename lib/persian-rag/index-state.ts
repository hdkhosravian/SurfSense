import type { EmbeddingIndexRecord, PersianRagConfig } from "../types";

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
