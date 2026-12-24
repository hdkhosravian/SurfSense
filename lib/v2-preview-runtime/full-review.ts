import { NextRequest, NextResponse } from "next/server";
import { requirePreviewUser } from "@/lib/v2-preview-runtime/auth";

/** The preview has no language model, so it can list no review and start none. */
export async function handlePreviewFullReviewRoute(request: NextRequest, subPath: string): Promise<Response | null> {
  if (!subPath.startsWith("/full-reviews")) return null;
  const auth = requirePreviewUser(request);
  if ("error" in auth) return auth.error;
  if (request.method.toUpperCase() === "GET" && subPath.startsWith("/full-reviews/workspaces/")) {
    return NextResponse.json({ reviews: [] });
  }
  return NextResponse.json({ detail: "بررسی کامل به مدل زبانی نیاز دارد و در پیش‌نمایش اجرا نمی‌شود." }, { status: 409 });
}
