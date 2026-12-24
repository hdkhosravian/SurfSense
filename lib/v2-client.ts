import type {
  FullReview,
  FullReviewItem,
  FullReviewItemState,
  FullReviewScope,
  FullReviewThreshold,
  ApiConnection,
  ArtifactKind,
  DocumentLink,
  DocumentRegister,
  DomainProfileConfig,
  EffectiveModel,
  EgressCategory,
  EgressHost,
  EmbeddingIndex,
  EmbeddingRunnerKind,
  FigureConcept,
  FigureWording,
  GlobalLibraryState,
  JobPack,
  PromptStage,
  PromptStageDefinition,
  QualityReport,
  QuestionnaireRow,
  RagSettings,
  RedlineClause,
  RedlineDecision,
  ReduceMotionMode,
  ResearchMessage,
  ResolvedPromptView,
  SourceDocument,
  StudioArtifact,
  TransformOperation,
  WorkspaceRecord,
} from "@/lib/types";
import type {
  ClientAuditEventType,
  SecurityAuditEvent,
  SecurityAuditSeverity,
  VaultKeyringRecord,
} from "@/lib/vault-crypto/types";

export interface AuthUser {
  uid: string;
  email: string;
  displayName: string;
  systemRole: "admin" | "member";
  authTime: number;
  emailVerified?: boolean;
  createdAt?: string;
}

export interface AuthSessionResponse {
  accessToken: string;
  expiresIn: number;
  user: AuthUser;
}

export interface BootstrapStatusResponse {
  needsBootstrap: boolean;
  allowSelfRegistration: boolean;
  userCount: number;
  hasSessionCookie?: boolean;
}

export interface SystemStatusResponse {
  status: string;
  version: string;
  appVersion: string;
  backendMode?: string;
  backendConnected: boolean;
  backendStatus?: {
    postgresConnected?: boolean;
    qdrantConnected?: boolean;
    redisConnected?: boolean;
    blobDriver?: string;
  };
}

/** What a person fills in for a new embedding index. */
export interface EmbeddingIndexDraft {
  label: string;
  runnerKind: EmbeddingRunnerKind;
  baseUrl: string;
  modelId: string;
  dimensions: number;
  sendDimensionsParam: boolean;
  cosineFloor: number;
  queryPrefix: string;
  documentPrefix: string;
}

export interface EmbedProbeApiResponse {
  ok: boolean;
  dimensions: number;
  actualDimensions: number;
  calibratedCosineFloor: number;
  relatedSimilarity: number;
  unrelatedSimilarity: number;
  latencyMs: number;
  modelId: string;
  message: string;
  error?: string;
}

export interface ResearchApiResponse {
  content: string;
  citations: NonNullable<ResearchMessage["citations"]>;
  abstained?: boolean;
  abstentionReason?: string;
  engineLabel?: string;
  numericAudit?: ResearchMessage["numericAudit"];
  calculation?: ResearchMessage["calculation"];
}

export interface McpServer {
  id: string;
  name: string;
  url: string;
  description: string;
  enabled: boolean;
  hasAuthHeader: boolean;
  discoveredTools: Array<{
    name: string;
    description?: string;
    inputSchema?: Record<string, unknown>;
  }>;
  /** Only these tools may run. An empty list allows none. */
  allowedToolNames: string[];
  healthStatus: string;
  lastCheckedAt: string | null;
  lastError: string | null;
}

export interface UserSettingsPayload {
  settings: {
    /** Offline mode of the personal library. Every workspace has its own. */
    airGapped: boolean;
    selectedModelsBySlot: { text_gen: string };
    /** A connection id, "gemini", or empty for the server's own choice. */
    modelEndpoints: { text_gen: string };
    searxUrl: string;
    reduceMotion: ReduceMotionMode;
    /** Null until the person saves something, and possibly in the shape of an older version. */
    ragConfig: Partial<RagSettings> | null;
  };
  egressHosts: EgressHost[];
  serverCeilingHosts: string[];
}

export interface V2AccessGrant {
  id: string;
  ownerId: string;
  ownerEmail: string;
  ownerName: string;
  invitedByUid: string;
  workspaceId: string;
  workspaceName: string;
  memberUid: string;
  memberEmail: string;
  memberName: string;
  targetType: "workspace" | "folder" | "document";
  targetId: string;
  targetLabel: string;
  role: "viewer" | "editor" | "admin";
  effect: "allow" | "deny";
  status: "pending" | "accepted" | "declined";
  expiresAt: string | null;
  createdAt: string;
}

export interface V2ShareLink {
  id: string;
  tokenHash: string;
  workspaceId: string;
  targetType: "workspace" | "folder" | "document";
  targetId: string;
  targetLabel: string;
  role: "viewer" | "editor";
  tokenPreview: string;
  hasPassword: boolean;
  maxUses: number;
  usedCount: number;
  expiresAt: string | null;
  revoked: boolean;
  createdAt: string;
}

