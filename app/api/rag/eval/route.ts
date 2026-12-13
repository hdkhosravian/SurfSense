import { NextRequest, NextResponse } from "next/server";
import { sanitizeRagConfig } from "@/lib/persian-rag/config-sanitizer";
import { runPersianEvalSuite } from "@/lib/persian-rag/persian-eval";
import {
  authorizeApiRequest,
  checkApiRateLimit,
  readBoundedJson,
} from "@/lib/server-security";

interface EvalRequestBody {
  ragConfig?: unknown;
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
      bucket: "rag-eval",
      limit: 10,
      windowMs: 60_000,
      callerUid: authCheck.caller?.uid,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد اجرای بنچمارک ارزیابی بیش از حد مجاز است." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec ?? 30) } }
      );
    }

    const parsedBody = await readBoundedJson<EvalRequestBody>(req, 64 * 1024);
    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status }
      );
    }
    const body = parsedBody.data;
    const airGapped = body.airGapped !== false;
    const config = sanitizeRagConfig(body.ragConfig);

    const report = await runPersianEvalSuite(config, airGapped);
    return NextResponse.json({ report });
  } catch {
    return NextResponse.json(
      { error: "خطا در اجرای بنچمارک ارزیابی بازیابی فارسی." },
      { status: 500 }
    );
  }
}
