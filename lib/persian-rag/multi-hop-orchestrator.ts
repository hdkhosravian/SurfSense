import type {
  CitationHit,
  DomainProfileConfig,
  MathComputationResult,
  MultiHopTraceStep,
  NumericAuditReport,
  PersianRagConfig,
  PromptStage,
  QueryPlanResult,
  ResearchMode,
  SourceDocument,
} from "../types";
import { buildChunkEmbeddingInput, embedTexts } from "./embedder";
import {
  auditNumericGrounding,
  executeDeterministicMath,
} from "./fact-math-engine";
import {
  retrieveHybridPersian,
  type HybridRetrievalResult,
} from "./hybrid-retriever";
import { getActiveEmbeddingIndex } from "./index-lifecycle";
import {
  expandPersianQueryVariants,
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
  domainProfile?: Partial<DomainProfileConfig>;
  promptOverrides?: Partial<Record<PromptStage, string>>;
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
  const { query, docs, ragConfig, mode, history, airGapped, domainProfile, promptOverrides } = params;
  const trace: MultiHopTraceStep[] = [];

  // Step 1: Plan query & decompose complex multi-hop questions
  const queryPlan = await planPersianQuery({
    query,
    history,
    profile: ragConfig.profile,
    utilityLlm: ragConfig.utilityLlm,
    airGapped,
    domainProfile,
    systemPromptOverride: promptOverrides?.query_planner,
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

  // Step 2: Pre-warm missing active-index chunk embeddings ONCE across primary + sub-hops
  // so multi-hop retrieval never redundantly re-embeds the same corpus chunks up to 4x in parallel.
  const activeIndex = getActiveEmbeddingIndex(ragConfig);
  const sharedChunkVectorCache = new Map<string, number[]>();
  let allowHopOnDemandEmbedding = true;

  if (activeIndex && activeIndex.runnerKind !== "local_lexical_fallback") {
    const readyDocs = docs.filter(
      (d) => d.status === "ready" && !d.deletedAt && d.chunks.length > 0
    );
    const missingChunks: Array<{ key: string; input: string }> = [];
    for (const doc of readyDocs) {
      for (const chunk of doc.chunks) {
        const hasStored =
          Array.isArray(chunk.embedding) &&
          chunk.embedding.length > 0 &&
          chunk.embeddingIndexId === activeIndex.id;
        if (!hasStored) {
          missingChunks.push({
            key: `${doc.id}::${chunk.id}`,
            input: buildChunkEmbeddingInput(
              chunk,
              doc.title,
              undefined,
              doc.folderPath
            ),
          });
        }
      }
    }

    if (missingChunks.length > 0 && missingChunks.length <= 128) {
      const preEmbedRes = await embedTexts(
        missingChunks.map((m) => m.input),
        activeIndex,
        {
          mode: "document",
          airGapped,
          batchSize: 32,
          timeoutMs: 12_000,
        }
      );
      if (preEmbedRes.ok && preEmbedRes.vectors.length === missingChunks.length) {
        missingChunks.forEach((m, idx) => {
          sharedChunkVectorCache.set(m.key, preEmbedRes.vectors[idx]);
        });
      } else {
        // Avoid retrying the same failing embedding provider across parallel hops
        allowHopOnDemandEmbedding = false;
      }
    }
  }

  // Parallel primary retrieval + sub-query hops + deterministic math across 100% of facts/tables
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
    allowOnDemandEmbedding: allowHopOnDemandEmbedding,
    sharedChunkVectorCache,
  });

  const subQueriesToRun =
    queryPlan.subQueries && queryPlan.subQueries.length > 0
      ? queryPlan.subQueries.slice(0, 3)
      : [];

  const subPromises = subQueriesToRun.map((sq) => {
    const subTokens = sq.match(/[\p{L}\p{M}\p{N}]+(?:[-/.][\p{L}\p{M}\p{N}]+)*/gu) ?? [];
    const subVariants = expandPersianQueryVariants([
      ...subTokens.filter((t) => t.length >= 2 || /^[0-9۰-۹٠-٩]$/.test(t)),
      ...queryPlan.lexicalVariants.slice(0, 6),
    ]).slice(0, 24);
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
      allowOnDemandEmbedding: allowHopOnDemandEmbedding,
      sharedChunkVectorCache,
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
        mergedMap.set(key, {
          ...existing,
          ...hit,
          supersededByTitle: existing.supersededByTitle ?? hit.supersededByTitle,
        });
      }
    }
  }

  const maxFinalCitations = mode === "agentic" ? 8 : Math.max(6, ragConfig.topK + 2);
  const sortedAll = Array.from(mergedMap.values()).sort((a, b) => b.score - a.score);
  const kept = sortedAll.slice(0, maxFinalCitations);

  // Guarantee superseding amendment chunks are never silently evicted by multi-hop sub-query volume
  const requiredSupersedingTitles = new Set(
    kept
      .map((h) => h.supersededByTitle)
      .filter((t): t is string => Boolean(t))
  );
  if (requiredSupersedingTitles.size > 0 && sortedAll.length > maxFinalCitations) {
    for (const amendTitle of requiredSupersedingTitles) {
      const alreadyKept = kept.some((h) => h.documentTitle === amendTitle);
      if (alreadyKept) continue;
      const amendCandidate = sortedAll
        .slice(maxFinalCitations)
        .find((h) => h.documentTitle === amendTitle);
      if (!amendCandidate) continue;
      // Swap out the lowest-scoring non-amendment tail hit so maxFinalCitations stays bounded
      for (let i = kept.length - 1; i >= 0; i -= 1) {
        if (!requiredSupersedingTitles.has(kept[i].documentTitle)) {
          kept[i] = amendCandidate;
          break;
        }
      }
    }
  }

  const mergedCitations = kept
    .sort((a, b) => b.score - a.score)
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

  const allHopResults = [primaryRes, ...subResults];
  const anyUsedVectors = allHopResults.some((r) => r.usedVectors);
  const anyUsedReranker = allHopResults.some((r) => r.usedReranker);
  const resolvedRerankerLabel = allHopResults.find(
    (r) => r.usedReranker && r.rerankerLabel
  )?.rerankerLabel;

  return {
    queryPlan,
    citations: mergedCitations,
    mathComputations,
    abstained,
    abstentionReason,
    usedVectors: anyUsedVectors,
    usedReranker: anyUsedReranker,
    rerankerLabel: resolvedRerankerLabel,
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
