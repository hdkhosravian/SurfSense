import type {
  AgentStep,
  ApiConnection,
  ArtifactKind,
  CitationHit,
  QuestionnaireRow,
  ResearchMode,
  SourceDocument,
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
    const response = await fetch(url, {
      ...fetchInit,
      signal: controller.signal,
      headers: {
        "Content-Type": "application/json",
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
}

export function postResearchQuery(
  payload: {
    query: string;
    mode: ResearchMode;
    thinkingEnabled: boolean;
    useRemoteModel: boolean;
    airGapped: boolean;
    attachedImageName?: string;
    mentionedDocTitles?: string[];
    documents: SourceDocument[];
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
