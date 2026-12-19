import { NextRequest, NextResponse } from "next/server";
import { requirePreviewUser } from "@/lib/v2-preview-runtime/auth";
import {
  getPreviewState,
  persistPreviewState,
  randomId,
  seedNewUserData,
  type PreviewPromptTemplateRecord,
} from "@/lib/v2-preview-runtime/store";
import {
  compilePreviewWorkspaceGate,
  type PreviewWorkspaceGate,
} from "@/lib/v2-preview-runtime/access-gate";
import {
  BUILTIN_DOMAIN_PROFILES,
  PROMPT_STAGE_DEFINITIONS,
  mergeDomainProfile,
  normalizeBuiltinDomainKey,
} from "@/lib/domain-profiles/presets";
import {
  resolveStagePrompt,
  resolveWorkspacePrompts,
  type PromptResolutionInput,
} from "@/lib/domain-profiles/prompt-resolver";
import type {
  DomainProfileConfig,
  PromptStage,
  WorkspacePromptConfig,
} from "@/lib/domain-profiles/types";

const VALID_STAGES = new Set<string>(PROMPT_STAGE_DEFINITIONS.map((d) => d.stage));

function normalizeDomainKey(raw?: string | null): string {
  const cleaned = (raw || "").trim().toLowerCase();
  if (!cleaned) return "general";
  if (cleaned in BUILTIN_DOMAIN_PROFILES) return cleaned;
  const builtin = normalizeBuiltinDomainKey(cleaned);
  // Preserve custom domain keys instead of collapsing them to "general"
  return builtin !== "general" ? builtin : cleaned;
}

