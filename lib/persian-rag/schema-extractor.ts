import type {
  AdaptiveAttribute,
  DefinedTermEntry,
  DocumentChunk,
  DocumentSection,
  DomainProfileConfig,
  ExtractedEntity,
  ExtractedTable,
  ExtractedTemporalSpan,
  PrivacyCloudGateMode,
  RagEndpointConfig,
  SensitivityFlag,
  TableColumnSemantic,
  TemporalDateRole,
  UniversalEntityType,
} from "../types";
import { redactPiiForServerIndexing } from "../vault-crypto/pii-redactor";
import { extractTemporalInfo, toAsciiDigitsOnly } from "./fact-math-engine";
import { callConfiguredLlmStructuredJson } from "./llm-client";
import { extractCrossReferences } from "./structure-chunker";

const VALID_ENTITY_TYPES = new Set<UniversalEntityType>([
  "person",
  "character",
  "organization",
  "location",
  "concept",
  "medication",
  "biomarker",
  "financial_metric",
  "clause",
  "event",
  "product",
  "patient",
  "physician",
  "diagnosis",
  "lab_result",
  "vital_sign",
  "allergy",
  "procedure",
  "symptom",
  "visit",
  "care_plan",
  "employee",
  "department",
  "committee",
  "resolution",
  "policy",
  "regulation",
  "obligation",
  "account",
  "cost_center",
  "tax_item",
  "kpi",
  "objective",
  "project",
  "milestone",
  "stakeholder",
  "risk",
  "party",
  "monetary_amount",
  "metric",
  "date",
  "other",
]);

const VALID_DATE_ROLES = new Set<TemporalDateRole>([
  "effective",
  "expiry",
  "reporting_period",
  "lab_date",
  "amendment_date",
  "narrative_time",
  "event_date",
  "other",
]);

const VALID_SENSITIVITY_FLAGS = new Set<SensitivityFlag>([
  "phi",
  "pii",
  "financial_confidential",
  "privileged_legal",
  "hr_confidential",
  "board_confidential",
  "none",
]);

const SECTION_EXTRACTION_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    domains: {
      type: "array",
      items: { type: "string" },
      description:
        "1 to 4 concise domain/genre tags in lowercase English (e.g. finance, legal, health, narrative, technical, academic, corporate, policy, general).",
    },
    sectionSummary: {
      type: "string",
      description:
        "Concise 2-sentence Persian/bilingual retrieval context summarizing who/what/when and common search synonyms without altering any numbers or dosages.",
    },
    entities: {
      type: "array",
      items: {
        type: "object",
        properties: {
          name: { type: "string" },
          type: { type: "string" },
          role: { type: "string" },
          aliases: { type: "array", items: { type: "string" } },
        },
        required: ["name", "type"],
      },
    },
    temporalSpans: {
      type: "array",
      items: {
        type: "object",
        properties: {
          rawText: { type: "string" },
          jalaliDate: { type: "string" },
          isoDate: { type: "string" },
          validFrom: { type: "string" },
          validTo: { type: "string" },
          dateRole: { type: "string" },
        },
        required: ["rawText", "dateRole"],
      },
    },
    definedTerms: {
      type: "array",
      items: {
        type: "object",
        properties: {
          term: { type: "string" },
          definition: { type: "string" },
        },
        required: ["term", "definition"],
      },
    },
    keyClaimsOrEvents: {
      type: "array",
      items: { type: "string" },
      description:
        "3 to 8 atomic self-contained facts, obligations, thresholds, clinical findings, or narrative plot events preserving exact numbers.",
    },
    crossReferences: {
      type: "array",
      items: { type: "string" },
    },
    adaptiveAttributes: {
      type: "array",
      items: {
        type: "object",
        properties: {
          key: { type: "string" },
          value: { type: "string" },
          category: { type: "string" },
        },
        required: ["key", "value"],
      },
    },
    sensitivityFlags: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: ["domains", "sectionSummary"],
};

const TABLE_EXTRACTION_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  properties: {
    tablePurpose: {
      type: "string",
      description: "Concise 1-2 sentence description of what this table measures or records.",
    },
    columnSemantics: {
      type: "array",
      items: {
        type: "object",
        properties: {
          header: { type: "string" },
          role: { type: "string" },
          unit: { type: "string" },
          currency: { type: "string" },
          scale: { type: "string" },
        },
        required: ["header", "role"],
      },
    },
    footnotes: {
      type: "array",
      items: { type: "string" },
    },
    keyTakeaways: {
      type: "array",
      items: { type: "string" },
    },
  },
  required: ["tablePurpose", "columnSemantics"],
};

