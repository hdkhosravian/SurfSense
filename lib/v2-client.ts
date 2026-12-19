import type {
  ApiConnection,
  ArtifactKind,
  DomainProfileConfig,
  EgressHost,
  EmbeddingRunnerKind,
  GlobalLibraryState,
  JobPack,
  ModelSlot,
  PersianEvalReport,
  PersianRagConfig,
  PluginServer,
  PromptStage,
  PromptStageDefinition,
  QuestionnaireRow,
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
  SecurityAuditEvent,
  SecurityAuditEventType,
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
  channel: string;
  backendMode?: string;
  backendConnected: boolean;
  serviceCount: number;
  backendStatus?: {
    postgresConnected?: boolean;
    qdrantConnected?: boolean;
    redisConnected?: boolean;
    blobDriver?: string;
  };
  updateAvailable: boolean;
  latestVersion: string;
  checkedAt: string;
  notes: string;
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
  agentSteps?: ResearchMessage["agentSteps"];
  numericAudit?: ResearchMessage["numericAudit"];
  mathComputations?: ResearchMessage["mathComputations"];
}

export interface PersistedJobPack extends JobPack {
  enabled: boolean;
  rules?: Array<Record<string, unknown>>;
}

export interface PersistedMcpServer extends PluginServer {
  url: string;
  status: string;
  discoveredTools: Array<{
    name: string;
    description?: string;
    inputSchema?: Record<string, unknown>;
  }>;
  lastSyncedAt: string | null;
  lastError: string | null;
}

