import type {
  DirectoryPolicy,
  DocumentFormat,
  FolderItem,
  SourceDocument,
} from "../types";
import {
  getFolderBreadcrumbs,
  getFolderPath,
  getSubtreeFolderIds,
} from "../directory-tree";

export const GLOBAL_LIBRARY_DEK_ID = "__global_library__";
export const GLOBAL_LIBRARY_DOC_ID = "main";
export const DEFAULT_GLOBAL_QUOTA_BYTES = 250 * 1024 * 1024; // 250 MB
export const MAX_GLOBAL_FOLDERS = 150;
export const MAX_GLOBAL_DOCUMENTS = 300;
export const SYSTEM_MAX_SINGLE_FILE_MB = 50;

export const DEFAULT_DIRECTORY_POLICY: DirectoryPolicy = {
  allowUploads: true,
  readOnly: false,
  preventDelete: false,
  allowedFormats: null,
  maxFileSizeMb: null,
  maxTotalSizeMb: null,
  maxFiles: null,
  defaultSharedToWorkspaces: true,
  inheritPoliciesToChildren: true,
};

export const ALL_DOCUMENT_FORMATS: DocumentFormat[] = [
  "pdf",
  "docx",
  "xlsx",
  "pptx",
  "csv",
  "image",
  "epub",
  "note",
  "audio",
  "web",
  "markdown",
];

const VALID_FORMAT_SET = new Set<string>(ALL_DOCUMENT_FORMATS);

// Unicode BiDi override/isolate controls that enable Trojan Source / disguised filename extensions.
const BIDI_CONTROL_REGEX = /[\u202A-\u202E\u2066-\u2069\u200E\u200F\u061C]/g;

export interface EffectiveFolderPolicy {
  allowUploads: boolean;
  readOnly: boolean;
  preventDelete: boolean;
  allowedFormats: DocumentFormat[] | null;
  maxFileSizeMb: number | null;
  maxTotalSizeMb: number | null;
  maxFiles: number | null;
  defaultSharedToWorkspaces: boolean;
  inheritPoliciesToChildren: boolean;
  inheritedFromFolderName?: string;
}

export interface GlobalUploadValidationResult {
  allowed: boolean;
  status: number;
  code?:
    | "INVALID_FILENAME"
    | "FOLDER_NOT_FOUND"
    | "DIRECTORY_READ_ONLY"
    | "DIRECTORY_UPLOAD_DISABLED"
    | "FORMAT_NOT_ALLOWED"
    | "FILE_TOO_LARGE"
    | "FOLDER_QUOTA_EXCEEDED"
    | "FOLDER_FILE_LIMIT_EXCEEDED"
    | "GLOBAL_QUOTA_EXCEEDED";
  reason?: string;
  sanitizedFileName: string;
  folderPath?: string;
  effectivePolicy: EffectiveFolderPolicy;
}

export interface GlobalMutationValidationResult {
  allowed: boolean;
  status: number;
  code?: "FOLDER_NOT_FOUND" | "DIRECTORY_READ_ONLY" | "LEGAL_HOLD_ACTIVE";
  reason?: string;
}

export interface DuplicateMatchResult {
  matched: boolean;
  location?: "active" | "trash";
  document?: SourceDocument;
}

export interface GlobalStorageStats {
  activeBytes: number;
  trashedBytes: number;
  totalBytes: number;
  quotaLimitBytes: number;
  usagePercent: number;
  activeDocCount: number;
  sharedDocCount: number;
  stagingDocCount: number;
  trashedDocCount: number;
  byTopFolder: Array<{
    folderId: string | null;
    name: string;
    bytes: number;
    docCount: number;
  }>;
}

function clampOptionalPositiveNumber(
  raw: unknown,
  min: number,
  max: number
): number | null {
  if (raw === null || raw === undefined || raw === "") return null;
  const n = typeof raw === "number" ? raw : Number(raw);
  if (!Number.isFinite(n) || n <= 0) return null;
  return Math.max(min, Math.min(max, Math.round(n * 100) / 100));
}

