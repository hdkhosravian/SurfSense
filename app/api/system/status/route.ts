import { NextResponse } from "next/server";

export async function GET() {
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
