import { NextRequest, NextResponse } from "next/server";
import { requirePreviewUser } from "@/lib/v2-preview-runtime/auth";
import {
  getPreviewState,
  persistPreviewState,
  randomId,
  seedNewUserData,
} from "@/lib/v2-preview-runtime/store";
import {
  compilePreviewWorkspaceGate,
  isPreviewDocumentAccessible,
  resolvePreviewResearchCorpus,
  type PreviewWorkspaceGate,
} from "@/lib/v2-preview-runtime/access-gate";
import { retrievePassages } from "@/lib/research-engine";
import { resolvePreviewWorkspaceContext } from "@/lib/v2-preview-runtime/domain-profiles";
import { resolveStagePrompt } from "@/lib/domain-profiles/prompt-resolver";
import type {
  ArtifactKind,
  DomainProfileConfig,
  QualityReport,
  QuestionnaireRow,
  RedlineClause,
  ResearchMessage,
  ResearchThread,
  SourceDocument,
  StudioArtifact,
} from "@/lib/types";

function getWorkspaceGateForUser(
  workspaceId: string,
  userId: string,
  userEmail: string
): PreviewWorkspaceGate | null {
  const state = getPreviewState();
  const ws = state.workspaces[workspaceId];
  if (!ws) return null;
  return compilePreviewWorkspaceGate({
    workspace: ws,
    userId,
    userEmail,
    grants: Object.values(state.grants),
  });
}

function collectWorkspaceDocs(
  userId: string,
  userEmail: string,
  workspaceId: string,
  includeGlobal: boolean,
  mentionedDocIds: string[] = [],
  mentionedFolderIds: string[] = []
): SourceDocument[] {
  const state = getPreviewState();
  const ws = state.workspaces[workspaceId];
  if (!ws) return [];
  const gate = compilePreviewWorkspaceGate({
    workspace: ws,
    userId,
    userEmail,
    grants: Object.values(state.grants),
  });
  if (!gate) return [];
  // Strictly isolate Global Library to the calling user (never expose workspace owner's private library).
  const callerLib = state.globalLibraries[userId] || null;
  return resolvePreviewResearchCorpus({
    workspace: ws,
    globalLibrary: callerLib,
    gate,
    includeGlobal,
    mentionedDocIds,
    mentionedFolderIds,
  });
}

function normalizeDigitsAscii(text: string): string {
  return text
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[٬,]/g, "")
    .replace(/٫/g, ".");
}

function extractAuditableNumbers(text: string): string[] {
  const withoutCitations = text.replace(/\[[۰-۹0-9]+\]/g, " ");
  const ascii = normalizeDigitsAscii(withoutCitations);
  const matches = ascii.match(/\b\d+(?:\.\d+)?\b/g) || [];
  return matches.filter((num) => {
    const val = Number(num);
    if (!Number.isFinite(val)) return false;
    // Ignore tiny ordinal numbers (1..10) and standard Jalali/Gregorian years unless significant.
    if (val >= 0 && val <= 10 && !num.includes(".")) return false;
    return true;
  });
}

export function auditNumericGroundingPreview(
  answerText: string,
  citations: Array<{ excerpt: string }>
) {
  const sourceNumbers = new Set<string>();
  for (const hit of citations) {
    for (const num of extractAuditableNumbers(hit.excerpt)) {
      sourceNumbers.add(num);
    }
  }
  const answerNumbers = Array.from(new Set(extractAuditableNumbers(answerText)));
  const ungroundedIssues: Array<{ numberText: string; contextSnippet: string; reason: string }> = [];
  let groundedCount = 0;

  for (const num of answerNumbers) {
    if (sourceNumbers.has(num)) {
      groundedCount += 1;
    } else {
      ungroundedIssues.push({
        numberText: num,
        contextSnippet: `عدد ${num} در متن پاسخ`,
        reason: "این عدد در متن استنادهای بازیابی‌شده مشاهده نشد.",
      });
    }
  }

  return {
    passed: ungroundedIssues.length === 0,
    totalNumbersChecked: answerNumbers.length,
    groundedCount,
    ungroundedIssues,
  };
}

function buildGroundedAnswer(
  query: string,
  docs: SourceDocument[],
  options?: {
    history?: Array<{ role?: string; content?: string }>;
    profile?: DomainProfileConfig;
    promptSource?: string;
  }
) {
  const profile = options?.profile;
  const history = Array.isArray(options?.history) ? options!.history : [];
  let effectiveQuery = query;
  if (query.length < 36 && history.length > 0) {
    const lastUserTurn = [...history].reverse().find((h) => h.role === "user" && h.content);
    if (lastUserTurn?.content) {
      effectiveQuery = `${query} ${lastUserTurn.content.slice(0, 140)}`;
    }
  }

  const citations = retrievePassages(effectiveQuery, docs, 6);
  const hasHits = citations.length > 0;
  const lines: string[] = [];
  const domainLabel = profile ? profile.name : "پژوهش مستند";

  if (!hasHits) {
    lines.push(
      `در اسناد فعال فضای کاری «${domainLabel}»، شواهد مستقیم و کافی برای پاسخ قطعی به این پرسش یافت نشد (دروازه مستندسازی فعال است).`
    );
    lines.push("پیشنهاد: دامنه اسناد یا کتابخانه سراسری را بررسی کرده یا سند مرتبط را بارگذاری کنید.");
  } else {
    lines.push(
      `بر اساس تحلیل مستند در دامنه «${domainLabel}» (${citations.length} بخش مرتبط از اسناد منتخب):`
    );
    lines.push("");
    citations.slice(0, 4).forEach((hit, idx) => {
      lines.push(
        `- **یافته ${idx + 1}** [${idx + 1}] (از «${hit.documentTitle}» — ${hit.section}): ${hit.excerpt.slice(0, 260)}`
      );
    });
    lines.push("");
    lines.push(
      "این حالت پیش‌نمایش است و مدلی صدا نمی‌زند؛ موارد بالا عین متن سندها است."
    );
  }

  if (profile?.safetyNotice) {
    lines.push("");
    lines.push(`> ${profile.safetyNotice}`);
  }

  const content = lines.join("\n");
  const numericAudit = auditNumericGroundingPreview(content, citations);
  return {
    content,
    citations,
    abstained: !hasHits,
    abstentionReason: hasHits ? undefined : "شواهد مستقیم کافی در اسناد منتخب یافت نشد.",
    engineLabel: `دستیار پژوهش لنز · ${profile?.uiLabels.workspaceBadge || "عمومی"} · پیش‌نمایش بدون مدل`,
    domainKey: profile?.domainKey || "general",
    domainName: domainLabel,
    promptSource: options?.promptSource || "domain_preset",
    numericAudit,
  };
}