/** Rejects path traversal and neutralizes BiDi/control characters in uploaded filenames. */
export function sanitizeSafeFilename(raw: string): {
  ok: boolean;
  sanitized: string;
  hadBidiSpoof: boolean;
  hadTraversal: boolean;
} {
  const input = typeof raw === "string" ? raw : "";
  const hadBidiSpoof = BIDI_CONTROL_REGEX.test(input);
  const hadTraversal =
    input.includes("..") || input.includes("/") || input.includes("\\") || input.includes("\0");

  const cleaned = input
    .replace(BIDI_CONTROL_REGEX, "")
    .replace(/[\u0000-\u001f\u007f]/g, " ")
    .replace(/[\\/]+/g, "_")
    .replace(/\.\.+/g, ".")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 220);

  return {
    ok: cleaned.length > 0 && !hadTraversal,
    sanitized: cleaned || "سند_بدون_نام",
    hadBidiSpoof,
    hadTraversal,
  };
}

/** Normalizes and bounds an untrusted DirectoryPolicy payload. */
export function sanitizeDirectoryPolicy(
  raw: unknown,
  fallbackAllowUploads = true
): DirectoryPolicy {
  const obj =
    raw && typeof raw === "object" ? (raw as Partial<DirectoryPolicy>) : {};

  let allowedFormats: DocumentFormat[] | null = null;
  if (Array.isArray(obj.allowedFormats)) {
    const filtered = Array.from(
      new Set(
        obj.allowedFormats.filter(
          (f): f is DocumentFormat =>
            typeof f === "string" && VALID_FORMAT_SET.has(f)
        )
      )
    );
    allowedFormats = filtered.length > 0 ? filtered : null;
  }

  return {
    allowUploads:
      typeof obj.allowUploads === "boolean"
        ? obj.allowUploads
        : fallbackAllowUploads,
    readOnly: obj.readOnly === true,
    preventDelete: obj.preventDelete === true,
    allowedFormats,
    maxFileSizeMb: clampOptionalPositiveNumber(
      obj.maxFileSizeMb,
      0.1,
      SYSTEM_MAX_SINGLE_FILE_MB
    ),
    maxTotalSizeMb: clampOptionalPositiveNumber(obj.maxTotalSizeMb, 1, 1024),
    maxFiles: clampOptionalPositiveNumber(obj.maxFiles, 1, MAX_GLOBAL_DOCUMENTS),
    defaultSharedToWorkspaces: obj.defaultSharedToWorkspaces !== false,
    inheritPoliciesToChildren: obj.inheritPoliciesToChildren !== false,
  };
}

function intersectFormats(
  parentFormats: DocumentFormat[] | null,
  childFormats: DocumentFormat[] | null
): DocumentFormat[] | null {
  if (!parentFormats && !childFormats) return null;
  if (!parentFormats) return childFormats;
  if (!childFormats) return parentFormats;
  const set = new Set(childFormats);
  return parentFormats.filter((f) => set.has(f));
}

function minNullable(a: number | null, b: number | null): number | null {
  if (a === null) return b;
  if (b === null) return a;
  return Math.min(a, b);
}

/**
 * Resolves the effective safety policy for a directory by merging its own policy with
 * any ancestor directory that enables `inheritPoliciesToChildren` (strictest constraint wins).
 */
export function resolveEffectiveFolderPolicy(
  folderId: string | null,
  folders: FolderItem[]
): EffectiveFolderPolicy {
  const base: EffectiveFolderPolicy = {
    allowUploads: true,
    readOnly: false,
    preventDelete: false,
    allowedFormats: null,
    maxFileSizeMb: null,
    maxTotalSizeMb: null,
    maxFiles: null,
    defaultSharedToWorkspaces: true,
    inheritPoliciesToChildren: true,
  };

  if (!folderId) return base;

  const chain = getFolderBreadcrumbs(folderId, folders);
  if (chain.length === 0) return base;

  const effective = { ...base };

  for (let idx = 0; idx < chain.length; idx += 1) {
    const node = chain[idx];
    const isTarget = idx === chain.length - 1;
    const pol = sanitizeDirectoryPolicy(node.policy, node.allowUploads !== false);

    if (!isTarget && pol.inheritPoliciesToChildren === false) {
      continue;
    }

    if (isTarget) {
      effective.allowUploads =
        pol.allowUploads !== false &&
        !effective.readOnly &&
        !pol.readOnly;
      effective.inheritPoliciesToChildren = pol.inheritPoliciesToChildren !== false;
    } else if (pol.readOnly) {
      effective.allowUploads = false;
    }

    if (pol.readOnly) {
      if (!effective.readOnly && !isTarget) {
        effective.inheritedFromFolderName = node.name;
      }
      effective.readOnly = true;
    }

    if (pol.preventDelete) {
      if (!effective.preventDelete && !isTarget) {
        effective.inheritedFromFolderName =
          effective.inheritedFromFolderName ?? node.name;
      }
      effective.preventDelete = true;
    }

    if (pol.defaultSharedToWorkspaces === false) {
      if (effective.defaultSharedToWorkspaces && !isTarget) {
        effective.inheritedFromFolderName =
          effective.inheritedFromFolderName ?? node.name;
      }
      effective.defaultSharedToWorkspaces = false;
    }

    effective.allowedFormats = intersectFormats(
      effective.allowedFormats,
      pol.allowedFormats ?? null
    );
    effective.maxFileSizeMb = minNullable(
      effective.maxFileSizeMb,
      pol.maxFileSizeMb ?? null
    );
    effective.maxTotalSizeMb = minNullable(
      effective.maxTotalSizeMb,
      pol.maxTotalSizeMb ?? null
    );
    effective.maxFiles = minNullable(effective.maxFiles, pol.maxFiles ?? null);
  }

  return effective;
}

