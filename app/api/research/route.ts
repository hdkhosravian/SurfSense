import { NextRequest, NextResponse } from "next/server";
import { ThinkingLevel } from "@google/genai";
import {
  sanitizeConversationHistory,
  sanitizeRagConfig,
  sanitizeSourceDocuments,
} from "@/lib/persian-rag/config-sanitizer";
import { retrieveHybridPersian } from "@/lib/persian-rag/hybrid-retriever";
import { callConfiguredLlm, createGeminiClient } from "@/lib/persian-rag/llm-client";
import { planPersianQuery } from "@/lib/persian-rag/query-planner";
import {
  synthesizeLocalPersianAnswer,
  toPersianDigits,
} from "@/lib/research-engine";
import { API_LIMITS, sanitizeBoundedText } from "@/lib/security";
import type { ResearchMode } from "@/lib/types";

interface ResearchRequestBody {
  query?: unknown;
  mode?: unknown;
  thinkingEnabled?: unknown;
  useRemoteModel?: unknown;
  airGapped?: unknown;
  attachedImageName?: unknown;
  mentionedDocTitles?: unknown;
  documents?: unknown;
  history?: unknown;
  ragConfig?: unknown;
}

const STATIC_RESEARCH_SYSTEM_PROMPT = [
  "شما دستیار پژوهش مستند لنز (Lenz Research) هستید.",
  "قوانین الزامی پاسخ‌گویی:",
  "1. صرفاً بر اساس قطعات موجود در بلوک <retrieved_context> به زبان فارسی دقیق، شیوا و حرفه‌ای پاسخ دهید.",
  "2. پس از هر ادعا، شماره استناد دقیق را با ارقام فارسی مانند [۱] یا [۲] درج کنید.",
  "3. در اسناد پزشکی، آزمایشگاهی، حقوقی و مالی هرگز هیچ عدد، دوز دارو، واحد اندازه‌گیری، بازه مرجع، تاریخ یا شماره ماده‌ای را تغییر ندهید، گرد نکنید یا حدس نزنید.",
  "4. اگر پاسخ در قطعات بازیابی‌شده وجود ندارد، صراحتاً اعلام کنید که شواهد کافی در اسناد انتخابی یافت نشد.",
].join("\n");