/** Detects PII/PHI/confidential sensitivity markers deterministically from raw text. */
export function detectSensitivityFlags(text: string): SensitivityFlag[] {
  if (!text) return [];
  const ascii = toAsciiDigitsOnly(text);
  const flags = new Set<SensitivityFlag>();

  // PII: Iranian national IDs, emails, phone numbers, IBAN/Shaba, card numbers
  if (
    /\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(ascii) ||
    /(?:کد\s*ملی|شماره\s*ملی|National\s*ID)\s*[:：]?\s*\d{10}\b/i.test(ascii) ||
    /(?:\+98|0098|0)9\d{9}\b/.test(ascii) ||
    /\bIR\d{24}\b/i.test(ascii)
  ) {
    flags.add("pii");
  }

  // PHI: Clinical patient identifiers, lab panels, prescriptions, diagnoses
  if (
    /(?:نام\s*بیمار|پرونده\s*پزشکی|شماره\s*پذیرش|تشخیص|نسخه\s*دارویی|HbA1c|FBS|Creatinine|Biopsy|Pathology|Patient\s*ID|MRN|ICD-10|mg\/dL|میلی‌گرم)/i.test(
      ascii
    )
  ) {
    flags.add("phi");
  }

  // Financial confidential
  if (
    /(?:محرمانه\s*مالی|حساب\s*بانکی|شبا|ترازنامه|صورت\s*سود\s*و\s*زیان|EBITDA|Revenue|Balance\s*Sheet|حقوق\s*و\s*دستمزد)/i.test(
      ascii
    )
  ) {
    flags.add("financial_confidential");
  }

  // Privileged legal
  if (
    /(?:محرمانگی|عدم\s*افشا|NDA|قرارداد|ماده\s+\d+|الحاقیه|وکالت|داوری|Privileged|Confidential\s+Agreement|Indemnity)/i.test(
      ascii
    )
  ) {
    flags.add("privileged_legal");
  }

  // HR confidential
  if (
    /(?:فیش\s*حقوقی|حقوق\s*و\s*دستمزد|پرونده\s*پرسنلی|ارزیابی\s*عملکرد\s*کارکنان|تخلف\s*انضباطی|قرارداد\s*کار|HR\s*Confidential|Payroll|Salary|Compensation)/i.test(
      ascii
    )
  ) {
    flags.add("hr_confidential");
  }

  // Board / corporate governance confidential
  if (
    /(?:مصوبه\s*هیئت[‌\s]*مدیره|صورت[‌\s]*جلسه\s*هیئت[‌\s]*مدیره|کمیته\s*حسابرسی|تعارض\s*منافع|سهامداران|مجمع\s*عمومی|Board\s*Resolution|Corporate\s*Governance|Audit\s*Committee)/i.test(
      ascii
    )
  ) {
    flags.add("board_confidential");
  }

  return Array.from(flags);
}

/**
 * Redacts direct personal/medical identifiers ONLY in the ephemeral text sent to an external cloud LLM
 * when `privacyCloudGate === "redact_before_cloud"`. Never mutates stored section or chunk text.
 */
export function redactSensitiveIdentifiersForCloud(text: string): string {
  const { redactedText } = redactPiiForServerIndexing(text);
  return redactedText.replace(
    /(کد\s*ملی|شماره\s*ملی|National\s*ID|Patient\s*ID|MRN)(\s*[:：]?\s*)[0-9۰-۹A-Za-z-]{6,16}/gi,
    "$1$2[REDACTED_ID]"
  );
}

/** Multi-label domain detector supporting finance, governance, hr, management, legal, health, narrative, technical, academic. */
export function detectSectionDomainsDeterministic(text: string): string[] {
  const sample = text.slice(0, 6000);
  const domains: string[] = [];

  if (
    /(?:ترازنامه|سود\s*و\s*زیان|جریان\s*وجوه\s*نقد|بدهکار|بستانکار|مالیات|ارزش\s*افزوده|فاکتور|درآمد|هزینه|ریال|تومان|بودجه|حسابرسی|EBITDA|revenue|balance\s*sheet|cash\s*flow|invoice|fiscal|ledger)/i.test(
      sample
    )
  ) {
    domains.push("finance");
  }
  if (
    /(?:حاکمیت\s*شرکتی|هیئت[‌\s]*مدیره|مجمع\s*عمومی|کمیته\s*حسابرسی|کمیته\s*ریسک|تعارض\s*منافع|مصوبه|سهامدار|آیین[‌\s]*نامه\s*داخلی|corporate\s*governance|board\s*of\s*directors|bylaws|audit\s*committee|compliance)/i.test(
      sample
    )
  ) {
    domains.push("corporate_governance");
  }
  if (
    /(?:منابع\s*انسانی|کارکنان|پرسنل|حقوق\s*و\s*مزایا|قانون\s*کار|مرخصی|بیمه\s*تامین\s*اجتماعی|جذب\s*و\s*استخدام|ارزیابی\s*عملکرد|\bHR\b|human\s*resources|payroll|onboarding|labor\s*law)/i.test(
      sample
    )
  ) {
    domains.push("hr");
  }
  if (
    /(?:OKR|KPI|شاخص\s*کلیدی|برنامه\s*راهبردی|مدیریت\s*پروژه|عملیات|فرایند|دستورالعمل\s*اجرایی|SOP|نقشه\s*راه|roadmap|strategy|quarterly\s*review|milestone)/i.test(
      sample
    )
  ) {
    domains.push("management");
  }
  if (
    /(?:قرارداد|ماده\s+[۰-۹0-9]|تبصره|فسخ|تعهدات|محرمانگی|داوری|الحاقیه|متمم|جریمه\s*تأخیر|مالکیت\s*فکری|article\s+\d+|clause\s+\d+|indemnity|governing\s*law|termination|contract|agreement)/i.test(
      sample
    )
  ) {
    domains.push("legal");
  }
  if (
    /(?:آزمایش|بیمار|تشخیص|دارو|دوز|پزشک|پاتولوژی|سونوگرافی|رادیولوژی|خون|ویزیت|نسخه|حساسیت\s*دارویی|SOAP|HbA1c|FBS|mg\/dL|patient|clinical|diagnosis|dosage|contraindication|symptom|therapy|pathology)/i.test(
      sample
    )
  ) {
    domains.push("health");
  }
  if (
    /(?:داستان|قصه|رمان|گفت:|لبخند\s*زد|نگاه\s*کرد|شخصیت\s*داستان|قهرمان|پرده\s+(?:اول|دوم|سوم|[۰-۹0-9])|صحنه\s+(?:اول|دوم|سوم|[۰-۹0-9])|prologue|epilogue|whispered|replied|narrator|novel|fiction|\bstory\b)/i.test(
      sample
    )
  ) {
    domains.push("narrative");
  }
  if (
    /(?:API|SDK|SQLite|PostgreSQL|Docker|Kubernetes|TypeScript|Python|معماری|الگوریتم|سرور|پایگاه\s*داده|پروتکل|latency|throughput|architecture|endpoint|schema)/i.test(
      sample
    )
  ) {
    domains.push("technical");
  }
  if (
    /(?:پژوهش|چکیده|یافته‌ها|روش‌شناسی|منابع|abstract|methodology|hypothesis|dataset|benchmark|citation|peer-reviewed)/i.test(
      sample
    )
  ) {
    domains.push("academic");
  }

  return domains.length > 0 ? domains.slice(0, 5) : ["general"];
}