function getWorkspaceGate(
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

function getAllProfilesForUser(userId: string): DomainProfileConfig[] {
  const state = getPreviewState();
  const custom = state.customDomainProfilesByUser[userId] || [];
  const builtins = Object.values(BUILTIN_DOMAIN_PROFILES);
  return [...builtins, ...custom];
}

function findProfileByKey(userId: string, domainKey?: string | null): DomainProfileConfig {
  const raw = (domainKey || "").trim();
  const custom = (getPreviewState().customDomainProfilesByUser[userId] || []).find(
    (p) => p.domainKey === raw || p.id === raw
  );
  if (custom) return custom;
  return mergeDomainProfile(raw || "general");
}

/**
 * Resolves the effective domain profile and prompt context for a preview workspace,
 * merging built-in/custom profiles, tenant/workspace prompt templates, workspace inline
 * overrides, and active domain-matched Job Pack rules.
 */
export function resolvePreviewWorkspaceContext(
  userId: string,
  workspaceId?: string | null,
  domainKeyOverride?: string | null
): {
  domainKey: string;
  profile: DomainProfileConfig;
  promptInput: PromptResolutionInput;
} {
  const state = getPreviewState();
  const ws = workspaceId ? state.workspaces[workspaceId] : undefined;
  const rawDomainKey = domainKeyOverride || ws?.domainKey || "general";
  const baseProfile = findProfileByKey(userId, rawDomainKey);
  const profile = mergeDomainProfile(
    baseProfile.domainKey,
    ws?.domainProfile
      ? { ...baseProfile, ...ws.domainProfile }
      : baseProfile
  );

  const templates = state.promptTemplatesByUser[userId] || [];
  const dbTemplates: NonNullable<PromptResolutionInput["dbTemplates"]> = {};
  const tenantTemplates = templates.filter(
    (t) => t.isActive && !t.workspaceId && t.domainKey === profile.domainKey
  );
  const wsTemplates = workspaceId
    ? templates.filter((t) => t.isActive && t.workspaceId === workspaceId)
    : [];

  for (const tpl of tenantTemplates) {
    dbTemplates[tpl.stage] = {
      systemPrompt: tpl.systemPrompt,
      userTemplate: tpl.userTemplate,
      version: tpl.version,
      source: "tenant_template",
    };
  }
  for (const tpl of wsTemplates) {
    dbTemplates[tpl.stage] = {
      systemPrompt: tpl.systemPrompt,
      userTemplate: tpl.userTemplate,
      version: tpl.version,
      source: "workspace_template",
    };
  }

  const settings = state.settingsByUser[userId];
  const activePackRules: string[] = [];
  for (const pack of settings?.jobPacks || []) {
    if (!pack.enabled) continue;
    const domains = pack.domains || (pack.domainKey ? [pack.domainKey] : []);
    if (domains.length > 0 && !domains.includes(profile.domainKey) && !domains.includes("general")) {
      continue;
    }
    for (const rule of pack.rules || []) {
      const title = String(rule.title || "").trim();
      const guidance = String(rule.guidance || "").trim();
      if (title || guidance) {
        activePackRules.push(title && guidance ? `${title}: ${guidance}` : title || guidance);
      }
    }
  }

  return {
    domainKey: profile.domainKey,
    profile,
    promptInput: {
      workspaceName: ws?.name || profile.name,
      domainKey: profile.domainKey,
      domainProfile: profile,
      workspacePromptConfig: (ws?.promptConfig as WorkspacePromptConfig | undefined) || undefined,
      dbTemplates,
      activePackRules: activePackRules.slice(0, 12),
      language: "فارسی",
    },
  };
}

export async function handlePreviewDomainProfilesRoute(
  request: NextRequest,
  subPath: string
): Promise<Response | null> {
  if (!subPath.startsWith("/domains")) return null;
  const method = request.method.toUpperCase();
  const state = getPreviewState();

  // GET /domains/profiles
  if (subPath === "/domains/profiles" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    return NextResponse.json({
      profiles: getAllProfilesForUser(auth.user.uid),
      stages: PROMPT_STAGE_DEFINITIONS,
    });
  }

  // POST /domains/profiles
  if (subPath === "/domains/profiles" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const name = String(body.name || "").trim();
    if (!name) {
      return NextResponse.json({ detail: "نام پروفایل دامنه الزامی است." }, { status: 400 });
    }
    const baseKey = typeof body.baseDomainKey === "string" ? body.baseDomainKey : "general";
    const base = mergeDomainProfile(baseKey);
    const rawKey = String(body.domainKey || "")
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_-]+/g, "_");
    const domainKey = rawKey || `custom_${randomId("dom").slice(-8)}`;
    const now = new Date().toISOString();
    const created: DomainProfileConfig = {
      ...base,
      id: randomId("dprof"),
      domainKey,
      name: name.slice(0, 160),
      englishName: String(body.englishName || name).slice(0, 160),
      description: String(body.description || base.description).slice(0, 1200),
      icon: typeof body.icon === "string" && body.icon ? body.icon : base.icon,
      isBuiltin: false,
      persona: String(body.persona || base.persona),
      terminology: Array.isArray(body.terminology) ? (body.terminology as string[]) : base.terminology,
      entityTypes: Array.isArray(body.entityTypes) ? (body.entityTypes as string[]) : base.entityTypes,
      documentCategories: Array.isArray(body.documentCategories)
        ? (body.documentCategories as string[])
        : base.documentCategories,
      sensitivityFlags: Array.isArray(body.sensitivityFlags)
        ? (body.sensitivityFlags as string[])
        : base.sensitivityFlags,
      metricKeywords: Array.isArray(body.metricKeywords)
        ? (body.metricKeywords as string[])
        : base.metricKeywords,
      groupByCues: Array.isArray(body.groupByCues) ? (body.groupByCues as string[]) : base.groupByCues,
      reviewCriteria: Array.isArray(body.reviewCriteria)
        ? (body.reviewCriteria as string[])
        : base.reviewCriteria,
      complianceTags: Array.isArray(body.complianceTags)
        ? (body.complianceTags as string[])
        : base.complianceTags,
      defaultFolders: Array.isArray(body.defaultFolders)
        ? (body.defaultFolders as string[])
        : base.defaultFolders,
      defaultPrivacy:
        body.defaultPrivacy && typeof body.defaultPrivacy === "object"
          ? { ...base.defaultPrivacy, ...(body.defaultPrivacy as Partial<DomainProfileConfig["defaultPrivacy"]>) }
          : base.defaultPrivacy,
      safetyNotice: typeof body.safetyNotice === "string" ? body.safetyNotice : base.safetyNotice,
      uiLabels:
        body.uiLabels && typeof body.uiLabels === "object"
          ? { ...base.uiLabels, ...(body.uiLabels as Partial<DomainProfileConfig["uiLabels"]>) }
          : { ...base.uiLabels, workspaceBadge: name.slice(0, 48) },
      starterPrompts: Array.isArray(body.starterPrompts)
        ? (body.starterPrompts as string[])
        : base.starterPrompts,
      defaultChecklistQuestions: Array.isArray(body.defaultChecklistQuestions)
        ? (body.defaultChecklistQuestions as string[])
        : base.defaultChecklistQuestions,
      promptTemplates:
        body.promptTemplates && typeof body.promptTemplates === "object"
          ? (body.promptTemplates as DomainProfileConfig["promptTemplates"])
          : base.promptTemplates,
      createdAt: now,
      updatedAt: now,
    };

    const existingList = state.customDomainProfilesByUser[auth.user.uid] || [];
    state.customDomainProfilesByUser[auth.user.uid] = [created, ...existingList];
    persistPreviewState();
    return NextResponse.json({ profile: created }, { status: 201 });
  }

  // PATCH / DELETE /domains/profiles/:id
  const profileMatch = subPath.match(/^\/domains\/profiles\/([^/]+)$/);
  if (profileMatch) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const profileId = decodeURIComponent(profileMatch[1]);
    const list = state.customDomainProfilesByUser[auth.user.uid] || [];
    const idx = list.findIndex((p) => p.id === profileId);
    if (idx === -1) {
      return NextResponse.json(
        { detail: "پروفایل سفارشی یافت نشد یا جزو پروفایل‌های داخلی غیرقابل حذف است." },
        { status: 404 }
      );
    }

    if (method === "PATCH") {
      const body = (await request.json().catch(() => ({}))) as Partial<DomainProfileConfig>;
      const updated: DomainProfileConfig = {
        ...list[idx],
        ...body,
        id: list[idx].id,
        isBuiltin: false,
        uiLabels: body.uiLabels ? { ...list[idx].uiLabels, ...body.uiLabels } : list[idx].uiLabels,
        defaultPrivacy: body.defaultPrivacy
          ? { ...list[idx].defaultPrivacy, ...body.defaultPrivacy }
          : list[idx].defaultPrivacy,
        updatedAt: new Date().toISOString(),
      };
      list[idx] = updated;
      state.customDomainProfilesByUser[auth.user.uid] = list;
      persistPreviewState();
      return NextResponse.json({ profile: updated });
    }

    if (method === "DELETE") {
      list.splice(idx, 1);
      state.customDomainProfilesByUser[auth.user.uid] = list;
      persistPreviewState();
      return NextResponse.json({ deleted: true, id: profileId });
    }
  }

  // GET /domains/prompts?workspaceId=...&domainKey=...
  if (subPath === "/domains/prompts" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const workspaceId = request.nextUrl.searchParams.get("workspaceId") || request.nextUrl.searchParams.get("workspace_id");
    const domainKey = request.nextUrl.searchParams.get("domainKey") || request.nextUrl.searchParams.get("domain_key");

    if (workspaceId) {
      const gate = getWorkspaceGate(workspaceId, auth.user.uid, auth.user.email);
      if (!gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    }

    const ctx = resolvePreviewWorkspaceContext(auth.user.uid, workspaceId, domainKey);
    const prompts = resolveWorkspacePrompts(ctx.promptInput, {
      question: "نمونه پرسش پژوهشی برای پیش‌نمایش پرامپت",
      context: "[شماره ۱] متن نمونه سند فعال...",
      document_title: "سند نمونه",
      section_heading: "بخش نمونه",
      section_text: "متن نمونه جهت استخراج موجودیت...",
      raw_text: "متن نمونه سند جهت بازبینی...",
      artifact_kind: "خلاصه اجرایی",
      artifact_title: "گزارش تحلیلی",
    });

    return NextResponse.json({
      domainKey: ctx.domainKey,
      profile: ctx.profile,
      prompts,
      stages: PROMPT_STAGE_DEFINITIONS,
    });
  }

  // POST /domains/prompts/preview
  if (subPath === "/domains/prompts/preview" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const stage = String(body.stage || "research_system") as PromptStage;
    if (!VALID_STAGES.has(stage)) {
      return NextResponse.json({ detail: "مرحله پرامپت نامعتبر است." }, { status: 400 });
    }
    const workspaceId = typeof body.workspaceId === "string" ? body.workspaceId : null;
    const domainKey = typeof body.domainKey === "string" ? body.domainKey : null;
    if (workspaceId) {
      const gate = getWorkspaceGate(workspaceId, auth.user.uid, auth.user.email);
      if (!gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    }

    const ctx = resolvePreviewWorkspaceContext(auth.user.uid, workspaceId, domainKey);
    const systemOverride = typeof body.systemPrompt === "string" ? body.systemPrompt : undefined;
    const userOverride = typeof body.userTemplate === "string" ? body.userTemplate : undefined;
    const runtimeVars =
      body.sampleVariables && typeof body.sampleVariables === "object"
        ? (body.sampleVariables as Record<string, string>)
        : {
            question: "نمونه پرسش تخصصی در این دامنه چیست؟",
            context: "[۱] بخش نمونه بازیابی‌شده از اسناد فعال فضای کاری.",
            document_title: "سند نمونه دامنه",
            section_heading: "بخش اول",
            section_text: "متن نمونه برای استخراج موجودیت‌ها و اعداد کلیدی.",
            raw_text: "متن نمونه جهت بازبینی بر اساس معیارهای دامنه.",
            artifact_kind: "خلاصه مدیریتی",
            artifact_title: "گزارش تحلیلی",
          };

    const resolved = resolveStagePrompt(
      stage,
      {
        ...ctx.promptInput,
        requestOverrides:
          systemOverride !== undefined || userOverride !== undefined
            ? {
                [stage]: {
                  systemPrompt: systemOverride,
                  userTemplate: userOverride,
                },
              }
            : undefined,
      },
      runtimeVars
    );

    return NextResponse.json({
      stage,
      source: resolved.source,
      version: resolved.version,
      systemRendered: resolved.systemRendered,
      userRendered: resolved.userRendered,
      variables: resolved.variables,
    });
  }

  // PUT / DELETE /domains/prompts/:stage
  const stageMatch = subPath.match(/^\/domains\/prompts\/([^/]+)$/);
  if (stageMatch) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const stage = decodeURIComponent(stageMatch[1]) as PromptStage;
    if (!VALID_STAGES.has(stage)) {
      return NextResponse.json({ detail: "مرحله پرامپت نامعتبر است." }, { status: 400 });
    }

    if (method === "PUT") {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      const workspaceId = typeof body.workspaceId === "string" && body.workspaceId ? body.workspaceId : null;
      const domainKey = normalizeDomainKey(
        typeof body.domainKey === "string" ? body.domainKey : workspaceId ? state.workspaces[workspaceId]?.domainKey : "general"
      );

      if (workspaceId) {
        const gate = getWorkspaceGate(workspaceId, auth.user.uid, auth.user.email);
        if (!gate || gate.role === "viewer") {
          return NextResponse.json({ detail: "دسترسی ویرایش پرامپت این فضای کاری را ندارید." }, { status: 403 });
        }
      }

      const systemPrompt = String(body.systemPrompt ?? "");
      const userTemplate = String(body.userTemplate ?? "");
      const now = new Date().toISOString();
      const list = state.promptTemplatesByUser[auth.user.uid] || [];
      const existing = list.find(
        (t) =>
          t.stage === stage &&
          (workspaceId ? t.workspaceId === workspaceId : !t.workspaceId && t.domainKey === domainKey)
      );

      let saved: PreviewPromptTemplateRecord;
      if (existing) {
        existing.systemPrompt = systemPrompt;
        existing.userTemplate = userTemplate;
        existing.version += 1;
        existing.isActive = true;
        existing.updatedAt = now;
        saved = existing;
      } else {
        saved = {
          id: randomId("ptpl"),
          workspaceId,
          domainKey,
          stage,
          systemPrompt,
          userTemplate,
          version: 1,
          isActive: true,
          updatedAt: now,
        };
        list.push(saved);
      }
      state.promptTemplatesByUser[auth.user.uid] = list;

      if (workspaceId && state.workspaces[workspaceId]) {
        const ws = state.workspaces[workspaceId];
        ws.promptConfig = {
          ...(ws.promptConfig || {}),
          [stage]: {
            systemPrompt,
            userTemplate,
            version: saved.version,
          },
        };
        ws.updatedAt = now;
      }

      persistPreviewState();
      const ctx = resolvePreviewWorkspaceContext(auth.user.uid, workspaceId, domainKey);
      const resolved = resolveStagePrompt(stage, ctx.promptInput);
      return NextResponse.json({
        template: saved,
        resolved: {
          stage,
          source: resolved.source,
          version: resolved.version,
          systemPrompt: resolved.systemTemplate,
          userTemplate: resolved.userTemplate,
          systemRendered: resolved.systemRendered,
          userRendered: resolved.userRendered,
        },
      });
    }

    if (method === "DELETE") {
      const workspaceId =
        request.nextUrl.searchParams.get("workspaceId") ||
        request.nextUrl.searchParams.get("workspace_id") ||
        null;
      const domainKey = normalizeDomainKey(
        request.nextUrl.searchParams.get("domainKey") ||
          request.nextUrl.searchParams.get("domain_key") ||
          (workspaceId ? state.workspaces[workspaceId]?.domainKey : "general")
      );

      if (workspaceId) {
        const gate = getWorkspaceGate(workspaceId, auth.user.uid, auth.user.email);
        if (!gate || gate.role === "viewer") {
          return NextResponse.json({ detail: "دسترسی بازنشانی پرامپت این فضای کاری را ندارید." }, { status: 403 });
        }
        const ws = state.workspaces[workspaceId];
        if (ws?.promptConfig) {
          const nextConfig = { ...ws.promptConfig };
          delete nextConfig[stage];
          ws.promptConfig = nextConfig;
          ws.updatedAt = new Date().toISOString();
        }
      }

      const list = state.promptTemplatesByUser[auth.user.uid] || [];
      state.promptTemplatesByUser[auth.user.uid] = list.filter((t) => {
        if (t.stage !== stage) return true;
        if (workspaceId) return t.workspaceId !== workspaceId;
        return Boolean(t.workspaceId) || t.domainKey !== domainKey;
      });
      persistPreviewState();
      const ctx = resolvePreviewWorkspaceContext(auth.user.uid, workspaceId, domainKey);
      const resolved = resolveStagePrompt(stage, ctx.promptInput);
      return NextResponse.json({
        reset: true,
        stage,
        resolved: {
          stage,
          source: resolved.source,
          version: resolved.version,
          systemPrompt: resolved.systemTemplate,
          userTemplate: resolved.userTemplate,
          systemRendered: resolved.systemRendered,
          userRendered: resolved.userRendered,
        },
      });
    }
  }

  return null;
}
