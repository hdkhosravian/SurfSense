import type {
  DomainProfileConfig,
  QueryIntent,
  QueryPlanResult,
  RagEndpointConfig,
  RagProfile,
} from "../types";
import {
  detectMathIntent,
  extractQueryDateRange,
  toAsciiDigitsOnly,
  toPersianDigitsOnly,
} from "./fact-math-engine";
import { callConfiguredLlm, parseLooseJsonObject } from "./llm-client";

export interface ConversationTurn {
  role: "user" | "assistant";
  content: string;
}

export interface PlanPersianQueryParams {
  query: string;
  history?: ConversationTurn[];
  profile: RagProfile;
  utilityLlm: RagEndpointConfig;
  airGapped: boolean;
  defaultSemanticWeight?: number;
  domainProfile?: Partial<DomainProfileConfig>;
  systemPromptOverride?: string;
}

const INTENT_SEMANTIC_WEIGHTS: Record<QueryIntent, number> = {
  exact_lookup: 0.45,
  analytical: 0.72,
  analytical_computation: 0.52,
  temporal_trend: 0.62,
  multi_hop: 0.68,
  bilingual: 0.7,
  general: 0.65,
};

const QUERY_PLAN_CACHE = new Map<string, QueryPlanResult>();
const MAX_CACHE_ENTRIES = 64;

export function clearQueryPlanCache(): void {
  QUERY_PLAN_CACHE.clear();
}

function getCacheKey(
  query: string,
  history: ConversationTurn[] | undefined,
  profile: RagProfile,
  endpoint: RagEndpointConfig,
  airGapped: boolean
): string {
  const lastTurn =
    history
      ?.slice(-2)
      .map((t) => `${t.role}:${t.content.slice(0, 80)}`)
      .join("|") ?? "";
  return `${profile}::${airGapped ? "offline" : "online"}::${endpoint.providerKind}::${endpoint.baseUrl.trim()}::${endpoint.modelId.trim()}::${query.trim()}::${lastTurn}`;
}

function readCache(key: string): QueryPlanResult | undefined {
  const existing = QUERY_PLAN_CACHE.get(key);
  if (!existing) return undefined;
  QUERY_PLAN_CACHE.delete(key);
  QUERY_PLAN_CACHE.set(key, existing);
  return existing;
}

function writeCache(key: string, value: QueryPlanResult): void {
  if (QUERY_PLAN_CACHE.has(key)) {
    QUERY_PLAN_CACHE.delete(key);
  } else if (QUERY_PLAN_CACHE.size >= MAX_CACHE_ENTRIES) {
    const oldest = QUERY_PLAN_CACHE.keys().next().value;
    if (oldest) QUERY_PLAN_CACHE.delete(oldest);
  }
  QUERY_PLAN_CACHE.set(key, value);
}

/**
 * Generates Persian <-> Latin digit equivalents strictly inside query lexicalVariants
 * without ever mutating stored document text.
 */
export function expandDigitQueryVariants(terms: string[]): string[] {
  const out = new Set<string>();
  for (const term of terms) {
    const trimmed = term.trim();
    if (!trimmed) continue;
    out.add(trimmed);
    if (/[0-9]/.test(trimmed)) {
      const fa = toPersianDigitsOnly(trimmed);
      if (fa !== trimmed) out.add(fa);
    }
    if (/[۰-۹٠-٩]/.test(trimmed)) {
      const en = toAsciiDigitsOnly(trimmed);
      if (en !== trimmed) out.add(en);
    }
  }
  return Array.from(out);
}

/**
 * Generates query-side-only Persian/Arabic orthographic (ک/ك, ی/ي, ه/ة), ZWNJ, and digit
 * equivalents for lexical recall without ever normalizing or mutating stored document text.
 */
