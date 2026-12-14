import { NextRequest, NextResponse } from "next/server";
import {
  getFolderPath,
  sanitizeFoldersInput,
} from "@/lib/directory-tree";
import {
  computeSha256Hex,
  evaluateGlobalUploadPolicy,
  MAX_GLOBAL_FOLDERS,
} from "@/lib/global-library/policy-engine";
import {
  inferFormatFromFileName,
  parseBinaryDocument,
} from "@/lib/persian-rag/binary-parser";
import {
  sanitizeEmbeddingIndex,
  sanitizeRagConfig,
  sanitizeSourceDocuments,
} from "@/lib/persian-rag/config-sanitizer";
import { enrichChunksWithLlmContext } from "@/lib/persian-rag/contextual-enricher";
import { buildChunkEmbeddingInput, embedTexts } from "@/lib/persian-rag/embedder";
import {
  extractFactsFromDocument,
  extractTablesFromMarkdown,
  extractTemporalInfo,
  inferDocumentCategory,
} from "@/lib/persian-rag/fact-math-engine";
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
import {
  authorizeApiRequest,
  checkApiRateLimit,
  readBoundedJson,
} from "@/lib/server-security";
import type {
  DocumentFormat,
  ExtractedTable,
  PersianRagConfig,
  PersianTriageReport,
  SourceDocument,
} from "@/lib/types";