export class V2ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    // The backend writes some codes before the sentence: "INVALID_SHARE_PASSWORD: …".
    const [, leadingCode, text] = message.match(/^([A-Z][A-Z_]{4,}): ([\s\S]+)$/) ?? [];
    super(text ?? message);
    this.name = "V2ApiError";
    this.status = status;
    this.code = code ?? leadingCode;
  }
}

// Strict in-memory token store (never persisted to localStorage or sessionStorage).
let memoryAccessToken: string | null = null;
let refreshPromise: Promise<AuthSessionResponse | null> | null = null;
let onSessionUpdatedListener: ((session: AuthSessionResponse | null) => void) | null = null;

export function setV2AccessToken(token: string | null): void {
  memoryAccessToken = token;
}
export function registerV2SessionListener(
  listener: ((session: AuthSessionResponse | null) => void) | null
): void {
  onSessionUpdatedListener = listener;
}

/** Null means that the server ended the session. An outage throws, and the session stays. */
export async function refreshV2Session(): Promise<AuthSessionResponse | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch("/api/v2/auth/refresh", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      }).catch(() => null);
      if (res?.status === 401) {
        memoryAccessToken = null;
        onSessionUpdatedListener?.(null);
        return null;
      }
      if (!res?.ok) {
        throw new V2ApiError("ارتباط با سرور برقرار نشد. کمی بعد دوباره تلاش کنید.", res?.status ?? 503);
      }
      const data = (await res.json()) as AuthSessionResponse;
      memoryAccessToken = data.accessToken;
      onSessionUpdatedListener?.(data);
      return data;
    } finally {
      refreshPromise = null;
    }
  })();
  return refreshPromise;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  formData?: FormData;
  signal?: AbortSignal;
  skipAutoRefresh?: boolean;
  /** Return a File with the name that the server gives. Without it a stored JSON file would come back parsed. */
  asFile?: boolean;
}

export async function v2Fetch<T = Record<string, unknown>>(
  path: string,
  options: RequestOptions = {}
): Promise<T> {
  const url = path.startsWith("/api/v2") ? path : `/api/v2${path.startsWith("/") ? path : `/${path}`}`;
  const method = (options.method || "GET").toUpperCase();

  const runAttempt = async (): Promise<Response> => {
    const headers = new Headers();
    if (memoryAccessToken) {
      headers.set("Authorization", `Bearer ${memoryAccessToken}`);
    }
    let body: BodyInit | undefined;
    if (options.formData) {
      body = options.formData;
    } else if (options.body !== undefined) {
      headers.set("Content-Type", "application/json");
      body = JSON.stringify(options.body);
    }
    return fetch(url, {
      method,
      headers,
      body,
      credentials: "include",
      cache: "no-store",
      signal: options.signal,
    });
  };

  let res = await runAttempt();
  if (res.status === 401 && !options.skipAutoRefresh) {
    const refreshed = await refreshV2Session();
    if (refreshed?.accessToken) {
      res = await runAttempt();
    }
  }

  if (!res.ok) {
    const payload = (await res.json().catch(() => ({}))) as {
      detail?: string;
      error?: string;
      code?: string;
    };
    const msg =
      typeof payload.detail === "string"
        ? payload.detail
        : typeof payload.error === "string"
          ? payload.error
          : `درخواست ناموفق بود (HTTP ${res.status})`;
    throw new V2ApiError(msg, res.status, payload.code);
  }

  if (options.asFile) {
    const name = /filename\*=UTF-8''([^;]+)/.exec(res.headers.get("content-disposition") || "")?.[1];
    return new File([await res.blob()], name ? decodeURIComponent(name) : "document") as unknown as T;
  }

  const contentType = res.headers.get("content-type") || "";
  if (contentType.includes("application/json")) {
    return (await res.json()) as T;
  }
  return (await res.text()) as unknown as T;
}

export interface SseEventMessage {
  event: string;
  data: Record<string, unknown>;
}

export function parseSseBlock(rawBlock: string): SseEventMessage | null {
  const trimmed = rawBlock.trim();
  if (!trimmed) return null;
  let eventName = "message";
  const dataLines: string[] = [];
  for (const line of trimmed.split("\n")) {
    if (line.startsWith(":")) continue;
    if (line.startsWith("event:")) eventName = line.slice(6).trim();
    else if (line.startsWith("data:")) dataLines.push(line.slice(5).trimStart());
  }
  if (dataLines.length === 0 && eventName === "message") return null;
  const joined = dataLines.join("\n");
  let parsed: Record<string, unknown> = {};
  try {
    parsed = joined ? (JSON.parse(joined) as Record<string, unknown>) : {};
  } catch {
    parsed = { raw: joined };
  }
  return { event: eventName, data: parsed };
}

