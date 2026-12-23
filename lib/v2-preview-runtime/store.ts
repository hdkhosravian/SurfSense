import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import {
  INITIAL_CONNECTIONS,
  INITIAL_EGRESS_HOSTS,
  INITIAL_JOB_PACKS,
  INITIAL_WORKSPACES,
} from "@/lib/seed-data";
import { INITIAL_GLOBAL_LIBRARY } from "@/lib/global-library/seed";
import type { McpServer, V2AccessGrant, V2ShareLink } from "@/lib/v2-client";
import type {
  ApiConnection,
  DomainProfileConfig,
  EgressCategory,
  EgressHost,
  EmbeddingIndex,
  GlobalLibraryState,
  JobPack,
  PromptStage,
  QualityReport,
  RagSettings,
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
  /** Offline mode of the personal library. */
  airGapped: boolean;
  answerEndpoint: string;
  answerModel: string;
  searxUrl: string;
  reduceMotion: ReduceMotionMode;
  ragConfig: Partial<RagSettings> | null;
  embeddingIndexes: EmbeddingIndex[];
  egressRules: Array<EgressHost & { createdAt: string }>;
  jobPacks: JobPack[];
  mcpServers: McpServer[];
  connections: ApiConnection[];
}

/** The client's own types, so that the preview cannot answer in a shape that the backend does not use. */
export type PreviewAccessGrant = V2AccessGrant;
export type PreviewShareLink = V2ShareLink & { ownerId: string; passwordHash: string | null };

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
      airGapped?: boolean;
    }
  >;
  globalLibraries: Record<string, GlobalLibraryState>;
  settingsByUser: Record<string, PreviewUserSettings>;
  keyringsByUser: Record<string, { keyring: VaultKeyringRecord; version: number }>;
  auditEventsByUser: Record<string, SecurityAuditEvent[]>;
  grants: Record<string, PreviewAccessGrant>;
  shareLinks: Record<string, PreviewShareLink>;
  jobs: Record<string, PreviewIngestionJob>;
  evalReportsByUser: Record<string, QualityReport[]>;
  customDomainProfilesByUser: Record<string, DomainProfileConfig[]>;
  promptTemplatesByUser: Record<string, PreviewPromptTemplateRecord[]>;
}

// Read at each use: a test sets the variable after its imports have run.
// The file is named at run time. Each fs call on it carries turbopackIgnore, or the build would trace the
// whole project into the server output to find it.
const stateFile = () => process.env.LENZ_PREVIEW_STATE_FILE || "/tmp/lenz-v2-preview-state.json";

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

/** A snapshot file from an older version holds sharing and vault records that the screens can no longer read. */
function hasCurrentSharingShape(state: Partial<PreviewState>): boolean {
  return (
    Object.values(state.grants ?? {}).every((g) => typeof g.workspaceName === "string") &&
    Object.values(state.shareLinks ?? {}).every((l) => typeof l.usedCount === "number") &&
    Object.values(state.auditEventsByUser ?? {}).every((list) => list.every((e) => typeof e.entryHash === "string")) &&
    Object.values(state.keyringsByUser ?? {}).every((k) => typeof k.version === "number" && Boolean(k.keyring))
  );
}

export function getPreviewState(): PreviewState {
  if (globalForStore.__lenzV2PreviewState) {
    return globalForStore.__lenzV2PreviewState;
  }
  try {
    if (fs.existsSync(/*turbopackIgnore: true*/ stateFile())) {
      const raw = fs.readFileSync(/*turbopackIgnore: true*/ stateFile(), "utf8");
      const parsed = JSON.parse(raw) as Partial<PreviewState>;
      globalForStore.__lenzV2PreviewState = {
        ...createEmptyState(),
        ...parsed,
        // Older versions kept five model slots and invented tools here; the person starts again with the defaults.
        ...(Object.values(parsed.settingsByUser ?? {}).every((s) => Array.isArray(s.embeddingIndexes))
          ? {}
          : { settingsByUser: {} }),
        ...(hasCurrentSharingShape(parsed) ? {} : { grants: {}, shareLinks: {}, auditEventsByUser: {}, keyringsByUser: {} }),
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
    const dir = path.dirname(stateFile());
    if (!fs.existsSync(/*turbopackIgnore: true*/ dir)) fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
    const tmp = `${stateFile()}.${process.pid}.${Date.now()}.tmp`;
    // Whatever the developer typed in is in here; on a shared machine only they should read it.
    fs.writeFileSync(/*turbopackIgnore: true*/ tmp, JSON.stringify(state), { encoding: "utf8", mode: 0o600 });
    fs.renameSync(/*turbopackIgnore: true*/ tmp, stateFile());
  } catch {
    // Best-effort persistence in read-only environments.
  }
}

export function resetPreviewStateForTests(): void {
  globalForStore.__lenzV2PreviewState = createEmptyState();
  try {
    if (fs.existsSync(/*turbopackIgnore: true*/ stateFile())) fs.unlinkSync(/*turbopackIgnore: true*/ stateFile());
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
      };
    }
  }

  if (!state.globalLibraries[userId]) {
    state.globalLibraries[userId] = JSON.parse(JSON.stringify(INITIAL_GLOBAL_LIBRARY));
  }

  if (!state.settingsByUser[userId]) {
    state.settingsByUser[userId] = {
      airGapped: true,
      answerEndpoint: "",
      answerModel: "",
      searxUrl: "",
      reduceMotion: "system",
      ragConfig: null,
      embeddingIndexes: [],
      egressRules: INITIAL_EGRESS_HOSTS.map((h) => ({ ...h, createdAt: new Date().toISOString() })),
      jobPacks: JSON.parse(JSON.stringify(INITIAL_JOB_PACKS)),
      mcpServers: [],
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

export function sha256Hex(value: string | Buffer): string {
  return crypto.createHash("sha256").update(value).digest("hex");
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

/** The saved switch of the workspace, or of the personal library. A request can only make it stricter. */
export function isPreviewOffline(userId: string, workspaceId: unknown, requested: unknown): boolean {
  const state = getPreviewState();
  const saved =
    typeof workspaceId === "string" && workspaceId
      ? state.workspaces[workspaceId]?.airGapped
      : state.settingsByUser[userId]?.airGapped;
  return requested === true || saved !== false;
}

/** Hosts allowed for one kind of call, or null when no rule covers that kind, as in egress_rules.py. */
export function previewAllowedHosts(userId: string, categories: EgressCategory[]): string[] | null {
  const rules = getPreviewState().settingsByUser[userId]?.egressRules ?? [];
  const relevant = rules.filter((rule) => categories.includes(rule.category));
  return relevant.length > 0 ? relevant.filter((rule) => rule.allowed).map((rule) => rule.host) : null;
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
  if (options.userAllowlist) {
    const matched = options.userAllowlist.some((pat) => hostMatchesPattern(host, pat));
    if (!matched && !(options.allowLoopback && isLoopback)) {
      return { valid: false, error: `میزبان «${host}» در فهرست خروج شبکه مجاز فعال نیست.` };
    }
  }
  return { valid: true, normalized: parsed.toString() };
}
