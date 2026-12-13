import { NextRequest, NextResponse } from "next/server";
import { sanitizeSourceDocuments } from "@/lib/persian-rag/config-sanitizer";
import { synthesizeArtifactFromDocs } from "@/lib/research-engine";
import { API_LIMITS, sanitizeBoundedText } from "@/lib/security";
import {
  authorizeApiRequest,
  checkApiRateLimit,
  readBoundedJson,
} from "@/lib/server-security";
import type { ArtifactKind } from "@/lib/types";

const ALLOWED_KINDS = new Set<ArtifactKind>([
  "mindmap",
  "flashcards",
  "quiz",
  "podcast",
  "slides",
  "summary",
  "webpage",
  "infographic",
  "document",
]);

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
      bucket: "artifacts",
      limit: 30,
      windowMs: 60_000,
      callerUid: authCheck.caller?.uid,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های تولید خروجی بیش از حد مجاز است." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec ?? 30) } }
      );
    }

    const parsedBody = await readBoundedJson<{
      kind?: unknown;
      title?: unknown;
      documents?: unknown;
    }>(req, 6 * 1024 * 1024);
    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status }
      );
    }
    const body = parsedBody.data;

    const kind = body.kind as ArtifactKind;
    if (!ALLOWED_KINDS.has(kind)) {
      return NextResponse.json(
        { error: "قالب خروجی انتخاب‌شده معتبر نیست." },
        { status: 400 }
      );
    }

    const title = sanitizeBoundedText(body.title, API_LIMITS.maxTitleLength);
    const docs = sanitizeSourceDocuments(body.documents);

    const artifact = synthesizeArtifactFromDocs(kind, title, docs);
    return NextResponse.json({ artifact });
  } catch {
    return NextResponse.json(
      { error: "خطا در تولید خروجی کارگاه." },
      { status: 500 }
    );
  }
}