function extractDefinedTermsDeterministic(text: string): DefinedTermEntry[] {
  const out: DefinedTermEntry[] = [];
  const seen = new Set<string>();
  const patterns = [
    /(?:منظور\s+از|اصطلاح)\s+[«"']?([^«»"':\n]{2,60})[»"']?\s+(?:عبارت\s+است\s+از|به\s+معنای|یعنی)\s+([^\n.!؟]{8,260})/g,
    /[«"]([^«»"\n]{2,50})[»"]\s+(?:means|shall\s+mean|refers\s+to)\s+([^\n.]{8,240})/gi,
  ];

  for (const re of patterns) {
    let match: RegExpExecArray | null;
    while ((match = re.exec(text)) !== null) {
      const term = match[1].trim();
      const def = match[2].trim();
      const key = term.toLowerCase();
      if (term.length >= 2 && def.length >= 6 && !seen.has(key)) {
        seen.add(key);
        out.push({ term, definition: def });
        if (out.length >= 8) return out;
      }
    }
  }
  return out;
}

/** Deterministic fallback extractor guaranteeing rich structured metadata even fully offline. */
export function buildDeterministicSectionMetadata(
  section: DocumentSection,
  documentTitle: string
): DocumentSection {
  const domains = detectSectionDomainsDeterministic(
    `${section.headingPath}\n${section.text}`
  );
  const temporal = extractTemporalInfo(section.text);
  const temporalSpans: ExtractedTemporalSpan[] = [];
  if (temporal.jalaliDate || temporal.isoDate || temporal.fiscalPeriod) {
    temporalSpans.push({
      rawText:
        temporal.jalaliDate ?? temporal.isoDate ?? temporal.fiscalPeriod ?? "",
      jalaliDate: temporal.jalaliDate,
      isoDate: temporal.isoDate,
      dateRole: domains.includes("health")
        ? "lab_date"
        : domains.includes("finance")
          ? "reporting_period"
          : domains.includes("legal")
            ? "effective"
            : domains.includes("narrative")
              ? "narrative_time"
              : "event_date",
    });
  }

  const definedTerms = extractDefinedTermsDeterministic(section.text);
  const crossReferences = extractCrossReferences(section.text);
  const sensitivityFlags = detectSensitivityFlags(section.text);
  const preview = section.text.replace(/\s+/g, " ").trim().slice(0, 180);

  return {
    ...section,
    domains,
    sectionSummary:
      section.sectionSummary && section.sectionSummary !== `${documentTitle} · ${section.title}`
        ? section.sectionSummary
        : `${documentTitle} — ${section.title}: ${preview}`,
    temporalSpans: temporalSpans.length > 0 ? temporalSpans : section.temporalSpans,
    definedTerms: definedTerms.length > 0 ? definedTerms : section.definedTerms,
    crossReferences:
      crossReferences.length > 0 ? crossReferences : section.crossReferences,
    sensitivityFlags:
      sensitivityFlags.length > 0 ? sensitivityFlags : section.sensitivityFlags,
    extractionSource: "deterministic_fallback",
  };
}

interface RawSectionLlmOutput {
  domains?: unknown;
  sectionSummary?: unknown;
  entities?: unknown;
  temporalSpans?: unknown;
  definedTerms?: unknown;
  keyClaimsOrEvents?: unknown;
  crossReferences?: unknown;
  adaptiveAttributes?: unknown;
  sensitivityFlags?: unknown;
}

