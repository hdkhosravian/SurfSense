import {
  canAttachServerSecretForUrl,
  validateSafeHttpUrlWithDns,
} from "../outbound-guard";
import type { DocumentChunk, EmbeddingIndexRecord, EmbeddingRunnerKind } from "../types";
import { createGeminiClient, sanitizeGeminiModelId } from "./llm-client";

export interface EmbedBatchOptions {
  mode: "query" | "document";
  /** Optional per-item mode override (e.g. asymmetric query vs document probe in a single HTTP batch). */
  modes?: Array<"query" | "document">;
  airGapped: boolean;
  batchSize?: number;
  timeoutMs?: number;
}

export interface EmbedBatchResult {
  ok: boolean;
  vectors: number[][];
  actualDimensions: number;
  latencyMs: number;
  providerLabel: string;
  error?: string;
}

export interface EmbeddingProbeInput {
  runnerKind: EmbeddingRunnerKind;
  baseUrl: string;
  modelId: string;
  dimensions: number;
  sendDimensionsParam: boolean;
  queryPrefix?: string;
  documentPrefix?: string;
}

export interface EmbeddingProbeResult {
  ok: boolean;
  actualDimensions: number;
  requestedDimensions: number;
  dimensionsMatched: boolean;
  calibratedCosineFloor: number;
  relatedSimilarity: number;
  unrelatedSimilarity: number;
  latencyMs: number;
  providerLabel: string;
  message: string;
}

/** Returns true only when every element of a vector is a finite number. */
function isValidNumericVector(vec: unknown): vec is number[] {
  return (
    Array.isArray(vec) &&
    vec.length > 0 &&
    vec.every((v) => typeof v === "number" && Number.isFinite(v))
  );
}

/** Unit-normalizes an embedding vector so cosine similarity equals dot product. */
export function l2Normalize(vec: number[]): number[] {
  if (!isValidNumericVector(vec)) return [];
  let sumSq = 0;
  for (let i = 0; i < vec.length; i += 1) {
    sumSq += vec[i] * vec[i];
  }
  const norm = Math.sqrt(sumSq);
  if (!Number.isFinite(norm) || norm === 0) return vec.slice();
  return vec.map((v) => v / norm);
}

