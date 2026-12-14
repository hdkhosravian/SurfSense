import { GoogleGenAI, ThinkingLevel } from "@google/genai";
import {
  canAttachServerSecretForUrl,
  validateSafeHttpUrlWithDns,
} from "../server-security";
import type { RagEndpointConfig } from "../types";

export interface LlmTextRequest {
  endpoint: RagEndpointConfig;
  systemPrompt: string;
  userPrompt: string;
  airGapped: boolean;
  expectJson?: boolean;
  maxOutputTokens?: number;
  timeoutMs?: number;
  imageDataUrl?: string;
}

export interface LlmTextResponse {
  text: string;
  providerLabel: string;
  latencyMs: number;
}

const SAFE_GEMINI_MODEL_RE = /^gemini-[a-z0-9][a-z0-9._-]{0,63}$/i;

/** Validates client-supplied Gemini model IDs to prevent path injection or arbitrary model abuse. */
export function sanitizeGeminiModelId(
  rawModel: string | undefined,
  fallback: string
): string {
  const trimmed = (rawModel ?? "").trim();
  if (trimmed && SAFE_GEMINI_MODEL_RE.test(trimmed) && !trimmed.includes("..")) {
    return trimmed;
  }
  return fallback;
}

/**
 * Normalizes an OpenAI-compatible base URL into its /chat/completions endpoint
 * while enforcing DNS-aware SSRF validation and air-gapped policy.
 */
async function resolveChatCompletionsUrl(
  baseUrl: string,
  airGapped: boolean
): Promise<{ url?: string; isLocal: boolean; error?: string }> {
  const check = await validateSafeHttpUrlWithDns(baseUrl, {
    allowPrivateHosts: true,
    skipDnsInOffline: airGapped,
  });
  if (!check.valid || !check.normalized) {
    return { isLocal: false, error: check.error ?? "نشانی سرور مدل نامعتبر است." };
  }
  const isLocal = Boolean(check.isInternal);
  if (airGapped && !isLocal) {
    return {
      isLocal: false,
      error: "در حالت کاملاً آفلاین، فراخوانی مدل ابری خارجی مجاز نیست.",
    };
  }
  const clean = check.normalized.replace(/\/+$/, "");
  const url = clean.endsWith("/chat/completions")
    ? clean
    : `${clean}/chat/completions`;
  return { url, isLocal };
}

/** Creates a Gemini SDK client configured with required platform User-Agent header. */
export function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

function parseDataUrlImage(
  dataUrl: string
): { mimeType: string; base64Data: string } | null {
  const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
  if (!match) return null;
  return { mimeType: match[1], base64Data: match[2] };
}

/**
 * Calls either a user-configured OpenAI-compatible endpoint (Ollama, vLLM, LM Studio, remote API)
 * or the server-side Gemini 4 Hydrogen runtime. Never reads API keys from client requests and
 * only attaches server-held Bearer keys to loopback or server-allowlisted hosts.
 */
export async function callConfiguredLlm(
  req: LlmTextRequest
): Promise<LlmTextResponse | null> {
  if (!req.endpoint.enabled || req.endpoint.providerKind === "disabled") {
    return null;
  }

  const startedAt = Date.now();
  const timeoutMs = req.timeoutMs ?? 12_000;

  if (req.endpoint.providerKind === "openai_compatible") {
    const resolved = await resolveChatCompletionsUrl(
      req.endpoint.baseUrl,
      req.airGapped
    );
    if (!resolved.url) return null;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);

    try {
      const headers: Record<string, string> = {
        "Content-Type": "application/json",
      };
      const serverApiKey = process.env.OPENAI_COMPATIBLE_API_KEY?.trim();
      if (
        serverApiKey &&
        canAttachServerSecretForUrl(resolved.url, "ALLOWED_LLM_HOSTS")
      ) {
        headers.Authorization = `Bearer ${serverApiKey}`;
      }

      const userContent: unknown = req.imageDataUrl
        ? [
            { type: "text", text: req.userPrompt },
            { type: "image_url", image_url: { url: req.imageDataUrl } },
          ]
        : req.userPrompt;

      const body: Record<string, unknown> = {
        model: req.endpoint.modelId || "qwen3:8b",
        messages: [
          { role: "system", content: req.systemPrompt },
          { role: "user", content: userContent },
        ],
        max_tokens: req.maxOutputTokens ?? 1024,
      };
      if (req.expectJson) {
        body.response_format = { type: "json_object" };
      }

      const res = await fetch(resolved.url, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
        signal: controller.signal,
        redirect: "error",
      });
      if (!res.ok) return null;

      const payload = (await res.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = payload.choices?.[0]?.message?.content?.trim();
      if (!text) return null;

      return {
        text,
        providerLabel: `OpenAI-Compatible (${req.endpoint.modelId})`,
        latencyMs: Date.now() - startedAt,
      };
    } catch {
      return null;
    } finally {
      clearTimeout(timer);
    }
  }

  // Gemini server-side provider
  if (req.airGapped) return null;
  const ai = createGeminiClient();
  if (!ai) return null;

  const model = sanitizeGeminiModelId(req.endpoint.modelId, "gemini-4-hydrogen");
  let timer: ReturnType<typeof setTimeout> | undefined;
  try {
    const parts: Array<
      | { text: string }
      | { inlineData: { mimeType: string; data: string } }
    > = [{ text: req.userPrompt }];

    if (req.imageDataUrl) {
      const parsedImage = parseDataUrlImage(req.imageDataUrl);
      if (parsedImage) {
        parts.unshift({
          inlineData: {
            mimeType: parsedImage.mimeType,
            data: parsedImage.base64Data,
          },
        });
      }
    }

    const config: Record<string, unknown> = {
      systemInstruction: req.systemPrompt,
      // ThinkingLevel.LOW shares maxOutputTokens with output; keep safe floor so short JSON responses never truncate
      maxOutputTokens: Math.max(req.maxOutputTokens ?? 1024, 512),
      thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
    };
    if (req.expectJson) {
      config.responseMimeType = "application/json";
    }

    const response = await Promise.race([
      ai.models.generateContent({
        model,
        contents: [{ role: "user", parts }],
        config,
      }),
      new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new Error("timeout")), timeoutMs);
      }),
    ]);
    const text = response.text?.trim();
    if (!text) return null;

    return {
      text,
      providerLabel: `Gemini (${model})`,
      latencyMs: Date.now() - startedAt,
    };
  } catch {
    return null;
  } finally {
    if (timer) clearTimeout(timer);
  }
}

