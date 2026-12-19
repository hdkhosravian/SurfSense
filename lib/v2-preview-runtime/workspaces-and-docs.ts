import { NextRequest, NextResponse } from "next/server";
import { requirePreviewUser } from "@/lib/v2-preview-runtime/auth";
import {
  getPreviewState,
  persistPreviewState,
  randomId,
  seedNewUserData,
  sha256Hex,
  validatePreviewEgressUrl,
} from "@/lib/v2-preview-runtime/store";
import {
  compilePreviewWorkspaceGate,
  isPreviewDocumentAccessible,
  isPreviewFolderAccessible,
  type PreviewWorkspaceGate,
} from "@/lib/v2-preview-runtime/access-gate";
import {
  deleteFolderWithMode,
  getFolderPath,
  MAX_FOLDERS_PER_WORKSPACE,
  refreshDocumentFolderPaths,
  renameDocumentMetadata,
  validateAndCreateFolder,
  validateAndUpdateFolder,
} from "@/lib/directory-tree";
import {
  DEFAULT_GLOBAL_QUOTA_BYTES,
  evaluateGlobalMutationPolicy,
  evaluateGlobalUploadPolicy,
  MAX_GLOBAL_FOLDERS,
} from "@/lib/global-library/policy-engine";
import { mergeDomainProfile } from "@/lib/domain-profiles/presets";
import type {
  DocumentFormat,
  DomainProfileConfig,
  FolderItem,
  SourceDocument,
  WorkspacePromptConfig,
  WorkspaceRecord,
} from "@/lib/types";