const ARTIFACT_LABELS: Record<ArtifactKind, string> = {
  mindmap: "نقشه ذهنی",
  podcast: "پادکست صوتی دو نفره",
  summary: "خلاصه مدیریتی",
  quiz: "آزمون ارزیابی",
  slides: "اسلایدهای ارائه",
  flashcards: "فلش‌کارت مرور",
  webpage: "گزارش تعاملی وب",
  infographic: "اینفوگرافیک و ماتریس داده",
  document: "سند تحلیلی جامع",
};

function buildStudioArtifact(
  kind: ArtifactKind,
  title: string,
  docs: SourceDocument[]
): StudioArtifact {
  const id = randomId("art");
  const createdAt = new Date().toISOString();
  const topDocs = docs.slice(0, 5);
  const firstSnippet = topDocs[0]?.chunks[0]?.text?.slice(0, 180) || "محتوای مستند از فضای کاری";
  const base: StudioArtifact = {
    id,
    kind,
    title,
    createdAt,
    sourceCount: docs.length,
    summary: `تولیدشده از ${docs.length} سند فعال فضای کاری.`,
  };

  if (kind === "mindmap") {
    base.mindmap = {
      root: base.title,
      branches: (topDocs.length > 0 ? topDocs : [{ id: "d1", title: "محور اصلی", summary: firstSnippet } as SourceDocument]).map(
        (d, i) => ({
          id: `b_${i + 1}`,
          label: d.title,
          detail: d.summary || firstSnippet,
          children: [d.chunks?.[0]?.section || "نکته کلیدی ۱", d.chunks?.[1]?.section || "نتیجه‌گیری اجرایی"],
        })
      ),
    };
  } else if (kind === "flashcards") {
    base.flashcards = (topDocs.length > 0 ? topDocs : [{ title: "سند پایه", summary: firstSnippet } as SourceDocument]).map(
      (d, i) => ({
        id: `fc_${i + 1}`,
        front: `مهم‌ترین محور مطرح‌شده در «${d.title}» چیست؟`,
        back: d.summary || d.chunks?.[0]?.text?.slice(0, 180) || firstSnippet,
        sourceTitle: d.title,
      })
    );
  } else if (kind === "quiz") {
    base.quiz = (topDocs.length > 0 ? topDocs : [{ title: "سند پایه", summary: firstSnippet } as SourceDocument]).map(
      (d, i) => ({
        id: `qz_${i + 1}`,
        question: `کدام گزاره با محتوای سند «${d.title}» هم‌راستاست؟`,
        options: [
          d.summary?.slice(0, 90) || "مستندسازی کامل بندهای اصلی در فایل منبع",
          "هیچ داده‌ای در این سند ثبت نشده است",
          "سند صرفاً مربوط به خارج از دامنه پروژه است",
          "تغییر خودکار بدون بازبینی کاربر مجاز است",
        ],
        correctIndex: 0,
        explanation: `برگرفته مستقیم از سند «${d.title}».`,
        sourceTitle: d.title,
      })
    );
  } else if (kind === "podcast") {
    base.podcast = {
      duration: "۰۳:۴۰",
      lines: [
        {
          id: "p1",
          speaker: "سارا (میزبان)",
          timestamp: "00:00",
          text: `خوش آمدید! امروز یافته‌های کلیدی ${docs.length} سند موجود در «${base.title}» را مرور می‌کنیم.`,
        },
        {
          id: "p2",
          speaker: "آرش (تحلیل‌گر)",
          timestamp: "00:35",
          text: `نکته برجسته در سند «${topDocs[0]?.title || "اصلی"}» این است که: ${firstSnippet}`,
        },
        {
          id: "p3",
          speaker: "سارا (میزبان)",
          timestamp: "01:45",
          text: "بسیار دقیق بود؛ پیشنهاد اجرایی نهایی برای تیم تصمیم‌گیرنده چیست؟",
        },
        {
          id: "p4",
          speaker: "آرش (تحلیل‌گر)",
          timestamp: "02:30",
          text: "تطبیق کامل تصمیم‌ها با شواهد مستند و ثبت بازبینی نهایی در فضای کاری لنز.",
        },
      ],
    };
  } else if (kind === "slides") {
    base.slides = [
      {
        id: "sl_1",
        title: base.title,
        subtitle: `مرور اجرایی بر پایه ${docs.length} سند مستند`,
        bullets: topDocs.slice(0, 3).map((d) => d.title),
        takeaway: "تمام نکات ارائه دارای ارجاع دقیق به اسناد منبع هستند.",
      },
      {
        id: "sl_2",
        title: "یافته‌ها و اقدامات پیشنهادی",
        subtitle: "اولویت‌های کلیدی استخراج‌شده",
        bullets: [
          firstSnippet.slice(0, 110),
          "بازبینی بندهای حساس و تطبیق با خط‌مشی داخلی",
          "ثبت مصوبات نهایی و پیگیری در چرخه بعدی",
        ],
        takeaway: "تصمیم‌گیری سریع و قابل ممیزی بر مبنای شواهد.",
      },
    ];
  } else if (kind === "webpage") {
    base.webpage = {
      htmlTitle: base.title,
      tagline: `گزارش تعاملی مستند از ${docs.length} سند فضای کاری`,
      kpis: [
        { label: "اسناد تحلیل‌شده", value: String(docs.length) },
        { label: "بخش‌های مستند", value: String(docs.reduce((s, d) => s + d.chunks.length, 0)) },
      ],
      sections: topDocs.slice(0, 3).map((d) => ({
        heading: d.title,
        body: d.summary || d.chunks?.[0]?.text?.slice(0, 260) || firstSnippet,
      })),
    };
  } else if (kind === "infographic") {
    base.infographic = {
      headline: base.title,
      subtitle: "نمای داده‌محور از اسناد فعال",
      points: topDocs.slice(0, 4).map((d, idx) => ({
        metric: `${idx + 1} / ${Math.max(1, topDocs.length)}`,
        title: d.title,
        detail: d.summary?.slice(0, 140) || firstSnippet.slice(0, 140),
      })),
    };
  } else if (kind === "document") {
    base.documentOutput = {
      fileFormat: "docx",
      fileName: `${base.title.replace(/\s+/g, "_")}.docx`,
      version: "1.0",
      outline: ["۱. چکیده مدیریتی", "۲. تحلیل شواهد اسناد", "۳. جمع‌بندی و اقدامات بعدی"],
      previewText: topDocs.map((d) => `### ${d.title}\n${d.summary}`).join("\n\n") || firstSnippet,
    };
  } else {
    base.brief = {
      sections: (topDocs.length > 0 ? topDocs : [{ title: "چکیده اجرایی", summary: firstSnippet } as SourceDocument]).map(
        (d) => ({
          heading: d.title,
          body: d.summary || d.chunks?.[0]?.text?.slice(0, 300) || firstSnippet,
        })
      ),
    };
  }

  return base;
}

