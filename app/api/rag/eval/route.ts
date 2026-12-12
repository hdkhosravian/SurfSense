import { NextRequest, NextResponse } from "next/server";
import { sanitizeRagConfig } from "@/lib/persian-rag/config-sanitizer";
import { runPersianEvalSuite } from "@/lib/persian-rag/persian-eval";
import { authorizeApiRequest } from "@/lib/server-security";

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

    const body = (await req.json().catch(() => ({}))) as EvalRequestBody;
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
