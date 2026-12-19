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
  PersianEvalReport,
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
  mcpServerNames: string[],
  modelName: string,
  options?: {
    mode?: string;
    history?: Array<{ role?: string; content?: string }>;
    profile?: DomainProfileConfig;
    promptSource?: string;
  }
) {
  const mode = options?.mode === "agentic" ? "agentic" : "grounded";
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
      mode === "agentic"
        ? `گزارش تحلیل عاملی در دامنه «${domainLabel}» بر پایه ${citations.length} بخش مرتبط از اسناد منتخب:`
        : `بر اساس تحلیل مستند در دامنه «${domainLabel}» (${citations.length} بخش مرتبط از اسناد منتخب):`
    );
    lines.push("");
    citations.slice(0, 4).forEach((hit, idx) => {
      lines.push(
        `- **یافته ${idx + 1}** [${idx + 1}] (از «${hit.documentTitle}» — ${hit.section}): ${hit.excerpt.slice(0, 260)}`
      );
    });
    lines.push("");
    lines.push(
      `جمع‌بندی: تمام نکات بالا مستقیماً به بخش‌های بازیابی‌شده مستند شده‌اند و از مدل فعال «${modelName}» استفاده شده است.`
    );
  }

  if (profile?.safetyNotice) {
    lines.push("");
    lines.push(`> ${profile.safetyNotice}`);
  }

  const content = lines.join("\n");
  const numericAudit = auditNumericGroundingPreview(content, citations);
  const agentSteps = [
    ...(mode === "agentic"
      ? [
          {
            id: "agent_plan_1",
            toolName: "HybridRetriever",
            summary: `بازیابی و رتبه‌بندی ${citations.length} شاهد مستند برای دامنه «${domainLabel}»`,
            status: "done" as const,
          },
        ]
      : []),
    ...mcpServerNames.slice(0, 2).map((name, i) => ({
      id: `mcp_step_${i + 1}`,
      toolName: `MCP:${name}`,
      summary: `بررسی ابزار متصل «${name}» برای تکمیل شواهد پژوهشی`,
      status: "done" as const,
    })),
  ];

  return {
    content,
    citations,
    abstained: !hasHits,
    abstentionReason: hasHits ? undefined : "شواهد مستقیم کافی در اسناد منتخب یافت نشد.",
    engineLabel: `Lenz V2 Hybrid RAG · ${profile?.uiLabels.workspaceBadge || "عمومی"} (${mode === "agentic" ? "Agentic" : "Grounded"}) · ${modelName}`,
    domainKey: profile?.domainKey || "general",
    domainName: domainLabel,
    promptSource: options?.promptSource || "domain_preset",
    agentSteps,
    numericAudit,
  };
}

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
    title: title || `خروجی ${kind}`,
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
      voiceModel: "Lenz Persian Dual-Host",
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
        { label: "وضعیت ممیزی", value: "تأییدشده" },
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

    const settings = state.settingsByUser[auth.user.uid];
    const activeModel = settings?.selectedModelsBySlot.text_gen || "qwen3-14b-q4";
    const enabledMcps = (settings?.mcpServers || [])
      .filter((m) => m.enabled)
      .map((m) => m.name);

    const mode = typeof body.mode === "string" ? body.mode : "grounded";
    const history = Array.isArray(body.history)
      ? (body.history as Array<{ role?: string; content?: string }>)
      : [];
    const domainCtx = resolvePreviewWorkspaceContext(auth.user.uid, workspaceId);
    const resolvedPrompt = resolveStagePrompt("research_synthesis", domainCtx.promptInput, {
      question: query,
    });
    const result = buildGroundedAnswer(query, docs, enabledMcps, activeModel, {
      mode,
      history,
      profile: domainCtx.profile,
      promptSource: resolvedPrompt.source,
    });

    const appendToThread = () => {
      if (!threadId) return;
      const thread = ws.threads.find((t) => t.id === threadId);
      if (!thread) return;
      const now = new Date().toISOString();
      const userMsg: ResearchMessage = {
        id: randomId("msg"),
        role: "user",
        content: query,
        createdAt: now,
      };
      const assistantMsg: ResearchMessage = {
        id: randomId("msg"),
        role: "assistant",
        content: result.content,
        createdAt: now,
        citations: result.citations,
        agentSteps: result.agentSteps,
        engineLabel: result.engineLabel,
        abstained: result.abstained,
        abstentionReason: result.abstentionReason,
        numericAudit: result.numericAudit,
      };
      thread.messages = [...thread.messages, userMsg, assistantMsg];
      thread.updatedAt = now;
      ws.updatedAt = now;
      persistPreviewState();
    };

    if (subPath === "/research/query") {
      appendToThread();
      return NextResponse.json(result);
    }

    // Live SSE stream with stage events + token deltas + final result
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const stages = [
          { stage: "planned", label: "تحلیل پرسش و دامنه امنیتی" },
          { stage: "recalling", label: "جست‌وجوی ترکیبی ۳-لایه Qdrant" },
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
        appendToThread();
        controller.enqueue(encoder.encode(`event: result\ndata: ${JSON.stringify(result)}\n\n`));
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
      if (Array.isArray(body.messages)) existing.messages = body.messages as ResearchMessage[];
      if (body.mode === "grounded" || body.mode === "agentic") existing.mode = body.mode;
      if (body.includeGlobalLibrary !== undefined) {
        existing.includeGlobalLibrary = Boolean(body.includeGlobalLibrary);
      }
      existing.updatedAt = now;
    } else {
      const created: ResearchThread = {
        id,
        title: String(body.title || "پژوهش جدید").slice(0, 240),
        updatedAt: now,
        mode: body.mode === "agentic" ? "agentic" : "grounded",
        includeGlobalLibrary:
          body.includeGlobalLibrary !== undefined ? Boolean(body.includeGlobalLibrary) : undefined,
        messages: Array.isArray(body.messages) ? (body.messages as ResearchMessage[]) : [],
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
    const title = String(body.title || "").trim();
    const docs = collectWorkspaceDocs(auth.user.uid, auth.user.email, wsId, true);
    const artifact = buildStudioArtifact(kind, title, docs);
    ws.artifacts = [artifact, ...ws.artifacts];
    ws.updatedAt = new Date().toISOString();
    persistPreviewState();
    return NextResponse.json({ artifact }, { status: 201 });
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
    const contractDoc = accessibleDocs.find((d) => d.id === contractDocId) || accessibleDocs[0];
    const settings = state.settingsByUser[auth.user.uid];
    const domainCtx = resolvePreviewWorkspaceContext(auth.user.uid, wsId);
    const domainProfile = domainCtx.profile;
    const activePacks = (settings?.jobPacks || []).filter((jp) => {
      if (!jp.enabled || jp.kind !== "word-clauses/1") return false;
      const domains = jp.domains || (jp.domainKey ? [jp.domainKey] : []);
      if (domains.length === 0) return true;
      return domains.includes(domainProfile.domainKey) || domains.includes("general");
    });

    const clauses: RedlineClause[] = [];
    const docChunks =
      contractDoc?.chunks && contractDoc.chunks.length > 0
        ? contractDoc.chunks
        : [
            {
              id: "fallback_c1",
              section: "بخش ۱",
              pageLabel: "صفحه ۱",
              text:
                domainProfile.domainKey === "clinical_patient"
                  ? "در پرونده بیمار خلاصه آزمایش‌ها و داروهای مصرفی ثبت شده و نیازمند بررسی تداخل و پیگیری دوره‌ای است."
                  : domainProfile.domainKey === "financial"
                    ? "انحراف هزینه عملیاتی نسبت به بودجه مصوب نیازمند مستندسازی و تطبیق در یادداشت‌های صورت مالی است."
                    : domainProfile.domainKey === "management"
                      ? "شاخص کلیدی عملکرد واحد عملیاتی بدون مالک مشخص و تاریخ بازبینی فصلی ثبت شده است."
                      : "بندهای کلیدی سند نیازمند انطباق با معیارهای حاکمیتی و استانداردهای سازمان است.",
            },
          ];

    const findMatchingChunk = (rule: Record<string, unknown>, fallbackIdx: number) => {
      const pattern = typeof rule.pattern === "string" ? rule.pattern.trim() : "";
      if (pattern) {
        try {
          const re = new RegExp(pattern, "i");
          const matched = docChunks.find((c) => re.test(c.text) || re.test(c.section || ""));
          if (matched) return matched;
        } catch {
          // Ignore malformed regex patterns in custom packs.
        }
      }
      const keywords = `${String(rule.title || "")} ${String(rule.guidance || "")}`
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
      const rules =
        pack.rules.length > 0
          ? pack.rules
          : [{ title: pack.name, severity: "متوسط", guidance: pack.description }];
      rules.slice(0, 3).forEach((rule, rIdx) => {
        const matchedChunk = findMatchingChunk(rule, pIdx * 3 + rIdx);
        const excerpt = matchedChunk.text.trim();
        clauses.push({
          id: randomId("rl"),
          clauseNumber: matchedChunk.section || `بخش ${pIdx * 3 + rIdx + 1}`,
          heading: String(rule.title || domainProfile.uiLabels.reviewTabTitle),
          originalText: excerpt.slice(0, 260),
          proposedText: `${excerpt.slice(0, 140)} — اقدام پیشنهادی: ${String(rule.guidance || `تطبیق با معیارهای دامنه ${domainProfile.name}.`)}`,
          rationale: String(rule.guidance || `پیشنهاد اصلاح بر اساس بسته کاری فعال (${domainProfile.name}).`),
          playbookRef: `${pack.name} (v${pack.version})`,
          riskLevel: rule.severity === "بالا" ? "بالا" : rule.severity === "کم" ? "کم" : "متوسط",
          comment: `تولیدشده از قوانین فعال پک «${pack.name}» در دامنه ${domainProfile.name}`,
          internalNote: contractDoc
            ? `سند مبنا: ${contractDoc.title} (${matchedChunk.pageLabel || "صفحه ۱"})`
            : "",
          decision: "pending",
        });
      });
    });

    if (clauses.length === 0) {
      const criteria = domainProfile.reviewCriteria.length > 0
        ? domainProfile.reviewCriteria.slice(0, 2)
        : [`انطباق با معیارهای کلیدی ${domainProfile.name}`];
      criteria.forEach((criterion, idx) => {
        const chunk = docChunks[idx % docChunks.length];
        clauses.push({
          id: randomId("rl"),
          clauseNumber: chunk.section || `بخش ${idx + 1}`,
          heading: criterion.slice(0, 96),
          originalText: chunk.text.slice(0, 260),
          proposedText: `پیشنهاد تکمیل و بازبینی بر اساس معیار «${criterion}» در دامنه ${domainProfile.name}.`,
          rationale: `بررسی تخصصی بر پایه پروفایل فعال «${domainProfile.name}» (${domainProfile.persona.slice(0, 90)}).`,
          playbookRef: `معیارهای دامنه ${domainProfile.name}`,
          riskLevel: idx === 0 ? "بالا" : "متوسط",
          comment: domainProfile.safetyNotice || `توصیه می‌شود پیش از نهایی‌سازی توسط مسئول دامنه ${domainProfile.name} تایید شود.`,
          internalNote: contractDoc ? `سند مبنا: ${contractDoc.title}` : "",
          decision: "pending",
        });
      });
    }

    ws.redlines = clauses;
    ws.updatedAt = new Date().toISOString();
    persistPreviewState();
    return NextResponse.json({
      clauses,
      domainKey: domainProfile.domainKey,
      appliedJobPacks: activePacks.map((p) => ({ id: p.id, name: p.name, version: p.version })),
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
        : ws.questionnaireRows.length > 0
          ? ws.questionnaireRows.map((r) => ({ category: r.category, question: r.question }))
          : domainProfile.defaultChecklistQuestions.map((q) => ({
              category: domainProfile.uiLabels.workspaceBadge,
              question: q,
            }));
    const docs = collectWorkspaceDocs(auth.user.uid, auth.user.email, wsId, true);

    const rows: QuestionnaireRow[] = rawQuestions.map((item, idx) => {
      const hits = retrievePassages(item.question, docs, 2);
      const top = hits[0];
      return {
        id: randomId("qrow"),
        rowNumber: idx + 1,
        category: item.category || domainProfile.uiLabels.workspaceBadge,
        question: item.question,
        answer: top ? "بله" : "نیاز به بررسی",
        detail: top ? top.excerpt.slice(0, 220) : "شاهد مستقیمی در اسناد فعلی یافت نشد.",
        quote: top ? top.excerpt.slice(0, 140) : "",
        sourceTitle: top ? top.documentTitle : "نامشخص",
        confidence: top ? "بالا" : "نیاز به بازبینی",
        confirmed: false,
        needsReview: !top,
      };
    });
    ws.questionnaireRows = rows;
    ws.updatedAt = new Date().toISOString();
    persistPreviewState();
    return NextResponse.json({ rows, domainKey: domainProfile.domainKey });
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
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const profile = (body.profile as PersianEvalReport["profile"]) || "balanced";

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
      id: PersianEvalReport["slices"][number]["id"];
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

    const t0 = performance.now();
    let totalCases = 0;
    const slices: PersianEvalReport["slices"] = sliceSpecs.map((spec) => {
      let top1Hits = 0;
      let top5Hits = 0;
      let rrSum = 0;
      for (const tc of spec.cases) {
        totalCases += 1;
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
        label: spec.label,
        casesTotal: spec.cases.length,
        top1Hits,
        top5Hits,
        mrr,
        scoreOutOf100,
        notes: spec.notes,
      };
    });
    const elapsedMs = Math.max(1, Math.round(performance.now() - t0));
    const overallScore = Math.round(
      slices.reduce((sum, s) => sum + s.scoreOutOf100, 0) / Math.max(1, slices.length)
    );

    const report: PersianEvalReport = {
      ranAt: new Date().toISOString(),
      profile,
      overallScore,
      passedTarget80: overallScore >= 80,
      avgLatencyMs: Math.max(1, Math.round(elapsedMs / Math.max(1, totalCases))),
      usedLiveLlm: false,
      slices,
    };
    const list = state.evalReportsByUser[auth.user.uid] || [];
    state.evalReportsByUser[auth.user.uid] = [report, ...list].slice(0, 10);
    persistPreviewState();
    return NextResponse.json({ id: randomId("eval"), report });
  }

  if (subPath === "/eval/reports" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    return NextResponse.json({ reports: state.evalReportsByUser[auth.user.uid] || [] });
  }

  return null;
}