export async function handlePreviewResearchAndStudioRoute(
  request: NextRequest,
  subPath: string
): Promise<Response | null> {
  const method = request.method.toUpperCase();
  const state = getPreviewState();

  // --- RESEARCH QUERY & LIVE SSE STREAM ---
  if ((subPath === "/research/query" || subPath === "/research/stream") && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const workspaceId = String(body.workspaceId || body.workspace_id || "");
    const threadId = typeof (body.threadId || body.thread_id) === "string" ? String(body.threadId || body.thread_id) : null;
    const query = String(body.query || "").trim();
    if (!query) return NextResponse.json({ detail: "متن پرسش نمی‌تواند خالی باشد." }, { status: 400 });

    const ws = state.workspaces[workspaceId];
    const gate = getWorkspaceGateForUser(workspaceId, auth.user.uid, auth.user.email);
    if (!ws || !gate) {
      return NextResponse.json({ detail: "فضای کاری یافت نشد یا دسترسی به آن محدود است." }, { status: 404 });
    }
    const includeGlobal = body.includeGlobalLibrary !== false && body.include_global_library !== false;
    const mentionedDocIds = Array.isArray(body.mentionedDocIds || body.mentioned_doc_ids)
      ? ((body.mentionedDocIds || body.mentioned_doc_ids) as string[])
      : [];
    const mentionedFolderIds = Array.isArray(body.mentionedFolderIds || body.mentioned_folder_ids)
      ? ((body.mentionedFolderIds || body.mentioned_folder_ids) as string[])
      : [];
    const docs = collectWorkspaceDocs(
      auth.user.uid,
      auth.user.email,
      workspaceId,
      includeGlobal,
      mentionedDocIds,
      mentionedFolderIds
    );

    const history = Array.isArray(body.history)
      ? (body.history as Array<{ role?: string; content?: string }>)
      : [];
    const domainCtx = resolvePreviewWorkspaceContext(auth.user.uid, workspaceId);
    const resolvedPrompt = resolveStagePrompt("research_synthesis", domainCtx.promptInput, {
      question: query,
    });
    const result = buildGroundedAnswer(query, docs, {
      history,
      profile: domainCtx.profile,
      promptSource: resolvedPrompt.source,
    });

    // Like the server: a viewer gets the answer but cannot save it, and the first answer creates the conversation.
    const saveExchange = (): boolean => {
      if (!threadId || gate.role === "viewer") return false;
      const now = new Date().toISOString();
      let thread = ws.threads.find((t) => t.id === threadId);
      if (!thread) {
        thread = { id: threadId, title: query.slice(0, 48), updatedAt: now, messages: [] };
        ws.threads = [thread, ...ws.threads];
      }
      const names = (value: unknown) => (Array.isArray(value) ? value.map(String) : undefined);
      const userMsg: ResearchMessage = {
        id: randomId("msg"),
        role: "user",
        content: query,
        createdAt: now,
        mentionedDocIds,
        mentionedDocTitles: names(body.mentionedDocTitles),
        mentionedFolderIds,
        mentionedFolderPaths: names(body.mentionedFolderPaths),
      };
      const assistantMsg: ResearchMessage = {
        id: randomId("msg"),
        role: "assistant",
        content: result.content,
        createdAt: now,
        citations: result.citations,
        engineLabel: result.engineLabel,
        abstained: result.abstained,
        abstentionReason: result.abstentionReason,
        numericAudit: result.numericAudit,
      };
      const kept = body.replaceLast ? thread.messages.slice(0, -2) : thread.messages;
      thread.messages = [...kept, userMsg, assistantMsg];
      thread.updatedAt = now;
      ws.updatedAt = now;
      persistPreviewState();
      return true;
    };

    if (subPath === "/research/query") {
      return NextResponse.json({ ...result, saved: saveExchange() });
    }

    // Live SSE stream with stage events + token deltas + final result
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const stages = [
          { stage: "planned", label: "تحلیل پرسش و دامنه امنیتی" },
          { stage: "recalling", label: "جست‌وجو در قطعات، بخش‌ها و جدول‌ها" },
          { stage: "scoring", label: "امتیازدهی ترکیبی و دروازه مستندسازی" },
          { stage: "synthesizing", label: "تولید پاسخ مستند و ممیزی عددی" },
        ];
        for (const st of stages) {
          controller.enqueue(encoder.encode(`event: stage\ndata: ${JSON.stringify(st)}\n\n`));
          await new Promise((r) => setTimeout(r, 70));
        }
        const words = result.content.split(/(\s+)/);
        let acc = "";
        for (let i = 0; i < words.length; i += 6) {
          const delta = words.slice(i, i + 6).join("");
          acc += delta;
          controller.enqueue(encoder.encode(`event: token\ndata: ${JSON.stringify({ delta, text: acc })}\n\n`));
          await new Promise((r) => setTimeout(r, 25));
        }
        const answer = { ...result, saved: saveExchange() };
        controller.enqueue(encoder.encode(`event: result\ndata: ${JSON.stringify(answer)}\n\n`));
        controller.enqueue(encoder.encode(`event: done\ndata: {}\n\n`));
        controller.close();
      },
    });
    return new Response(stream, {
      headers: {
        "Content-Type": "text/event-stream; charset=utf-8",
        "Cache-Control": "no-cache, no-store",
        "X-Accel-Buffering": "no",
      },
    });
  }

  // Threads list, delete & upsert
  const threadsMatch = subPath.match(/^\/research\/threads\/([^/]+)$/);
  if (threadsMatch && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const wsId = decodeURIComponent(threadsMatch[1]);
    const ws = state.workspaces[wsId];
    const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
    if (!ws || !gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    return NextResponse.json({ threads: ws.threads });
  }

  if (threadsMatch && method === "DELETE") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const threadId = decodeURIComponent(threadsMatch[1]);
    for (const ws of Object.values(state.workspaces)) {
      const idx = ws.threads.findIndex((t) => t.id === threadId);
      if (idx === -1) continue;
      const gate = getWorkspaceGateForUser(ws.id, auth.user.uid, auth.user.email);
      if (!gate || gate.role === "viewer") {
        return NextResponse.json({ detail: "دسترسی حذف این گفت‌وگو را ندارید." }, { status: 403 });
      }
      ws.threads.splice(idx, 1);
      ws.updatedAt = new Date().toISOString();
      persistPreviewState();
      return NextResponse.json({ deleted: true, threadId });
    }
    return NextResponse.json({ detail: "گفت‌وگوی پژوهشی یافت نشد." }, { status: 404 });
  }

  if (subPath === "/research/threads" && method === "PUT") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const wsId = String(body.workspaceId || body.workspace_id || "");
    const ws = state.workspaces[wsId];
    const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
    if (!ws || !gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    if (gate.role === "viewer") {
      return NextResponse.json({ detail: "دسترسی ویرایش گفت‌وگوهای این فضای کاری را ندارید." }, { status: 403 });
    }
    const id = typeof body.id === "string" && body.id ? body.id : randomId("thr");
    const now = new Date().toISOString();
    const existing = ws.threads.find((t) => t.id === id);
    if (existing) {
      if (typeof body.title === "string") existing.title = body.title.slice(0, 240);
      if (body.includeGlobalLibrary !== undefined) {
        existing.includeGlobalLibrary = Boolean(body.includeGlobalLibrary);
      }
      existing.updatedAt = now;
    } else {
      const created: ResearchThread = {
        id,
        title: String(body.title || "پژوهش جدید").slice(0, 240),
        updatedAt: now,
        includeGlobalLibrary:
          body.includeGlobalLibrary !== undefined ? Boolean(body.includeGlobalLibrary) : undefined,
        messages: [],
      };
      ws.threads = [created, ...ws.threads];
    }
    ws.updatedAt = now;
    persistPreviewState();
    return NextResponse.json({ thread: ws.threads.find((t) => t.id === id) });
  }

  // --- STUDIO (ALL 9 KINDS) ---
  if (subPath === "/studio/generate" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const wsId = String(body.workspaceId || body.workspace_id || "");
    const ws = state.workspaces[wsId];
    const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
    if (!ws || !gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    if (gate.role === "viewer") {
      return NextResponse.json({ detail: "دسترسی تولید خروجی کارگاه در این فضای کاری را ندارید." }, { status: 403 });
    }
    const kind = (body.kind as ArtifactKind) || "summary";
    const title = String(body.title || "").trim() || `${ARTIFACT_LABELS[kind]} — ${ws.name}`;
    const readable = collectWorkspaceDocs(auth.user.uid, auth.user.email, wsId, true);
    const wanted = Array.isArray(body.sourceDocIds) ? new Set(body.sourceDocIds as string[]) : new Set<string>();
    const docs = wanted.size > 0 ? readable.filter((d) => wanted.has(d.id)) : readable;
    if (docs.length < wanted.size) {
      return NextResponse.json(
        { detail: "یکی از سندهای انتخاب‌شده در دسترس شما نیست. فهرست سندها را تازه کنید." },
        { status: 403 }
      );
    }
    if (docs.length === 0) {
      return NextResponse.json({ detail: "هیچ سند آماده‌ای برای تولید خروجی یافت نشد." }, { status: 400 });
    }
    const artifact = buildStudioArtifact(kind, title, docs);
    ws.artifacts = [artifact, ...ws.artifacts];
    ws.updatedAt = new Date().toISOString();
    persistPreviewState();
    return NextResponse.json({ artifact, omittedSources: 0 }, { status: 201 });
  }

  const studioWsMatch = subPath.match(/^\/studio\/workspaces\/([^/]+)$/);
  if (studioWsMatch && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const wsId = decodeURIComponent(studioWsMatch[1]);
    const ws = state.workspaces[wsId];
    const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
    if (!ws || !gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    return NextResponse.json({ artifacts: ws.artifacts });
  }

  const studioArtMatch = subPath.match(/^\/studio\/([^/]+)$/);
  if (studioArtMatch) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const artId = decodeURIComponent(studioArtMatch[1]);
    for (const ws of Object.values(state.workspaces)) {
      const idx = ws.artifacts.findIndex((a) => a.id === artId);
      if (idx === -1) continue;
      const gate = getWorkspaceGateForUser(ws.id, auth.user.uid, auth.user.email);
      if (!gate || gate.role === "viewer") {
        return NextResponse.json({ detail: "دسترسی تغییر این خروجی کارگاه را ندارید." }, { status: 403 });
      }
      if (method === "PATCH") {
        const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
        if (typeof body.title === "string" && body.title.trim()) {
          ws.artifacts[idx].title = body.title.trim().slice(0, 240);
        }
        persistPreviewState();
        return NextResponse.json({ artifact: ws.artifacts[idx] });
      }
      if (method === "DELETE") {
        ws.artifacts.splice(idx, 1);
        persistPreviewState();
        return NextResponse.json({ deleted: true, artifactId: artId });
      }
    }
    return NextResponse.json({ detail: "خروجی کارگاه یافت نشد." }, { status: 404 });
  }

  // --- REDLINE (WITH ACTIVE JOB PACK RULES & EXPORT) ---
  if (subPath === "/redline/analyze" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const wsId = String(body.workspaceId || body.workspace_id || "");
    const ws = state.workspaces[wsId];
    const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
    if (!ws || !gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    if (gate.role === "viewer") {
      return NextResponse.json({ detail: "دسترسی اجرای تحلیل قرارداد را ندارید." }, { status: 403 });
    }

    const accessibleDocs = ws.documents.filter((d) =>
      isPreviewDocumentAccessible(gate, d.id, d.folderId, ws.folders)
    );
    const contractDocId = String(body.contractDocId || body.contract_doc_id || "");
    const contractDoc = accessibleDocs.find((d) => d.id === contractDocId);
    if (!contractDoc) return NextResponse.json({ detail: "سند مورد نظر یافت نشد." }, { status: 404 });
    if (!contractDoc.chunks?.length) {
      return NextResponse.json({ detail: "متن این سند هنوز آماده نیست یا سند متنی ندارد." }, { status: 409 });
    }
    const guidance = typeof body.playbookGuidance === "string" ? body.playbookGuidance.trim() : "";
    const settings = state.settingsByUser[auth.user.uid];
    const domainCtx = resolvePreviewWorkspaceContext(auth.user.uid, wsId);
    const domainProfile = domainCtx.profile;
    const activePacks = (settings?.jobPacks || []).filter((jp) => {
      if (!jp.enabled || jp.scope === "questionnaire" || jp.scope === "research") return false;
      const domains = jp.domains || (jp.domainKey ? [jp.domainKey] : []);
      if (domains.length === 0) return true;
      return domains.includes(domainProfile.domainKey) || domains.includes("general");
    });

    const clauses: RedlineClause[] = [];
    const docChunks = contractDoc.chunks;

    const findMatchingChunk = (rule: string, fallbackIdx: number) => {
      const keywords = rule
        .split(/[\s،,.:؛\-]+/)
        .map((w) => w.trim())
        .filter((w) => w.length >= 3);
      if (keywords.length > 0) {
        let bestChunk = docChunks[fallbackIdx % docChunks.length];
        let bestScore = -1;
        for (const ch of docChunks) {
          const hay = `${ch.section || ""} ${ch.text}`;
          const score = keywords.reduce((acc, kw) => acc + (hay.includes(kw) ? 1 : 0), 0);
          if (score > bestScore) {
            bestScore = score;
            bestChunk = ch;
          }
        }
        if (bestScore > 0) return bestChunk;
      }
      return docChunks[fallbackIdx % docChunks.length];
    };

    activePacks.forEach((pack, pIdx) => {
      const rules = pack.rules.length > 0 ? pack.rules : [pack.description || pack.name];
      rules.slice(0, 3).forEach((rule, rIdx) => {
        const matchedChunk = findMatchingChunk(rule, pIdx * 3 + rIdx);
        const excerpt = matchedChunk.text.trim();
        clauses.push({
          id: randomId("rl"),
          documentId: contractDoc.id,
          clauseNumber: matchedChunk.section || `بخش ${pIdx * 3 + rIdx + 1}`,
          heading: rule.slice(0, 96),
          originalText: excerpt.slice(0, 260),
          proposedText: `${excerpt.slice(0, 140)} — اقدام پیشنهادی: ${rule}`,
          rationale: rule,
          playbookRef: `${pack.name} (v${pack.version})`,
          riskLevel: "متوسط",
          comment: `تولیدشده از قوانین فعال پک «${pack.name}» در دامنه ${domainProfile.name}`,
          internalNote: "",
          decision: "pending",
        });
      });
    });

    if (guidance || clauses.length === 0) {
      const criteria = guidance ? [guidance] : domainProfile.reviewCriteria.length > 0
        ? domainProfile.reviewCriteria.slice(0, 2)
        : [`انطباق با معیارهای کلیدی ${domainProfile.name}`];
      criteria.forEach((criterion, idx) => {
        const chunk = docChunks[idx % docChunks.length];
        clauses.push({
          id: randomId("rl"),
          documentId: contractDoc.id,
          clauseNumber: chunk.section || `بخش ${idx + 1}`,
          heading: criterion.slice(0, 96),
          originalText: chunk.text.slice(0, 260),
          proposedText: `پیشنهاد تکمیل و بازبینی بر اساس معیار «${criterion}» در دامنه ${domainProfile.name}.`,
          rationale: `بررسی تخصصی بر پایه پروفایل فعال «${domainProfile.name}» (${domainProfile.persona.slice(0, 90)}).`,
          playbookRef: `معیارهای دامنه ${domainProfile.name}`,
          riskLevel: idx === 0 ? "بالا" : "متوسط",
          comment: domainProfile.safetyNotice || `توصیه می‌شود پیش از نهایی‌سازی توسط مسئول دامنه ${domainProfile.name} تایید شود.`,
          internalNote: "",
          decision: "pending",
        });
      });
    }

    // Like the server: decided clauses of this document stay, and undecided ones are replaced.
    const decided = ws.redlines.filter((c) => c.documentId === contractDoc.id && c.decision !== "pending");
    const current = [
      ...clauses.filter((c) => !decided.some((d) => d.originalText === c.originalText)),
      ...decided,
    ];
    ws.redlines = [...current, ...ws.redlines.filter((c) => c.documentId !== contractDoc.id)];
    ws.updatedAt = new Date().toISOString();
    persistPreviewState();
    return NextResponse.json({
      documentId: contractDoc.id,
      clauses: current,
      appliedJobPacks: activePacks.map((p) => p.name),
      fallbackUsed: false,
      complete: true,
    });
  }

  const redlineWsMatch = subPath.match(/^\/redline\/workspaces\/([^/]+)$/);
  if (redlineWsMatch && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const wsId = decodeURIComponent(redlineWsMatch[1]);
    const ws = state.workspaces[wsId];
    const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
    if (!ws || !gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    return NextResponse.json({ clauses: ws.redlines });
  }

  const redlineExportMatch = subPath.match(/^\/redline\/workspaces\/([^/]+)\/export$/);
  if (redlineExportMatch && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const wsId = decodeURIComponent(redlineExportMatch[1]);
    const ws = state.workspaces[wsId];
    const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
    if (!ws || !gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    const domainCtx = resolvePreviewWorkspaceContext(auth.user.uid, wsId);
    const profile = domainCtx.profile;
    const md = [
      `# ${profile.uiLabels.reviewTabTitle} — ${ws.name}`,
      `**دامنه تخصصی:** ${profile.name}`,
      ...(profile.safetyNotice ? ["", `> ${profile.safetyNotice}`] : []),
      "",
      ...ws.redlines.map(
        (c) =>
          `## ${c.clauseNumber}: ${c.heading} (${c.decision === "accepted" ? "پذیرفته‌شده" : c.decision === "rejected" ? "ردشده" : "در انتظار"})\n- **مرجع:** ${c.playbookRef}\n- **متن اصلی:** ${c.originalText}\n- **متن پیشنهادی:** ${c.proposedText}\n- **استدلال:** ${c.rationale}\n`
      ),
    ].join("\n");
    return new Response(md, {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename="${profile.uiLabels.reviewExportPrefix || "review"}-${ws.id}.md"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const redlineClauseMatch = subPath.match(/^\/redline\/([^/]+)$/);
  if (redlineClauseMatch && method === "PATCH") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const clauseId = decodeURIComponent(redlineClauseMatch[1]);
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    for (const ws of Object.values(state.workspaces)) {
      const clause = ws.redlines.find((c) => c.id === clauseId);
      if (!clause) continue;
      const gate = getWorkspaceGateForUser(ws.id, auth.user.uid, auth.user.email);
      if (!gate || gate.role === "viewer") {
        return NextResponse.json({ detail: "دسترسی ویرایش بند قرارداد را ندارید." }, { status: 403 });
      }
      if (body.decision === "pending" || body.decision === "accepted" || body.decision === "rejected") {
        clause.decision = body.decision;
      }
      if (typeof body.comment === "string") clause.comment = body.comment;
      if (typeof body.internalNote === "string") clause.internalNote = body.internalNote;
      persistPreviewState();
      return NextResponse.json({ clause });
    }
    return NextResponse.json({ detail: "بند قرارداد یافت نشد." }, { status: 404 });
  }

  // --- QUESTIONNAIRES ---
  if (subPath === "/questionnaires/run" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const wsId = String(body.workspaceId || body.workspace_id || "");
    const ws = state.workspaces[wsId];
    const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
    if (!ws || !gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    if (gate.role === "viewer") {
      return NextResponse.json({ detail: "دسترسی اجرای پرسشنامه در این فضای کاری را ندارید." }, { status: 403 });
    }
    const domainCtx = resolvePreviewWorkspaceContext(auth.user.uid, wsId);
    const domainProfile = domainCtx.profile;
    const rawQuestions =
      Array.isArray(body.questions) && body.questions.length > 0
        ? (body.questions as Array<{ category?: string; question: string }>)
        : domainProfile.defaultChecklistQuestions.map((q) => ({
              category: domainProfile.uiLabels.workspaceBadge,
              question: q,
            }));
    const docs = collectWorkspaceDocs(auth.user.uid, auth.user.email, wsId, true);

    // The preview has no model, so like the server without one it adds extracts and never answers by itself.
    const rows: QuestionnaireRow[] = [...ws.questionnaireRows];
    for (const item of rawQuestions) {
      if (rows.some((r) => r.question === item.question)) continue;
      const top = retrievePassages(item.question, docs, 1)[0];
      rows.push({
        id: randomId("qrow"),
        rowNumber: Math.max(0, ...rows.map((r) => r.rowNumber)) + 1,
        category: item.category || "عمومی",
        question: item.question,
        answer: "نیاز به بررسی",
        detail: top ? top.excerpt.slice(0, 220) : "شاهد مستقیمی در اسناد فعلی یافت نشد.",
        quote: top ? top.excerpt.slice(0, 140) : "",
        sourceTitle: top ? top.documentTitle : "",
        confidence: "نیاز به بازبینی",
        confirmed: false,
        needsReview: true,
      });
    }
    ws.questionnaireRows = rows;
    ws.updatedAt = new Date().toISOString();
    persistPreviewState();
    return NextResponse.json({ rows, unansweredCount: rawQuestions.length }, { status: 201 });
  }

  const qWsMatch = subPath.match(/^\/questionnaires\/workspaces\/([^/]+)$/);
  if (qWsMatch && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const wsId = decodeURIComponent(qWsMatch[1]);
    const ws = state.workspaces[wsId];
    const gate = getWorkspaceGateForUser(wsId, auth.user.uid, auth.user.email);
    if (!ws || !gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    return NextResponse.json({ rows: ws.questionnaireRows });
  }

  const qRowMatch = subPath.match(/^\/questionnaires\/([^/]+)$/);
  if (qRowMatch && method === "PATCH") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const rowId = decodeURIComponent(qRowMatch[1]);
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    for (const ws of Object.values(state.workspaces)) {
      const row = ws.questionnaireRows.find((r) => r.id === rowId);
      if (!row) continue;
      const gate = getWorkspaceGateForUser(ws.id, auth.user.uid, auth.user.email);
      if (!gate || gate.role === "viewer") {
        return NextResponse.json({ detail: "دسترسی ویرایش ردیف پرسشنامه را ندارید." }, { status: 403 });
      }
      if (typeof body.confirmed === "boolean") row.confirmed = body.confirmed;
      if (typeof body.needsReview === "boolean") row.needsReview = body.needsReview;
      persistPreviewState();
      return NextResponse.json({ row });
    }
    return NextResponse.json({ detail: "ردیف پرسشنامه یافت نشد." }, { status: 404 });
  }

  // --- EVAL (LIVE RETRIEVAL BENCHMARK) ---
  if (subPath === "/eval/run" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;

    const evalCorpus: SourceDocument[] = [
      {
        id: "eval_legal",
        title: "قرارداد خدمات فناوری اطلاعات ۱۴۰۴",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 1200,
        updatedAt: new Date().toISOString(),
        summary: "بند فسخ قرارداد و جریمه تأخیر",
        chunks: [
          {
            id: "ev_l1",
            section: "ماده ۷: فسخ قرارداد",
            pageLabel: "صفحه ۳",
            text: "فسخ قرارداد با اخطار کتبی ۳۰ روزه و جریمه تأخیر ۰.۵ درصد روزانه تا سقف ۱۰ درصد مبلغ کل قرارداد مجاز است.",
          },
          {
            id: "ev_l2",
            section: "ماده ۹: محرمانگی",
            pageLabel: "صفحه ۴",
            text: "تعهد محرمانگی داده‌های سازمانی تا ۵ سال پس از پایان قرارداد پابرجا خواهد بود.",
          },
        ],
      },
      {
        id: "eval_medical",
        title: "گزارش آزمایش بالینی بیمار",
        format: "pdf",
        folderId: null,
        status: "ready",
        sizeBytes: 980,
        updatedAt: new Date().toISOString(),
        summary: "مقادیر قند خون و HbA1c",
        chunks: [
          {
            id: "ev_m1",
            section: "نتایج آزمایشگاه",
            pageLabel: "صفحه ۱",
            text: "سطح هموگلوبین گلیکوزیله HbA1c برابر 6.8 درصد و قند خون ناشتا 118 mg/dL گزارش شده است.",
          },
        ],
      },
      {
        id: "eval_bidi",
        title: "دستورالعمل نرمال‌سازی نیم‌فاصله",
        format: "markdown",
        folderId: null,
        status: "ready",
        sizeBytes: 850,
        updatedAt: new Date().toISOString(),
        summary: "نرمال‌سازی حروف عربی و نیم‌فاصله",
        chunks: [
          {
            id: "ev_b1",
            section: "ضوابط نگارش فارسی",
            pageLabel: "صفحه ۱",
            text: "برنامه‌ریزی و پاسخ‌گویی در شرکت‌های دانش‌بنیان نیازمند یکسان‌سازی کاف و یای فارسی است.",
          },
        ],
      },
      {
        id: "eval_finance",
        title: "صورت سود و زیان سال ۱۴۰۳",
        format: "xlsx",
        folderId: null,
        status: "ready",
        sizeBytes: 1450,
        updatedAt: new Date().toISOString(),
        summary: "درآمد عملیاتی و سود خالص",
        chunks: [
          {
            id: "ev_f1",
            section: "جدول صورت مالی",
            pageLabel: "صفحه ۲",
            text: "درآمد عملیاتی شرکت در سال ۱۴۰۳ معادل ۴٬۵۰۰ میلیارد ریال و سود خالص ۹۸۰ میلیارد ریال ثبت شده است.",
          },
        ],
      },
    ];

    const sliceSpecs: Array<{
      id: string;
      label: string;
      notes: string;
      cases: Array<{ query: string; expectedDocId: string | null }>;
    }> = [
      {
        id: "legal",
        label: "اسناد حقوقی و قراردادها",
        notes: "ارزیابی زنده بازیابی مواد فسخ و محرمانگی",
        cases: [
          { query: "شرایط فسخ قرارداد و سقف جریمه تأخیر چیست؟", expectedDocId: "eval_legal" },
          { query: "مدت تعهد محرمانگی پس از پایان قرارداد چند سال است؟", expectedDocId: "eval_legal" },
        ],
      },
      {
        id: "medical",
        label: "متون بالینی و پزشکی",
        notes: "ارزیابی زنده تفکیک مقادیر آزمایشگاهی",
        cases: [
          { query: "مقدار HbA1c و قند خون ناشتا در آزمایش چقدر است؟", expectedDocId: "eval_medical" },
        ],
      },
      {
        id: "bidi_triage",
        label: "سلامت متن فارسی و BiDi",
        notes: "تطابق حروف عربی ي/ك با ی/ک فارسی",
        cases: [
          { query: "ضوابط شركت هاي دانش بنيان براي يكسان سازي", expectedDocId: "eval_bidi" },
        ],
      },
      {
        id: "colloquial_zwnj",
        label: "نیم‌فاصله و فارسی محاوره‌ای",
        notes: "بازیابی عبارت‌های بدون نیم‌فاصله",
        cases: [
          { query: "برنامه ریزی و پاسخ گویی دانش بنیان", expectedDocId: "eval_bidi" },
        ],
      },
      {
        id: "exact_math",
        label: "محاسبات دقیق جدولی",
        notes: "بازیابی ارقام مالی و ممیزی عددی",
        cases: [
          { query: "درآمد عملیاتی و سود خالص سال ۱۴۰۳ چقدر بوده است؟", expectedDocId: "eval_finance" },
        ],
      },
      {
        id: "abstention",
        label: "امتناع از پاسخ بی‌سند",
        notes: "بررسی عدم بازیابی کاذب در نبود شاهد",
        cases: [
          { query: "دمای سطح سیاره زحل در سال ۲۱۰۰ چقدر است؟", expectedDocId: null },
        ],
      },
    ];

    const slices: QualityReport["slices"] = sliceSpecs.map((spec) => {
      let top1Hits = 0;
      let top5Hits = 0;
      let rrSum = 0;
      for (const tc of spec.cases) {
        const hits = retrievePassages(tc.query, evalCorpus, 5);
        if (tc.expectedDocId === null) {
          const abstainedCorrectly = hits.length === 0;
          if (abstainedCorrectly) {
            top1Hits += 1;
            top5Hits += 1;
            rrSum += 1;
          }
        } else {
          const rankIdx = hits.findIndex((h) => h.documentId === tc.expectedDocId);
          if (rankIdx === 0) top1Hits += 1;
          if (rankIdx >= 0 && rankIdx < 5) {
            top5Hits += 1;
            rrSum += 1 / (rankIdx + 1);
          }
        }
      }
      const mrr = Number((rrSum / Math.max(1, spec.cases.length)).toFixed(2));
      const scoreOutOf100 = Math.round(
        ((top1Hits / Math.max(1, spec.cases.length)) * 0.5 +
          (top5Hits / Math.max(1, spec.cases.length)) * 0.3 +
          mrr * 0.2) *
          100
      );
      return {
        id: spec.id,
        title: spec.label,
        passed: scoreOutOf100 >= 80,
        score: scoreOutOf100,
        details: spec.notes,
      };
    });
    const overallScore = Math.round(slices.reduce((sum, s) => sum + s.score, 0) / slices.length);
    const report: QualityReport = {
      id: randomId("eval"),
      overallScore,
      passed: overallScore >= 80,
      threshold: 80,
      sliceCount: slices.length,
      slices,
    };
    const list = state.evalReportsByUser[auth.user.uid] || [];
    state.evalReportsByUser[auth.user.uid] = [report, ...list].slice(0, 10);
    persistPreviewState();
    return NextResponse.json({ id: report.id, report });
  }

  if (subPath === "/eval/reports" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    return NextResponse.json({ reports: state.evalReportsByUser[auth.user.uid] || [] });
  }

  return null;
}
