import { INITIAL_PERSIAN_RAG_CONFIG } from "../seed-data";
import {
  API_LIMITS,
  isDangerousObjectKey,
  sanitizeBoundedText,
} from "../security";
import type {
  DocumentFormat,
  EmbeddingIndexRecord,
  EmbeddingIndexState,
  EmbeddingRunnerKind,
  PersianRagConfig,
  RagEndpointConfig,
  RagProfile,
  RerankerConfig,
  SourceDocument,
} from "../types";
import type { ConversationTurn } from "./query-planner";

const VALID_PROFILES: RagProfile[] = ["fast", "balanced", "max_precision"];
const VALID_RUNNER_KINDS: EmbeddingRunnerKind[] = [
  "openai_compatible",
  "gemini",
  "local_lexical_fallback",
];
const VALID_INDEX_STATES: EmbeddingIndexState[] = [
  "building",
  "active",
  "retired",
];
const VALID_LLM_PROVIDERS: RagEndpointConfig["providerKind"][] = [
  "openai_compatible",
  "gemini",
  "disabled",
];
const VALID_RERANK_PROVIDERS: RerankerConfig["providerKind"][] = [
  "external_rerank",
  "llm_listwise",
  "disabled",
];

function clampNumber(
  value: unknown,
  fallback: number,
  min: number,
  max: number
): number {
  const num = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(num)) return fallback;
  return Math.max(min, Math.min(max, num));
}

function clampInteger(
  value: unknown,
  fallback: number,
  min: number,
  max: number
): number {
  return Math.floor(clampNumber(value, fallback, min, max));
}

/** Validates and bounds a single embedding index record from client requests. */
export function sanitizeEmbeddingIndex(
  raw: unknown,
  fallback: EmbeddingIndexRecord = INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes[0]
): EmbeddingIndexRecord | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Partial<EmbeddingIndexRecord>;

  const runnerKind: EmbeddingRunnerKind = VALID_RUNNER_KINDS.includes(
    obj.runnerKind as EmbeddingRunnerKind
  )
    ? (obj.runnerKind as EmbeddingRunnerKind)
    : fallback.runnerKind;

  const modelId = sanitizeBoundedText(obj.modelId, 160);
  if (!modelId && runnerKind !== "local_lexical_fallback") {
    return null;
  }

  const state: EmbeddingIndexState = VALID_INDEX_STATES.includes(
    obj.state as EmbeddingIndexState
  )
    ? (obj.state as EmbeddingIndexState)
    : "building";

  return {
    id:
      sanitizeBoundedText(obj.id, 80) ||
      `idx-${Date.now().toString(36)}`,
    label:
      sanitizeBoundedText(obj.label, 140) ||
      modelId ||
      fallback.label,
    runnerKind,
    baseUrl: sanitizeBoundedText(obj.baseUrl, 320) || fallback.baseUrl,
    modelId: modelId || "local-lexical-v2",
    dimensions: clampInteger(obj.dimensions, fallback.dimensions, 32, 8192),
    sendDimensionsParam:
      typeof obj.sendDimensionsParam === "boolean"
        ? obj.sendDimensionsParam
        : fallback.sendDimensionsParam,
    cosineFloor: Number(
      clampNumber(obj.cosineFloor, fallback.cosineFloor, 0.05, 0.92).toFixed(3)
    ),
    semanticWeight: Number(
      clampNumber(obj.semanticWeight, fallback.semanticWeight, 0.25, 0.85).toFixed(
        3
      )
    ),
    queryPrefix:
      typeof obj.queryPrefix === "string"
        ? sanitizeBoundedText(obj.queryPrefix, 80)
        : undefined,
    documentPrefix:
      typeof obj.documentPrefix === "string"
        ? sanitizeBoundedText(obj.documentPrefix, 80)
        : undefined,
    maxTokens: clampInteger(obj.maxTokens, fallback.maxTokens, 128, 32768),
    state,
    chunkCount: clampInteger(obj.chunkCount, 0, 0, 1_000_000),
    createdAt: sanitizeBoundedText(obj.createdAt, 60) || "هم‌اکنون",
  };
}

