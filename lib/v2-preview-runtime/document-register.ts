import { NextRequest, NextResponse } from "next/server";
import { requirePreviewUser } from "@/lib/v2-preview-runtime/auth";
import { findOpenDocument } from "@/lib/v2-preview-runtime/workspaces-and-docs";
import type { DocumentRegister } from "@/lib/types";

// The preview reads no tables, so a register starts empty and lives until the process ends.
const registers = new Map<string, DocumentRegister>();

function registerOf(documentId: string): DocumentRegister {
  return (
    registers.get(documentId) ?? {
      documentId,
      company: "",
      basis: "",
      audited: null,
      issuedOn: null,
      periodStart: null,
      periodEnd: null,
      yearEndMonth: 12,
      evidence: {},
      setByPerson: [],
      unreadCount: 0,
      unreadCells: [],
      kind: "",
      number: "",
      parties: [],
      signedOn: null,
      startsOn: null,
      endsOn: null,
      amount: null,
      currency: "",
      refusedFields: [],
    }
  );
}

export async function handlePreviewRegisterRoute(request: NextRequest, subPath: string): Promise<Response | null> {
  if (!subPath.startsWith("/register/")) return null;
  const method = request.method.toUpperCase();
  const auth = requirePreviewUser(request);
  if ("error" in auth) return auth.error;
  if (subPath === "/register/concepts" && method === "GET") {
    return NextResponse.json({ concepts: [], aliases: [] });
  }
  if (subPath === "/register/missing") return NextResponse.json({ count: 0, queued: 0 });
  if (subPath.startsWith("/register/links")) {
    return NextResponse.json({ detail: "پیوند سندها در پیش‌نمایش ثبت نمی‌شود." }, { status: 409 });
  }
  const match = subPath.match(/^\/register\/documents\/([^/]+)$/);
  if (!match || (method !== "GET" && method !== "PATCH")) return null;
  const documentId = decodeURIComponent(match[1]);
  if (!findOpenDocument(auth.user, documentId, { write: method === "PATCH" })) {
    return NextResponse.json({ detail: "سند پیدا نشد." }, { status: 404 });
  }
  let register = registerOf(documentId);
  if (method === "PATCH") {
    const body = (await request.json().catch(() => ({}))) as Partial<DocumentRegister>;
    const setByPerson = [...new Set([...register.setByPerson, ...Object.keys(body)])].sort();
    register = { ...register, ...body, documentId, setByPerson };
    registers.set(documentId, register);
    return NextResponse.json({ register, changedFacts: 0 });
  }
  // The preview proposes no links, because it reads no documents.
  return NextResponse.json({ register, links: [] });
}
