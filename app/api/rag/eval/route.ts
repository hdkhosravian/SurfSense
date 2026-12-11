import { NextRequest, NextResponse } from "next/server";
import { sanitizeRagConfig } from "@/lib/persian-rag/config-sanitizer";
import { runPersianEvalSuite } from "@/lib/persian-rag/persian-eval";

interface EvalRequestBody {
  ragConfig?: unknown;
  airGapped?: unknown;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => ({}))) as EvalRequestBody;
    const airGapped = Boolean(body.airGapped);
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
