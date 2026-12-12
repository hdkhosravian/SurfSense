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
  position?: number;
  startLine?: number;
  endLine?: number;
  headingPath?: string;
  llmContext?: string;
  embedding?: number[];
  embeddingIndexId?: string;
  isTable?: boolean;
  crossReferences?: string[];
}

export type ParseStrategy =
  | "text_layer"
  | "docx_native"
  | "vlm_markdown"
  | "hybrid_pdf_vlm"
  | "spreadsheet_native"
  | "docling"
  | "manual";

export type DocumentCategory =
  | "accounting"
  | "legal"
  | "medical"
  | "corporate"
  | "general";

export interface ExtractedTable {
  id: string;
  documentId: string;
  documentTitle: string;
  sheetName?: string;
  headers: string[];
  rows: Record<string, string>[];
  rowCount: number;
  truncatedRows?: number;
  currencyUnit?: string;
  jalaliDate?: string;
  isoDate?: string;
}

export interface ExtractedFact {
  id: string;
  documentId: string;
  documentTitle: string;
  chunkId?: string;
  metric: string;
  entity?: string;
  numericValue: number;
  rawValueText: string;
  unit?: string;
  currency?: string;
  jalaliDate?: string;
  isoDate?: string;
  fiscalPeriod?: string;
  confidence?: number;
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
  parseStrategy?: ParseStrategy;
  chunkingPolicyVersion?: string;
  embeddingIndexId?: string;
  bidiWarning?: boolean;
  triageScore?: number;
  jalaliDate?: string;
  isoDate?: string;
  fiscalPeriod?: string;
  documentCategory?: DocumentCategory;
  supersedesDocId?: string;
  extractedTables?: ExtractedTable[];
  extractedFacts?: ExtractedFact[];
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
  headingPath?: string;
  llmContext?: string;
  semanticScore?: number;
  lexicalScore?: number;
  rerankScore?: number;
  expandedNeighbor?: boolean;
  expandedReference?: boolean;
  jalaliDate?: string;
  isoDate?: string;
  supersedesDocId?: string;
  supersededByTitle?: string;
  startLine?: number;
  endLine?: number;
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

export type RagProfile = "fast" | "balanced" | "max_precision";

export type QueryIntent =
  | "exact_lookup"
  | "analytical"
  | "analytical_computation"
  | "temporal_trend"
  | "multi_hop"
  | "bilingual"
  | "general";

export type MathComputationOperation =
  | "sum"
  | "avg"
  | "count"
  | "min"
  | "max"
  | "pct_change"
  | "balance"
  | "comparison";

export interface QueryDateRange {
  startJalali?: string;
  endJalali?: string;
  startIso?: string;
  endIso?: string;
}

export interface QueryPlanResult {
  semanticQuery: string;
  lexicalVariants: string[];
  queryIntent: QueryIntent;
  dynamicSemanticWeight: number;
  usedLlm: boolean;
  latencyMs: number;
  cacheHit?: boolean;
  subQueries?: string[];
  dateRange?: QueryDateRange;
  needsMathTool?: boolean;
  mathOperation?: MathComputationOperation;
}

export interface MathBreakdownEntry {
  label: string;
  value: number;
  rawText?: string;
  unit?: string;
  currency?: string;
  documentTitle: string;
  jalaliDate?: string;
}

export interface MathComputationResult {
  operation: MathComputationOperation;
  metricLabel: string;
  resultValue: number;
  formattedValue: string;
  unit?: string;
  currency?: string;
  matchedCount: number;
  totalScanned: number;
  formulaSummary: string;
  currencyWarning?: string;
  breakdown: MathBreakdownEntry[];
}

export interface NumericAuditIssue {
  numberText: string;
  contextSnippet: string;
  reason: string;
}

export interface NumericAuditReport {
  passed: boolean;
  totalNumbersChecked: number;
  groundedCount: number;
  ungroundedIssues: NumericAuditIssue[];
}

export interface MultiHopTraceStep {
  stepNumber: number;
  label: string;
  detail: string;
  hitsCount?: number;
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
  ragProfile?: RagProfile;
  queryPlan?: QueryPlanResult;
  abstained?: boolean;
  abstentionReason?: string;
  mathComputations?: MathComputationResult[];
  numericAudit?: NumericAuditReport;
  multiHopTrace?: MultiHopTraceStep[];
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

export type EmbeddingRunnerKind =
  | "openai_compatible"
  | "gemini"
  | "local_lexical_fallback";

export type EmbeddingIndexState = "active" | "building" | "retired";

export interface EmbeddingIndexRecord {
  id: string;
  label: string;
  runnerKind: EmbeddingRunnerKind;
  baseUrl: string;
  modelId: string;
  dimensions: number;
  sendDimensionsParam: boolean;
  cosineFloor: number;
  semanticWeight: number;
  queryPrefix?: string;
  documentPrefix?: string;
  maxTokens: number;
  state: EmbeddingIndexState;
  chunkCount: number;
  createdAt: string;
  lastProbedAt?: string;
}

export type RagEndpointProviderKind =
  | "openai_compatible"
  | "gemini"
  | "disabled";

export interface RagEndpointConfig {
  providerKind: RagEndpointProviderKind;
  baseUrl: string;
  modelId: string;
  enabled: boolean;
}

export type RerankerProviderKind =
  | "external_rerank"
  | "llm_listwise"
  | "disabled";

export interface RerankerConfig {
  providerKind: RerankerProviderKind;
  baseUrl: string;
  modelId: string;
  enabled: boolean;
  candidatePool: number;
}

export interface PersianRagConfig {
  profile: RagProfile;
  embeddingIndexes: EmbeddingIndexRecord[];
  activeIndexId: string;
  utilityLlm: RagEndpointConfig;
  visionParseLlm: RagEndpointConfig;
  reranker: RerankerConfig;
  enableContextualChunking: boolean;
  enableNeighborExpansion: boolean;
  neighborWindowSize: number;
  topK: number;
}

export interface PersianTriageReport {
  passed: boolean;
  recommendedStrategy: "text_layer" | "docx_native" | "vlm_markdown";
  score: number;
  reasons: string[];
  presentationFormsRatio: number;
  replacementCharCount: number;
  isolatedCharRatio: number;
  hasMarkdownTable: boolean;
}

export type PersianEvalSliceId =
  | "medical"
  | "legal"
  | "bidi_triage"
  | "bilingual_tech"
  | "colloquial_zwnj"
  | "multi_turn"
  | "distractor_needle"
  | "exact_math"
  | "abstention"
  | "amendment_versioning";

export interface PersianEvalSliceResult {
  id: PersianEvalSliceId;
  label: string;
  casesTotal: number;
  top1Hits: number;
  top5Hits: number;
  mrr: number;
  scoreOutOf100: number;
  notes: string;
}

export interface PersianEvalReport {
  ranAt: string;
  profile: RagProfile;
  overallScore: number;
  passedTarget80: boolean;
  avgLatencyMs: number;
  usedLiveLlm: boolean;
  slices: PersianEvalSliceResult[];
}

export type NavSection = "research" | "vault" | "atelier" | "redline" | "privacy";