/** Computes cosine similarity between two numeric vectors safely. */
export function cosineSimilarity(a: number[], b: number[]): number {
  if (!a.length || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i += 1) {
    const av = a[i];
    const bv = b[i];
    if (!Number.isFinite(av) || !Number.isFinite(bv)) return 0;
    dot += av * bv;
    normA += av * av;
    normB += bv * bv;
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  if (!Number.isFinite(denom) || denom === 0) return 0;
  return Math.max(-1, Math.min(1, dot / denom));
}

/**
 * Builds the text payload sent to the embedding model for a chunk by combining
 * optional model-specific documentPrefix, headingPath, llmContext, and untouched raw text.
 */
export function buildChunkEmbeddingInput(
  chunk: DocumentChunk,
  documentTitle: string,
  documentPrefix?: string,
  folderPath?: string
): string {
  const parts: string[] = [];
  const cleanFolder = folderPath?.trim();
  const alreadyHasFolder =
    Boolean(cleanFolder) &&
    ((chunk.headingPath ?? "").includes(cleanFolder!) ||
      documentTitle.includes(cleanFolder!));
  if (cleanFolder && !alreadyHasFolder) {
    parts.push(`پوشه: ${cleanFolder}`);
  }
  if (chunk.headingPath) {
    parts.push(`مسیر سند: ${chunk.headingPath}`);
  } else {
    parts.push(`سند: ${documentTitle} · ${chunk.section}`);
  }
  if (chunk.inheritedDomains && chunk.inheritedDomains.length > 0) {
    parts.push(`حوزه‌ها: ${chunk.inheritedDomains.join("، ")}`);
  }
  if (chunk.inheritedEntities && chunk.inheritedEntities.length > 0) {
    parts.push(`موجودیت‌ها: ${chunk.inheritedEntities.slice(0, 8).join("، ")}`);
  }
  if (chunk.llmContext) {
    parts.push(`زمینه بازیابی: ${chunk.llmContext}`);
  }
  parts.push(chunk.text);
  const body = parts.join("\n").slice(0, 6000);
  return documentPrefix ? `${documentPrefix}${body}` : body;
}

async function resolveEmbeddingsUrl(
  baseUrl: string,
  airGapped: boolean
): Promise<{ url?: string; error?: string }> {
  const check = await validateSafeHttpUrlWithDns(baseUrl, {
    allowLoopbackOnly: true,
    specificAllowlistEnv: "ALLOWED_EMBEDDING_HOSTS",
    skipDnsInOffline: airGapped,
  });
  if (!check.valid || !check.normalized) {
    return { error: check.error ?? "نشانی درگاه امبدینگ نامعتبر است." };
  }
  if (airGapped && !check.isInternal) {
    return {
      error: "در حالت آفلاین، ارسال متن به سرور امبدینگ ابری مسدود است.",
    };
  }
  const clean = check.normalized.replace(/\/+$/, "");
  const url = clean.endsWith("/embeddings") ? clean : `${clean}/embeddings`;
  return { url };
}

/**
 * Generates L2-normalized dense vectors using the configured provider, Base URL,
 * Model ID, and explicit `dimensions` (MRL). Supports OpenAI-compatible servers
 * (Ollama, vLLM, LM Studio, TEI, OpenAI, Cohere) and Gemini Embedding 2.
 */
export async function embedTexts(
  texts: string[],
  indexConfig: Pick<
    EmbeddingIndexRecord,
    | "runnerKind"
    | "baseUrl"
    | "modelId"
    | "dimensions"
    | "sendDimensionsParam"
    | "queryPrefix"
    | "documentPrefix"
  >,
  options: EmbedBatchOptions
): Promise<EmbedBatchResult> {
  const startedAt = Date.now();
  if (texts.length === 0) {
    return {
      ok: true,
      vectors: [],
      actualDimensions: indexConfig.dimensions,
      latencyMs: 0,
      providerLabel: indexConfig.modelId,
    };
  }

  if (indexConfig.runnerKind === "local_lexical_fallback") {
    return {
      ok: false,
      vectors: [],
      actualDimensions: 0,
      latencyMs: Date.now() - startedAt,
      providerLabel: "واژگانی محلی",
      error: "ایندکس فعلی در حالت بدون بردار (واژگانی) تنظیم شده است.",
    };
  }

  const preparedTexts = texts.map((t, idx) => {
    const itemMode = options.modes?.[idx] ?? options.mode;
    const prefix =
      itemMode === "query"
        ? indexConfig.queryPrefix ?? ""
        : indexConfig.documentPrefix ?? "";
    if (!prefix) return t;
    // Idempotent guard so callers passing pre-prefixed text never double-prefix
    return t.startsWith(prefix) ? t : `${prefix}${t}`;
  });
  const batchSize = Math.max(1, Math.min(64, options.batchSize ?? 32));
  const timeoutMs = options.timeoutMs ?? 15_000;

  if (indexConfig.runnerKind === "openai_compatible") {
    const resolved = await resolveEmbeddingsUrl(
      indexConfig.baseUrl,
      options.airGapped
    );
    if (!resolved.url) {
      return {
        ok: false,
        vectors: [],
        actualDimensions: 0,
        latencyMs: Date.now() - startedAt,
        providerLabel: indexConfig.modelId,
        error: resolved.error,
      };
    }

    const allVectors: number[][] = [];
    const serverKey =
      process.env.EMBEDDING_API_KEY?.trim() ||
      process.env.OPENAI_COMPATIBLE_API_KEY?.trim();
    const allowAttachSecret =
      Boolean(serverKey) &&
      canAttachServerSecretForUrl(resolved.url, "ALLOWED_EMBEDDING_HOSTS");

    for (let i = 0; i < preparedTexts.length; i += batchSize) {
      const batch = preparedTexts.slice(i, i + batchSize);
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const headers: Record<string, string> = {
          "Content-Type": "application/json",
        };
        if (serverKey && allowAttachSecret) {
          headers.Authorization = `Bearer ${serverKey}`;
        }

        const payload: Record<string, unknown> = {
          model: indexConfig.modelId,
          input: batch,
        };
        if (
          indexConfig.sendDimensionsParam &&
          Number.isInteger(indexConfig.dimensions) &&
          indexConfig.dimensions >= 32 &&
          indexConfig.dimensions <= 8192
        ) {
          payload.dimensions = indexConfig.dimensions;
        }

        const res = await fetch(resolved.url, {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
          signal: controller.signal,
          redirect: "error",
        });

        if (!res.ok) {
          const errSnippet = (await res.text().catch(() => "")).slice(0, 180);
          return {
            ok: false,
            vectors: [],
            actualDimensions: 0,
            latencyMs: Date.now() - startedAt,
            providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
            error: `پاسخ خطای سرور امبدینگ (HTTP ${res.status}): ${errSnippet || "ناموفق"}`,
          };
        }

        const json = (await res.json()) as {
          data?: Array<{ index?: number; embedding?: number[] }>;
        };
        const items = Array.isArray(json.data) ? [...json.data] : [];
        items.sort((a, b) => (a.index ?? 0) - (b.index ?? 0));

        if (items.length !== batch.length) {
          return {
            ok: false,
            vectors: [],
            actualDimensions: 0,
            latencyMs: Date.now() - startedAt,
            providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
            error: "تعداد بردارهای بازگشتی با تعداد قطعات ورودی برابر نیست.",
          };
        }

        for (const item of items) {
          if (!isValidNumericVector(item.embedding)) {
            return {
              ok: false,
              vectors: [],
              actualDimensions: 0,
              latencyMs: Date.now() - startedAt,
              providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
              error: "ساختار بردار بازگشتی از سرور امبدینگ نامعتبر است یا شامل مقدار غیرعددی است.",
            };
          }
          if (
            allVectors.length > 0 &&
            item.embedding.length !== allVectors[0].length
          ) {
            return {
              ok: false,
              vectors: [],
              actualDimensions: 0,
              latencyMs: Date.now() - startedAt,
              providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
              error: "بُعد بردارهای بازگشتی بین دسته‌های مختلف یکسان نیست.",
            };
          }
          allVectors.push(l2Normalize(item.embedding));
        }
      } catch (err) {
        const message =
          err instanceof Error && err.name === "AbortError"
            ? "مهلت زمانی پاسخ سرور امبدینگ به پایان رسید."
            : "امکان اتصال به نشانی سرور امبدینگ فراهم نشد.";
        return {
          ok: false,
          vectors: [],
          actualDimensions: 0,
          latencyMs: Date.now() - startedAt,
          providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
          error: message,
        };
      } finally {
        clearTimeout(timer);
      }
    }

    return {
      ok: true,
      vectors: allVectors,
      actualDimensions: allVectors[0]?.length ?? indexConfig.dimensions,
      latencyMs: Date.now() - startedAt,
      providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
    };
  }

  // Gemini Embedding 2 path
  if (options.airGapped) {
    return {
      ok: false,
      vectors: [],
      actualDimensions: 0,
      latencyMs: Date.now() - startedAt,
      providerLabel: `Gemini (${indexConfig.modelId})`,
      error: "حالت کاملاً آفلاین فعال است؛ فراخوانی Gemini Embedding انجام نشد.",
    };
  }

  const ai = createGeminiClient();
  if (!ai) {
    return {
      ok: false,
      vectors: [],
      actualDimensions: 0,
      latencyMs: Date.now() - startedAt,
      providerLabel: `Gemini (${indexConfig.modelId})`,
      error: "متغیر محیطی GEMINI_API_KEY روی سرور پیکربندی نشده است.",
    };
  }

  const model = sanitizeGeminiModelId(indexConfig.modelId, "gemini-embedding-2");
  const allVectors: number[][] = [];
  const hasDimensions =
    indexConfig.sendDimensionsParam &&
    Number.isInteger(indexConfig.dimensions) &&
    indexConfig.dimensions >= 32 &&
    indexConfig.dimensions <= 8192;

  // Group contiguous items by asymmetric retrieval mode so mixed probes (query + document)
  // send accurate RETRIEVAL_QUERY vs RETRIEVAL_DOCUMENT taskType to Gemini Embedding 2.
  const modeRuns: Array<{ mode: "query" | "document"; items: string[] }> = [];
  for (let i = 0; i < preparedTexts.length; i += 1) {
    const itemMode = options.modes?.[i] ?? options.mode;
    const prevRun = modeRuns[modeRuns.length - 1];
    if (prevRun && prevRun.mode === itemMode && prevRun.items.length < batchSize) {
      prevRun.items.push(preparedTexts[i]);
    } else {
      modeRuns.push({ mode: itemMode, items: [preparedTexts[i]] });
    }
  }

  try {
    for (const run of modeRuns) {
      let timer: ReturnType<typeof setTimeout> | undefined;
      let response;
      try {
        const embedConfig: {
          taskType: "RETRIEVAL_QUERY" | "RETRIEVAL_DOCUMENT";
          outputDimensionality?: number;
        } = {
          taskType:
            run.mode === "query" ? "RETRIEVAL_QUERY" : "RETRIEVAL_DOCUMENT",
        };
        if (hasDimensions) {
          embedConfig.outputDimensionality = indexConfig.dimensions;
        }
        response = await Promise.race([
          ai.models.embedContent({
            model,
            contents: run.items,
            config: embedConfig,
          }),
          new Promise<never>((_, reject) => {
            timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
          }),
        ]);
      } finally {
        if (timer) clearTimeout(timer);
      }

      const returned = response.embeddings ?? [];
      if (returned.length !== run.items.length) {
        return {
          ok: false,
          vectors: [],
          actualDimensions: 0,
          latencyMs: Date.now() - startedAt,
          providerLabel: `Gemini (${model})`,
          error: "تعداد بردارهای دریافتی از Gemini با ورودی هم‌خوانی ندارد.",
        };
      }
      for (const emb of returned) {
        const values = emb.values ?? [];
        if (!isValidNumericVector(values)) {
          return {
            ok: false,
            vectors: [],
            actualDimensions: 0,
            latencyMs: Date.now() - startedAt,
            providerLabel: `Gemini (${model})`,
            error: "بردار خالی یا نامعتبر از سرویس امبدینگ دریافت شد.",
          };
        }
        if (allVectors.length > 0 && values.length !== allVectors[0].length) {
          return {
            ok: false,
            vectors: [],
            actualDimensions: 0,
            latencyMs: Date.now() - startedAt,
            providerLabel: `Gemini (${model})`,
            error: "بُعد بردارهای دریافتی از Gemini بین دسته‌ها یکسان نیست.",
          };
        }
        allVectors.push(l2Normalize(values));
      }
    }

    return {
      ok: true,
      vectors: allVectors,
      actualDimensions: allVectors[0]?.length ?? indexConfig.dimensions,
      latencyMs: Date.now() - startedAt,
      providerLabel: `Gemini (${model})`,
    };
  } catch (err) {
    const rawMsg = err instanceof Error ? err.message : "";
    let diagnostic = "خطا در ارتباط با سرویس Gemini Embedding 2.";
    if (rawMsg === "timeout") {
      diagnostic = "مهلت زمانی پاسخ سرویس Gemini Embedding 2 به پایان رسید.";
    } else if (/403|PERMISSION_DENIED|API_KEY_INVALID|400/i.test(rawMsg)) {
      diagnostic = "کلید یا مجوز سرویس Gemini Embedding 2 معتبر نیست (لطفاً Secrets را بررسی کنید).";
    } else if (/429|RESOURCE_EXHAUSTED/i.test(rawMsg)) {
      diagnostic = "سهمیه فراخوانی سرویس Gemini Embedding 2 موقتاً تکمیل شده است (HTTP 429).";
    } else if (/404|NOT_FOUND/i.test(rawMsg)) {
      diagnostic = `مدل امبدینگ «${model}» در سرویس Gemini یافت نشد (HTTP 404).`;
    } else if (rawMsg) {
      const safeSnippet = rawMsg
        .replace(/AIza[0-9A-Za-z_-]{10,}/g, "[REDACTED]")
        .slice(0, 140);
      diagnostic = `خطا در سرویس Gemini Embedding 2: ${safeSnippet}`;
    }
    return {
      ok: false,
      vectors: [],
      actualDimensions: 0,
      latencyMs: Date.now() - startedAt,
      providerLabel: `Gemini (${model})`,
      error: diagnostic,
    };
  }
}