export async function consumeSseResponse(
  res: Response,
  onEvent: (msg: SseEventMessage) => void
): Promise<void> {
  if (!res.body) return;
  const reader = res.body.getReader();
  const decoder = new TextDecoder("utf-8");
  let buffer = "";

  const drainBlocks = (flushRemainder: boolean) => {
    buffer = buffer.replace(/\r\n/g, "\n").replace(/\r/g, "\n");
    let sepIdx = buffer.indexOf("\n\n");
    while (sepIdx !== -1) {
      const rawBlock = buffer.slice(0, sepIdx);
      buffer = buffer.slice(sepIdx + 2);
      sepIdx = buffer.indexOf("\n\n");
      const parsed = parseSseBlock(rawBlock);
      if (parsed) onEvent(parsed);
    }
    if (flushRemainder && buffer.trim()) {
      const parsed = parseSseBlock(buffer);
      buffer = "";
      if (parsed) onEvent(parsed);
    }
  };

  while (true) {
    const { done, value } = await reader.read();
    if (done) {
      buffer += decoder.decode();
      drainBlocks(true);
      break;
    }
    buffer += decoder.decode(value, { stream: true });
    drainBlocks(false);
  }
}

export async function v2StreamSse(
  path: string,
  options: {
    method?: "GET" | "POST";
    body?: unknown;
    signal?: AbortSignal;
    onEvent: (msg: SseEventMessage) => void;
  }
): Promise<void> {
  const url = path.startsWith("/api/v2") ? path : `/api/v2${path}`;
  const runAttempt = async (): Promise<Response> => {
    const headers = new Headers({ Accept: "text/event-stream" });
    if (memoryAccessToken) headers.set("Authorization", `Bearer ${memoryAccessToken}`);
    let body: string | undefined;
    if (options.body !== undefined) {
      headers.set("Content-Type", "application/json");
      body = JSON.stringify(options.body);
    }
    return fetch(url, {
      method: options.method || "GET",
      headers,
      body,
      credentials: "include",
      cache: "no-store",
      signal: options.signal,
    });
  };

  let res = await runAttempt();
  if (res.status === 401) {
    const refreshed = await refreshV2Session();
    if (refreshed?.accessToken) {
      res = await runAttempt();
    }
  }
  if (!res.ok) {
    const payload = (await res.json().catch(() => ({}))) as { detail?: string; code?: string };
    // A validation error carries a list here, not a sentence.
    const detail = typeof payload.detail === "string" ? payload.detail : "";
    throw new V2ApiError(detail || `خطای جریان داده (HTTP ${res.status})`, res.status, payload.code);
  }
  await consumeSseResponse(res, options.onEvent);
}

// ==================== TYPED V2 ENDPOINTS ====================

export type NewDomainProfile = Pick<DomainProfileConfig, "name"> &
  Partial<Pick<DomainProfileConfig, "persona" | "terminology" | "safetyNotice">> & { baseDomainKey?: string };

