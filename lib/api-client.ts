import type {
  AgentStep,
  ApiConnection,
  ArtifactKind,
  CitationHit,
  DirectoryPolicy,
  DocumentFormat,
  EmbeddingIndexRecord,
  EmbeddingRunnerKind,
  FolderItem,
  MathComputationResult,
  MultiHopTraceStep,
  NumericAuditReport,
  PersianEvalReport,
  PersianRagConfig,
  PersianTriageReport,
  QueryPlanResult,
  QuestionnaireRow,
  RagProfile,
  ResearchMode,
  SourceDocument,
  SourceScope,
  StudioArtifact,
  TransformOperation,
} from "./types";

export class ApiClientError extends Error {
  status: number;
  constructor(message: string, status = 500) {
    super(message);
    this.name = "ApiClientError";
    this.status = status;
  }
}

async function getOptionalAuthHeaders(): Promise<Record<string, string>> {
  if (typeof window === "undefined") return {};
  const headers: Record<string, string> = {
    "X-Requested-With": "LenzResearch",
  };
  try {
    const { auth, getOptionalAppCheckToken } = await import("@/lib/firebase/client");
    const [idToken, appCheckToken] = await Promise.all([
      auth.currentUser?.getIdToken().catch(() => null),
      getOptionalAppCheckToken().catch(() => null),
    ]);
    if (idToken) headers.Authorization = `Bearer ${idToken}`;
    if (appCheckToken) headers["X-Firebase-AppCheck"] = appCheckToken;
  } catch {
    // Non-blocking in offline mode
  }
  return headers;
}

async function requestJson<T>(
  url: string,
  init: RequestInit & { timeoutMs?: number } = {}
): Promise<T> {
  const { timeoutMs = 20_000, signal: externalSignal, ...fetchInit } = init;
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), timeoutMs);

  const handleExternalAbort = () => controller.abort();
  if (externalSignal) {
    if (externalSignal.aborted) {
      controller.abort();
    } else {
      externalSignal.addEventListener("abort", handleExternalAbort, { once: true });
    }
  }

  try {
    const authHeaders = await getOptionalAuthHeaders();
    const response = await fetch(url, {
      ...fetchInit,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
        ...authHeaders,
        ...fetchInit.headers,
      },
    });

    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      const msg =
        typeof data?.error === "string"
          ? data.error
          : typeof data?.message === "string"
            ? data.message
            : "درخواست به سرور با خطا مواجه شد.";
      throw new ApiClientError(msg, response.status);
    }
    return data as T;
  } finally {
    window.clearTimeout(timeoutId);
    if (externalSignal) {
      externalSignal.removeEventListener("abort", handleExternalAbort);
    }
  }
}

export interface ResearchApiResponse {
  content: string;
  thinkingSummary: string;
  citations: CitationHit[];
  agentSteps?: AgentStep[];
  engineLabel: string;
  ragProfile?: RagProfile;
  queryPlan?: QueryPlanResult;
  abstained?: boolean;
  abstentionReason?: string;
  mathComputations?: MathComputationResult[];
  numericAudit?: NumericAuditReport;
  multiHopTrace?: MultiHopTraceStep[];
}

export function postResearchQuery(
  payload: {
    query: string;
    mode: ResearchMode;
    thinkingEnabled: boolean;
    useRemoteModel: boolean;
    airGapped: boolean;
    attachedImageName?: string;
    mentionedDocIds?: string[];
    mentionedDocTitles?: string[];
    mentionedFolderIds?: string[];
    folders?: FolderItem[];
    documents: SourceDocument[];
    history?: Array<{ role: "user" | "assistant"; content: string }>;
    ragConfig?: PersianRagConfig;
  },
  signal?: AbortSignal
): Promise<ResearchApiResponse> {
  return requestJson<ResearchApiResponse>("/api/research", {
    method: "POST",
    body: JSON.stringify(payload),
    signal,
    timeoutMs: 30_000,
  });
}

export function postDirectoryAction(payload: {
  action: "create" | "update" | "delete" | "validate_upload";
  isGlobal?: boolean;
  folders: FolderItem[];
  documents?: SourceDocument[];
  scope?: SourceScope;
  folderId?: string | null;
  parentId?: string | null;
  name?: string;
  description?: string;
  allowUploads?: boolean;
  policy?: DirectoryPolicy;
  deleteMode?: "move_up" | "cascade";
  fileName?: string;
  format?: DocumentFormat;
  sizeBytes?: number;
  quotaLimitBytes?: number;
}): Promise<{
  allowed?: boolean;
  folder?: FolderItem;
  folders?: FolderItem[];
  documents?: SourceDocument[];
  scope?: SourceScope;
  folderPath?: string | null;
  removedFolderIds?: string[];
  removedDocumentIds?: string[];
  movedSubfolderCount?: number;
  movedDocumentCount?: number;
}> {
  return requestJson("/api/directories", {
    method: "POST",
    body: JSON.stringify(payload),
    timeoutMs: 15_000,
  });
}

export interface EmbedProbeApiResponse {
  ok: boolean;
  actualDimensions: number;
  requestedDimensions: number;
  dimensionsMatched: boolean;
  calibratedCosineFloor: number;
  relatedSimilarity: number;
  unrelatedSimilarity: number;
  latencyMs: number;
  providerLabel: string;
  message: string;
}

export function postProbeEmbedding(payload: {
  runnerKind: EmbeddingRunnerKind;
  baseUrl: string;
  modelId: string;
  dimensions: number;
  sendDimensionsParam: boolean;
  queryPrefix?: string;
  documentPrefix?: string;
  airGapped: boolean;
}): Promise<EmbedProbeApiResponse> {
  return requestJson<EmbedProbeApiResponse>("/api/rag/embed-probe", {
    method: "POST",
    body: JSON.stringify(payload),
    timeoutMs: 18_000,
  });
}