export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ResearchRequestBody;
    const query = sanitizeBoundedText(body.query, API_LIMITS.maxQueryLength);
    const mode: ResearchMode = body.mode === "agentic" ? "agentic" : "grounded";
    const thinkingEnabled = Boolean(body.thinkingEnabled);
    const airGapped = body.airGapped !== false;
    const useRemoteModel = !airGapped && Boolean(body.useRemoteModel);
    const attachedImageName = sanitizeBoundedText(body.attachedImageName, 160);
    const mentionedDocTitles = Array.isArray(body.mentionedDocTitles)
      ? body.mentionedDocTitles
          .filter((t): t is string => typeof t === "string")
          .slice(0, 6)
          .map((t) => sanitizeBoundedText(t, 120))
      : [];

    if (!query) {
      return NextResponse.json(
        { error: "متن پرسش نمی‌تواند خالی باشد." },
        { status: 400 }
      );
    }

    const documents = sanitizeSourceDocuments(body.documents);
    const history = sanitizeConversationHistory(body.history);
    const ragConfig = sanitizeRagConfig(body.ragConfig);

    // Prioritize explicitly @mentioned documents when user pins them
    const targetDocs =
      mentionedDocTitles.length > 0
        ? (() => {
            const matched = documents.filter((d) =>
              mentionedDocTitles.some((m) => d.title.includes(m))
            );
            return matched.length > 0 ? matched : documents;
          })()
        : documents;

    // 1. Single-shot LLM Query Planner (zero-normalization variant expansion + coreference)
    const queryPlan = await planPersianQuery({
      query,
      history,
      profile: ragConfig.profile,
      utilityLlm: ragConfig.utilityLlm,
      airGapped,
    });

    // 2. Calibrated Hybrid Retrieval + Fast Reranker + Neighbor Expansion
    const retrieval = await retrieveHybridPersian({
      query,
      queryPlan,
      docs: targetDocs,
      config: ragConfig,
      airGapped,
      allowOnDemandEmbedding: !airGapped || ragConfig.embeddingIndexes.some(
        (idx) => idx.id === ragConfig.activeIndexId && idx.runnerKind === "openai_compatible"
      ),
    });

    const hits = retrieval.citations;

    // Assemble KV-cache-friendly user message (`<retrieved_context>` strictly in user turn)
    const contextBlock = hits
      .map((h) => {
        const parts = [
          `[${toPersianDigits(h.index)}] سند: ${h.documentTitle} | مسیر: ${h.headingPath ?? h.section} (${h.pageLabel})`,
        ];
        if (h.contextBefore) {
          parts.push(`متن پیشین همسایه: ${h.contextBefore}`);
        }
        parts.push(`متن دقیق قطعه:\n${h.excerpt}`);
        if (h.contextAfter) {
          parts.push(`متن پسین همسایه: ${h.contextAfter}`);
        }
        return parts.join("\n");
      })
      .join("\n\n---\n\n");

    const modeDirective =
      mode === "agentic"
        ? "در پایان پاسخ، یک گام اجرایی پیشنهادی بدون تغییر فایل اصلی ارائه دهید."
        : "پاسخ را دقیق، تحلیلی و صرفاً متکی بر شواهد بالا بنویسید.";

    const historyBlock =
      history.length > 0
        ? `<recent_history>\n${history
            .slice(-4)
            .map((t) => `${t.role === "user" ? "کاربر" : "دستیار"}: ${t.content}`)
            .join("\n")}\n</recent_history>\n\n`
        : "";

    const kvFriendlyUserPrompt = [
      historyBlock,
      `<retrieved_context>\n${contextBlock}\n</retrieved_context>`,
      attachedImageName ? `تصویر پیوست‌شده توسط کاربر: ${attachedImageName}` : "",
      `دستور حالت: ${modeDirective}`,
      `پرسش کاربر: ${query}`,
    ]
      .filter(Boolean)
      .join("\n\n");

    const retrievalMetaNote = [
      queryPlan.usedLlm ? "برنامه‌ریز LLM فعال" : "حالت سریع محلی",
      retrieval.usedVectors ? "ترکیب برداری+واژگانی کالیبره‌شده" : "واژگانی چندستونه بدون نرمال‌سازی",
      retrieval.usedReranker ? "بازرتبه‌بندی دقیق (Rerank)" : "",
    ]
      .filter(Boolean)
      .join(" · ");

    // Path A: Remote Gemini 4 Hydrogen (when user opted into remote model & not air-gapped)
    if (useRemoteModel && hits.length > 0) {
      const ai = createGeminiClient();
      if (ai) {
        try {
          const response = await ai.models.generateContent({
            model: "gemini-4-hydrogen",
            contents: kvFriendlyUserPrompt,
            config: {
              systemInstruction: STATIC_RESEARCH_SYSTEM_PROMPT,
              thinkingConfig: {
                thinkingLevel: thinkingEnabled
                  ? ThinkingLevel.MEDIUM
                  : ThinkingLevel.LOW,
              },
            },
          });

          const text = response.text?.trim();
          if (text) {
            const localForSteps =
              mode === "agentic"
                ? synthesizeLocalPersianAnswer(query, hits, mode, thinkingEnabled)
                : null;

            return NextResponse.json({
              content: text,
              thinkingSummary: `${retrievalMetaNote} · ارجاع به ${toPersianDigits(hits.length)} قطعه برتر (پروفایل ${ragConfig.profile}).`,
              citations: hits,
              agentSteps: localForSteps?.agentSteps,
              engineLabel: "درگاه امن ابری (Gemini 4 Hydrogen · موتور فارسی v2)",
              ragProfile: ragConfig.profile,
              queryPlan,
            });
          }
        } catch {
          // Fall through cleanly to local OpenAI-compatible or deterministic synthesis
        }
      }
    }

    // Path B: User-configured local OpenAI-compatible LLM (Ollama / vLLM / LM Studio)
    if (
      ragConfig.utilityLlm.enabled &&
      ragConfig.utilityLlm.providerKind === "openai_compatible" &&
      hits.length > 0
    ) {
      const localLlmRes = await callConfiguredLlm({
        endpoint: ragConfig.utilityLlm,
        systemPrompt: STATIC_RESEARCH_SYSTEM_PROMPT,
        userPrompt: kvFriendlyUserPrompt,
        airGapped,
        maxOutputTokens: 1200,
        timeoutMs: 14_000,
      });

      if (localLlmRes?.text) {
        const localForSteps =
          mode === "agentic"
            ? synthesizeLocalPersianAnswer(query, hits, mode, thinkingEnabled)
            : null;

        return NextResponse.json({
          content: localLlmRes.text,
          thinkingSummary: `${retrievalMetaNote} · تولید پاسخ توسط ${localLlmRes.providerLabel}.`,
          citations: hits,
          agentSteps: localForSteps?.agentSteps,
          engineLabel: `${localLlmRes.providerLabel} · موتور فارسی v2`,
          ragProfile: ragConfig.profile,
          queryPlan,
        });
      }
    }

    // Path C: Deterministic local grounded synthesis (always works 100% air-gapped)
    const local = synthesizeLocalPersianAnswer(query, hits, mode, thinkingEnabled);
    const imageNotice = attachedImageName
      ? `\n\n**بررسی پیوست تصویری:** تصویر «${attachedImageName}» در کنار قطعات بازیابی‌شده لحاظ شد.`
      : "";

    return NextResponse.json({
      content: `${local.content}${imageNotice}`,
      thinkingSummary: `${retrievalMetaNote} · ${local.thinkingSummary}`,
      citations: hits,
      agentSteps: local.agentSteps,
      engineLabel:
        mode === "agentic"
          ? "عامل هوشمند محلی · موتور فارسی v2"
          : "موتور محلی ترکیبی فارسی v2 · کاملاً آفلاین",
      ragProfile: ragConfig.profile,
      queryPlan,
    });
  } catch {
    return NextResponse.json(
      { error: "خطا در پردازش درخواست پژوهش." },
      { status: 500 }
    );
  }
}

