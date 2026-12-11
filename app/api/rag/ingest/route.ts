import { NextRequest, NextResponse } from "next/server";
import {
  sanitizeEmbeddingIndex,
  sanitizeRagConfig,
  sanitizeSourceDocuments,
} from "@/lib/persian-rag/config-sanitizer";
import { enrichChunksWithLlmContext } from "@/lib/persian-rag/contextual-enricher";
import { buildChunkEmbeddingInput, embedTexts } from "@/lib/persian-rag/embedder";
import {
  getActiveEmbeddingIndex,
  getVectorTableSpec,
  reembedDocumentsForIndex,
} from "@/lib/persian-rag/index-lifecycle";
import { parseDocumentWithVisionLlm } from "@/lib/persian-rag/llm-client";
import { triagePersianDocument } from "@/lib/persian-rag/persian-triage";
import {
  chunkPersianDocument,
  PERSIAN_CHUNKING_POLICY_VERSION,
} from "@/lib/persian-rag/structure-chunker";
import { API_LIMITS, sanitizeBoundedText } from "@/lib/security";
import type { DocumentFormat, SourceDocument } from "@/lib/types";

interface IngestRequestBody {
  action?: unknown;
  title?: unknown;
  format?: unknown;
  rawText?: unknown;
  imageDataUrl?: unknown;
  folderId?: unknown;
  ragConfig?: unknown;
  airGapped?: unknown;
  documents?: unknown;
  targetIndex?: unknown;
}

const VALID_FORMATS: DocumentFormat[] = [
  "pdf",
  "docx",
  "xlsx",
  "pptx",
  "csv",
  "image",
  "epub",
  "note",
  "audio",
  "web",
  "markdown",
];

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as IngestRequestBody;
    const action = body.action === "reembed_workspace" ? "reembed_workspace" : "ingest_document";
    const airGapped = Boolean(body.airGapped);

    if (action === "reembed_workspace") {
      const docs = sanitizeSourceDocuments(body.documents);
      const targetIndex = sanitizeEmbeddingIndex(body.targetIndex);
      if (!targetIndex) {
        return NextResponse.json(
          { error: "مشخصات ایندکس مقصد برای بازبرداری‌سازی نامعتبر است." },
          { status: 400 }
        );
      }

      const res = await reembedDocumentsForIndex(docs, targetIndex, airGapped);
      const vectorTableSpec = getVectorTableSpec(targetIndex);
      return NextResponse.json(
        {
          ...res,
          vectorTableSpec,
        },
        { status: res.ok ? 200 : 422 }
      );
    }

    // Default action: ingest_document (Triage -> Optional VLM -> Zero-Norm Structure Chunking -> Contextual LLM -> Embed)
    const title =
      sanitizeBoundedText(body.title, API_LIMITS.maxTitleLength) ||
      "سند جدید بدون عنوان";
    const format: DocumentFormat = VALID_FORMATS.includes(
      body.format as DocumentFormat
    )
      ? (body.format as DocumentFormat)
      : "markdown";
    const rawText = sanitizeBoundedText(body.rawText, 60_000);
    const imageDataUrl =
      typeof body.imageDataUrl === "string" &&
      body.imageDataUrl.startsWith("data:image/") &&
      body.imageDataUrl.length < 4_500_000
        ? body.imageDataUrl
        : undefined;

    if (!rawText && !imageDataUrl) {
      return NextResponse.json(
        { error: "متن یا تصویر سند برای نمایه‌سازی ارسال نشده است." },
        { status: 400 }
      );
    }

    const ragConfig = sanitizeRagConfig(body.ragConfig);
    const triage = triagePersianDocument(rawText, format, {
      hasImageAttachment: Boolean(imageDataUrl),
    });

    let workingText = rawText;
    let usedVlm = false;
    let parseStrategy: SourceDocument["parseStrategy"] = triage.recommendedStrategy;

    if (!triage.passed && ragConfig.visionParseLlm.enabled) {
      const vlm = await parseDocumentWithVisionLlm({
        rawBrokenText: rawText,
        imageDataUrl,
        documentTitle: title,
        endpoint: ragConfig.visionParseLlm,
        airGapped,
      });
      if (vlm.usedVlm && vlm.markdown.trim().length > 0) {
        workingText = vlm.markdown;
        usedVlm = true;
        parseStrategy = "vlm_markdown";
      }
    }

    const docId = `doc-rag-${Date.now()}`;
    const activeIndex = getActiveEmbeddingIndex(ragConfig);
    const rawChunks = chunkPersianDocument(workingText, {
      documentId: docId,
      documentTitle: title,
      maxTokens: Math.min(540, Math.floor((activeIndex?.maxTokens ?? 2048) * 0.45)),
      overlapRatio: 0.12,
    });

    const summary =
      workingText.replace(/\s+/g, " ").trim().slice(0, 180) ||
      "سند نمایه‌سازی‌شده با موتور ساختارمحور فارسی";

    const enriched = await enrichChunksWithLlmContext({
      documentTitle: title,
      documentSummary: summary,
      chunks: rawChunks,
      utilityLlm: ragConfig.utilityLlm,
      airGapped,
      enabled:
        ragConfig.enableContextualChunking && ragConfig.profile !== "fast",
    });

    let finalChunks = enriched.chunks;
    let embeddedCount = 0;

    if (
      activeIndex &&
      activeIndex.runnerKind !== "local_lexical_fallback" &&
      finalChunks.length > 0
    ) {
      const embedInputs = finalChunks.map((chunk) =>
        buildChunkEmbeddingInput(chunk, title, activeIndex.documentPrefix)
      );
      const embedRes = await embedTexts(embedInputs, activeIndex, {
        mode: "document",
        airGapped,
        batchSize: 32,
        timeoutMs: 14_000,
      });
      if (embedRes.ok && embedRes.vectors.length === finalChunks.length) {
        finalChunks = finalChunks.map((c, idx) => ({
          ...c,
          embedding: embedRes.vectors[idx],
          embeddingIndexId: activeIndex.id,
        }));
        embeddedCount = finalChunks.length;
      }
    }

    const document: SourceDocument = {
      id: docId,
      title,
      format,
      folderId: typeof body.folderId === "string" ? body.folderId : null,
      status: "ready",
      sizeBytes: Math.max(1024, new TextEncoder().encode(workingText).length),
      updatedAt: "هم‌اکنون",
      summary,
      parseStrategy,
      chunkingPolicyVersion: PERSIAN_CHUNKING_POLICY_VERSION,
      embeddingIndexId: embeddedCount > 0 ? activeIndex?.id : undefined,
      bidiWarning: !triage.passed && !usedVlm,
      triageScore: triage.score,
      chunks: finalChunks,
    };

    return NextResponse.json({
      document,
      triage,
      usedVlm,
      enrichedCount: enriched.enrichedWithLlmCount,
      embeddedCount,
    });
  } catch {
    return NextResponse.json(
      { error: "خطا در اجرای خط لوله نمایه‌سازی فارسی." },
      { status: 500 }
    );
  }
}
