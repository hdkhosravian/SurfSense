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

import type {
  BuiltinDomainKey,
  DomainKey,
  DomainProfileConfig,
  PromptStage,
  PromptStageDefinition,
  ResolvedPromptView,
  StagePromptPair,
  WorkspacePromptConfig,
} from "./domain-profiles/types";

export type {
  BuiltinDomainKey,
  DomainKey,
  DomainProfileConfig,
  PromptStage,
  PromptStageDefinition,
  ResolvedPromptView,
  StagePromptPair,
  WorkspacePromptConfig,
};

export type UniversalEntityType =
  | "person"
  | "character"
  | "organization"
  | "location"
  | "concept"
  | "medication"
  | "biomarker"
  | "financial_metric"
  | "clause"
  | "event"
  | "product"
  | "patient"
  | "physician"
  | "diagnosis"
  | "lab_result"
  | "vital_sign"
  | "allergy"
  | "procedure"
  | "symptom"
  | "visit"
  | "care_plan"
  | "employee"
  | "department"
  | "committee"
  | "resolution"
  | "policy"
  | "regulation"
  | "obligation"
  | "account"
  | "cost_center"
  | "tax_item"
  | "kpi"
  | "objective"
  | "project"
  | "milestone"
  | "stakeholder"
  | "risk"
  | "party"
  | "monetary_amount"
  | "metric"
  | "date"
  | "other";

export interface ExtractedEntity {
  name: string;
  type: UniversalEntityType;
  role?: string;
  aliases?: string[];
}

export type TemporalDateRole =
  | "effective"
  | "expiry"
  | "reporting_period"
  | "lab_date"
  | "amendment_date"
  | "narrative_time"
  | "event_date"
  | "other";

export interface ExtractedTemporalSpan {
  rawText: string;
  jalaliDate?: string;
  isoDate?: string;
  validFrom?: string;
  validTo?: string;
  dateRole: TemporalDateRole;
}

export interface DefinedTermEntry {
  term: string;
  definition: string;
}

export interface AdaptiveAttribute {
  key: string;
  value: string;
  category?: string;
}

export type SensitivityFlag =
  | "phi"
  | "pii"
  | "financial_confidential"
  | "financial_sensitive"
  | "privileged_legal"
  | "legal_privilege"
  | "hr_confidential"
  | "board_confidential"
  | "tax_confidential"
  | "strategic_confidential"
  | "clinical_critical"
  | "none";

export type PrivacyCloudGateMode = "off" | "warn" | "redact_before_cloud";

export type SectionExtractionSource = "llm" | "deterministic_fallback";

export interface TableColumnSemantic {
  header: string;
  role: string;
  unit?: string;
  currency?: string;
  scale?: string;
}

export interface DocumentSection {
  id: string;
  documentId: string;
  position: number;
  title: string;
  headingPath: string;
  text: string;
  startLine: number;
  endLine: number;
  pageStart?: number;
  pageEnd?: number;
  childChunkIds: string[];
  isTableSection?: boolean;
  tokenEstimate: number;
  /** Multi-label detected domains (e.g. finance, legal, health, narrative, technical, general). */
  domains: string[];
  /** Concise bilingual LLM retrieval summary for this parent section. */
  sectionSummary: string;
  entities?: ExtractedEntity[];
  temporalSpans?: ExtractedTemporalSpan[];
  definedTerms?: DefinedTermEntry[];
  /** Atomic claims, obligations, clinical findings, or narrative plot beats. */
  keyClaimsOrEvents?: string[];
  crossReferences?: string[];
  adaptiveAttributes?: AdaptiveAttribute[];
  sensitivityFlags?: SensitivityFlag[];
  extractionSource: SectionExtractionSource;
  extractionError?: string;
}

