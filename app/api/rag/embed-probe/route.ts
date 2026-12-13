import { NextRequest, NextResponse } from "next/server";
import { probeEmbeddingEndpoint } from "@/lib/persian-rag/embedder";
import { API_LIMITS, sanitizeBoundedText } from "@/lib/security";
import {
  authorizeApiRequest,
  checkApiRateLimit,
  readBoundedJson,
} from "@/lib/server-security";
import type { EmbeddingRunnerKind } from "@/lib/types";

interface EmbedProbeBody {
  runnerKind?: unknown;
  baseUrl?: unknown;
  modelId?: unknown;
  dimensions?: unknown;
  sendDimensionsParam?: unknown;
  queryPrefix?: unknown;
  documentPrefix?: unknown;
  airGapped?: unknown;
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
      bucket: "rag-embed-probe",
      limit: 20,
      windowMs: 60_000,
      callerUid: authCheck.caller?.uid,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های کالیبراسیون امبدینگ بیش از حد مجاز است." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec ?? 30) } }
      );
    }

    const parsedBody = await readBoundedJson<EmbedProbeBody>(req, 32 * 1024);
    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status }
      );
    }
    const body = parsedBody.data;
    const runnerKind: EmbeddingRunnerKind =
      body.runnerKind === "openai_compatible" ||
      body.runnerKind === "gemini" ||
      body.runnerKind === "local_lexical_fallback"
        ? body.runnerKind
        : "openai_compatible";

    const baseUrl = sanitizeBoundedText(body.baseUrl, API_LIMITS.maxUrlLength);
    const modelId = sanitizeBoundedText(body.modelId, 160);
    const rawDims = Number(body.dimensions);
    const dimensions =
      Number.isInteger(rawDims) && rawDims >= 32 && rawDims <= 8192
        ? rawDims
        : 1024;
    const sendDimensionsParam = body.sendDimensionsParam !== false;
    const queryPrefix = sanitizeBoundedText(body.queryPrefix, 240);
    const documentPrefix = sanitizeBoundedText(body.documentPrefix, 240);
    const airGapped = body.airGapped !== false;

    if (runnerKind === "openai_compatible" && !baseUrl) {
      return NextResponse.json(
        { error: "نشانی Base URL درگاه امبدینگ نمی‌تواند خالی باشد." },
        { status: 400 }
      );
    }

    if (!modelId && runnerKind !== "local_lexical_fallback") {
      return NextResponse.json(
        { error: "شناسه مدل امبدینگ (Model ID) الزامی است." },
        { status: 400 }
      );
    }

    const result = await probeEmbeddingEndpoint(
      {
        runnerKind,
        baseUrl,
        modelId,
        dimensions,
        sendDimensionsParam,
        queryPrefix,
        documentPrefix,
      },
      airGapped
    );

    return NextResponse.json(result, { status: result.ok ? 200 : 422 });
  } catch {
    return NextResponse.json(
      { error: "خطا در اجرای تست و کالیبراسیون درگاه امبدینگ." },
      { status: 500 }
    );
  }
}
