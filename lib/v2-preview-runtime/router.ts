import { NextRequest, NextResponse } from "next/server";
import { handlePreviewAuthRoute } from "@/lib/v2-preview-runtime/auth";
import { handlePreviewWorkspacesAndDocsRoute } from "@/lib/v2-preview-runtime/workspaces-and-docs";
import { handlePreviewResearchAndStudioRoute } from "@/lib/v2-preview-runtime/research-and-studio";
import { handlePreviewSettingsAccessVaultRoute } from "@/lib/v2-preview-runtime/settings-access-vault";
import { handlePreviewDomainProfilesRoute } from "@/lib/v2-preview-runtime/domain-profiles";
import { handlePreviewRegisterRoute } from "@/lib/v2-preview-runtime/document-register";
import { handlePreviewFullReviewRoute } from "@/lib/v2-preview-runtime/full-review";

/**
 * Embedded V2 Preview Runtime dispatcher.
 * Active ONLY when `LENZ_BACKEND_URL` is unset (e.g. standalone preview sandbox),
 * honoring the exact same `/api/v2/*` JSON & SSE contract as the FastAPI V2 backend.
 */
export async function handlePreviewV2Request(
  request: NextRequest,
  subPath: string
): Promise<Response> {
  const method = request.method.toUpperCase();

  if ((subPath === "/health" || subPath === "/system/status") && method === "GET") {
    return NextResponse.json(
      {
        status: "preview",
        version: "2.4.0",
        appVersion: "۲.۴.۰",
        backendMode: "v2-embedded-preview",
        backendConnected: false,
        backendStatus: {
          postgresConnected: false,
          qdrantConnected: false,
          redisConnected: false,
          blobDriver: "preview-memory",
        },
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  }

  const handlers = [
    handlePreviewAuthRoute,
    handlePreviewDomainProfilesRoute,
    handlePreviewRegisterRoute,
    handlePreviewFullReviewRoute,
    handlePreviewWorkspacesAndDocsRoute,
    handlePreviewResearchAndStudioRoute,
    handlePreviewSettingsAccessVaultRoute,
  ];

  for (const handler of handlers) {
    const response = await handler(request, subPath);
    if (response !== null) {
      return response;
    }
  }

  return NextResponse.json(
    { detail: `مسیر ${method} /api/v2${subPath} یافت نشد.` },
    { status: 404, headers: { "Cache-Control": "no-store" } }
  );
}
