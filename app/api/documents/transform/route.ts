import { NextRequest, NextResponse } from "next/server";
import { createTransformedDocument } from "@/lib/research-engine";
import { API_LIMITS, sanitizeBoundedText } from "@/lib/security";
import { authorizeApiRequest } from "@/lib/server-security";
import type { SourceDocument, TransformOperation } from "@/lib/types";

const ALLOWED_OPERATIONS = new Set<TransformOperation>([
  "pdf-merge",
  "pdf-split",
  "pdf-watermark",
  "pdf-page-numbers",
  "office-to-pdf",
  "spreadsheet-analysis",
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
      operation?: unknown;
      customTitle?: unknown;
      documents?: unknown;
    };

    const operation = body.operation as TransformOperation;
    if (!ALLOWED_OPERATIONS.has(operation)) {
      return NextResponse.json(
        { error: "عملیات تبدیل انتخاب‌شده معتبر نیست." },
        { status: 400 }
      );
    }

    const customTitle = sanitizeBoundedText(body.customTitle, API_LIMITS.maxTitleLength);
    const rawDocs = Array.isArray(body.documents) ? body.documents : [];
    const docs: SourceDocument[] = rawDocs
      .slice(0, 10)
      .filter(
        (d): d is SourceDocument =>
          typeof d === "object" &&
          d !== null &&
          typeof (d as SourceDocument).id === "string" &&
          typeof (d as SourceDocument).title === "string"
      );

    if (docs.length === 0) {
      return NextResponse.json(
        { error: "دست‌کم یک سند برای اجرای تبدیل لازم است." },
        { status: 400 }
      );
    }

    const document = createTransformedDocument(operation, docs, customTitle || undefined);
    return NextResponse.json({ document });
  } catch {
    return NextResponse.json(
      { error: "خطا در اجرای عملیات تبدیل سند." },
      { status: 500 }
    );
  }
}
