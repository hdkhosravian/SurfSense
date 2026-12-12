import { NextRequest, NextResponse } from "next/server";
import { runSecurityQuestionnaire } from "@/lib/research-engine";
import { API_LIMITS } from "@/lib/security";
import { authorizeApiRequest } from "@/lib/server-security";
import type { QuestionnaireRow, SourceDocument } from "@/lib/types";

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
      rows?: unknown;
      documents?: unknown;
    };

    const rawRows = Array.isArray(body.rows) ? body.rows : [];
    const rawDocs = Array.isArray(body.documents) ? body.documents : [];

    const rows: QuestionnaireRow[] = rawRows
      .slice(0, API_LIMITS.maxQuestionnaireRows)
      .filter(
        (r): r is QuestionnaireRow =>
          typeof r === "object" &&
          r !== null &&
          typeof (r as QuestionnaireRow).id === "string" &&
          typeof (r as QuestionnaireRow).question === "string"
      );

    const docs: SourceDocument[] = rawDocs
      .slice(0, API_LIMITS.maxDocumentsPerRequest)
      .filter(
        (d): d is SourceDocument =>
          typeof d === "object" &&
          d !== null &&
          typeof (d as SourceDocument).id === "string" &&
          Array.isArray((d as SourceDocument).chunks)
      );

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
