import {
  DEFAULT_STAGE_PROMPTS,
  PROMPT_STAGE_DEFINITIONS,
  mergeDomainProfile,
} from "./presets";
import type {
  DomainProfileConfig,
  PromptStage,
  ResolvedPromptView,
  StagePromptPair,
  WorkspacePromptConfig,
} from "./types";

const VAR_PATTERN = /\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g;

export interface PromptResolutionInput {
  workspaceName?: string;
  domainKey?: string;
  domainProfile?: Partial<DomainProfileConfig> | null;
  workspacePromptConfig?: WorkspacePromptConfig | null;
  dbTemplates?: Partial<
    Record<
      PromptStage,
      {
        systemPrompt?: string;
        userTemplate?: string;
        version?: number;
        source?: string;
      }
    >
  >;
  requestOverrides?: Partial<Record<PromptStage, StagePromptPair>>;
  activePackRules?: string[];
  language?: string;
}

export interface ResolvedPromptResult {
  stage: PromptStage;
  source: string;
  version: number;
  systemTemplate: string;
  userTemplate: string;
  systemRendered: string;
  userRendered: string;
  variables: Record<string, string>;
}

/** Single-pass placeholder substitution prevents recursive template injection. */
export function renderPromptTemplate(
  template: string,
  variables: Record<string, string | string[] | number | boolean | null | undefined>
): string {
  if (!template) return "";
  const replaced = template.replace(VAR_PATTERN, (_match, rawKey: string) => {
    if (!(rawKey in variables)) return "";
    const val = variables[rawKey];
    if (val === null || val === undefined) return "";
    if (Array.isArray(val)) {
      return val.filter((item) => item !== null && item !== undefined).join("، ");
    }
    return String(val);
  });
  return replaced.replace(/\n{3,}/g, "\n\n").trim();
}

export function buildPromptVariables(
  input: PromptResolutionInput,
  runtimeVars?: Record<string, string | string[] | number | boolean | null | undefined>
): Record<string, string> {
  const profile = mergeDomainProfile(input.domainKey, input.domainProfile);
  const criteriaLines = (profile.reviewCriteria ?? []).map((item) => `- ${item}`).join("\n");
  const activeRules =
    input.activePackRules && input.activePackRules.length > 0
      ? "قوانین و دستورالعمل‌های فعال بسته کاری:\n" +
        input.activePackRules.map((rule) => `- ${rule}`).join("\n")
      : "";

  const vars: Record<string, string> = {
    workspace_name: input.workspaceName || "فضای کاری",
    domain_key: profile.domainKey,
    domain_name: profile.name,
    domain_description: profile.description,
    persona: profile.persona,
    terminology: (profile.terminology ?? []).join("، "),
    entity_types: (profile.entityTypes ?? []).join(", "),
    sensitivity_flags: (profile.sensitivityFlags ?? []).join(", "),
    metric_keywords: (profile.metricKeywords ?? []).join("، "),
    review_criteria: criteriaLines,
    safety_notice: profile.safetyNotice || "",
    active_rules: activeRules,
    language: input.language || "فارسی",
    // The atelier names the output it makes; a preview of the prompt shows this.
    artifact_label: "خروجی کارگاه",
  };

  if (runtimeVars) {
    for (const [k, v] of Object.entries(runtimeVars)) {
      if (v === null || v === undefined) {
        vars[k] = "";
      } else if (Array.isArray(v)) {
        vars[k] = v.join("، ");
      } else {
        vars[k] = String(v);
      }
    }
  }
  return vars;
}

export function resolveStagePrompt(
  stage: PromptStage,
  input: PromptResolutionInput,
  runtimeVars?: Record<string, string | string[] | number | boolean | null | undefined>
): ResolvedPromptResult {
  const profile = mergeDomainProfile(input.domainKey, input.domainProfile);
  const baseDefault = DEFAULT_STAGE_PROMPTS[stage] ?? DEFAULT_STAGE_PROMPTS.research_system;

  let systemTemplate = baseDefault.system;
  let userTemplate = baseDefault.user;
  let source = "system_default";
  let version = 1;

  const profilePair = profile.promptTemplates?.[stage];
  if (profilePair) {
    const sys = profilePair.systemPrompt ?? profilePair.system;
    const usr = profilePair.userTemplate ?? profilePair.user;
    if (sys) {
      systemTemplate = sys;
      source = "domain_preset";
    }
    if (usr) {
      userTemplate = usr;
      source = "domain_preset";
    }
  }

  const dbPair = input.dbTemplates?.[stage];
  if (dbPair) {
    if (dbPair.systemPrompt) {
      systemTemplate = dbPair.systemPrompt;
      source = dbPair.source || "workspace_template";
    }
    if (dbPair.userTemplate) {
      userTemplate = dbPair.userTemplate;
      source = dbPair.source || "workspace_template";
    }
    if (dbPair.version) {
      version = dbPair.version;
    }
  }

  const wsPair = input.workspacePromptConfig?.[stage];
  if (wsPair) {
    const sys = wsPair.systemPrompt ?? wsPair.system;
    const usr = wsPair.userTemplate ?? wsPair.user;
    if (sys) {
      systemTemplate = sys;
      source = "workspace_override";
    }
    if (usr) {
      userTemplate = usr;
      source = "workspace_override";
    }
    if (wsPair.version) {
      version = wsPair.version;
    }
  }

  const reqPair = input.requestOverrides?.[stage];
  if (reqPair) {
    const sys = reqPair.systemPrompt ?? reqPair.system;
    const usr = reqPair.userTemplate ?? reqPair.user;
    if (sys) {
      systemTemplate = sys;
      source = "request_override";
    }
    if (usr) {
      userTemplate = usr;
      source = "request_override";
    }
  }

  const variables = buildPromptVariables(input, runtimeVars);
  return {
    stage,
    source,
    version,
    systemTemplate,
    userTemplate,
    systemRendered: renderPromptTemplate(systemTemplate, variables),
    userRendered: renderPromptTemplate(userTemplate, variables),
    variables,
  };
}

export function resolveWorkspacePrompts(
  input: PromptResolutionInput,
  runtimeVars?: Record<string, string | string[] | number | boolean | null | undefined>
): ResolvedPromptView[] {
  return PROMPT_STAGE_DEFINITIONS.map((def) => {
    const resolved = resolveStagePrompt(def.stage, input, runtimeVars);
    return {
      stage: def.stage,
      label: def.label,
      description: def.description,
      variables: def.variables,
      source: resolved.source,
      version: resolved.version,
      systemPrompt: resolved.systemTemplate,
      userTemplate: resolved.userTemplate,
      systemRendered: resolved.systemRendered,
      userRendered: resolved.userRendered,
    };
  });
}
