import type {
  QueryIntent,
  QueryPlanResult,
  RagEndpointConfig,
  RagProfile,
} from "../types";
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
}

const INTENT_SEMANTIC_WEIGHTS: Record<QueryIntent, number> = {
  exact_lookup: 0.45,
  analytical: 0.72,
  bilingual: 0.7,
  general: 0.65,
};

// Bounded in-memory LRU cache to avoid redundant LLM calls on repeated queries
const QUERY_PLAN_CACHE = new Map<string, QueryPlanResult>();
const MAX_CACHE_ENTRIES = 64;

/** Clears the in-memory query plan cache (used in tests and config resets). */
export function clearQueryPlanCache(): void {
  QUERY_PLAN_CACHE.clear();
}

function getCacheKey(
  query: string,
  history: ConversationTurn[] | undefined,
  profile: RagProfile,
  endpoint: RagEndpointConfig
): string {
  const lastTurn =
    history
      ?.slice(-2)
      .map((t) => `${t.role}:${t.content.slice(0, 80)}`)
      .join("|") ?? "";
  return `${profile}::${endpoint.providerKind}::${endpoint.baseUrl.trim()}::${endpoint.modelId.trim()}::${query.trim()}::${lastTurn}`;
}

function readCache(key: string): QueryPlanResult | undefined {
  const existing = QUERY_PLAN_CACHE.get(key);
  if (!existing) return undefined;
  // Refresh LRU recency on hit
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

/** Detects query intent heuristically when running offline or in fast profile (no text mutation). */
export function inferIntentWithoutNormalization(query: string): QueryIntent {
  const hasLatinCode = /\b[A-Za-z][A-Za-z0-9-]{1,}\b/.test(query);
  const hasPersian = /[\u0600-\u06FF]/.test(query);
  // Match standalone numbers (e.g., "۷", "500", "6.9") without misclassifying Latin acronyms like HbA1c or SOC2
  const hasStandaloneNumber =
    /(?:^|[\s:(\-–—])[\d۰-۹]+(?:[./,][\d۰-۹]+)?(?=$|[\s%٪)\-–—،.؟!]|(?:mg|ml|dl|g)\b)/i.test(
      query
    );
  const hasExactMarker =
    /(?:ماده|بند|تبصره|شماره|کد|دوز|میلی‌گرم|\bmg\b|\bml\b|%|٪|درصد|سقف|جدول)/i.test(
      query
    ) || hasStandaloneNumber;

  if (hasExactMarker) return "exact_lookup";
  if (hasLatinCode && hasPersian) return "bilingual";
  if (/(?:مقایسه|تحلیل|تفاوت|هم‌خوانی|ارزیابی|چرا|چگونه|توضیح)/i.test(query)) {
    return "analytical";
  }
  return "general";
}

/**
 * Extracts raw Unicode tokens (preserving exact characters, zero normalization)
 * for fallback lexical variants when LLM planning is skipped or unavailable.
 */
function extractRawPhrases(text: string): string[] {
  const tokens = text.match(/[\p{L}\p{M}\p{N}]+(?:[-/][\p{L}\p{M}\p{N}]+)*/gu) ?? [];
  const unique: string[] = [];
  for (const tok of tokens) {
    if (tok.length < 2) continue;
    if (!unique.includes(tok)) unique.push(tok);
    if (unique.length >= 10) break;
  }
  return unique;
}

/**
 * Fallback query planner used in `fast` profile or when offline without a local LLM.
 * Performs ZERO rule-based Persian character normalization; carries short referent tokens
 * from the prior turn when the user asks a short follow-up question.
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
  const lexicalVariants = extractRawPhrases(trimmed);

  if (isShortFollowUp && history && history.length > 0) {
    // Prioritize the most recent turn first, and favor high-signal domain/Latin tokens over short stop words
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

  const queryIntent = inferIntentWithoutNormalization(semanticQuery);
  const dynamicSemanticWeight =
    INTENT_SEMANTIC_WEIGHTS[queryIntent] ?? defaultSemanticWeight;

  return {
    semanticQuery,
    lexicalVariants: lexicalVariants.slice(0, 12),
    queryIntent,
    dynamicSemanticWeight,
    usedLlm: false,
    latencyMs: Date.now() - startedAt,
  };
}

/**
 * Single-shot structured LLM Query Planner for Persian RAG.
 *
 * Replaces rule-based Persian normalization by letting the LLM resolve multi-turn
 * pronouns, bridge colloquial/formal & ZWNJ spelling variants, generate Persian-English
 * medical/legal/technical equivalents, and classify query intent for dynamic fusion weighting.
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

  // `fast` profile skips the LLM planner to minimize query latency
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
    params.utilityLlm
  );
  const cached = readCache(cacheKey);
  if (cached) {
    return {
      ...cached,
      latencyMs: Date.now() - startedAt,
      cacheHit: true,
    };
  }

  const systemPrompt = [
    "شما برنامه‌ریز جست‌وجو (Query Planner) برای یک سامانه RAG فارسی (پزشکی، حقوقی، مالی و فنی) هستید.",
    "هدف: بدون نیاز به نرمال‌سازی قاعده‌ای، شکاف بین محاوره/رسمی، نیم‌فاصله/بی‌نیم‌فاصله، ک/ي و اصطلاحات دوزبانه فارسی-انگلیسی را با هوش زبانی پر کنید.",
    "خروجی باید دقیقاً یک شیء JSON معتبر با این کلیدها باشد:",
    '{',
    '  "semantic_query": "پرسش بازنویسی‌شده شفاف با رفع ارجاع ضمایر از تاریخچه گفت‌وگو برای جست‌وجوی معنایی",',
    '  "lexical_variants": ["۴ تا ۱۰ عبارت یا کلیدواژه دقیق شامل شکل رسمی، محاوره‌ای، با/بدون نیم‌فاصله، و معادل انگلیسی/پزشکی/حقوقی"],',
    '  "query_intent": "exact_lookup | analytical | bilingual | general"',
    '}',
    "قوانین:",
    "- اگر پرسش به دوز دارو، عدد آزمایش، ماده/بند قرارداد یا کد مشخص اشاره دارد، query_intent را exact_lookup بگذارید.",
    "- هیچ عدد یا نام دارو/ماده را تغییر ندهید.",
    "- فقط JSON برگردانید.",
  ].join("\n");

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
    maxOutputTokens: 320,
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

  // Always preserve raw original query tokens alongside LLM-generated variants
  const combinedVariants = Array.from(
    new Set([...rawVariants, ...extractRawPhrases(query)])
  ).slice(0, 14);

  const semanticQuery =
    typeof parsed.semantic_query === "string" && parsed.semantic_query.trim().length > 0
      ? parsed.semantic_query.trim().slice(0, 420)
      : query;

  const result: QueryPlanResult = {
    semanticQuery,
    lexicalVariants: combinedVariants,
    queryIntent,
    dynamicSemanticWeight:
      INTENT_SEMANTIC_WEIGHTS[queryIntent] ?? params.defaultSemanticWeight ?? 0.65,
    usedLlm: true,
    latencyMs: Date.now() - startedAt,
  };

  writeCache(cacheKey, result);
  return result;
}