function normalizeSectionLlmOutput(
  raw: RawSectionLlmOutput,
  fallback: DocumentSection
): DocumentSection {
  const domains = Array.isArray(raw.domains)
    ? Array.from(
        new Set(
          raw.domains
            .filter((d): d is string => typeof d === "string")
            .map((d) => d.trim().toLowerCase().slice(0, 40))
            .filter(Boolean)
        )
      ).slice(0, 6)
    : [];

  const sectionSummary =
    typeof raw.sectionSummary === "string" && raw.sectionSummary.trim().length > 8
      ? raw.sectionSummary.replace(/\s+/g, " ").trim().slice(0, 640)
      : fallback.sectionSummary;

  const entities: ExtractedEntity[] = Array.isArray(raw.entities)
    ? raw.entities
        .slice(0, 20)
        .filter(
          (e): e is Record<string, unknown> =>
            Boolean(e && typeof e === "object" && typeof (e as Record<string, unknown>).name === "string")
        )
        .map((e) => {
          const rawType = String(e.type ?? "other").trim().toLowerCase() as UniversalEntityType;
          return {
            name: String(e.name).trim().slice(0, 120),
            type: VALID_ENTITY_TYPES.has(rawType) ? rawType : "other",
            role:
              typeof e.role === "string" && e.role.trim()
                ? e.role.trim().slice(0, 100)
                : undefined,
            aliases: Array.isArray(e.aliases)
              ? e.aliases
                  .filter((a): a is string => typeof a === "string" && a.trim().length > 0)
                  .slice(0, 5)
                  .map((a) => a.trim().slice(0, 80))
              : undefined,
          };
        })
        .filter((e) => e.name.length > 0)
    : [];

  const temporalSpans: ExtractedTemporalSpan[] = Array.isArray(raw.temporalSpans)
    ? raw.temporalSpans
        .slice(0, 10)
        .filter(
          (t): t is Record<string, unknown> =>
            Boolean(t && typeof t === "object" && typeof (t as Record<string, unknown>).rawText === "string")
        )
        .map((t) => {
          const rawRole = String(t.dateRole ?? "other").trim().toLowerCase() as TemporalDateRole;
          const rawText = String(t.rawText).trim().slice(0, 100);
          const parsedFallback = extractTemporalInfo(rawText);
          return {
            rawText,
            jalaliDate:
              typeof t.jalaliDate === "string" && t.jalaliDate.trim()
                ? t.jalaliDate.trim().slice(0, 32)
                : parsedFallback.jalaliDate,
            isoDate:
              typeof t.isoDate === "string" && t.isoDate.trim()
                ? t.isoDate.trim().slice(0, 32)
                : parsedFallback.isoDate,
            validFrom:
              typeof t.validFrom === "string" && t.validFrom.trim()
                ? t.validFrom.trim().slice(0, 32)
                : undefined,
            validTo:
              typeof t.validTo === "string" && t.validTo.trim()
                ? t.validTo.trim().slice(0, 32)
                : undefined,
            dateRole: VALID_DATE_ROLES.has(rawRole) ? rawRole : "other",
          };
        })
        .filter((t) => t.rawText.length > 0)
    : [];

  const definedTerms: DefinedTermEntry[] = Array.isArray(raw.definedTerms)
    ? raw.definedTerms
        .slice(0, 12)
        .filter(
          (d): d is Record<string, unknown> =>
            Boolean(
              d &&
                typeof d === "object" &&
                typeof (d as Record<string, unknown>).term === "string" &&
                typeof (d as Record<string, unknown>).definition === "string"
            )
        )
        .map((d) => ({
          term: String(d.term).trim().slice(0, 120),
          definition: String(d.definition).trim().slice(0, 360),
        }))
        .filter((d) => d.term.length > 0 && d.definition.length > 0)
    : [];

  const keyClaimsOrEvents = Array.isArray(raw.keyClaimsOrEvents)
    ? raw.keyClaimsOrEvents
        .filter((c): c is string => typeof c === "string" && c.trim().length > 4)
        .slice(0, 10)
        .map((c) => c.replace(/\s+/g, " ").trim().slice(0, 280))
    : [];

  const llmCrossRefs = Array.isArray(raw.crossReferences)
    ? raw.crossReferences
        .filter((r): r is string => typeof r === "string" && r.trim().length > 1)
        .slice(0, 12)
        .map((r) => r.trim().slice(0, 72))
    : [];
  const mergedCrossRefs = Array.from(
    new Set([...(fallback.crossReferences ?? []), ...llmCrossRefs])
  ).slice(0, 16);

  const adaptiveAttributes: AdaptiveAttribute[] = Array.isArray(raw.adaptiveAttributes)
    ? raw.adaptiveAttributes
        .slice(0, 12)
        .filter(
          (a): a is Record<string, unknown> =>
            Boolean(
              a &&
                typeof a === "object" &&
                typeof (a as Record<string, unknown>).key === "string" &&
                typeof (a as Record<string, unknown>).value === "string"
            )
        )
        .map((a) => ({
          key: String(a.key).trim().slice(0, 72),
          value: String(a.value).trim().slice(0, 220),
          category:
            typeof a.category === "string" && a.category.trim()
              ? a.category.trim().slice(0, 40)
              : undefined,
        }))
        .filter((a) => a.key.length > 0 && a.value.length > 0)
    : [];

  const llmSensitivity = Array.isArray(raw.sensitivityFlags)
    ? raw.sensitivityFlags
        .filter((s): s is string => typeof s === "string")
        .map((s) => s.trim().toLowerCase() as SensitivityFlag)
        .filter((s) => VALID_SENSITIVITY_FLAGS.has(s) && s !== "none")
    : [];
  const mergedSensitivity = Array.from(
    new Set([...(fallback.sensitivityFlags ?? []), ...llmSensitivity])
  );

  return {
    ...fallback,
    domains: domains.length > 0 ? domains : fallback.domains,
    sectionSummary,
    entities: entities.length > 0 ? entities : fallback.entities,
    temporalSpans:
      temporalSpans.length > 0 ? temporalSpans : fallback.temporalSpans,
    definedTerms:
      definedTerms.length > 0 ? definedTerms : fallback.definedTerms,
    keyClaimsOrEvents:
      keyClaimsOrEvents.length > 0 ? keyClaimsOrEvents : fallback.keyClaimsOrEvents,
    crossReferences: mergedCrossRefs.length > 0 ? mergedCrossRefs : undefined,
    adaptiveAttributes:
      adaptiveAttributes.length > 0 ? adaptiveAttributes : undefined,
    sensitivityFlags:
      mergedSensitivity.length > 0 ? mergedSensitivity : undefined,
    extractionSource: "llm",
    extractionError: undefined,
  };
}

