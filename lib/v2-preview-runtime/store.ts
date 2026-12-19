import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  INITIAL_CONNECTIONS,
  INITIAL_EGRESS_HOSTS,
  INITIAL_JOB_PACKS,
  INITIAL_PERSIAN_RAG_CONFIG,
  INITIAL_PLUGINS,
  INITIAL_SELECTED_MODELS,
  INITIAL_WORKSPACES,
} from "@/lib/seed-data";
import { INITIAL_GLOBAL_LIBRARY } from "@/lib/global-library/seed";
import type {
  ApiConnection,
  DomainProfileConfig,
  EgressHost,
  GlobalLibraryState,
  JobPack,
  ModelSlot,
  PersianEvalReport,
  PersianRagConfig,
  PluginServer,
  PromptStage,
  ReduceMotionMode,
  SourceDocument,
  WorkspaceRecord,
} from "@/lib/types";
import type { SecurityAuditEvent, VaultKeyringRecord } from "@/lib/vault-crypto/types";

export interface PreviewPromptTemplateRecord {
  id: string;
  workspaceId: string | null;
  domainKey: string;
  stage: PromptStage;
  systemPrompt: string;
  userTemplate: string;
  version: number;
  isActive: boolean;
  updatedAt: string;
}

export interface PreviewUserRecord {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  systemRole: "admin" | "member";
  isActive: boolean;
  lastAuthAt: number;
  createdAt: string;
}

export interface PreviewAuthSession {
  id: string;
  userId: string;
  refreshTokenHash: string;
  userAgent: string;
  ipAddress: string;
  expiresAt: number;
  revokedAt: number | null;
  createdAt: string;
}

export interface PreviewUserSettings {
  airGapped: boolean;
  selectedModelsBySlot: Record<ModelSlot, string>;
  searxUrl: string;
  officeSupportEnabled: boolean;
  reduceMotion: ReduceMotionMode;
  ragConfig: PersianRagConfig;
  egressRules: Array<EgressHost & { createdAt: string }>;
  jobPacks: Array<
    JobPack & {
      enabled: boolean;
      manifest: Record<string, unknown>;
      rules: Array<Record<string, unknown>>;
    }
  >;
  mcpServers: Array<
    PluginServer & {
      url: string;
      status: string;
      discoveredTools: Array<{ name: string; description?: string; inputSchema?: Record<string, unknown> }>;
      lastSyncedAt: string | null;
      lastError: string | null;
    }
  >;
  connections: ApiConnection[];
}

