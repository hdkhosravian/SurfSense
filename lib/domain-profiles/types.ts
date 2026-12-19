/**
 * Dynamic domain profile and layered prompt template types.
 * Mirrors backend/domain_profiles/presets.py & prompt_resolver.py.
 */

export type BuiltinDomainKey =
  | "financial"
  | "management"
  | "corporate_governance"
  | "clinical_patient"
  | "general";

export type DomainKey = BuiltinDomainKey | (string & {});

export type PromptStage =
  | "research_system"
  | "research_synthesis"
  | "query_planner"
  | "schema_extraction"
  | "table_schema_extraction"
  | "contextual_enrichment"
  | "vlm_ocr"
  | "studio_artifact"
  | "review_redline"
  | "questionnaire";

export interface PromptStageDefinition {
  stage: PromptStage;
  label: string;
  description: string;
  variables: string[];
}

export interface StagePromptPair {
  system?: string;
  user?: string;
  systemPrompt?: string;
  userTemplate?: string;
  version?: number;
}

export interface DomainUiLabels {
  workspaceBadge: string;
  reviewNavTitle: string;
  reviewNavCaption: string;
  reviewTabTitle: string;
  checklistTabTitle: string;
  reviewDocumentLabel: string;
  reviewButtonLabel: string;
  checklistButtonLabel: string;
  checklistExportFilename: string;
  reviewExportPrefix: string;
  researchPlaceholder: string;
  studioPlaceholder: string;
}

export interface DomainPrivacyDefaults {
  airGapMode: boolean;
  redactionBeforeCloud: boolean;
  piiMasking: boolean;
  phiMode: boolean;
}

export interface DomainProfileConfig {
  id: string;
  domainKey: DomainKey;
  name: string;
  englishName: string;
  description: string;
  icon: "landmark" | "briefcase" | "scale" | "stethoscope" | "sparkles" | string;
  isBuiltin: boolean;
  persona: string;
  terminology: string[];
  entityTypes: string[];
  documentCategories: string[];
  sensitivityFlags: string[];
  metricKeywords: string[];
  groupByCues: string[];
  reviewCriteria: string[];
  complianceTags: string[];
  defaultFolders: string[];
  defaultPrivacy: DomainPrivacyDefaults;
  safetyNotice: string;
  uiLabels: DomainUiLabels;
  starterPrompts: string[];
  defaultChecklistQuestions: string[];
  promptTemplates: Partial<Record<PromptStage, StagePromptPair>>;
  createdAt?: string | null;
  updatedAt?: string | null;
}

export type WorkspacePromptConfig = Partial<Record<PromptStage, StagePromptPair>>;

export interface ResolvedPromptView {
  stage: PromptStage;
  label: string;
  description: string;
  variables: string[];
  source:
    | "system_default"
    | "domain_preset"
    | "tenant_template"
    | "workspace_template"
    | "workspace_override"
    | "request_override"
    | string;
  version: number;
  systemPrompt: string;
  userTemplate: string;
  systemRendered: string;
  userRendered: string;
}