export const v2Client = {
  // System
  getSystemStatus: () => v2Fetch<SystemStatusResponse>("/system/status", { skipAutoRefresh: true }),

  // Auth
  getBootstrapStatus: () =>
    v2Fetch<BootstrapStatusResponse>("/auth/bootstrap-status", { skipAutoRefresh: true }),
  bootstrapAdmin: (body: { email: string; displayName: string; password: string }) =>
    v2Fetch<AuthSessionResponse>("/auth/bootstrap-admin", {
      method: "POST",
      body,
      skipAutoRefresh: true,
    }),
  register: (body: { email: string; displayName: string; password: string }) =>
    v2Fetch<AuthSessionResponse>("/auth/register", {
      method: "POST",
      body,
      skipAutoRefresh: true,
    }),
  login: (body: { email: string; password: string }) =>
    v2Fetch<AuthSessionResponse>("/auth/login", {
      method: "POST",
      body,
      skipAutoRefresh: true,
    }),
  logout: () => v2Fetch<{ loggedOut: boolean }>("/auth/logout", { method: "POST", skipAutoRefresh: true }),
  logoutAll: () => v2Fetch<{ loggedOutAll: boolean }>("/auth/logout-all", { method: "POST" }),
  reauth: (password: string) =>
    v2Fetch<AuthSessionResponse>("/auth/reauth", { method: "POST", body: { password } }),
  changePassword: (currentPassword: string, newPassword: string) =>
    v2Fetch<AuthSessionResponse & { changed: boolean }>("/auth/change-password", {
      method: "POST",
      body: { currentPassword, newPassword },
    }),

  // Workspaces & Directories
  listWorkspaces: () => v2Fetch<{ workspaces: Array<WorkspaceRecord & { accessRole?: string }> }>("/workspaces"),
  createWorkspace: (
    body: Partial<WorkspaceRecord> & { name: string; scaffoldDefaultFolders?: boolean }
  ) =>
    v2Fetch<{ workspace: WorkspaceRecord & { accessRole?: string } }>("/workspaces", {
      method: "POST",
      body,
    }),
  updateWorkspace: (workspaceId: string, body: Record<string, unknown>) =>
    v2Fetch<{ workspace: WorkspaceRecord }>(`/workspaces/${encodeURIComponent(workspaceId)}`, {
      method: "PATCH",
      body,
    }),
  deleteWorkspace: (workspaceId: string) =>
    v2Fetch<{ deleted: boolean }>(`/workspaces/${encodeURIComponent(workspaceId)}`, {
      method: "DELETE",
    }),
  directoryAction: (body: Record<string, unknown>) =>
    v2Fetch<{
      folder?: WorkspaceRecord["folders"][number];
      folders: WorkspaceRecord["folders"];
      removedFolderIds?: string[];
    }>(
      "/workspaces/directories/action",
      { method: "POST", body }
    ),

  // Documents & Ingestion
  listDocuments: (workspaceId: string, options: { includeDeleted?: boolean } = {}) =>
    v2Fetch<{ documents: SourceDocument[] }>(
      `/workspaces/${encodeURIComponent(workspaceId)}/documents${options.includeDeleted ? "?include_deleted=true" : ""}`
    ),
  getDocumentDetail: (workspaceId: string, docId: string) =>
    v2Fetch<{ document: SourceDocument }>(
      `/workspaces/${encodeURIComponent(workspaceId)}/documents/${encodeURIComponent(docId)}`
    ),
  patchDocument: (workspaceId: string, docId: string, body: Record<string, unknown>) =>
    v2Fetch<{ document: SourceDocument }>(
      `/workspaces/${encodeURIComponent(workspaceId)}/documents/${encodeURIComponent(docId)}`,
      { method: "PATCH", body }
    ),
  trashDocument: (workspaceId: string, docId: string) =>
    v2Fetch(`/workspaces/${encodeURIComponent(workspaceId)}/documents/${encodeURIComponent(docId)}/trash`, {
      method: "POST",
    }),
  restoreDocument: (workspaceId: string, docId: string) =>
    v2Fetch<{ document: SourceDocument }>(
      `/workspaces/${encodeURIComponent(workspaceId)}/documents/${encodeURIComponent(docId)}/restore`,
      { method: "POST" }
    ),
  purgeDocument: (workspaceId: string, docId: string) =>
    v2Fetch(`/workspaces/${encodeURIComponent(workspaceId)}/documents/${encodeURIComponent(docId)}/purge`, {
      method: "DELETE",
    }),
  downloadDocument: (docId: string) =>
    v2Fetch<File>(`/ingestion/documents/${encodeURIComponent(docId)}/download`, { asFile: true }),
  uploadDocumentForm: (formData: FormData) =>
    v2Fetch<{ jobId: string; documentId: string; document: SourceDocument }>("/ingestion/upload", {
      method: "POST",
      formData,
    }),
  uploadNoteJson: (body: Record<string, unknown>) =>
    v2Fetch<{ jobId: string; documentId: string; document: SourceDocument }>("/ingestion/text", {
      method: "POST",
      body,
    }),
  reindexDocument: (docId: string) =>
    v2Fetch<{ jobId?: string; documentId: string; status: string; document?: SourceDocument }>(
      `/ingestion/documents/${encodeURIComponent(docId)}/reindex`,
      { method: "POST" }
    ),
  retryFailedSections: (docId: string) =>
    v2Fetch<{ jobId?: string; documentId: string; status: string; document?: SourceDocument }>(
      `/ingestion/documents/${encodeURIComponent(docId)}/retry-sections`,
      { method: "POST" }
    ),
  listEmbeddingIndexes: () =>
    v2Fetch<{ activeIndexId: string; indexes: EmbeddingIndex[] }>("/ingestion/indexes"),
  /** Give `indexId` alone to fill an earlier index again, or describe a new one. */
  activateEmbeddingIndex: (body: { indexId: string } | EmbeddingIndexDraft) =>
    v2Fetch<{ indexId: string; activeIndexId: string; indexes: EmbeddingIndex[] }>("/ingestion/indexes/activate", {
      method: "POST",
      body,
    }),
  /** Without a workspace, the offline switch of the personal library decides. */
  fetchWebImport: (body: { url: string; workspaceId?: string }) =>
    v2Fetch<{ sourceType: string; url: string; title: string; content: string; format: string }>(
      "/web-import/fetch",
      { method: "POST", body }
    ),
  searchWeb: (body: { query: string; workspaceId?: string; limit?: number }) =>
    v2Fetch<{
      results: Array<{ title: string; url: string; snippet: string; engine?: string }>;
      sourceNode?: string;
    }>("/web-import/search", { method: "POST", body }),
  runTransform: (body: {
    workspaceId: string;
    operation: TransformOperation;
    documentIds: string[];
    outputTitle?: string;
    /** For pdf-split: pages count from 1 and the last page is included. */
    pageStart?: number;
    pageEnd?: number;
    /** For pdf-watermark. */
    watermarkText?: string;
  }) => v2Fetch<{ document: SourceDocument }>("/transforms/run", { method: "POST", body }),

  // Global Library
  getGlobalLibrary: () => v2Fetch<{ globalLibrary: GlobalLibraryState }>("/global-library"),
  getGlobalDocumentDetail: (docId: string) =>
    v2Fetch<{ document: SourceDocument }>(`/global-library/documents/${encodeURIComponent(docId)}`),
  patchGlobalDocument: (
    docId: string,
    body: { title?: string; folderId?: string | null; preventDelete?: boolean }
  ) =>
    v2Fetch<{ globalLibrary: GlobalLibraryState }>(`/global-library/documents/${encodeURIComponent(docId)}`, {
      method: "PATCH",
      body,
    }),
  restoreGlobalFolder: (folderId: string) =>
    v2Fetch<{ globalLibrary: GlobalLibraryState }>(
      `/global-library/folders/${encodeURIComponent(folderId)}/restore`,
      { method: "POST" }
    ),
  promoteDocToGlobal: (workspaceId: string, documentId: string, targetFolderId: string | null) =>
    v2Fetch<{ document: SourceDocument; globalLibrary: GlobalLibraryState }>("/global-library/promote", {
      method: "POST",
      body: { workspaceId, documentId, targetFolderId },
    }),
  trashGlobalDoc: (docId: string) =>
    v2Fetch<{ globalLibrary: GlobalLibraryState }>(
      `/global-library/documents/${encodeURIComponent(docId)}/trash`,
      { method: "POST" }
    ),
  restoreGlobalDoc: (docId: string) =>
    v2Fetch<{ globalLibrary: GlobalLibraryState }>(
      `/global-library/documents/${encodeURIComponent(docId)}/restore`,
      { method: "POST" }
    ),
  purgeGlobalDoc: (docId: string) =>
    v2Fetch<{ globalLibrary: GlobalLibraryState }>(
      `/global-library/documents/${encodeURIComponent(docId)}/purge`,
      { method: "DELETE" }
    ),
  emptyGlobalTrash: () =>
    v2Fetch<{ globalLibrary: GlobalLibraryState; heldCount: number }>("/global-library/trash/empty", {
      method: "POST",
    }),

  // Research
  queryResearch: (body: Record<string, unknown>) =>
    v2Fetch<ResearchApiResponse>("/research/query", { method: "POST", body }),
  streamResearch: (
    body: Record<string, unknown>,
    onEvent: (msg: SseEventMessage) => void,
    signal?: AbortSignal
  ) => v2StreamSse("/research/stream", { method: "POST", body, onEvent, signal }),
  listThreads: (workspaceId: string) =>
    v2Fetch<{ threads: WorkspaceRecord["threads"] }>(`/research/threads/${encodeURIComponent(workspaceId)}`),
  upsertThread: (body: { id: string; workspaceId: string; title: string; includeGlobalLibrary?: boolean }) =>
    v2Fetch<{ thread: unknown }>("/research/threads", { method: "PUT", body }),
  deleteThread: (threadId: string) =>
    v2Fetch<{ deleted: boolean }>(`/research/threads/${encodeURIComponent(threadId)}`, { method: "DELETE" }),

  // Studio
  listStudioArtifacts: (workspaceId: string) =>
    v2Fetch<{ artifacts: StudioArtifact[] }>(`/studio/workspaces/${encodeURIComponent(workspaceId)}`),
  generateArtifact: (body: {
    workspaceId: string;
    kind: ArtifactKind;
    title?: string;
    sourceDocIds?: string[];
  }) =>
    v2Fetch<{ artifact: StudioArtifact; omittedSources: number }>("/studio/generate", { method: "POST", body }),
  renameArtifact: (artifactId: string, title: string) =>
    v2Fetch<{ artifact: StudioArtifact }>(`/studio/${encodeURIComponent(artifactId)}`, {
      method: "PATCH",
      body: { title },
    }),
  deleteArtifact: (artifactId: string) =>
    v2Fetch<{ deleted: boolean }>(`/studio/${encodeURIComponent(artifactId)}`, { method: "DELETE" }),

  // Document register and the wordings of figures
  getDocumentRegister: (docId: string) =>
    v2Fetch<{ register: DocumentRegister; links: DocumentLink[] }>(
      `/register/documents/${encodeURIComponent(docId)}`
    ),
  updateDocumentRegister: (
    docId: string,
    body: Partial<
      Omit<DocumentRegister, "documentId" | "evidence" | "setByPerson" | "unreadCount" | "unreadCells" | "refusedFields">
    >
  ) =>
    v2Fetch<{ register: DocumentRegister; changedFacts: number }>(
      `/register/documents/${encodeURIComponent(docId)}`,
      { method: "PATCH", body }
    ),
  decideDocumentLink: (linkId: string, body: { state: DocumentLink["state"]; changesId?: string }) =>
    v2Fetch<{ links: DocumentLink[] }>(`/register/links/${encodeURIComponent(linkId)}`, { method: "PATCH", body }),
  addDocumentLink: (body: Pick<DocumentLink, "documentId" | "kind" | "clause"> & { changesId: string }) =>
    v2Fetch<{ links: DocumentLink[] }>("/register/links", { method: "POST", body }),
  countMissingRegisters: () => v2Fetch<{ count: number }>("/register/missing"),
  readMissingRegisters: () => v2Fetch<{ queued: number }>("/register/missing", { method: "POST" }),
  listConcepts: () => v2Fetch<{ concepts: FigureConcept[]; aliases: FigureWording[] }>("/register/concepts"),
  setFigureWording: (body: { wording: string; concept: string }) =>
    v2Fetch<{ changedFacts: number }>("/register/aliases", { method: "PUT", body }),

  repeatCalculation: (runId: string) =>
    v2Fetch<{ same: boolean; rulesChanged: boolean }>(`/calculations/${encodeURIComponent(runId)}/repeat`, {
      method: "POST",
    }),

  // Full review: every document of a scope is read
  estimateFullReview: (body: FullReviewScope) =>
    v2Fetch<{ documents: number; unreadable: number; modelCalls: number; tooMany: boolean }>("/full-reviews/estimate", {
      method: "POST",
      body,
    }),
  startFullReview: (body: FullReviewScope & { criterion: string; threshold: FullReviewThreshold | null }) =>
    v2Fetch<{ review: FullReview }>("/full-reviews", { method: "POST", body }),
  listFullReviews: (workspaceId: string) =>
    v2Fetch<{ reviews: FullReview[] }>(`/full-reviews/workspaces/${encodeURIComponent(workspaceId)}`),
  openFullReview: (reviewId: string, state: FullReviewItemState | "sample" | "", offset = 0) =>
    v2Fetch<{ review: FullReview; items: FullReviewItem[] }>(
      `/full-reviews/${encodeURIComponent(reviewId)}?offset=${offset}${state && `&state=${state}`}`
    ),
  decideFullReviewItem: (reviewId: string, itemId: string, decision: FullReviewItem["decision"]) =>
    v2Fetch<{ review: FullReview }>(
      `/full-reviews/${encodeURIComponent(reviewId)}/items/${encodeURIComponent(itemId)}`,
      { method: "PATCH", body: { decision } }
    ),
  /** `sample` chooses documents for a person to read, once. */
  changeFullReview: (reviewId: string, action: "sample" | "stop" | "resume") =>
    v2Fetch<{ review: FullReview }>(`/full-reviews/${encodeURIComponent(reviewId)}/${action}`, { method: "POST" }),
  downloadFullReview: (reviewId: string) =>
    v2Fetch<File>(`/full-reviews/${encodeURIComponent(reviewId)}/table.csv`, { asFile: true }),

  // Redline & Questionnaires
  listRedlines: (workspaceId: string) =>
    v2Fetch<{ clauses: RedlineClause[] }>(`/redline/workspaces/${encodeURIComponent(workspaceId)}`),
  analyzeRedline: (body: {
    workspaceId: string;
    contractDocId: string;
    playbookGuidance?: string;
  }) =>
    v2Fetch<{
      documentId: string;
      clauses: RedlineClause[];
      appliedJobPacks: string[];
      fallbackUsed: boolean;
      complete: boolean;
    }>("/redline/analyze", { method: "POST", body }),
  updateRedlineClause: (clauseId: string, body: { decision?: RedlineDecision; comment?: string; internalNote?: string }) =>
    v2Fetch<{ clause: RedlineClause }>(`/redline/${encodeURIComponent(clauseId)}`, {
      method: "PATCH",
      body,
    }),
  listQuestionnaireRows: (workspaceId: string) =>
    v2Fetch<{ rows: QuestionnaireRow[] }>(`/questionnaires/workspaces/${encodeURIComponent(workspaceId)}`),
  runQuestionnaire: (body: {
    workspaceId: string;
    questions?: Array<{ category?: string; question: string }>;
  }) =>
    v2Fetch<{ rows: QuestionnaireRow[]; unansweredCount: number }>("/questionnaires/run", { method: "POST", body }),
  updateQuestionnaireRow: (rowId: string, body: { confirmed?: boolean; needsReview?: boolean }) =>
    v2Fetch<{ row: QuestionnaireRow }>(`/questionnaires/${encodeURIComponent(rowId)}`, {
      method: "PATCH",
      body,
    }),

  // Eval
  runEval: () => v2Fetch<{ id: string; report: QualityReport }>("/eval/run", { method: "POST" }),

  // Settings and network rules
  getSettings: () => v2Fetch<UserSettingsPayload>("/settings"),
  updateSettings: (body: Partial<UserSettingsPayload["settings"]>) =>
    v2Fetch<{ settings: UserSettingsPayload["settings"] }>("/settings", { method: "PUT", body }),
  getEffectiveModels: (workspaceId?: string) =>
    v2Fetch<{ airGapped: boolean; models: EffectiveModel[] }>(
      `/settings/effective-models${workspaceId ? `?workspaceId=${encodeURIComponent(workspaceId)}` : ""}`
    ),
  addEgressHost: (body: { host: string; purpose: string; category: EgressCategory; allowed?: boolean }) =>
    v2Fetch<{ egressHost: EgressHost; egressHosts: EgressHost[] }>("/settings/egress-hosts", {
      method: "POST",
      body,
    }),
  updateEgressHost: (id: string, body: { allowed?: boolean; purpose?: string }) =>
    v2Fetch<{ egressHost: EgressHost; egressHosts: EgressHost[] }>(
      `/settings/egress-hosts/${encodeURIComponent(id)}`,
      { method: "PATCH", body }
    ),
  deleteEgressHost: (id: string) =>
    v2Fetch<{ deleted: boolean; egressHosts: EgressHost[] }>(
      `/settings/egress-hosts/${encodeURIComponent(id)}`,
      { method: "DELETE" }
    ),

  // Job Packs
  listJobPacks: () => v2Fetch<{ jobPacks: JobPack[] }>("/job-packs"),
  installJobPackZip: (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return v2Fetch<{ jobPack: JobPack; jobPacks: JobPack[] }>("/job-packs/install", {
      method: "POST",
      formData: fd,
    });
  },
  toggleJobPack: (id: string, enabled: boolean) =>
    v2Fetch<{ jobPack: JobPack; jobPacks: JobPack[] }>(
      `/job-packs/${encodeURIComponent(id)}`,
      { method: "PATCH", body: { enabled } }
    ),
  exportJobPack: (id: string) =>
    v2Fetch<File>(`/job-packs/${encodeURIComponent(id)}/export`, { asFile: true }),
  deleteJobPack: (id: string) =>
    v2Fetch<{ deleted: boolean; jobPacks: JobPack[] }>(`/job-packs/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),

  // MCP Servers
  listMcpServers: () => v2Fetch<{ servers: McpServer[] }>("/mcp/servers"),
  addMcpServer: (body: { name: string; url: string; description: string; authHeader?: string; workspaceId?: string }) =>
    v2Fetch<{ server: McpServer; servers: McpServer[] }>("/mcp/servers", { method: "POST", body }),
  updateMcpServer: (id: string, body: { enabled?: boolean; allowedToolNames?: string[] }) =>
    v2Fetch<{ server: McpServer; servers: McpServer[] }>(`/mcp/servers/${encodeURIComponent(id)}`, {
      method: "PATCH",
      body,
    }),
  deleteMcpServer: (id: string) =>
    v2Fetch<{ deleted: boolean; servers: McpServer[] }>(`/mcp/servers/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  /** A server that cannot be reached answers `ok: false` with the reason. */
  syncMcpServerTools: (id: string, workspaceId?: string) =>
    v2Fetch<{ server: McpServer; servers: McpServer[]; ok: boolean; error: string | null }>(
      `/mcp/servers/${encodeURIComponent(id)}/sync-tools`,
      { method: "POST", body: { workspaceId } }
    ),
  invokeMcpTool: (id: string, body: { toolName: string; arguments: Record<string, unknown>; workspaceId?: string }) =>
    v2Fetch<{ ok: boolean; result: unknown }>(`/mcp/servers/${encodeURIComponent(id)}/invoke`, {
      method: "POST",
      body,
    }),

  // Connections & Embedding Probe
  listConnections: () => v2Fetch<{ connections: ApiConnection[] }>("/connections"),
  addConnection: (body: Pick<ApiConnection, "name" | "kind" | "baseUrl"> & { workspaceId?: string }) =>
    v2Fetch<{ connection: ApiConnection; connections: ApiConnection[] }>("/connections", {
      method: "POST",
      body,
    }),
  testConnection: (body: { baseUrl: string; kind: ApiConnection["kind"]; workspaceId?: string }) =>
    v2Fetch<{ ok: boolean; models: string[]; modelsCount: number; latencyMs: number; error?: string }>(
      "/connections/test",
      {
        method: "POST",
        body,
      }
    ),
  updateConnection: (id: string, body: Partial<ApiConnection>) =>
    v2Fetch<{ connection: ApiConnection; connections: ApiConnection[] }>(
      `/connections/${encodeURIComponent(id)}`,
      { method: "PATCH", body }
    ),
  deleteConnection: (id: string) =>
    v2Fetch<{ deleted: boolean; connections: ApiConnection[] }>(`/connections/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  probeEmbedding: (body: Omit<EmbeddingIndexDraft, "label" | "cosineFloor"> & { workspaceId?: string }) => v2Fetch<EmbedProbeApiResponse>("/connections/probe-embedding", { method: "POST", body }),

  // Vault
  getVaultKeyring: () =>
    v2Fetch<{ keyring: VaultKeyringRecord | null; version: number | null }>("/vault/keyring"),
  /** The server refuses to replace keys unless `expectedVersion` is current and `rotate` says it is meant. */
  saveVaultKeyring: (body: { keyring: VaultKeyringRecord; expectedVersion?: number; rotate?: boolean }) =>
    v2Fetch<{ keyring: VaultKeyringRecord; version: number }>("/vault/keyring", { method: "PUT", body }),
  listAuditEvents: () => v2Fetch<{ events: SecurityAuditEvent[] }>("/vault/audit-events"),
  appendAuditEvent: (body: {
    eventType: ClientAuditEventType;
    severity: SecurityAuditSeverity;
    summary: string;
  }) => v2Fetch<{ event: SecurityAuditEvent }>("/vault/audit-events", { method: "POST", body }),
  updateVaultIndexingPolicy: (
    workspaceId: string,
    body: { vaultEnabled: boolean; vaultServerIndexingOptIn: boolean }
  ) =>
    v2Fetch<{
      workspaceId: string;
      vaultEnabled: boolean;
      vaultServerIndexingOptIn: boolean;
      qdrantPurged: boolean;
      qdrantPurgeQueued: boolean;
    }>(
      `/vault/workspaces/${encodeURIComponent(workspaceId)}/indexing-policy`,
      { method: "PUT", body }
    ),

  // Access Control
  listAccessGrants: () => v2Fetch<{ grants: V2AccessGrant[] }>("/access/grants"),
  listIncomingGrants: () => v2Fetch<{ grants: V2AccessGrant[] }>("/access/grants/incoming"),
  createAccessGrant: (body: {
    workspaceId: string;
    targetType: V2AccessGrant["targetType"];
    targetId: string;
    memberEmail: string;
    role: V2AccessGrant["role"];
    effect: V2AccessGrant["effect"];
    expiresInHours?: number;
  }) => v2Fetch<{ grant: V2AccessGrant }>("/access/grants", { method: "POST", body }),
  updateAccessGrant: (
    grantId: string,
    body: { role?: V2AccessGrant["role"]; effect?: V2AccessGrant["effect"]; expiresInHours?: number }
  ) =>
    v2Fetch<{ grant: V2AccessGrant }>(`/access/grants/${encodeURIComponent(grantId)}`, {
      method: "PATCH",
      body,
    }),
  revokeAccessGrant: (grantId: string) =>
    v2Fetch<{ revoked: boolean }>(`/access/grants/${encodeURIComponent(grantId)}`, {
      method: "DELETE",
    }),
  respondIncomingGrant: (grantId: string, decision: "accept" | "decline") =>
    v2Fetch<{ grant: V2AccessGrant }>(
      `/access/grants/${encodeURIComponent(grantId)}/${decision}`,
      { method: "POST" }
    ),
  listShareLinks: () => v2Fetch<{ shareLinks: V2ShareLink[] }>("/access/share-links"),
  createShareLink: (body: {
    workspaceId: string;
    targetType: V2ShareLink["targetType"];
    targetId: string;
    targetLabel: string;
    role: V2ShareLink["role"];
    maxUses: number;
    expiresInHours: number;
    password?: string;
  }) =>
    v2Fetch<{ shareLink: V2ShareLink; token: string }>("/access/share-links", {
      method: "POST",
      body,
    }),
  revokeShareLink: (linkId: string) =>
    v2Fetch<{ revoked: boolean }>(`/access/share-links/${encodeURIComponent(linkId)}`, {
      method: "DELETE",
    }),
  redeemShareLink: (token: string, password?: string) =>
    v2Fetch<{ redeemed: boolean; alreadyMember: boolean; workspaceId: string; grant: V2AccessGrant | null }>(
      "/access/share-links/redeem",
      { method: "POST", body: { token, password: password || undefined } }
    ),

  // Dynamic Domain Profiles & Layered Prompt Templates
  listDomainProfiles: () =>
    v2Fetch<{ profiles: DomainProfileConfig[]; stages: PromptStageDefinition[] }>(
      "/domains/profiles"
    ),
  createDomainProfile: (body: NewDomainProfile) =>
    v2Fetch<{ profile: DomainProfileConfig }>("/domains/profiles", {
      method: "POST",
      body,
    }),
  deleteDomainProfile: (profileId: string) =>
    v2Fetch<{ deleted: boolean; id: string }>(
      `/domains/profiles/${encodeURIComponent(profileId)}`,
      { method: "DELETE" }
    ),
  listWorkspacePrompts: (params: { workspaceId?: string; domainKey?: string }) => {
    const qs = new URLSearchParams();
    if (params.workspaceId) qs.set("workspaceId", params.workspaceId);
    if (params.domainKey) qs.set("domainKey", params.domainKey);
    return v2Fetch<{
      domainKey: string;
      profile: DomainProfileConfig;
      prompts: ResolvedPromptView[];
      stages: PromptStageDefinition[];
    }>(`/domains/prompts?${qs.toString()}`);
  },
  savePromptTemplate: (
    stage: PromptStage,
    body: {
      workspaceId?: string | null;
      domainKey?: string;
      systemPrompt: string;
      userTemplate: string;
    }
  ) =>
    v2Fetch<{
      template: Record<string, unknown>;
      resolved: ResolvedPromptView;
    }>(`/domains/prompts/${encodeURIComponent(stage)}`, {
      method: "PUT",
      body,
    }),
  resetPromptTemplate: (
    stage: PromptStage,
    params: { workspaceId?: string; domainKey?: string }
  ) => {
    const qs = new URLSearchParams();
    if (params.workspaceId) qs.set("workspaceId", params.workspaceId);
    if (params.domainKey) qs.set("domainKey", params.domainKey);
    return v2Fetch<{ reset: boolean; stage: PromptStage; resolved: ResolvedPromptView }>(
      `/domains/prompts/${encodeURIComponent(stage)}?${qs.toString()}`,
      { method: "DELETE" }
    );
  },
  previewPromptTemplate: (body: {
    stage: PromptStage;
    workspaceId?: string | null;
    domainKey?: string;
    systemPrompt?: string;
    userTemplate?: string;
    sampleVariables?: Record<string, string>;
  }) =>
    v2Fetch<{
      stage: PromptStage;
      source: string;
      version: number;
      systemRendered: string;
      userRendered: string;
      variables: Record<string, string>;
    }>("/domains/prompts/preview", {
      method: "POST",
      body,
    }),
};