/** Extracts a JSON object safely even if an LLM wraps it in markdown fences. */
export function parseLooseJsonObject<T>(raw: string): T | null {
  const trimmed = raw.trim();
  const candidates = [trimmed];
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    candidates.unshift(fenced[1].trim());
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    candidates.push(trimmed.slice(firstBrace, lastBrace + 1));
  }

  for (const candidate of candidates) {
    try {
      const parsed = JSON.parse(candidate) as T;
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed;
      }
    } catch {
      // Try next candidate
    }
  }
  return null;
}

/**
 * Reconstructs clean Persian Markdown from a scanned or BiDi-corrupted page/image
 * using the configured Vision Parse LLM without inventing or rounding numbers.
 */
export async function parseDocumentWithVisionLlm(params: {
  rawBrokenText?: string;
  imageDataUrl?: string;
  documentTitle: string;
  endpoint: RagEndpointConfig;
  airGapped: boolean;
}): Promise<{ markdown: string; usedVlm: boolean; providerLabel?: string }> {
  const systemPrompt = [
    "شما یک مبدل دقیق اسناد فارسی (پزشکی، حقوقی، مالی و فنی) به Markdown ساختاریافته هستید.",
    "قوانین الزامی:",
    "1. ترتیب صحیح راست‌به‌چپ فارسی و عبارات انگلیسی/لاتین را کاملاً حفظ کنید.",
    "2. جداول (مثل نتایج آزمایشگاه یا جداول مالی) را به جدول استاندارد Markdown با ستون‌های دقیق تبدیل کنید.",
    "3. هیچ عدد، دوز دارو، واحد آزمایش، کد ماده قانونی یا نامی را تغییر ندهید، گرد نکنید و حذف نکنید.",
    "4. صرفاً متن بازسازی‌شده سند را به صورت Markdown برگردانید؛ توضیح اضافه ننویسید.",
  ].join("\n");

  const userPrompt = params.imageDataUrl
    ? `عنوان سند: ${params.documentTitle}\nمتن تصویر را با دقت کامل به Markdown فارسی ساختاریافته تبدیل کن.`
    : `عنوان سند: ${params.documentTitle}\nمتن زیر از لایه PDF معیوب (بهم‌ریختگی BiDi یا کاراکترهای نمایشی عربی) استخراج شده است. ساختار، ترتیب حروف و جداول آن را بدون تغییر اعداد و دوزها به Markdown سالم بازسازی کن:\n\n${params.rawBrokenText ?? ""}`;

  const result = await callConfiguredLlm({
    endpoint: params.endpoint,
    systemPrompt,
    userPrompt,
    airGapped: params.airGapped,
    imageDataUrl: params.imageDataUrl,
    maxOutputTokens: 2048,
    timeoutMs: 18_000,
  });

  if (result?.text) {
    return {
      markdown: result.text,
      usedVlm: true,
      providerLabel: result.providerLabel,
    };
  }
  return {
    markdown: params.rawBrokenText ?? "",
    usedVlm: false,
  };
}
