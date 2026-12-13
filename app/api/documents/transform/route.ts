import { NextRequest, NextResponse } from "next/server";
import { sanitizeSourceDocuments } from "@/lib/persian-rag/config-sanitizer";
import { createTransformedDocument } from "@/lib/research-engine";
import { API_LIMITS, sanitizeBoundedText } from "@/lib/security";
import {
  authorizeApiRequest,
  checkApiRateLimit,
  readBoundedJson,
} from "@/lib/server-security";
import type { TransformOperation } from "@/lib/types";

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

    const rate = checkApiRateLimit(req, {
      bucket: "documents-transform",
      limit: 30,
      windowMs: 60_000,
      callerUid: authCheck.caller?.uid,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های تبدیل سند بیش از حد مجاز است." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec ?? 30) } }
      );
    }

    const parsedBody = await readBoundedJson<{
      operation?: unknown;
      customTitle?: unknown;
      documents?: unknown;
    }>(req, 6 * 1024 * 1024);
    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status }
      );
    }
    const body = parsedBody.data;

    const operation = body.operation as TransformOperation;
    if (!ALLOWED_OPERATIONS.has(operation)) {
      return NextResponse.json(
        { error: "عملیات تبدیل انتخاب‌شده معتبر نیست." },
        { status: 400 }
      );
    }

    const customTitle = sanitizeBoundedText(
      body.customTitle,
      API_LIMITS.maxTitleLength
    );
    const docs = sanitizeSourceDocuments(body.documents).slice(0, 10);

    if (docs.length === 0) {
      return NextResponse.json(
        { error: "دست‌کم یک سند برای اجرای تبدیل لازم است." },
        { status: 400 }
      );
    }

    const document = createTransformedDocument(
      operation,
      docs,
      customTitle || undefined
    );
    return NextResponse.json({ document });
  } catch {
    return NextResponse.json(
      { error: "خطا در اجرای عملیات تبدیل سند." },
      { status: 500 }
    );
  }
}