function sanitizeEndpointConfig(
  raw: unknown,
  fallback: RagEndpointConfig
): RagEndpointConfig {
  if (!raw || typeof raw !== "object") return fallback;
  const obj = raw as Partial<RagEndpointConfig>;
  const providerKind: RagEndpointConfig["providerKind"] =
    VALID_LLM_PROVIDERS.includes(
      obj.providerKind as RagEndpointConfig["providerKind"]
    )
      ? (obj.providerKind as RagEndpointConfig["providerKind"])
      : fallback.providerKind;

  return {
    providerKind,
    baseUrl: sanitizeBoundedText(obj.baseUrl, 320) || fallback.baseUrl,
    modelId: sanitizeBoundedText(obj.modelId, 160) || fallback.modelId,
    enabled:
      typeof obj.enabled === "boolean" ? obj.enabled : fallback.enabled,
  };
}

function sanitizeRerankerConfig(
  raw: unknown,
  fallback: RerankerConfig
): RerankerConfig {
  if (!raw || typeof raw !== "object") return fallback;
  const obj = raw as Partial<RerankerConfig>;
  const providerKind = VALID_RERANK_PROVIDERS.includes(
    obj.providerKind as RerankerConfig["providerKind"]
  )
    ? (obj.providerKind as RerankerConfig["providerKind"])
    : fallback.providerKind;

  return {
    providerKind,
    baseUrl: sanitizeBoundedText(obj.baseUrl, 320) || fallback.baseUrl,
    modelId: sanitizeBoundedText(obj.modelId, 160) || fallback.modelId,
    enabled:
      typeof obj.enabled === "boolean" ? obj.enabled : fallback.enabled,
    candidatePool: clampInteger(obj.candidatePool, fallback.candidatePool, 4, 40),
  };
}

/** Validates and normalizes an untrusted client-supplied PersianRagConfig payload. */
export function sanitizeRagConfig(raw: unknown): PersianRagConfig {
  if (!raw || typeof raw !== "object") return INITIAL_PERSIAN_RAG_CONFIG;
  const candidate = raw as Partial<PersianRagConfig>;

  const profile: RagProfile = VALID_PROFILES.includes(
    candidate.profile as RagProfile
  )
    ? (candidate.profile as RagProfile)
    : INITIAL_PERSIAN_RAG_CONFIG.profile;

  const sanitizedIndexes = Array.isArray(candidate.embeddingIndexes)
    ? candidate.embeddingIndexes
        .slice(0, 12)
        .map((idx) => sanitizeEmbeddingIndex(idx))
        .filter((idx): idx is EmbeddingIndexRecord => idx !== null)
    : [];

  const embeddingIndexes =
    sanitizedIndexes.length > 0
      ? sanitizedIndexes
      : INITIAL_PERSIAN_RAG_CONFIG.embeddingIndexes;

  const rawActiveId = sanitizeBoundedText(candidate.activeIndexId, 80);
  const activeIndexId = embeddingIndexes.some((i) => i.id === rawActiveId)
    ? rawActiveId
    : (embeddingIndexes.find((i) => i.state === "active")?.id ??
      embeddingIndexes[0].id);

  return {
    profile,
    activeIndexId,
    embeddingIndexes,
    utilityLlm: sanitizeEndpointConfig(
      candidate.utilityLlm,
      INITIAL_PERSIAN_RAG_CONFIG.utilityLlm
    ),
    visionParseLlm: sanitizeEndpointConfig(
      candidate.visionParseLlm,
      INITIAL_PERSIAN_RAG_CONFIG.visionParseLlm
    ),
    reranker: sanitizeRerankerConfig(
      candidate.reranker,
      INITIAL_PERSIAN_RAG_CONFIG.reranker
    ),
    enableContextualChunking:
      typeof candidate.enableContextualChunking === "boolean"
        ? candidate.enableContextualChunking
        : INITIAL_PERSIAN_RAG_CONFIG.enableContextualChunking,
    enableNeighborExpansion:
      typeof candidate.enableNeighborExpansion === "boolean"
        ? candidate.enableNeighborExpansion
        : INITIAL_PERSIAN_RAG_CONFIG.enableNeighborExpansion,
    neighborWindowSize: clampInteger(
      candidate.neighborWindowSize,
      INITIAL_PERSIAN_RAG_CONFIG.neighborWindowSize,
      1,
      2
    ),
    topK: clampInteger(candidate.topK, INITIAL_PERSIAN_RAG_CONFIG.topK, 1, 15),
  };
}

