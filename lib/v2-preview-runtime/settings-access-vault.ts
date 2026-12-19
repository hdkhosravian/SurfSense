import crypto from "node:crypto";
import JSZip from "jszip";
import { NextRequest, NextResponse } from "next/server";
import { requireFreshPreviewUser, requirePreviewUser } from "@/lib/v2-preview-runtime/auth";
import {
  getPreviewState,
  persistPreviewState,
  randomId,
  seedNewUserData,
  sha256Hex,
  validatePreviewEgressUrl,
  type PreviewAccessGrant,
  type PreviewShareLink,
} from "@/lib/v2-preview-runtime/store";
import type { ApiConnection, ModelSlot, PersianRagConfig, ReduceMotionMode } from "@/lib/types";
import type { SecurityAuditEvent, VaultKeyringRecord } from "@/lib/vault-crypto/types";

const MAX_PACK_ZIP_BYTES = 10 * 1024 * 1024;
const MAX_PACK_UNCOMPRESSED_BYTES = 25 * 1024 * 1024;
const MAX_PACK_FILES = 100;

async function appendAuditEvent(
  userId: string,
  eventType: SecurityAuditEvent["eventType"],
  severity: SecurityAuditEvent["severity"],
  summary: string
): Promise<SecurityAuditEvent> {
  const state = getPreviewState();
  const list = state.auditEventsByUser[userId] || [];
  const prevHash = list.length > 0 ? list[list.length - 1].eventHash : "GENESIS";
  const createdAt = new Date().toISOString();
  const id = randomId("aud");
  const eventHash = sha256Hex(`${prevHash}|${id}|${eventType}|${severity}|${summary}|${createdAt}`);
  const ev: SecurityAuditEvent = {
    id,
    ownerId: userId,
    eventType,
    severity,
    summary,
    clientTimestampIso: createdAt,
    prevHash,
    eventHash,
  };
  state.auditEventsByUser[userId] = [...list, ev].slice(-200);
  persistPreviewState();
  return ev;
}

