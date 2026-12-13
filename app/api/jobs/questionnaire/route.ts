import { NextRequest, NextResponse } from "next/server";
import { sanitizeSourceDocuments } from "@/lib/persian-rag/config-sanitizer";
import { runSecurityQuestionnaire } from "@/lib/research-engine";
import { API_LIMITS, sanitizeBoundedText } from "@/lib/security";
import {
  authorizeApiRequest,
  checkApiRateLimit,
  readBoundedJson,
} from "@/lib/server-security";
import type { QuestionnaireAnswerValue, QuestionnaireRow } from "@/lib/types";

const ALLOWED_ANSWERS: readonly QuestionnaireAnswerValue[] = [
  "بله",
  "خیر",
  "نامربوط",
  "نیاز به بررسی",
];

function sanitizeAnswerValue(raw: unknown): QuestionnaireAnswerValue {
  return typeof raw === "string" &&
    (ALLOWED_ANSWERS as readonly string[]).includes(raw)
    ? (raw as QuestionnaireAnswerValue)
    : "نیاز به بررسی";
}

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
      bucket: "jobs-questionnaire",
      limit: 25,
      windowMs: 60_000,
      callerUid: authCheck.caller?.uid,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های پرسش‌نامه امنیتی بیش از حد مجاز است." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec ?? 30) } }
      );
    }

    const parsedBody = await readBoundedJson<{
      rows?: unknown;
      documents?: unknown;
    }>(req, 6 * 1024 * 1024);
    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status }
      );
    }
    const body = parsedBody.data;

    const rawRows = Array.isArray(body.rows) ? body.rows : [];
    const rows: QuestionnaireRow[] = rawRows
      .slice(0, API_LIMITS.maxQuestionnaireRows)
      .filter(
        (r): r is QuestionnaireRow =>
          typeof r === "object" &&
          r !== null &&
          typeof (r as QuestionnaireRow).id === "string" &&
          typeof (r as QuestionnaireRow).question === "string"
      )
      .map((r, idx) => ({
        id: sanitizeBoundedText(r.id, 128) || `q-${idx + 1}`,
        rowNumber:
          typeof r.rowNumber === "number" && Number.isFinite(r.rowNumber)
            ? Math.max(1, Math.floor(r.rowNumber))
            : idx + 1,
        category: sanitizeBoundedText(r.category, 120),
        question: sanitizeBoundedText(r.question, 600),
        answer: sanitizeAnswerValue(r.answer),
        detail: sanitizeBoundedText(r.detail, 1200),
        sourceTitle: sanitizeBoundedText(r.sourceTitle, API_LIMITS.maxTitleLength),
        quote: sanitizeBoundedText(r.quote, 1200),
        confidence:
          r.confidence === "بالا" ||
          r.confidence === "متوسط" ||
          r.confidence === "نیاز به بازبینی"
            ? r.confidence
            : "متوسط",
        confirmed: Boolean(r.confirmed),
        needsReview: Boolean(r.needsReview),
      }));

    const docs = sanitizeSourceDocuments(body.documents);

    if (rows.length === 0) {
      return NextResponse.json(
        { error: "ردیفی در پرسش‌نامه برای پردازش ارسال نشده است." },
        { status: 400 }
      );
    }

    const updatedRows = runSecurityQuestionnaire(rows, docs);
    return NextResponse.json({ rows: updatedRows });
  } catch {
    return NextResponse.json(
      { error: "خطا در استخراج پاسخ‌های پرسش‌نامه امنیتی." },
      { status: 500 }
    );
  }
}