/** Authoritative policy validator used identically on client pre-flight and backend ingest routes. */
export function evaluateGlobalUploadPolicy(params: {
  folderId: string | null;
  folders: FolderItem[];
  existingDocuments: SourceDocument[];
  trashedDocuments?: SourceDocument[];
  fileName: string;
  format: DocumentFormat;
  sizeBytes: number;
  quotaLimitBytes?: number;
}): GlobalUploadValidationResult {
  const {
    folderId,
    folders,
    existingDocuments,
    trashedDocuments = [],
    fileName,
    format,
    sizeBytes,
    quotaLimitBytes = DEFAULT_GLOBAL_QUOTA_BYTES,
  } = params;

  const safeName = sanitizeSafeFilename(fileName);
  const effectivePolicy = resolveEffectiveFolderPolicy(folderId, folders);

  if (!safeName.ok) {
    return {
      allowed: false,
      status: 400,
      code: "INVALID_FILENAME",
      reason: "نام فایل شامل کاراکترهای مسیر نامعتبر یا پیمایش پوشه (..) است.",
      sanitizedFileName: safeName.sanitized,
      effectivePolicy,
    };
  }

  if (folderId) {
    const folder = folders.find((f) => f.id === folderId);
    if (!folder) {
      return {
        allowed: false,
        status: 404,
        code: "FOLDER_NOT_FOUND",
        reason: "پوشه مقصد در مخزن سراسری یافت نشد.",
        sanitizedFileName: safeName.sanitized,
        effectivePolicy,
      };
    }
  }

  const folderPath = folderId ? getFolderPath(folderId, folders) : "ریشه مخزن سراسری";

  if (effectivePolicy.readOnly) {
    const inheritNote = effectivePolicy.inheritedFromFolderName
      ? ` (به ارث رسیده از پوشه «${effectivePolicy.inheritedFromFolderName}»)`
      : "";
    return {
      allowed: false,
      status: 403,
      code: "DIRECTORY_READ_ONLY",
      reason: `پوشه «${folderPath}» در حالت فقط‌خواندنی (قفل تغییر) است${inheritNote}.`,
      sanitizedFileName: safeName.sanitized,
      folderPath,
      effectivePolicy,
    };
  }

  if (!effectivePolicy.allowUploads) {
    return {
      allowed: false,
      status: 403,
      code: "DIRECTORY_UPLOAD_DISABLED",
      reason: `بارگذاری مستقیم فایل در پوشه «${folderPath}» غیرفعال است. زیرپوشه‌ای مجاز انتخاب کنید.`,
      sanitizedFileName: safeName.sanitized,
      folderPath,
      effectivePolicy,
    };
  }

  if (
    effectivePolicy.allowedFormats !== null &&
    !effectivePolicy.allowedFormats.includes(format)
  ) {
    const allowedText =
      effectivePolicy.allowedFormats.length > 0
        ? effectivePolicy.allowedFormats.map((f) => f.toUpperCase()).join("، ")
        : "هیچ قالبی";
    return {
      allowed: false,
      status: 415,
      code: "FORMAT_NOT_ALLOWED",
      reason: `قالب ${format.toUpperCase()} در پوشه «${folderPath}» مجاز نیست. قالب‌های مجاز: ${allowedText}.`,
      sanitizedFileName: safeName.sanitized,
      folderPath,
      effectivePolicy,
    };
  }

  const safeBytes = Math.max(0, Number(sizeBytes) || 0);
  const maxSingleMb = Math.min(
    effectivePolicy.maxFileSizeMb ?? SYSTEM_MAX_SINGLE_FILE_MB,
    SYSTEM_MAX_SINGLE_FILE_MB
  );
  if (safeBytes > maxSingleMb * 1024 * 1024) {
    return {
      allowed: false,
      status: 413,
      code: "FILE_TOO_LARGE",
      reason: `حجم فایل از سقف مجاز این پوشه (${maxSingleMb} مگابایت) بیشتر است.`,
      sanitizedFileName: safeName.sanitized,
      folderPath,
      effectivePolicy,
    };
  }

  if (folderId) {
    // Enforce maxFiles and maxTotalSizeMb on the target folder AND every inheriting ancestor
    // across its entire subtree so creating subfolders cannot bypass parent quotas.
    const chain = getFolderBreadcrumbs(folderId, folders);
    for (let idx = 0; idx < chain.length; idx += 1) {
      const node = chain[idx];
      const isTarget = idx === chain.length - 1;
      const nodePol = sanitizeDirectoryPolicy(node.policy, node.allowUploads !== false);
      if (!isTarget && nodePol.inheritPoliciesToChildren === false) continue;

      const subtreeIds = new Set(getSubtreeFolderIds(node.id, folders));
      const docsInSubtree = existingDocuments.filter(
        (d) => d.folderId !== null && subtreeIds.has(d.folderId) && !d.deletedAt
      );
      const nodePath = getFolderPath(node.id, folders) || node.name;

      if (
        typeof nodePol.maxFiles === "number" &&
        docsInSubtree.length + 1 > nodePol.maxFiles
      ) {
        return {
          allowed: false,
          status: 403,
          code: "FOLDER_FILE_LIMIT_EXCEEDED",
          reason: `سقف تعداد فایل‌های پوشه «${nodePath}» (${nodePol.maxFiles} فایل) تکمیل شده است.`,
          sanitizedFileName: safeName.sanitized,
          folderPath,
          effectivePolicy,
        };
      }

      if (typeof nodePol.maxTotalSizeMb === "number") {
        const currentSubtreeBytes = docsInSubtree.reduce(
          (acc, d) => acc + Math.max(0, d.sizeBytes || 0),
          0
        );
        if (currentSubtreeBytes + safeBytes > nodePol.maxTotalSizeMb * 1024 * 1024) {
          return {
            allowed: false,
            status: 413,
            code: "FOLDER_QUOTA_EXCEEDED",
            reason: `ظرفیت مجاز پوشه «${nodePath}» (${nodePol.maxTotalSizeMb} مگابایت) تکمیل می‌شود.`,
            sanitizedFileName: safeName.sanitized,
            folderPath,
            effectivePolicy,
          };
        }
      }
    }
  }

  const totalUsedBytes = [...existingDocuments, ...trashedDocuments].reduce(
    (acc, d) => acc + Math.max(0, d.sizeBytes || 0),
    0
  );
  if (totalUsedBytes + safeBytes > quotaLimitBytes) {
    const quotaMb = Math.round(quotaLimitBytes / (1024 * 1024));
    return {
      allowed: false,
      status: 413,
      code: "GLOBAL_QUOTA_EXCEEDED",
      reason: `سقف کل فضای مخزن سراسری (${quotaMb} مگابایت) تکمیل شده است. ابتدا فایل‌های غیرضروری یا سطل بازیافت را پاک‌سازی کنید.`,
      sanitizedFileName: safeName.sanitized,
      folderPath,
      effectivePolicy,
    };
  }

  return {
    allowed: true,
    status: 200,
    sanitizedFileName: safeName.sanitized,
    folderPath,
    effectivePolicy,
  };
}

