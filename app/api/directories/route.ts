import { NextRequest, NextResponse } from "next/server";
import {
  canUploadToFolder,
  deleteFolderWithMode,
  MAX_FOLDERS_PER_WORKSPACE,
  refreshDocumentFolderPaths,
  sanitizeFoldersInput,
  validateAndCreateFolder,
  validateAndUpdateFolder,
  type DeleteDirectoryMode,
} from "@/lib/directory-tree";
import {
  ALL_DOCUMENT_FORMATS,
  DEFAULT_GLOBAL_QUOTA_BYTES,
  evaluateGlobalMutationPolicy,
  evaluateGlobalUploadPolicy,
  MAX_GLOBAL_FOLDERS,
  sanitizeDirectoryPolicy,
} from "@/lib/global-library/policy-engine";
import { sanitizeSourceDocuments } from "@/lib/persian-rag/config-sanitizer";
import { sanitizeBoundedText } from "@/lib/security";
import {
  authorizeApiRequest,
  checkApiRateLimit,
  readBoundedJson,
} from "@/lib/server-security";
import type { DocumentFormat, SourceScope } from "@/lib/types";

interface DirectoryRequestBody {
  action?: unknown;
  isGlobal?: unknown;
  folders?: unknown;
  documents?: unknown;
  scope?: unknown;
  folderId?: unknown;
  parentId?: unknown;
  name?: unknown;
  description?: unknown;
  allowUploads?: unknown;
  policy?: unknown;
  deleteMode?: unknown;
  fileName?: unknown;
  format?: unknown;
  sizeBytes?: unknown;
  quotaLimitBytes?: unknown;
}

function sanitizeScopeInput(raw: unknown): SourceScope {
  const empty: SourceScope = {
    all: true,
    folderIds: [],
    excludedFolderIds: [],
    documentIds: [],
    excludedDocumentIds: [],
  };
  if (!raw || typeof raw !== "object") return empty;
  const obj = raw as Partial<SourceScope>;
  const cleanIds = (arr: unknown, max: number) =>
    Array.isArray(arr)
      ? arr
          .filter((x): x is string => typeof x === "string")
          .slice(0, max)
          .map((x) => sanitizeBoundedText(x, 128))
          .filter(Boolean)
      : [];
  return {
    all: typeof obj.all === "boolean" ? obj.all : true,
    folderIds: cleanIds(obj.folderIds, 150),
    excludedFolderIds: cleanIds(obj.excludedFolderIds, 150),
    documentIds: cleanIds(obj.documentIds, 300),
    excludedDocumentIds: cleanIds(obj.excludedDocumentIds, 300),
  };
}