interface IngestRequestBody {
  action?: unknown;
  title?: unknown;
  format?: unknown;
  rawText?: unknown;
  imageDataUrl?: unknown;
  folderId?: unknown;
  folders?: unknown;
  supersedesDocId?: unknown;
  ragConfig?: unknown;
  airGapped?: unknown;
  isGlobal?: unknown;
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

async function runUnifiedIngestPipeline(params: {
  docId: string;
  title: string;
  format: DocumentFormat;
  workingText: string;
  sizeBytes: number;
  contentSha256?: string;
  folderId: string | null;
  folderPath?: string;
  supersedesDocId?: string;
  parseStrategy: SourceDocument["parseStrategy"];
  triage: PersianTriageReport;
  usedVlm: boolean;
  preExtractedTables: ExtractedTable[];
  ragConfig: PersianRagConfig;
  airGapped: boolean;
  isGlobal?: boolean;
}) {
  const {
    docId,
    title,
    format,
    workingText,
    sizeBytes,
    contentSha256,
    folderId,
    folderPath,
    supersedesDocId,
    parseStrategy,
    triage,
    usedVlm,
    preExtractedTables,
    ragConfig,
    airGapped,
    isGlobal,
  } = params;

  const activeIndex = getActiveEmbeddingIndex(ragConfig);
  const temporal = extractTemporalInfo(`${title}\n${workingText.slice(0, 2500)}`);
  const documentCategory = inferDocumentCategory(title, workingText);

  const rawChunks = chunkPersianDocument(workingText, {
    documentId: docId,
    documentTitle: folderPath ? `${folderPath} / ${title}` : title,
    maxTokens: Math.min(540, Math.floor((activeIndex?.maxTokens ?? 2048) * 0.45)),
    overlapRatio: 0.12,
  });

  // Merge native binary tables (Excel/CSV/DOCX) with any Markdown tables inside prose/PDF/VLM
  const tables: ExtractedTable[] =
    preExtractedTables.length > 0
      ? preExtractedTables.map((t) => ({
          ...t,
          jalaliDate: t.jalaliDate ?? temporal.jalaliDate,
          isoDate: t.isoDate ?? temporal.isoDate,
        }))
      : extractTablesFromMarkdown(workingText, docId, title, temporal);

  const extractedFacts = extractFactsFromDocument({
    documentId: docId,
    documentTitle: title,
    chunks: rawChunks,
    tables,
    temporal,
  });

  const summary =
    workingText.replace(/\s+/g, " ").trim().slice(0, 180) ||
    "سند نمایه‌سازی‌شده با موتور ساختارمحور فارسی";

  const enriched = await enrichChunksWithLlmContext({
    documentTitle: folderPath ? `${title} (پوشه: ${folderPath})` : title,
    documentSummary: summary,
    chunks: rawChunks,
    utilityLlm: ragConfig.utilityLlm,
    airGapped,
    enabled: ragConfig.enableContextualChunking && ragConfig.profile !== "fast",
  });

  let finalChunks = enriched.chunks;
  let embeddedCount = 0;

  if (
    activeIndex &&
    activeIndex.runnerKind !== "local_lexical_fallback" &&
    finalChunks.length > 0
  ) {
    const embedInputs = finalChunks.map((chunk) =>
      buildChunkEmbeddingInput(chunk, title, undefined, folderPath)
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
    folderId,
    folderPath: folderPath || undefined,
    origin: isGlobal ? "global" : "workspace",
    originLabel: isGlobal ? "مخزن سراسری" : undefined,
    contentSha256,
    status: "ready",
    sizeBytes: Math.max(512, sizeBytes),
    updatedAt: "هم‌اکنون",
    summary,
    parseStrategy,
    chunkingPolicyVersion: PERSIAN_CHUNKING_POLICY_VERSION,
    embeddingIndexId: embeddedCount > 0 ? activeIndex?.id : undefined,
    bidiWarning: !triage.passed && !usedVlm,
    triageScore: triage.score,
    jalaliDate: temporal.jalaliDate,
    isoDate: temporal.isoDate,
    fiscalPeriod: temporal.fiscalPeriod,
    documentCategory,
    supersedesDocId,
    extractedTables: tables.length > 0 ? tables : undefined,
    extractedFacts: extractedFacts.length > 0 ? extractedFacts : undefined,
    chunks: finalChunks,
  };

  return {
    document,
    triage,
    usedVlm,
    enrichedCount: enriched.enrichedWithLlmCount,
    embeddedCount,
    tableCount: tables.length,
    factCount: extractedFacts.length,
  };
}

export async function POST(req: NextRequest) {
  try {
    const authCheck = await authorizeApiRequest(req);
    if (!authCheck.allowed) {
      return NextResponse.json(
        { error: authCheck.error },
        { status: authCheck.status ?? 401 }
      );
    }

    const rate = checkApiRateLimit(req, {
      bucket: "rag-ingest",
      limit: 30,
      windowMs: 60_000,
      callerUid: authCheck.caller?.uid,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های نمایه‌سازی بیش از حد مجاز است؛ لحظاتی دیگر تلاش کنید." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec ?? 30) } }
      );
    }

    const contentType = req.headers.get("content-type") ?? "";

    // Path 1: Multipart binary file upload (Excel, CSV, Word DOCX, PDF page-by-page, Image, Markdown)
    if (contentType.includes("multipart/form-data")) {
      const formData = await req.formData();
      const file = formData.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json(
          { error: "فایلی برای بارگذاری و پارس دریافت نشد." },
          { status: 400 }
        );
      }

      if (file.size > API_LIMITS.maxUploadFileBytes) {
        return NextResponse.json(
          { error: "حجم فایل بیش از سقف مجاز ۲۰ مگابایت است." },
          { status: 413 }
        );
      }

      const rawConfigStr = formData.get("ragConfig");
      let parsedRagConfig: unknown = undefined;
      if (typeof rawConfigStr === "string") {
        try {
          parsedRagConfig = JSON.parse(rawConfigStr);
        } catch {
          parsedRagConfig = undefined;
        }
      }
      const ragConfig = sanitizeRagConfig(parsedRagConfig);
      const airGapped = formData.get("airGapped") !== "false";
      const folderIdRaw = formData.get("folderId");
      const folderId =
        typeof folderIdRaw === "string" && folderIdRaw.trim()
          ? sanitizeBoundedText(folderIdRaw, 128)
          : null;
      const rawFoldersStr = formData.get("folders");
      let parsedFolders: unknown = undefined;
      if (typeof rawFoldersStr === "string") {
        try {
          parsedFolders = JSON.parse(rawFoldersStr);
        } catch {
          parsedFolders = undefined;
        }
      }
      const folders = sanitizeFoldersInput(parsedFolders, MAX_GLOBAL_FOLDERS);
      const format = inferFormatFromFileName(file.name, file.type);
      const title =
        sanitizeBoundedText(
          (formData.get("title") as string | null) || file.name,
          API_LIMITS.maxTitleLength
        ) || "سند بارگذاری‌شده";

      const rawQuota = formData.get("quotaLimitBytes");
      const parsedQuota =
        typeof rawQuota === "string" && rawQuota.trim()
          ? Number(rawQuota.trim())
          : undefined;
      const quotaLimitBytes =
        typeof parsedQuota === "number" && Number.isFinite(parsedQuota) && parsedQuota > 0
          ? parsedQuota
          : undefined;

      const isGlobal = formData.get("isGlobal") === "true";
      const policyFolderId = folderId && folders.length > 0 ? folderId : null;
      const policy = evaluateGlobalUploadPolicy({
        folderId: policyFolderId,
        folders: policyFolderId ? folders : [],
        existingDocuments: [],
        fileName: file.name,
        format,
        sizeBytes: file.size || 0,
        quotaLimitBytes,
      });
      if (!policy.allowed) {
        const responseCode =
          !policyFolderId && policy.code === "GLOBAL_QUOTA_EXCEEDED"
            ? "QUOTA_EXCEEDED"
            : (policy.code ?? "DIRECTORY_UPLOAD_DISABLED");
        return NextResponse.json(
          {
            error: policy.reason ?? "بارگذاری فایل در این پوشه غیرفعال است.",
            code: responseCode,
          },
          { status: policy.status }
        );
      }
      const resolvedFolderPath = policyFolderId
        ? getFolderPath(policyFolderId, folders) || undefined
        : undefined;

      const supersedesRaw = formData.get("supersedesDocId");
      const supersedesDocId =
        typeof supersedesRaw === "string" && supersedesRaw.trim()
          ? sanitizeBoundedText(supersedesRaw, 128)
          : undefined;

      const docId = `doc-bin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      const arrayBuf = await file.arrayBuffer();
      const buffer = Buffer.from(arrayBuf);
      const contentSha256 = await computeSha256Hex(new Uint8Array(arrayBuf));

      let parsed;
      try {
        parsed = await parseBinaryDocument({
          fileName: file.name,
          mimeType: file.type,
          format,
          buffer,
          documentId: docId,
          documentTitle: title,
          visionParseLlm: ragConfig.visionParseLlm,
          airGapped,
        });
      } catch (parseErr) {
        const rawMsg = parseErr instanceof Error ? parseErr.message : "";
        const safeParseError =
          rawMsg && rawMsg.length <= 240
            ? rawMsg
            : "استخراج ساختار و متن این فایل باینری ناموفق بود؛ لطفاً سلامت فایل را بررسی کنید.";
        return NextResponse.json(
          {
            error: safeParseError,
            code: "BINARY_PARSE_FAILED",
          },
          { status: 422 }
        );
      }

      const result = await runUnifiedIngestPipeline({
        docId,
        title,
        format: parsed.format,
        workingText: parsed.rawText,
        sizeBytes: file.size || buffer.byteLength,
        contentSha256,
        folderId,
        folderPath: resolvedFolderPath,
        supersedesDocId,
        parseStrategy: parsed.parseStrategy,
        triage: parsed.triage,
        usedVlm: parsed.usedVlm,
        preExtractedTables: parsed.tables,
        ragConfig,
        airGapped,
        isGlobal,
      });

      return NextResponse.json({
        ...result,
        pageCount: parsed.pageCount,
        vlmPageNumbers: parsed.vlmPageNumbers,
      });
    }

    // Path 2: JSON ingest_document or reembed_workspace
    const parsedBody = await readBoundedJson<IngestRequestBody>(
      req,
      18 * 1024 * 1024
    );
    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status }
      );
    }
    const body = parsedBody.data;
    const action =
      body.action === "reembed_workspace" ? "reembed_workspace" : "ingest_document";
    const airGapped = body.airGapped !== false;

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

    const title =
      sanitizeBoundedText(body.title, API_LIMITS.maxTitleLength) ||
      "سند جدید بدون عنوان";
    const format: DocumentFormat = VALID_FORMATS.includes(
      body.format as DocumentFormat
    )
      ? (body.format as DocumentFormat)
      : "markdown";
    // Preserve raw document text verbatim (Zero-Norm invariant); only strip null bytes and cap at 2M chars
    const rawText =
      typeof body.rawText === "string"
        ? body.rawText.replace(/\u0000/g, "").slice(0, 2_000_000).trim()
        : "";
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
    const supersedesDocId =
      typeof body.supersedesDocId === "string" && body.supersedesDocId.trim()
        ? sanitizeBoundedText(body.supersedesDocId, 128)
        : undefined;

    const isGlobal = body.isGlobal === true;
    const targetFolderId =
      typeof body.folderId === "string" && body.folderId.trim()
        ? sanitizeBoundedText(body.folderId, 128)
        : null;
    const bodyFolders = sanitizeFoldersInput(body.folders, MAX_GLOBAL_FOLDERS);
    const textSizeBytes = new TextEncoder().encode(workingText).length;
    let bodyFolderPath: string | undefined;
    if (targetFolderId && bodyFolders.length > 0) {
      // Normalize Jalali date slashes in human display titles while preserving policy checks
      const safeVirtualFileName =
        title.replace(/[\\/]+/g, "-").replace(/\.\.+/g, ".") || "note.md";
      const policy = evaluateGlobalUploadPolicy({
        folderId: targetFolderId,
        folders: bodyFolders,
        existingDocuments: [],
        fileName: safeVirtualFileName,
        format,
        sizeBytes: textSizeBytes,
      });
      if (!policy.allowed) {
        return NextResponse.json(
          {
            error: policy.reason ?? "بارگذاری فایل در این پوشه غیرفعال است.",
            code: policy.code ?? "DIRECTORY_UPLOAD_DISABLED",
          },
          { status: policy.status }
        );
      }
      bodyFolderPath = getFolderPath(targetFolderId, bodyFolders) || undefined;
    }

    const contentSha256 = await computeSha256Hex(workingText);

    const result = await runUnifiedIngestPipeline({
      docId,
      title,
      format,
      workingText,
      sizeBytes: textSizeBytes,
      contentSha256,
      folderId: targetFolderId,
      folderPath: bodyFolderPath,
      supersedesDocId,
      parseStrategy,
      triage,
      usedVlm,
      preExtractedTables: [],
      ragConfig,
      airGapped,
      isGlobal,
    });

    return NextResponse.json(result);
  } catch {
    return NextResponse.json(
      { error: "خطا در اجرای خط لوله نمایه‌سازی فارسی." },
      { status: 500 }
    );
  }
}