export interface ExtractSectionsParams {
  documentTitle: string;
  sections: DocumentSection[];
  utilityLlm: RagEndpointConfig;
  airGapped: boolean;
  enabled: boolean;
  privacyCloudGate?: PrivacyCloudGateMode;
  /** Optional subset of section IDs to retry (leaving already-extracted sections intact). */
  onlySectionIds?: Set<string>;
  domainProfile?: Partial<DomainProfileConfig>;
  systemPromptOverride?: string;
}

export interface ExtractSectionsResult {
  sections: DocumentSection[];
  llmExtractedCount: number;
  failedSectionIds: string[];
  providerLabel?: string;
}

/**
 * Runs full structured LLM schema extraction on EVERY parent section (no 200-chunk ceiling)
 * using bounded concurrency (5) and automatic fallback on offline/error.
 */
export async function extractAllSectionSchemas(
  params: ExtractSectionsParams
): Promise<ExtractSectionsResult> {
  const {
    documentTitle,
    sections,
    utilityLlm,
    airGapped,
    enabled,
    privacyCloudGate = "warn",
    onlySectionIds,
    domainProfile,
    systemPromptOverride,
  } = params;

  if (sections.length === 0) {
    return { sections: [], llmExtractedCount: 0, failedSectionIds: [] };
  }

  const baseSections = sections.map((sec) =>
    onlySectionIds && !onlySectionIds.has(sec.id)
      ? sec
      : buildDeterministicSectionMetadata(sec, documentTitle)
  );

  const canCallLlm =
    enabled &&
    utilityLlm.enabled &&
    utilityLlm.providerKind !== "disabled" &&
    !(airGapped && utilityLlm.providerKind === "gemini");

  if (!canCallLlm) {
    return {
      sections: baseSections,
      llmExtractedCount: baseSections.filter((s) => s.extractionSource === "llm").length,
      failedSectionIds: [],
    };
  }

  const isCloudProvider =
    utilityLlm.providerKind === "gemini" ||
    !/^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])/i.test(utilityLlm.baseUrl);

  const domainEntityHint = domainProfile?.entityTypes?.length
    ? `Prioritize domain entity types: ${domainProfile.entityTypes.join(", ")}.`
    : "";
  const systemPrompt =
    systemPromptOverride?.trim() ||
    [
      "You are a universal bilingual (Persian + English) structured metadata extractor for a high-precision multi-domain research system.",
      domainProfile?.name ? `Active Workspace Domain: ${domainProfile.name} (${domainProfile.domainKey || ""}).` : "",
      domainEntityHint,
      "Extract structured JSON strictly matching the schema for this parent section:",
      "1. domains: 1-5 concise lowercase tags describing this specific section (e.g. finance, corporate_governance, hr, management, legal, health, technical, academic, general).",
      "2. sectionSummary: 2 concise sentences in Persian (including key English/colloquial synonyms) explaining context, actors, time, and purpose.",
      "3. entities: key people, patients, departments, committees, board resolutions, HR policies, KPIs/OKRs, accounts, tax items, medications, biomarkers, financial metrics, legal clauses, or events with type & optional role/aliases.",
      "4. temporalSpans: every date, reporting period, lab date, validity window (validFrom/validTo), or review timeframe in this section.",
      "5. definedTerms: explicit definitions, acronyms, legal/governance terms, or clinical/financial definitions introduced here.",
      "6. keyClaimsOrEvents: 3-8 atomic self-contained facts, obligations, thresholds, clinical findings, HR rules, or governance resolutions.",
      "7. adaptiveAttributes: domain-specific structured key-value attributes.",
      "8. sensitivityFlags: include any of phi, pii, financial_confidential, privileged_legal, hr_confidential, board_confidential if applicable.",
      "CRITICAL ACCURACY RULE: Never alter, round, or hallucinate any number, monetary value, medication dosage, reference range, date, or clause number.",
    ]
      .filter(Boolean)
      .join("\n");

  const updated = [...baseSections];
  const targetIndices = updated
    .map((s, idx) => ({ s, idx }))
    .filter(({ s }) => !onlySectionIds || onlySectionIds.has(s.id))
    .map(({ idx }) => idx);

  let llmExtractedCount = updated.filter(
    (s, idx) => !targetIndices.includes(idx) && s.extractionSource === "llm"
  ).length;
  const failedSectionIds: string[] = [];
  let providerLabel: string | undefined;

  const concurrency = 5;
  for (let start = 0; start < targetIndices.length; start += concurrency) {
    const batch = targetIndices.slice(start, start + concurrency);
    await Promise.all(
      batch.map(async (idx) => {
        const sec = updated[idx];
        const hasSensitiveFlags = Boolean(
          sec.sensitivityFlags?.includes("phi") || sec.sensitivityFlags?.includes("pii")
        );
        const shouldRedact =
          isCloudProvider &&
          privacyCloudGate === "redact_before_cloud" &&
          hasSensitiveFlags;

        const safeText = shouldRedact
          ? redactSensitiveIdentifiersForCloud(sec.text)
          : sec.text;

        const userPrompt = [
          `Document Title: ${documentTitle}`,
          `Section Breadcrumb: ${sec.headingPath}`,
          sec.pageStart
            ? `Page Span: ${sec.pageStart}${sec.pageEnd && sec.pageEnd !== sec.pageStart ? `-${sec.pageEnd}` : ""}`
            : "",
          `Section Text (verbatim):\n${safeText.slice(0, 6500)}`,
        ]
          .filter(Boolean)
          .join("\n");

        const res = await callConfiguredLlmStructuredJson<RawSectionLlmOutput>({
          endpoint: utilityLlm,
          systemPrompt,
          userPrompt,
          jsonSchema: SECTION_EXTRACTION_JSON_SCHEMA,
          airGapped,
          timeoutMs: 18_000,
          maxRetries: 1,
        });

        if (res.ok && res.data) {
          updated[idx] = normalizeSectionLlmOutput(res.data, sec);
          llmExtractedCount += 1;
          providerLabel = res.providerLabel ?? providerLabel;
        } else if (
          res.rawText &&
          res.rawText.trim().length >= 10 &&
          !/^<!doctype|<html/i.test(res.rawText.trim())
        ) {
          // Graceful fallback for compact local GGUF/Ollama models that reply with a plain-text
          // Persian summary instead of strict JSON: preserve deterministic schema + LLM summary.
          updated[idx] = {
            ...sec,
            sectionSummary: res.rawText.trim().slice(0, 600),
            extractionSource: "llm",
            extractionError: undefined,
          };
          llmExtractedCount += 1;
          providerLabel = res.providerLabel ?? providerLabel;
        } else {
          updated[idx] = {
            ...sec,
            extractionSource: "deterministic_fallback",
            extractionError: res.error ?? "استخراج LLM این بخش ناموفق بود.",
          };
          failedSectionIds.push(sec.id);
        }
      })
    );
  }

  return {
    sections: updated,
    llmExtractedCount,
    failedSectionIds,
    providerLabel,
  };
}

