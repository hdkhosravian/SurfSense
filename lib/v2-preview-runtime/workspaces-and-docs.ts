import { NextRequest, NextResponse } from "next/server";
import { requirePreviewUser } from "@/lib/v2-preview-runtime/auth";
import {
  getPreviewState,
  isPreviewOffline,
  persistPreviewState,
  previewAllowedHosts,
  randomId,
  seedNewUserData,
  sha256Hex,
  validatePreviewEgressUrl,
} from "@/lib/v2-preview-runtime/store";
import {
  compilePreviewWorkspaceGate,
  copyPreviewDenials,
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
  EmbeddingIndex,
  FolderItem,
  GlobalLibraryState,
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
    trashedDocuments?: SourceDocument[];
  },
  gateOrRole: PreviewWorkspaceGate | string
) {
  // The real list carries headers only; documents and chats have their own routes.
  const {
    documents: _documents,
    trashedDocuments: _trashedDocuments,
    threads: _threads,
    artifacts: _artifacts,
    redlines: _redlines,
    questionnaireRows: _questionnaireRows,
    ...header
  } = ws;
  if (typeof gateOrRole === "string" || gateOrRole.isOwner) {
    return { ...header, accessRole: typeof gateOrRole === "string" ? gateOrRole : gateOrRole.role };
  }
  return {
    ...header,
    folders: ws.folders.filter((f) => isPreviewFolderAccessible(gateOrRole, f.id, ws.folders)),
    accessRole: gateOrRole.role,
  };
}

function documentText(doc: SourceDocument): string {
  return doc.rawText ?? doc.chunks.map((c) => c.text).join("\n\n");
}

/** A list item: everything but the text, sections, chunks and tables. */
function documentHeader(doc: SourceDocument): SourceDocument {
  const { rawText: _rawText, sections: _sections, extractedTables: _tables, ...header } = doc;
  return { ...header, isDeleted: Boolean(doc.deletedAt), chunkCount: doc.chunks.length, chunks: [] };
}

function documentDetail(doc: SourceDocument): SourceDocument {
  return { ...doc, detailLoaded: true, chunkCount: doc.chunks.length, rawText: documentText(doc) };
}

function serializeGlobalLibrary(lib: GlobalLibraryState): GlobalLibraryState {
  return {
    ...lib,
    documents: lib.documents.map(documentHeader),
    trashedDocuments: lib.trashedDocuments.map(documentHeader),
  };
}

function toTrash(doc: SourceDocument, now: string): SourceDocument {
  return { ...doc, deletedAt: now, originalFolderId: doc.folderId, originalFolderPath: doc.folderPath };
}

/** Put a document back in its folder, or in the root when the folder is gone. */
function fromTrash(doc: SourceDocument, folders: FolderItem[]): SourceDocument {
  const { deletedAt: _deletedAt, originalFolderId, originalFolderPath: _path, ...rest } = doc;
  const folderId = folders.some((f) => f.id === originalFolderId) ? originalFolderId ?? null : null;
  return { ...rest, folderId, folderPath: buildFolderPath(folders, folderId) };
}

