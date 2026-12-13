import { NextRequest, NextResponse } from "next/server";
import { checkApiRateLimit } from "@/lib/server-security";

export async function GET(req: NextRequest) {
  const rate = checkApiRateLimit(req, {
    bucket: "system-status",
    limit: 60,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "تعداد درخواست‌های بررسی وضعیت بیش از حد مجاز است." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSec ?? 30) } }
    );
  }

  const remoteGeminiConfigured = Boolean(process.env.GEMINI_API_KEY?.trim());
  return NextResponse.json({
    appVersion: "۲.۵.۰",
    latestVersion: "۲.۵.۰",
    upToDate: true,
    remoteGeminiConfigured,
    endpoints: [
      "/api/research",
      "/api/rag/embed-probe",
      "/api/rag/ingest",
      "/api/rag/eval",
      "/api/artifacts",
      "/api/documents/transform",
      "/api/documents/web-import",
      "/api/jobs/questionnaire",
      "/api/connections/test",
      "/api/system/status",
    ],
  });
}
