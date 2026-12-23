import crypto from "node:crypto";
import JSZip from "jszip";
import { NextRequest, NextResponse } from "next/server";
import { requireFreshPreviewUser, requirePreviewUser } from "@/lib/v2-preview-runtime/auth";
import {
  getPreviewState,
  isPreviewOffline,
  persistPreviewState,
  previewAllowedHosts,
  randomId,
  seedNewUserData,
  sha256Hex,
  validatePreviewEgressUrl,
  type PreviewAccessGrant,
  type PreviewShareLink,
  type PreviewUserSettings,
} from "@/lib/v2-preview-runtime/store";
import type { McpServer } from "@/lib/v2-client";
import type {
  ApiConnection,
  EffectiveModel,
  EgressCategory,
  JobPack,
  RagSettings,
  ReduceMotionMode,
} from "@/lib/types";
import { AUDIT_GENESIS_HASH, computeAuditEntryHash } from "@/lib/vault-crypto/audit-chain";
import { compilePreviewWorkspaceGate, isPreviewGrantInForce } from "@/lib/v2-preview-runtime/access-gate";
import type { SecurityAuditEvent, VaultKeyringRecord } from "@/lib/vault-crypto/types";

const MAX_PACK_ZIP_BYTES = 10 * 1024 * 1024;
const MAX_PACK_UNCOMPRESSED_BYTES = 25 * 1024 * 1024;
const MAX_PACK_FILES = 100;
const MODEL_CATEGORIES: EgressCategory[] = ["local_llm", "cloud_llm", "general"];
const MCP_CATEGORIES: EgressCategory[] = ["mcp", "general"];
const CATEGORIES: EgressCategory[] = ["local_llm", "cloud_llm", "web_import", "mcp", "general"];
const PACK_SCOPES: JobPack["scope"][] = ["redline", "questionnaire", "research", "all"];

function serverCeilingHosts(): string[] {
  return (process.env.ALLOWED_OUTBOUND_HOSTS || "")
    .split(",")
    .map((host) => host.trim())
    .filter(Boolean);
}

function settingsAnswer(s: PreviewUserSettings) {
  return {
    settings: {
      selectedModelsBySlot: { text_gen: s.answerModel },
      modelEndpoints: { text_gen: s.answerEndpoint },
      airGapped: s.airGapped,
      searxUrl: s.searxUrl,
      reduceMotion: s.reduceMotion,
      ragConfig: s.ragConfig,
    },
    egressHosts: s.egressRules,
    serverCeilingHosts: serverCeilingHosts(),
  };
}

/** The same choices as effective_models.py. The preview itself never calls a model, and says so. */
function previewEffectiveModels(s: PreviewUserSettings, showAddresses: boolean): EffectiveModel[] {
  const rag = s.ragConfig ?? {};
  const connection = s.connections.find((c) => c.id === s.answerEndpoint);
  const describe = (role: EffectiveModel["role"], provider: string, modelId = "", baseUrl = ""): EffectiveModel => ({
    role,
    provider,
    modelId,
    baseUrl: showAddresses ? baseUrl : "",
    blockedReason: provider === "none" ? null : "در پیش‌نمایش هیچ مدلی فراخوانی نمی‌شود.",
  });
  const answer = (role: EffectiveModel["role"]) => {
    if (!s.answerEndpoint || !s.answerModel) return describe(role, "none");
    if (s.answerEndpoint === "gemini") return describe(role, "gemini", s.answerModel);
    const address = connection?.enabled ? connection.baseUrl : s.answerEndpoint.startsWith("http") ? s.answerEndpoint : "";
    return address ? describe(role, "openai_compatible", s.answerModel, address) : describe(role, "none");
  };
  const helper = (role: EffectiveModel["role"]) =>
    rag.utilityLlm?.enabled && rag.utilityLlm.modelId
      ? describe(role, rag.utilityLlm.providerKind, rag.utilityLlm.modelId, rag.utilityLlm.baseUrl)
      : answer(role);
  const vision = rag.visionParseLlm;
  const index = s.embeddingIndexes.find((i) => i.status === "active");
  return [
    answer("answer"),
    helper("helper"),
    vision?.enabled ? describe("vision", vision.providerKind, vision.modelId, vision.baseUrl) : describe("vision", "none"),
    index && index.runnerKind !== "local_lexical_fallback"
      ? describe("embedding", index.runnerKind, index.modelId, index.baseUrl)
      : describe("embedding", "none"),
    rag.reranker?.enabled && rag.reranker.providerKind === "external_rerank"
      ? describe("rerank", "openai_compatible", rag.reranker.modelId, rag.reranker.baseUrl)
      : rag.reranker?.enabled && rag.reranker.providerKind === "llm_listwise"
        ? helper("rerank")
        : describe("rerank", "none"),
  ];
}

