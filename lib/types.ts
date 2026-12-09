export type DocumentFormat =
  | "pdf"
  | "docx"
  | "xlsx"
  | "pptx"
  | "csv"
  | "image"
  | "epub"
  | "note"
  | "audio"
  | "web"
  | "markdown";

export type DocumentStatus = "ready" | "indexing" | "transcribing" | "failed";

export interface DocumentChunk {
  id: string;
  section: string;
  pageLabel: string;
  text: string;
}

export interface SourceDocument {
  id: string;
  title: string;
  format: DocumentFormat;
  folderId: string | null;
  status: DocumentStatus;
  progressPercent?: number;
  errorReason?: string;
  sizeBytes: number;
  updatedAt: string;
  summary: string;
  sourceUrl?: string;
  durationLabel?: string;
  chunks: DocumentChunk[];
}

export interface FolderItem {
  id: string;
  name: string;
  parentId: string | null;
  description: string;
}

export interface SourceScope {
  all: boolean;
  folderIds: string[];
  excludedFolderIds: string[];
  documentIds: string[];
  excludedDocumentIds: string[];
}

export interface CitationHit {
  index: number;
  chunkId: string;
  documentId: string;
  documentTitle: string;
  format: DocumentFormat;
  section: string;
  pageLabel: string;
  excerpt: string;
  contextBefore?: string;
  contextAfter?: string;
  score: number;
}

export type ResearchMode = "grounded" | "agentic";

export type AgentStepStatus = "done" | "running" | "needs-approval" | "rejected";

export interface AgentStep {
  id: string;
  toolName: string;
  summary: string;
  targetLabel?: string;
  status: AgentStepStatus;
}

export interface ResearchMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  mode?: ResearchMode;
  thinkingEnabled?: boolean;
  thinkingSummary?: string;
  attachedImageName?: string;
  mentionedDocTitles?: string[];
  citations?: CitationHit[];
  agentSteps?: AgentStep[];
  engineLabel?: string;
}

export interface ResearchThread {
  id: string;
  title: string;
  updatedAt: string;
  mode: ResearchMode;
  messages: ResearchMessage[];
}

export type ArtifactKind =
  | "mindmap"
  | "flashcards"
  | "quiz"
  | "podcast"
  | "slides"
  | "summary"
  | "webpage"
  | "infographic"
  | "document";

export interface MindMapBranch {
  id: string;
  label: string;
  detail: string;
  children: string[];
}

export interface FlashcardItem {
  id: string;
  front: string;
  back: string;
  sourceTitle: string;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  sourceTitle: string;
}

export interface PodcastLine {
  id: string;
  speaker: "سارا (میزبان)" | "آرش (تحلیل‌گر)";
  timestamp: string;
  text: string;
}

export interface SlideItem {
  id: string;
  title: string;
  subtitle: string;
  bullets: string[];
  takeaway: string;
}

export interface WebPageArtifactData {
  htmlTitle: string;
  tagline: string;
  kpis: { label: string; value: string }[];
  sections: { heading: string; body: string }[];
}

export interface InfographicArtifactData {
  headline: string;
  subtitle: string;
  points: { metric: string; title: string; detail: string }[];
}

export interface ScriptedDocumentArtifactData {
  fileFormat: "docx" | "xlsx" | "pdf";
  fileName: string;
  version: string;
  outline: string[];
  previewText: string;
}

export interface StudioArtifact {
  id: string;
  kind: ArtifactKind;
  title: string;
  createdAt: string;
  sourceCount: number;
  summary: string;
  mindmap?: {
    root: string;
    branches: MindMapBranch[];
  };
  flashcards?: FlashcardItem[];
  quiz?: QuizQuestion[];
  podcast?: {
    duration: string;
    voiceModel?: string;
    lines: PodcastLine[];
  };
  slides?: SlideItem[];
  brief?: {
    sections: { heading: string; body: string }[];
  };
  webpage?: WebPageArtifactData;
  infographic?: InfographicArtifactData;
  documentOutput?: ScriptedDocumentArtifactData;
}

export type RedlineDecision = "pending" | "accepted" | "rejected";

export interface RedlineClause {
  id: string;
  clauseNumber: string;
  heading: string;
  originalText: string;
  proposedText: string;
  rationale: string;
  playbookRef: string;
  riskLevel: "بالا" | "متوسط" | "کم";
  comment: string;
  internalNote: string;
  decision: RedlineDecision;
}

export type QuestionnaireAnswerValue = "بله" | "خیر" | "نامربوط" | "نیاز به بررسی";

export interface QuestionnaireRow {
  id: string;
  rowNumber: number;
  category: string;
  question: string;
  answer: QuestionnaireAnswerValue;
  detail: string;
  quote: string;
  sourceTitle: string;
  confidence: "بالا" | "متوسط" | "نیاز به بازبینی";
  confirmed: boolean;
  needsReview: boolean;
}

export interface JobPack {
  id: string;
  name: string;
  kind: "word-clauses/1" | "workbook-rows/1";
  version: string;
  description: string;
  installedAt: string;
  builtIn?: boolean;
}

export type ModelSlot =
  | "text_gen"
  | "image_gen"
  | "audio_gen"
  | "speech_to_text"
  | "embedder";

export interface ModelOption {
  id: string;
  slot: ModelSlot;
  name: string;
  provider: "محلی (llama.cpp)" | "محلی (ONNX / Whisper)" | "دور (API امن)";
  quantization: string;
  ramRequirement: string;
  contextWindow: string;
  isLocal: boolean;
  recommended?: boolean;
}

export interface ApiConnection {
  id: string;
  name: string;
  kind:
    | "openai-compatible"
    | "ollama"
    | "chatgpt-subscription"
    | "claude-plan"
    | "gemini";
  baseUrl: string;
  status: "connected" | "untested" | "error";
  enabled: boolean;
  modelsCount: number;
}

export interface EgressHost {
  id: string;
  host: string;
  purpose: string;
  allowed: boolean;
}

export interface PluginServer {
  id: string;
  name: string;
  description: string;
  transport: string;
  url?: string;
  enabled: boolean;
  verified: boolean;
}

export type ReduceMotionMode = "system" | "on" | "off";

export type TransformOperation =
  | "pdf-merge"
  | "pdf-split"
  | "pdf-watermark"
  | "pdf-page-numbers"
  | "office-to-pdf"
  | "spreadsheet-analysis";

export interface WorkspaceRecord {
  id: string;
  name: string;
  description: string;
  updatedAt: string;
  folders: FolderItem[];
  documents: SourceDocument[];
  scope: SourceScope;
  threads: ResearchThread[];
  artifacts: StudioArtifact[];
  redlines: RedlineClause[];
  questionnaireRows: QuestionnaireRow[];
}

export type NavSection = "research" | "vault" | "atelier" | "redline" | "privacy";