export function expandPersianQueryVariants(terms: string[]): string[] {
  const baseTerms = expandDigitQueryVariants(terms);
  const out = new Set<string>(baseTerms);

  for (const term of baseTerms) {
    // Persian <-> Arabic Kaf/Yeh/Teh-Marbuta query equivalents
    if (/[كيىة]/.test(term)) {
      const faForm = term
        .replace(/ك/g, "ک")
        .replace(/[يى]/g, "ی")
        .replace(/ة/g, "ه");
      if (faForm !== term) out.add(faForm);
    }
    if (/[کی]/.test(term)) {
      const arForm = term.replace(/ک/g, "ك").replace(/ی/g, "ي");
      if (arForm !== term) out.add(arForm);
    }
    // ZWNJ query-side equivalents (never mutating corpus text)
    if (term.includes("\u200c")) {
      out.add(term.replace(/\u200c/g, ""));
      out.add(term.replace(/\u200c/g, " "));
    } else if (/^(?:می|نمی)[\u0600-\u06FF]{2,}$/.test(term)) {
      const prefix = term.startsWith("نمی") ? "نمی" : "می";
      const rest = term.slice(prefix.length);
      out.add(`${prefix}\u200c${rest}`);
    } else if (/^[\u0600-\u06FF]{3,}(?:ها|های|تر|ترین)$/.test(term)) {
      const suffMatch = term.match(/^([\u0600-\u06FF]{3,})(های|ها|ترین|تر)$/);
      if (suffMatch) {
        out.add(`${suffMatch[1]}\u200c${suffMatch[2]}`);
      }
    }
  }

  return Array.from(out);
}

/** Detects query intent heuristically without mutating input characters. */
export function inferIntentWithoutNormalization(query: string): QueryIntent {
  const mathCheck = detectMathIntent(query);
  const dateRange = extractQueryDateRange(query);

  const hasTemporalTrend =
    /(?:(?:^|[\s،؛.؟!()\-])(?:روند|سیر)(?:$|[\s،؛.؟!()\-])|تغییرات|از\s+[^\s]+\s+تا|طی\s+دوره|مقایسه\s+دوره|در\s+طول\s+زمان|رشد\s+فصلی|تغییر\s+کرده|\btrend\b|over\s+time|from\s+\d{4}\s+to\s+\d{4}|quarter\s+over\s+quarter|year\s+over\s+year|compared\s+to\s+(?:last|previous))/i.test(
      query
    ) ||
    Boolean(
      dateRange &&
        /(?:(?:^|[\s،؛.؟!()\-])روند(?:$|[\s،؛.؟!()\-])|تغییر|مقایسه|افت|رشد|\btrend\b|\bgrowth\b|\bchange\b|\bcompare\b)/i.test(
          query
        )
    );

  const hasMultiHop =
    /(?:هم‌خوانی|تطبیق|تعارض|تناقض|مقایسه\s+بین|تلفیق|بر\s*اساس\s+قرارداد.*(?:فاکتور|مالی|پرداخت)|الحاقیه|اصلاحیه|جایگزین|آخرین\s+نسخه|\bamendment\b|\baddendum\b|\bsupersed|\breconcil|\bdiscrepancy\b|conflict\s+between|according\s+to\s+.{0,40}(?:contract|agreement)|latest\s+version)/i.test(
      query
    );

  if (mathCheck.needsMath) return "analytical_computation";
  if (hasMultiHop) return "multi_hop";
  if (hasTemporalTrend) return "temporal_trend";

  const hasLatinCode = /\b[A-Za-z][A-Za-z0-9-]{1,}\b/.test(query);
  const hasPersian = /[\u0600-\u06FF]/.test(query);
  const hasStandaloneNumber =
    /(?:^|[\s:(\-–—])[\d۰-۹٠-٩]+(?:[./,][\d۰-۹٠-٩]+)?(?=$|[\s%٪)\-–—،.؟!]|(?:mg|ml|dl|g)\b)/i.test(
      query
    );
  const hasExactMarker =
    /(?:(?:^|[\s،؛.؟!()\-])(?:ماده|بند|تبصره|شماره|کد|دوز|میلی‌گرم|سقف|جدول)(?:$|[\s،؛.؟!()\-:۰-۹0-9])|\b(?:article|clause|section|dose|dosage|mg|ml|dl|mcg)\b|%|٪|درصد)/i.test(
      query
    ) || hasStandaloneNumber;

  if (hasExactMarker) return "exact_lookup";
  if (hasLatinCode && hasPersian) return "bilingual";
  if (
    /(?:مقایسه|تحلیل|تفاوت|هم‌خوانی|ارزیابی|چرا|چگونه|توضیح|\bcompare\b|\banalyze\b|\bdifference\b|\bevaluate\b|\bexplain\b|\bwhy\b)/i.test(
      query
    )
  ) {
    return "analytical";
  }
  return "general";
}