/** Validates whether mutating (rename/move/edit) or deleting a folder is allowed under readOnly & Legal Hold rules. */
export function evaluateGlobalMutationPolicy(
  folderId: string | null,
  folders: FolderItem[],
  action: "edit" | "delete" | "create_child"
): GlobalMutationValidationResult {
  if (!folderId) return { allowed: true, status: 200 };
  const folder = folders.find((f) => f.id === folderId);
  if (!folder) {
    return {
      allowed: false,
      status: 404,
      code: "FOLDER_NOT_FOUND",
      reason: "پوشه مورد نظر یافت نشد.",
    };
  }

  const effective = resolveEffectiveFolderPolicy(folderId, folders);
  if (effective.readOnly) {
    return {
      allowed: false,
      status: 403,
      code: "DIRECTORY_READ_ONLY",
      reason: `پوشه «${folder.name}» در حالت فقط‌خواندنی است؛ ابتدا قفل فقط‌خواندنی را باز کنید.`,
    };
  }

  if (action === "delete" && effective.preventDelete) {
    return {
      allowed: false,
      status: 403,
      code: "LEGAL_HOLD_ACTIVE",
      reason: `محافظت حذف (Legal Hold) روی پوشه «${folder.name}» فعال است؛ ابتدا این محافظت را با تأیید هویت غیرفعال کنید.`,
    };
  }

  return { allowed: true, status: 200 };
}