function resolveWorkspaceGate(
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

function buildFolderPath(folders: FolderItem[], folderId: string | null): string {
  return getFolderPath(folderId, folders);
}

const HEADING_LINE_RE =
  /^(?:#{1,4}\s+.+|(?:ماده|فصل|بخش|تبصره|بند|اصل|قضیه|لم|تعریف|Theorem|Lemma|Definition|Section)\s+[\d۰-۹]+[^\n]{0,80})$/i;

function decodeTextSmart(buf: Buffer): string {
  const utf8 = buf.toString("utf8");
  const replacementCount = (utf8.match(/\uFFFD/g) || []).length;
  if (replacementCount === 0 || replacementCount / Math.max(1, utf8.length) < 0.02) {
    return utf8.replace(/^\uFEFF/, "");
  }
  try {
    return new TextDecoder("windows-1256").decode(buf);
  } catch {
    return utf8;
  }
}

async function extractBinaryPreviewText(
  buf: Buffer,
  format: DocumentFormat,
  title: string,
  mimeType: string
): Promise<string> {
  if (format === "markdown" || format === "csv" || format === "note" || mimeType.startsWith("text/")) {
    return decodeTextSmart(buf);
  }
  try {
    if (format === "pdf") {
      const { extractText } = await import("unpdf");
      const res = await extractText(new Uint8Array(buf), { mergePages: true });
      const text = Array.isArray(res.text) ? res.text.join("\n\n") : String(res.text || "");
      if (text.trim().length > 10) return text.trim();
    } else if (format === "docx") {
      const mammoth = await import("mammoth");
      const res = await mammoth.extractRawText({ buffer: buf });
      if (res.value.trim().length > 10) return res.value.trim();
    } else if (format === "xlsx" || format === "pptx" || format === "epub") {
      const JSZip = (await import("jszip")).default;
      const zip = await JSZip.loadAsync(buf);
      const xmlNames = Object.keys(zip.files)
        .filter((name) =>
          format === "xlsx"
            ? /^xl\/(sharedStrings|worksheets\/sheet\d+)\.xml$/i.test(name)
            : format === "pptx"
              ? /^ppt\/slides\/slide\d+\.xml$/i.test(name)
              : /\.(x?html|xml)$/i.test(name)
        )
        .sort();
      const parts: string[] = [];
      for (const name of xmlNames.slice(0, 40)) {
        const xml = await zip.files[name].async("string");
        const stripped = xml
          .replace(/<[^>]+>/g, " ")
          .replace(/\s+/g, " ")
          .trim();
        if (stripped) parts.push(stripped);
      }
      if (parts.length > 0) return parts.join("\n\n");
    }
  } catch {
    // Fall through to safe fallback text if binary archive is corrupted or encrypted.
  }
  const fallback = decodeTextSmart(buf)
    .replace(/[^\u0600-\u06FF\u0020-\u007E\n\r\t]/g, " ")
    .replace(/\s{3,}/g, "\n")
    .trim();
  if (fallback.length >= 40) return fallback;
  return `سند ${title} با قالب ${format.toUpperCase()} در حجم ${buf.length} بایت دریافت و نمایه شد.`;
}

export function buildChunksFromText(docId: string, title: string, rawText: string) {
  const paragraphs = rawText
    .replace(/\r\n/g, "\n")
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);
  const items = paragraphs.length > 0 ? paragraphs : [rawText.trim() || title];
  let currentHeading = "بخش آغازین";
  return items.slice(0, 500).map((text, idx) => {
    const firstLine = text.split("\n")[0]?.trim() || "";
    if (HEADING_LINE_RE.test(firstLine)) {
      currentHeading = firstLine.replace(/^#+\s*/, "").slice(0, 120);
    }
    return {
      id: `${docId}_c${idx + 1}`,
      section: currentHeading,
      pageLabel: `صفحه ${Math.floor(idx / 3) + 1}`,
      text: text.slice(0, 2400),
      position: idx,
      headingPath: `${title} > ${currentHeading}`,
    };
  });
}

function detectFormat(fileName: string, fallback: DocumentFormat = "note"): DocumentFormat {
  const ext = fileName.split(".").pop()?.toLowerCase() || "";
  if (ext === "pdf") return "pdf";
  if (ext === "docx" || ext === "doc") return "docx";
  if (ext === "xlsx" || ext === "xls") return "xlsx";
  if (ext === "pptx" || ext === "ppt") return "pptx";
  if (ext === "csv") return "csv";
  if (["png", "jpg", "jpeg", "webp"].includes(ext)) return "image";
  if (ext === "epub") return "epub";
  if (["mp3", "wav", "m4a", "ogg"].includes(ext)) return "audio";
  if (ext === "md" || ext === "markdown") return "markdown";
  return fallback;
}

function serializeWorkspace(
  ws: WorkspaceRecord & {
    ownerId: string;
    airGapped?: boolean;
    vaultServerIndexingOptIn?: boolean;
    piiRedactionMode?: string;
    encryptedPayload?: Record<string, unknown> | null;
  },
  gateOrRole: PreviewWorkspaceGate | string
) {
  const accessRole = typeof gateOrRole === "string" ? gateOrRole : gateOrRole.role;
  if (typeof gateOrRole === "string" || gateOrRole.isOwner) {
    return {
      ...ws,
      accessRole,
    };
  }
  const visibleFolders = ws.folders.filter((f) =>
    isPreviewFolderAccessible(gateOrRole, f.id, ws.folders)
  );
  const visibleDocs = ws.documents.filter((d) =>
    isPreviewDocumentAccessible(gateOrRole, d.id, d.folderId, ws.folders)
  );
  return {
    ...ws,
    folders: visibleFolders,
    documents: visibleDocs,
    accessRole,
  };
}

export async function handlePreviewWorkspacesAndDocsRoute(
  request: NextRequest,
  subPath: string
): Promise<Response | null> {
  const method = request.method.toUpperCase();
  const state = getPreviewState();

  // --- WORKSPACES ---
  if (subPath === "/workspaces" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const visible = Object.values(state.workspaces)
      .map((ws) => {
        const gate = resolveWorkspaceGate(ws.id, auth.user.uid, auth.user.email);
        return gate ? serializeWorkspace(ws, gate) : null;
      })
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => (b.updatedAt || "").localeCompare(a.updatedAt || ""));
    return NextResponse.json({ workspaces: visible });
  }

  if (subPath === "/workspaces" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const name = String(body.name || "").trim();
    if (!name) return NextResponse.json({ detail: "نام فضای کاری الزامی است." }, { status: 400 });
    const id = typeof body.id === "string" && body.id.trim() ? body.id.trim() : randomId("ws");
    const now = new Date().toISOString();
    const rawDomainKey =
      typeof body.domainKey === "string" && body.domainKey.trim()
        ? body.domainKey.trim()
        : typeof body.domain_key === "string" && body.domain_key.trim()
          ? body.domain_key.trim()
          : "general";
    const customProfiles = state.customDomainProfilesByUser[auth.user.uid] || [];
    const customMatch = customProfiles.find((p) => p.domainKey === rawDomainKey || p.id === rawDomainKey);
    const domainProfilePatch =
      body.domainProfile && typeof body.domainProfile === "object"
        ? (body.domainProfile as Partial<DomainProfileConfig>)
        : body.domain_profile && typeof body.domain_profile === "object"
          ? (body.domain_profile as Partial<DomainProfileConfig>)
          : undefined;
    const resolvedProfile = mergeDomainProfile(
      customMatch ? customMatch.domainKey : rawDomainKey,
      customMatch ? { ...customMatch, ...(domainProfilePatch || {}) } : domainProfilePatch
    );
    const scaffoldDefaultFolders =
      body.scaffoldDefaultFolders === true || body.scaffold_default_folders === true;
    const initialFolders: FolderItem[] = Array.isArray(body.folders) && body.folders.length > 0
      ? (body.folders as FolderItem[])
      : scaffoldDefaultFolders
        ? resolvedProfile.defaultFolders.map((folderName, idx) => ({
            id: randomId(`fld_${idx}`),
            name: folderName,
            parentId: null,
            description: `پوشه پیش‌فرض دامنه ${resolvedProfile.name}`,
            allowUploads: true,
          }))
        : [];
    const airGapped =
      typeof body.airGapped === "boolean"
        ? body.airGapped
        : resolvedProfile.defaultPrivacy?.airGapMode !== false;

    const ws = {
      id,
      ownerId: auth.user.uid,
      name: name.slice(0, 240),
      description: String(body.description || resolvedProfile.description || "").slice(0, 2000),
      updatedAt: now,
      domainKey: resolvedProfile.domainKey,
      domainProfile: domainProfilePatch || (customMatch ? customMatch : undefined),
      promptConfig:
        body.promptConfig && typeof body.promptConfig === "object"
          ? (body.promptConfig as WorkspacePromptConfig)
          : undefined,
      airGapped,
      vaultServerIndexingOptIn: false,
      piiRedactionMode: resolvedProfile.defaultPrivacy?.piiMasking ? "mask_pii" : "none",
      folders: initialFolders,
      documents: [],
      scope: (body.scope as WorkspaceRecord["scope"]) || {
        all: true,
        folderIds: [],
        excludedFolderIds: [],
        documentIds: [],
        excludedDocumentIds: [],
      },
      globalLibraryPolicy: (body.globalLibraryPolicy as WorkspaceRecord["globalLibraryPolicy"]) || {
        enabled: true,
        scope: {
          all: true,
          folderIds: [],
          excludedFolderIds: [],
          documentIds: [],
          excludedDocumentIds: [],
        },
      },
      threads: [
        {
          id: randomId("thr"),
          title: `پژوهش اولیه · ${resolvedProfile.uiLabels.workspaceBadge}`,
          updatedAt: now,
          mode: "grounded" as const,
          messages: [],
        },
      ],
      artifacts: [],
      redlines: [],
      questionnaireRows: [],
    };
    state.workspaces[id] = ws;
    persistPreviewState();
    return NextResponse.json({ workspace: serializeWorkspace(ws, "owner") }, { status: 201 });
  }

  // Directory actions (workspace or global library)
  if (subPath === "/workspaces/directories/action" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const action = String(body.action || "");
    const isGlobal = Boolean(body.isGlobal || body.is_global);
    const workspaceId = String(body.workspaceId || body.workspace_id || "");

    let folders: FolderItem[];
    let existingDocs: SourceDocument[] = [];
    let trashedDocs: SourceDocument[] = [];
    let quotaLimitBytes = DEFAULT_GLOBAL_QUOTA_BYTES;
    let wsGate: PreviewWorkspaceGate | null = null;
    let saveFolders: (next: FolderItem[]) => void;

    if (isGlobal) {
      seedNewUserData(auth.user.uid);
      const lib = state.globalLibraries[auth.user.uid];
      folders = [...lib.folders];
      existingDocs = lib.documents;
      trashedDocs = lib.trashedDocuments;
      quotaLimitBytes = lib.quotaLimitBytes || DEFAULT_GLOBAL_QUOTA_BYTES;
      saveFolders = (next) => {
        lib.folders = next;
        lib.documents = refreshDocumentFolderPaths(lib.documents, next);
        lib.updatedAt = new Date().toISOString();
      };
    } else {
      wsGate = resolveWorkspaceGate(workspaceId, auth.user.uid, auth.user.email);
      if (!wsGate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
      if (action !== "validate_upload" && wsGate.role === "viewer") {
        return NextResponse.json({ detail: "فقط مالک یا ویرایشگر می‌تواند پوشه‌ها را تغییر دهد." }, { status: 403 });
      }
      const ws = state.workspaces[workspaceId];
      folders = [...ws.folders];
      existingDocs = ws.documents;
      quotaLimitBytes = 500 * 1024 * 1024;
      saveFolders = (next) => {
        ws.folders = next;
        ws.documents = refreshDocumentFolderPaths(ws.documents, next);
        ws.updatedAt = new Date().toISOString();
      };
    }

    if (action === "validate_upload") {
      const folderId = (body.folderId || body.folder_id || null) as string | null;
      if (wsGate && !isPreviewFolderAccessible(wsGate, folderId, folders)) {
        return NextResponse.json(
          { detail: "مجوز دسترسی یا بارگذاری در این پوشه برای شما محدود شده است." },
          { status: 403 }
        );
      }
      const fileName = String(body.fileName || body.file_name || "sample.pdf");
      const format = (body.format as DocumentFormat) || detectFormat(fileName, "pdf");
      const sizeBytes = Number(body.sizeBytes ?? body.size_bytes ?? 0);
      const verdict = evaluateGlobalUploadPolicy({
        folderId,
        folders,
        existingDocuments: existingDocs,
        trashedDocuments: trashedDocs,
        fileName,
        format,
        sizeBytes,
        quotaLimitBytes,
      });
      if (!verdict.allowed) {
        return NextResponse.json({ detail: verdict.reason || "بارگذاری در این پوشه مجاز نیست." }, { status: verdict.status });
      }
      return NextResponse.json({
        allowed: true,
        folderPath: verdict.folderPath || buildFolderPath(folders, folderId),
        effectivePolicy: verdict.effectivePolicy,
      });
    }

    if (action === "create") {
      const parentId = (body.parentId || body.parent_id || null) as string | null;
      if (wsGate && !isPreviewFolderAccessible(wsGate, parentId, folders)) {
        return NextResponse.json(
          { detail: "مجوز ایجاد زیرپوشه در این مسیر را ندارید." },
          { status: 403 }
        );
      }
      if (parentId) {
        const parentPolicy = evaluateGlobalMutationPolicy(parentId, folders, "create_child");
        if (!parentPolicy.allowed) {
          return NextResponse.json({ detail: parentPolicy.reason }, { status: parentPolicy.status });
        }
      }
      const res = validateAndCreateFolder(folders, {
        id: randomId("fld"),
        name: String(body.name || "پوشه جدید"),
        description: String(body.description || ""),
        parentId,
        allowUploads: body.allowUploads !== false,
        policy: (body.policy as FolderItem["policy"]) || undefined,
        maxFolders: isGlobal ? MAX_GLOBAL_FOLDERS : MAX_FOLDERS_PER_WORKSPACE,
      });
      if (!res.ok) {
        return NextResponse.json({ detail: res.error }, { status: res.status });
      }
      saveFolders(res.data.folders);
      persistPreviewState();
      return NextResponse.json({ folder: res.data.folder, folders: res.data.folders });
    }

    if (action === "update") {
      const folderId = String(body.folderId || body.folder_id || "");
      const candidateParent =
        body.parentId !== undefined
          ? (body.parentId as string | null)
          : body.parent_id !== undefined
            ? (body.parent_id as string | null)
            : undefined;
      if (wsGate && !isPreviewFolderAccessible(wsGate, folderId, folders)) {
        return NextResponse.json({ detail: "مجوز ویرایش این پوشه را ندارید." }, { status: 403 });
      }
      if (wsGate && candidateParent !== undefined && !isPreviewFolderAccessible(wsGate, candidateParent, folders)) {
        return NextResponse.json({ detail: "مجوز انتقال پوشه به مسیر مقصد را ندارید." }, { status: 403 });
      }
      const existing = folders.find((f) => f.id === folderId);
      if (!existing) return NextResponse.json({ detail: "پوشه یافت نشد." }, { status: 404 });
      const incomingPolicy = body.policy as FolderItem["policy"] | undefined;
      const unlockingReadOnly =
        incomingPolicy !== undefined && existing.policy?.readOnly === true && incomingPolicy?.readOnly === false;
      if (!unlockingReadOnly) {
        const mutCheck = evaluateGlobalMutationPolicy(folderId, folders, "edit");
        if (!mutCheck.allowed) {
          return NextResponse.json({ detail: mutCheck.reason }, { status: mutCheck.status });
        }
      }
      if (candidateParent && candidateParent !== existing.parentId) {
        const destCheck = evaluateGlobalMutationPolicy(candidateParent, folders, "create_child");
        if (!destCheck.allowed) {
          return NextResponse.json({ detail: destCheck.reason }, { status: destCheck.status });
        }
      }
      const res = validateAndUpdateFolder(folders, {
        folderId,
        name: body.name !== undefined ? String(body.name) : undefined,
        description: body.description !== undefined ? String(body.description) : undefined,
        parentId: candidateParent,
        allowUploads: body.allowUploads !== undefined ? Boolean(body.allowUploads) : undefined,
        policy: incomingPolicy,
      });
      if (!res.ok) {
        return NextResponse.json({ detail: res.error }, { status: res.status });
      }
      saveFolders(res.data.folders);
      persistPreviewState();
      return NextResponse.json({ folder: res.data.folder, folders: res.data.folders });
    }

    if (action === "delete") {
      const folderId = String(body.folderId || body.folder_id || "");
      const target = folders.find((f) => f.id === folderId);
      if (!target) return NextResponse.json({ detail: "پوشه یافت نشد." }, { status: 404 });
      if (wsGate && !isPreviewFolderAccessible(wsGate, folderId, folders)) {
        return NextResponse.json({ detail: "مجوز حذف این پوشه را ندارید." }, { status: 403 });
      }
      const delCheck = evaluateGlobalMutationPolicy(folderId, folders, "delete");
      if (!delCheck.allowed) {
        return NextResponse.json({ detail: delCheck.reason }, { status: delCheck.status });
      }
      const deleteMode =
        String(body.deleteMode || body.delete_mode || "move_up") === "cascade"
          ? "cascade"
          : "move_up";
      const wsScope = !isGlobal && state.workspaces[workspaceId]
        ? state.workspaces[workspaceId].scope
        : { all: true, folderIds: [], excludedFolderIds: [], documentIds: [], excludedDocumentIds: [] };
      const delRes = deleteFolderWithMode(folders, existingDocs, wsScope, folderId, deleteMode);
      if (!delRes.ok) {
        return NextResponse.json({ detail: delRes.error }, { status: delRes.status });
      }
      if (isGlobal) {
        const lib = state.globalLibraries[auth.user.uid];
        lib.folders = delRes.data.folders;
        lib.documents = delRes.data.documents;
        lib.updatedAt = new Date().toISOString();
      } else if (state.workspaces[workspaceId]) {
        const ws = state.workspaces[workspaceId];
        ws.folders = delRes.data.folders;
        ws.documents = delRes.data.documents;
        ws.scope = delRes.data.scope;
        ws.updatedAt = new Date().toISOString();
      }
      persistPreviewState();
      return NextResponse.json({
        removedFolderIds: delRes.data.removedFolderIds,
        folders: delRes.data.folders,
      });
    }

    return NextResponse.json({ detail: "عملیات پوشه پشتیبانی نمی‌شود." }, { status: 400 });
  }

  // Single workspace PATCH / DELETE
  const wsMatch = subPath.match(/^\/workspaces\/([^/]+)$/);
  if (wsMatch) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const wsId = decodeURIComponent(wsMatch[1]);
    const gate = resolveWorkspaceGate(wsId, auth.user.uid, auth.user.email);
    if (!gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    const ws = state.workspaces[wsId];

    if (method === "PATCH") {
      if (gate.role === "viewer") {
        return NextResponse.json({ detail: "دسترسی ویرایش فضای کاری ندارید." }, { status: 403 });
      }
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      if (typeof body.name === "string" && body.name.trim()) ws.name = body.name.trim().slice(0, 240);
      if (typeof body.description === "string") ws.description = body.description.slice(0, 2000);
      if (typeof body.airGapped === "boolean") ws.airGapped = body.airGapped;
      if (typeof body.domainKey === "string" && body.domainKey.trim()) {
        ws.domainKey = body.domainKey.trim();
      } else if (typeof body.domain_key === "string" && body.domain_key.trim()) {
        ws.domainKey = body.domain_key.trim();
      }
      if (body.domainProfile && typeof body.domainProfile === "object") {
        ws.domainProfile = body.domainProfile as Partial<DomainProfileConfig>;
      } else if (body.domain_profile && typeof body.domain_profile === "object") {
        ws.domainProfile = body.domain_profile as Partial<DomainProfileConfig>;
      }
      if (body.promptConfig && typeof body.promptConfig === "object") {
        ws.promptConfig = body.promptConfig as WorkspacePromptConfig;
      } else if (body.prompt_config && typeof body.prompt_config === "object") {
        ws.promptConfig = body.prompt_config as WorkspacePromptConfig;
      }
      if (body.scaffoldDefaultFolders === true || body.scaffold_default_folders === true) {
        const customProfiles = state.customDomainProfilesByUser[auth.user.uid] || [];
        const customMatch = customProfiles.find((p) => p.domainKey === ws.domainKey);
        const profile = mergeDomainProfile(ws.domainKey || "general", customMatch || ws.domainProfile);
        const existingNames = new Set(ws.folders.map((f) => f.name.trim()));
        const additions: FolderItem[] = profile.defaultFolders
          .filter((name) => !existingNames.has(name.trim()))
          .map((name, idx) => ({
            id: randomId(`fld_${idx}`),
            name,
            parentId: null,
            description: `پوشه پیش‌فرض دامنه ${profile.name}`,
            allowUploads: true,
          }));
        if (additions.length > 0) {
          ws.folders = [...ws.folders, ...additions];
        }
      }
      if (Array.isArray(body.folders)) {
        ws.folders = body.folders as FolderItem[];
        ws.documents = refreshDocumentFolderPaths(ws.documents, ws.folders);
      }
      if (body.scope && typeof body.scope === "object") ws.scope = body.scope as WorkspaceRecord["scope"];
      if (body.globalLibraryPolicy && typeof body.globalLibraryPolicy === "object") {
        ws.globalLibraryPolicy = body.globalLibraryPolicy as WorkspaceRecord["globalLibraryPolicy"];
      }
      ws.updatedAt = new Date().toISOString();
      persistPreviewState();
      return NextResponse.json({ workspace: serializeWorkspace(ws, gate) });
    }

    if (method === "DELETE") {
      if (gate.role !== "owner") {
        return NextResponse.json({ detail: "فقط مالک می‌تواند فضای کاری را حذف کند." }, { status: 403 });
      }
      delete state.workspaces[wsId];
      for (const [gid, g] of Object.entries(state.grants)) {
        if (g.workspaceId === wsId) delete state.grants[gid];
      }
      for (const [lid, l] of Object.entries(state.shareLinks)) {
        if (l.workspaceId === wsId) delete state.shareLinks[lid];
      }
      persistPreviewState();
      return NextResponse.json({ deleted: true, workspaceId: wsId });
    }
  }

  // Workspace documents list
  const wsDocsMatch = subPath.match(/^\/workspaces\/([^/]+)\/documents$/);
  if (wsDocsMatch && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const wsId = decodeURIComponent(wsDocsMatch[1]);
    const gate = resolveWorkspaceGate(wsId, auth.user.uid, auth.user.email);
    if (!gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    const ws = state.workspaces[wsId];
    const visibleDocs = ws.documents.filter((d) =>
      isPreviewDocumentAccessible(gate, d.id, d.folderId, ws.folders)
    );
    return NextResponse.json({ documents: visibleDocs });
  }

  // Single document GET / PATCH
  const wsDocMatch = subPath.match(/^\/workspaces\/([^/]+)\/documents\/([^/]+)$/);
  if (wsDocMatch) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const wsId = decodeURIComponent(wsDocMatch[1]);
    const docId = decodeURIComponent(wsDocMatch[2]);
    const gate = resolveWorkspaceGate(wsId, auth.user.uid, auth.user.email);
    if (!gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    const ws = state.workspaces[wsId];
    const docIdx = ws.documents.findIndex((d) => d.id === docId);
    if (docIdx === -1) return NextResponse.json({ detail: "سند یافت نشد." }, { status: 404 });
    let doc = ws.documents[docIdx];
    if (!isPreviewDocumentAccessible(gate, doc.id, doc.folderId, ws.folders)) {
      return NextResponse.json({ detail: "مجوز دسترسی به این سند یا پوشه والد آن را ندارید." }, { status: 403 });
    }

    if (method === "GET") {
      return NextResponse.json({
        document: {
          ...doc,
          rawText: doc.chunks.map((c) => c.text).join("\n\n"),
        },
      });
    }

    if (method === "PATCH") {
      if (gate.role === "viewer") {
        return NextResponse.json({ detail: "دسترسی ویرایش سند ندارید." }, { status: 403 });
      }
      if (doc.folderId) {
        const srcPol = evaluateGlobalMutationPolicy(doc.folderId, ws.folders, "edit");
        if (!srcPol.allowed) {
          return NextResponse.json({ detail: srcPol.reason }, { status: srcPol.status });
        }
      }
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      if (body.folderId !== undefined || body.folder_id !== undefined) {
        const nextFolder = (body.folderId ?? body.folder_id ?? null) as string | null;
        if (nextFolder !== doc.folderId) {
          if (!isPreviewFolderAccessible(gate, nextFolder, ws.folders)) {
            return NextResponse.json({ detail: "مجوز انتقال سند به پوشه مقصد را ندارید." }, { status: 403 });
          }
          const destPol = evaluateGlobalUploadPolicy({
            folderId: nextFolder,
            folders: ws.folders,
            existingDocuments: ws.documents.filter((d) => d.id !== doc.id),
            fileName: doc.title,
            format: doc.format,
            sizeBytes: doc.sizeBytes || 0,
            quotaLimitBytes: 500 * 1024 * 1024,
          });
          if (!destPol.allowed) {
            return NextResponse.json({ detail: destPol.reason }, { status: destPol.status });
          }
          doc = {
            ...doc,
            folderId: nextFolder,
            folderPath: buildFolderPath(ws.folders, nextFolder),
          };
        }
      }
      if (typeof body.title === "string" && body.title.trim()) {
        doc = renameDocumentMetadata(doc, body.title.trim().slice(0, 320));
      }
      if (typeof body.summary === "string") doc = { ...doc, summary: body.summary.slice(0, 1200) };
      if (typeof body.rawText === "string" || typeof body.raw_text === "string") {
        const text = String(body.rawText ?? body.raw_text ?? "");
        doc = {
          ...doc,
          chunks: buildChunksFromText(doc.id, doc.title, text),
          sizeBytes: Buffer.byteLength(text, "utf8"),
          summary: text.slice(0, 220),
        };
      }
      const now = new Date().toISOString();
      doc = { ...doc, updatedAt: now };
      ws.documents[docIdx] = doc;
      ws.updatedAt = now;
      persistPreviewState();
      return NextResponse.json({ document: doc });
    }
  }

  // Document trash / restore / purge
  const docActionMatch = subPath.match(/^\/workspaces\/([^/]+)\/documents\/([^/]+)\/(trash|restore|purge)$/);
  if (docActionMatch) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const wsId = decodeURIComponent(docActionMatch[1]);
    const docId = decodeURIComponent(docActionMatch[2]);
    const action = docActionMatch[3];
    const gate = resolveWorkspaceGate(wsId, auth.user.uid, auth.user.email);
    if (!gate || gate.role === "viewer") {
      return NextResponse.json({ detail: "دسترسی تغییر وضعیت سند ندارید." }, { status: 403 });
    }
    const ws = state.workspaces[wsId];
    if (!Array.isArray(ws.trashedDocuments)) ws.trashedDocuments = [];
    const targetDoc = ws.documents.find((d) => d.id === docId);
    const trashedTarget = ws.trashedDocuments.find((d) => d.id === docId);

    if (action === "restore") {
      if (!trashedTarget) {
        return NextResponse.json({ detail: "سند مورد نظر در سطل بازیافت یافت نشد." }, { status: 404 });
      }
      if (!isPreviewDocumentAccessible(gate, trashedTarget.id, trashedTarget.folderId, ws.folders)) {
        return NextResponse.json({ detail: "مجوز بازیابی این سند را ندارید." }, { status: 403 });
      }
      const restored: SourceDocument = { ...trashedTarget, deletedAt: undefined };
      ws.trashedDocuments = ws.trashedDocuments.filter((d) => d.id !== docId);
      ws.documents = [restored, ...ws.documents.filter((d) => d.id !== docId)];
      ws.updatedAt = new Date().toISOString();
      persistPreviewState();
      return NextResponse.json({ restored: true, documentId: docId, document: restored });
    }

    const activeOrTrashed = targetDoc || trashedTarget;
    if (!activeOrTrashed) {
      return NextResponse.json({ detail: "سند مورد نظر یافت نشد." }, { status: 404 });
    }
    if (!isPreviewDocumentAccessible(gate, activeOrTrashed.id, activeOrTrashed.folderId, ws.folders)) {
      return NextResponse.json({ detail: "مجوز تغییر وضعیت این سند را ندارید." }, { status: 403 });
    }
    if (activeOrTrashed.preventDelete) {
      return NextResponse.json({ detail: "این سند تحت قفل حقوقی (Legal Hold) است." }, { status: 403 });
    }
    if (activeOrTrashed.folderId) {
      const delCheck = evaluateGlobalMutationPolicy(activeOrTrashed.folderId, ws.folders, "delete");
      if (!delCheck.allowed) {
        return NextResponse.json({ detail: delCheck.reason }, { status: delCheck.status });
      }
    }

    const now = new Date().toISOString();
    if (action === "trash") {
      if (targetDoc) {
        ws.documents = ws.documents.filter((d) => d.id !== docId);
        ws.trashedDocuments = [
          { ...targetDoc, deletedAt: now },
          ...ws.trashedDocuments.filter((d) => d.id !== docId),
        ];
      }
      ws.updatedAt = now;
      persistPreviewState();
      return NextResponse.json({ trashed: true, documentId: docId });
    }

    ws.documents = ws.documents.filter((d) => d.id !== docId);
    ws.trashedDocuments = ws.trashedDocuments.filter((d) => d.id !== docId);
    ws.updatedAt = now;
    persistPreviewState();
    return NextResponse.json({ purged: true, documentId: docId });
  }

  // --- INGESTION UPLOAD / TEXT + JOB SSE ---
  if ((subPath === "/ingestion/upload" || subPath === "/ingestion/text") && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const contentType = (request.headers.get("content-type") || "").toLowerCase();

    let title = "سند جدید";
    let rawText = "";
    let format: DocumentFormat = "note";
    let sizeBytes = 0;
    let workspaceId = "";
    let folderId: string | null = null;
    let isGlobal = false;
    let sourceUrl: string | undefined;
    let domainKey: string | undefined;
    let subjectRef: string | undefined;
    let customTags: string[] | undefined;

    if (contentType.includes("multipart/form-data")) {
      const form = await request.formData();
      workspaceId = String(form.get("workspaceId") || form.get("workspace_id") || "");
      folderId = (form.get("folderId") || form.get("folder_id") || null) as string | null;
      isGlobal = String(form.get("isGlobal") || form.get("is_global") || "") === "true";
      domainKey = String(form.get("domainKey") || form.get("domain_key") || "").trim() || undefined;
      subjectRef = String(form.get("subjectRef") || form.get("subject_ref") || "").trim() || undefined;
      const rawTags = String(form.get("customTags") || form.get("custom_tags") || "").trim();
      if (rawTags) {
        customTags = rawTags
          .split(/[,،]+/)
          .map((t) => t.trim())
          .filter(Boolean);
      }
      const file = form.get("file");
      if (file instanceof File) {
        title = String(form.get("title") || file.name).trim() || file.name;
        format = detectFormat(file.name, "markdown");
        sizeBytes = file.size;
        const buf = Buffer.from(await file.arrayBuffer());
        rawText = await extractBinaryPreviewText(buf, format, title, file.type || "");
      } else {
        title = String(form.get("title") || "یادداشت جدید").trim();
        rawText = String(form.get("rawText") || form.get("raw_text") || "");
        sizeBytes = Buffer.byteLength(rawText, "utf8");
      }
    } else {
      const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
      workspaceId = String(body.workspaceId || body.workspace_id || "");
      folderId = (body.folderId || body.folder_id || null) as string | null;
      isGlobal = Boolean(body.isGlobal || body.is_global);
      title = String(body.title || "یادداشت جدید").trim();
      rawText = String(body.rawText || body.raw_text || body.content || "");
      format = (body.format as DocumentFormat) || detectFormat(title, "note");
      sizeBytes = Number(body.sizeBytes || Buffer.byteLength(rawText, "utf8"));
      sourceUrl = typeof body.sourceUrl === "string" ? body.sourceUrl : undefined;
      domainKey =
        typeof (body.domainKey || body.domain_key) === "string"
          ? String(body.domainKey || body.domain_key).trim() || undefined
          : undefined;
      subjectRef =
        typeof (body.subjectRef || body.subject_ref) === "string"
          ? String(body.subjectRef || body.subject_ref).trim() || undefined
          : undefined;
      if (Array.isArray(body.customTags || body.custom_tags)) {
        customTags = ((body.customTags || body.custom_tags) as unknown[])
          .map((t) => String(t).trim())
          .filter(Boolean);
      }
    }

    const effectiveDomainKey =
      domainKey || (!isGlobal && workspaceId ? state.workspaces[workspaceId]?.domainKey : undefined) || "general";
    const docId = randomId("doc");
    const now = new Date().toISOString();
    const chunks = buildChunksFromText(docId, title, rawText);
    const newDoc: SourceDocument = {
      id: docId,
      title: title.slice(0, 320),
      format,
      folderId: folderId || null,
      origin: isGlobal ? "global" : "workspace",
      originLabel: isGlobal ? "کتابخانه سراسری" : undefined,
      domainKey: effectiveDomainKey,
      subjectRef,
      customTags,
      contentSha256: sha256Hex(rawText || title),
      status: "ready",
      progressPercent: 100,
      sizeBytes: Math.max(sizeBytes, Buffer.byteLength(rawText, "utf8")),
      updatedAt: now,
      summary: (rawText.replace(/\s+/g, " ").trim() || title).slice(0, 220),
      sourceUrl,
      parseStrategy: format === "pdf" ? "text_layer" : format === "docx" ? "docx_native" : "manual",
      triageScore: 96,
      sectionCount: Math.max(1, Math.ceil(chunks.length / 2)),
      extractionStatus: "complete",
      chunks,
    };

    if (isGlobal) {
      const lib = state.globalLibraries[auth.user.uid];
      const verdict = evaluateGlobalUploadPolicy({
        folderId: newDoc.folderId,
        folders: lib.folders,
        existingDocuments: lib.documents,
        trashedDocuments: lib.trashedDocuments,
        fileName: newDoc.title,
        format: newDoc.format,
        sizeBytes: newDoc.sizeBytes,
        quotaLimitBytes: lib.quotaLimitBytes || DEFAULT_GLOBAL_QUOTA_BYTES,
      });
      if (!verdict.allowed) {
        return NextResponse.json({ detail: verdict.reason || "بارگذاری مجاز نیست." }, { status: verdict.status });
      }
      newDoc.folderPath = verdict.folderPath || buildFolderPath(lib.folders, newDoc.folderId);
      lib.documents = [newDoc, ...lib.documents];
      lib.updatedAt = now;
    } else {
      const gate = resolveWorkspaceGate(workspaceId, auth.user.uid, auth.user.email);
      if (!gate || gate.role === "viewer") {
        return NextResponse.json({ detail: "دسترسی بارگذاری در این فضای کاری ندارید." }, { status: 403 });
      }
      const ws = state.workspaces[workspaceId];
      if (!isPreviewFolderAccessible(gate, newDoc.folderId, ws.folders)) {
        return NextResponse.json({ detail: "مجوز بارگذاری در این پوشه برای شما محدود شده است." }, { status: 403 });
      }
      const verdict = evaluateGlobalUploadPolicy({
        folderId: newDoc.folderId,
        folders: ws.folders,
        existingDocuments: ws.documents,
        fileName: newDoc.title,
        format: newDoc.format,
        sizeBytes: newDoc.sizeBytes,
        quotaLimitBytes: 500 * 1024 * 1024,
      });
      if (!verdict.allowed) {
        return NextResponse.json({ detail: verdict.reason || "بارگذاری در این پوشه مجاز نیست." }, { status: verdict.status });
      }
      newDoc.folderPath = verdict.folderPath || buildFolderPath(ws.folders, newDoc.folderId);
      ws.documents = [newDoc, ...ws.documents];
      ws.updatedAt = now;
    }

    const jobId = randomId("job");
    state.jobs[jobId] = {
      id: jobId,
      ownerId: auth.user.uid,
      workspaceId: isGlobal ? null : workspaceId,
      isGlobal,
      documentId: docId,
      title: newDoc.title,
      status: "completed",
      stage: "indexed",
      progressPercent: 100,
      error: null,
      createdAt: now,
      updatedAt: now,
    };
    persistPreviewState();

    return NextResponse.json(
      {
        jobId,
        documentId: docId,
        document: newDoc,
        status: "queued",
      },
      { status: 202 }
    );
  }

  // Job status + SSE progress stream
  const jobSseMatch = subPath.match(/^\/ingestion\/jobs\/([^/]+)\/events$/);
  if (jobSseMatch && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const jobId = decodeURIComponent(jobSseMatch[1]);
    const job = state.jobs[jobId];
    if (!job || job.ownerId !== auth.user.uid) {
      return NextResponse.json({ detail: "وظیفه یافت نشد." }, { status: 404 });
    }
    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        const stages = [
          { stage: "extracting", label: "استخراج متن و ساختار سند", progress: 30 },
          { stage: "chunking", label: "بخش‌بندی سلسله‌مراتبی و جداول", progress: 65 },
          { stage: "embedding", label: "برداری‌سازی ۳-لایه در Qdrant", progress: 90 },
          { stage: "completed", label: "سند آماده پژوهش است", progress: 100, status: "completed" },
        ];
        for (const s of stages) {
          controller.enqueue(
            encoder.encode(
              `event: progress\ndata: ${JSON.stringify({ jobId, documentId: job.documentId, ...s })}\n\n`
            )
          );
          await new Promise((r) => setTimeout(r, 90));
        }
        controller.enqueue(
          encoder.encode(`event: done\ndata: ${JSON.stringify({ jobId, documentId: job.documentId, status: "completed" })}\n\n`)
        );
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

  const jobMatch = subPath.match(/^\/ingestion\/jobs\/([^/]+)$/);
  if (jobMatch && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const job = state.jobs[decodeURIComponent(jobMatch[1])];
    if (!job || job.ownerId !== auth.user.uid) {
      return NextResponse.json({ detail: "وظیفه یافت نشد." }, { status: 404 });
    }
    return NextResponse.json({ job });
  }

  // Document reindex / retry-sections
  const docReindexMatch = subPath.match(/^\/ingestion\/documents\/([^/]+)\/(reindex|retry-sections)$/);
  if (docReindexMatch && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const docId = decodeURIComponent(docReindexMatch[1]);
    const now = new Date().toISOString();
    let targetDoc: SourceDocument | null = null;
    let targetWsId: string | null = null;
    let isGlobal = false;

    for (const ws of Object.values(state.workspaces)) {
      const gate = resolveWorkspaceGate(ws.id, auth.user.uid, auth.user.email);
      if (!gate || gate.role === "viewer") continue;
      const found = ws.documents.find((d) => d.id === docId);
      if (found) {
        if (!isPreviewDocumentAccessible(gate, found.id, found.folderId, ws.folders)) {
          return NextResponse.json({ detail: "مجوز بازنمایه‌سازی این سند را ندارید." }, { status: 403 });
        }
        targetDoc = found;
        targetWsId = ws.id;
        ws.updatedAt = now;
        break;
      }
    }
    if (!targetDoc) {
      const lib = state.globalLibraries[auth.user.uid];
      const found = lib?.documents.find((d) => d.id === docId);
      if (found) {
        targetDoc = found;
        isGlobal = true;
        lib.updatedAt = now;
      }
    }
    if (!targetDoc) {
      return NextResponse.json({ detail: "سند موردنظر برای بازنمایه‌سازی یافت نشد." }, { status: 404 });
    }
    const rawText = targetDoc.chunks.map((c) => c.text).join("\n\n") || targetDoc.summary || targetDoc.title;
    targetDoc.chunks = buildChunksFromText(targetDoc.id, targetDoc.title, rawText);
    targetDoc.status = "ready";
    targetDoc.progressPercent = 100;
    targetDoc.extractionStatus = "complete";
    targetDoc.updatedAt = now;

    const jobId = randomId("job");
    state.jobs[jobId] = {
      id: jobId,
      ownerId: auth.user.uid,
      workspaceId: targetWsId,
      isGlobal,
      documentId: targetDoc.id,
      title: targetDoc.title,
      status: "completed",
      stage: "indexed",
      progressPercent: 100,
      error: null,
      createdAt: now,
      updatedAt: now,
    };
    persistPreviewState();
    return NextResponse.json({
      jobId,
      documentId: targetDoc.id,
      status: "completed",
      document: targetDoc,
    });
  }

  // Embedding index registry (GET / POST activate)
  if (subPath === "/ingestion/indexes" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const rag = state.settingsByUser[auth.user.uid].ragConfig;
    return NextResponse.json({
      activeIndexId: rag.activeIndexId,
      indexes: rag.embeddingIndexes || [],
    });
  }

  if (subPath === "/ingestion/indexes/activate" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const rag = state.settingsByUser[auth.user.uid].ragConfig;
    const requestedId = typeof body.indexId === "string" ? body.indexId.trim() : "";
    const activeExisting = rag.embeddingIndexes.find((idx) => idx.id === rag.activeIndexId) || rag.embeddingIndexes[0];
    const modelId = String(body.modelId || activeExisting?.modelId || "bge-m3").trim();
    const dimensions = Number(body.dimensions || activeExisting?.dimensions || 1024);
    const label = String(body.label || `${modelId} (${dimensions}d)`).trim();
    const runnerKind =
      body.runnerKind === "gemini" || body.runnerKind === "local_lexical_fallback"
        ? body.runnerKind
        : "openai_compatible";
    const baseUrl = String(body.baseUrl || activeExisting?.baseUrl || "http://127.0.0.1:11434/v1").trim();
    const now = new Date().toISOString();

    let nextId = requestedId;
    const existingList = [...(rag.embeddingIndexes || [])];
    const existing = nextId ? existingList.find((idx) => idx.id === nextId) : undefined;
    if (existing) {
      rag.embeddingIndexes = existingList.map((idx) => ({
        ...idx,
        state: idx.id === existing.id ? ("active" as const) : ("retired" as const),
      }));
      rag.activeIndexId = existing.id;
    } else {
      nextId = nextId || `idx_${modelId.replace(/[^a-zA-Z0-9_-]/g, "_")}_${dimensions}d`;
      const created = {
        id: nextId,
        label,
        runnerKind: runnerKind as "openai_compatible" | "gemini" | "local_lexical_fallback",
        baseUrl,
        modelId,
        dimensions,
        sendDimensionsParam: Boolean(body.sendDimensionsParam),
        cosineFloor: Number(body.cosineFloor ?? 0.32),
        semanticWeight: Number(body.semanticWeight ?? 0.65),
        queryPrefix: typeof body.queryPrefix === "string" ? body.queryPrefix : undefined,
        documentPrefix: typeof body.documentPrefix === "string" ? body.documentPrefix : undefined,
        maxTokens: Number(body.maxTokens ?? 8192),
        state: "active" as const,
        chunkCount: Object.values(state.workspaces).reduce(
          (acc, ws) => acc + ws.documents.reduce((s, d) => s + d.chunks.length, 0),
          0
        ),
        createdAt: now,
      };
      rag.embeddingIndexes = [
        created,
        ...existingList
          .filter((idx) => idx.id !== nextId)
          .map((idx) => ({ ...idx, state: "retired" as const })),
      ];
      rag.activeIndexId = nextId;
    }
    persistPreviewState();
    return NextResponse.json({
      activeIndexId: rag.activeIndexId,
      indexes: rag.embeddingIndexes,
    });
  }

  // --- WEB SEARCH (SEARXNG) ---
  if (subPath === "/web-import/search" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const s = state.settingsByUser[auth.user.uid];
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const query = String(body.query || "").trim();
    const limit = Math.min(20, Math.max(1, Number(body.limit || 8)));
    const airGapped = Boolean(body.airGapped ?? body.air_gapped ?? s?.airGapped);
    if (!query) {
      return NextResponse.json({ detail: "عبارت جست‌وجو خالی است." }, { status: 400 });
    }
    if (airGapped) {
      return NextResponse.json(
        { detail: "جست‌وجوی وب در حالت ایزوله (Air-Gapped) غیرفعال است." },
        { status: 403 }
      );
    }
    const searxUrl = (s?.searxUrl || process.env.SEARXNG_URL || "").trim().replace(/\/+$/, "");
    if (!searxUrl) {
      return NextResponse.json(
        { detail: "نشانی موتور جست‌وجوی SearxNG در تنظیمات پیکربندی نشده است." },
        { status: 503 }
      );
    }
    const allowedHosts = s?.egressRules.filter((r) => r.allowed).map((r) => r.host) || null;
    const check = validatePreviewEgressUrl(searxUrl, {
      allowLoopback: true,
      serverCeilingEnv: "ALLOWED_WEB_IMPORT_HOSTS",
      userAllowlist: allowedHosts,
    });
    if (!check.valid || !check.normalized) {
      return NextResponse.json({ detail: check.error || "نشانی SearxNG توسط گارد امنیتی رد شد." }, { status: 400 });
    }
    try {
      const searchUrl = `${check.normalized}/search?q=${encodeURIComponent(query)}&format=json&language=fa`;
      const res = await fetch(searchUrl, {
        signal: AbortSignal.timeout(10_000),
        headers: { Accept: "application/json", "User-Agent": "LenzResearchBot/2.0" },
      });
      if (!res.ok) {
        return NextResponse.json({ detail: `خطای SearxNG (HTTP ${res.status}).` }, { status: 502 });
      }
      const data = (await res.json()) as {
        results?: Array<{ title?: string; url?: string; content?: string; engine?: string }>;
      };
      const results = (Array.isArray(data.results) ? data.results : []).slice(0, limit).map((item) => ({
        title: String(item.title || item.url || "بدون عنوان"),
        url: String(item.url || ""),
        snippet: String(item.content || "").slice(0, 320),
        engine: String(item.engine || "searxng"),
      }));
      return NextResponse.json({ results, sourceNode: "searxng" });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "خطای اتصال به SearxNG";
      return NextResponse.json({ detail: `اتصال واقعی به SearxNG برقرار نشد: ${msg}` }, { status: 502 });
    }
  }

  // --- WEB IMPORT ---
  if (subPath === "/web-import/fetch" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const url = String(body.url || "").trim();
    const airGapped = Boolean(body.airGapped ?? body.air_gapped ?? state.settingsByUser[auth.user.uid]?.airGapped);
    if (airGapped) {
      return NextResponse.json(
        { detail: "درون‌ریزی وب در حالت ایزوله (Air-Gapped) مسدود است." },
        { status: 403 }
      );
    }
    const settings = state.settingsByUser[auth.user.uid];
    const allowedHosts = settings?.egressRules.filter((r) => r.allowed).map((r) => r.host) || null;
    const check = validatePreviewEgressUrl(url, {
      allowLoopback: false,
      serverCeilingEnv: "ALLOWED_WEB_IMPORT_HOSTS",
      userAllowlist: allowedHosts,
    });
    if (!check.valid || !check.normalized) {
      return NextResponse.json({ detail: check.error || "نشانی وب مسدود شد." }, { status: 400 });
    }

    try {
      const res = await fetch(check.normalized, {
        redirect: "manual",
        signal: AbortSignal.timeout(10_000),
        headers: { "User-Agent": "LenzResearchBot/2.0" },
      });
      if (!res.ok) {
        return NextResponse.json({ detail: `خطای دریافت صفحه وب (HTTP ${res.status}).` }, { status: 502 });
      }
      const html = (await res.text()).slice(0, 300_000);
      const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      const cleanText = html
        .replace(/<script[\s\S]*?<\/script>/gi, " ")
        .replace(/<style[\s\S]*?<\/style>/gi, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 40_000);
      return NextResponse.json({
        sourceType: "web",
        url: check.normalized,
        title: titleMatch?.[1]?.trim() || new URL(check.normalized).hostname,
        content: cleanText || `محتوای استخراج‌شده از ${check.normalized}`,
        format: "web",
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "خطای شبکه هنگام دریافت صفحه وب";
      return NextResponse.json(
        { detail: `دریافت واقعی صفحه وب ناموفق بود: ${msg}` },
        { status: 502 }
      );
    }
  }

  // --- TRANSFORMS ---
  if ((subPath === "/transforms/run" || subPath === "/transforms/execute") && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const workspaceId = String(body.workspaceId || body.workspace_id || "");
    const operation = String(body.operation || "pdf-merge");
    const documentIds = Array.isArray(body.documentIds) ? (body.documentIds as string[]) : [];
    const customTitle = typeof body.outputTitle === "string" && body.outputTitle.trim() ? body.outputTitle.trim() : "";
    const gate = resolveWorkspaceGate(workspaceId, auth.user.uid, auth.user.email);
    if (!gate || gate.role === "viewer") {
      return NextResponse.json({ detail: "دسترسی اجرای تبدیل اسناد ندارید." }, { status: 403 });
    }
    const ws = state.workspaces[workspaceId];
    const sources = ws.documents.filter(
      (d) => documentIds.includes(d.id) && isPreviewDocumentAccessible(gate, d.id, d.folderId, ws.folders)
    );
    const outFolderId =
      !isPreviewFolderAccessible(gate, null, ws.folders) && sources[0]?.folderId
        ? sources[0].folderId
        : null;
    if (!isPreviewFolderAccessible(gate, outFolderId, ws.folders)) {
      return NextResponse.json({ detail: "مجوز ذخیره خروجی تبدیل در پوشه مقصد را ندارید." }, { status: 403 });
    }
    const combinedText =
      sources.map((s) => `## ${s.title}\n${s.chunks.map((c) => c.text).join("\n")}`).join("\n\n") ||
      `خروجی عملیات تبدیل ${operation}`;
    const docId = randomId("doc");
    const now = new Date().toISOString();
    const outTitle = customTitle || `خروجی ${operation} (${sources.length || 1} سند)`;
    const outDoc: SourceDocument = {
      id: docId,
      title: outTitle.slice(0, 320),
      format: "markdown",
      folderId: outFolderId,
      folderPath: buildFolderPath(ws.folders, outFolderId),
      status: "ready",
      sizeBytes: Buffer.byteLength(combinedText, "utf8"),
      updatedAt: now,
      summary: `تولیدشده توسط عملیات تبدیل ${operation} از ${sources.length} سند منتخب.`,
      chunks: buildChunksFromText(docId, outTitle, combinedText),
    };
    ws.documents = [outDoc, ...ws.documents];
    ws.updatedAt = now;
    persistPreviewState();
    return NextResponse.json({ document: outDoc, output: outDoc, operation }, { status: 201 });
  }

  // --- GLOBAL LIBRARY ---
  if (subPath === "/global-library" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    return NextResponse.json({ globalLibrary: state.globalLibraries[auth.user.uid] });
  }

  if (subPath === "/global-library" && method === "PATCH") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const lib = state.globalLibraries[auth.user.uid];
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (typeof body.name === "string") lib.name = body.name.slice(0, 200);
    if (typeof body.description === "string") lib.description = body.description.slice(0, 1000);
    if (Array.isArray(body.folders)) lib.folders = body.folders as FolderItem[];
    if (Array.isArray(body.trashedFolders)) lib.trashedFolders = body.trashedFolders as FolderItem[];
    if (Array.isArray(body.documents)) lib.documents = body.documents as SourceDocument[];
    if (Array.isArray(body.trashedDocuments)) lib.trashedDocuments = body.trashedDocuments as SourceDocument[];
    lib.updatedAt = new Date().toISOString();
    persistPreviewState();
    return NextResponse.json({ globalLibrary: lib });
  }

  if (subPath === "/global-library/promote" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    const workspaceId = String(body.workspaceId || body.workspace_id || "");
    const documentId = String(body.documentId || body.document_id || "");
    const targetFolderId = (body.targetFolderId ?? body.target_folder_id ?? null) as string | null;
    const ws = state.workspaces[workspaceId];
    const gate = resolveWorkspaceGate(workspaceId, auth.user.uid, auth.user.email);
    if (!ws || !gate) return NextResponse.json({ detail: "فضای کاری یافت نشد." }, { status: 404 });
    const src = ws.documents.find((d) => d.id === documentId);
    if (!src) return NextResponse.json({ detail: "سند یافت نشد." }, { status: 404 });
    if (!isPreviewDocumentAccessible(gate, src.id, src.folderId, ws.folders)) {
      return NextResponse.json({ detail: "مجوز ارتقا یا دسترسی به این سند را ندارید." }, { status: 403 });
    }
    const lib = state.globalLibraries[auth.user.uid];
    const destPol = evaluateGlobalUploadPolicy({
      folderId: targetFolderId,
      folders: lib.folders,
      existingDocuments: lib.documents,
      trashedDocuments: lib.trashedDocuments,
      fileName: src.title,
      format: src.format,
      sizeBytes: src.sizeBytes || 0,
      quotaLimitBytes: lib.quotaLimitBytes || DEFAULT_GLOBAL_QUOTA_BYTES,
    });
    if (!destPol.allowed) {
      return NextResponse.json({ detail: destPol.reason || "پوشه مقصد کتابخانه سراسری مجاز نیست." }, { status: destPol.status });
    }
    const cloned: SourceDocument = {
      ...JSON.parse(JSON.stringify(src)),
      id: randomId("gdoc"),
      origin: "global",
      originLabel: "کتابخانه سراسری",
      folderId: targetFolderId,
      folderPath: destPol.folderPath || buildFolderPath(lib.folders, targetFolderId),
      updatedAt: new Date().toISOString(),
    };
    lib.documents = [cloned, ...lib.documents];
    lib.updatedAt = cloned.updatedAt;
    persistPreviewState();
    return NextResponse.json({ document: cloned, globalLibrary: lib }, { status: 201 });
  }

  const globalDocAction = subPath.match(/^\/global-library\/documents\/([^/]+)\/(trash|restore|purge)$/);
  if (globalDocAction) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const lib = state.globalLibraries[auth.user.uid];
    const docId = decodeURIComponent(globalDocAction[1]);
    const action = globalDocAction[2];
    const now = new Date().toISOString();
    if (action === "trash") {
      const target = lib.documents.find((d) => d.id === docId);
      if (!target) return NextResponse.json({ detail: "سند یافت نشد." }, { status: 404 });
      if (target.preventDelete) {
        return NextResponse.json({ detail: "این سند تحت قفل حقوقی (Legal Hold) است." }, { status: 403 });
      }
      if (target.folderId) {
        const delCheck = evaluateGlobalMutationPolicy(target.folderId, lib.folders, "delete");
        if (!delCheck.allowed) {
          return NextResponse.json({ detail: delCheck.reason }, { status: delCheck.status });
        }
      }
      lib.documents = lib.documents.filter((d) => d.id !== docId);
      lib.trashedDocuments = [
        { ...target, deletedAt: now, originalFolderId: target.folderId, originalFolderPath: target.folderPath },
        ...lib.trashedDocuments,
      ];
    } else if (action === "restore") {
      const target = lib.trashedDocuments.find((d) => d.id === docId);
      if (!target) return NextResponse.json({ detail: "سند در سطل بازیافت یافت نشد." }, { status: 404 });
      lib.trashedDocuments = lib.trashedDocuments.filter((d) => d.id !== docId);
      const restored = { ...target };
      delete restored.deletedAt;
      lib.documents = [restored, ...lib.documents];
    } else if (action === "purge") {
      const activeTarget = lib.documents.find((d) => d.id === docId);
      const trashedTarget = lib.trashedDocuments.find((d) => d.id === docId);
      const checkTarget = activeTarget || trashedTarget;
      if (checkTarget?.preventDelete) {
        return NextResponse.json({ detail: "این سند تحت قفل حقوقی (Legal Hold) است." }, { status: 403 });
      }
      if (activeTarget?.folderId) {
        const delCheck = evaluateGlobalMutationPolicy(activeTarget.folderId, lib.folders, "delete");
        if (!delCheck.allowed) {
          return NextResponse.json({ detail: delCheck.reason }, { status: delCheck.status });
        }
      }
      lib.trashedDocuments = lib.trashedDocuments.filter((d) => d.id !== docId);
      lib.documents = lib.documents.filter((d) => d.id !== docId);
    }
    lib.updatedAt = now;
    persistPreviewState();
    return NextResponse.json({ ok: true, globalLibrary: lib });
  }

  if (subPath === "/global-library/trash/empty" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const lib = state.globalLibraries[auth.user.uid];
    lib.trashedDocuments = [];
    lib.trashedFolders = [];
    lib.updatedAt = new Date().toISOString();
    persistPreviewState();
    return NextResponse.json({ emptied: true, globalLibrary: lib });
  }

  return null;
}
