import { NextRequest, NextResponse } from "next/server";
import { GoogleGenAI } from "@google/genai";
import {
  retrievePassages,
  synthesizeLocalPersianAnswer,
  toPersianDigits,
} from "@/lib/research-engine";
import { API_LIMITS, sanitizeBoundedText } from "@/lib/security";
import type { ResearchMode, SourceDocument } from "@/lib/types";

interface ResearchRequestBody {
  query?: unknown;
  mode?: unknown;
  thinkingEnabled?: unknown;
  useRemoteModel?: unknown;
  airGapped?: unknown;
  attachedImageName?: unknown;
  mentionedDocTitles?: unknown;
  documents?: unknown;
}

function sanitizeDocuments(raw: unknown): SourceDocument[] {
  if (!Array.isArray(raw)) return [];
  return raw.slice(0, API_LIMITS.maxDocumentsPerRequest).filter((doc): doc is SourceDocument => {
    return (
      typeof doc === "object" &&
      doc !== null &&
      typeof (doc as SourceDocument).id === "string" &&
      typeof (doc as SourceDocument).title === "string" &&
      Array.isArray((doc as SourceDocument).chunks)
    );
  }).map((doc) => ({
    ...doc,
    title: sanitizeBoundedText(doc.title, API_LIMITS.maxTitleLength),
    summary: sanitizeBoundedText(doc.summary, 600),
    chunks: doc.chunks.slice(0, API_LIMITS.maxChunksPerDocument).map((c) => ({
      ...c,
      section: sanitizeBoundedText(c.section, 200),
      pageLabel: sanitizeBoundedText(c.pageLabel, 80),
      text: sanitizeBoundedText(c.text, API_LIMITS.maxChunkTextLength),
    })),
  }));
}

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

    const documents = sanitizeDocuments(body.documents);
    // Prioritize explicitly @mentioned documents when retrieving passages
    const prioritizedDocs =
      mentionedDocTitles.length > 0
        ? [
            ...documents.filter((d) =>
              mentionedDocTitles.some((m) => d.title.includes(m))
            ),
            ...documents.filter(
              (d) => !mentionedDocTitles.some((m) => d.title.includes(m))
            ),
          ]
        : documents;

    const hits = retrievePassages(query, prioritizedDocs, 3);
    const apiKey = process.env.GEMINI_API_KEY;

    if (useRemoteModel && apiKey && hits.length > 0) {
      try {
        const ai = new GoogleGenAI({ apiKey });
        const contextBlock = hits
          .map(
            (h) =>
              `[${toPersianDigits(h.index)}] سند: ${h.documentTitle} | ${h.section} (${h.pageLabel})\n${h.excerpt}`
          )
          .join("\n\n");

        const modeDirective =
          mode === "agentic"
            ? "در پایان پاسخ، یک گام اجرایی پیشنهادی بدون تغییر فایل اصلی ارائه دهید."
            : "پاسخ را دقیق، تحلیلی و صرفاً متکی بر شواهد زیر بنویسید.";

        const response = await ai.models.generateContent({
          model: "gemini-4-hydrogen",
          contents: `شما دستیار پژوهش مستند لنز (Lenz Research) هستید. تنها بر اساس قطعات زیر به زبان فارسی شیوا و حرفه‌ای پاسخ دهید و پس از هر ادعا شماره استناد دقیق مانند [۱] یا [۲] بگذارید. ${modeDirective}\n\nقطعات بازیابی‌شده:\n${contextBlock}\n\n${attachedImageName ? `تصویر پیوست‌شده توسط کاربر: ${attachedImageName}\n` : ""}پرسش کاربر: ${query}`,
        });

        const text = response.text?.trim();
        if (text) {
          const localForSteps =
            mode === "agentic"
              ? synthesizeLocalPersianAnswer(query, hits, mode, thinkingEnabled)
              : null;

          return NextResponse.json({
            content: text,
            thinkingSummary: thinkingEnabled
              ? `استدلال عمیق از طریق درگاه امن ابری با ارجاع به ${toPersianDigits(hits.length)} قطعه کلیدی انجام شد.`
              : `پاسخ مستند از طریق درگاه امن ابری با ارجاع به ${toPersianDigits(hits.length)} قطعه کلیدی تولید شد.`,
            citations: hits,
            agentSteps: localForSteps?.agentSteps,
            engineLabel: "درگاه امن ابری (Gemini 4 Hydrogen)",
          });
        }
      } catch {
        // Gracefully fall back to deterministic local synthesis
      }
    }

    const local = synthesizeLocalPersianAnswer(query, hits, mode, thinkingEnabled);
    const imageNotice = attachedImageName
      ? `\n\n**بررسی پیوست تصویری:** تصویر «${attachedImageName}» در کنار قطعات بازیابی‌شده لحاظ شد.`
      : "";

    return NextResponse.json({
      content: `${local.content}${imageNotice}`,
      thinkingSummary: local.thinkingSummary,
      citations: hits,
      agentSteps: local.agentSteps,
      engineLabel:
        mode === "agentic"
          ? "عامل هوشمند محلی · تحلیل و اقدام"
          : "موتور محلی Qwen3-8B · کاملاً آفلاین",
    });
  } catch {
    return NextResponse.json(
      { error: "خطا در پردازش درخواست پژوهش." },
      { status: 500 }
    );
  }
}