export interface UserSettingsPayload {
  settings: {
    airGapped: boolean;
    selectedModelsBySlot: Record<ModelSlot, string>;
    searxUrl: string;
    officeSupportEnabled: boolean;
    reduceMotion: ReduceMotionMode;
    ragConfig: PersianRagConfig;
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
  memberUid: string | null;
  memberEmail: string;
  memberName: string;
  containerType: "workspace" | "global_library";
  workspaceId: string | null;
  targetType: "workspace" | "global_library" | "folder" | "document";
  targetId: string;
  targetLabel: string;
  role: "viewer" | "editor" | "admin";
  effect: "allow" | "deny";
  status: "pending" | "accepted" | "declined" | "revoked";
  wrappedSharedDek: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface V2ShareLink {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  containerType: "workspace" | "global_library";
  workspaceId: string | null;
  targetType: "workspace" | "global_library" | "folder" | "document";
  targetId: string;
  targetLabel: string;
  role: "viewer" | "editor";
  tokenPreview: string;
  hasPassword: boolean;
  maxUses: number | null;
  useCount: number;
  expiresAt: string | null;
  isRevoked: boolean;
  createdAt: string;
}

export class V2ApiError extends Error {
  status: number;
  code?: string;
  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = "V2ApiError";
    this.status = status;
    this.code = code;
  }
}

// Strict in-memory token store (never persisted to localStorage or sessionStorage).
let memoryAccessToken: string | null = null;
let refreshPromise: Promise<AuthSessionResponse | null> | null = null;
let onSessionUpdatedListener: ((session: AuthSessionResponse | null) => void) | null = null;

export function setV2AccessToken(token: string | null): void {
  memoryAccessToken = token;
}

export function getV2AccessToken(): string | null {
  return memoryAccessToken;
}

export function registerV2SessionListener(
  listener: ((session: AuthSessionResponse | null) => void) | null
): void {
  onSessionUpdatedListener = listener;
}

export async function refreshV2Session(): Promise<AuthSessionResponse | null> {
  if (refreshPromise) return refreshPromise;
  refreshPromise = (async () => {
    try {
      const res = await fetch("/api/v2/auth/refresh", {
        method: "POST",
        credentials: "include",
        cache: "no-store",
      });
      if (!res.ok) {
        memoryAccessToken = null;
        onSessionUpdatedListener?.(null);
        return null;
      }
      const data = (await res.json()) as AuthSessionResponse;
      memoryAccessToken = data.accessToken;
      onSessionUpdatedListener?.(data);
      return data;
    } catch {
      return null;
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
  if (res.status === 401 && !options.skipAutoRefresh && !url.includes("/auth/")) {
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
  if (res.status === 401 && !url.includes("/auth/")) {
    const refreshed = await refreshV2Session();
    if (refreshed?.accessToken) {
      res = await runAttempt();
    }
  }
  if (!res.ok) {
    const payload = (await res.json().catch(() => ({}))) as { detail?: string; code?: string };
    throw new V2ApiError(payload.detail || `خطای جریان داده (HTTP ${res.status})`, res.status, payload.code);
  }
  await consumeSseResponse(res, options.onEvent);
}

// ==================== TYPED V2 ENDPOINTS ====================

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
    v2Fetch<{ folder?: unknown; folders?: WorkspaceRecord["folders"]; allowed?: boolean; folderPath?: string }>(
      "/workspaces/directories/action",
      { method: "POST", body }
    ),

  // Documents & Ingestion
  listDocuments: (workspaceId: string) =>
    v2Fetch<{ documents: SourceDocument[] }>(`/workspaces/${encodeURIComponent(workspaceId)}/documents`),
  getDocumentDetail: (workspaceId: string, docId: string) =>
    v2Fetch<{ document: SourceDocument & { rawText?: string } }>(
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
  uploadDocumentForm: (formData: FormData) =>
    v2Fetch<{ jobId: string; documentId: string; document?: SourceDocument }>("/ingestion/upload", {
      method: "POST",
      formData,
    }),
  uploadNoteJson: (body: Record<string, unknown>) =>
    v2Fetch<{ jobId: string; documentId: string; document?: SourceDocument }>("/ingestion/text", {
      method: "POST",
      body,
    }),
  reindexDocument: (docId: string) =>
    v2Fetch<{ jobId?: string; documentId: string; status: string; document?: SourceDocument }>(
      `/ingestion/documents/${encodeURIComponent(docId)}/reindex`,
      { method: "POST", body: {} }
    ),
  retryFailedSections: (docId: string) =>
    v2Fetch<{ jobId?: string; documentId: string; status: string; document?: SourceDocument }>(
      `/ingestion/documents/${encodeURIComponent(docId)}/retry-sections`,
      { method: "POST", body: {} }
    ),
  listEmbeddingIndexes: () =>
    v2Fetch<{ activeIndexId: string; indexes: PersianRagConfig["embeddingIndexes"] }>("/ingestion/indexes"),
  activateEmbeddingIndex: (body: Record<string, unknown>) =>
    v2Fetch<{ activeIndexId: string; indexes: PersianRagConfig["embeddingIndexes"] }>("/ingestion/indexes/activate", {
      method: "POST",
      body,
    }),
  streamIngestionJob: (jobId: string, onEvent: (msg: SseEventMessage) => void, signal?: AbortSignal) =>
    v2StreamSse(`/ingestion/jobs/${encodeURIComponent(jobId)}/events`, {
      method: "GET",
      onEvent,
      signal,
    }),
  fetchWebImport: (body: { url: string; airGapped: boolean }) =>
    v2Fetch<{ sourceType: string; url: string; title: string; content: string; format: string }>(
      "/web-import/fetch",
      { method: "POST", body }
    ),
  searchWeb: (body: { query: string; airGapped: boolean; limit?: number }) =>
    v2Fetch<{
      results: Array<{ title: string; url: string; snippet: string; engine?: string }>;
      sourceNode?: string;
    }>("/web-import/search", { method: "POST", body }),
  runTransform: (body: {
    workspaceId: string;
    operation: TransformOperation;
    documentIds: string[];
    outputTitle?: string;
  }) => v2Fetch<{ document: SourceDocument; output?: SourceDocument }>("/transforms/run", { method: "POST", body }),

  // Global Library
  getGlobalLibrary: () => v2Fetch<{ globalLibrary: GlobalLibraryState }>("/global-library"),
  updateGlobalLibrary: (body: Partial<GlobalLibraryState>) =>
    v2Fetch<{ globalLibrary: GlobalLibraryState }>("/global-library", { method: "PATCH", body }),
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
    v2Fetch<{ globalLibrary: GlobalLibraryState }>("/global-library/trash/empty", { method: "POST" }),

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
  upsertThread: (body: Record<string, unknown>) =>
    v2Fetch<{ thread: unknown }>("/research/threads", { method: "PUT", body }),
  deleteThread: (threadId: string) =>
    v2Fetch<{ deleted: boolean }>(`/research/threads/${encodeURIComponent(threadId)}`, { method: "DELETE" }),

  // Studio
  listStudioArtifacts: (workspaceId: string) =>
    v2Fetch<{ artifacts: StudioArtifact[] }>(`/studio/workspaces/${encodeURIComponent(workspaceId)}`),
  generateArtifact: (body: { workspaceId: string; kind: ArtifactKind; title: string; airGapped?: boolean }) =>
    v2Fetch<{ artifact: StudioArtifact }>("/studio/generate", { method: "POST", body }),
  renameArtifact: (artifactId: string, title: string) =>
    v2Fetch<{ artifact: StudioArtifact }>(`/studio/${encodeURIComponent(artifactId)}`, {
      method: "PATCH",
      body: { title },
    }),
  deleteArtifact: (artifactId: string) =>
    v2Fetch<{ deleted: boolean }>(`/studio/${encodeURIComponent(artifactId)}`, { method: "DELETE" }),

  // Redline & Questionnaires
  listRedlines: (workspaceId: string) =>
    v2Fetch<{ clauses: RedlineClause[] }>(`/redline/workspaces/${encodeURIComponent(workspaceId)}`),
  analyzeRedline: (body: {
    workspaceId: string;
    contractDocId?: string;
    playbookDocId?: string;
    airGapped?: boolean;
  }) =>
    v2Fetch<{ clauses: RedlineClause[]; appliedJobPacks?: Array<{ id: string; name: string; version: string }> }>(
      "/redline/analyze",
      { method: "POST", body }
    ),
  updateRedlineClause: (clauseId: string, body: { decision?: RedlineDecision; comment?: string; internalNote?: string }) =>
    v2Fetch<{ clause: RedlineClause }>(`/redline/${encodeURIComponent(clauseId)}`, {
      method: "PATCH",
      body,
    }),
  exportRedlineMarkdown: async (workspaceId: string): Promise<string> => {
    const res = await v2Fetch<string | { markdown?: string }>(
      `/redline/workspaces/${encodeURIComponent(workspaceId)}/export`
    );
    if (typeof res === "string") return res;
    if (res && typeof res === "object" && typeof res.markdown === "string") {
      return res.markdown;
    }
    return JSON.stringify(res, null, 2);
  },
  listQuestionnaireRows: (workspaceId: string) =>
    v2Fetch<{ rows: QuestionnaireRow[] }>(`/questionnaires/workspaces/${encodeURIComponent(workspaceId)}`),
  runQuestionnaire: (body: {
    workspaceId: string;
    questions?: Array<{ category?: string; question: string }>;
    airGapped?: boolean;
  }) =>
    v2Fetch<{ rows: QuestionnaireRow[] }>("/questionnaires/run", { method: "POST", body }),
  updateQuestionnaireRow: (rowId: string, body: { confirmed?: boolean; needsReview?: boolean }) =>
    v2Fetch<{ row: QuestionnaireRow }>(`/questionnaires/${encodeURIComponent(rowId)}`, {
      method: "PATCH",
      body,
    }),

  // Eval
  runEval: (profile: string) =>
    v2Fetch<{ id: string; report: PersianEvalReport }>("/eval/run", {
      method: "POST",
      body: { profile },
    }),

  // Settings, 5 Model Slots & Egress Allowlist
  getSettings: () => v2Fetch<UserSettingsPayload>("/settings"),
  updateSettings: (body: Partial<UserSettingsPayload["settings"]>) =>
    v2Fetch<{ settings: UserSettingsPayload["settings"] }>("/settings", { method: "PUT", body }),
  addEgressHost: (body: { host: string; purpose: string; allowed?: boolean }) =>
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
  listJobPacks: () => v2Fetch<{ jobPacks: PersistedJobPack[] }>("/job-packs"),
  installJobPackJson: (body: { name: string; kind: JobPack["kind"]; version?: string; description: string }) =>
    v2Fetch<{ jobPack: PersistedJobPack; jobPacks: PersistedJobPack[] }>("/job-packs/install", {
      method: "POST",
      body,
    }),
  installJobPackZip: (file: File) => {
    const fd = new FormData();
    fd.append("file", file);
    return v2Fetch<{ jobPack: PersistedJobPack; jobPacks: PersistedJobPack[] }>("/job-packs/install", {
      method: "POST",
      formData: fd,
    });
  },
  toggleJobPack: (id: string, enabled: boolean) =>
    v2Fetch<{ jobPack: PersistedJobPack; jobPacks: PersistedJobPack[] }>(
      `/job-packs/${encodeURIComponent(id)}`,
      { method: "PATCH", body: { enabled } }
    ),
  deleteJobPack: (id: string) =>
    v2Fetch<{ deleted: boolean; jobPacks: PersistedJobPack[] }>(`/job-packs/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),

  // MCP Servers
  listMcpServers: () => v2Fetch<{ servers: PersistedMcpServer[] }>("/mcp/servers"),
  addMcpServer: (body: { name: string; url: string; description: string }) =>
    v2Fetch<{ server: PersistedMcpServer; servers: PersistedMcpServer[] }>("/mcp/servers", {
      method: "POST",
      body,
    }),
  toggleMcpServer: (id: string, enabled: boolean) =>
    v2Fetch<{ server: PersistedMcpServer; servers: PersistedMcpServer[] }>(
      `/mcp/servers/${encodeURIComponent(id)}`,
      { method: "PATCH", body: { enabled } }
    ),
  deleteMcpServer: (id: string) =>
    v2Fetch<{ deleted: boolean; servers: PersistedMcpServer[] }>(`/mcp/servers/${encodeURIComponent(id)}`, {
      method: "DELETE",
    }),
  syncMcpServerTools: (id: string) =>
    v2Fetch<{ server: PersistedMcpServer; tools: PersistedMcpServer["discoveredTools"] }>(
      `/mcp/servers/${encodeURIComponent(id)}/sync-tools`,
      { method: "POST", body: {} }
    ),
  invokeMcpTool: (id: string, toolName: string, args: Record<string, unknown>) =>
    v2Fetch<{ ok: boolean; result: unknown }>(`/mcp/servers/${encodeURIComponent(id)}/invoke`, {
      method: "POST",
      body: { toolName, arguments: args },
    }),

  // Connections & Embedding Probe
  listConnections: () => v2Fetch<{ connections: ApiConnection[] }>("/connections"),
  addConnection: (body: Omit<ApiConnection, "id" | "status">) =>
    v2Fetch<{ connection: ApiConnection; connections: ApiConnection[] }>("/connections", {
      method: "POST",
      body,
    }),
  testConnection: (body: { baseUrl: string; kind: string; airGapped?: boolean }) =>
    v2Fetch<{ ok: boolean; status: string; modelsCount?: number; latencyMs?: number; error?: string }>(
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
  probeEmbedding: (body: {
    runnerKind: EmbeddingRunnerKind;
    baseUrl: string;
    modelId: string;
    dimensions: number;
    sendDimensionsParam: boolean;
    queryPrefix?: string;
    documentPrefix?: string;
    airGapped?: boolean;
  }) => v2Fetch<EmbedProbeApiResponse>("/connections/probe-embedding", { method: "POST", body }),

  // Vault
  getVaultKeyring: () => v2Fetch<{ keyring: VaultKeyringRecord | null }>("/vault/keyring"),
  saveVaultKeyring: (keyring: VaultKeyringRecord) =>
    v2Fetch<{ keyring: VaultKeyringRecord }>("/vault/keyring", { method: "PUT", body: { keyring } }),
  listAuditEvents: () => v2Fetch<{ events: SecurityAuditEvent[] }>("/vault/audit-events"),
  appendAuditEvent: (body: {
    eventType: SecurityAuditEventType;
    severity: SecurityAuditSeverity;
    summary: string;
  }) => v2Fetch<{ event: SecurityAuditEvent }>("/vault/audit-events", { method: "POST", body }),
  updateVaultIndexingPolicy: (
    workspaceId: string,
    body: { vaultServerIndexingOptIn: boolean; piiRedactionMode: string }
  ) =>
    v2Fetch<{ workspace: WorkspaceRecord }>(
      `/vault/workspaces/${encodeURIComponent(workspaceId)}/indexing-policy`,
      { method: "PUT", body }
    ),

  // Access Control
  listAccessGrants: () => v2Fetch<{ grants: V2AccessGrant[] }>("/access/grants"),
  listIncomingGrants: () => v2Fetch<{ grants: V2AccessGrant[] }>("/access/grants/incoming"),
  resolveMemberByEmail: (email: string) =>
    v2Fetch<{ found: boolean; user: { uid: string; email: string; displayName: string } | null }>(
      `/access/grants/resolve-member?email=${encodeURIComponent(email)}`
    ),
  createAccessGrant: (body: Record<string, unknown>) =>
    v2Fetch<{ grant: V2AccessGrant }>("/access/grants", { method: "POST", body }),
  updateAccessGrant: (grantId: string, body: { role: "viewer" | "editor" | "admin" }) =>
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
      { method: "POST", body: {} }
    ),
  listShareLinks: () => v2Fetch<{ shareLinks: V2ShareLink[] }>("/access/share-links"),
  createShareLink: (body: Record<string, unknown>) =>
    v2Fetch<{ shareLink: V2ShareLink; rawToken: string }>("/access/share-links", {
      method: "POST",
      body,
    }),
  revokeShareLink: (linkId: string) =>
    v2Fetch<{ revoked: boolean }>(`/access/share-links/${encodeURIComponent(linkId)}`, {
      method: "DELETE",
    }),
  redeemShareLink: (token: string, password?: string) =>
    v2Fetch<{ grant: V2AccessGrant; redeemed: boolean }>("/access/share-links/redeem", {
      method: "POST",
      body: { token, password: password || "" },
    }),

  // Dynamic Domain Profiles & Layered Prompt Templates
  listDomainProfiles: () =>
    v2Fetch<{ profiles: DomainProfileConfig[]; stages: PromptStageDefinition[] }>(
      "/domains/profiles"
    ),
  createDomainProfile: (body: Partial<DomainProfileConfig> & { name: string; baseDomainKey?: string }) =>
    v2Fetch<{ profile: DomainProfileConfig }>("/domains/profiles", {
      method: "POST",
      body,
    }),
  updateDomainProfile: (profileId: string, body: Partial<DomainProfileConfig>) =>
    v2Fetch<{ profile: DomainProfileConfig }>(
      `/domains/profiles/${encodeURIComponent(profileId)}`,
      { method: "PATCH", body }
    ),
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