/** Sanitizes and bounds source documents & chunk payloads across RAG API routes. */
export function sanitizeSourceDocuments(raw: unknown): SourceDocument[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(0, API_LIMITS.maxDocumentsPerRequest)
    .filter((doc): doc is SourceDocument => {
      if (
        typeof doc !== "object" ||
        doc === null ||
        typeof (doc as SourceDocument).id !== "string" ||
        typeof (doc as SourceDocument).title !== "string" ||
        !Array.isArray((doc as SourceDocument).chunks)
      ) {
        return false;
      }
      // Never allow soft-deleted Recycle Bin documents to enter RAG, artifacts, or questionnaires
      const deletedAt = (doc as SourceDocument).deletedAt;
      if (typeof deletedAt === "string" && deletedAt.trim().length > 0) {
        return false;
      }
      return true;
    })
    .map((doc) => {
      const docId = sanitizeBoundedText(doc.id, 128) || `doc-${Date.now()}`;
      const docTitle = sanitizeBoundedText(doc.title, API_LIMITS.maxTitleLength);

      const sanitizedTables = Array.isArray(doc.extractedTables)
        ? doc.extractedTables.slice(0, 30).map((t, tIdx) => {
            const rawRows = Array.isArray(t.rows) ? t.rows : [];
            const cappedRows = rawRows.slice(0, 25_000).map((row) => {
              const cleanRow: Record<string, string> = {};
              if (row && typeof row === "object" && !Array.isArray(row)) {
                const entries = Object.entries(row as Record<string, unknown>).slice(0, 64);
                for (const [k, v] of entries) {
                  if (!isDangerousObjectKey(k) && k.length <= 120) {
                    cleanRow[k] = sanitizeBoundedText(
                      typeof v === "string" ? v : v == null ? "" : String(v),
                      1000
                    );
                  }
                }
              }
              return cleanRow;
            });
            const droppedHere = Math.max(0, rawRows.length - cappedRows.length);
            const prevTrunc =
              typeof t.truncatedRows === "number" && Number.isFinite(t.truncatedRows)
                ? Math.max(0, Math.floor(t.truncatedRows))
                : 0;
            const totalTrunc = prevTrunc + droppedHere;
            return {
              id: sanitizeBoundedText(t.id, 128) || `${docId}-tbl-${tIdx + 1}`,
              documentId: docId,
              documentTitle:
                sanitizeBoundedText(t.documentTitle, API_LIMITS.maxTitleLength) || docTitle,
              sheetName: t.sheetName ? sanitizeBoundedText(t.sheetName, 160) : undefined,
              headers: Array.isArray(t.headers)
                ? t.headers
                    .slice(0, 64)
                    .map((h) => sanitizeBoundedText(h, 120))
                    .filter((h) => h && !isDangerousObjectKey(h))
                : [],
              rows: cappedRows,
              rowCount:
                typeof t.rowCount === "number" && Number.isFinite(t.rowCount)
                  ? Math.max(cappedRows.length, Math.floor(t.rowCount))
                  : rawRows.length,
              truncatedRows: totalTrunc > 0 ? totalTrunc : undefined,
              currencyUnit: t.currencyUnit
                ? sanitizeBoundedText(t.currencyUnit, 40)
                : undefined,
              jalaliDate: t.jalaliDate ? sanitizeBoundedText(t.jalaliDate, 32) : undefined,
              isoDate: t.isoDate ? sanitizeBoundedText(t.isoDate, 32) : undefined,
            };
          })
        : undefined;

      const sanitizedFacts = Array.isArray(doc.extractedFacts)
        ? doc.extractedFacts
            .slice(0, 25_000)
            .filter(
              (f) =>
                f &&
                typeof f === "object" &&
                typeof f.metric === "string" &&
                typeof f.numericValue === "number" &&
                Number.isFinite(f.numericValue)
            )
            .map((f, fIdx) => ({
              id: sanitizeBoundedText(f.id, 128) || `${docId}-fact-${fIdx + 1}`,
              documentId: docId,
              documentTitle:
                sanitizeBoundedText(f.documentTitle, API_LIMITS.maxTitleLength) ||
                docTitle,
              chunkId: f.chunkId ? sanitizeBoundedText(f.chunkId, 128) : undefined,
              metric: sanitizeBoundedText(f.metric, 180),
              entity: f.entity ? sanitizeBoundedText(f.entity, 180) : undefined,
              numericValue: f.numericValue,
              rawValueText: sanitizeBoundedText(f.rawValueText, 160),
              unit: f.unit ? sanitizeBoundedText(f.unit, 48) : undefined,
              currency: f.currency ? sanitizeBoundedText(f.currency, 24) : undefined,
              jalaliDate: f.jalaliDate ? sanitizeBoundedText(f.jalaliDate, 32) : undefined,
              isoDate: f.isoDate ? sanitizeBoundedText(f.isoDate, 32) : undefined,
              fiscalPeriod: f.fiscalPeriod
                ? sanitizeBoundedText(f.fiscalPeriod, 64)
                : undefined,
              confidence:
                typeof f.confidence === "number" && Number.isFinite(f.confidence)
                  ? f.confidence
                  : undefined,
            }))
        : undefined;

      const validFormats: DocumentFormat[] = [
        "pdf",
        "docx",
        "xlsx",
        "pptx",
        "csv",
        "image",
        "epub",
        "note",
        "audio",
        "web",
        "markdown",
      ];
      const safeFormat: DocumentFormat = validFormats.includes(doc.format)
        ? doc.format
        : "note";
      const safeStatus: SourceDocument["status"] =
        doc.status === "ready" ||
        doc.status === "indexing" ||
        doc.status === "transcribing" ||
        doc.status === "failed"
          ? doc.status
          : "ready";

      return {
        id: docId,
        title: docTitle,
        format: safeFormat,
        folderId:
          typeof doc.folderId === "string" && doc.folderId.trim()
            ? sanitizeBoundedText(doc.folderId, 128)
            : null,
        folderPath:
          typeof doc.folderPath === "string" && doc.folderPath.trim()
            ? sanitizeBoundedText(doc.folderPath, 400)
            : undefined,
        origin:
          doc.origin === "global" || doc.origin === "workspace"
            ? doc.origin
            : undefined,
        originLabel:
          typeof doc.originLabel === "string" && doc.originLabel.trim()
            ? sanitizeBoundedText(doc.originLabel, 120)
            : undefined,
        contentSha256:
          typeof doc.contentSha256 === "string" && /^[a-fA-F0-9]{16,128}$/.test(doc.contentSha256.trim())
            ? doc.contentSha256.trim().toLowerCase()
            : undefined,
        preventDelete:
          typeof doc.preventDelete === "boolean" ? doc.preventDelete : undefined,
        status: safeStatus,
        sizeBytes:
          typeof doc.sizeBytes === "number" && Number.isFinite(doc.sizeBytes)
            ? Math.max(0, Math.floor(doc.sizeBytes))
            : 0,
        updatedAt: sanitizeBoundedText(doc.updatedAt, 64) || "هم‌اکنون",
        summary: sanitizeBoundedText(doc.summary, 600),
        parseStrategy: doc.parseStrategy,
        chunkingPolicyVersion: doc.chunkingPolicyVersion
          ? sanitizeBoundedText(doc.chunkingPolicyVersion, 64)
          : undefined,
        embeddingIndexId: doc.embeddingIndexId
          ? sanitizeBoundedText(doc.embeddingIndexId, 128)
          : undefined,
        bidiWarning: typeof doc.bidiWarning === "boolean" ? doc.bidiWarning : undefined,
        triageScore:
          typeof doc.triageScore === "number" && Number.isFinite(doc.triageScore)
            ? doc.triageScore
            : undefined,
        jalaliDate: doc.jalaliDate ? sanitizeBoundedText(doc.jalaliDate, 32) : undefined,
        isoDate: doc.isoDate ? sanitizeBoundedText(doc.isoDate, 32) : undefined,
        fiscalPeriod: doc.fiscalPeriod
          ? sanitizeBoundedText(doc.fiscalPeriod, 64)
          : undefined,
        documentCategory: doc.documentCategory,
        supersedesDocId: doc.supersedesDocId
          ? sanitizeBoundedText(doc.supersedesDocId, 128)
          : undefined,
        extractedTables: sanitizedTables,
        extractedFacts: sanitizedFacts,
        chunks: doc.chunks
          .slice(0, API_LIMITS.maxChunksPerDocument)
          .filter((c) => c && typeof c === "object" && typeof c.text === "string")
          .map((c, idx) => {
            const validEmbedding =
              Array.isArray(c.embedding) &&
              c.embedding.length >= 32 &&
              c.embedding.length <= 8192 &&
              c.embedding.every(
                (n) => typeof n === "number" && Number.isFinite(n)
              )
                ? c.embedding
                : undefined;

            const validCrossRefs = Array.isArray(c.crossReferences)
              ? c.crossReferences
                  .filter((r): r is string => typeof r === "string")
                  .slice(0, 16)
                  .map((r) => sanitizeBoundedText(r, 60))
                  .filter(Boolean)
              : undefined;

            return {
              id: sanitizeBoundedText(c.id, 128) || `${docId}-ch-${idx + 1}`,
              position:
                typeof c.position === "number" && Number.isFinite(c.position)
                  ? Math.max(0, Math.floor(c.position))
                  : idx,
              startLine:
                typeof c.startLine === "number" && Number.isFinite(c.startLine)
                  ? Math.max(0, Math.floor(c.startLine))
                  : undefined,
              endLine:
                typeof c.endLine === "number" && Number.isFinite(c.endLine)
                  ? Math.max(0, Math.floor(c.endLine))
                  : undefined,
              section: sanitizeBoundedText(c.section, 240),
              headingPath: c.headingPath
                ? sanitizeBoundedText(c.headingPath, 320)
                : undefined,
              llmContext: c.llmContext
                ? sanitizeBoundedText(c.llmContext, 800)
                : undefined,
              pageLabel: sanitizeBoundedText(c.pageLabel, 100),
              text: sanitizeBoundedText(c.text, API_LIMITS.maxChunkTextLength),
              embedding: validEmbedding,
              embeddingIndexId: c.embeddingIndexId
                ? sanitizeBoundedText(c.embeddingIndexId, 128)
                : undefined,
              isTable: typeof c.isTable === "boolean" ? c.isTable : undefined,
              crossReferences:
                validCrossRefs && validCrossRefs.length > 0
                  ? validCrossRefs
                  : undefined,
            };
          }),
      };
    });
}

/** Sanitizes bounded multi-turn conversation history for Query Planner and Research prompts. */
export function sanitizeConversationHistory(raw: unknown): ConversationTurn[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .slice(-6)
    .filter(
      (item): item is ConversationTurn =>
        typeof item === "object" &&
        item !== null &&
        ((item as ConversationTurn).role === "user" ||
          (item as ConversationTurn).role === "assistant") &&
        typeof (item as ConversationTurn).content === "string"
    )
    .map((turn) => ({
      role: turn.role,
      content: sanitizeBoundedText(turn.content, 600),
    }));
}