export async function handlePreviewSettingsAccessVaultRoute(
  request: NextRequest,
  subPath: string
): Promise<Response | null> {
  const method = request.method.toUpperCase();
  const state = getPreviewState();

  // ================= SETTINGS & 5 MODEL SLOTS =================
  if (subPath === "/settings" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const s = state.settingsByUser[auth.user.uid];
    const serverCeiling = (process.env.ALLOWED_OUTBOUND_HOSTS || "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    return NextResponse.json({
      settings: {
        airGapped: s.airGapped,
        selectedModelsBySlot: s.selectedModelsBySlot,
        searxUrl: s.searxUrl,
        officeSupportEnabled: s.officeSupportEnabled,
        reduceMotion: s.reduceMotion,
        ragConfig: s.ragConfig,
      },
      egressHosts: s.egressRules,
      serverCeilingHosts: serverCeiling,
    });
  }

  if (subPath === "/settings" && method === "PUT") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const s = state.settingsByUser[auth.user.uid];
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (typeof body.airGapped === "boolean") s.airGapped = body.airGapped;
    if (body.selectedModelsBySlot && typeof body.selectedModelsBySlot === "object") {
      s.selectedModelsBySlot = {
        ...s.selectedModelsBySlot,
        ...(body.selectedModelsBySlot as Record<ModelSlot, string>),
      };
    }
    if (typeof body.searxUrl === "string") s.searxUrl = body.searxUrl.trim().slice(0, 500);
    if (typeof body.officeSupportEnabled === "boolean") s.officeSupportEnabled = body.officeSupportEnabled;
    if (body.reduceMotion === "system" || body.reduceMotion === "on" || body.reduceMotion === "off") {
      s.reduceMotion = body.reduceMotion as ReduceMotionMode;
    }
    if (body.ragConfig && typeof body.ragConfig === "object") {
      s.ragConfig = body.ragConfig as PersianRagConfig;
    }
    persistPreviewState();
    return NextResponse.json({
      settings: {
        airGapped: s.airGapped,
        selectedModelsBySlot: s.selectedModelsBySlot,
        searxUrl: s.searxUrl,
        officeSupportEnabled: s.officeSupportEnabled,
        reduceMotion: s.reduceMotion,
        ragConfig: s.ragConfig,
      },
    });
  }

  // ================= EGRESS ALLOWLIST =================
  if (subPath === "/settings/egress-hosts" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const serverCeiling = (process.env.ALLOWED_OUTBOUND_HOSTS || "")
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
    return NextResponse.json({
      egressHosts: state.settingsByUser[auth.user.uid].egressRules,
      serverCeilingHosts: serverCeiling,
    });
  }

  if (subPath === "/settings/egress-hosts" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const host = String(body.host || body.hostPattern || "").trim().toLowerCase();
    const blockedMetadata = new Set([
      "169.254.169.254",
      "169.254.170.2",
      "metadata.google.internal",
      "metadata",
      "100.100.100.200",
    ]);
    if (
      !host ||
      !/^(\*\.)?[a-z0-9.-]{2,200}$/.test(host) ||
      host.includes("..") ||
      blockedMetadata.has(host)
    ) {
      return NextResponse.json(
        { detail: "الگوی دامنه نامعتبر یا غیرمجاز است (مثال: api.openai.com یا *.example.org)." },
        { status: 400 }
      );
    }
    const rule = {
      id: randomId("egr"),
      host,
      purpose: String(body.purpose || "وب و API").slice(0, 120),
      allowed: body.allowed !== false,
      createdAt: new Date().toISOString(),
    };
    const s = state.settingsByUser[auth.user.uid];
    s.egressRules = [...s.egressRules, rule];
    persistPreviewState();
    return NextResponse.json({ egressHost: rule, egressHosts: s.egressRules }, { status: 201 });
  }

  const egressMatch = subPath.match(/^\/settings\/egress-hosts\/([^/]+)$/);
  if (egressMatch) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const id = decodeURIComponent(egressMatch[1]);
    const s = state.settingsByUser[auth.user.uid];
    const target = s.egressRules.find((r) => r.id === id);
    if (!target) return NextResponse.json({ detail: "قانون خروج شبکه یافت نشد." }, { status: 404 });
    if (method === "PATCH") {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      if (typeof body.allowed === "boolean") target.allowed = body.allowed;
      if (typeof body.purpose === "string") target.purpose = body.purpose.slice(0, 120);
      persistPreviewState();
      return NextResponse.json({ egressHost: target, egressHosts: s.egressRules });
    }
    if (method === "DELETE") {
      s.egressRules = s.egressRules.filter((r) => r.id !== id);
      persistPreviewState();
      return NextResponse.json({ deleted: true, egressHosts: s.egressRules });
    }
  }

  // ================= JOB PACKS (REAL ZIP UPLOAD + EXPORT) =================
  if (subPath === "/job-packs" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    return NextResponse.json({ jobPacks: state.settingsByUser[auth.user.uid].jobPacks });
  }

  if (subPath === "/job-packs/install" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const s = state.settingsByUser[auth.user.uid];
    const contentType = (request.headers.get("content-type") || "").toLowerCase();

    let name = "";
    let kind: "word-clauses/1" | "workbook-rows/1" = "word-clauses/1";
    let version = "1.0.0";
    let description = "";
    let manifest: Record<string, unknown> = {};
    let rules: Array<Record<string, unknown>> = [];

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      const file = form.get("file");
      if (!(file instanceof File)) {
        return NextResponse.json({ detail: "فایل ZIP بسته کاری ارسال نشده است." }, { status: 400 });
      }
      if (file.size > MAX_PACK_ZIP_BYTES) {
        return NextResponse.json({ detail: "حجم فایل بسته کاری بیش از حد مجاز (۱۰ مگابایت) است." }, { status: 413 });
      }
      const ab = await file.arrayBuffer();
      const zip = await JSZip.loadAsync(ab);
      const entries = Object.values(zip.files);
      if (entries.length > MAX_PACK_FILES) {
        return NextResponse.json({ detail: "تعداد فایل‌های درون آرشیو بیش از حد مجاز است." }, { status: 400 });
      }
      let totalUncompressed = 0;
      for (const entry of entries) {
        if (entry.name.includes("..") || entry.name.startsWith("/") || entry.name.includes("\\")) {
          return NextResponse.json({ detail: "مسیر ناامن در فایل ZIP شناسایی و مسدود شد." }, { status: 400 });
        }
        if (!entry.dir) {
          const data = await entry.async("uint8array");
          totalUncompressed += data.byteLength;
          if (totalUncompressed > MAX_PACK_UNCOMPRESSED_BYTES) {
            return NextResponse.json({ detail: "حجم بازشده آرشیو بیش از حد مجاز امنیتی است (Zip-Bomb)." }, { status: 400 });
          }
        }
      }
      const manifestEntry =
        zip.file("manifest.json") ||
        entries.find((e) => !e.dir && e.name.endsWith("/manifest.json"));
      if (manifestEntry) {
        manifest = JSON.parse(await manifestEntry.async("string")) as Record<string, unknown>;
      }
      const rulesEntry =
        zip.file("rules.json") || entries.find((e) => !e.dir && e.name.endsWith("/rules.json"));
      if (rulesEntry) {
        const parsedRules = JSON.parse(await rulesEntry.async("string"));
        if (Array.isArray(parsedRules)) rules = parsedRules as Array<Record<string, unknown>>;
      }
      name = String(manifest.name || file.name.replace(/\.zip$/i, "")).slice(0, 160);
      kind = manifest.kind === "workbook-rows/1" ? "workbook-rows/1" : "word-clauses/1";
      version = String(manifest.version || "1.0.0").slice(0, 32);
      description = String(manifest.description || `نصب‌شده از بسته ${file.name}`).slice(0, 600);
    } else {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      name = String(body.name || "").trim().slice(0, 160);
      if (!name) return NextResponse.json({ detail: "نام بسته کاری الزامی است." }, { status: 400 });
      kind = body.kind === "workbook-rows/1" ? "workbook-rows/1" : "word-clauses/1";
      version = String(body.version || "1.0.0").slice(0, 32);
      description = String(body.description || "بسته کاری سفارشی").slice(0, 600);
      manifest = { name, kind, version, description };
      rules = Array.isArray(body.rules)
        ? (body.rules as Array<Record<string, unknown>>)
        : [
            {
              id: randomId("rule"),
              title: `قاعده اصلی ${name}`,
              severity: "متوسط",
              guidance: description,
            },
          ];
    }

    const pack = {
      id: randomId("jp"),
      name,
      kind,
      version,
      description,
      installedAt: new Date().toISOString(),
      builtIn: false,
      enabled: true,
      manifest,
      rules,
    };
    s.jobPacks = [pack, ...s.jobPacks];
    persistPreviewState();
    return NextResponse.json({ jobPack: pack, jobPacks: s.jobPacks }, { status: 201 });
  }

  const jobPackExportMatch = subPath.match(/^\/job-packs\/([^/]+)\/export$/);
  if (jobPackExportMatch && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const id = decodeURIComponent(jobPackExportMatch[1]);
    const pack = state.settingsByUser[auth.user.uid].jobPacks.find((p) => p.id === id);
    if (!pack) return NextResponse.json({ detail: "بسته کاری یافت نشد." }, { status: 404 });
    const zip = new JSZip();
    zip.file("manifest.json", JSON.stringify({ name: pack.name, kind: pack.kind, version: pack.version, description: pack.description }, null, 2));
    zip.file("rules.json", JSON.stringify(pack.rules, null, 2));
    const buf = await zip.generateAsync({ type: "uint8array" });
    return new Response(Buffer.from(buf), {
      headers: {
        "Content-Type": "application/zip",
        "Content-Disposition": `attachment; filename="${pack.id}.zip"`,
        "Cache-Control": "no-store",
      },
    });
  }

  const jobPackMatch = subPath.match(/^\/job-packs\/([^/]+)$/);
  if (jobPackMatch) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const id = decodeURIComponent(jobPackMatch[1]);
    const s = state.settingsByUser[auth.user.uid];
    const pack = s.jobPacks.find((p) => p.id === id);
    if (!pack) return NextResponse.json({ detail: "بسته کاری یافت نشد." }, { status: 404 });
    if (method === "PATCH") {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      if (typeof body.enabled === "boolean") pack.enabled = body.enabled;
      if (typeof body.name === "string" && body.name.trim()) pack.name = body.name.trim().slice(0, 160);
      persistPreviewState();
      return NextResponse.json({ jobPack: pack, jobPacks: s.jobPacks });
    }
    if (method === "DELETE") {
      s.jobPacks = s.jobPacks.filter((p) => p.id !== id);
      persistPreviewState();
      return NextResponse.json({ deleted: true, jobPacks: s.jobPacks });
    }
  }

  // ================= MCP SERVERS (REAL JSON-RPC 2.0 + SSRF GUARD) =================
  if (subPath === "/mcp/servers" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    return NextResponse.json({ servers: state.settingsByUser[auth.user.uid].mcpServers });
  }

  if (subPath === "/mcp/servers" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const s = state.settingsByUser[auth.user.uid];
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const name = String(body.name || "").trim().slice(0, 140);
    const url = String(body.url || "").trim();
    const description = String(body.description || "").trim().slice(0, 500);
    if (!name || !url) {
      return NextResponse.json({ detail: "نام و نشانی سرور MCP الزامی است." }, { status: 400 });
    }
    const allowedHosts = s.egressRules.filter((r) => r.allowed).map((r) => r.host);
    const check = validatePreviewEgressUrl(url, {
      allowLoopback: true,
      serverCeilingEnv: "ALLOWED_MCP_HOSTS",
      userAllowlist: allowedHosts.length > 0 ? allowedHosts : null,
    });
    if (!check.valid || !check.normalized) {
      return NextResponse.json({ detail: check.error || "نشانی MCP توسط گارد SSRF رد شد." }, { status: 400 });
    }
    const server = {
      id: randomId("mcp"),
      name,
      description: description || "سرور ابزار خارجی MCP (JSON-RPC 2.0)",
      transport: "streamable-http",
      url: check.normalized,
      enabled: body.enabled !== false,
      verified: false,
      status: "untested",
      discoveredTools: [],
      lastSyncedAt: null,
      lastError: null,
    };
    s.mcpServers = [...s.mcpServers, server];
    persistPreviewState();
    return NextResponse.json({ server, servers: s.mcpServers }, { status: 201 });
  }

  const mcpActionMatch = subPath.match(/^\/mcp\/servers\/([^/]+)\/(sync-tools|invoke)$/);
  if (mcpActionMatch && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const s = state.settingsByUser[auth.user.uid];
    const id = decodeURIComponent(mcpActionMatch[1]);
    const action = mcpActionMatch[2];
    const srv = s.mcpServers.find((m) => m.id === id);
    if (!srv) return NextResponse.json({ detail: "سرور MCP یافت نشد." }, { status: 404 });

    const allowedHosts = s.egressRules.filter((r) => r.allowed).map((r) => r.host);
    const check = validatePreviewEgressUrl(srv.url, {
      allowLoopback: true,
      serverCeilingEnv: "ALLOWED_MCP_HOSTS",
      userAllowlist: allowedHosts.length > 0 ? allowedHosts : null,
    });
    if (!check.valid || !check.normalized) {
      return NextResponse.json({ detail: check.error || "نشانی سرور MCP مجاز نیست." }, { status: 403 });
    }

    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const rpcMethod = action === "sync-tools" ? "tools/list" : "tools/call";
    const rpcParams =
      action === "sync-tools"
        ? {}
        : { name: String(body.toolName || body.tool_name || ""), arguments: body.arguments || {} };

    try {
      const rpcRes = await fetch(check.normalized, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ jsonrpc: "2.0", id: randomId("rpc"), method: rpcMethod, params: rpcParams }),
        signal: AbortSignal.timeout(8_000),
      });
      if (!rpcRes.ok) throw new Error(`HTTP ${rpcRes.status}`);
      const json = (await rpcRes.json()) as { result?: Record<string, unknown>; error?: { message?: string } };
      if (json.error) throw new Error(json.error.message || "MCP JSON-RPC error");

      if (action === "sync-tools") {
        const tools = Array.isArray(json.result?.tools)
          ? (json.result?.tools as Array<{ name: string; description?: string; inputSchema?: Record<string, unknown> }>)
          : [];
        srv.discoveredTools = tools;
        srv.verified = true;
        srv.status = "connected";
        srv.lastSyncedAt = new Date().toISOString();
        srv.lastError = null;
        persistPreviewState();
        await appendAuditEvent(auth.user.uid, "access_granted", "info", `همگام‌سازی ابزارهای MCP «${srv.name}» (${tools.length} ابزار).`);
        return NextResponse.json({ server: srv, tools });
      }
      await appendAuditEvent(auth.user.uid, "access_granted", "info", `فراخوانی ابزار MCP «${rpcParams.name}» روی «${srv.name}».`);
      return NextResponse.json({ ok: true, result: json.result });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "خطای اتصال به سرور MCP";
      srv.status = "error";
      srv.lastError = msg;
      persistPreviewState();
      return NextResponse.json(
        {
          detail: `اتصال واقعی JSON-RPC به «${srv.url}» برقرار نشد: ${msg}`,
          server: srv,
        },
        { status: 502 }
      );
    }
  }

  const mcpMatch = subPath.match(/^\/mcp\/servers\/([^/]+)$/);
  if (mcpMatch) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const s = state.settingsByUser[auth.user.uid];
    const id = decodeURIComponent(mcpMatch[1]);
    const srv = s.mcpServers.find((m) => m.id === id);
    if (!srv) return NextResponse.json({ detail: "سرور MCP یافت نشد." }, { status: 404 });
    if (method === "PATCH") {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      if (typeof body.enabled === "boolean") srv.enabled = body.enabled;
      if (typeof body.name === "string" && body.name.trim()) srv.name = body.name.trim().slice(0, 140);
      persistPreviewState();
      return NextResponse.json({ server: srv, servers: s.mcpServers });
    }
    if (method === "DELETE") {
      s.mcpServers = s.mcpServers.filter((m) => m.id !== id);
      persistPreviewState();
      return NextResponse.json({ deleted: true, servers: s.mcpServers });
    }
  }

  // ================= CONNECTIONS & EMBED PROBE =================
  if (subPath === "/connections" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    return NextResponse.json({ connections: state.settingsByUser[auth.user.uid].connections });
  }

  if (subPath === "/connections" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const conn: ApiConnection = {
      id: randomId("conn"),
      name: String(body.name || "اتصال جدید").slice(0, 120),
      kind: (body.kind as ApiConnection["kind"]) || "openai-compatible",
      baseUrl: String(body.baseUrl || body.base_url || "").trim(),
      status: "untested",
      enabled: body.enabled !== false,
      modelsCount: Number(body.modelsCount || 0),
    };
    const s = state.settingsByUser[auth.user.uid];
    s.connections = [...s.connections, conn];
    persistPreviewState();
    return NextResponse.json({ connection: conn, connections: s.connections }, { status: 201 });
  }

  if (subPath === "/connections/test" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const s = state.settingsByUser[auth.user.uid];
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const baseUrl = String(body.baseUrl || body.base_url || "").trim().replace(/\/+$/, "");
    const kind = String(body.kind || "openai-compatible").toLowerCase();
    const apiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
    const airGapped = Boolean(body.airGapped ?? body.air_gapped ?? s?.airGapped);

    if (!baseUrl) {
      return NextResponse.json({ ok: false, status: "error", modelsCount: 0, latencyMs: 0, error: "نشانی نقطه پایانی وارد نشده است." }, { status: 400 });
    }

    const allowedHosts = s?.egressRules.filter((r) => r.allowed).map((r) => r.host) || null;
    const check = validatePreviewEgressUrl(baseUrl, {
      allowLoopback: true,
      serverCeilingEnv: "ALLOWED_OUTBOUND_HOSTS",
      userAllowlist: airGapped ? null : allowedHosts,
    });
    if (!check.valid || !check.normalized) {
      return NextResponse.json({ ok: false, status: "error", modelsCount: 0, latencyMs: 0, error: check.error || "نشانی غیرمجاز است." }, { status: 400 });
    }

    let parsedHost = "";
    try {
      parsedHost = new URL(check.normalized).hostname.toLowerCase();
    } catch {
      return NextResponse.json({ ok: false, status: "error", modelsCount: 0, latencyMs: 0, error: "نشانی نامعتبر است." }, { status: 400 });
    }
    const isLocalHost = parsedHost === "localhost" || parsedHost === "127.0.0.1" || parsedHost === "::1";
    if (airGapped && !isLocalHost) {
      return NextResponse.json(
        { ok: false, status: "error", modelsCount: 0, latencyMs: 0, error: "در حالت ایزوله (Air-Gapped) فقط نقاط پایانی محلی (localhost) مجاز هستند." },
        { status: 403 }
      );
    }

    const probeUrl = kind.includes("ollama")
      ? `${check.normalized.replace(/\/v1$/, "")}/api/tags`
      : check.normalized.endsWith("/models")
        ? check.normalized
        : `${check.normalized}/models`;
    const headers: Record<string, string> = { Accept: "application/json" };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

    const started = Date.now();
    try {
      const res = await fetch(probeUrl, {
        method: "GET",
        headers,
        signal: AbortSignal.timeout(8_000),
      });
      const latencyMs = Date.now() - started;
      if (!res.ok) {
        return NextResponse.json({
          ok: false,
          status: "error",
          modelsCount: 0,
          latencyMs,
          error: `پاسخ ناموفق از سرور مدل (HTTP ${res.status}).`,
        });
      }
      const data = (await res.json().catch(() => ({}))) as {
        data?: unknown[];
        models?: unknown[];
      };
      const models = Array.isArray(data.data)
        ? data.data
        : Array.isArray(data.models)
          ? data.models
          : [];
      return NextResponse.json({
        ok: true,
        status: "connected",
        modelsCount: models.length,
        latencyMs,
      });
    } catch (err) {
      const latencyMs = Date.now() - started;
      const msg = err instanceof Error ? err.message : "اتصال به سرور مدل برقرار نشد.";
      return NextResponse.json({
        ok: false,
        status: "error",
        modelsCount: 0,
        latencyMs,
        error: `خطای اتصال واقعی به ${probeUrl}: ${msg}`,
      });
    }
  }

  const connMatch = subPath.match(/^\/connections\/([^/]+)$/);
  if (connMatch) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const id = decodeURIComponent(connMatch[1]);
    const s = state.settingsByUser[auth.user.uid];
    if (method === "PATCH") {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      const target = s.connections.find((c) => c.id === id);
      if (!target) return NextResponse.json({ detail: "اتصال یافت نشد." }, { status: 404 });
      if (typeof body.enabled === "boolean") target.enabled = body.enabled;
      if (body.status === "connected" || body.status === "untested" || body.status === "error") {
        target.status = body.status;
      }
      persistPreviewState();
      return NextResponse.json({ connection: target, connections: s.connections });
    }
    if (method === "DELETE") {
      s.connections = s.connections.filter((c) => c.id !== id);
      persistPreviewState();
      return NextResponse.json({ deleted: true, connections: s.connections });
    }
  }

  if (subPath === "/connections/probe-embedding" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const s = state.settingsByUser[auth.user.uid];
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const baseUrl = String(body.baseUrl || body.base_url || "").trim().replace(/\/+$/, "");
    const modelId = String(body.modelId || body.model || "bge-m3").trim();
    const apiKey = typeof body.apiKey === "string" ? body.apiKey.trim() : "";
    const kind = String(body.kind || "").toLowerCase();
    const airGapped = Boolean(body.airGapped ?? body.air_gapped ?? s?.airGapped);

    if (!baseUrl) {
      return NextResponse.json(
        { ok: false, error: "نشانی نقطه پایانی برداری‌سازی (Embedding Base URL) الزامی است." },
        { status: 400 }
      );
    }

    const allowedHosts = s?.egressRules.filter((r) => r.allowed).map((r) => r.host) || null;
    const check = validatePreviewEgressUrl(baseUrl, {
      allowLoopback: true,
      serverCeilingEnv: "ALLOWED_OUTBOUND_HOSTS",
      userAllowlist: airGapped ? null : allowedHosts,
    });
    if (!check.valid || !check.normalized) {
      return NextResponse.json({ ok: false, error: check.error || "نشانی غیرمجاز است." }, { status: 400 });
    }

    let parsedHost = "";
    try {
      parsedHost = new URL(check.normalized).hostname.toLowerCase();
    } catch {
      return NextResponse.json({ ok: false, error: "نشانی نامعتبر است." }, { status: 400 });
    }
    const isLocalHost = parsedHost === "localhost" || parsedHost === "127.0.0.1" || parsedHost === "::1";
    if (airGapped && !isLocalHost) {
      return NextResponse.json(
        { ok: false, error: "در حالت ایزوله (Air-Gapped) فقط نقاط پایانی محلی (localhost) مجاز هستند." },
        { status: 403 }
      );
    }

    const isOllama = kind.includes("ollama") || check.normalized.includes(":11434");
    const probeUrl = isOllama
      ? `${check.normalized.replace(/\/v1$/, "")}/api/embed`
      : check.normalized.endsWith("/embeddings")
        ? check.normalized
        : `${check.normalized}/embeddings`;
    const headers: Record<string, string> = {
      "Content-Type": "application/json",
      Accept: "application/json",
    };
    if (apiKey) headers.Authorization = `Bearer ${apiKey}`;

    const sampleInputs = [
      "تحلیل قرارداد و ارزیابی ریسک حقوقی اسناد سازمانی",
      "بررسی بندهای حقوقی و ریسک قراردادهای تجاری",
    ];
    const started = Date.now();
    try {
      const res = await fetch(probeUrl, {
        method: "POST",
        headers,
        body: JSON.stringify({ model: modelId, input: sampleInputs }),
        signal: AbortSignal.timeout(10_000),
      });
      const latencyMs = Date.now() - started;
      if (!res.ok) {
        return NextResponse.json(
          { ok: false, latencyMs, error: `سرور برداری‌سازی خطای HTTP ${res.status} برگرداند.` },
          { status: 502 }
        );
      }
      const data = (await res.json()) as {
        data?: Array<{ embedding?: number[] }>;
        embeddings?: number[][];
        embedding?: number[];
      };
      const vectors: number[][] = Array.isArray(data.data)
        ? data.data.map((item) => item.embedding || []).filter((v) => v.length > 0)
        : Array.isArray(data.embeddings)
          ? data.embeddings.filter((v) => Array.isArray(v) && v.length > 0)
          : Array.isArray(data.embedding)
            ? [data.embedding]
            : [];
      if (vectors.length === 0) {
        return NextResponse.json(
          { ok: false, latencyMs, error: "پاسخ نقطه پایانی فاقد بردار عددی معتبر بود." },
          { status: 502 }
        );
      }
      const dims = vectors[0].length;
      let cosineSimilarity: number | undefined;
      if (vectors.length >= 2 && vectors[0].length === vectors[1].length) {
        let dot = 0;
        let normA = 0;
        let normB = 0;
        for (let i = 0; i < dims; i++) {
          dot += vectors[0][i] * vectors[1][i];
          normA += vectors[0][i] * vectors[0][i];
          normB += vectors[1][i] * vectors[1][i];
        }
        if (normA > 0 && normB > 0) {
          cosineSimilarity = Number((dot / (Math.sqrt(normA) * Math.sqrt(normB))).toFixed(4));
        }
      }
      return NextResponse.json({
        ok: true,
        dimensions: dims,
        actualDimensions: dims,
        latencyMs,
        cosineSimilarity,
        modelId,
        message: `نقطه پایانی برداری‌سازی با ابعاد واقعی ${dims} و تأخیر ${latencyMs}ms تأیید شد.`,
      });
    } catch (err) {
      const latencyMs = Date.now() - started;
      const msg = err instanceof Error ? err.message : "خطا در برقراری ارتباط با سرویس برداری‌سازی";
      return NextResponse.json(
        { ok: false, latencyMs, error: `اتصال واقعی به ${probeUrl} ناموفق بود: ${msg}` },
        { status: 502 }
      );
    }
  }

  // ================= VAULT KEYRING & AUDIT CHAIN =================
  if (subPath === "/vault/keyring" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    return NextResponse.json({ keyring: state.keyringsByUser[auth.user.uid] || null });
  }

  if (subPath === "/vault/keyring" && method === "PUT") {
    const hasExisting = Boolean(state.keyringsByUser[requirePreviewUser(request) instanceof Object ? "" : ""]);
    void hasExisting;
    const baseAuth = requirePreviewUser(request);
    if ("error" in baseAuth) return baseAuth.error;
    const existing = state.keyringsByUser[baseAuth.user.uid];
    if (existing) {
      const fresh = requireFreshPreviewUser(request);
      if ("error" in fresh) return fresh.error;
    }
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const keyring = (body.keyring || body) as VaultKeyringRecord;
    state.keyringsByUser[baseAuth.user.uid] = keyring;
    persistPreviewState();
    return NextResponse.json({ keyring });
  }

  if (subPath === "/vault/audit-events" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    return NextResponse.json({ events: state.auditEventsByUser[auth.user.uid] || [] });
  }

  if (subPath === "/vault/audit-events" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const ev = await appendAuditEvent(
      auth.user.uid,
      (body.eventType || body.event_type || "sign_in") as SecurityAuditEvent["eventType"],
      (body.severity || "info") as SecurityAuditEvent["severity"],
      String(body.summary || "رویداد امنیتی ثبت شد.").slice(0, 500)
    );
    return NextResponse.json({ event: ev }, { status: 201 });
  }

  const vaultPolicyMatch = subPath.match(/^\/vault\/workspaces\/([^/]+)\/indexing-policy$/);
  if (vaultPolicyMatch && method === "PUT") {
    const fresh = requireFreshPreviewUser(request);
    if ("error" in fresh) return fresh.error;
    const wsId = decodeURIComponent(vaultPolicyMatch[1]);
    const ws = state.workspaces[wsId];
    if (!ws || ws.ownerId !== fresh.user.uid) {
      return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    }
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (typeof body.vaultServerIndexingOptIn === "boolean") {
      ws.vaultServerIndexingOptIn = body.vaultServerIndexingOptIn;
    }
    if (typeof body.piiRedactionMode === "string") {
      ws.piiRedactionMode = body.piiRedactionMode;
    }
    persistPreviewState();
    await appendAuditEvent(
      fresh.user.uid,
      "access_role_changed",
      "warning",
      `به‌روزرسانی سیاست نمایه‌سازی سرور برای «${ws.name}».`
    );
    return NextResponse.json({ workspace: ws });
  }

  // ================= ACCESS CONTROL (RBAC + INCOMING + SHARE LINKS) =================
  if (subPath === "/access/grants" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const grants = Object.values(state.grants).filter((g) => g.ownerId === auth.user.uid);
    return NextResponse.json({ grants });
  }

  if (subPath === "/access/grants/incoming" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const emailLower = auth.user.email.toLowerCase();
    const incoming = Object.values(state.grants).filter(
      (g) =>
        g.status !== "revoked" &&
        (g.memberUid === auth.user.uid || g.memberEmail.toLowerCase() === emailLower)
    );
    return NextResponse.json({ grants: incoming });
  }

  if (subPath === "/access/grants/resolve-member" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const email = (request.nextUrl.searchParams.get("email") || "").trim().toLowerCase();
    const found = Object.values(state.users).find((u) => u.email.toLowerCase() === email);
    return NextResponse.json({
      found: Boolean(found),
      user: found ? { uid: found.id, email: found.email, displayName: found.displayName } : null,
    });
  }

  if (subPath === "/access/grants" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const memberEmail = String(body.memberEmail || body.member_email || "").trim().toLowerCase();
    if (!memberEmail.includes("@")) {
      return NextResponse.json({ detail: "ایمیل همکار نامعتبر است." }, { status: 400 });
    }
    const targetWsId = (body.workspaceId || body.workspace_id || null) as string | null;
    if (targetWsId) {
      const ws = state.workspaces[targetWsId];
      if (!ws) {
        return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
      }
      const isAdmin =
        ws.ownerId === auth.user.uid ||
        Object.values(state.grants).some(
          (g) =>
            g.status === "accepted" &&
            g.effect === "allow" &&
            g.role === "admin" &&
            g.workspaceId === targetWsId &&
            (g.memberUid === auth.user.uid ||
              g.memberEmail.toLowerCase() === auth.user.email.toLowerCase())
        );
      if (!isAdmin) {
        return NextResponse.json(
          { detail: "تنها مالک یا مدیر فضای کاری مجاز به مدیریت دسترسی‌هاست." },
          { status: 403 }
        );
      }
    }
    const existingMember = Object.values(state.users).find((u) => u.email.toLowerCase() === memberEmail);
    const now = new Date().toISOString();
    const effect = body.effect === "deny" ? "deny" : "allow";
    const grant: PreviewAccessGrant = {
      id: randomId("grt"),
      ownerId: auth.user.uid,
      ownerEmail: auth.user.email,
      ownerName: auth.user.displayName,
      invitedByUid: auth.user.uid,
      memberUid: existingMember?.id || null,
      memberEmail,
      memberName: String(body.memberName || existingMember?.displayName || memberEmail.split("@")[0]),
      containerType: body.containerType === "global_library" ? "global_library" : "workspace",
      workspaceId: targetWsId,
      targetType: (body.targetType || body.target_type || "workspace") as PreviewAccessGrant["targetType"],
      targetId: String(body.targetId || body.target_id || targetWsId || "main"),
      targetLabel: String(body.targetLabel || body.target_label || "منبع اشتراکی"),
      role: (body.role === "admin" || body.role === "editor" ? body.role : "viewer"),
      effect,
      status: effect === "deny" ? "accepted" : "pending",
      wrappedSharedDek: (body.wrappedSharedDek as string | null) || null,
      createdAt: now,
      updatedAt: now,
    };
    state.grants[grant.id] = grant;
    persistPreviewState();
    await appendAuditEvent(
      auth.user.uid,
      "access_granted",
      "info",
      `اعطای دسترسی «${grant.role}» به ${memberEmail} برای «${grant.targetLabel}».`
    );
    return NextResponse.json({ grant }, { status: 201 });
  }

  const grantRespondMatch = subPath.match(/^\/access\/grants\/([^/]+)\/(accept|decline)$/);
  if (grantRespondMatch && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const id = decodeURIComponent(grantRespondMatch[1]);
    const action = grantRespondMatch[2];
    const grant = state.grants[id];
    if (!grant) return NextResponse.json({ detail: "دعوت‌نامه یافت نشد." }, { status: 404 });
    if (grant.memberUid !== auth.user.uid && grant.memberEmail.toLowerCase() !== auth.user.email.toLowerCase()) {
      return NextResponse.json({ detail: "این دعوت‌نامه متعلق به حساب شما نیست." }, { status: 403 });
    }
    grant.memberUid = auth.user.uid;
    grant.status = action === "accept" ? "accepted" : "declined";
    grant.updatedAt = new Date().toISOString();
    persistPreviewState();
    return NextResponse.json({ grant });
  }

  const grantMatch = subPath.match(/^\/access\/grants\/([^/]+)$/);
  if (grantMatch) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const id = decodeURIComponent(grantMatch[1]);
    const grant = state.grants[id];
    if (!grant || grant.ownerId !== auth.user.uid) {
      return NextResponse.json({ detail: "دسترسی یافت نشد." }, { status: 404 });
    }
    if (method === "PATCH") {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      if (body.role === "viewer" || body.role === "editor" || body.role === "admin") {
        grant.role = body.role;
      }
      grant.updatedAt = new Date().toISOString();
      persistPreviewState();
      return NextResponse.json({ grant });
    }
    if (method === "DELETE") {
      delete state.grants[id];
      persistPreviewState();
      await appendAuditEvent(
        auth.user.uid,
        "access_revoked",
        "warning",
        `لغو دسترسی ${grant.memberEmail} از «${grant.targetLabel}».`
      );
      return NextResponse.json({ revoked: true, grantId: id });
    }
  }

  if (subPath === "/access/share-links" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const links = Object.values(state.shareLinks).filter((l) => l.ownerId === auth.user.uid);
    return NextResponse.json({ shareLinks: links });
  }

  if (subPath === "/access/share-links" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const targetWsId = (body.workspaceId || body.workspace_id || null) as string | null;
    if (targetWsId) {
      const ws = state.workspaces[targetWsId];
      if (!ws) {
        return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
      }
      const isAdmin =
        ws.ownerId === auth.user.uid ||
        Object.values(state.grants).some(
          (g) =>
            g.status === "accepted" &&
            g.effect === "allow" &&
            g.role === "admin" &&
            g.workspaceId === targetWsId &&
            (g.memberUid === auth.user.uid ||
              g.memberEmail.toLowerCase() === auth.user.email.toLowerCase())
        );
      if (!isAdmin) {
        return NextResponse.json(
          { detail: "تنها مالک یا مدیر فضای کاری مجاز به ایجاد لینک اشتراک است." },
          { status: 403 }
        );
      }
    }
    const rawToken = `lnz_${crypto.randomBytes(18).toString("base64url")}`;
    const password = typeof body.password === "string" && body.password.trim() ? body.password.trim() : null;
    const link: PreviewShareLink = {
      id: randomId("lnk"),
      ownerId: auth.user.uid,
      ownerName: auth.user.displayName,
      ownerEmail: auth.user.email,
      containerType: body.containerType === "global_library" ? "global_library" : "workspace",
      workspaceId: targetWsId,
      targetType: (body.targetType || body.target_type || "workspace") as PreviewShareLink["targetType"],
      targetId: String(body.targetId || body.target_id || targetWsId || "main"),
      targetLabel: String(body.targetLabel || body.target_label || "لینک اشتراکی"),
      role: body.role === "editor" ? "editor" : "viewer",
      tokenHash: sha256Hex(rawToken),
      tokenPreview: `${rawToken.slice(0, 10)}...`,
      hasPassword: Boolean(password),
      passwordHash: password ? sha256Hex(password) : null,
      maxUses: typeof body.maxUses === "number" ? body.maxUses : null,
      useCount: 0,
      expiresAt: typeof body.expiresAt === "string" ? body.expiresAt : null,
      isRevoked: false,
      createdAt: new Date().toISOString(),
    };
    state.shareLinks[link.id] = link;
    persistPreviewState();
    return NextResponse.json({ shareLink: link, rawToken }, { status: 201 });
  }

  if (subPath === "/access/share-links/redeem" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const token = String(body.token || "").trim();
    const password = String(body.password || "").trim();
    const hash = sha256Hex(token);
    const link = Object.values(state.shareLinks).find((l) => l.tokenHash === hash);
    if (!link || link.isRevoked) {
      return NextResponse.json({ detail: "لینک اشتراک‌گذاری نامعتبر یا باطل شده است." }, { status: 404 });
    }
    if (link.expiresAt && new Date(link.expiresAt).getTime() < Date.now()) {
      return NextResponse.json({ detail: "مهلت استفاده از این لینک به پایان رسیده است." }, { status: 410 });
    }
    if (link.maxUses !== null && link.useCount >= link.maxUses) {
      return NextResponse.json({ detail: "سقف تعداد استفاده این لینک تکمیل شده است." }, { status: 410 });
    }
    if (link.hasPassword && link.passwordHash !== sha256Hex(password)) {
      return NextResponse.json({ detail: "گذرواژه لینک اشتراک نادرست است." }, { status: 403 });
    }
    link.useCount += 1;
    const now = new Date().toISOString();
    const grant: PreviewAccessGrant = {
      id: randomId("grt"),
      ownerId: link.ownerId,
      ownerEmail: link.ownerEmail,
      ownerName: link.ownerName,
      invitedByUid: link.ownerId,
      memberUid: auth.user.uid,
      memberEmail: auth.user.email,
      memberName: auth.user.displayName,
      containerType: link.containerType,
      workspaceId: link.workspaceId,
      targetType: link.targetType,
      targetId: link.targetId,
      targetLabel: link.targetLabel,
      role: link.role,
      effect: "allow",
      status: "accepted",
      wrappedSharedDek: null,
      createdAt: now,
      updatedAt: now,
    };
    state.grants[grant.id] = grant;
    persistPreviewState();
    return NextResponse.json({ grant, redeemed: true });
  }

  const linkMatch = subPath.match(/^\/access\/share-links\/([^/]+)$/);
  if (linkMatch && method === "DELETE") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const id = decodeURIComponent(linkMatch[1]);
    const link = state.shareLinks[id];
    if (!link || link.ownerId !== auth.user.uid) {
      return NextResponse.json({ detail: "لینک یافت نشد." }, { status: 404 });
    }
    link.isRevoked = true;
    persistPreviewState();
    return NextResponse.json({ revoked: true, linkId: id });
  }

  return null;
}