/**
 * Probes any user-supplied embedding URL + model + dimensions to verify true output
 * dimensionality and empirically calibrate `cosineFloor` on Persian/bilingual probes.
 */
export async function probeEmbeddingEndpoint(
  input: EmbeddingProbeInput,
  airGapped: boolean
): Promise<EmbeddingProbeResult> {
  const probeTexts = [
    "میزان قند خون ناشتا FBS و HbA1c در گزارش آزمایش خون بیمار چقدر است؟",
    "Fasting blood sugar FBS 138 mg/dL and HbA1c 6.9% clinical laboratory result.",
    "شرط فسخ یک‌طرفه قرارداد و سقف ۱۰ درصد جریمه تأخیر در ماده ۷ توافق‌نامه.",
    "زمان وقوع خورشیدگرفتگی حلقوی و رصد سیاره زحل در آسمان کویر مرکزی ایران.",
  ];

  const embedRes = await embedTexts(
    probeTexts,
    {
      runnerKind: input.runnerKind,
      baseUrl: input.baseUrl,
      modelId: input.modelId,
      dimensions: input.dimensions,
      sendDimensionsParam: input.sendDimensionsParam,
      queryPrefix: input.queryPrefix,
      documentPrefix: input.documentPrefix,
    },
    {
      mode: "document",
      modes: ["query", "document", "document", "document"],
      airGapped,
      timeoutMs: 12_000,
    }
  );

  if (!embedRes.ok || embedRes.vectors.length < 4) {
    return {
      ok: false,
      actualDimensions: 0,
      requestedDimensions: input.dimensions,
      dimensionsMatched: false,
      calibratedCosineFloor: 0.45,
      relatedSimilarity: 0,
      unrelatedSimilarity: 0,
      latencyMs: embedRes.latencyMs,
      providerLabel: embedRes.providerLabel,
      message: embedRes.error ?? "تست درگاه امبدینگ ناموفق بود.",
    };
  }

  const [vMedFa, vMedEn, vLegalFa, vAstroFa] = embedRes.vectors;
  const relatedSim = cosineSimilarity(vMedFa, vMedEn);
  const unrelatedSims = [
    cosineSimilarity(vMedFa, vAstroFa),
    cosineSimilarity(vLegalFa, vAstroFa),
    cosineSimilarity(vMedEn, vAstroFa),
    cosineSimilarity(vMedFa, vLegalFa),
  ];
  const avgUnrelated =
    unrelatedSims.reduce((sum, val) => sum + val, 0) / unrelatedSims.length;

  // Calibrate floor strictly below relatedSimilarity when space separates related vs unrelated
  const rawFloor = Math.max(0.2, Math.min(0.85, avgUnrelated + 0.06));
  const boundedFloor =
    relatedSim > 0.25 && rawFloor >= relatedSim
      ? Math.max(0.15, relatedSim - 0.05)
      : rawFloor;
  const calibratedCosineFloor = Number(boundedFloor.toFixed(3));
  const actualDimensions = embedRes.actualDimensions;
  const dimensionsMatched = actualDimensions === input.dimensions;

  const message = dimensionsMatched
    ? `تست موفق · بُعد واقعی ${actualDimensions} با مقدار درخواستی منطبق است و کف کسینوسی روی ${calibratedCosineFloor} کالیبره شد.`
    : `تست موفق · مدل بُعد واقعی ${actualDimensions} برگرداند (درخواستی: ${input.dimensions})؛ مقدار بُعد و کف کسینوسی (${calibratedCosineFloor}) خودکار تنظیم می‌شوند.`;

  return {
    ok: true,
    actualDimensions,
    requestedDimensions: input.dimensions,
    dimensionsMatched,
    calibratedCosineFloor,
    relatedSimilarity: Number(relatedSim.toFixed(3)),
    unrelatedSimilarity: Number(avgUnrelated.toFixed(3)),
    latencyMs: embedRes.latencyMs,
    providerLabel: embedRes.providerLabel,
    message,
  };
}