async function appendAuditEvent(
  event: Pick<SecurityAuditEvent, "ownerId" | "actorUid" | "workspaceId" | "action" | "severity" | "details">
): Promise<SecurityAuditEvent> {
  const state = getPreviewState();
  const list = state.auditEventsByUser[event.ownerId] ?? [];
  const last = list.at(-1);
  const linked = { ...event, prevHash: last?.entryHash ?? AUDIT_GENESIS_HASH };
  const saved: SecurityAuditEvent = {
    ...linked,
    id: randomId("aud"),
    seq: (last?.seq ?? 0) + 1,
    entryHash: await computeAuditEntryHash(linked),
    createdAt: new Date().toISOString(),
  };
  state.auditEventsByUser[event.ownerId] = [...list, saved].slice(-200);
  persistPreviewState();
  return saved;
}

async function handlePreviewSettings(
  request: NextRequest,
  subPath: string,
  method: string,
  user: { uid: string; email: string }
): Promise<Response | null> {
  const state = getPreviewState();
  const s = state.settingsByUser[user.uid];
  const refuse = (detail: string, status: number) => NextResponse.json({ detail }, { status });
  const readBody = async () => (await request.json().catch(() => ({}))) as Record<string, unknown>;

  /** The address when it may be called, else the refusal, in the order that the server checks. */
  const checkAddress = (
    url: string,
    categories: EgressCategory[],
    serverCeilingEnv: string,
    body: Record<string, unknown>
  ): string | Response => {
    const check = validatePreviewEgressUrl(url, {
      allowLoopback: true,
      serverCeilingEnv,
      userAllowlist: previewAllowedHosts(user.uid, categories),
    });
    if (!check.valid || !check.normalized) return refuse(check.error || "نشانی مجاز نیست.", 400);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(new URL(check.normalized).hostname);
    if (!local && isPreviewOffline(user.uid, body.workspaceId, body.airGapped)) {
      return refuse("حالت آفلاین روشن است؛ تنها سرورهای داخلی در دسترس‌اند.", 403);
    }
    return check.normalized.replace(/\/+$/, "");
  };

  if (subPath === "/settings" && method === "GET") return NextResponse.json(settingsAnswer(s));

  if (subPath === "/settings" && method === "PUT") {
    const body = await readBody();
    const models = body.selectedModelsBySlot as { text_gen?: string } | undefined;
    const endpoints = body.modelEndpoints as { text_gen?: string } | undefined;
    if ([models, endpoints].some((slots) => slots && Object.keys(slots).some((slot) => slot !== "text_gen"))) {
      return refuse("تنها مدل پاسخ در این بخش ذخیره می‌شود.", 422);
    }
    const endpoint = endpoints?.text_gen ?? s.answerEndpoint;
    if (endpoint && endpoint !== "gemini" && !endpoint.startsWith("http") && !s.connections.some((c) => c.id === endpoint)) {
      return refuse("اتصال انتخاب‌شده برای این مدل پیدا نشد.", 400);
    }
    s.answerEndpoint = endpoint;
    s.answerModel = models?.text_gen ?? s.answerModel;
    if (typeof body.airGapped === "boolean") s.airGapped = body.airGapped;
    if (typeof body.searxUrl === "string") s.searxUrl = body.searxUrl.trim().slice(0, 500);
    if (["system", "on", "off"].includes(String(body.reduceMotion))) s.reduceMotion = body.reduceMotion as ReduceMotionMode;
    if (body.ragConfig && typeof body.ragConfig === "object") s.ragConfig = body.ragConfig as Partial<RagSettings>;
    persistPreviewState();
    return NextResponse.json({ saved: true, ...settingsAnswer(s) });
  }

  if (subPath === "/settings/effective-models" && method === "GET") {
    const workspaceId = request.nextUrl.searchParams.get("workspaceId");
    const workspace = workspaceId ? state.workspaces[workspaceId] : undefined;
    const gate =
      workspace &&
      compilePreviewWorkspaceGate({
        workspace,
        userId: user.uid,
        userEmail: user.email,
        grants: Object.values(state.grants),
      });
    if (workspaceId && !gate) return refuse("فضای کاری یافت نشد.", 404);
    const ownerId = workspace?.ownerId ?? user.uid;
    return NextResponse.json({
      airGapped: isPreviewOffline(user.uid, workspaceId, false),
      models: previewEffectiveModels(state.settingsByUser[ownerId] ?? s, ownerId === user.uid),
    });
  }

  // ----------------- network rules -----------------
  if (subPath === "/settings/egress-hosts" && method === "GET") {
    return NextResponse.json({ egressHosts: s.egressRules, serverCeilingHosts: serverCeilingHosts() });
  }

  if (subPath === "/settings/egress-hosts" && method === "POST") {
    const body = await readBody();
    const host = String(body.host || "").trim().toLowerCase();
    const metadataHosts = ["169.254.169.254", "169.254.170.2", "metadata.google.internal", "metadata", "100.100.100.200"];
    if (!/^(\*\.)?[a-z0-9.-]{2,200}$/.test(host) || host.includes("..") || metadataHosts.includes(host)) {
      return refuse("الگوی دامنه نامعتبر یا غیرمجاز است (مثال: api.openai.com یا *.example.org).", 400);
    }
    const category = CATEGORIES.find((c) => c === body.category) ?? "general";
    if (s.egressRules.some((rule) => rule.host === host && rule.category === category)) {
      return refuse("این میزبان با همین نوع پیش‌تر ثبت شده است.", 409);
    }
    const rule = {
      id: randomId("egr"),
      host,
      purpose: String(body.purpose || "").slice(0, 200),
      category,
      allowed: body.allowed !== false,
      createdAt: new Date().toISOString(),
    };
    s.egressRules = [...s.egressRules, rule];
    persistPreviewState();
    return NextResponse.json({ egressHost: rule, egressHosts: s.egressRules }, { status: 201 });
  }

  const egressMatch = subPath.match(/^\/settings\/egress-hosts\/([^/]+)$/);
  if (egressMatch) {
    const target = s.egressRules.find((r) => r.id === decodeURIComponent(egressMatch[1]));
    if (!target) return refuse("قانون خروج شبکه یافت نشد.", 404);
    if (method === "PATCH") {
      const body = await readBody();
      if (typeof body.allowed === "boolean") target.allowed = body.allowed;
      if (typeof body.purpose === "string") target.purpose = body.purpose.slice(0, 200);
      persistPreviewState();
      return NextResponse.json({ egressHost: target, egressHosts: s.egressRules });
    }
    if (method === "DELETE") {
      s.egressRules = s.egressRules.filter((r) => r !== target);
      persistPreviewState();
      return NextResponse.json({ deleted: true, egressHosts: s.egressRules });
    }
  }

  // ----------------- job packs -----------------
  if (subPath === "/job-packs" && method === "GET") return NextResponse.json({ jobPacks: s.jobPacks });

  if (subPath === "/job-packs/install" && method === "POST") {
    const file = (await request.formData()).get("file");
    if (!(file instanceof File)) return refuse("فایل ZIP بسته کاری ارسال نشده است.", 400);
    if (file.size > MAX_PACK_ZIP_BYTES) return refuse("حجم فایل بسته کاری بیش از حد مجاز (۱۰ مگابایت) است.", 413);
    let manifest: Record<string, unknown> | null = null;
    try {
      const entries = Object.values((await JSZip.loadAsync(await file.arrayBuffer())).files);
      if (entries.length > MAX_PACK_FILES) return refuse("تعداد فایل‌های درون آرشیو بیش از حد مجاز است.", 400);
      let unpackedBytes = 0;
      for (const entry of entries) {
        if (entry.name.includes("..") || entry.name.startsWith("/") || entry.name.includes("\\")) {
          return refuse("مسیر ناامن در فایل ZIP شناسایی و مسدود شد.", 400);
        }
        if (entry.dir) continue;
        const data = await entry.async("uint8array");
        unpackedBytes += data.byteLength;
        if (unpackedBytes > MAX_PACK_UNCOMPRESSED_BYTES) return refuse("حجم بازشده آرشیو از سقف ۲۵ مگابایت بیشتر است.", 400);
        if (entry.name.endsWith("manifest.json")) manifest ??= JSON.parse(new TextDecoder().decode(data));
      }
    } catch {
      return refuse("فایل ارسالی یک بسته کاری معتبر نیست.", 400);
    }
    const name = String(manifest?.name ?? "").trim();
    if (!manifest || name.length < 2) return refuse("فایل manifest.json با نام بسته در آرشیو یافت نشد.", 400);
    const texts = (value: unknown) => (Array.isArray(value) ? value.filter((v): v is string => typeof v === "string") : []);
    const pack: JobPack = {
      id: randomId("jpk"),
      name: name.slice(0, 200),
      scope: PACK_SCOPES.find((scope) => scope === manifest.scope) ?? "redline",
      version: String(manifest.version || "1.0.0").slice(0, 32),
      description: String(manifest.description || "").slice(0, 2000),
      enabled: true,
      domainKey: typeof manifest.domainKey === "string" ? manifest.domainKey : undefined,
      domains: texts(manifest.domains),
      rules: texts(manifest.rules),
    };
    s.jobPacks = [...s.jobPacks, pack];
    persistPreviewState();
    return NextResponse.json({ jobPack: pack, jobPacks: s.jobPacks }, { status: 201 });
  }

  const packMatch = subPath.match(/^\/job-packs\/([^/]+)(\/export)?$/);
  if (packMatch) {
    const pack = s.jobPacks.find((p) => p.id === decodeURIComponent(packMatch[1]));
    if (!pack) return refuse("بسته کاری یافت نشد.", 404);
    if (packMatch[2] && method === "GET") {
      const { id: _id, enabled: _enabled, ...manifest } = pack;
      const zip = new JSZip();
      zip.file("manifest.json", JSON.stringify(manifest, null, 2));
      return new Response(Buffer.from(await zip.generateAsync({ type: "uint8array" })), {
        headers: {
          "Content-Type": "application/zip",
          "Content-Disposition": `attachment; filename="${pack.id}.zip"`,
        },
      });
    }
    if (method === "PATCH") {
      const body = await readBody();
      if (typeof body.enabled === "boolean") pack.enabled = body.enabled;
      persistPreviewState();
      return NextResponse.json({ jobPack: pack, jobPacks: s.jobPacks });
    }
    if (method === "DELETE") {
      s.jobPacks = s.jobPacks.filter((p) => p !== pack);
      persistPreviewState();
      return NextResponse.json({ deleted: true, jobPacks: s.jobPacks });
    }
  }

  // ----------------- MCP servers -----------------
  if (subPath === "/mcp/servers" && method === "GET") return NextResponse.json({ servers: s.mcpServers });

  if (subPath === "/mcp/servers" && method === "POST") {
    const body = await readBody();
    const name = String(body.name || "").trim().slice(0, 200);
    if (name.length < 2 || !body.url) return refuse("نام و نشانی سرور MCP الزامی است.", 422);
    const url = checkAddress(String(body.url).trim(), MCP_CATEGORIES, "ALLOWED_MCP_HOSTS", body);
    if (typeof url !== "string") return url;
    const server: McpServer = {
      id: randomId("mcp"),
      name,
      url,
      description: String(body.description || "").slice(0, 500),
      enabled: body.enabled !== false,
      hasAuthHeader: Boolean(body.authHeader),
      discoveredTools: [],
      allowedToolNames: [],
      healthStatus: "unknown",
      lastCheckedAt: null,
      lastError: null,
    };
    s.mcpServers = [...s.mcpServers, server];
    persistPreviewState();
    return NextResponse.json({ server, servers: s.mcpServers }, { status: 201 });
  }

  const mcpMatch = subPath.match(/^\/mcp\/servers\/([^/]+)(?:\/(sync-tools|invoke))?$/);
  if (mcpMatch) {
    const server = s.mcpServers.find((m) => m.id === decodeURIComponent(mcpMatch[1]));
    if (!server) return refuse("سرور MCP یافت نشد.", 404);
    // The preview keeps no secrets and cannot hold an MCP session, so it does not pretend to reach the server.
    const notCalled = "در پیش‌نمایش، سرور MCP فراخوانی نمی‌شود.";
    if (mcpMatch[2] === "sync-tools" && method === "POST") {
      Object.assign(server, { healthStatus: "error", lastError: notCalled, lastCheckedAt: new Date().toISOString() });
      persistPreviewState();
      return NextResponse.json({ server, servers: s.mcpServers, ok: false, error: notCalled });
    }
    if (mcpMatch[2] === "invoke" && method === "POST") return refuse(notCalled, 503);
    if (!mcpMatch[2] && method === "PATCH") {
      const body = await readBody();
      if (typeof body.enabled === "boolean") server.enabled = body.enabled;
      if (Array.isArray(body.allowedToolNames)) server.allowedToolNames = body.allowedToolNames.map(String);
      persistPreviewState();
      return NextResponse.json({ server, servers: s.mcpServers });
    }
    if (!mcpMatch[2] && method === "DELETE") {
      s.mcpServers = s.mcpServers.filter((m) => m !== server);
      persistPreviewState();
      return NextResponse.json({ deleted: true, servers: s.mcpServers });
    }
  }

  // ----------------- connections -----------------
  if (subPath === "/connections" && method === "GET") return NextResponse.json({ connections: s.connections });

  if (subPath === "/connections" && method === "POST") {
    const body = await readBody();
    const name = String(body.name || "").trim().slice(0, 200);
    if (!name) return refuse("نام اتصال الزامی است.", 422);
    const baseUrl = checkAddress(String(body.baseUrl || ""), MODEL_CATEGORIES, "ALLOWED_LLM_HOSTS", body);
    if (typeof baseUrl !== "string") return baseUrl;
    const connection: ApiConnection = {
      id: randomId("conn"),
      name,
      kind: body.kind === "ollama" ? "ollama" : "openai-compatible",
      baseUrl,
      status: "untested",
      enabled: body.enabled !== false,
      modelsCount: 0,
    };
    s.connections = [...s.connections, connection];
    persistPreviewState();
    return NextResponse.json({ connection, connections: s.connections }, { status: 201 });
  }

  if (subPath === "/connections/test" && method === "POST") {
    const body = await readBody();
    const baseUrl = checkAddress(String(body.baseUrl || ""), MODEL_CATEGORIES, "ALLOWED_LLM_HOSTS", body);
    if (typeof baseUrl !== "string") return baseUrl;
    const endpoint = body.kind === "ollama" ? `${baseUrl.replace(/\/v1$/, "")}/api/tags` : `${baseUrl}/models`;
    const started = Date.now();
    const result = { ok: false, endpoint, models: [] as string[], modelsCount: 0 };
    try {
      const res = await fetch(endpoint, { redirect: "error", signal: AbortSignal.timeout(8_000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const data = (await res.json()) as { data?: Array<{ id?: string }>; models?: Array<{ name?: string }> };
      const models = [...(data.models ?? []).map((m) => m.name), ...(data.data ?? []).map((m) => m.id)]
        .filter((name): name is string => Boolean(name))
        .slice(0, 50);
      return NextResponse.json({ ...result, ok: true, latencyMs: Date.now() - started, models, modelsCount: models.length });
    } catch (err) {
      const error = err instanceof Error ? err.message : "اتصال به سرور مدل برقرار نشد.";
      return NextResponse.json({ ...result, latencyMs: Date.now() - started, error });
    }
  }

  if (subPath === "/connections/probe-embedding" && method === "POST") {
    return refuse("پیش‌نمایش به هیچ مدلی وصل نمی‌شود. برای سنجش مدل، بک‌اند را اجرا کنید.", 503);
  }

  const connectionMatch = subPath.match(/^\/connections\/([^/]+)$/);
  if (connectionMatch) {
    const target = s.connections.find((c) => c.id === decodeURIComponent(connectionMatch[1]));
    if (!target) return refuse("اتصال یافت نشد.", 404);
    if (method === "PATCH") {
      const body = await readBody();
      if (typeof body.enabled === "boolean") target.enabled = body.enabled;
      if (body.status === "connected" || body.status === "untested" || body.status === "error") target.status = body.status;
      if (typeof body.modelsCount === "number") target.modelsCount = body.modelsCount;
      persistPreviewState();
      return NextResponse.json({ connection: target, connections: s.connections });
    }
    if (method === "DELETE") {
      s.connections = s.connections.filter((c) => c !== target);
      persistPreviewState();
      return NextResponse.json({ deleted: true, connections: s.connections });
    }
  }

  return null;
}

export async function handlePreviewSettingsAccessVaultRoute(
  request: NextRequest,
  subPath: string
): Promise<Response | null> {
  const method = request.method.toUpperCase();
  const state = getPreviewState();

  // ================= SETTINGS, NETWORK RULES, JOB PACKS, MCP, CONNECTIONS =================
  if (/^\/(settings|job-packs|mcp|connections)(\/|$)/.test(subPath)) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    return handlePreviewSettings(request, subPath, method, auth.user);
  }

  // ================= VAULT KEYRING & AUDIT CHAIN =================
  if (subPath === "/vault/keyring" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const saved = state.keyringsByUser[auth.user.uid];
    return NextResponse.json({ keyring: saved?.keyring ?? null, version: saved?.version ?? 0 });
  }

  if (subPath === "/vault/keyring" && method === "PUT") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const { uid } = auth.user;
    const body = (await request.json().catch(() => ({}))) as {
      keyring: VaultKeyringRecord;
      expectedVersion?: number;
      rotate?: boolean;
    };
    const saved = state.keyringsByUser[uid];
    const conflict = NextResponse.json(
      { detail: "کلیددان گاوصندوق در دستگاه دیگری تغییر کرده است. صفحه را تازه کنید و دوباره تلاش کنید." },
      { status: 409 }
    );
    if (saved) {
      if (body.expectedVersion !== saved.version) return conflict;
      const fresh = requireFreshPreviewUser(request);
      if ("error" in fresh) return fresh.error;
      if (saved.keyring.keyVersion !== body.keyring.keyVersion && !body.rotate) return conflict;
    }
    const next = { keyring: body.keyring, version: (saved?.version ?? 0) + 1 };
    state.keyringsByUser[uid] = next;
    await appendAuditEvent({
      ownerId: uid,
      actorUid: uid,
      workspaceId: null,
      action: !saved ? "vault.keyring.created" : body.rotate ? "vault.keyring.rotated" : "vault.keyring.updated",
      severity: body.rotate ? "warning" : "info",
      details: { kdfIterations: body.keyring.iterations, version: next.version },
    });
    return NextResponse.json(next);
  }

  if (subPath === "/vault/audit-events" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    return NextResponse.json({ events: [...(state.auditEventsByUser[auth.user.uid] ?? [])].reverse() });
  }

  if (subPath === "/vault/audit-events" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const event = await appendAuditEvent({
      ownerId: auth.user.uid,
      actorUid: auth.user.uid,
      workspaceId: typeof body.workspaceId === "string" ? body.workspaceId : null,
      action: `client.${String(body.eventType)}`,
      severity: (body.severity || "info") as SecurityAuditEvent["severity"],
      details: { summary: String(body.summary ?? "").slice(0, 600) },
    });
    return NextResponse.json({ event }, { status: 201 });
  }

  const vaultPolicyMatch = subPath.match(/^\/vault\/workspaces\/([^/]+)\/indexing-policy$/);
  if (vaultPolicyMatch && method === "PUT") {
    const fresh = requireFreshPreviewUser(request);
    if ("error" in fresh) return fresh.error;
    const ws = state.workspaces[decodeURIComponent(vaultPolicyMatch[1])];
    if (!ws || ws.ownerId !== fresh.user.uid) {
      return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    }
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (typeof body.vaultEnabled === "boolean") ws.vaultEnabled = body.vaultEnabled;
    ws.vaultServerIndexingOptIn = body.vaultServerIndexingOptIn === true;
    const policy = {
      vaultEnabled: ws.vaultEnabled === true,
      vaultServerIndexingOptIn: ws.vaultServerIndexingOptIn,
    };
    await appendAuditEvent({
      ownerId: fresh.user.uid,
      actorUid: fresh.user.uid,
      workspaceId: ws.id,
      action: "vault.indexing_policy.updated",
      severity: "warning",
      details: { ...policy, qdrantPurgeQueued: false },
    });
    // The preview has no vector store, so there is nothing to purge.
    return NextResponse.json({ workspaceId: ws.id, ...policy, qdrantPurged: false, qdrantPurgeQueued: false });
  }

  // ================= ACCESS CONTROL (RBAC + INCOMING + SHARE LINKS) =================
  if (!subPath.startsWith("/access/")) return null;
  const auth = requirePreviewUser(request);
  if ("error" in auth) return auth.error;
  const me = auth.user;
  const refuse = (detail: string, status: number) => NextResponse.json({ detail }, { status });
  const body = (
    method === "POST" || method === "PATCH" ? await request.json().catch(() => ({})) : {}
  ) as Record<string, unknown>;

  /** The caller's right to manage sharing: the owner, or an admin of the whole workspace. */
  const manageRole = (workspaceId: string): "owner" | "admin" | null => {
    if (state.workspaces[workspaceId]?.ownerId === me.uid) return "owner";
    const isAdmin = Object.values(state.grants).some(
      (g) =>
        g.workspaceId === workspaceId &&
        g.memberUid === me.uid &&
        g.targetType === "workspace" &&
        g.role === "admin" &&
        isPreviewGrantInForce(g)
    );
    return isAdmin ? "admin" : null;
  };
  const isMember = (workspaceId: string, uid: string) =>
    Object.values(state.grants).some(
      (g) =>
        g.workspaceId === workspaceId && g.memberUid === uid && g.effect === "allow" && isPreviewGrantInForce(g)
    );
  const targetLabel = (workspaceId: string, type: unknown, id: unknown): string | null => {
    const ws = state.workspaces[workspaceId];
    if (type === "folder") return ws.folders.find((f) => f.id === id)?.name ?? null;
    if (type === "document") return ws.documents.find((d) => d.id === id)?.title ?? null;
    return id === ws.id ? ws.name : null;
  };
  const expiresIn = (hours: unknown) =>
    typeof hours === "number" && hours > 0 ? new Date(Date.now() + hours * 3_600_000).toISOString() : null;
  const audit = (workspaceId: string, action: string, details: Record<string, unknown>, severity: "info" | "warning" = "info") =>
    appendAuditEvent({
      ownerId: state.workspaces[workspaceId].ownerId,
      actorUid: me.uid,
      workspaceId,
      action,
      severity,
      details,
    });
  const newGrant = (
    workspaceId: string,
    member: { uid: string; email: string; displayName: string },
    fields: Pick<PreviewAccessGrant, "targetType" | "targetId" | "targetLabel" | "role" | "effect" | "status" | "expiresAt">
  ): PreviewAccessGrant => {
    const ws = state.workspaces[workspaceId];
    const owner = state.users[ws.ownerId];
    const previous = Object.values(state.grants).find(
      (g) =>
        g.workspaceId === workspaceId &&
        g.memberUid === member.uid &&
        g.targetType === fields.targetType &&
        g.targetId === fields.targetId
    );
    const grant: PreviewAccessGrant = {
      id: previous?.id ?? randomId("grt"),
      ownerId: ws.ownerId,
      ownerEmail: owner?.email ?? "",
      ownerName: owner?.displayName ?? "",
      invitedByUid: me.uid,
      workspaceId,
      workspaceName: ws.name,
      memberUid: member.uid,
      memberEmail: member.email,
      memberName: member.displayName,
      createdAt: previous?.createdAt ?? new Date().toISOString(),
      ...fields,
    };
    state.grants[grant.id] = grant;
    return grant;
  };
  const publicLink = ({ ownerId: _owner, passwordHash: _hash, ...link }: PreviewShareLink) => link;

  if (subPath === "/access/grants" && method === "GET") {
    const grants = Object.values(state.grants).filter((g) => g.memberUid !== me.uid && manageRole(g.workspaceId));
    return NextResponse.json({ grants });
  }

  if (subPath === "/access/grants/incoming" && method === "GET") {
    const grants = Object.values(state.grants).filter(
      (g) => g.memberUid === me.uid && g.effect === "allow" && g.status !== "declined"
    );
    return NextResponse.json({ grants });
  }

  if (subPath === "/access/grants" && method === "POST") {
    const workspaceId = String(body.workspaceId);
    const role = manageRole(workspaceId);
    if (!role) return refuse("تنها مالک یا مدیر فضای کاری مجاز به مدیریت دسترسی‌هاست.", 403);
    const email = String(body.memberEmail ?? "").trim().toLowerCase();
    const member = Object.values(state.users).find((u) => u.email.toLowerCase() === email);
    if (!member) return refuse("کاربر مورد نظر با این ایمیل در سامانه ثبت نشده است.", 404);
    if (member.id === state.workspaces[workspaceId].ownerId) {
      return refuse("امکان ثبت مجوز برای مالک فضای کاری وجود ندارد.", 400);
    }
    if (role !== "owner" && (member.id === me.uid || body.role === "admin")) {
      return refuse("تنها مالک فضا می‌تواند نقش مدیر را بدهد، تغییر دهد یا لغو کند.", 403);
    }
    const label = targetLabel(workspaceId, body.targetType, body.targetId);
    if (label === null) return refuse("مورد انتخاب‌شده در این فضای کاری یافت نشد.", 404);
    const effect = body.effect === "deny" ? "deny" : "allow";
    const grant = newGrant(
      workspaceId,
      { uid: member.id, email: member.email, displayName: member.displayName },
      {
        targetType: body.targetType as PreviewAccessGrant["targetType"],
        targetId: String(body.targetId),
        targetLabel: label,
        role: body.role as PreviewAccessGrant["role"],
        effect,
        status: effect === "deny" || isMember(workspaceId, member.id) ? "accepted" : "pending",
        expiresAt: expiresIn(body.expiresInHours),
      }
    );
    await audit(workspaceId, "access.grant.created", {
      grantId: grant.id,
      memberUid: member.id,
      targetType: grant.targetType,
      targetId: grant.targetId,
      role: grant.role,
      effect,
    });
    return NextResponse.json({ grant }, { status: 201 });
  }

  const grantRespondMatch = subPath.match(/^\/access\/grants\/([^/]+)\/(accept|decline)$/);
  if (grantRespondMatch && method === "POST") {
    const grant = state.grants[decodeURIComponent(grantRespondMatch[1])];
    if (!grant || grant.memberUid !== me.uid || grant.effect === "deny") return refuse("دعوت‌نامه یافت نشد.", 404);
    if (grant.expiresAt && Date.parse(grant.expiresAt) <= Date.now()) {
      return refuse("مهلت این دعوت‌نامه به پایان رسیده است.", 410);
    }
    grant.status = grantRespondMatch[2] === "accept" ? "accepted" : "declined";
    await audit(grant.workspaceId, `access.grant.${grant.status}`, { grantId: grant.id, role: grant.role });
    return NextResponse.json({ grant });
  }

  const grantMatch = subPath.match(/^\/access\/grants\/([^/]+)$/);
  if (grantMatch && (method === "PATCH" || method === "DELETE")) {
    const grant = state.grants[decodeURIComponent(grantMatch[1])];
    const role = grant ? manageRole(grant.workspaceId) : null;
    if (!grant || !role) return refuse("مجوز دسترسی یافت نشد.", 404);
    if (role !== "owner" && (grant.memberUid === me.uid || grant.role === "admin" || body.role === "admin")) {
      return refuse("تنها مالک فضا می‌تواند نقش مدیر را بدهد، تغییر دهد یا لغو کند.", 403);
    }
    if (method === "DELETE") {
      delete state.grants[grant.id];
      await audit(grant.workspaceId, "access.grant.revoked", { grantId: grant.id, memberUid: grant.memberUid }, "warning");
      return NextResponse.json({ revoked: true, grantId: grant.id });
    }
    if (body.role) grant.role = body.role as PreviewAccessGrant["role"];
    if (body.effect && body.effect !== grant.effect) {
      const joined = isMember(grant.workspaceId, grant.memberUid);
      grant.effect = body.effect as PreviewAccessGrant["effect"];
      grant.status = grant.effect === "deny" || joined ? "accepted" : "pending";
    }
    if (typeof body.expiresInHours === "number") grant.expiresAt = expiresIn(body.expiresInHours);
    await audit(grant.workspaceId, "access.grant.updated", {
      grantId: grant.id,
      memberUid: grant.memberUid,
      role: grant.role,
      effect: grant.effect,
    });
    return NextResponse.json({ grant });
  }

  if (subPath === "/access/share-links" && method === "GET") {
    const links = Object.values(state.shareLinks).filter((l) => !l.revoked && manageRole(l.workspaceId));
    return NextResponse.json({ shareLinks: links.map(publicLink) });
  }

  if (subPath === "/access/share-links" && method === "POST") {
    const workspaceId = String(body.workspaceId);
    if (!manageRole(workspaceId)) return refuse("تنها مالک یا مدیر فضای کاری مجاز به ایجاد لینک اشتراک است.", 403);
    const targetId = String(body.targetId ?? workspaceId);
    if (targetLabel(workspaceId, body.targetType, targetId) === null) {
      return refuse("مورد انتخاب‌شده در این فضای کاری یافت نشد.", 404);
    }
    const token = crypto.randomBytes(32).toString("base64url");
    const tokenHash = sha256Hex(token);
    const password = typeof body.password === "string" ? body.password.trim() : "";
    const link: PreviewShareLink = {
      id: randomId("lnk"),
      ownerId: state.workspaces[workspaceId].ownerId,
      workspaceId,
      targetType: body.targetType as PreviewShareLink["targetType"],
      targetId,
      targetLabel: String(body.targetLabel ?? "لینک اشتراکی"),
      role: body.role === "editor" ? "editor" : "viewer",
      tokenHash,
      tokenPreview: `${token.slice(0, 8)}…`,
      hasPassword: Boolean(password),
      passwordHash: password ? sha256Hex(`${tokenHash}:${password}`) : null,
      maxUses: typeof body.maxUses === "number" ? body.maxUses : 1,
      usedCount: 0,
      expiresAt: expiresIn(body.expiresInHours),
      revoked: false,
      createdAt: new Date().toISOString(),
    };
    state.shareLinks[link.id] = link;
    await audit(workspaceId, "access.link.created", {
      linkId: link.id,
      targetType: link.targetType,
      targetId: link.targetId,
      role: link.role,
    });
    return NextResponse.json({ token, shareLink: publicLink(link) }, { status: 201 });
  }

  if (subPath === "/access/share-links/redeem" && method === "POST") {
    const tokenHash = sha256Hex(String(body.token ?? "").trim());
    const link = Object.values(state.shareLinks).find((l) => l.tokenHash === tokenHash);
    const isDead =
      !link ||
      link.revoked ||
      link.usedCount >= link.maxUses ||
      (link.expiresAt !== null && Date.parse(link.expiresAt) <= Date.now());
    if (isDead) return refuse("لینک اشتراک‌گذاری نامعتبر، منقضی یا قبلاً استفاده شده است.", 410);
    if (link.passwordHash && link.passwordHash !== sha256Hex(`${tokenHash}:${String(body.password ?? "").trim()}`)) {
      return refuse("INVALID_SHARE_PASSWORD: رمز عبور لینک اشتراک‌گذاری لازم یا نادرست است.", 403);
    }
    const held = Object.values(state.grants).find(
      (g) =>
        g.workspaceId === link.workspaceId &&
        g.memberUid === me.uid &&
        g.effect === "allow" &&
        isPreviewGrantInForce(g) &&
        (g.targetType === "workspace" || g.targetId === link.targetId)
    );
    const alreadyMember = link.ownerId === me.uid || held !== undefined;
    let grant = held ?? null;
    if (!alreadyMember) {
      link.usedCount += 1;
      grant = newGrant(link.workspaceId, me, {
        targetType: link.targetType,
        targetId: link.targetId,
        targetLabel: targetLabel(link.workspaceId, link.targetType, link.targetId) ?? link.targetLabel,
        role: link.role,
        effect: "allow",
        status: "accepted",
        expiresAt: null,
      });
      await audit(link.workspaceId, "access.link.redeemed", {
        grantId: grant.id,
        targetType: link.targetType,
        targetId: link.targetId,
        role: link.role,
      });
    }
    return NextResponse.json({
      redeemed: true,
      workspaceId: link.workspaceId,
      targetType: link.targetType,
      targetId: link.targetId,
      role: grant?.role ?? link.role,
      alreadyMember,
      grant,
    });
  }

  const linkMatch = subPath.match(/^\/access\/share-links\/([^/]+)$/);
  if (linkMatch && method === "DELETE") {
    const link = state.shareLinks[decodeURIComponent(linkMatch[1])];
    if (!link || !manageRole(link.workspaceId)) return refuse("لینک اشتراک‌گذاری یافت نشد.", 404);
    link.revoked = true;
    await audit(link.workspaceId, "access.link.revoked", { linkId: link.id }, "warning");
    return NextResponse.json({ revoked: true, shareLink: publicLink(link) });
  }

  return null;
}