export interface DocumentChunk {
  id: string;
  section: string;
  pageLabel: string;
  text: string;
  position?: number;
  startLine?: number;
  endLine?: number;
  pageStart?: number;
  pageEnd?: number;
  parentSectionId?: string;
  headingPath?: string;
  llmContext?: string;
  embedding?: number[];
  embeddingIndexId?: string;
  isTable?: boolean;
  crossReferences?: string[];
  inheritedDomains?: string[];
  inheritedEntities?: string[];
  boundDefinitions?: string[];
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
  | "financial"
  | "management"
  | "governance"
  | "hr"
  | "legal"
  | "medical"
  | "clinical"
  | "corporate"
  | "contract"
  | "policy"
  | "report"
  | "security"
  | "general";

export interface ExtractedTable {
  id: string;
  documentId: string;
  documentTitle: string;
  parentSectionId?: string;
  sheetName?: string;
  headers: string[];
  rows: Record<string, string>[];
  rowCount: number;
  truncatedRows?: number;
  currencyUnit?: string;
  jalaliDate?: string;
  isoDate?: string;
  tablePurpose?: string;
  columnSemantics?: TableColumnSemantic[];
  footnotes?: string[];
  keyTakeaways?: string[];
  extractionSource?: SectionExtractionSource;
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

export type DocumentOrigin = "workspace" | "global";

export interface DirectoryPolicy {
  /** Whether direct file uploads, notes, web imports, and file moves are permitted in this directory. */
  allowUploads?: boolean;
  /** Freezes this directory against uploads, edits, renames, moves, and deletions. */
  readOnly?: boolean;
  /** Legal Hold / delete protection preventing trashing or deletion until explicitly released. */
  preventDelete?: boolean;
  /** Optional allowlist of accepted formats; null or empty means all formats are permitted. */
  allowedFormats?: DocumentFormat[] | null;
  /** Maximum individual file size in megabytes for this directory; null means unlimited (subject to system cap). */
  maxFileSizeMb?: number | null;
  /** Maximum cumulative size in megabytes for files inside this directory; null means unlimited. */
  maxTotalSizeMb?: number | null;
  /** Maximum number of files permitted in this directory; null means unlimited. */
  maxFiles?: number | null;
  /** When false, files stay in Staging/Draft mode inside Global Library and do not enter workspace chats. Defaults to true. */
  defaultSharedToWorkspaces?: boolean;
  /** Propagates readOnly, preventDelete, staging mode, and stricter format/size limits to descendant folders. Defaults to true. */
  inheritPoliciesToChildren?: boolean;
}

export interface SourceDocument {
  id: string;
  title: string;
  format: DocumentFormat;
  folderId: string | null;
  folderPath?: string;
  origin?: DocumentOrigin;
  originLabel?: string;
  contentSha256?: string;
  preventDelete?: boolean;
  isDeleted?: boolean;
  deletedAt?: string;
  originalFolderId?: string | null;
  originalFolderPath?: string;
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
  domainKey?: DomainKey;
  subjectRef?: string;
  customTags?: string[];
  domains?: string[];
  detectedGenres?: string[];
  timelineSummary?: {
    earliestIso?: string;
    latestIso?: string;
    jalaliSpan?: string;
  };
  sectionCount?: number;
  entityCount?: number;
  glossaryCount?: number;
  sensitivitySummary?: SensitivityFlag[];
  extractionStatus?: "complete" | "partial" | "fallback";
  supersedesDocId?: string;
  isSuperseded?: boolean;
  /** Lists carry the count only. The text and the chunks come with the details of one document. */
  chunkCount?: number;
  detailLoaded?: boolean;
  rawText?: string;
  sections?: DocumentSection[];
  extractedTables?: ExtractedTable[];
  extractedFacts?: ExtractedFact[];
  chunks: DocumentChunk[];
}

export interface FolderItem {
  id: string;
  name: string;
  parentId: string | null;
  description: string;
  /** Whether direct file uploads, notes, web imports, and file moves are permitted in this directory. Defaults to true. */
  allowUploads?: boolean;
  /** Optional advanced directory safety & governance policy (primarily enforced in Global Library). */
  policy?: DirectoryPolicy;
  deletedAt?: string;
  originalParentId?: string | null;
  originalPath?: string;
  createdAt?: string;
  updatedAt?: string;
}

export interface SourceScope {
  all: boolean;
  folderIds: string[];
  excludedFolderIds: string[];
  documentIds: string[];
  excludedDocumentIds: string[];
}

export interface GlobalLibraryWorkspacePolicy {
  /** Master switch allowing the user to disable Global Library usage inside a specific workspace. */
  enabled: boolean;
  /** Fine-grained folder/document scope over shareable Global Library items for this workspace. */
  scope: SourceScope;
}

export interface GlobalLibraryState {
  id: string;
  name: string;
  description: string;
  updatedAt: string;
  quotaLimitBytes: number;
  folders: FolderItem[];
  trashedFolders: FolderItem[];
  documents: SourceDocument[];
  trashedDocuments: SourceDocument[];
}

export interface CitationHit {
  index: number;
  chunkId: string;
  documentId: string;
  documentTitle: string;
  folderId?: string | null;
  folderPath?: string;
  sourceOrigin?: DocumentOrigin;
  sourceOriginLabel?: string;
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
  pageStart?: number;
  pageEnd?: number;
  parentSectionId?: string;
  parentSectionTitle?: string;
  parentSectionText?: string;
  parentSectionSummary?: string;
  parentDomains?: string[];
  boundDefinitions?: DefinedTermEntry[];
  sensitivityFlags?: SensitivityFlag[];
}export type RagProfile = "fast" | "balanced" | "max_precision";

export type QueryIntent =
  | "exact_lookup"
  | "analytical"
  | "analytical_computation"
  | "temporal_trend"
  | "multi_hop"
  | "bilingual"
  | "general";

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
}

/** One figure that a calculation used, as the document prints it. */
export interface CalculationSource {
  factId: string;
  documentId: string;
  documentTitle: string;
  format: string;
  /** Null when the text of the document leaves the row out, as it does in the middle of a long sheet. */
  chunkId: string | null;
  sheet: string;
  cell: string;
  page: number | null;
  row: string;
  column: string;
  printed: string;
  scale: string;
  check: "unchecked" | "tied" | "mismatch" | "confirmed";
}

export interface CalculationCheck {
  name: string;
  passed: boolean;
  detail: string;
}

/** Amounts are strings, because a JavaScript number loses digits above 2^53. */
export interface CalculationResult {
  lines: { entity: string; part: string; value: string; unit: string }[];
  checks: CalculationCheck[];
}

export interface Calculation {
  runId: string;
  status: "verified" | "computed" | "partial" | "needs_choice" | "not_found" | "refused";
  result: CalculationResult;
  sources: CalculationSource[];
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

/** What a document is. Dates are ISO days; null means that the document does not say. */
export interface DocumentRegister {
  documentId: string;
  company: string;
  basis: "" | "consolidated" | "separate";
  audited: boolean | null;
  issuedOn: string | null;
  periodStart: string | null;
  periodEnd: string | null;
  yearEndMonth: number;
  /** Field name to the words of the document that it was read from. */
  evidence: Record<string, string>;
  setByPerson: string[];
  unreadCount: number;
  unreadCells: string[];
  kind: "" | "contract" | "amendment" | "law" | "regulation" | "ruling" | "letter" | "report" | "other";
  number: string;
  parties: string[];
  signedOn: string | null;
  startsOn: string | null;
  endsOn: string | null;
  /** A decimal in full units, as text, so that no digit is lost. */
  amount: string | null;
  currency: "" | "IRR" | "IRT" | "IRN" | "USD" | "EUR";
  /** Fields that a model named and whose words are not in the document. */
  refusedFields: string[];
}

export type FullReviewItemState = "found" | "uncertain" | "not_found" | "failed" | "unreadable" | "pending";

export interface FullReviewSummary {
  total: number;
  states: Record<FullReviewItemState, number>;
  /** Finds that a person confirmed. */
  relevant: number;
  /** Finds that wait for a person. */
  waiting: number;
  sample: { size: number; checked: number; missed: number };
  everyDocumentRead: boolean;
  /** At worst, this share of the relevant documents was found (95% confidence). `null` until every decision is made. */
  lowestRecall: number | null;
}

export interface FullReviewThreshold {
  compare: ">" | ">=" | "<" | "<=";
  value: string | number;
  unit: "percent" | "rial" | "day";
}

export interface FullReview {
  id: string;
  workspaceId: string;
  criterion: string;
  threshold: FullReviewThreshold | null;
  status: "running" | "finished" | "stopped" | "failed";
  error: string | null;
  createdAt: string | null;
  summary: FullReviewSummary;
}

export interface FullReviewItem {
  id: string;
  documentId: string;
  title: string;
  state: FullReviewItemState;
  quotes: { start: number; end: number; text: string }[];
  note: string;
  decision: "" | "relevant" | "not_relevant";
  sampled: boolean;
}

export interface FullReviewScope {
  workspaceId: string;
  folderIds: string[];
  includeGlobalLibrary: boolean;
  includeSuperseded: boolean;
  kind: "" | "contract" | "law" | "regulation" | "ruling" | "report";
  startsFrom: string | null;
  startsTo: string | null;
}

/** One document changes another. Only a confirmed link takes part in an answer. */
export interface DocumentLink {
  id: string;
  documentId: string;
  documentTitle: string;
  /** `null` when the changed document is not among the files. */
  changesId: string | null;
  changesTitle: string;
  number: string;
  kind: "amends" | "replaces" | "repeals";
  /** Such as "ماده:5". Empty when the whole document changes. */
  clause: string;
  quote: string;
  state: "proposed" | "confirmed" | "rejected";
}

export interface FigureConcept {
  key: string;
  label: string;
  kind: string;
}

export interface FigureWording {
  name: string;
  concept: string;
}

export interface ResearchMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  createdAt: string;
  thinkingSummary?: string;
  /** Only on this screen: the answer failed or was stopped, so it was not saved. */
  failed?: boolean;
  mentionedDocIds?: string[];
  mentionedDocTitles?: string[];
  mentionedFolderIds?: string[];
  mentionedFolderPaths?: string[];
  citations?: CitationHit[];
  engineLabel?: string;
  ragProfile?: RagProfile;
  queryPlan?: QueryPlanResult;
  abstained?: boolean;
  abstentionReason?: string;
  calculation?: Calculation;
  numericAudit?: NumericAuditReport;
  numericWarning?: string;
  graphPaths?: string[];
  hopCount?: number;
}

export interface ResearchThread {
  id: string;
  title: string;
  updatedAt: string;
  /** Optional per-chat override; undefined inherits workspace policy, false excludes Global Library in this thread. */
  includeGlobalLibrary?: boolean;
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
  /** The model gave no usable reply, so this is only a list of extracts. */
  fallbackUsed?: boolean;
  mindmap?: {
    root: string;
    branches: MindMapBranch[];
  };
  flashcards?: FlashcardItem[];
  quiz?: QuizQuestion[];
  podcast?: {
    duration: string;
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
  /** The reviewed document. Sample data has none. */
  documentId?: string;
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

export type QuestionnaireAnswerValue =
  | "بله"
  | "خیر"
  | "بخشی"
  | "نامربوط"
  | "نیاز به بررسی";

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
  /** Which work the rules apply to. */
  scope: "redline" | "questionnaire" | "research" | "all";
  version: string;
  description: string;
  enabled: boolean;
  domainKey?: DomainKey | null;
  domains?: DomainKey[];
  rules: string[];
}

export interface ApiConnection {
  id: string;
  name: string;
  kind: "openai-compatible" | "ollama";
  baseUrl: string;
  status: "connected" | "untested" | "error";
  enabled: boolean;
  modelsCount: number;
}

export interface EgressHost {
  id: string;
  host: string;
  purpose: string;
  category: EgressCategory;
  allowed: boolean;
}

/** The kind of request that a network rule is about. */
export type EgressCategory = "local_llm" | "cloud_llm" | "web_import" | "mcp" | "general";

/** One row of the answer to "which model really does this work now?". */
export interface EffectiveModel {
  role: "answer" | "helper" | "vision" | "embedding" | "rerank";
  provider: string;
  modelId: string;
  /** Empty for anyone but the owner. */
  baseUrl: string;
  /** Why a call would be refused now, or null. */
  blockedReason: string | null;
}

/** An embedding index of the owner, as the server keeps it. */
export interface EmbeddingIndex {
  id: string;
  label: string;
  modelId: string;
  runnerKind: EmbeddingRunnerKind;
  baseUrl: string;
  dimensions: number;
  sendDimensionsParam: boolean;
  queryPrefix: string;
  documentPrefix: string;
  cosineFloor: number;
  status: "building" | "active" | "inactive" | "failed";
  documentsDone: number;
  documentsTotal: number;
  error: string | null;
  createdAt: string | null;
}

/** Result of the fixed code checks for Persian text. It does not measure the answers of a model. */
export interface QualityReport {
  id: string;
  overallScore: number;
  passed: boolean;
  threshold: number;
  sliceCount: number;
  slices: Array<{ id: string; title: string; passed: boolean; score: number; details: string }>;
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
  domainKey?: DomainKey;
  domainProfile?: Partial<DomainProfileConfig>;
  promptConfig?: WorkspacePromptConfig;
  airGapped?: boolean;
  accessRole?: string;
  /** With the vault on, the server indexes this workspace only after an opt-in. */
  vaultEnabled?: boolean;
  vaultServerIndexingOptIn?: boolean;
  folders: FolderItem[];
  documents: SourceDocument[];
  scope: SourceScope;
  /** Controls whether this workspace inherits Global Library documents and which global folders/files are included. */
  globalLibraryPolicy?: GlobalLibraryWorkspacePolicy;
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
  /** Target max tokens per Parent Section in the unified hierarchical chunker (default 1400). */
  parentMaxTokens?: number;
  /** Target max tokens per Child Chunk in the unified hierarchical chunker (default 340). */
  childMaxTokens?: number;
  /** Split oversized heading-less prose at embedding-cosine valleys when true. */
  enableSemanticBoundarySplit?: boolean;
  /** Run full LLM JSON-schema extraction on every parent section and every table. */
  enableFullSchemaExtraction?: boolean;
  /** Controls warning or automatic redaction when PHI/PII is detected prior to cloud calls. */
  privacyCloudGate?: PrivacyCloudGateMode;
}

/** The search settings that the screen saves. A helper model that is left out keeps the server's own choice. */
export type RagSettings = Pick<
  PersianRagConfig,
  "profile" | "topK" | "enableContextualChunking" | "enableNeighborExpansion"
> &
  Required<
    Pick<
      PersianRagConfig,
      "parentMaxTokens" | "childMaxTokens" | "enableSemanticBoundarySplit" | "enableFullSchemaExtraction"
    >
  > &
  Partial<Pick<PersianRagConfig, "utilityLlm" | "visionParseLlm">> & {
    reranker?: Omit<RerankerConfig, "candidatePool">;
  };export type NavSection =
  | "research"
  | "global-library"
  | "vault"
  | "atelier"
  | "redline"
  | "access"
  | "privacy";