interface RawTableLlmOutput {
  tablePurpose?: unknown;
  columnSemantics?: unknown;
  footnotes?: unknown;
  keyTakeaways?: unknown;
}

function buildDeterministicTableSemantics(
  table: ExtractedTable,
  sections: DocumentSection[]
): ExtractedTable {
  // Link table to best matching parent section by sheetName + multi-header overlap score
  let parentSectionId = table.parentSectionId;
  if (!parentSectionId && sections.length > 0) {
    let bestSection: DocumentSection | undefined;
    let bestScore = -1;
    const checkHeaders = table.headers.filter((h) => h.trim().length > 0).slice(0, 8);

    for (const sec of sections) {
      let score = sec.isTableSection ? 2 : 0;
      if (
        table.sheetName &&
        (sec.title.includes(table.sheetName) || sec.headingPath.includes(table.sheetName))
      ) {
        score += 5;
      }
      for (const h of checkHeaders) {
        if (sec.text.includes(h)) score += 2;
      }
      if (score > bestScore) {
        bestScore = score;
        bestSection = sec;
      }
    }
    parentSectionId =
      bestScore > 0 ? bestSection?.id : sections.find((s) => s.isTableSection)?.id;
  }

  const columnSemantics: TableColumnSemantic[] = table.headers.slice(0, 64).map((h) => {
    const lower = h.toLowerCase();
    let role = "attribute";
    if (/(?:تاریخ|ماه|سال|فصل|دوره|date|period|year|month)/i.test(lower)) {
      role = "temporal";
    } else if (/(?:مبلغ|فروش|هزینه|درآمد|بدهکار|بستانکار|سود|مانده|جمع|ریال|تومان|price|amount|total|revenue|cost|tax|vat)/i.test(lower)) {
      role = "currency_metric";
    } else if (/(?:تعداد|درصد|مقدار|دوز|نتیجه|رنج|واحد|count|qty|percent|dosage|result|range|unit)/i.test(lower)) {
      role = "numeric_metric";
    } else if (/(?:نام|شرح|عنوان|کد|محصول|بیمار|آزمایش|آیتم|ردیف|name|item|title|desc|test|code|entity)/i.test(lower)) {
      role = "entity_label";
    }
    return {
      header: h,
      role,
      currency: role === "currency_metric" ? table.currencyUnit : undefined,
    };
  });

  return {
    ...table,
    parentSectionId,
    tablePurpose:
      table.tablePurpose ??
      `جدول «${table.sheetName || table.documentTitle}» شامل ${table.rowCount} ردیف و ${table.headers.length} ستون.`,
    columnSemantics:
      table.columnSemantics && table.columnSemantics.length > 0
        ? table.columnSemantics
        : columnSemantics,
    extractionSource: table.extractionSource ?? "deterministic_fallback",
  };
}

/**
 * Runs structured LLM schema extraction on EVERY extracted table (purpose, column semantics,
 * units/currency/scale, footnotes, key takeaways) with bounded concurrency (4).
 */
