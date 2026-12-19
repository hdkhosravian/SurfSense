import { NextRequest, NextResponse } from "next/server";
import {
  isBackendProxyEnabled,
  proxyRequestToBackend,
  sanitizeProxyPathSegments,
} from "@/lib/backend-proxy";
import { handlePreviewV2Request } from "@/lib/v2-preview-runtime/router";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function handleV2Gateway(
  request: NextRequest,
  context: { params: Promise<{ path: string[] }> }
): Promise<Response> {
  const { path } = await context.params;
  const safeSubPath = sanitizeProxyPathSegments(path || []);
  if (!safeSubPath) {
    return NextResponse.json(
      { detail: "Invalid backend path segment." },
      { status: 400, headers: { "Cache-Control": "no-store" } }
    );
  }

  if (isBackendProxyEnabled()) {
    return proxyRequestToBackend(request, `/api/v2${safeSubPath}`);
  }

  return handlePreviewV2Request(request, safeSubPath);
}

export const GET = handleV2Gateway;
export const POST = handleV2Gateway;
export const PUT = handleV2Gateway;
export const PATCH = handleV2Gateway;
export const DELETE = handleV2Gateway;
