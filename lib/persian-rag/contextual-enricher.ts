import type { DocumentChunk, DomainProfileConfig, RagEndpointConfig } from "../types";
import { callConfiguredLlm } from "./llm-client";

export interface EnrichChunksParams {
  documentTitle: string;
  documentSummary?: string;
  chunks: DocumentChunk[];
  utilityLlm: RagEndpointConfig;
  airGapped: boolean;
  enabled: boolean;
  maxChunksToEnrichWithLlm?: number;
  domainProfile?: Partial<DomainProfileConfig>;
  systemPromptOverride?: string;
}

export interface EnrichChunksResult {
  chunks: DocumentChunk[];
  enrichedWithLlmCount: number;
  providerLabel?: string;
}

/**
 * Generates a concise 50-80 token Persian/bilingual retrieval context (`llmContext`)
 * for each chunk using the configured Utility LLM.
 *
 * Bridges colloquial/formal Persian, ZWNJ variants, and Persian-English medical/legal/tech
 * terminology without EVER altering `chunk.text` or rounding/mutating numbers or dosages.
 */
export async function enrichChunksWithLlmContext(
  params: EnrichChunksParams
): Promise<EnrichChunksResult> {
  const {
    documentTitle,
    documentSummary,
    chunks,
    utilityLlm,
    airGapped,
    enabled,
  } = params;

  if (chunks.length === 0) {
    return { chunks: [], enrichedWithLlmCount: 0 };
  }

  const fallbackContext = (chunk: DocumentChunk) => {
    const parts = [
      `سند: ${documentTitle}`,
      chunk.headingPath ? `مسیر بخش: ${chunk.headingPath}` : `بخش: ${chunk.section}`,
    ];
    if (chunk.isTable) {
      parts.push("شامل جدول داده‌ای ساختاریافته");
    }
    return parts.join(" · ");
  };

  if (!enabled || !utilityLlm.enabled || utilityLlm.providerKind === "disabled") {
    return {
      chunks: chunks.map((chunk) => ({
        ...chunk,
        llmContext: chunk.llmContext || fallbackContext(chunk),
      })),
      enrichedWithLlmCount: 0,
    };
  }

  // Process full document in bounded batches (default up to 200 chunks instead of truncating at 20)
  const limit = Math.min(chunks.length, params.maxChunksToEnrichWithLlm ?? 200);
  const domainLine = params.domainProfile?.name
    ? `دامنه تخصصی فعال: ${params.domainProfile.name}${
        params.domainProfile.terminology?.length
          ? ` (${params.domainProfile.terminology.slice(0, 10).join("، ")})`
          : ""
      }`
    : "";
  const systemPrompt =
    params.systemPromptOverride?.trim() ||
    [
      "شما یک متخصص نمایه‌سازی فارسی (Contextual Retrieval) هستید.",
      domainLine,
      "برای هر قطعه متن از سند، یک توضیح کوتاه ۵۰ تا ۸۰ توکنی برای بهبود بازیابی بنویسید که شامل موارد زیر باشد:",
      "1. جایگاه قطعه در سند (عنوان سند، تاریخ/دوره، و بخش/ماده/آزمایش/شاخص).",
      "2. معادل‌های جست‌وجویی رایج: معادل رسمی و محاوره‌ای فارسی، شکل‌های نوشتاری رایج و معادل انگلیسی اصطلاحات تخصصی موجود در قطعه.",
      "قانون ایمنی مطلق: هرگز هیچ عدد، مبلغ، دوز دارو، بازه مرجع آزمایش، تاریخ یا شماره ماده‌ای را تغییر ندهید، گرد نکنید یا حدس نزنید.",
      "فقط متن خلاصه زمینه‌ای را در ۲ جمله کوتاه برگردانید.",
    ]
      .filter(Boolean)
      .join("\n");

  const updated: DocumentChunk[] = chunks.map((c) => ({ ...c }));
  let enrichedWithLlmCount = 0;
  let providerLabel: string | undefined;

  // Bounded concurrency of 6 for high throughput across larger documents without saturating local servers
  const concurrency = 6;
  for (let start = 0; start < limit; start += concurrency) {
    const batchIndices = Array.from(
      { length: Math.min(concurrency, limit - start) },
      (_, offset) => start + offset
    );

    await Promise.all(
      batchIndices.map(async (idx) => {
        const chunk = updated[idx];
        const userPrompt = [
          `عنوان سند: ${documentTitle}`,
          documentSummary ? `خلاصه سند: ${documentSummary}` : "",
          `مسیر سرفصل: ${chunk.headingPath ?? chunk.section}`,
          `متن خام قطعه:\n${chunk.text.slice(0, 1800)}`,
        ]
          .filter(Boolean)
          .join("\n");

        const res = await callConfiguredLlm({
          endpoint: utilityLlm,
          systemPrompt,
          userPrompt,
          airGapped,
          maxOutputTokens: 180,
          timeoutMs: 9_000,
        });

        if (res?.text) {
          updated[idx] = {
            ...chunk,
            // Guarantee chunk.text stays 100% untouched
            llmContext: res.text.replace(/\s+/g, " ").trim().slice(0, 480),
          };
          enrichedWithLlmCount += 1;
          providerLabel = res.providerLabel;
        } else {
          updated[idx] = {
            ...chunk,
            llmContext: chunk.llmContext || fallbackContext(chunk),
          };
        }
      })
    );
  }

  for (let i = limit; i < updated.length; i += 1) {
    if (!updated[i].llmContext) {
      updated[i].llmContext = fallbackContext(updated[i]);
    }
  }

  return {
    chunks: updated,
    enrichedWithLlmCount,
    providerLabel,
  };
}