/** Computes a lowercase SHA-256 hex digest using Web Crypto (works in browser and Node 19+). */
export async function computeSha256Hex(
  input: string | Uint8Array
): Promise<string> {
  const bytes =
    typeof input === "string" ? new TextEncoder().encode(input) : input;
  const copy = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(copy).set(bytes);
  const digest = await globalThis.crypto.subtle.digest("SHA-256", copy);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Checks active documents first, then Recycle Bin, for an identical SHA-256 content fingerprint. */
export function findDuplicateBySha256(
  sha256: string | undefined,
  activeDocuments: SourceDocument[],
  trashedDocuments: SourceDocument[]
): DuplicateMatchResult {
  if (!sha256) return { matched: false };
  const normalized = sha256.trim().toLowerCase();
  if (normalized.length < 16) return { matched: false };

  const activeHit = activeDocuments.find(
    (d) => d.contentSha256?.toLowerCase() === normalized
  );
  if (activeHit) {
    return { matched: true, location: "active", document: activeHit };
  }

  const trashHit = trashedDocuments.find(
    (d) => d.contentSha256?.toLowerCase() === normalized
  );
  if (trashHit) {
    return { matched: true, location: "trash", document: trashHit };
  }

  return { matched: false };
}

/** Returns whether a global folder (and its inheriting ancestors) shares files to workspaces. */
export function isGlobalFolderSharedToWorkspaces(
  folderId: string | null,
  folders: FolderItem[]
): boolean {
  if (!folderId) return true;
  const effective = resolveEffectiveFolderPolicy(folderId, folders);
  return effective.defaultSharedToWorkspaces !== false;
}

/** Summarizes Global Library storage usage, shared vs. staging counts, and top-level directory breakdown. */
export function computeGlobalStorageStats(
  activeDocuments: SourceDocument[],
  trashedDocuments: SourceDocument[],
  folders: FolderItem[],
  quotaLimitBytes = DEFAULT_GLOBAL_QUOTA_BYTES
): GlobalStorageStats {
  const activeBytes = activeDocuments.reduce(
    (sum, d) => sum + Math.max(0, d.sizeBytes || 0),
    0
  );
  const trashedBytes = trashedDocuments.reduce(
    (sum, d) => sum + Math.max(0, d.sizeBytes || 0),
    0
  );
  const totalBytes = activeBytes + trashedBytes;
  const usagePercent =
    quotaLimitBytes > 0
      ? Math.min(100, Math.round((totalBytes / quotaLimitBytes) * 1000) / 10)
      : 0;

  let sharedDocCount = 0;
  let stagingDocCount = 0;
  const topFolderMap = new Map<
    string,
    { folderId: string | null; name: string; bytes: number; docCount: number }
  >();

  for (const doc of activeDocuments) {
    const shared = isGlobalFolderSharedToWorkspaces(doc.folderId, folders);
    if (shared) sharedDocCount += 1;
    else stagingDocCount += 1;

    const crumbs = getFolderBreadcrumbs(doc.folderId, folders);
    const rootFolder = crumbs[0] ?? null;
    const key = rootFolder ? rootFolder.id : "__root__";
    const entry = topFolderMap.get(key) ?? {
      folderId: rootFolder ? rootFolder.id : null,
      name: rootFolder ? rootFolder.name : "ریشه مخزن سراسری",
      bytes: 0,
      docCount: 0,
    };
    entry.bytes += Math.max(0, doc.sizeBytes || 0);
    entry.docCount += 1;
    topFolderMap.set(key, entry);
  }

  const byTopFolder = Array.from(topFolderMap.values()).sort(
    (a, b) => b.bytes - a.bytes
  );

  return {
    activeBytes,
    trashedBytes,
    totalBytes,
    quotaLimitBytes,
    usagePercent,
    activeDocCount: activeDocuments.length,
    sharedDocCount,
    stagingDocCount,
    trashedDocCount: trashedDocuments.length,
    byTopFolder,
  };
}
