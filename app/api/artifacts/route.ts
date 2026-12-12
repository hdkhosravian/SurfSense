import { NextRequest, NextResponse } from "next/server";
import { synthesizeArtifactFromDocs } from "@/lib/research-engine";
import { API_LIMITS, sanitizeBoundedText } from "@/lib/security";
import { authorizeApiRequest } from "@/lib/server-security";
import type { ArtifactKind, SourceDocument } from "@/lib/types";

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

    const body = (await req.json()) as {
      kind?: unknown;
      title?: unknown;
      documents?: unknown;
    };

    const kind = body.kind as ArtifactKind;
    if (!ALLOWED_KINDS.has(kind)) {
      return NextResponse.json(
        { error: "قالب خروجی انتخاب‌شده معتبر نیست." },
        { status: 400 }
      );
    }

    const title = sanitizeBoundedText(body.title, API_LIMITS.maxTitleLength);
    const rawDocs = Array.isArray(body.documents) ? body.documents : [];
    const docs: SourceDocument[] = rawDocs
      .slice(0, API_LIMITS.maxDocumentsPerRequest)
      .filter(
        (d): d is SourceDocument =>
          typeof d === "object" &&
          d !== null &&
          typeof (d as SourceDocument).id === "string" &&
          typeof (d as SourceDocument).title === "string" &&
          Array.isArray((d as SourceDocument).chunks)
      );

    const artifact = synthesizeArtifactFromDocs(kind, title, docs);
    return NextResponse.json({ artifact });
  } catch {
    return NextResponse.json(
      { error: "خطا در تولید خروجی کارگاه." },
      { status: 500 }
    );
  }
}
