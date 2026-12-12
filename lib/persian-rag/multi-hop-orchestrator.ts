import type {
  CitationHit,
  MathComputationResult,
  MultiHopTraceStep,
  NumericAuditReport,
  PersianRagConfig,
  QueryPlanResult,
  ResearchMode,
  SourceDocument,
} from "../types";
import {
  auditNumericGrounding,
  executeDeterministicMath,
} from "./fact-math-engine";
import {
  retrieveHybridPersian,
  type HybridRetrievalResult,
} from "./hybrid-retriever";
import {
  expandDigitQueryVariants,
  planPersianQuery,
  type ConversationTurn,
} from "./query-planner";

export interface DeepResearchOrchestrationParams {
  query: string;
  docs: SourceDocument[];
  ragConfig: PersianRagConfig;
  mode: ResearchMode;
  history?: ConversationTurn[];
  airGapped: boolean;
}

export interface DeepResearchOrchestrationResult {
  queryPlan: QueryPlanResult;
  citations: CitationHit[];
  mathComputations: MathComputationResult[];
  abstained: boolean;
  abstentionReason?: string;
  usedVectors: boolean;
  usedReranker: boolean;
  rerankerLabel?: string;
  activeIndexId: string;
  multiHopTrace: MultiHopTraceStep[];
  amendmentWarnings: string[];
}

/**
 * Bounded 3-step Deep Persian Research Orchestrator:
 * - Step 1: Query Planning, Multi-Turn Referent Resolution, Jalali Date Window & Sub-Query Decomposition
 * - Step 2: Parallel Multi-Hop Hybrid Retrieval (with Document Diversity + Cross-Reference Expansion)
 *           + Format-Agnostic Deterministic Math Computation across 100% of matching tables/facts
 * - Step 3: Amendment/Conflict Surfacing & Strict Abstention Gate
 */