function extractRawPhrases(text: string): string[] {
  const tokens = text.match(/[\p{L}\p{M}\p{N}]+(?:[-/.][\p{L}\p{M}\p{N}]+)*/gu) ?? [];
  const unique: string[] = [];
  for (const tok of tokens) {
    if (tok.length < 2 && !/^[0-9۰-۹٠-٩]$/.test(tok)) continue;
    if (!unique.includes(tok)) unique.push(tok);
    if (unique.length >= 14) break;
  }
  return unique;
}

/** Splits compound comparative, legal+financial, or multi-hop queries into 2-3 clean sub-queries when offline. */
function buildHeuristicSubQueries(query: string, intent: QueryIntent): string[] | undefined {
  if (
    intent !== "multi_hop" &&
    intent !== "analytical" &&
    intent !== "temporal_trend" &&
    intent !== "analytical_computation"
  ) {
    return undefined;
  }
  const segments = query
    .split(
      /(?:\s+(?:و\s+همچنان|و\s+نیز|در\s+مقایسه\s+با|نسبت\s+به|هم‌خوانی\s+با|تطبیق\s+با|بر\s*اساس|طبق|با\s+توجه\s+به|and\s+also|compared\s+to|versus|vs\.?|according\s+to|based\s+on|under)\s+|[،؟?])/i
    )
    .map((s) => s.trim())
    .filter((s) => s.length >= 10);

  if (segments.length >= 2) {
    return Array.from(new Set(segments)).slice(0, 3);
  }
  return undefined;
}

/**
 * Fallback query planner used in `fast` profile or when offline without a local LLM.
 * Performs ZERO rule-based Persian character normalization; adds Persian<->Latin digit
 * query variants, Jalali date range parsing, math intent detection, and multi-turn referent carry.
 */
export function buildFallbackQueryPlan(
  query: string,
  history: ConversationTurn[] | undefined,
  defaultSemanticWeight = 0.65,
  startedAt = Date.now()
): QueryPlanResult {
  const trimmed = query.trim();
  const isShortFollowUp =
    trimmed.length < 65 &&
    /(?:این|آن|اون|همون|مورد|بند|دارو|آزمایش|عدد|مقدار|دوزش|شرایطش|سقفش|نتیجه‌اش|براش|برام|درباره‌اش|چند بود|چقدر بود|چی شد|تکرارش)/.test(
      trimmed
    );

  let semanticQuery = trimmed;
  let lexicalVariants = extractRawPhrases(trimmed);

  if (isShortFollowUp && history && history.length > 0) {
    const recentTurns = [...history.slice(-2)].reverse();
    const candidateTokens = recentTurns.flatMap((t) =>
      extractRawPhrases(t.content.slice(0, 180))
    );
    const rankedTokens = Array.from(new Set(candidateTokens)).sort((a, b) => {
      const aLatin = /[A-Za-z]/.test(a) ? 1 : 0;
      const bLatin = /[A-Za-z]/.test(b) ? 1 : 0;
      if (aLatin !== bLatin) return bLatin - aLatin;
      return b.length - a.length;
    });
    const carryTokens = rankedTokens.slice(0, 6);
    if (carryTokens.length > 0) {
      semanticQuery = `${trimmed} (${carryTokens.join(" ")})`;
      for (const tok of carryTokens) {
        if (!lexicalVariants.includes(tok)) lexicalVariants.push(tok);
      }
    }
  }

  lexicalVariants = expandPersianQueryVariants(lexicalVariants).slice(0, 24);

  const queryIntent = inferIntentWithoutNormalization(semanticQuery);
  const mathCheck = detectMathIntent(semanticQuery);
  const isComparativeFollowUp =
    isShortFollowUp &&
    Boolean(history && history.length > 0) &&
    (mathCheck.operation === "pct_change" ||
      /(?:مقایسه|نسبت\s*به|تغییر|رشد|کاهش|افزایش|compared|vs\.?|versus|change)/i.test(trimmed));
  const dateRangeSource = isComparativeFollowUp
    ? `${history!.slice(-2).map((t) => t.content).join(" ")} ${semanticQuery}`
    : semanticQuery;
  const dateRange = extractQueryDateRange(dateRangeSource);
  const subQueries = buildHeuristicSubQueries(semanticQuery, queryIntent);
  const dynamicSemanticWeight =
    INTENT_SEMANTIC_WEIGHTS[queryIntent] ?? defaultSemanticWeight;

  return {
    semanticQuery,
    lexicalVariants,
    queryIntent,
    dynamicSemanticWeight,
    usedLlm: false,
    latencyMs: Date.now() - startedAt,
    subQueries,
    dateRange,
    needsMathTool: mathCheck.needsMath,
    mathOperation: mathCheck.operation,
  };
}