export interface PreviewAccessGrant {
  id: string;
  ownerId: string;
  ownerEmail: string;
  ownerName: string;
  invitedByUid: string;
  memberUid: string | null;
  memberEmail: string;
  memberName: string;
  containerType: "workspace" | "global_library";
  workspaceId: string | null;
  targetType: "workspace" | "global_library" | "folder" | "document";
  targetId: string;
  targetLabel: string;
  role: "viewer" | "editor" | "admin";
  effect: "allow" | "deny";
  status: "pending" | "accepted" | "declined" | "revoked";
  wrappedSharedDek: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PreviewShareLink {
  id: string;
  ownerId: string;
  ownerName: string;
  ownerEmail: string;
  containerType: "workspace" | "global_library";
  workspaceId: string | null;
  targetType: "workspace" | "global_library" | "folder" | "document";
  targetId: string;
  targetLabel: string;
  role: "viewer" | "editor";
  tokenHash: string;
  tokenPreview: string;
  hasPassword: boolean;
  passwordHash: string | null;
  maxUses: number | null;
  useCount: number;
  expiresAt: string | null;
  isRevoked: boolean;
  createdAt: string;
}

export interface PreviewIngestionJob {
  id: string;
  ownerId: string;
  workspaceId: string | null;
  isGlobal: boolean;
  documentId: string;
  title: string;
  status: "queued" | "running" | "completed" | "failed";
  stage: string;
  progressPercent: number;
  error: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface PreviewState {
  users: Record<string, PreviewUserRecord>;
  sessions: Record<string, PreviewAuthSession>;
  workspaces: Record<
    string,
    WorkspaceRecord & {
      ownerId: string;
      trashedDocuments?: SourceDocument[];
      vaultServerIndexingOptIn?: boolean;
      piiRedactionMode?: string;
      airGapped?: boolean;
      encryptedPayload?: Record<string, unknown> | null;
    }
  >;
  globalLibraries: Record<string, GlobalLibraryState>;
  settingsByUser: Record<string, PreviewUserSettings>;
  keyringsByUser: Record<string, VaultKeyringRecord>;
  auditEventsByUser: Record<string, SecurityAuditEvent[]>;
  grants: Record<string, PreviewAccessGrant>;
  shareLinks: Record<string, PreviewShareLink>;
  jobs: Record<string, PreviewIngestionJob>;
  evalReportsByUser: Record<string, PersianEvalReport[]>;
  customDomainProfilesByUser: Record<string, DomainProfileConfig[]>;
  promptTemplatesByUser: Record<string, PreviewPromptTemplateRecord[]>;
}

const STATE_FILE = process.env.LENZ_PREVIEW_STATE_FILE || "/tmp/lenz-v2-preview-state.json";

const globalForStore = globalThis as unknown as {
  __lenzV2PreviewState?: PreviewState;
};

function createEmptyState(): PreviewState {
  return {
    users: {},
    sessions: {},
    workspaces: {},
    globalLibraries: {},
    settingsByUser: {},
    keyringsByUser: {},
    auditEventsByUser: {},
    grants: {},
    shareLinks: {},
    jobs: {},
    evalReportsByUser: {},
    customDomainProfilesByUser: {},
    promptTemplatesByUser: {},
  };
}

export function getPreviewState(): PreviewState {
  if (globalForStore.__lenzV2PreviewState) {
    return globalForStore.__lenzV2PreviewState;
  }
  try {
    if (fs.existsSync(STATE_FILE)) {
      const raw = fs.readFileSync(STATE_FILE, "utf8");
      const parsed = JSON.parse(raw) as Partial<PreviewState>;
      globalForStore.__lenzV2PreviewState = {
        ...createEmptyState(),
        ...parsed,
        customDomainProfilesByUser: parsed.customDomainProfilesByUser ?? {},
        promptTemplatesByUser: parsed.promptTemplatesByUser ?? {},
      };
      return globalForStore.__lenzV2PreviewState;
    }
  } catch {
    // Fall back to fresh state if temp snapshot was corrupted.
  }
  globalForStore.__lenzV2PreviewState = createEmptyState();
  return globalForStore.__lenzV2PreviewState;
}

export function persistPreviewState(): void {
  const state = getPreviewState();
  try {
    const dir = path.dirname(STATE_FILE);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    const tmp = `${STATE_FILE}.${process.pid}.${Date.now()}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(state), "utf8");
    fs.renameSync(tmp, STATE_FILE);
  } catch {
    // Best-effort persistence in read-only environments.
  }
}

export function resetPreviewStateForTests(): void {
  globalForStore.__lenzV2PreviewState = createEmptyState();
  try {
    if (fs.existsSync(STATE_FILE)) fs.unlinkSync(STATE_FILE);
  } catch {
    // Ignore cleanup errors.
  }
}

export function seedNewUserData(userId: string): void {
  const state = getPreviewState();
  const hasAnyWorkspace = Object.values(state.workspaces).some((w) => w.ownerId === userId);
  if (!hasAnyWorkspace) {
    for (const ws of INITIAL_WORKSPACES) {
      const cloned: WorkspaceRecord = JSON.parse(JSON.stringify(ws));
      const scopedId = `${ws.id}_${userId.slice(-6)}`;
      cloned.id = scopedId;
      state.workspaces[scopedId] = {
        ...cloned,
        ownerId: userId,
        airGapped: true,
        vaultServerIndexingOptIn: false,
        piiRedactionMode: "none",
      };
    }
  }

  if (!state.globalLibraries[userId]) {
    state.globalLibraries[userId] = JSON.parse(JSON.stringify(INITIAL_GLOBAL_LIBRARY));
  }

  if (!state.settingsByUser[userId]) {
    state.settingsByUser[userId] = {
      airGapped: true,
      selectedModelsBySlot: { ...INITIAL_SELECTED_MODELS },
      searxUrl: "http://127.0.0.1:8080",
      officeSupportEnabled: true,
      reduceMotion: "system",
      ragConfig: JSON.parse(JSON.stringify(INITIAL_PERSIAN_RAG_CONFIG)),
      egressRules: INITIAL_EGRESS_HOSTS.map((h) => ({
        ...h,
        createdAt: new Date().toISOString(),
      })),
      jobPacks: INITIAL_JOB_PACKS.map((jp) => ({
        ...jp,
        enabled: true,
        manifest: {
          name: jp.name,
          kind: jp.kind,
          version: jp.version,
          description: jp.description,
          domainKey: jp.domainKey,
          domains: jp.domains,
        },
        rules:
          jp.id === "pack-clinical-safety"
            ? [
                {
                  id: `${jp.id}_r1`,
                  title: "کنترل تداخل دارویی و حساسیت بیمار",
                  severity: "بالا",
                  pattern: "Metformin|متفورمین|حساسیت|آلرژی|تداخل|Atorvastatin",
                  guidance: "سوابق حساسیت دارویی و تداخلات احتمالی با عملکرد کلیوی (eGFR/Creatinine) را پیش از تایید نسخه بررسی کنید.",
                },
                {
                  id: `${jp.id}_r2`,
                  title: "ثبت پیگیری و بازه تکرار آزمایش‌ها",
                  severity: "متوسط",
                  pattern: "HbA1c|FBS|هفته|پیگیری|آزمایش",
                  guidance: "بازه دقیق پیگیری بالینی و هشدار علائم قرمز برای مراجعه فوری بیمار ثبت شود.",
                },
              ]
            : jp.id === "pack-financial-audit"
              ? [
                  {
                    id: `${jp.id}_r1`,
                    title: "کنترل انحراف بودجه و تطبیق صورت‌های مالی",
                    severity: "بالا",
                    pattern: "انحراف|بودجه|سود|زیان|بدهکاری|ترازنامه|مالیات",
                    guidance: "دلیل انحراف بالای ۱۰٪ بین بودجه مصوب و عملکرد واقعی همراه با سند حسابداری مستند شود.",
                  },
                  {
                    id: `${jp.id}_r2`,
                    title: "افشای ریسک‌های مالیاتی و ذخیره قانونی",
                    severity: "متوسط",
                    pattern: "مالیات|ذخیره|حسابرس|ارزش افزوده",
                    guidance: "مبلغ ذخیره مالیاتی و تعهدات احتمالی در یادداشت‌های توضیحی صورت مالی درج گردد.",
                  },
                ]
              : jp.id === "pack-corp-gov-hr"
                ? [
                    {
                      id: `${jp.id}_r1`,
                      title: "تفکیک اختیارات هیئت‌مدیره و تعارض منافع",
                      severity: "بالا",
                      pattern: "هیئت‌مدیره|مصوبه|تعارض منافع|حد نصاب|کمیته",
                      guidance: "هرگونه معامله با اشخاص وابسته نیازمند افشای کامل و تصویب بدون رأی ذی‌نفع در کمیته حسابرسی است.",
                    },
                    {
                      id: `${jp.id}_r2`,
                      title: "انطباق آیین‌نامه HR، حقوق و مزایا و قانون کار",
                      severity: "متوسط",
                      pattern: "منابع انسانی|قرارداد کار|حقوق|اضافه‌کاری|مرخصی|کارکنان|HR",
                      guidance: "تطابق ساعات کار، بیمه، سنوات و ارزیابی عملکرد کارکنان با قانون کار و مصوبات هیئت‌مدیره تایید شود.",
                    },
                  ]
                : jp.id === "pack-management-okr"
                  ? [
                      {
                        id: `${jp.id}_r1`,
                        title: "شفافیت مالک، شاخص کمی KPI و مهلت اجرا",
                        severity: "متوسط",
                        pattern: "KPI|OKR|هدف|شاخص|تاخیر|پروژه|فصل",
                        guidance: "برای هر هدف راهبردی، مالک پاسخگو، عدد هدف کمی و تاریخ بازبینی فصلی مشخص باشد.",
                      },
                    ]
                  : jp.kind === "word-clauses/1"
                    ? [
                        {
                          id: `${jp.id}_r1`,
                          title: "سقف مسئولیت قراردادی",
                          severity: "بالا",
                          pattern: "مسئولیت نامحدود|خسارت نامحدود|جریمه",
                          guidance: "سقف مسئولیت طرفین را به ارزش کل قرارداد یا ۱۲ ماه حق‌الزحمه محدود کنید.",
                        },
                        {
                          id: `${jp.id}_r2`,
                          title: "محرمانگی و مالکیت فکری",
                          severity: "متوسط",
                          pattern: "مالکیت فکری|محرمانگی|NDA",
                          guidance: "مدت تعهد محرمانگی را به ۳ تا ۵ سال پس از خاتمه قرارداد مشخص کنید.",
                        },
                      ]
                    : [
                        {
                          id: `${jp.id}_r1`,
                          title: "الزام پاسخ مستند در چک‌لیست انطباق",
                          severity: "متوسط",
                          pattern: "ISO|رمزنگاری|دسترسی|ممیزی|گزارش",
                          guidance: "هر پاسخ «بله» باید همراه با نقل‌قول مستقیم از سند سیاستی باشد.",
                        },
                      ],
      })),
      mcpServers: INITIAL_PLUGINS.map((p) => ({
        ...p,
        url: p.url || "http://127.0.0.1:8787/mcp",
        status: p.verified ? "connected" : "untested",
        discoveredTools: p.verified
          ? [
              {
                name: p.id.includes("search") ? "search_web_index" : "inspect_document_structure",
                description: p.description,
                inputSchema: { type: "object", properties: { query: { type: "string" } } },
              },
            ]
          : [],
        lastSyncedAt: p.verified ? new Date().toISOString() : null,
        lastError: null,
      })),
      connections: JSON.parse(JSON.stringify(INITIAL_CONNECTIONS)),
    };
  }

  if (!state.auditEventsByUser[userId]) {
    state.auditEventsByUser[userId] = [];
  }
  persistPreviewState();
}

export function randomId(prefix: string): string {
  return `${prefix}_${crypto.randomBytes(8).toString("hex")}`;
}

export function sha256Hex(value: string): string {
  return crypto.createHash("sha256").update(value).digest("hex");
}

export function isValidSafeId(id: string): boolean {
  return /^[a-zA-Z0-9_\-.]{1,128}$/.test(id);
}

const PRIVATE_IP_PATTERNS = [
  /^10\./,
  /^127\./,
  /^169\.254\./,
  /^172\.(1[6-9]|2\d|3[0-1])\./,
  /^192\.168\./,
  /^0\./,
  /^::1$/,
  /^fc/i,
  /^fd/i,
  /^fe80/i,
];

function hostMatchesPattern(host: string, pattern: string): boolean {
  const h = host.toLowerCase();
  const p = pattern.trim().toLowerCase();
  if (!p) return false;
  if (p.startsWith("*.")) {
    const suffix = p.slice(1);
    return h.endsWith(suffix) && h.length > suffix.length;
  }
  return h === p;
}

export function validatePreviewEgressUrl(
  rawUrl: string,
  options: {
    allowLoopback?: boolean;
    serverCeilingEnv?: string;
    userAllowlist?: string[] | null;
  } = {}
): { valid: boolean; normalized?: string; error?: string } {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    return { valid: false, error: "نشانی URL معتبر نیست." };
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return { valid: false, error: "تنها پروتکل‌های http و https مجاز هستند." };
  }
  if (parsed.username || parsed.password) {
    return { valid: false, error: "اطلاعات احراز هویت درون URL مجاز نیست." };
  }
  const host = parsed.hostname.toLowerCase();
  const isLoopback = host === "localhost" || host === "127.0.0.1" || host === "::1";
  const isPrivateIp = PRIVATE_IP_PATTERNS.some((re) => re.test(host));
  if (isPrivateIp && !(options.allowLoopback && isLoopback)) {
    return { valid: false, error: "دسترسی به نشانی‌های شبکه داخلی و متادیتا مسدود است (SSRF)." };
  }
  if (host === "metadata.google.internal" || host.endsWith(".internal")) {
    return { valid: false, error: "دسترسی به میزبان‌های داخلی زیرساخت مسدود است." };
  }

  const ceilingRaw =
    (options.serverCeilingEnv ? process.env[options.serverCeilingEnv] : "") ||
    process.env.ALLOWED_OUTBOUND_HOSTS ||
    "";
  const ceilingHosts = ceilingRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  if (ceilingHosts.length > 0 && !ceilingHosts.some((pat) => hostMatchesPattern(host, pat))) {
    return { valid: false, error: `میزبان «${host}» در فهرست سقف امنیتی سرور مجاز نیست.` };
  }
  if (options.userAllowlist && options.userAllowlist.length > 0) {
    const matched = options.userAllowlist.some((pat) => hostMatchesPattern(host, pat));
    if (!matched && !(options.allowLoopback && isLoopback)) {
      return { valid: false, error: `میزبان «${host}» در فهرست خروج شبکه مجاز فعال نیست.` };
    }
  }
  return { valid: true, normalized: parsed.toString() };
}