export function postIngestDocument(payload: {
  title: string;
  format: DocumentFormat;
  rawText: string;
  imageDataUrl?: string;
  folderId?: string | null;
  folders?: FolderItem[];
  supersedesDocId?: string;
  ragConfig: PersianRagConfig;
  airGapped: boolean;
  isGlobal?: boolean;
}): Promise<{
  document: SourceDocument;
  triage: PersianTriageReport;
  usedVlm: boolean;
  enrichedCount: number;
  embeddedCount: number;
  tableCount?: number;
  factCount?: number;
}> {
  return requestJson("/api/rag/ingest", {
    method: "POST",
    body: JSON.stringify({ action: "ingest_document", ...payload }),
    timeoutMs: 35_000,
  });
}

export async function postUploadBinaryFile(payload: {
  file: File;
  folderId?: string | null;
  folders?: FolderItem[];
  supersedesDocId?: string;
  ragConfig: PersianRagConfig;
  airGapped: boolean;
  isGlobal?: boolean;
  quotaLimitBytes?: number;
}): Promise<{
  document: SourceDocument;
  triage: PersianTriageReport;
  usedVlm: boolean;
  enrichedCount: number;
  embeddedCount: number;
  tableCount?: number;
  factCount?: number;
  pageCount?: number;
  vlmPageNumbers?: number[];
}> {
  const form = new FormData();
  form.append("file", payload.file);
  form.append("title", payload.file.name);
  if (payload.folderId) form.append("folderId", payload.folderId);
  if (payload.folders && payload.folders.length > 0) {
    form.append("folders", JSON.stringify(payload.folders));
  }
  if (payload.supersedesDocId) {
    form.append("supersedesDocId", payload.supersedesDocId);
  }
  if (payload.isGlobal) {
    form.append("isGlobal", "true");
  }
  if (payload.quotaLimitBytes !== undefined) {
    form.append("quotaLimitBytes", String(payload.quotaLimitBytes));
  }
  form.append("airGapped", String(payload.airGapped));
  form.append("ragConfig", JSON.stringify(payload.ragConfig));

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 45_000);
  try {
    const authHeaders = await getOptionalAuthHeaders();
    const response = await fetch("/api/rag/ingest", {
      method: "POST",
      body: form,
      headers: authHeaders,
      signal: controller.signal,
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      throw new ApiClientError(
        typeof data?.error === "string"
          ? data.error
          : "بارگذاری و پارس فایل با خطا مواجه شد.",
        response.status
      );
    }
    return data;
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export function postReembedWorkspace(payload: {
  documents: SourceDocument[];
  targetIndex: EmbeddingIndexRecord;
  airGapped: boolean;
}): Promise<{
  ok: boolean;
  documents: SourceDocument[];
  embeddedChunkCount: number;
  actualDimensions: number;
  vectorTableSpec: { tableName: string; ddl: string };
  error?: string;
}> {
  return requestJson("/api/rag/ingest", {
    method: "POST",
    body: JSON.stringify({ action: "reembed_workspace", ...payload }),
    timeoutMs: 45_000,
  });
}

export function postRunPersianEval(payload: {
  ragConfig: PersianRagConfig;
  airGapped: boolean;
}): Promise<{ report: PersianEvalReport }> {
  return requestJson("/api/rag/eval", {
    method: "POST",
    body: JSON.stringify(payload),
    timeoutMs: 40_000,
  });
}

export function postGenerateArtifact(payload: {
  kind: ArtifactKind;
  title: string;
  documents: SourceDocument[];
}): Promise<{ artifact: StudioArtifact }> {
  return requestJson<{ artifact: StudioArtifact }>("/api/artifacts", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function postTransformDocuments(payload: {
  operation: TransformOperation;
  customTitle?: string;
  documents: SourceDocument[];
}): Promise<{ document: SourceDocument }> {
  return requestJson<{ document: SourceDocument }>("/api/documents/transform", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function postImportWebLink(payload: {
  url: string;
  title?: string;
  folderId?: string | null;
  folders?: FolderItem[];
  airGapped: boolean;
}): Promise<{ title: string; url: string; summary: string; isYouTube: boolean }> {
  return requestJson("/api/documents/web-import", {
    method: "POST",
    body: JSON.stringify({ action: "import", ...payload }),
  });
}

export function postSearchSearx(payload: {
  query: string;
  searxUrl: string;
  airGapped: boolean;
}): Promise<{
  results: { title: string; url: string; snippet: string }[];
  sourceNode: string;
  airGapped: boolean;
}> {
  return requestJson("/api/documents/web-import", {
    method: "POST",
    body: JSON.stringify({ action: "search", ...payload }),
  });
}

export function postRunQuestionnaire(payload: {
  rows: QuestionnaireRow[];
  documents: SourceDocument[];
}): Promise<{ rows: QuestionnaireRow[] }> {
  return requestJson("/api/jobs/questionnaire", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function postTestConnection(payload: {
  name: string;
  baseUrl: string;
  kind: ApiConnection["kind"];
  airGapped: boolean;
}): Promise<{
  status: "connected" | "error";
  normalizedUrl?: string;
  isLocalEndpoint?: boolean;
  message: string;
}> {
  return requestJson("/api/connections/test", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export interface SystemStatusResponse {
  appVersion: string;
  latestVersion: string;
  upToDate: boolean;
  remoteGeminiConfigured: boolean;
  endpoints: string[];
}

export function fetchSystemStatus(): Promise<SystemStatusResponse> {
  return requestJson<SystemStatusResponse>("/api/system/status", {
    method: "GET",
  });
}