/**
 * Single-shot structured LLM Query Planner for Persian RAG:
 * - Resolves multi-turn pronouns
 * - Bridges colloquial/formal & ZWNJ variants + bilingual equivalents
 * - Decomposes multi-hop / cross-document queries into 2-3 sub-queries
 * - Detects deterministic math & Jalali date windows
 * - Never normalizes or mutates stored document text
 */
export async function planPersianQuery(
  params: PlanPersianQueryParams
): Promise<QueryPlanResult> {
  const startedAt = Date.now();
  const query = params.query.trim();
  if (!query) {
    return {
      semanticQuery: "",
      lexicalVariants: [],
      queryIntent: "general",
      dynamicSemanticWeight: params.defaultSemanticWeight ?? 0.65,
      usedLlm: false,
      latencyMs: 0,
    };
  }

  if (
    params.profile === "fast" ||
    !params.utilityLlm.enabled ||
    params.utilityLlm.providerKind === "disabled"
  ) {
    return buildFallbackQueryPlan(
      query,
      params.history,
      params.defaultSemanticWeight,
      startedAt
    );
  }

  const cacheKey = getCacheKey(
    query,
    params.history,
    params.profile,
    params.utilityLlm,
    params.airGapped
  );
  const cached = readCache(cacheKey);
  if (cached) {
    return {
      ...cached,
      latencyMs: Date.now() - startedAt,
      cacheHit: true,
    };
  }

  const domainTerms = params.domainProfile?.terminology?.slice(0, 12).join("، ");
  const domainHeader = params.domainProfile?.name
    ? `دامنه تخصصی فعال: ${params.domainProfile.name}${domainTerms ? ` (اصطلاحات کلیدی: ${domainTerms})` : ""}`
    : "";

  const systemPrompt =
    params.systemPromptOverride?.trim() ||
    [
      "شما برنامه‌ریز جست‌وجو (Query Planner) برای یک سامانه RAG پیشرفته فارسی و چنددامنه هستید.",
      domainHeader,
      "بدون نرمال‌سازی قاعده‌ای متن، شکاف بین محاوره/رسمی، نیم‌فاصله، ک/ي و اصطلاحات دوزبانه را با هوش زبانی پر کنید.",
      "خروجی باید دقیقاً یک شیء JSON معتبر با این کلیدها باشد:",
      "{",
      '  "semantic_query": "پرسش بازنویسی‌شده شفاف با رفع ارجاع ضمایر از تاریخچه گفت‌وگو",',
      '  "lexical_variants": ["۴ تا ۱۰ عبارت یا کلیدواژه دقیق شامل شکل رسمی، محاوره‌ای، با/بدون نیم‌فاصله، ارقام فارسی/لاتین و معادل انگلیسی"],',
      '  "sub_queries": ["در صورت پیچیده یا چندسندی بودن پرسش، ۲ تا ۳ زیرپرسش متمایز؛ در غیر این صورت آرایه خالی"],',
      '  "query_intent": "exact_lookup | analytical | analytical_computation | temporal_trend | multi_hop | bilingual | general"',
      "}",
      "قوانین:",
      "- اگر پرسش نیازمند جمع، میانگین، شمارش، تراز، درصد تغییر یا بیشترین/کمترین روی داده‌هاست، query_intent را analytical_computation بگذارید.",
      "- اگر پرسش نیازمند تلفیق چند سند (مثلاً قرارداد + فاکتور، مصوبه + آیین‌نامه HR، یا آزمایش + نسخه) است، query_intent را multi_hop بگذارید و sub_queries را پر کنید.",
      "- اگر پرسش درباره روند زمانی یا تغییر در بازه تاریخ شمسی است، query_intent را temporal_trend بگذارید.",
      "- هیچ عدد، مبلغ، دوز دارو یا شماره ماده‌ای را تغییر ندهید. فقط JSON برگردانید.",
    ]
      .filter(Boolean)
      .join("\n");

  const historySnippet = (params.history ?? [])
    .slice(-4)
    .map(
      (turn) =>
        `${turn.role === "user" ? "کاربر" : "دستیار"}: ${turn.content.slice(0, 260)}`
    )
    .join("\n");

  const userPrompt = [
    historySnippet ? `تاریخچه کوتاه گفت‌وگو:\n${historySnippet}\n` : "",
    `پرسش فعلی کاربر:\n${query}`,
  ]
    .filter(Boolean)
    .join("\n");

  const llmRes = await callConfiguredLlm({
    endpoint: params.utilityLlm,
    systemPrompt,
    userPrompt,
    airGapped: params.airGapped,
    expectJson: true,
    maxOutputTokens: 380,
    timeoutMs: params.profile === "max_precision" ? 10_000 : 6_000,
  });

  if (!llmRes?.text) {
    return buildFallbackQueryPlan(
      query,
      params.history,
      params.defaultSemanticWeight,
      startedAt
    );
  }

  const parsed = parseLooseJsonObject<{
    semantic_query?: string;
    lexical_variants?: unknown;
    sub_queries?: unknown;
    query_intent?: string;
  }>(llmRes.text);

  if (!parsed) {
    return buildFallbackQueryPlan(
      query,
      params.history,
      params.defaultSemanticWeight,
      startedAt
    );
  }

  const validIntents: QueryIntent[] = [
    "exact_lookup",
    "analytical",
    "analytical_computation",
    "temporal_trend",
    "multi_hop",
    "bilingual",
    "general",
  ];
  const queryIntent: QueryIntent = validIntents.includes(
    parsed.query_intent as QueryIntent
  )
    ? (parsed.query_intent as QueryIntent)
    : inferIntentWithoutNormalization(query);

  const rawVariants = Array.isArray(parsed.lexical_variants)
    ? parsed.lexical_variants
        .filter((v): v is string => typeof v === "string" && v.trim().length >= 2)
        .map((v) => v.trim().slice(0, 80))
    : [];

  const combinedVariants = expandPersianQueryVariants([
    ...rawVariants,
    ...extractRawPhrases(query),
  ]).slice(0, 24);

  const semanticQuery =
    typeof parsed.semantic_query === "string" && parsed.semantic_query.trim().length > 0
      ? parsed.semantic_query.trim().slice(0, 420)
      : query;

  const parsedSubQueries = Array.isArray(parsed.sub_queries)
    ? parsed.sub_queries
        .filter((s): s is string => typeof s === "string" && s.trim().length >= 6)
        .map((s) => s.trim().slice(0, 220))
        .slice(0, 3)
    : [];

  const subQueries =
    parsedSubQueries.length >= 2
      ? parsedSubQueries
      : buildHeuristicSubQueries(semanticQuery, queryIntent);

  const mathCheck = detectMathIntent(semanticQuery);
  const dateRange = extractQueryDateRange(semanticQuery);

  const result: QueryPlanResult = {
    semanticQuery,
    lexicalVariants: combinedVariants,
    queryIntent,
    dynamicSemanticWeight:
      INTENT_SEMANTIC_WEIGHTS[queryIntent] ?? params.defaultSemanticWeight ?? 0.65,
    usedLlm: true,
    latencyMs: Date.now() - startedAt,
    subQueries,
    dateRange,
    needsMathTool: mathCheck.needsMath || queryIntent === "analytical_computation",
    mathOperation: mathCheck.operation,
  };

  writeCache(cacheKey, result);
  return result;
}
