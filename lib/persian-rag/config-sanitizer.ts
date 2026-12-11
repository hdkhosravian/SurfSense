import { INITIAL_PERSIAN_RAG_CONFIG } from "../seed-data";
import { API_LIMITS, sanitizeBoundedText } from "../security";
import type {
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
      return (
        typeof doc === "object" &&
        doc !== null &&
        typeof (doc as SourceDocument).id === "string" &&
        typeof (doc as SourceDocument).title === "string" &&
        Array.isArray((doc as SourceDocument).chunks)
      );
    })
    .map((doc) => ({
      ...doc,
      id: sanitizeBoundedText(doc.id, 80) || `doc-${Date.now()}`,
      title: sanitizeBoundedText(doc.title, API_LIMITS.maxTitleLength),
      summary: sanitizeBoundedText(doc.summary, 600),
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

          return {
            ...c,
            id: sanitizeBoundedText(c.id, 80) || `${doc.id}-ch-${idx + 1}`,
            position:
              typeof c.position === "number" && Number.isFinite(c.position)
                ? Math.max(0, Math.floor(c.position))
                : idx,
            section: sanitizeBoundedText(c.section, 200),
            headingPath: c.headingPath
              ? sanitizeBoundedText(c.headingPath, 260)
              : undefined,
            llmContext: c.llmContext
              ? sanitizeBoundedText(c.llmContext, 600)
              : undefined,
            pageLabel: sanitizeBoundedText(c.pageLabel, 80),
            text: sanitizeBoundedText(c.text, API_LIMITS.maxChunkTextLength),
            embedding: validEmbedding,
            embeddingIndexId: c.embeddingIndexId
              ? sanitizeBoundedText(c.embeddingIndexId, 80)
              : undefined,
          };
        }),
    }));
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