/** The document, when this person may open it, or change it with `write`. */
export function findOpenDocument(
  user: { uid: string; email: string },
  docId: string,
  { write = false }: { write?: boolean } = {}
): SourceDocument | undefined {
  const state = getPreviewState();
  const inWorkspaces = Object.values(state.workspaces).flatMap((ws) => {
    const gate = resolveWorkspaceGate(ws.id, user.uid, user.email);
    return gate && !(write && gate.role === "viewer")
      ? ws.documents.filter((d) => isPreviewDocumentAccessible(gate, d.id, d.folderId, ws.folders))
      : [];
  });
  return [...inWorkspaces, ...(state.globalLibraries[user.uid]?.documents ?? [])].find((d) => d.id === docId);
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
      const now = new Date().toISOString();
      const removedDocs = existingDocs
        .filter((d) => delRes.data.removedDocumentIds.includes(d.id))
        .map((d) => toTrash(d, now));
      if (isGlobal) {
        const lib = state.globalLibraries[auth.user.uid];
        lib.folders = delRes.data.folders;
        lib.documents = delRes.data.documents;
        lib.trashedDocuments = [...removedDocs, ...lib.trashedDocuments];
        lib.trashedFolders = [
          { ...target, deletedAt: now, originalParentId: target.parentId ?? null, originalPath: buildFolderPath(folders, folderId) },
          ...lib.trashedFolders,
        ];
        lib.updatedAt = now;
      } else if (state.workspaces[workspaceId]) {
        const ws = state.workspaces[workspaceId];
        ws.folders = delRes.data.folders;
        ws.documents = delRes.data.documents;
        ws.trashedDocuments = [...removedDocs, ...(ws.trashedDocuments ?? [])];
        ws.scope = delRes.data.scope;
        ws.updatedAt = now;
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
      if (typeof body.airGapped === "boolean" && gate.role !== "owner" && gate.role !== "admin") {
        return NextResponse.json({ detail: "تنها مالک یا مدیر فضا می‌تواند حالت آفلاین را تغییر دهد." }, { status: 403 });
      }
      if (typeof body.name === "string" && body.name.trim()) ws.name = body.name.trim().slice(0, 240);
      if (typeof body.description === "string") ws.description = body.description.slice(0, 2000);
      if (typeof body.airGapped === "boolean") ws.airGapped = body.airGapped;
      if (typeof body.domainKey === "string" && body.domainKey.trim()) {
        // The changes of another domain do not belong to the new one.
        if (body.domainKey.trim() !== ws.domainKey) ws.domainProfile = undefined;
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
        const customProfiles = state.customDomainProfilesByUser[ws.ownerId] || [];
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
    const withDeleted = request.nextUrl.searchParams.get("include_deleted") === "true";
    const visibleDocs = [...ws.documents, ...(withDeleted ? ws.trashedDocuments ?? [] : [])].filter((d) =>
      isPreviewDocumentAccessible(gate, d.id, d.folderId, ws.folders)
    );
    return NextResponse.json({ documents: visibleDocs.map(documentHeader) });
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
      return NextResponse.json({ document: documentDetail(doc) });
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
        if (!text.trim()) {
          return NextResponse.json({ detail: "متن یادداشت نمی‌تواند خالی باشد." }, { status: 400 });
        }
        doc = {
          ...doc,
          rawText: text,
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
      return NextResponse.json({ document: documentHeader(doc) });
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
      const restored = fromTrash(trashedTarget, ws.folders);
      ws.trashedDocuments = ws.trashedDocuments.filter((d) => d.id !== docId);
      ws.documents = [restored, ...ws.documents.filter((d) => d.id !== docId)];
      ws.updatedAt = new Date().toISOString();
      persistPreviewState();
      return NextResponse.json({ restored: true, documentId: docId, document: documentHeader(restored) });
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
          toTrash(targetDoc, now),
          ...ws.trashedDocuments.filter((d) => d.id !== docId),
        ];
      }
      ws.updatedAt = now;
      persistPreviewState();
      return NextResponse.json({ trashed: true, documentId: docId });
    }

    if (!trashedTarget) {
      return NextResponse.json({ detail: "نخست سند را به سطل بازیافت منتقل کنید." }, { status: 409 });
    }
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
    let contentSha256 = "";
    let supersedesDocId: string | undefined;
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
      supersedesDocId = String(form.get("supersedesDocId") || "") || undefined;
      const file = form.get("file");
      if (file instanceof File) {
        title = String(form.get("title") || file.name).trim() || file.name;
        format = detectFormat(file.name, "markdown");
        sizeBytes = file.size;
        const buf = Buffer.from(await file.arrayBuffer());
        contentSha256 = sha256Hex(buf);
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

    if (!rawText.trim()) {
      return NextResponse.json({ detail: "متن سند خالی است." }, { status: 400 });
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
      contentSha256: contentSha256 || sha256Hex(rawText),
      supersedesDocId,
      rawText,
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

    const replaceOlder = (d: SourceDocument) =>
      d.id === supersedesDocId ? { ...d, isSuperseded: true } : d;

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
      lib.documents = [newDoc, ...lib.documents.map(replaceOlder)];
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
      ws.documents = [newDoc, ...ws.documents.map(replaceOlder)];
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
        document: documentHeader(newDoc),
        status: "queued",
      },
      { status: 202 }
    );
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
    const rawText = documentText(targetDoc) || targetDoc.summary || targetDoc.title;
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
      status: "queued",
    });
  }

  // The preview keeps the text only, so that is what it hands out.
  const docDownloadMatch = subPath.match(/^\/ingestion\/documents\/([^/]+)\/download$/);
  if (docDownloadMatch && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    const docId = decodeURIComponent(docDownloadMatch[1]);
    const doc = findOpenDocument(auth.user, docId);
    if (!doc) return NextResponse.json({ detail: "سند یافت نشد." }, { status: 404 });
    return new Response(documentText(doc), {
      headers: {
        "Content-Type": "text/markdown; charset=utf-8",
        "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(`${doc.title}.md`)}`,
      },
    });
  }

  // Embedding index registry (GET / POST activate)
  if ((subPath === "/ingestion/indexes" && method === "GET") || (subPath === "/ingestion/indexes/activate" && method === "POST")) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const settings = state.settingsByUser[auth.user.uid];
    let target: EmbeddingIndex | undefined;
    if (method === "POST") {
      const { indexId, ...draft } = (await request.json().catch(() => ({}))) as Partial<EmbeddingIndex> & { indexId?: string };
      if (indexId && Object.keys(draft).length > 0) {
        return NextResponse.json(
          { detail: "نمایه موجود با مدل خودش دوباره ساخته می‌شود؛ برای مدل دیگر نمایه تازه بسازید." },
          { status: 422 }
        );
      }
      target = settings.embeddingIndexes.find((index) => index.id === indexId);
      if (indexId && !target) return NextResponse.json({ detail: "نمایه یافت نشد." }, { status: 404 });
      const owned = Object.values(state.workspaces).filter((ws) => ws.ownerId === auth.user.uid);
      const documents =
        owned.reduce((sum, ws) => sum + ws.documents.length, 0) +
        (state.globalLibraries[auth.user.uid]?.documents.length ?? 0);
      target ??= {
        id: randomId("idx"),
        label: draft.label || draft.modelId || "فقط واژه‌ها",
        modelId: draft.modelId ?? "",
        runnerKind: draft.runnerKind ?? "openai_compatible",
        baseUrl: draft.baseUrl ?? "",
        dimensions: Number(draft.dimensions ?? 1024),
        sendDimensionsParam: draft.sendDimensionsParam !== false,
        queryPrefix: draft.queryPrefix ?? "",
        documentPrefix: draft.documentPrefix ?? "",
        cosineFloor: Number(draft.cosineFloor ?? 0.32),
        status: "building",
        documentsDone: 0,
        documentsTotal: documents,
        error: null,
        createdAt: new Date().toISOString(),
      };
      // The sample documents have no vectors, so there is nothing to wait for.
      for (const index of settings.embeddingIndexes) if (index.status === "active") index.status = "inactive";
      Object.assign(target, { status: "active", documentsDone: documents, documentsTotal: documents });
      settings.embeddingIndexes = [target, ...settings.embeddingIndexes.filter((index) => index !== target)];
      persistPreviewState();
    }
    return NextResponse.json(
      {
        ...(target ? { indexId: target.id } : {}),
        activeIndexId: settings.embeddingIndexes.find((index) => index.status === "active")?.id ?? null,
        indexes: settings.embeddingIndexes,
      },
      { status: target ? 202 : 200 }
    );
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
    if (!query) {
      return NextResponse.json({ detail: "عبارت جست‌وجو خالی است." }, { status: 400 });
    }
    if (isPreviewOffline(auth.user.uid, body.workspaceId, body.airGapped)) {
      return NextResponse.json(
        { detail: "حالت آفلاین روشن است؛ هیچ نشانی بیرونی خوانده نمی‌شود." },
        { status: 403 }
      );
    }
    const searxUrl = (s?.searxUrl || process.env.SEARXNG_BASE_URL || "").trim().replace(/\/+$/, "");
    if (!searxUrl) {
      return NextResponse.json(
        { detail: "نشانی موتور جست‌وجوی SearxNG در تنظیمات پیکربندی نشده است." },
        { status: 503 }
      );
    }
    const check = validatePreviewEgressUrl(searxUrl, {
      allowLoopback: true,
      serverCeilingEnv: "ALLOWED_WEB_IMPORT_HOSTS",
      userAllowlist: previewAllowedHosts(auth.user.uid, ["web_import", "general"]),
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
    if (isPreviewOffline(auth.user.uid, body.workspaceId, body.airGapped)) {
      return NextResponse.json(
        { detail: "حالت آفلاین روشن است؛ هیچ نشانی بیرونی خوانده نمی‌شود." },
        { status: 403 }
      );
    }
    const check = validatePreviewEgressUrl(url, {
      allowLoopback: false,
      serverCeilingEnv: "ALLOWED_WEB_IMPORT_HOSTS",
      userAllowlist: previewAllowedHosts(auth.user.uid, ["web_import", "general"]),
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
  if (subPath === "/transforms/run" && method === "POST") {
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
    if (operation !== "pdf-merge" && documentIds.length !== 1) {
      return NextResponse.json(
        { detail: "این عملیات فقط روی یک سند انجام می‌شود؛ یک سند را انتخاب کنید." },
        { status: 400 }
      );
    }
    const ws = state.workspaces[workspaceId];
    const sources = ws.documents.filter(
      (d) => documentIds.includes(d.id) && isPreviewDocumentAccessible(gate, d.id, d.folderId, ws.folders)
    );
    if (sources.length === 0 || sources.length !== new Set(documentIds).size) {
      return NextResponse.json({ detail: "یکی از سندهای انتخاب‌شده یافت نشد." }, { status: 404 });
    }
    if (operation === "pdf-split" && (!body.pageStart || !body.pageEnd)) {
      return NextResponse.json({ detail: "برای تفکیک، صفحه آغاز و پایان را وارد کنید." }, { status: 400 });
    }
    const outFolderId =
      !isPreviewFolderAccessible(gate, null, ws.folders) && sources[0]?.folderId
        ? sources[0].folderId
        : null;
    if (!isPreviewFolderAccessible(gate, outFolderId, ws.folders)) {
      return NextResponse.json({ detail: "مجوز ذخیره خروجی تبدیل در پوشه مقصد را ندارید." }, { status: 403 });
    }
    const combinedText = sources.map((s) => `## ${s.title}\n${documentText(s)}`).join("\n\n");
    const docId = randomId("doc");
    const now = new Date().toISOString();
    const outTitle = customTitle || `خروجی ${operation} (${sources.length} سند)`;
    const outDoc: SourceDocument = {
      id: docId,
      title: outTitle.slice(0, 320),
      format: "markdown",
      folderId: outFolderId,
      folderPath: buildFolderPath(ws.folders, outFolderId),
      status: "ready",
      sizeBytes: Buffer.byteLength(combinedText, "utf8"),
      updatedAt: now,
      summary: "نسخه پیش‌نمایش فایل PDF نمی‌سازد؛ این سند فقط متن سندهای انتخاب‌شده را دارد.",
      rawText: combinedText,
      chunks: buildChunksFromText(docId, outTitle, combinedText),
    };
    ws.documents = [outDoc, ...ws.documents];
    ws.updatedAt = now;
    copyPreviewDenials(state.grants, ws, sources, outDoc);
    persistPreviewState();
    return NextResponse.json({ document: documentHeader(outDoc), operation, sheets: null }, { status: 201 });
  }

  // --- GLOBAL LIBRARY ---
  if (subPath === "/global-library" && method === "GET") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    return NextResponse.json({ globalLibrary: serializeGlobalLibrary(state.globalLibraries[auth.user.uid]) });
  }

  if (subPath === "/global-library" && method === "PATCH") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const lib = state.globalLibraries[auth.user.uid];
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (Array.isArray(body.folders)) lib.folders = body.folders as FolderItem[];
    lib.updatedAt = new Date().toISOString();
    persistPreviewState();
    return NextResponse.json({ globalLibrary: serializeGlobalLibrary(lib) });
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
    return NextResponse.json({ promoted: true, document: documentHeader(cloned), globalLibrary: serializeGlobalLibrary(lib) }, { status: 201 });
  }

  const globalDocMatch = subPath.match(/^\/global-library\/documents\/([^/]+)$/);
  if (globalDocMatch && (method === "GET" || method === "PATCH")) {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const lib = state.globalLibraries[auth.user.uid];
    const docId = decodeURIComponent(globalDocMatch[1]);
    let doc = lib.documents.find((d) => d.id === docId);
    if (!doc) return NextResponse.json({ detail: "سند یافت نشد." }, { status: 404 });
    if (method === "GET") return NextResponse.json({ document: documentDetail(doc) });

    const editCheck = evaluateGlobalMutationPolicy(doc.folderId, lib.folders, "edit");
    if (doc.folderId && !editCheck.allowed) {
      return NextResponse.json({ detail: editCheck.reason }, { status: editCheck.status });
    }
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
    if (body.folderId !== undefined && body.folderId !== doc.folderId) {
      const folderId = body.folderId as string | null;
      const dest = evaluateGlobalUploadPolicy({
        folderId,
        folders: lib.folders,
        existingDocuments: lib.documents.filter((d) => d.id !== docId),
        trashedDocuments: lib.trashedDocuments,
        fileName: doc.title,
        format: doc.format,
        sizeBytes: doc.sizeBytes || 0,
        quotaLimitBytes: lib.quotaLimitBytes || DEFAULT_GLOBAL_QUOTA_BYTES,
      });
      if (!dest.allowed) return NextResponse.json({ detail: dest.reason }, { status: dest.status });
      doc = { ...doc, folderId, folderPath: buildFolderPath(lib.folders, folderId) };
    }
    if (typeof body.title === "string" && body.title.trim()) doc = renameDocumentMetadata(doc, body.title.trim());
    if (typeof body.preventDelete === "boolean") doc = { ...doc, preventDelete: body.preventDelete };
    const changed = { ...doc, updatedAt: new Date().toISOString() };
    lib.documents = lib.documents.map((d) => (d.id === docId ? changed : d));
    lib.updatedAt = changed.updatedAt;
    persistPreviewState();
    return NextResponse.json({ document: documentHeader(changed), globalLibrary: serializeGlobalLibrary(lib) });
  }

  const globalFolderRestore = subPath.match(/^\/global-library\/folders\/([^/]+)\/restore$/);
  if (globalFolderRestore && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const lib = state.globalLibraries[auth.user.uid];
    const folderId = decodeURIComponent(globalFolderRestore[1]);
    const trashed = lib.trashedFolders.find((f) => f.id === folderId);
    if (!trashed) return NextResponse.json({ detail: "پوشه در سطل بازیافت یافت نشد." }, { status: 404 });
    const { deletedAt: _deletedAt, originalParentId, originalPath: _originalPath, ...folder } = trashed;
    const parentId = lib.folders.some((f) => f.id === originalParentId) ? originalParentId ?? null : null;
    lib.folders = [...lib.folders, { ...folder, parentId }];
    lib.trashedFolders = lib.trashedFolders.filter((f) => f.id !== folderId);
    lib.updatedAt = new Date().toISOString();
    persistPreviewState();
    return NextResponse.json({ globalLibrary: serializeGlobalLibrary(lib) });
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
        toTrash(target, now),
        ...lib.trashedDocuments,
      ];
    } else if (action === "restore") {
      const target = lib.trashedDocuments.find((d) => d.id === docId);
      if (!target) return NextResponse.json({ detail: "سند در سطل بازیافت یافت نشد." }, { status: 404 });
      lib.trashedDocuments = lib.trashedDocuments.filter((d) => d.id !== docId);
      lib.documents = [fromTrash(target, lib.folders), ...lib.documents];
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
    return NextResponse.json({ ok: true, globalLibrary: serializeGlobalLibrary(lib) });
  }

  if (subPath === "/global-library/trash/empty" && method === "POST") {
    const auth = requirePreviewUser(request);
    if ("error" in auth) return auth.error;
    seedNewUserData(auth.user.uid);
    const lib = state.globalLibraries[auth.user.uid];
    lib.trashedDocuments = lib.trashedDocuments.filter((d) => d.preventDelete);
    lib.trashedFolders = [];
    lib.updatedAt = new Date().toISOString();
    persistPreviewState();
    return NextResponse.json({ heldCount: lib.trashedDocuments.length, globalLibrary: serializeGlobalLibrary(lib) });
  }

  return null;
}