export async function orchestrateDeepPersianResearch(
  params: DeepResearchOrchestrationParams
): Promise<DeepResearchOrchestrationResult> {
  const { query, docs, ragConfig, mode, history, airGapped } = params;
  const trace: MultiHopTraceStep[] = [];

  // Step 1: Plan query & decompose complex multi-hop questions
  const queryPlan = await planPersianQuery({
    query,
    history,
    profile: ragConfig.profile,
    utilityLlm: ragConfig.utilityLlm,
    airGapped,
  });

  trace.push({
    stepNumber: 1,
    label: "تحلیل و برنامه‌ریزی پرسش",
    detail: [
      `نوع پرسش: ${queryPlan.queryIntent}`,
      queryPlan.dateRange?.startJalali
        ? `بازه زمانی شمسی: ${queryPlan.dateRange.startJalali} تا ${queryPlan.dateRange.endJalali}`
        : "",
      queryPlan.subQueries && queryPlan.subQueries.length > 0
        ? `تجزیه به ${queryPlan.subQueries.length} زیرپرسش`
        : "",
      queryPlan.needsMathTool ? "فعال‌سازی ماشین‌حساب دقیق" : "",
    ]
      .filter(Boolean)
      .join(" · "),
  });

  // Step 2: Parallel primary retrieval + sub-query hops + deterministic math across 100% of facts/tables
  const primaryPromise = retrieveHybridPersian({
    query,
    queryPlan,
    docs,
    config: ragConfig,
    airGapped,
    maxHits:
      mode === "agentic"
        ? Math.max(6, ragConfig.topK)
        : ragConfig.topK,
  });

  const subQueriesToRun =
    queryPlan.subQueries && queryPlan.subQueries.length > 0
      ? queryPlan.subQueries.slice(0, 3)
      : [];

  const subPromises = subQueriesToRun.map((sq) => {
    const subTokens = sq.match(/[\p{L}\p{M}\p{N}]+(?:[-/.][\p{L}\p{M}\p{N}]+)*/gu) ?? [];
    const subVariants = expandDigitQueryVariants([
      ...subTokens.filter((t) => t.length >= 2 || /^[0-9۰-۹٠-٩]$/.test(t)),
      ...queryPlan.lexicalVariants.slice(0, 6),
    ]).slice(0, 16);
    return retrieveHybridPersian({
      query: sq,
      queryPlan: {
        ...queryPlan,
        semanticQuery: sq,
        lexicalVariants: subVariants,
        subQueries: undefined,
      },
      docs,
      config: ragConfig,
      airGapped,
      maxHits: 3,
    });
  });

  const mathComputations = queryPlan.needsMathTool
    ? executeDeterministicMath({
        query: queryPlan.semanticQuery || query,
        docs,
        operation: queryPlan.mathOperation,
        dateRange: queryPlan.dateRange,
      })
    : [];

  const [primaryRes, ...subResults]: HybridRetrievalResult[] = await Promise.all([
    primaryPromise,
    ...subPromises,
  ]);

  // Merge and deduplicate primary + sub-hop citations cleanly while preserving best scores
  const mergedMap = new Map<string, CitationHit>();
  for (const hit of primaryRes.citations) {
    mergedMap.set(`${hit.documentId}::${hit.chunkId}`, hit);
  }
  for (const subRes of subResults) {
    for (const hit of subRes.citations) {
      const key = `${hit.documentId}::${hit.chunkId}`;
      const existing = mergedMap.get(key);
      if (!existing) {
        mergedMap.set(key, hit);
      } else if (hit.score > existing.score) {
        mergedMap.set(key, { ...existing, score: hit.score });
      }
    }
  }

  const maxFinalCitations = mode === "agentic" ? 8 : Math.max(6, ragConfig.topK + 2);
  const mergedCitations = Array.from(mergedMap.values())
    .sort((a, b) => b.score - a.score)
    .slice(0, maxFinalCitations)
    .map((hit, idx) => ({ ...hit, index: idx + 1 }));

  trace.push({
    stepNumber: 2,
    label: "بازیابی ترکیبی چندگامی و محاسبه دقیق",
    detail: [
      `${mergedCitations.length} سند/بخش مرتبط از ${docs.length} سند بررسی شد`,
      subQueriesToRun.length > 0
        ? `${subQueriesToRun.length} گام جست‌وجوی تکمیلی اجرا شد`
        : "",
      mathComputations.length > 0
        ? `${mathComputations.length} محاسبه ریاضی قطعی روی ${mathComputations[0].matchedCount} رکورد انجام شد`
        : "",
    ]
      .filter(Boolean)
      .join(" · "),
    hitsCount: mergedCitations.length,
  });

  // Step 3: Amendment / conflict detection & Abstention Gate
  const amendmentWarnings: string[] = [];
  for (const hit of mergedCitations) {
    if (hit.supersededByTitle) {
      amendmentWarnings.push(
        `توجه: سند «${hit.documentTitle}» دارای نسخه اصلاحی/الحاقیه جدیدتر با عنوان «${hit.supersededByTitle}» است.`
      );
    }
  }
  const uniqueAmendmentWarnings = Array.from(new Set(amendmentWarnings));

  const abstained =
    mergedCitations.length === 0 && mathComputations.length === 0;
  const abstentionReason = abstained
    ? primaryRes.abstentionReason ||
      "شواهد کافی و مرتبطی در اسناد فعال برای پاسخ به این پرسش یافت نشد."
    : undefined;

  trace.push({
    stepNumber: 3,
    label: abstained
      ? "دروازه امتناع از پاسخ بدون سند"
      : "تلفیق نسخه‌ها و راستی‌آزمایی عددی",
    detail: abstained
      ? "هیچ شواهدی بالای آستانه اطمینان یافت نشد؛ پاسخ‌دهی بدون سند مسدود شد."
      : uniqueAmendmentWarnings.length > 0
        ? `${uniqueAmendmentWarnings.length} هشدار الحاقیه/اصلاحیه شناسایی و اعمال شد.`
        : "ارجاعات متقابل، تاریخ‌های شمسی و مقادیر عددی برای ممیزی نهایی آماده شدند.",
  });

  return {
    queryPlan,
    citations: mergedCitations,
    mathComputations,
    abstained,
    abstentionReason,
    usedVectors: primaryRes.usedVectors,
    usedReranker: primaryRes.usedReranker,
    rerankerLabel: primaryRes.rerankerLabel,
    activeIndexId: primaryRes.activeIndexId,
    multiHopTrace: trace,
    amendmentWarnings: uniqueAmendmentWarnings,
  };
}

/** Formats deterministic math results into clean Persian markdown for grounded responses & LLM context. */
export function formatMathContextForSynthesis(
  computations: MathComputationResult[]
): string {
  if (computations.length === 0) return "";
  return computations
    .map((m, idx) => {
      const lines = [
        `[محاسبه قطعی #${idx + 1}] شاخص: ${m.metricLabel}`,
        `نتیجه دقیق: ${m.formattedValue}`,
        `فرمول و دامنه: ${m.formulaSummary} (بررسی کامل ${m.matchedCount} رکورد از کل ${m.totalScanned} فکت استخراج‌شده)`,
      ];
      if (m.currencyWarning) {
        lines.push(`هشدار هم‌واحدسازی ارز: ${m.currencyWarning}`);
      }
      if (m.breakdown.length > 0) {
        lines.push(
          "جزئیات ردیف‌ها: " +
            m.breakdown
              .slice(0, 8)
              .map(
                (b) =>
                  `${b.label}=${b.value.toLocaleString("en-US")}${b.unit ? ` ${b.unit}` : ""} (${b.documentTitle}${b.jalaliDate ? ` · ${b.jalaliDate}` : ""})`
              )
              .join(" | ")
        );
      }
      return lines.join("\n");
    })
    .join("\n\n");
}

/** Runs post-generation numeric grounding verification on the final synthesized answer. */
export function verifyResearchAnswerNumbers(params: {
  answerText: string;
  citations: CitationHit[];
  mathComputations: MathComputationResult[];
}): NumericAuditReport {
  return auditNumericGrounding(params);
}