export async function POST(req: NextRequest) {
  try {
    const authCheck = await authorizeApiRequest(req);
    if (!authCheck.allowed) {
      return NextResponse.json(
        { error: authCheck.error },
        { status: authCheck.status ?? 401 }
      );
    }

    const rate = checkApiRateLimit(req, {
      bucket: "directories",
      limit: 60,
      windowMs: 60_000,
      callerUid: authCheck.caller?.uid,
    });
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "تعداد درخواست‌های مدیریت پوشه بیش از حد مجاز است." },
        { status: 429, headers: { "Retry-After": String(rate.retryAfterSec ?? 30) } }
      );
    }

    const parsedBody = await readBoundedJson<DirectoryRequestBody>(
      req,
      2 * 1024 * 1024
    );
    if (!parsedBody.ok) {
      return NextResponse.json(
        { error: parsedBody.error },
        { status: parsedBody.status }
      );
    }

    const body = parsedBody.data;
    const action = typeof body.action === "string" ? body.action : "";
    const isGlobal = body.isGlobal === true;
    const maxFolders = isGlobal ? MAX_GLOBAL_FOLDERS : MAX_FOLDERS_PER_WORKSPACE;
    const folders = sanitizeFoldersInput(body.folders, maxFolders);

    if (action === "validate_upload") {
      const folderId =
        typeof body.folderId === "string" && body.folderId.trim()
          ? sanitizeBoundedText(body.folderId, 128)
          : null;

      if (isGlobal || body.format || body.sizeBytes !== undefined) {
        const format: DocumentFormat = ALL_DOCUMENT_FORMATS.includes(
          body.format as DocumentFormat
        )
          ? (body.format as DocumentFormat)
          : "markdown";
        const sizeBytes =
          typeof body.sizeBytes === "number" && Number.isFinite(body.sizeBytes)
            ? Math.max(0, body.sizeBytes)
            : 1024;
        const existingDocs = Array.isArray(body.documents)
          ? sanitizeSourceDocuments(body.documents)
          : [];
        const quotaLimitBytes =
          typeof body.quotaLimitBytes === "number" &&
          Number.isFinite(body.quotaLimitBytes) &&
          body.quotaLimitBytes > 0
            ? body.quotaLimitBytes
            : DEFAULT_GLOBAL_QUOTA_BYTES;

        const evalRes = evaluateGlobalUploadPolicy({
          folderId,
          folders,
          existingDocuments: existingDocs,
          fileName:
            typeof body.fileName === "string" ? body.fileName : "document.pdf",
          format,
          sizeBytes,
          quotaLimitBytes,
        });
        if (!evalRes.allowed) {
          return NextResponse.json(
            {
              allowed: false,
              error: evalRes.reason ?? "بارگذاری در این پوشه مجاز نیست.",
              code: evalRes.code ?? "DIRECTORY_UPLOAD_DISABLED",
            },
            { status: evalRes.status }
          );
        }
        return NextResponse.json({
          allowed: true,
          folderPath: evalRes.folderPath ?? null,
          effectivePolicy: evalRes.effectivePolicy,
        });
      }

      const check = canUploadToFolder(folderId, folders);
      if (!check.allowed) {
        return NextResponse.json(
          {
            allowed: false,
            error: check.reason ?? "بارگذاری در این پوشه مجاز نیست.",
            code: "DIRECTORY_UPLOAD_DISABLED",
          },
          { status: 403 }
        );
      }
      return NextResponse.json({
        allowed: true,
        folderPath: check.folderPath ?? null,
      });
    }

    if (action === "create") {
      const parentId =
        typeof body.parentId === "string" && body.parentId.trim()
          ? sanitizeBoundedText(body.parentId, 128)
          : null;

      if (parentId) {
        const parentCheck = evaluateGlobalMutationPolicy(
          parentId,
          folders,
          "create_child"
        );
        if (!parentCheck.allowed) {
          return NextResponse.json(
            { error: parentCheck.reason, code: parentCheck.code },
            { status: parentCheck.status }
          );
        }
      }

      const allowUploads =
        typeof body.allowUploads === "boolean" ? body.allowUploads : true;
      const sanitizedPolicy =
        body.policy !== undefined
          ? sanitizeDirectoryPolicy(body.policy, allowUploads)
          : undefined;

      const res = validateAndCreateFolder(folders, {
        name: typeof body.name === "string" ? body.name : "",
        parentId,
        description: typeof body.description === "string" ? body.description : "",
        allowUploads: sanitizedPolicy?.allowUploads ?? allowUploads,
        policy: sanitizedPolicy,
        maxFolders,
      });
      if (!res.ok) {
        return NextResponse.json({ error: res.error }, { status: res.status });
      }
      return NextResponse.json({
        folder: res.data.folder,
        folders: res.data.folders,
      });
    }

    if (action === "update") {
      const folderId = sanitizeBoundedText(body.folderId, 128);
      if (!folderId) {
        return NextResponse.json(
          { error: "شناسه پوشه برای ویرایش ارسال نشده است." },
          { status: 400 }
        );
      }
      const existingFolder = folders.find((f) => f.id === folderId);
      if (!existingFolder) {
        return NextResponse.json(
          { error: "پوشه مورد نظر یافت نشد." },
          { status: 404 }
        );
      }

      const incomingPolicy =
        body.policy !== undefined
          ? sanitizeDirectoryPolicy(
              body.policy,
              typeof body.allowUploads === "boolean"
                ? body.allowUploads
                : existingFolder.allowUploads !== false
            )
          : undefined;

      // Permit explicitly unfreezing readOnly via policy update, but block structural edits while frozen.
      const isExplicitlyUnfreezing =
        existingFolder.policy?.readOnly === true &&
        incomingPolicy?.readOnly === false;
      if (!isExplicitlyUnfreezing) {
        const mutCheck = evaluateGlobalMutationPolicy(folderId, folders, "edit");
        if (!mutCheck.allowed) {
          return NextResponse.json(
            { error: mutCheck.reason, code: mutCheck.code },
            { status: mutCheck.status }
          );
        }
      }

      const parentId =
        body.parentId === undefined
          ? undefined
          : typeof body.parentId === "string" && body.parentId.trim()
            ? sanitizeBoundedText(body.parentId, 128)
            : null;

      const res = validateAndUpdateFolder(folders, {
        folderId,
        name: typeof body.name === "string" ? body.name : undefined,
        description:
          typeof body.description === "string" ? body.description : undefined,
        parentId,
        allowUploads:
          incomingPolicy?.allowUploads ??
          (typeof body.allowUploads === "boolean" ? body.allowUploads : undefined),
        policy: incomingPolicy,
      });
      if (!res.ok) {
        return NextResponse.json({ error: res.error }, { status: res.status });
      }

      const docs = Array.isArray(body.documents)
        ? refreshDocumentFolderPaths(
            sanitizeSourceDocuments(body.documents),
            res.data.folders
          )
        : undefined;

      return NextResponse.json({
        folder: res.data.folder,
        folders: res.data.folders,
        documents: docs,
      });
    }

    if (action === "delete") {
      const folderId = sanitizeBoundedText(body.folderId, 128);
      if (!folderId) {
        return NextResponse.json(
          { error: "شناسه پوشه برای حذف ارسال نشده است." },
          { status: 400 }
        );
      }
      const mutCheck = evaluateGlobalMutationPolicy(folderId, folders, "delete");
      if (!mutCheck.allowed) {
        return NextResponse.json(
          { error: mutCheck.reason, code: mutCheck.code },
          { status: mutCheck.status }
        );
      }

      const mode: DeleteDirectoryMode =
        body.deleteMode === "cascade" ? "cascade" : "move_up";
      const documents = sanitizeSourceDocuments(body.documents);
      const scope = sanitizeScopeInput(body.scope);
      const res = deleteFolderWithMode(folders, documents, scope, folderId, mode);
      if (!res.ok) {
        return NextResponse.json({ error: res.error }, { status: res.status });
      }
      return NextResponse.json(res.data);
    }

    return NextResponse.json(
      { error: "عملیات درخواستی مدیریت پوشه معتبر نیست." },
      { status: 400 }
    );
  } catch {
    return NextResponse.json(
      { error: "خطا در پردازش عملیات پوشه‌بندی در سرور." },
      { status: 500 }
    );
  }
}