export async function extractAllTableSchemas(params: {
  documentTitle: string;
  tables: ExtractedTable[];
  sections: DocumentSection[];
  utilityLlm: RagEndpointConfig;
  airGapped: boolean;
  enabled: boolean;
  privacyCloudGate?: PrivacyCloudGateMode;
  domainProfile?: Partial<DomainProfileConfig>;
  systemPromptOverride?: string;
}): Promise<{ tables: ExtractedTable[]; llmExtractedCount: number }> {
  const {
    documentTitle,
    tables,
    sections,
    utilityLlm,
    airGapped,
    enabled,
    privacyCloudGate = "warn",
    domainProfile,
    systemPromptOverride,
  } = params;

  if (tables.length === 0) {
    return { tables: [], llmExtractedCount: 0 };
  }

  const baseTables = tables.map((t) => buildDeterministicTableSemantics(t, sections));
  const canCallLlm =
    enabled &&
    utilityLlm.enabled &&
    utilityLlm.providerKind !== "disabled" &&
    !(airGapped && utilityLlm.providerKind === "gemini");

  if (!canCallLlm) {
    return { tables: baseTables, llmExtractedCount: 0 };
  }

  const isCloudProvider =
    utilityLlm.providerKind === "gemini" ||
    !/^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])/i.test(utilityLlm.baseUrl);

  const systemPrompt =
    systemPromptOverride?.trim() ||
    [
      "You are a precision bilingual (Persian + English) table schema analyst.",
      domainProfile?.name ? `Active Workspace Domain: ${domainProfile.name}.` : "",
      "Given table headers, sample rows (first 12 and last 4 rows), and document context, extract:",
      "1. tablePurpose: concise Persian description of the table's role.",
      "2. columnSemantics: for each header, its semantic role (entity_label, temporal, currency_metric, numeric_metric, percentage, status, reference_range, attribute), unit, currency, and numeric scale (e.g. میلیون ریال, billions USD) if present.",
      "3. footnotes: any unit/currency/caveat notes implied by headers or summary rows.",
      "4. keyTakeaways: 1-3 verifiable observations quoting exact values without rounding.",
    ]
      .filter(Boolean)
      .join("\n");

  const updated = [...baseTables];
  let llmExtractedCount = 0;
  const concurrency = 4;

  for (let start = 0; start < updated.length; start += concurrency) {
    const batchIndices = Array.from(
      { length: Math.min(concurrency, updated.length - start) },
      (_, offset) => start + offset
    );

    await Promise.all(
      batchIndices.map(async (idx) => {
        const tbl = updated[idx];
        const sampleRows = [
          ...tbl.rows.slice(0, 12),
          ...(tbl.rows.length > 16 ? tbl.rows.slice(-4) : tbl.rows.slice(12)),
        ];
        const previewLines = [
          `Headers: ${tbl.headers.join(" | ")}`,
          `Total Rows: ${tbl.rowCount}`,
          tbl.currencyUnit ? `Detected Currency: ${tbl.currencyUnit}` : "",
          ...sampleRows.map((row) =>
            tbl.headers.map((h) => String(row[h] ?? "")).join(" | ")
          ),
        ]
          .filter(Boolean)
          .join("\n");

        const tableHasSensitiveFlags = detectSensitivityFlags(previewLines).some(
          (f) => f === "phi" || f === "pii"
        );
        const shouldRedact =
          isCloudProvider &&
          privacyCloudGate === "redact_before_cloud" &&
          tableHasSensitiveFlags;

        const res = await callConfiguredLlmStructuredJson<RawTableLlmOutput>({
          endpoint: utilityLlm,
          systemPrompt,
          userPrompt: `Document: ${documentTitle}\nSheet/Table: ${tbl.sheetName || tbl.id}\n\n${(shouldRedact ? redactSensitiveIdentifiersForCloud(previewLines) : previewLines).slice(0, 4500)}`,
          jsonSchema: TABLE_EXTRACTION_JSON_SCHEMA,
          airGapped,
          timeoutMs: 16_000,
          maxRetries: 1,
        });

        if (res.ok && res.data) {
          const parsedCols: TableColumnSemantic[] = Array.isArray(res.data.columnSemantics)
            ? res.data.columnSemantics
                .slice(0, 64)
                .filter(
                  (c): c is Record<string, unknown> =>
                    Boolean(c && typeof c === "object" && typeof (c as Record<string, unknown>).header === "string")
                )
                .map((c) => ({
                  header: String(c.header).trim().slice(0, 120),
                  role:
                    typeof c.role === "string" && c.role.trim()
                      ? c.role.trim().slice(0, 64)
                      : "attribute",
                  unit:
                    typeof c.unit === "string" && c.unit.trim()
                      ? c.unit.trim().slice(0, 40)
                      : undefined,
                  currency:
                    typeof c.currency === "string" && c.currency.trim()
                      ? c.currency.trim().slice(0, 32)
                      : undefined,
                  scale:
                    typeof c.scale === "string" && c.scale.trim()
                      ? c.scale.trim().slice(0, 48)
                      : undefined,
                }))
            : [];

          updated[idx] = {
            ...tbl,
            tablePurpose:
              typeof res.data.tablePurpose === "string" && res.data.tablePurpose.trim()
                ? res.data.tablePurpose.replace(/\s+/g, " ").trim().slice(0, 380)
                : tbl.tablePurpose,
            columnSemantics:
              parsedCols.length > 0 ? parsedCols : tbl.columnSemantics,
            footnotes: Array.isArray(res.data.footnotes)
              ? res.data.footnotes
                  .filter((f): f is string => typeof f === "string" && f.trim().length > 0)
                  .slice(0, 12)
                  .map((f) => f.trim().slice(0, 260))
              : tbl.footnotes,
            keyTakeaways: Array.isArray(res.data.keyTakeaways)
              ? res.data.keyTakeaways
                  .filter((k): k is string => typeof k === "string" && k.trim().length > 0)
                  .slice(0, 6)
                  .map((k) => k.trim().slice(0, 260))
              : tbl.keyTakeaways,
            extractionSource: "llm",
          };
          llmExtractedCount += 1;
        }
      })
    );
  }

  return { tables: updated, llmExtractedCount };
}

export interface DocumentMetadataRollup {
  chunks: DocumentChunk[];
  domains: string[];
  timelineSummary?: {
    earliestIso?: string;
    latestIso?: string;
    jalaliSpan?: string;
  };
  sectionCount: number;
  entityCount: number;
  glossaryCount: number;
  sensitivitySummary: SensitivityFlag[];
  extractionStatus: "complete" | "partial" | "fallback";
  primaryJalaliDate?: string;
  primaryIsoDate?: string;
}

/**
 * Propagates Parent Section schemas + document-wide glossary definitions onto Child Chunks
 * (without EVER mutating `chunk.text`) and computes the Document-level multi-domain rollup.
 */
export function applySectionMetadataToChildrenAndRollup(params: {
  sections: DocumentSection[];
  chunks: DocumentChunk[];
  documentTitle: string;
}): DocumentMetadataRollup {
  const { sections, chunks, documentTitle } = params;
  const sectionById = new Map(sections.map((s) => [s.id, s]));

  // Document-wide glossary map for automatic term binding on every child chunk
  const glossaryList: DefinedTermEntry[] = [];
  const seenTerms = new Set<string>();
  const domainSet = new Set<string>();
  const entityNameSet = new Set<string>();
  const sensitivitySet = new Set<SensitivityFlag>();
  const isoDates: string[] = [];
  const jalaliDates: string[] = [];

  for (const sec of sections) {
    for (const d of sec.domains) {
      if (d && d !== "general") domainSet.add(d);
    }
    for (const e of sec.entities ?? []) {
      entityNameSet.add(e.name.toLowerCase());
    }
    for (const flag of sec.sensitivityFlags ?? []) {
      if (flag !== "none") sensitivitySet.add(flag);
    }
    for (const ts of sec.temporalSpans ?? []) {
      if (ts.isoDate) isoDates.push(ts.isoDate);
      if (ts.validFrom) isoDates.push(ts.validFrom);
      if (ts.validTo) isoDates.push(ts.validTo);
      if (ts.jalaliDate) jalaliDates.push(ts.jalaliDate);
    }
    for (const dt of sec.definedTerms ?? []) {
      const k = dt.term.toLowerCase();
      if (!seenTerms.has(k)) {
        seenTerms.add(k);
        glossaryList.push(dt);
      }
    }
  }

  const enrichedChunks: DocumentChunk[] = chunks.map((chunk) => {
    const parent = chunk.parentSectionId
      ? sectionById.get(chunk.parentSectionId)
      : undefined;
    if (!parent) return chunk;

    const inheritedDomains = parent.domains.slice(0, 6);
    const inheritedEntities = (parent.entities ?? [])
      .map((e) => e.name)
      .filter(Boolean)
      .slice(0, 12);

    // Auto-bind any document-wide defined terms referenced inside this child chunk
    const lowerChunk = chunk.text.toLowerCase();
    const matchedGlossary = glossaryList
      .filter(
        (dt) =>
          dt.term.length >= 2 &&
          (chunk.text.includes(dt.term) || lowerChunk.includes(dt.term.toLowerCase()))
      )
      .slice(0, 5);
    const boundDefinitions = matchedGlossary.map((dt) => dt.term);

    const claimsHint =
      parent.keyClaimsOrEvents && parent.keyClaimsOrEvents.length > 0
        ? `نکات کلیدی: ${parent.keyClaimsOrEvents.slice(0, 3).join("؛ ")}`
        : "";
    const defHint =
      matchedGlossary.length > 0
        ? `تعاریف مرتبط: ${matchedGlossary
            .map((d) => `${d.term} (${d.definition.slice(0, 90)})`)
            .join(" · ")}`
        : "";

    const composedContext = [
      parent.sectionSummary || `${documentTitle} · ${parent.title}`,
      claimsHint,
      defHint,
    ]
      .filter(Boolean)
      .join(" | ")
      .slice(0, 780);

    return {
      ...chunk,
      // Guarantee verbatim raw text is NEVER touched
      llmContext: composedContext,
      inheritedDomains: inheritedDomains.length > 0 ? inheritedDomains : undefined,
      inheritedEntities: inheritedEntities.length > 0 ? inheritedEntities : undefined,
      boundDefinitions: boundDefinitions.length > 0 ? boundDefinitions : undefined,
    };
  });

  const sortedIso = Array.from(new Set(isoDates)).sort();
  const sortedJalali = Array.from(new Set(jalaliDates)).sort();
  const timelineSummary =
    sortedIso.length > 0 || sortedJalali.length > 0
      ? {
          earliestIso: sortedIso[0],
          latestIso: sortedIso[sortedIso.length - 1],
          jalaliSpan:
            sortedJalali.length > 1
              ? `${sortedJalali[0]} تا ${sortedJalali[sortedJalali.length - 1]}`
              : sortedJalali[0],
        }
      : undefined;

  const llmCount = sections.filter((s) => s.extractionSource === "llm").length;
  const extractionStatus: "complete" | "partial" | "fallback" =
    sections.length > 0 && llmCount === sections.length
      ? "complete"
      : llmCount > 0
        ? "partial"
        : "fallback";

  const finalDomains =
    domainSet.size > 0 ? Array.from(domainSet).slice(0, 12) : ["general"];

  return {
    chunks: enrichedChunks,
    domains: finalDomains,
    timelineSummary,
    sectionCount: sections.length,
    entityCount: entityNameSet.size,
    glossaryCount: glossaryList.length,
    sensitivitySummary: Array.from(sensitivitySet),
    extractionStatus,
    primaryJalaliDate: sortedJalali[0],
    primaryIsoDate: sortedIso[0],
  };
}
