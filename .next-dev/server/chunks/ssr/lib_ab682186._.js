module.exports = [
"[project]/lib/utils.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "cn",
    ()=>cn
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/clsx/dist/clsx.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/tailwind-merge/dist/bundle-mjs.mjs [app-ssr] (ecmascript)");
;
;
function cn(...inputs) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["twMerge"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["clsx"])(inputs));
}
}),
"[project]/lib/global-library/policy-engine.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ALL_DOCUMENT_FORMATS",
    ()=>ALL_DOCUMENT_FORMATS,
    "DEFAULT_DIRECTORY_POLICY",
    ()=>DEFAULT_DIRECTORY_POLICY,
    "DEFAULT_GLOBAL_QUOTA_BYTES",
    ()=>DEFAULT_GLOBAL_QUOTA_BYTES,
    "GLOBAL_LIBRARY_DEK_ID",
    ()=>GLOBAL_LIBRARY_DEK_ID,
    "GLOBAL_LIBRARY_DOC_ID",
    ()=>GLOBAL_LIBRARY_DOC_ID,
    "MAX_GLOBAL_DOCUMENTS",
    ()=>MAX_GLOBAL_DOCUMENTS,
    "MAX_GLOBAL_FOLDERS",
    ()=>MAX_GLOBAL_FOLDERS,
    "SYSTEM_MAX_SINGLE_FILE_MB",
    ()=>SYSTEM_MAX_SINGLE_FILE_MB,
    "computeGlobalStorageStats",
    ()=>computeGlobalStorageStats,
    "computeSha256Hex",
    ()=>computeSha256Hex,
    "evaluateGlobalMutationPolicy",
    ()=>evaluateGlobalMutationPolicy,
    "evaluateGlobalUploadPolicy",
    ()=>evaluateGlobalUploadPolicy,
    "findDuplicateBySha256",
    ()=>findDuplicateBySha256,
    "isGlobalFolderSharedToWorkspaces",
    ()=>isGlobalFolderSharedToWorkspaces,
    "resolveEffectiveFolderPolicy",
    ()=>resolveEffectiveFolderPolicy,
    "sanitizeDirectoryPolicy",
    ()=>sanitizeDirectoryPolicy,
    "sanitizeSafeFilename",
    ()=>sanitizeSafeFilename
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-ssr] (ecmascript)");
;
const GLOBAL_LIBRARY_DEK_ID = "__global_library__";
const GLOBAL_LIBRARY_DOC_ID = "main";
const DEFAULT_GLOBAL_QUOTA_BYTES = 250 * 1024 * 1024; // 250 MB
const MAX_GLOBAL_FOLDERS = 150;
const MAX_GLOBAL_DOCUMENTS = 300;
const SYSTEM_MAX_SINGLE_FILE_MB = 50;
const DEFAULT_DIRECTORY_POLICY = {
    allowUploads: true,
    readOnly: false,
    preventDelete: false,
    allowedFormats: null,
    maxFileSizeMb: null,
    maxTotalSizeMb: null,
    maxFiles: null,
    defaultSharedToWorkspaces: true,
    inheritPoliciesToChildren: true
};
const ALL_DOCUMENT_FORMATS = [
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
    "markdown"
];
const VALID_FORMAT_SET = new Set(ALL_DOCUMENT_FORMATS);
// Unicode BiDi override/isolate controls that enable Trojan Source / disguised filename extensions.
const BIDI_CONTROL_REGEX = /[\u202A-\u202E\u2066-\u2069\u200E\u200F\u061C]/g;
function clampOptionalPositiveNumber(raw, min, max) {
    if (raw === null || raw === undefined || raw === "") return null;
    const n = typeof raw === "number" ? raw : Number(raw);
    if (!Number.isFinite(n) || n <= 0) return null;
    return Math.max(min, Math.min(max, Math.round(n * 100) / 100));
}
function sanitizeSafeFilename(raw) {
    const input = typeof raw === "string" ? raw : "";
    const hadBidiSpoof = BIDI_CONTROL_REGEX.test(input);
    const hadTraversal = input.includes("..") || input.includes("/") || input.includes("\\") || input.includes("\0");
    const cleaned = input.replace(BIDI_CONTROL_REGEX, "").replace(/[\u0000-\u001f\u007f]/g, " ").replace(/[\\/]+/g, "_").replace(/\.\.+/g, ".").replace(/\s+/g, " ").trim().slice(0, 220);
    return {
        ok: cleaned.length > 0 && !hadTraversal,
        sanitized: cleaned || "سند_بدون_نام",
        hadBidiSpoof,
        hadTraversal
    };
}
function sanitizeDirectoryPolicy(raw, fallbackAllowUploads = true) {
    const obj = raw && typeof raw === "object" ? raw : {};
    let allowedFormats = null;
    if (Array.isArray(obj.allowedFormats)) {
        const filtered = Array.from(new Set(obj.allowedFormats.filter((f)=>typeof f === "string" && VALID_FORMAT_SET.has(f))));
        allowedFormats = filtered.length > 0 ? filtered : null;
    }
    return {
        allowUploads: typeof obj.allowUploads === "boolean" ? obj.allowUploads : fallbackAllowUploads,
        readOnly: obj.readOnly === true,
        preventDelete: obj.preventDelete === true,
        allowedFormats,
        maxFileSizeMb: clampOptionalPositiveNumber(obj.maxFileSizeMb, 0.1, SYSTEM_MAX_SINGLE_FILE_MB),
        maxTotalSizeMb: clampOptionalPositiveNumber(obj.maxTotalSizeMb, 1, 1024),
        maxFiles: clampOptionalPositiveNumber(obj.maxFiles, 1, MAX_GLOBAL_DOCUMENTS),
        defaultSharedToWorkspaces: obj.defaultSharedToWorkspaces !== false,
        inheritPoliciesToChildren: obj.inheritPoliciesToChildren !== false
    };
}
function intersectFormats(parentFormats, childFormats) {
    if (!parentFormats && !childFormats) return null;
    if (!parentFormats) return childFormats;
    if (!childFormats) return parentFormats;
    const set = new Set(childFormats);
    return parentFormats.filter((f)=>set.has(f));
}
function minNullable(a, b) {
    if (a === null) return b;
    if (b === null) return a;
    return Math.min(a, b);
}
function resolveEffectiveFolderPolicy(folderId, folders) {
    const base = {
        allowUploads: true,
        readOnly: false,
        preventDelete: false,
        allowedFormats: null,
        maxFileSizeMb: null,
        maxTotalSizeMb: null,
        maxFiles: null,
        defaultSharedToWorkspaces: true,
        inheritPoliciesToChildren: true
    };
    if (!folderId) return base;
    const chain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(folderId, folders);
    if (chain.length === 0) return base;
    const effective = {
        ...base
    };
    for(let idx = 0; idx < chain.length; idx += 1){
        const node = chain[idx];
        const isTarget = idx === chain.length - 1;
        const pol = sanitizeDirectoryPolicy(node.policy, node.allowUploads !== false);
        if (!isTarget && pol.inheritPoliciesToChildren === false) {
            continue;
        }
        if (isTarget) {
            effective.allowUploads = pol.allowUploads !== false && !effective.readOnly && !pol.readOnly;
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
                effective.inheritedFromFolderName = effective.inheritedFromFolderName ?? node.name;
            }
            effective.preventDelete = true;
        }
        if (pol.defaultSharedToWorkspaces === false) {
            if (effective.defaultSharedToWorkspaces && !isTarget) {
                effective.inheritedFromFolderName = effective.inheritedFromFolderName ?? node.name;
            }
            effective.defaultSharedToWorkspaces = false;
        }
        effective.allowedFormats = intersectFormats(effective.allowedFormats, pol.allowedFormats ?? null);
        effective.maxFileSizeMb = minNullable(effective.maxFileSizeMb, pol.maxFileSizeMb ?? null);
        effective.maxTotalSizeMb = minNullable(effective.maxTotalSizeMb, pol.maxTotalSizeMb ?? null);
        effective.maxFiles = minNullable(effective.maxFiles, pol.maxFiles ?? null);
    }
    return effective;
}
function evaluateGlobalUploadPolicy(params) {
    const { folderId, folders, existingDocuments, trashedDocuments = [], fileName, format, sizeBytes, quotaLimitBytes = DEFAULT_GLOBAL_QUOTA_BYTES } = params;
    const safeName = sanitizeSafeFilename(fileName);
    const effectivePolicy = resolveEffectiveFolderPolicy(folderId, folders);
    if (!safeName.ok) {
        return {
            allowed: false,
            status: 400,
            code: "INVALID_FILENAME",
            reason: "نام فایل شامل کاراکترهای مسیر نامعتبر یا پیمایش پوشه (..) است.",
            sanitizedFileName: safeName.sanitized,
            effectivePolicy
        };
    }
    if (folderId) {
        const folder = folders.find((f)=>f.id === folderId);
        if (!folder) {
            return {
                allowed: false,
                status: 404,
                code: "FOLDER_NOT_FOUND",
                reason: "پوشه مقصد در مخزن سراسری یافت نشد.",
                sanitizedFileName: safeName.sanitized,
                effectivePolicy
            };
        }
    }
    const folderPath = folderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(folderId, folders) : "ریشه مخزن سراسری";
    if (effectivePolicy.readOnly) {
        const inheritNote = effectivePolicy.inheritedFromFolderName ? ` (به ارث رسیده از پوشه «${effectivePolicy.inheritedFromFolderName}»)` : "";
        return {
            allowed: false,
            status: 403,
            code: "DIRECTORY_READ_ONLY",
            reason: `پوشه «${folderPath}» در حالت فقط‌خواندنی (قفل تغییر) است${inheritNote}.`,
            sanitizedFileName: safeName.sanitized,
            folderPath,
            effectivePolicy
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
            effectivePolicy
        };
    }
    if (effectivePolicy.allowedFormats !== null && !effectivePolicy.allowedFormats.includes(format)) {
        const allowedText = effectivePolicy.allowedFormats.length > 0 ? effectivePolicy.allowedFormats.map((f)=>f.toUpperCase()).join("، ") : "هیچ قالبی";
        return {
            allowed: false,
            status: 415,
            code: "FORMAT_NOT_ALLOWED",
            reason: `قالب ${format.toUpperCase()} در پوشه «${folderPath}» مجاز نیست. قالب‌های مجاز: ${allowedText}.`,
            sanitizedFileName: safeName.sanitized,
            folderPath,
            effectivePolicy
        };
    }
    const safeBytes = Math.max(0, Number(sizeBytes) || 0);
    const maxSingleMb = Math.min(effectivePolicy.maxFileSizeMb ?? SYSTEM_MAX_SINGLE_FILE_MB, SYSTEM_MAX_SINGLE_FILE_MB);
    if (safeBytes > maxSingleMb * 1024 * 1024) {
        return {
            allowed: false,
            status: 413,
            code: "FILE_TOO_LARGE",
            reason: `حجم فایل از سقف مجاز این پوشه (${maxSingleMb} مگابایت) بیشتر است.`,
            sanitizedFileName: safeName.sanitized,
            folderPath,
            effectivePolicy
        };
    }
    if (folderId) {
        const docsInFolder = existingDocuments.filter((d)=>d.folderId === folderId && !d.deletedAt);
        if (effectivePolicy.maxFiles !== null && docsInFolder.length + 1 > effectivePolicy.maxFiles) {
            return {
                allowed: false,
                status: 403,
                code: "FOLDER_FILE_LIMIT_EXCEEDED",
                reason: `سقف تعداد فایل‌های پوشه «${folderPath}» (${effectivePolicy.maxFiles} فایل) تکمیل شده است.`,
                sanitizedFileName: safeName.sanitized,
                folderPath,
                effectivePolicy
            };
        }
        if (effectivePolicy.maxTotalSizeMb !== null) {
            const currentFolderBytes = docsInFolder.reduce((acc, d)=>acc + Math.max(0, d.sizeBytes || 0), 0);
            if (currentFolderBytes + safeBytes > effectivePolicy.maxTotalSizeMb * 1024 * 1024) {
                return {
                    allowed: false,
                    status: 413,
                    code: "FOLDER_QUOTA_EXCEEDED",
                    reason: `ظرفیت مجاز پوشه «${folderPath}» (${effectivePolicy.maxTotalSizeMb} مگابایت) تکمیل می‌شود.`,
                    sanitizedFileName: safeName.sanitized,
                    folderPath,
                    effectivePolicy
                };
            }
        }
    }
    const totalUsedBytes = [
        ...existingDocuments,
        ...trashedDocuments
    ].reduce((acc, d)=>acc + Math.max(0, d.sizeBytes || 0), 0);
    if (totalUsedBytes + safeBytes > quotaLimitBytes) {
        const quotaMb = Math.round(quotaLimitBytes / (1024 * 1024));
        return {
            allowed: false,
            status: 413,
            code: "GLOBAL_QUOTA_EXCEEDED",
            reason: `سقف کل فضای مخزن سراسری (${quotaMb} مگابایت) تکمیل شده است. ابتدا فایل‌های غیرضروری یا سطل بازیافت را پاک‌سازی کنید.`,
            sanitizedFileName: safeName.sanitized,
            folderPath,
            effectivePolicy
        };
    }
    return {
        allowed: true,
        status: 200,
        sanitizedFileName: safeName.sanitized,
        folderPath,
        effectivePolicy
    };
}
function evaluateGlobalMutationPolicy(folderId, folders, action) {
    if (!folderId) return {
        allowed: true,
        status: 200
    };
    const folder = folders.find((f)=>f.id === folderId);
    if (!folder) {
        return {
            allowed: false,
            status: 404,
            code: "FOLDER_NOT_FOUND",
            reason: "پوشه مورد نظر یافت نشد."
        };
    }
    const effective = resolveEffectiveFolderPolicy(folderId, folders);
    if (effective.readOnly) {
        return {
            allowed: false,
            status: 403,
            code: "DIRECTORY_READ_ONLY",
            reason: `پوشه «${folder.name}» در حالت فقط‌خواندنی است؛ ابتدا قفل فقط‌خواندنی را باز کنید.`
        };
    }
    if (action === "delete" && effective.preventDelete) {
        return {
            allowed: false,
            status: 403,
            code: "LEGAL_HOLD_ACTIVE",
            reason: `محافظت حذف (Legal Hold) روی پوشه «${folder.name}» فعال است؛ ابتدا این محافظت را با تأیید هویت غیرفعال کنید.`
        };
    }
    return {
        allowed: true,
        status: 200
    };
}
async function computeSha256Hex(input) {
    const bytes = typeof input === "string" ? new TextEncoder().encode(input) : input;
    const copy = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(copy).set(bytes);
    const digest = await globalThis.crypto.subtle.digest("SHA-256", copy);
    return Array.from(new Uint8Array(digest)).map((b)=>b.toString(16).padStart(2, "0")).join("");
}
function findDuplicateBySha256(sha256, activeDocuments, trashedDocuments) {
    if (!sha256) return {
        matched: false
    };
    const normalized = sha256.trim().toLowerCase();
    if (normalized.length < 16) return {
        matched: false
    };
    const activeHit = activeDocuments.find((d)=>d.contentSha256?.toLowerCase() === normalized);
    if (activeHit) {
        return {
            matched: true,
            location: "active",
            document: activeHit
        };
    }
    const trashHit = trashedDocuments.find((d)=>d.contentSha256?.toLowerCase() === normalized);
    if (trashHit) {
        return {
            matched: true,
            location: "trash",
            document: trashHit
        };
    }
    return {
        matched: false
    };
}
function isGlobalFolderSharedToWorkspaces(folderId, folders) {
    if (!folderId) return true;
    const effective = resolveEffectiveFolderPolicy(folderId, folders);
    return effective.defaultSharedToWorkspaces !== false;
}
function computeGlobalStorageStats(activeDocuments, trashedDocuments, folders, quotaLimitBytes = DEFAULT_GLOBAL_QUOTA_BYTES) {
    const activeBytes = activeDocuments.reduce((sum, d)=>sum + Math.max(0, d.sizeBytes || 0), 0);
    const trashedBytes = trashedDocuments.reduce((sum, d)=>sum + Math.max(0, d.sizeBytes || 0), 0);
    const totalBytes = activeBytes + trashedBytes;
    const usagePercent = quotaLimitBytes > 0 ? Math.min(100, Math.round(totalBytes / quotaLimitBytes * 1000) / 10) : 0;
    let sharedDocCount = 0;
    let stagingDocCount = 0;
    const topFolderMap = new Map();
    for (const doc of activeDocuments){
        const shared = isGlobalFolderSharedToWorkspaces(doc.folderId, folders);
        if (shared) sharedDocCount += 1;
        else stagingDocCount += 1;
        const crumbs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(doc.folderId, folders);
        const rootFolder = crumbs[0] ?? null;
        const key = rootFolder ? rootFolder.id : "__root__";
        const entry = topFolderMap.get(key) ?? {
            folderId: rootFolder ? rootFolder.id : null,
            name: rootFolder ? rootFolder.name : "ریشه مخزن سراسری",
            bytes: 0,
            docCount: 0
        };
        entry.bytes += Math.max(0, doc.sizeBytes || 0);
        entry.docCount += 1;
        topFolderMap.set(key, entry);
    }
    const byTopFolder = Array.from(topFolderMap.values()).sort((a, b)=>b.bytes - a.bytes);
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
        byTopFolder
    };
}
}),
"[project]/lib/global-library/corpus-resolver.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "computeWorkspaceUsageForGlobalDoc",
    ()=>computeWorkspaceUsageForGlobalDoc,
    "createDefaultWorkspaceGlobalPolicy",
    ()=>createDefaultWorkspaceGlobalPolicy,
    "resolveEffectiveKnowledgeCorpus",
    ()=>resolveEffectiveKnowledgeCorpus
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-ssr] (ecmascript)");
;
;
function createDefaultWorkspaceGlobalPolicy() {
    return {
        enabled: true,
        scope: {
            all: true,
            folderIds: [],
            excludedFolderIds: [],
            documentIds: [],
            excludedDocumentIds: []
        }
    };
}
function resolveEffectiveKnowledgeCorpus(params) {
    const { workspace, globalLibrary, thread } = params;
    const wsResolved = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveScopedDocuments"])(workspace.documents, workspace.folders, workspace.scope);
    const workspaceReadyDocs = wsResolved.readyDocs.map((d)=>({
            ...d,
            origin: "workspace",
            originLabel: workspace.name
        }));
    const policy = workspace.globalLibraryPolicy ?? createDefaultWorkspaceGlobalPolicy();
    const globalEnabledForWorkspace = policy.enabled !== false;
    const globalEnabledForThread = globalEnabledForWorkspace && thread?.includeGlobalLibrary !== false;
    // Exclude trashed documents and documents inside Staging/Draft-only global folders.
    const allGlobalShareableDocs = globalLibrary.documents.filter((d)=>!d.deletedAt && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isGlobalFolderSharedToWorkspaces"])(d.folderId, globalLibrary.folders)).map((d)=>({
            ...d,
            origin: "global",
            originLabel: globalLibrary.name || "مخزن سراسری"
        }));
    let globalReadyDocs = [];
    let globalIndexing = 0;
    let globalFailed = 0;
    let globalTotal = 0;
    if (globalEnabledForThread) {
        const globalScoped = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveScopedDocuments"])(allGlobalShareableDocs, globalLibrary.folders, policy.scope);
        globalReadyDocs = globalScoped.readyDocs.map((d)=>({
                ...d,
                origin: "global",
                originLabel: globalLibrary.name || "مخزن سراسری"
            }));
        globalIndexing = globalScoped.counts.indexing;
        globalFailed = globalScoped.counts.failed;
        globalTotal = globalScoped.counts.total;
    }
    // Deduplicate cleanly by ID with workspace-local documents preserving precedence if an ID ever collides.
    const seenIds = new Set(workspaceReadyDocs.map((d)=>d.id));
    const mergedReadyDocs = [
        ...workspaceReadyDocs
    ];
    for (const gd of globalReadyDocs){
        if (!seenIds.has(gd.id)) {
            seenIds.add(gd.id);
            mergedReadyDocs.push(gd);
        }
    }
    return {
        readyDocs: mergedReadyDocs,
        workspaceReadyDocs,
        globalReadyDocs,
        allGlobalShareableDocs,
        globalEnabledForWorkspace,
        globalEnabledForThread,
        counts: {
            ready: mergedReadyDocs.length,
            workspaceReady: workspaceReadyDocs.length,
            globalReady: globalReadyDocs.length,
            indexing: wsResolved.counts.indexing + globalIndexing,
            failed: wsResolved.counts.failed + globalFailed,
            total: wsResolved.counts.total + globalTotal
        }
    };
}
function computeWorkspaceUsageForGlobalDoc(doc, globalFolders, workspaces) {
    const isShareable = !doc.deletedAt && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isGlobalFolderSharedToWorkspaces"])(doc.folderId, globalFolders);
    return workspaces.map((ws)=>{
        if (!isShareable) {
            return {
                workspaceId: ws.id,
                workspaceName: ws.name,
                status: "staging"
            };
        }
        const policy = ws.globalLibraryPolicy ?? createDefaultWorkspaceGlobalPolicy();
        if (!policy.enabled) {
            return {
                workspaceId: ws.id,
                workspaceName: ws.name,
                status: "disabled"
            };
        }
        const resolved = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveScopedDocuments"])([
            doc
        ], globalFolders, policy.scope);
        const active = resolved.readyDocs.some((d)=>d.id === doc.id);
        return {
            workspaceId: ws.id,
            workspaceName: ws.name,
            status: active ? "active" : "excluded"
        };
    });
}
}),
"[project]/lib/api-client.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ApiClientError",
    ()=>ApiClientError,
    "fetchSystemStatus",
    ()=>fetchSystemStatus,
    "postDirectoryAction",
    ()=>postDirectoryAction,
    "postGenerateArtifact",
    ()=>postGenerateArtifact,
    "postImportWebLink",
    ()=>postImportWebLink,
    "postIngestDocument",
    ()=>postIngestDocument,
    "postProbeEmbedding",
    ()=>postProbeEmbedding,
    "postReembedWorkspace",
    ()=>postReembedWorkspace,
    "postReindexDocument",
    ()=>postReindexDocument,
    "postResearchQuery",
    ()=>postResearchQuery,
    "postRetryFailedSections",
    ()=>postRetryFailedSections,
    "postRunPersianEval",
    ()=>postRunPersianEval,
    "postRunQuestionnaire",
    ()=>postRunQuestionnaire,
    "postSearchSearx",
    ()=>postSearchSearx,
    "postTestConnection",
    ()=>postTestConnection,
    "postTransformDocuments",
    ()=>postTransformDocuments,
    "postUploadBinaryFile",
    ()=>postUploadBinaryFile
]);
class ApiClientError extends Error {
    status;
    constructor(message, status = 500){
        super(message);
        this.name = "ApiClientError";
        this.status = status;
    }
}
async function getOptionalAuthHeaders() {
    if ("TURBOPACK compile-time truthy", 1) return {};
    //TURBOPACK unreachable
    ;
    const headers = undefined;
}
async function requestJson(url, init = {}) {
    const { timeoutMs = 20_000, signal: externalSignal, ...fetchInit } = init;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(()=>controller.abort(), timeoutMs);
    const handleExternalAbort = ()=>controller.abort();
    if (externalSignal) {
        if (externalSignal.aborted) {
            controller.abort();
        } else {
            externalSignal.addEventListener("abort", handleExternalAbort, {
                once: true
            });
        }
    }
    try {
        const authHeaders = await getOptionalAuthHeaders();
        const response = await fetch(url, {
            ...fetchInit,
            signal: controller.signal,
            headers: {
                "Content-Type": "application/json",
                ...authHeaders,
                ...fetchInit.headers
            }
        });
        const data = await response.json().catch(()=>({}));
        if (!response.ok) {
            const msg = typeof data?.error === "string" ? data.error : typeof data?.message === "string" ? data.message : "درخواست به سرور با خطا مواجه شد.";
            throw new ApiClientError(msg, response.status);
        }
        return data;
    } finally{
        window.clearTimeout(timeoutId);
        if (externalSignal) {
            externalSignal.removeEventListener("abort", handleExternalAbort);
        }
    }
}
function postResearchQuery(payload, signal) {
    return requestJson("/api/research", {
        method: "POST",
        body: JSON.stringify(payload),
        signal,
        timeoutMs: 30_000
    });
}
function postDirectoryAction(payload) {
    return requestJson("/api/directories", {
        method: "POST",
        body: JSON.stringify(payload),
        timeoutMs: 15_000
    });
}
function postProbeEmbedding(payload) {
    return requestJson("/api/rag/embed-probe", {
        method: "POST",
        body: JSON.stringify(payload),
        timeoutMs: 18_000
    });
}
function postIngestDocument(payload) {
    return requestJson("/api/rag/ingest", {
        method: "POST",
        body: JSON.stringify({
            action: "ingest_document",
            ...payload
        }),
        timeoutMs: 65_000
    });
}
async function postUploadBinaryFile(payload) {
    const form = new FormData();
    form.append("file", payload.file);
    form.append("title", payload.file.name);
    if (payload.folderId) form.append("folderId", payload.folderId);
    if (payload.folders && payload.folders.length > 0) {
        form.append("folders", JSON.stringify(payload.folders));
    }
    if (payload.supersedesDocId) {
        form.append("supersedesDocId", payload.supersedesDocId);
    }
    if (payload.isGlobal) {
        form.append("isGlobal", "true");
    }
    if (payload.quotaLimitBytes !== undefined) {
        form.append("quotaLimitBytes", String(payload.quotaLimitBytes));
    }
    form.append("airGapped", String(payload.airGapped));
    form.append("ragConfig", JSON.stringify(payload.ragConfig));
    const controller = new AbortController();
    const timeoutId = window.setTimeout(()=>controller.abort(), 90_000);
    try {
        const authHeaders = await getOptionalAuthHeaders();
        const response = await fetch("/api/rag/ingest", {
            method: "POST",
            body: form,
            headers: authHeaders,
            signal: controller.signal
        });
        const data = await response.json().catch(()=>({}));
        if (!response.ok) {
            throw new ApiClientError(typeof data?.error === "string" ? data.error : "بارگذاری و پارس فایل با خطا مواجه شد.", response.status);
        }
        return data;
    } finally{
        window.clearTimeout(timeoutId);
    }
}
function postReembedWorkspace(payload) {
    return requestJson("/api/rag/ingest", {
        method: "POST",
        body: JSON.stringify({
            action: "reembed_workspace",
            ...payload
        }),
        timeoutMs: 45_000
    });
}
function postReindexDocument(payload) {
    return requestJson("/api/rag/ingest", {
        method: "POST",
        body: JSON.stringify({
            action: "reindex_document",
            ...payload
        }),
        timeoutMs: 90_000
    });
}
function postRetryFailedSections(payload) {
    return requestJson("/api/rag/ingest", {
        method: "POST",
        body: JSON.stringify({
            action: "retry_failed_sections",
            ...payload
        }),
        timeoutMs: 90_000
    });
}
function postRunPersianEval(payload) {
    return requestJson("/api/rag/eval", {
        method: "POST",
        body: JSON.stringify(payload),
        timeoutMs: 40_000
    });
}
function postGenerateArtifact(payload) {
    return requestJson("/api/artifacts", {
        method: "POST",
        body: JSON.stringify(payload)
    });
}
function postTransformDocuments(payload) {
    return requestJson("/api/documents/transform", {
        method: "POST",
        body: JSON.stringify(payload)
    });
}
function postImportWebLink(payload) {
    return requestJson("/api/documents/web-import", {
        method: "POST",
        body: JSON.stringify({
            action: "import",
            ...payload
        })
    });
}
function postSearchSearx(payload) {
    return requestJson("/api/documents/web-import", {
        method: "POST",
        body: JSON.stringify({
            action: "search",
            ...payload
        })
    });
}
function postRunQuestionnaire(payload) {
    return requestJson("/api/jobs/questionnaire", {
        method: "POST",
        body: JSON.stringify(payload)
    });
}
function postTestConnection(payload) {
    return requestJson("/api/connections/test", {
        method: "POST",
        body: JSON.stringify(payload)
    });
}
function fetchSystemStatus() {
    return requestJson("/api/system/status", {
        method: "GET"
    });
}
}),
"[project]/lib/firebase/global-library-repository.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "clearKnownGlobalDocPaths",
    ()=>clearKnownGlobalDocPaths,
    "loadGlobalLibraryFromFirestore",
    ()=>loadGlobalLibraryFromFirestore,
    "purgeGlobalDocumentFromFirestore",
    ()=>purgeGlobalDocumentFromFirestore,
    "syncGlobalLibraryToFirestore",
    ()=>syncGlobalLibraryToFirestore
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/index.node.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/client.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/firestore-errors.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/workspace-repository.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/envelope.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
const TABLE_SHARD_SIZE = 500;
const MAX_TABLE_SHARDS = 20;
const ENCRYPTED_PLACEHOLDER = "[رمزنگاری‌شده]";
const knownGlobalDocPaths = new Set();
function clearKnownGlobalDocPaths() {
    knownGlobalDocPaths.clear();
}
function deepStripUndefined(value) {
    if (Array.isArray(value)) {
        return value.filter((item)=>item !== undefined).map((item)=>deepStripUndefined(item));
    }
    if (value && typeof value === "object" && Object.getPrototypeOf(value) === Object.prototype) {
        const out = {};
        for (const [k, v] of Object.entries(value)){
            if (v !== undefined) {
                out[k] = deepStripUndefined(v);
            }
        }
        return out;
    }
    return value;
}
async function tryDecryptEnvelope(dek, rawEnvelope, aad) {
    if (!dek || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isEncryptedEnvelope"])(rawEnvelope)) return null;
    try {
        return await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["decryptJsonWithDek"])(dek, rawEnvelope, aad);
    } catch  {
        return null;
    }
}
async function loadGlobalLibraryFromFirestore(uid, vaultContext) {
    const libPath = `users/${uid}/globalLibrary/${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]}`;
    const libRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]);
    const dek = vaultContext?.workspaceDeks.get(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"]);
    let libSnap;
    try {
        libSnap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])(libRef);
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].GET, libPath);
    }
    if (!libSnap.exists()) {
        return null;
    }
    knownGlobalDocPaths.add(libPath);
    const libData = libSnap.data();
    const decLib = await tryDecryptEnvelope(dek, libData.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]));
    const docsPath = `${libPath}/documents`;
    const sectionsPath = `${libPath}/sections`;
    const chunksPath = `${libPath}/chunks`;
    const tablesPath = `${libPath}/tables`;
    const factsPath = `${libPath}/facts`;
    try {
        const [docsSnap, sectionsSnap, chunksSnap, tablesSnap, factsSnap] = await Promise.all([
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], docsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_DOCUMENTS"]))),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], sectionsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(800))),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], chunksPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(1500))),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], tablesPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(300))),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], factsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(2000)))
        ]);
        const sectionsByDoc = new Map();
        for (const d of sectionsSnap.docs){
            knownGlobalDocPaths.add(`${sectionsPath}/${d.id}`);
            const data = d.data();
            const sectionId = String(data.id ?? d.id);
            const docId = String(data.documentId ?? "");
            const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "sections", sectionId));
            const list = sectionsByDoc.get(docId) ?? [];
            list.push({
                id: sectionId,
                documentId: docId,
                title: String(dec?.title ?? data.title ?? "بخش"),
                headingPath: String(dec?.headingPath ?? data.headingPath ?? ""),
                text: String(dec?.text ?? data.text ?? ""),
                position: typeof data.position === "number" ? data.position : 0,
                pageStart: typeof data.pageStart === "number" ? data.pageStart : undefined,
                pageEnd: typeof data.pageEnd === "number" ? data.pageEnd : undefined,
                startLine: typeof data.startLine === "number" ? data.startLine : 1,
                endLine: typeof data.endLine === "number" ? data.endLine : 1,
                childChunkIds: Array.isArray(data.childChunkIds) ? data.childChunkIds : [],
                tokenEstimate: typeof data.tokenEstimate === "number" ? data.tokenEstimate : 0,
                isTableSection: typeof data.isTableSection === "boolean" ? data.isTableSection : undefined,
                domains: Array.isArray(dec?.domains) ? dec.domains : Array.isArray(data.domains) ? data.domains : [
                    "general"
                ],
                sectionSummary: typeof (dec?.sectionSummary ?? data.sectionSummary) === "string" ? String(dec?.sectionSummary ?? data.sectionSummary) : "",
                entities: Array.isArray(dec?.entities) ? dec.entities : Array.isArray(data.entities) ? data.entities : undefined,
                temporalSpans: Array.isArray(dec?.temporalSpans) ? dec.temporalSpans : Array.isArray(data.temporalSpans) ? data.temporalSpans : undefined,
                definedTerms: Array.isArray(dec?.definedTerms) ? dec.definedTerms : Array.isArray(data.definedTerms) ? data.definedTerms : undefined,
                keyClaimsOrEvents: Array.isArray(dec?.keyClaimsOrEvents) ? dec.keyClaimsOrEvents : Array.isArray(data.keyClaimsOrEvents) ? data.keyClaimsOrEvents : undefined,
                crossReferences: Array.isArray(dec?.crossReferences) ? dec.crossReferences : Array.isArray(data.crossReferences) ? data.crossReferences : undefined,
                adaptiveAttributes: Array.isArray(dec?.adaptiveAttributes) ? dec.adaptiveAttributes : Array.isArray(data.adaptiveAttributes) ? data.adaptiveAttributes : undefined,
                sensitivityFlags: Array.isArray(dec?.sensitivityFlags) ? dec.sensitivityFlags : Array.isArray(data.sensitivityFlags) ? data.sensitivityFlags : undefined,
                extractionSource: data.extractionSource === "llm" ? "llm" : "deterministic_fallback",
                extractionError: typeof (dec?.extractionError ?? data.extractionError) === "string" ? dec?.extractionError ?? data.extractionError : undefined
            });
            sectionsByDoc.set(docId, list);
        }
        const chunksByDoc = new Map();
        for (const d of chunksSnap.docs){
            knownGlobalDocPaths.add(`${chunksPath}/${d.id}`);
            const data = d.data();
            const chunkId = String(data.id ?? d.id);
            const docId = String(data.documentId ?? "");
            const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "chunks", chunkId));
            const list = chunksByDoc.get(docId) ?? [];
            list.push({
                id: chunkId,
                section: String(dec?.section ?? data.section ?? ""),
                pageLabel: String(dec?.pageLabel ?? data.pageLabel ?? ""),
                text: String(dec?.text ?? data.text ?? ""),
                position: typeof data.position === "number" ? data.position : undefined,
                startLine: typeof data.startLine === "number" ? data.startLine : undefined,
                endLine: typeof data.endLine === "number" ? data.endLine : undefined,
                pageStart: typeof data.pageStart === "number" ? data.pageStart : undefined,
                pageEnd: typeof data.pageEnd === "number" ? data.pageEnd : undefined,
                parentSectionId: typeof data.parentSectionId === "string" ? data.parentSectionId : undefined,
                headingPath: typeof (dec?.headingPath ?? data.headingPath) === "string" ? dec?.headingPath ?? data.headingPath : undefined,
                llmContext: typeof (dec?.llmContext ?? data.llmContext) === "string" ? dec?.llmContext ?? data.llmContext : undefined,
                embeddingIndexId: typeof data.embeddingIndexId === "string" ? data.embeddingIndexId : undefined,
                embedding: Array.isArray(dec?.embedding) ? dec.embedding : Array.isArray(data.embedding) ? data.embedding : undefined,
                isTable: typeof data.isTable === "boolean" ? data.isTable : undefined,
                crossReferences: Array.isArray(dec?.crossReferences) ? dec.crossReferences : Array.isArray(data.crossReferences) ? data.crossReferences : undefined,
                inheritedDomains: Array.isArray(dec?.inheritedDomains) ? dec.inheritedDomains : Array.isArray(data.inheritedDomains) ? data.inheritedDomains : undefined,
                inheritedEntities: Array.isArray(dec?.inheritedEntities) ? dec.inheritedEntities : Array.isArray(data.inheritedEntities) ? data.inheritedEntities : undefined,
                boundDefinitions: Array.isArray(dec?.boundDefinitions) ? dec.boundDefinitions : Array.isArray(data.boundDefinitions) ? data.boundDefinitions : undefined
            });
            chunksByDoc.set(docId, list);
        }
        const shardsByParent = new Map();
        for (const d of tablesSnap.docs){
            knownGlobalDocPaths.add(`${tablesPath}/${d.id}`);
            const data = d.data();
            const shardId = String(data.id ?? d.id);
            const docId = String(data.documentId ?? "");
            const parentTableId = typeof data.parentTableId === "string" && data.parentTableId ? data.parentTableId : shardId;
            const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "tables", shardId));
            const key = `${docId}::${parentTableId}`;
            const list = shardsByParent.get(key) ?? [];
            list.push({
                id: shardId,
                parentTableId,
                shardIndex: typeof data.shardIndex === "number" ? data.shardIndex : 0,
                documentId: docId,
                documentTitle: String(dec?.documentTitle ?? data.documentTitle ?? ""),
                sheetName: typeof (dec?.sheetName ?? data.sheetName) === "string" ? dec?.sheetName ?? data.sheetName : undefined,
                headers: Array.isArray(dec?.headers) ? dec.headers : Array.isArray(data.headers) ? data.headers : [],
                rows: Array.isArray(dec?.rows) ? dec.rows : Array.isArray(data.rows) ? data.rows : [],
                rowCount: typeof data.rowCount === "number" ? data.rowCount : 0,
                truncatedRows: typeof data.truncatedRows === "number" ? data.truncatedRows : undefined,
                currencyUnit: typeof (dec?.currencyUnit ?? data.currencyUnit) === "string" ? dec?.currencyUnit ?? data.currencyUnit : undefined,
                jalaliDate: typeof (dec?.jalaliDate ?? data.jalaliDate) === "string" ? dec?.jalaliDate ?? data.jalaliDate : undefined,
                isoDate: typeof (dec?.isoDate ?? data.isoDate) === "string" ? dec?.isoDate ?? data.isoDate : undefined,
                parentSectionId: typeof data.parentSectionId === "string" ? data.parentSectionId : undefined,
                tablePurpose: typeof (dec?.tablePurpose ?? data.tablePurpose) === "string" ? dec?.tablePurpose ?? data.tablePurpose : undefined,
                columnSemantics: Array.isArray(dec?.columnSemantics) ? dec.columnSemantics : Array.isArray(data.columnSemantics) ? data.columnSemantics : undefined,
                footnotes: Array.isArray(dec?.footnotes) ? dec.footnotes : Array.isArray(data.footnotes) ? data.footnotes : undefined,
                keyTakeaways: Array.isArray(dec?.keyTakeaways) ? dec.keyTakeaways : Array.isArray(data.keyTakeaways) ? data.keyTakeaways : undefined,
                extractionSource: data.extractionSource === "llm" || data.extractionSource === "deterministic_fallback" ? data.extractionSource : undefined
            });
            shardsByParent.set(key, list);
        }
        const tablesByDoc = new Map();
        for (const shards of shardsByParent.values()){
            shards.sort((a, b)=>a.shardIndex - b.shardIndex);
            const first = shards[0];
            const mergedRows = shards.flatMap((s)=>s.rows);
            const list = tablesByDoc.get(first.documentId) ?? [];
            list.push({
                id: first.parentTableId,
                documentId: first.documentId,
                documentTitle: first.documentTitle,
                sheetName: first.sheetName,
                headers: first.headers,
                rows: mergedRows,
                rowCount: Math.max(first.rowCount, mergedRows.length),
                truncatedRows: first.truncatedRows,
                currencyUnit: first.currencyUnit,
                jalaliDate: first.jalaliDate,
                isoDate: first.isoDate,
                parentSectionId: first.parentSectionId,
                tablePurpose: first.tablePurpose,
                columnSemantics: first.columnSemantics,
                footnotes: first.footnotes,
                keyTakeaways: first.keyTakeaways,
                extractionSource: first.extractionSource
            });
            tablesByDoc.set(first.documentId, list);
        }
        const factsByDoc = new Map();
        for (const d of factsSnap.docs){
            knownGlobalDocPaths.add(`${factsPath}/${d.id}`);
            const data = d.data();
            const factId = String(data.id ?? d.id);
            const docId = String(data.documentId ?? "");
            const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "facts", factId));
            const list = factsByDoc.get(docId) ?? [];
            list.push({
                id: factId,
                documentId: docId,
                documentTitle: String(dec?.documentTitle ?? data.documentTitle ?? ""),
                chunkId: typeof data.chunkId === "string" ? data.chunkId : undefined,
                metric: String(dec?.metric ?? data.metric ?? ""),
                entity: typeof (dec?.entity ?? data.entity) === "string" ? dec?.entity ?? data.entity : undefined,
                numericValue: Number(dec?.numericValue ?? data.numericValue ?? 0),
                rawValueText: String(dec?.rawValueText ?? data.rawValueText ?? ""),
                unit: typeof (dec?.unit ?? data.unit) === "string" ? dec?.unit ?? data.unit : undefined,
                currency: typeof (dec?.currency ?? data.currency) === "string" ? dec?.currency ?? data.currency : undefined,
                jalaliDate: typeof (dec?.jalaliDate ?? data.jalaliDate) === "string" ? dec?.jalaliDate ?? data.jalaliDate : undefined,
                isoDate: typeof (dec?.isoDate ?? data.isoDate) === "string" ? dec?.isoDate ?? data.isoDate : undefined,
                fiscalPeriod: typeof (dec?.fiscalPeriod ?? data.fiscalPeriod) === "string" ? dec?.fiscalPeriod ?? data.fiscalPeriod : undefined,
                confidence: typeof data.confidence === "number" ? data.confidence : undefined
            });
            factsByDoc.set(docId, list);
        }
        const activeDocuments = [];
        const trashedDocuments = [];
        for (const d of docsSnap.docs){
            knownGlobalDocPaths.add(`${docsPath}/${d.id}`);
            const data = d.data();
            const id = String(data.id ?? d.id);
            const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "documents", id));
            const docChunks = (chunksByDoc.get(id) ?? []).sort((a, b)=>(a.position ?? 0) - (b.position ?? 0));
            const docSections = (sectionsByDoc.get(id) ?? []).sort((a, b)=>a.position - b.position);
            const record = {
                id,
                title: String(dec?.title ?? data.title ?? "سند بدون عنوان"),
                format: data.format,
                folderId: typeof data.folderId === "string" ? data.folderId : null,
                folderPath: typeof (dec?.folderPath ?? data.folderPath) === "string" ? dec?.folderPath ?? data.folderPath : undefined,
                origin: "global",
                originLabel: "مخزن سراسری",
                contentSha256: typeof data.contentSha256 === "string" ? data.contentSha256 : undefined,
                preventDelete: typeof data.preventDelete === "boolean" ? data.preventDelete : undefined,
                deletedAt: typeof data.deletedAt === "string" ? data.deletedAt : undefined,
                originalFolderId: typeof data.originalFolderId === "string" ? data.originalFolderId : data.originalFolderId === null ? null : undefined,
                originalFolderPath: typeof (dec?.originalFolderPath ?? data.originalFolderPath) === "string" ? dec?.originalFolderPath ?? data.originalFolderPath : undefined,
                status: data.status ?? "ready",
                sizeBytes: typeof data.sizeBytes === "number" ? data.sizeBytes : 0,
                updatedAt: dek && data.encryptedPayload ? "رمزنگاری‌شده (E2E)" : "ذخیره‌شده در مخزن سراسری",
                summary: String(dec?.summary ?? data.summary ?? ""),
                parseStrategy: data.parseStrategy,
                chunkingPolicyVersion: data.chunkingPolicyVersion,
                embeddingIndexId: data.embeddingIndexId,
                bidiWarning: data.bidiWarning,
                triageScore: data.triageScore,
                jalaliDate: dec?.jalaliDate ?? data.jalaliDate,
                isoDate: dec?.isoDate ?? data.isoDate,
                fiscalPeriod: dec?.fiscalPeriod ?? data.fiscalPeriod,
                documentCategory: dec?.documentCategory ?? data.documentCategory,
                supersedesDocId: data.supersedesDocId,
                domains: Array.isArray(dec?.domains) ? dec.domains : Array.isArray(data.domains) ? data.domains : undefined,
                timelineSummary: dec?.timelineSummary ?? data.timelineSummary,
                sectionCount: typeof data.sectionCount === "number" ? data.sectionCount : docSections.length > 0 ? docSections.length : undefined,
                entityCount: typeof data.entityCount === "number" ? data.entityCount : undefined,
                glossaryCount: typeof data.glossaryCount === "number" ? data.glossaryCount : undefined,
                sensitivitySummary: Array.isArray(dec?.sensitivitySummary) ? dec.sensitivitySummary : Array.isArray(data.sensitivitySummary) ? data.sensitivitySummary : undefined,
                extractionStatus: data.extractionStatus,
                sections: docSections.length > 0 ? docSections : undefined,
                extractedTables: tablesByDoc.get(id),
                extractedFacts: factsByDoc.get(id),
                chunks: docChunks
            };
            if (record.deletedAt) {
                trashedDocuments.push(record);
            } else {
                activeDocuments.push(record);
            }
        }
        const loadedFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(Array.isArray(decLib?.folders) ? decLib.folders : Array.isArray(libData.folders) ? libData.folders : [], __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]);
        const loadedTrashedFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(Array.isArray(decLib?.trashedFolders) ? decLib.trashedFolders : Array.isArray(libData.trashedFolders) ? libData.trashedFolders : [], __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]);
        return {
            id: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
            name: String(decLib?.name ?? libData.name ?? "مخزن سراسری"),
            description: String(decLib?.description ?? libData.description ?? ""),
            updatedAt: dek && libData.encryptedPayload ? "همگام‌سازی رمزنگاری‌شده (Global DEK)" : "همگام‌سازی‌شده",
            quotaLimitBytes: typeof libData.quotaLimitBytes === "number" && libData.quotaLimitBytes > 0 ? libData.quotaLimitBytes : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"],
            folders: loadedFolders,
            trashedFolders: loadedTrashedFolders,
            documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(activeDocuments, loadedFolders),
            trashedDocuments
        };
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].LIST, docsPath);
    }
}
async function syncGlobalLibraryToFirestore(globalLibrary, vaultContext) {
    const user = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"].currentUser;
    if (!user || !user.emailVerified) return;
    const uid = user.uid;
    const libPath = `users/${uid}/globalLibrary/${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]}`;
    const libRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]);
    const dek = vaultContext?.workspaceDeks.get(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"]);
    const keyVersion = vaultContext?.keyVersion ?? 1;
    if (!knownGlobalDocPaths.has(libPath)) {
        try {
            const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])(libRef);
            if (snap.exists()) knownGlobalDocPaths.add(libPath);
        } catch  {
        // Proceed with create path
        }
    }
    const libExists = knownGlobalDocPaths.has(libPath);
    const libMutable = dek ? deepStripUndefined({
        name: ENCRYPTED_PLACEHOLDER,
        description: "",
        quotaLimitBytes: Math.max(1024 * 1024, Number(globalLibrary.quotaLimitBytes) || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"]),
        folders: [],
        trashedFolders: [],
        encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
            name: (globalLibrary.name || "مخزن سراسری").slice(0, 200),
            description: (globalLibrary.description || "").slice(0, 1000),
            folders: globalLibrary.folders.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]),
            trashedFolders: globalLibrary.trashedFolders.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"])
        }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]), keyVersion),
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    }) : deepStripUndefined({
        name: (globalLibrary.name || "مخزن سراسری").slice(0, 200),
        description: (globalLibrary.description || "").slice(0, 1000),
        quotaLimitBytes: Math.max(1024 * 1024, Number(globalLibrary.quotaLimitBytes) || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"]),
        folders: globalLibrary.folders.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]),
        trashedFolders: globalLibrary.trashedFolders.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]),
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    });
    try {
        if (libExists) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["setDoc"])(libRef, libMutable, {
                merge: true
            });
        } else {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["setDoc"])(libRef, {
                id: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
                ownerId: uid,
                ...libMutable,
                createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            });
            knownGlobalDocPaths.add(libPath);
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].WRITE, libPath);
    }
    let batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"]);
    let batchCount = 0;
    let pendingNewPaths = [];
    const flushBatch = async (pathHint)=>{
        if (batchCount === 0) return;
        try {
            await batch.commit();
            for (const p of pendingNewPaths)knownGlobalDocPaths.add(p);
        } catch (error) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].WRITE, pathHint);
        }
        batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"]);
        batchCount = 0;
        pendingNewPaths = [];
    };
    const enqueueUpsert = async (ref, fullPath, immutableFields, mutableFields)=>{
        const exists = knownGlobalDocPaths.has(fullPath);
        const cleanedMutable = deepStripUndefined({
            ...mutableFields,
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        });
        if (exists) {
            batch.set(ref, cleanedMutable, {
                merge: true
            });
        } else {
            batch.set(ref, deepStripUndefined({
                ...immutableFields,
                ...cleanedMutable,
                createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            }));
            pendingNewPaths.push(fullPath);
        }
        batchCount += 1;
        if (batchCount >= 350) {
            await flushBatch(fullPath);
        }
    };
    const allDocs = [
        ...globalLibrary.documents,
        ...globalLibrary.trashedDocuments
    ].slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_GLOBAL_DOCUMENTS"]);
    for (const d of allDocs){
        const docId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(d.id, "gdoc");
        const docPath = `${libPath}/documents/${docId}`;
        const docMutable = dek ? {
            title: ENCRYPTED_PLACEHOLDER,
            folderId: d.folderId ? String(d.folderId).slice(0, 128) : null,
            contentSha256: d.contentSha256?.slice(0, 128),
            preventDelete: d.preventDelete === true,
            deletedAt: d.deletedAt ? d.deletedAt.slice(0, 64) : null,
            originalFolderId: d.originalFolderId ? String(d.originalFolderId).slice(0, 128) : null,
            status: d.status,
            sizeBytes: Math.max(0, Number(d.sizeBytes) || 0),
            summary: "",
            parseStrategy: d.parseStrategy?.slice(0, 64),
            chunkingPolicyVersion: d.chunkingPolicyVersion?.slice(0, 64),
            embeddingIndexId: d.embeddingIndexId?.slice(0, 128),
            bidiWarning: d.bidiWarning,
            triageScore: d.triageScore,
            supersedesDocId: d.supersedesDocId?.slice(0, 128),
            chunkCount: d.chunks.length,
            tableCount: d.extractedTables?.length ?? 0,
            factCount: d.extractedFacts?.length ?? 0,
            sectionCount: d.sectionCount ?? d.sections?.length,
            entityCount: d.entityCount,
            glossaryCount: d.glossaryCount,
            extractionStatus: d.extractionStatus,
            encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                title: (d.title || "سند").slice(0, 250),
                summary: (d.summary || "").slice(0, 4000),
                folderPath: d.folderPath?.slice(0, 400),
                originalFolderPath: d.originalFolderPath?.slice(0, 400),
                jalaliDate: d.jalaliDate?.slice(0, 32),
                isoDate: d.isoDate?.slice(0, 32),
                fiscalPeriod: d.fiscalPeriod?.slice(0, 64),
                documentCategory: d.documentCategory?.slice(0, 64),
                domains: d.domains?.slice(0, 12),
                timelineSummary: d.timelineSummary,
                sensitivitySummary: d.sensitivitySummary?.slice(0, 8)
            }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "documents", docId), keyVersion)
        } : {
            title: (d.title || "سند").slice(0, 250),
            folderId: d.folderId ? String(d.folderId).slice(0, 128) : null,
            folderPath: d.folderPath?.slice(0, 400),
            contentSha256: d.contentSha256?.slice(0, 128),
            preventDelete: d.preventDelete === true,
            deletedAt: d.deletedAt ? d.deletedAt.slice(0, 64) : null,
            originalFolderId: d.originalFolderId ? String(d.originalFolderId).slice(0, 128) : null,
            originalFolderPath: d.originalFolderPath?.slice(0, 400),
            status: d.status,
            sizeBytes: Math.max(0, Number(d.sizeBytes) || 0),
            summary: (d.summary || "").slice(0, 4000),
            parseStrategy: d.parseStrategy?.slice(0, 64),
            chunkingPolicyVersion: d.chunkingPolicyVersion?.slice(0, 64),
            embeddingIndexId: d.embeddingIndexId?.slice(0, 128),
            bidiWarning: d.bidiWarning,
            triageScore: d.triageScore,
            jalaliDate: d.jalaliDate?.slice(0, 32),
            isoDate: d.isoDate?.slice(0, 32),
            fiscalPeriod: d.fiscalPeriod?.slice(0, 64),
            documentCategory: d.documentCategory?.slice(0, 64),
            supersedesDocId: d.supersedesDocId?.slice(0, 128),
            chunkCount: d.chunks.length,
            tableCount: d.extractedTables?.length ?? 0,
            factCount: d.extractedFacts?.length ?? 0,
            domains: d.domains?.slice(0, 12),
            timelineSummary: d.timelineSummary,
            sectionCount: d.sectionCount ?? d.sections?.length,
            entityCount: d.entityCount,
            glossaryCount: d.glossaryCount,
            sensitivitySummary: d.sensitivitySummary?.slice(0, 8),
            extractionStatus: d.extractionStatus
        };
        await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"], "documents", docId), docPath, {
            id: docId,
            ownerId: uid,
            libraryId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
            format: d.format
        }, docMutable);
        for (const sec of (d.sections ?? []).slice(0, 120)){
            const sectionId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(sec.id, "gsec");
            const sectionPath = `${libPath}/sections/${sectionId}`;
            const sectionMutable = dek ? {
                title: ENCRYPTED_PLACEHOLDER,
                headingPath: ENCRYPTED_PLACEHOLDER,
                text: ENCRYPTED_PLACEHOLDER,
                position: sec.position,
                pageStart: sec.pageStart,
                pageEnd: sec.pageEnd,
                startLine: sec.startLine,
                endLine: sec.endLine,
                tokenEstimate: sec.tokenEstimate,
                isTableSection: sec.isTableSection,
                domains: [
                    "general"
                ],
                extractionSource: sec.extractionSource,
                encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                    title: (sec.title || "بخش").slice(0, 300),
                    headingPath: (sec.headingPath || sec.title || "بخش").slice(0, 600),
                    text: (sec.text || " ").slice(0, 28000),
                    domains: sec.domains.slice(0, 8),
                    sectionSummary: sec.sectionSummary?.slice(0, 800),
                    entities: sec.entities?.slice(0, 24),
                    temporalSpans: sec.temporalSpans?.slice(0, 12),
                    definedTerms: sec.definedTerms?.slice(0, 16),
                    keyClaimsOrEvents: sec.keyClaimsOrEvents?.slice(0, 12),
                    crossReferences: sec.crossReferences?.slice(0, 24),
                    adaptiveAttributes: sec.adaptiveAttributes?.slice(0, 16),
                    sensitivityFlags: sec.sensitivityFlags?.slice(0, 8),
                    extractionError: sec.extractionError?.slice(0, 260)
                }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "sections", sectionId), keyVersion)
            } : {
                title: (sec.title || "بخش").slice(0, 300),
                headingPath: (sec.headingPath || sec.title || "بخش").slice(0, 600),
                text: (sec.text || " ").slice(0, 28000),
                position: sec.position,
                pageStart: sec.pageStart,
                pageEnd: sec.pageEnd,
                startLine: sec.startLine,
                endLine: sec.endLine,
                tokenEstimate: sec.tokenEstimate,
                isTableSection: sec.isTableSection,
                domains: sec.domains.slice(0, 8),
                sectionSummary: sec.sectionSummary?.slice(0, 800),
                entities: sec.entities?.slice(0, 24),
                temporalSpans: sec.temporalSpans?.slice(0, 12),
                definedTerms: sec.definedTerms?.slice(0, 16),
                keyClaimsOrEvents: sec.keyClaimsOrEvents?.slice(0, 12),
                crossReferences: sec.crossReferences?.slice(0, 24),
                adaptiveAttributes: sec.adaptiveAttributes?.slice(0, 16),
                sensitivityFlags: sec.sensitivityFlags?.slice(0, 8),
                extractionSource: sec.extractionSource,
                extractionError: sec.extractionError?.slice(0, 260)
            };
            await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"], "sections", sectionId), sectionPath, {
                id: sectionId,
                ownerId: uid,
                libraryId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
                documentId: docId
            }, sectionMutable);
        }
        for (const ch of d.chunks.slice(0, 160)){
            const chunkId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(ch.id, "gch");
            const chunkPath = `${libPath}/chunks/${chunkId}`;
            const chunkMutable = dek ? {
                section: ENCRYPTED_PLACEHOLDER,
                pageLabel: "—",
                text: ENCRYPTED_PLACEHOLDER,
                position: ch.position,
                startLine: ch.startLine,
                endLine: ch.endLine,
                pageStart: ch.pageStart,
                pageEnd: ch.pageEnd,
                parentSectionId: ch.parentSectionId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(ch.parentSectionId, "gsec") : undefined,
                embeddingIndexId: ch.embeddingIndexId?.slice(0, 128),
                isTable: ch.isTable,
                encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                    section: (ch.section || "بخش").slice(0, 300),
                    pageLabel: (ch.pageLabel || "صفحه ۱").slice(0, 120),
                    text: (ch.text || " ").slice(0, 12000),
                    headingPath: ch.headingPath?.slice(0, 600),
                    llmContext: ch.llmContext?.slice(0, 1200),
                    embedding: ch.embedding ? ch.embedding.slice(0, 3072) : undefined,
                    crossReferences: ch.crossReferences?.slice(0, 32),
                    inheritedDomains: ch.inheritedDomains?.slice(0, 8),
                    inheritedEntities: ch.inheritedEntities?.slice(0, 16),
                    boundDefinitions: ch.boundDefinitions?.slice(0, 12)
                }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "chunks", chunkId), keyVersion)
            } : {
                section: (ch.section || "بخش").slice(0, 300),
                pageLabel: (ch.pageLabel || "صفحه ۱").slice(0, 120),
                text: (ch.text || " ").slice(0, 12000),
                position: ch.position,
                startLine: ch.startLine,
                endLine: ch.endLine,
                pageStart: ch.pageStart,
                pageEnd: ch.pageEnd,
                parentSectionId: ch.parentSectionId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(ch.parentSectionId, "gsec") : undefined,
                headingPath: ch.headingPath?.slice(0, 600),
                llmContext: ch.llmContext?.slice(0, 1200),
                embeddingIndexId: ch.embeddingIndexId?.slice(0, 128),
                embedding: ch.embedding ? ch.embedding.slice(0, 3072) : undefined,
                isTable: ch.isTable,
                crossReferences: ch.crossReferences?.slice(0, 32),
                inheritedDomains: ch.inheritedDomains?.slice(0, 8),
                inheritedEntities: ch.inheritedEntities?.slice(0, 16),
                boundDefinitions: ch.boundDefinitions?.slice(0, 12)
            };
            await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"], "chunks", chunkId), chunkPath, {
                id: chunkId,
                ownerId: uid,
                libraryId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
                documentId: docId
            }, chunkMutable);
        }
        for (const tbl of (d.extractedTables ?? []).slice(0, 20)){
            const baseTableId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(tbl.id, "gtbl");
            const effectiveShardSize = dek ? 250 : TABLE_SHARD_SIZE;
            const totalShards = Math.min(MAX_TABLE_SHARDS, Math.max(1, Math.ceil(tbl.rows.length / effectiveShardSize)));
            const persistTruncated = (tbl.truncatedRows ?? 0) + Math.max(0, tbl.rows.length - totalShards * effectiveShardSize);
            for(let shardIdx = 0; shardIdx < totalShards; shardIdx += 1){
                const shardId = totalShards === 1 ? baseTableId : `${baseTableId}_s${shardIdx}`;
                const shardRows = tbl.rows.slice(shardIdx * effectiveShardSize, (shardIdx + 1) * effectiveShardSize);
                const tablePath = `${libPath}/tables/${shardId}`;
                const tableMutable = dek ? {
                    headers: [],
                    rows: [],
                    rowCount: tbl.rowCount,
                    truncatedRows: persistTruncated > 0 ? persistTruncated : undefined,
                    parentTableId: baseTableId,
                    shardIndex: shardIdx,
                    shardCount: totalShards,
                    parentSectionId: tbl.parentSectionId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(tbl.parentSectionId, "gsec") : undefined,
                    extractionSource: tbl.extractionSource,
                    encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                        documentTitle: (tbl.documentTitle || d.title).slice(0, 250),
                        sheetName: tbl.sheetName?.slice(0, 200),
                        headers: tbl.headers.slice(0, 64),
                        rows: shardRows,
                        currencyUnit: tbl.currencyUnit?.slice(0, 64),
                        jalaliDate: tbl.jalaliDate?.slice(0, 32),
                        isoDate: tbl.isoDate?.slice(0, 32),
                        tablePurpose: shardIdx === 0 ? tbl.tablePurpose?.slice(0, 400) : undefined,
                        columnSemantics: shardIdx === 0 ? tbl.columnSemantics?.slice(0, 64) : undefined,
                        footnotes: shardIdx === 0 ? tbl.footnotes?.slice(0, 16) : undefined,
                        keyTakeaways: shardIdx === 0 ? tbl.keyTakeaways?.slice(0, 8) : undefined
                    }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "tables", shardId), keyVersion)
                } : {
                    sheetName: tbl.sheetName?.slice(0, 200),
                    headers: tbl.headers.slice(0, 64),
                    rows: shardRows,
                    rowCount: tbl.rowCount,
                    truncatedRows: persistTruncated > 0 ? persistTruncated : undefined,
                    parentTableId: baseTableId,
                    shardIndex: shardIdx,
                    shardCount: totalShards,
                    currencyUnit: tbl.currencyUnit?.slice(0, 64),
                    jalaliDate: tbl.jalaliDate?.slice(0, 32),
                    isoDate: tbl.isoDate?.slice(0, 32),
                    parentSectionId: tbl.parentSectionId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(tbl.parentSectionId, "gsec") : undefined,
                    tablePurpose: shardIdx === 0 ? tbl.tablePurpose?.slice(0, 400) : undefined,
                    columnSemantics: shardIdx === 0 ? tbl.columnSemantics?.slice(0, 64) : undefined,
                    footnotes: shardIdx === 0 ? tbl.footnotes?.slice(0, 16) : undefined,
                    keyTakeaways: shardIdx === 0 ? tbl.keyTakeaways?.slice(0, 8) : undefined,
                    extractionSource: tbl.extractionSource
                };
                await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"], "tables", shardId), tablePath, {
                    id: shardId,
                    ownerId: uid,
                    libraryId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
                    documentId: docId,
                    documentTitle: dek ? ENCRYPTED_PLACEHOLDER : (tbl.documentTitle || d.title).slice(0, 250)
                }, tableMutable);
            }
        }
        for (const f of (d.extractedFacts ?? []).slice(0, 250)){
            const factId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(f.id, "gfact");
            const factPath = `${libPath}/facts/${factId}`;
            const factMutable = dek ? {
                metric: ENCRYPTED_PLACEHOLDER,
                numericValue: 0,
                confidence: f.confidence,
                encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                    documentTitle: (f.documentTitle || d.title).slice(0, 250),
                    metric: (f.metric || "شاخص").slice(0, 200),
                    entity: f.entity?.slice(0, 200),
                    numericValue: Number(f.numericValue) || 0,
                    rawValueText: f.rawValueText?.slice(0, 200),
                    unit: f.unit?.slice(0, 64),
                    currency: f.currency?.slice(0, 32),
                    jalaliDate: f.jalaliDate?.slice(0, 32),
                    isoDate: f.isoDate?.slice(0, 32),
                    fiscalPeriod: f.fiscalPeriod?.slice(0, 64)
                }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "facts", factId), keyVersion)
            } : {
                metric: (f.metric || "شاخص").slice(0, 200),
                entity: f.entity?.slice(0, 200),
                numericValue: Number(f.numericValue) || 0,
                rawValueText: f.rawValueText?.slice(0, 200),
                unit: f.unit?.slice(0, 64),
                currency: f.currency?.slice(0, 32),
                jalaliDate: f.jalaliDate?.slice(0, 32),
                isoDate: f.isoDate?.slice(0, 32),
                fiscalPeriod: f.fiscalPeriod?.slice(0, 64),
                confidence: f.confidence
            };
            await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"], "facts", factId), factPath, {
                id: factId,
                ownerId: uid,
                libraryId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
                documentId: docId,
                documentTitle: dek ? ENCRYPTED_PLACEHOLDER : (f.documentTitle || d.title).slice(0, 250),
                chunkId: f.chunkId?.slice(0, 128)
            }, factMutable);
        }
    }
    await flushBatch(libPath);
}
async function purgeGlobalDocumentFromFirestore(documentId) {
    const user = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["auth"].currentUser;
    if (!user || !user.emailVerified) return;
    const uid = user.uid;
    const docId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(documentId, "gdoc");
    const libPath = `users/${uid}/globalLibrary/${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]}`;
    try {
        const subcollections = [
            "sections",
            "chunks",
            "tables",
            "facts"
        ];
        const refsToDelete = [
            {
                ref: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"], "documents", docId),
                path: `${libPath}/documents/${docId}`
            }
        ];
        for (const sub of subcollections){
            const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], `${libPath}/${sub}`), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("documentId", "==", docId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(400)));
            snap.docs.forEach((d)=>{
                refsToDelete.push({
                    ref: d.ref,
                    path: `${libPath}/${sub}/${d.id}`
                });
            });
        }
        for(let i = 0; i < refsToDelete.length; i += 350){
            const batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"]);
            const slice = refsToDelete.slice(i, i + 350);
            slice.forEach((entry)=>batch.delete(entry.ref));
            await batch.commit();
            slice.forEach((entry)=>knownGlobalDocPaths.delete(entry.path));
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].DELETE, `${libPath}/documents/${docId}`);
    }
}
}),
"[project]/lib/global-library/seed.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "INITIAL_GLOBAL_DOCUMENTS",
    ()=>INITIAL_GLOBAL_DOCUMENTS,
    "INITIAL_GLOBAL_FOLDERS",
    ()=>INITIAL_GLOBAL_FOLDERS,
    "INITIAL_GLOBAL_LIBRARY",
    ()=>INITIAL_GLOBAL_LIBRARY
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-ssr] (ecmascript)");
;
const INITIAL_GLOBAL_FOLDERS = [
    {
        id: "gfolder-policies",
        name: "سیاست‌ها و استانداردهای سازمانی",
        parentId: null,
        description: "پوشه والد مرجع سازمان — بارگذاری مستقیم قفل است؛ اسناد مصوب را در زیرپوشه‌ها نگهداری کنید.",
        allowUploads: false,
        policy: {
            allowUploads: false,
            readOnly: false,
            preventDelete: false,
            allowedFormats: null,
            maxFileSizeMb: 25,
            maxTotalSizeMb: null,
            maxFiles: null,
            defaultSharedToWorkspaces: true,
            inheritPoliciesToChildren: true
        }
    },
    {
        id: "gfolder-policies-security",
        name: "امنیت اطلاعات و انطباق",
        parentId: "gfolder-policies",
        description: "آیین‌نامه‌های مصوب امنیت اطلاعات و حاکمیت داده (محافظت حذف فعال، فقط PDF و DOCX).",
        allowUploads: true,
        policy: {
            allowUploads: true,
            readOnly: false,
            preventDelete: true,
            allowedFormats: [
                "pdf",
                "docx",
                "markdown",
                "note"
            ],
            maxFileSizeMb: 15,
            maxTotalSizeMb: 80,
            maxFiles: 40,
            defaultSharedToWorkspaces: true,
            inheritPoliciesToChildren: true
        }
    },
    {
        id: "gfolder-policies-templates",
        name: "الگوهای قراردادی و حقوقی مرجع",
        parentId: "gfolder-policies",
        description: "بندهای استاندارد محرمانگی، مالکیت فکری و SLA قابل استناد در تمام پرونده‌ها.",
        allowUploads: true,
        policy: {
            allowUploads: true,
            readOnly: false,
            preventDelete: false,
            allowedFormats: [
                "docx",
                "pdf",
                "markdown",
                "note"
            ],
            maxFileSizeMb: 20,
            maxTotalSizeMb: 100,
            maxFiles: 50,
            defaultSharedToWorkspaces: true,
            inheritPoliciesToChildren: true
        }
    },
    {
        id: "gfolder-data",
        name: "داده‌های پایه و تعرفه‌ها",
        parentId: null,
        description: "جداول نرخ‌نامه، شاخص‌های مالی و فایل‌های اکسل مشترک بین فضاهای کاری.",
        allowUploads: true,
        policy: {
            allowUploads: true,
            readOnly: false,
            preventDelete: false,
            allowedFormats: [
                "xlsx",
                "csv",
                "pdf",
                "markdown"
            ],
            maxFileSizeMb: 20,
            maxTotalSizeMb: 100,
            maxFiles: 60,
            defaultSharedToWorkspaces: true,
            inheritPoliciesToChildren: true
        }
    },
    {
        id: "gfolder-staging",
        name: "پیش‌نویس و بررسی اولیه (غیرمشترک)",
        parentId: null,
        description: "منطقه قرنطینه و بازبینی: فایل‌های این پوشه تا پیش از انتقال به پوشه‌های اصلی وارد گفت‌وگوهای فضاهای کاری نمی‌شوند.",
        allowUploads: true,
        policy: {
            allowUploads: true,
            readOnly: false,
            preventDelete: false,
            allowedFormats: null,
            maxFileSizeMb: 25,
            maxTotalSizeMb: 60,
            maxFiles: 30,
            defaultSharedToWorkspaces: false,
            inheritPoliciesToChildren: true
        }
    }
];
const INITIAL_GLOBAL_DOCUMENTS = [
    {
        id: "gdoc-iso27001-policy",
        title: "سیاست جامع امنیت اطلاعات و کنترل دسترسی سازمانی ۱۴۰۵.pdf",
        format: "pdf",
        folderId: "gfolder-policies-security",
        folderPath: "سیاست‌ها و استانداردهای سازمانی / امنیت اطلاعات و انطباق",
        origin: "global",
        originLabel: "مخزن سراسری",
        contentSha256: "7c8e9b4a2f1d6c5e8a3b7d9f0c2e4a6b8d1f3a5c7e9b2d4f6a8c0e2a4b6d8f01",
        preventDelete: true,
        status: "ready",
        sizeBytes: 1_240_000,
        updatedAt: "امروز · ۱۰:۱۵",
        jalaliDate: "۱۴۰۵/۰۱/۱۵",
        isoDate: "2026-04-04",
        documentCategory: "corporate",
        summary: "سند مرجع سازمانی شامل الزامات رمزنگاری AES-256-GCM، سیاست نگهداری ۳ ساله لاگ‌های ممیزی، تأیید هویت دومرحله‌ای و منع ارسال داده محرمانه به سرویس‌های عمومی.",
        chunks: [
            {
                id: "gch-sec-1",
                section: "ماده ۲ — رمزنگاری داده‌ها در حالت ذخیره و انتقال",
                pageLabel: "صفحه ۴ · بند ۲-۱",
                text: "کلیه اسناد طبقه‌بندی‌شده سازمانی باید با الگوریتم AES-256-GCM و کلید اختصاصی کاربر رمزنگاری شوند. دوره بازبینی و چرخش کلیدهای رمزنگاری (DEK) حداکثر ۹۰ روز است و هر چرخش باید در گزارش ممیزی غیرقابل‌تغییر ثبت گردد."
            },
            {
                id: "gch-sec-2",
                section: "ماده ۵ — قوانین نگهداری و حذف ایمن اسناد",
                pageLabel: "صفحه ۹ · بند ۵-۳",
                text: "حذف مستقیم اسناد مرجع مجاز نیست؛ تمامی اسناد ابتدا به سطل بازیافت منتقل می‌شوند و حذف دائمی اسناد دارای محافظت قانونی (Legal Hold) تنها پس از تأیید هویت مجدد (Step-Up) مجاز خواهد بود."
            }
        ]
    },
    {
        id: "gdoc-master-nda-playbook",
        title: "راهنمای استاندارد بندهای محرمانگی و مالکیت فکری (Playbook).docx",
        format: "docx",
        folderId: "gfolder-policies-templates",
        folderPath: "سیاست‌ها و استانداردهای سازمانی / الگوهای قراردادی و حقوقی مرجع",
        origin: "global",
        originLabel: "مخزن سراسری",
        contentSha256: "4a1f9c2e7b5d8a0c3e6f9b1d4a7c0e3f6b9d2a5c8e1f4a7b0d3e6f9a2c5b8d12",
        preventDelete: false,
        status: "ready",
        sizeBytes: 512_000,
        updatedAt: "دیروز · ۱۶:۴۰",
        jalaliDate: "۱۴۰۵/۰۲/۱۰",
        isoDate: "2026-04-30",
        documentCategory: "legal",
        summary: "الگوی مصوب کمیته حقوقی برای سقف خسارت قراردادی (۱۰۰٪ مبلغ قرارداد)، مهلت اعلان نقض امنیت (حداکثر ۲۴ ساعت) و مالکیت انحصاری کارفرما بر خروجی‌های مدل.",
        chunks: [
            {
                id: "gch-nda-1",
                section: "بند استاندارد ۳ — اعلان رخداد امنیتی",
                pageLabel: "صفحه ۲ · بند ۳-۱",
                text: "پیمانکار مکلف است هرگونه دسترسی غیرمجاز یا رخداد امنیتی مرتبط با داده‌های کارفرما را حداکثر ظرف ۲۴ ساعت به‌صورت کتبی به مدیر امنیت اطلاعات اعلام کند."
            },
            {
                id: "gch-nda-2",
                section: "بند استاندارد ۶ — سقف مسئولیت و جبران خسارت",
                pageLabel: "صفحه ۵ · بند ۶-۲",
                text: "سقف مسئولیت قراردادی پیمانکار در قبال نقض محرمانگی نباید کمتر از ۱۰۰ درصد مبلغ کل قرارداد باشد و موارد نقض عمدی یا افشای داده مشمول سقف محدودیت خسارت نخواهد بود."
            }
        ]
    },
    {
        id: "gdoc-staging-draft-note",
        title: "پیش‌نویس بخشنامه داخلی ذخیره ابری (در انتظار تصویب)",
        format: "note",
        folderId: "gfolder-staging",
        folderPath: "پیش‌نویس و بررسی اولیه (غیرمشترک)",
        origin: "global",
        originLabel: "مخزن سراسری",
        contentSha256: "9f2e1d0c8b7a6f5e4d3c2b1a0f9e8d7c6b5a4f3e2d1c0b9a8f7e6d5c4b3a2910",
        preventDelete: false,
        status: "ready",
        sizeBytes: 18_400,
        updatedAt: "۲ روز پیش",
        summary: "این پیش‌نویس در پوشه غیرمشترک نگهداری می‌شود و تا زمان انتقال به پوشه سیاست‌های مصوب، در گفت‌وگوهای فضاهای کاری استفاده نخواهد شد.",
        chunks: [
            {
                id: "gch-stage-1",
                section: "یادداشت بازبینی داخلی",
                pageLabel: "پیش‌نویس",
                text: "این متن صرفاً برای بازبینی اولیه در مخزن سراسری ذخیره شده است و به دلیل قرارگیری در پوشه «پیش‌نویس و بررسی اولیه» به‌طور خودکار از دامنه پژوهش فضاهای کاری خارج است."
            }
        ]
    }
];
const INITIAL_GLOBAL_LIBRARY = {
    id: "main",
    name: "مخزن سراسری",
    description: "مرکز امن مدیریت فایل‌ها و پوشه‌های مشترک در دسترس تمامی فضاهای کاری، گفت‌وگوها و ابزارها",
    updatedAt: "هم‌اکنون",
    quotaLimitBytes: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"],
    folders: INITIAL_GLOBAL_FOLDERS,
    trashedFolders: [],
    documents: INITIAL_GLOBAL_DOCUMENTS,
    trashedDocuments: []
};
}),
"[project]/lib/global-library/trash-manager.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "moveDocumentToGlobalTrash",
    ()=>moveDocumentToGlobalTrash,
    "moveFolderToGlobalTrash",
    ()=>moveFolderToGlobalTrash,
    "purgeAllGlobalTrash",
    ()=>purgeAllGlobalTrash,
    "purgeDocumentFromGlobalTrash",
    ()=>purgeDocumentFromGlobalTrash,
    "restoreDocumentFromGlobalTrash",
    ()=>restoreDocumentFromGlobalTrash,
    "restoreFolderFromGlobalTrash",
    ()=>restoreFolderFromGlobalTrash
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-ssr] (ecmascript)");
;
;
function moveDocumentToGlobalTrash(state, docId, nowIso = new Date().toISOString()) {
    const doc = state.documents.find((d)=>d.id === docId);
    if (!doc) {
        return {
            ok: false,
            error: "سند مورد نظر در مخزن سراسری یافت نشد.",
            status: 404
        };
    }
    if (doc.preventDelete) {
        return {
            ok: false,
            error: `محافظت حذف (Legal Hold) روی سند «${doc.title}» فعال است. ابتدا محافظت حذف را غیرفعال کنید.`,
            status: 403,
            code: "LEGAL_HOLD_ACTIVE"
        };
    }
    const folderPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveEffectiveFolderPolicy"])(doc.folderId, state.folders);
    if (folderPolicy.readOnly) {
        return {
            ok: false,
            error: "این سند درون یک پوشه فقط‌خواندنی قرار دارد و قابل حذف نیست.",
            status: 403,
            code: "DIRECTORY_READ_ONLY"
        };
    }
    if (folderPolicy.preventDelete) {
        return {
            ok: false,
            error: "محافظت حذف روی پوشه والد این سند فعال است.",
            status: 403,
            code: "LEGAL_HOLD_ACTIVE"
        };
    }
    const originalFolderPath = doc.folderPath || (doc.folderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(doc.folderId, state.folders) : undefined);
    const trashedDoc = {
        ...doc,
        deletedAt: nowIso,
        originalFolderId: doc.folderId,
        originalFolderPath
    };
    const nextState = {
        ...state,
        updatedAt: "هم‌اکنون",
        documents: state.documents.filter((d)=>d.id !== docId),
        trashedDocuments: [
            trashedDoc,
            ...state.trashedDocuments.filter((d)=>d.id !== docId)
        ]
    };
    return {
        ok: true,
        data: {
            state: nextState,
            trashedDoc
        }
    };
}
function moveFolderToGlobalTrash(state, folderId, mode, nowIso = new Date().toISOString()) {
    const target = state.folders.find((f)=>f.id === folderId);
    if (!target) {
        return {
            ok: false,
            error: "پوشه مورد نظر یافت نشد.",
            status: 404
        };
    }
    const targetPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveEffectiveFolderPolicy"])(folderId, state.folders);
    if (targetPolicy.readOnly) {
        return {
            ok: false,
            error: `پوشه «${target.name}» در حالت فقط‌خواندنی است و قابل حذف نیست.`,
            status: 403,
            code: "DIRECTORY_READ_ONLY"
        };
    }
    if (targetPolicy.preventDelete) {
        return {
            ok: false,
            error: `محافظت حذف (Legal Hold) روی پوشه «${target.name}» فعال است.`,
            status: 403,
            code: "LEGAL_HOLD_ACTIVE"
        };
    }
    if (mode === "move_up") {
        const parentId = target.parentId;
        const trashedFolder = {
            ...target,
            deletedAt: nowIso,
            originalParentId: target.parentId,
            originalPath: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(target.id, state.folders)
        };
        const nextFolders = state.folders.filter((f)=>f.id !== folderId).map((f)=>f.parentId === folderId ? {
                ...f,
                parentId
            } : f);
        const movedDocs = state.documents.map((d)=>d.folderId === folderId ? {
                ...d,
                folderId: parentId
            } : d);
        const nextState = {
            ...state,
            updatedAt: "هم‌اکنون",
            folders: nextFolders,
            trashedFolders: [
                trashedFolder,
                ...state.trashedFolders.filter((f)=>f.id !== folderId)
            ],
            documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(movedDocs, nextFolders)
        };
        return {
            ok: true,
            data: {
                state: nextState,
                trashedFolderIds: [
                    folderId
                ],
                trashedDocIds: []
            }
        };
    }
    const subtreeIds = new Set((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(folderId, state.folders));
    for (const id of subtreeIds){
        const pol = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveEffectiveFolderPolicy"])(id, state.folders);
        const f = state.folders.find((item)=>item.id === id);
        if (pol.readOnly) {
            return {
                ok: false,
                error: `زیرپوشه «${f?.name ?? id}» در حالت فقط‌خواندنی است و مانع حذف پوشه والد می‌شود.`,
                status: 403,
                code: "DIRECTORY_READ_ONLY"
            };
        }
        if (pol.preventDelete) {
            return {
                ok: false,
                error: `محافظت حذف روی زیرپوشه «${f?.name ?? id}» فعال است و مانع حذف کل شاخه می‌شود.`,
                status: 403,
                code: "LEGAL_HOLD_ACTIVE"
            };
        }
    }
    const docsInSubtree = state.documents.filter((d)=>d.folderId !== null && subtreeIds.has(d.folderId));
    const protectedDoc = docsInSubtree.find((d)=>d.preventDelete);
    if (protectedDoc) {
        return {
            ok: false,
            error: `سند «${protectedDoc.title}» دارای محافظت حذف (Legal Hold) است؛ ابتدا آن را آزاد کنید.`,
            status: 403,
            code: "LEGAL_HOLD_ACTIVE"
        };
    }
    const newlyTrashedFolders = state.folders.filter((f)=>subtreeIds.has(f.id)).map((f)=>({
            ...f,
            deletedAt: nowIso,
            originalParentId: f.parentId,
            originalPath: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(f.id, state.folders)
        }));
    const newlyTrashedDocs = docsInSubtree.map((d)=>({
            ...d,
            deletedAt: nowIso,
            originalFolderId: d.folderId,
            originalFolderPath: d.folderPath || (d.folderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(d.folderId, state.folders) : undefined)
        }));
    const nextFolders = state.folders.filter((f)=>!subtreeIds.has(f.id));
    const nextDocs = state.documents.filter((d)=>!(d.folderId !== null && subtreeIds.has(d.folderId)));
    const nextState = {
        ...state,
        updatedAt: "هم‌اکنون",
        folders: nextFolders,
        trashedFolders: [
            ...newlyTrashedFolders,
            ...state.trashedFolders.filter((f)=>!subtreeIds.has(f.id))
        ],
        documents: nextDocs,
        trashedDocuments: [
            ...newlyTrashedDocs,
            ...state.trashedDocuments.filter((d)=>!docsInSubtree.some((t)=>t.id === d.id))
        ]
    };
    return {
        ok: true,
        data: {
            state: nextState,
            trashedFolderIds: Array.from(subtreeIds),
            trashedDocIds: newlyTrashedDocs.map((d)=>d.id)
        }
    };
}
function restoreDocumentFromGlobalTrash(state, docId) {
    const doc = state.trashedDocuments.find((d)=>d.id === docId);
    if (!doc) {
        return {
            ok: false,
            error: "سند مورد نظر در سطل بازیافت یافت نشد.",
            status: 404
        };
    }
    const candidateFolderId = doc.originalFolderId ?? doc.folderId ?? null;
    const folderStillExists = candidateFolderId !== null && state.folders.some((f)=>f.id === candidateFolderId);
    const restoredFolderId = folderStillExists ? candidateFolderId : null;
    const [syncedRestoredDoc] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])([
        {
            ...doc,
            folderId: restoredFolderId,
            deletedAt: undefined,
            originalFolderId: undefined,
            originalFolderPath: undefined,
            updatedAt: "بازیابی‌شده"
        }
    ], state.folders);
    const nextState = {
        ...state,
        updatedAt: "هم‌اکنون",
        documents: [
            syncedRestoredDoc,
            ...state.documents.filter((d)=>d.id !== docId)
        ],
        trashedDocuments: state.trashedDocuments.filter((d)=>d.id !== docId)
    };
    return {
        ok: true,
        data: {
            state: nextState,
            restoredDoc: syncedRestoredDoc
        }
    };
}
function restoreFolderFromGlobalTrash(state, folderId) {
    const target = state.trashedFolders.find((f)=>f.id === folderId);
    if (!target) {
        return {
            ok: false,
            error: "پوشه مورد نظر در سطل بازیافت یافت نشد.",
            status: 404
        };
    }
    const trashedSubtreeIds = new Set((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(folderId, state.trashedFolders));
    const activeFolderIdSet = new Set(state.folders.map((f)=>f.id));
    const restoredFolders = state.trashedFolders.filter((f)=>trashedSubtreeIds.has(f.id)).map((f)=>{
        const desiredParent = f.originalParentId ?? f.parentId ?? null;
        const parentAvailable = desiredParent !== null && (activeFolderIdSet.has(desiredParent) || trashedSubtreeIds.has(desiredParent));
        return {
            ...f,
            parentId: parentAvailable ? desiredParent : null,
            deletedAt: undefined,
            originalParentId: undefined,
            originalPath: undefined
        };
    });
    const nextFolders = [
        ...state.folders,
        ...restoredFolders
    ];
    const matchingTrashedDocs = state.trashedDocuments.filter((d)=>{
        const orig = d.originalFolderId ?? d.folderId;
        return orig !== null && trashedSubtreeIds.has(orig);
    });
    const restoredDocs = matchingTrashedDocs.map((d)=>{
        const orig = d.originalFolderId ?? d.folderId ?? null;
        return {
            ...d,
            folderId: orig,
            folderPath: orig ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(orig, nextFolders) || undefined : undefined,
            deletedAt: undefined,
            originalFolderId: undefined,
            originalFolderPath: undefined,
            updatedAt: "بازیابی‌شده"
        };
    });
    const restoredDocIdSet = new Set(restoredDocs.map((d)=>d.id));
    const nextState = {
        ...state,
        updatedAt: "هم‌اکنون",
        folders: nextFolders,
        trashedFolders: state.trashedFolders.filter((f)=>!trashedSubtreeIds.has(f.id)),
        documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])([
            ...restoredDocs,
            ...state.documents
        ], nextFolders),
        trashedDocuments: state.trashedDocuments.filter((d)=>!restoredDocIdSet.has(d.id))
    };
    return {
        ok: true,
        data: {
            state: nextState,
            restoredFolderCount: restoredFolders.length,
            restoredDocCount: restoredDocs.length
        }
    };
}
function purgeDocumentFromGlobalTrash(state, docId) {
    const exists = state.trashedDocuments.some((d)=>d.id === docId);
    if (!exists) {
        return {
            ok: false,
            error: "سند در سطل بازیافت یافت نشد.",
            status: 404
        };
    }
    return {
        ok: true,
        data: {
            state: {
                ...state,
                updatedAt: "هم‌اکنون",
                trashedDocuments: state.trashedDocuments.filter((d)=>d.id !== docId)
            },
            purgedDocIds: [
                docId
            ]
        }
    };
}
function purgeAllGlobalTrash(state) {
    const purgedDocIds = state.trashedDocuments.map((d)=>d.id);
    const purgedFolderCount = state.trashedFolders.length;
    return {
        state: {
            ...state,
            updatedAt: "هم‌اکنون",
            trashedFolders: [],
            trashedDocuments: []
        },
        purgedDocIds,
        purgedFolderCount
    };
}
}),
"[project]/lib/persian-rag/document-id-rebinder.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "rebindDocumentIds",
    ()=>rebindDocumentIds,
    "reconstructDocumentFullText",
    ()=>reconstructDocumentFullText
]);
function rebindDocumentIds(doc, targetDocId, options = {}) {
    const { idPrefix, titleOverride } = options;
    const resolvedTitle = titleOverride ?? doc.title;
    if (!idPrefix) {
        return {
            ...doc,
            id: targetDocId,
            title: resolvedTitle,
            sections: doc.sections?.map((sec)=>({
                    ...sec,
                    documentId: targetDocId
                })),
            extractedTables: doc.extractedTables?.map((tbl)=>({
                    ...tbl,
                    documentId: targetDocId,
                    documentTitle: resolvedTitle
                })),
            extractedFacts: doc.extractedFacts?.map((fact)=>({
                    ...fact,
                    documentId: targetDocId,
                    documentTitle: resolvedTitle
                }))
        };
    }
    const sectionIdMap = new Map();
    (doc.sections ?? []).forEach((sec, idx)=>{
        sectionIdMap.set(sec.id, `${idPrefix}_sec_${idx + 1}`);
    });
    const chunkIdMap = new Map();
    const remappedChunks = doc.chunks.map((ch, idx)=>{
        const nextChunkId = `${idPrefix}_c_${idx + 1}`;
        chunkIdMap.set(ch.id, nextChunkId);
        const mappedParentId = ch.parentSectionId ? sectionIdMap.get(ch.parentSectionId) ?? ch.parentSectionId : undefined;
        return {
            ...ch,
            id: nextChunkId,
            position: ch.position ?? idx,
            parentSectionId: mappedParentId
        };
    });
    const remappedSections = doc.sections?.map((sec, idx)=>({
            ...sec,
            id: sectionIdMap.get(sec.id) ?? `${idPrefix}_sec_${idx + 1}`,
            documentId: targetDocId,
            childChunkIds: sec.childChunkIds.map((cid)=>chunkIdMap.get(cid) ?? cid)
        }));
    const remappedTables = doc.extractedTables?.map((tbl, idx)=>({
            ...tbl,
            id: `${idPrefix}_t_${idx + 1}`,
            documentId: targetDocId,
            documentTitle: resolvedTitle,
            parentSectionId: tbl.parentSectionId ? sectionIdMap.get(tbl.parentSectionId) ?? tbl.parentSectionId : undefined
        }));
    const remappedFacts = doc.extractedFacts?.map((fact, idx)=>({
            ...fact,
            id: `${idPrefix}_f_${idx + 1}`,
            documentId: targetDocId,
            documentTitle: resolvedTitle
        }));
    return {
        ...doc,
        id: targetDocId,
        title: resolvedTitle,
        sections: remappedSections,
        chunks: remappedChunks,
        extractedTables: remappedTables,
        extractedFacts: remappedFacts
    };
}
function reconstructDocumentFullText(doc) {
    if (doc.sections && doc.sections.length > 0) {
        const ordered = [
            ...doc.sections
        ].sort((a, b)=>(a.position ?? 0) - (b.position ?? 0));
        const joined = ordered.map((s)=>s.text).filter((t)=>Boolean(t && t.trim())).join("\n\n");
        if (joined.trim()) return joined;
    }
    if (doc.chunks.length > 0) {
        const ordered = [
            ...doc.chunks
        ].sort((a, b)=>(a.position ?? 0) - (b.position ?? 0));
        const joined = ordered.map((c)=>c.text).filter((t)=>Boolean(t && t.trim())).join("\n\n");
        if (joined.trim()) return joined;
    }
    return doc.summary ?? "";
}
}),
"[project]/lib/persian-rag/index-state.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createBuildingIndex",
    ()=>createBuildingIndex,
    "getActiveEmbeddingIndex",
    ()=>getActiveEmbeddingIndex,
    "getVectorTableSpec",
    ()=>getVectorTableSpec,
    "promoteIndexAtomically",
    ()=>promoteIndexAtomically
]);
function getVectorTableSpec(index) {
    const safeSuffix = index.id.replace(/[^a-zA-Z0-9_]/g, "_").replace(/^_+|_+$/g, "").slice(0, 48) || "default";
    const tableName = `chunk_vectors_${safeSuffix}`;
    const rawDims = Number.isFinite(index.dimensions) ? index.dimensions : 1024;
    const dims = Math.max(32, Math.min(8192, Math.floor(rawDims)));
    const ddl = `CREATE VIRTUAL TABLE IF NOT EXISTS ${tableName} USING vec0(chunk_id TEXT PRIMARY KEY, embedding float[${dims}]);`;
    return {
        tableName,
        ddl
    };
}
function createBuildingIndex(config, draft) {
    const id = draft.id?.trim() || `idx-${draft.modelId.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 18)}-${draft.dimensions}-${Date.now().toString(36).slice(-4)}`;
    const newIndex = {
        ...draft,
        id,
        state: "building",
        chunkCount: 0,
        createdAt: new Date().toLocaleTimeString("fa-IR", {
            hour: "2-digit",
            minute: "2-digit"
        })
    };
    return {
        newIndex,
        config: {
            ...config,
            embeddingIndexes: [
                newIndex,
                ...config.embeddingIndexes
            ]
        }
    };
}
function promoteIndexAtomically(config, targetIndexId, chunkCount) {
    const exists = config.embeddingIndexes.some((idx)=>idx.id === targetIndexId);
    if (!exists) return config;
    return {
        ...config,
        activeIndexId: targetIndexId,
        embeddingIndexes: config.embeddingIndexes.map((idx)=>{
            if (idx.id === targetIndexId) {
                return {
                    ...idx,
                    state: "active",
                    chunkCount: chunkCount ?? idx.chunkCount
                };
            }
            if (idx.state === "active") {
                return {
                    ...idx,
                    state: "retired"
                };
            }
            return idx;
        })
    };
}
function getActiveEmbeddingIndex(config) {
    return config.embeddingIndexes.find((idx)=>idx.id === config.activeIndexId) ?? config.embeddingIndexes.find((idx)=>idx.state === "active") ?? config.embeddingIndexes[0];
}
}),
"[project]/lib/persian-rag/structure-chunker.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "PERSIAN_CHUNKING_POLICY_VERSION",
    ()=>PERSIAN_CHUNKING_POLICY_VERSION,
    "chunkPersianDocument",
    ()=>chunkPersianDocument,
    "estimateMultilingualTokens",
    ()=>estimateMultilingualTokens,
    "extractCrossReferences",
    ()=>extractCrossReferences,
    "splitBySentenceBoundaries",
    ()=>splitBySentenceBoundaries
]);
const PERSIAN_CHUNKING_POLICY_VERSION = "persian-v3-deep-zero-norm";
function estimateMultilingualTokens(text) {
    if (!text) return 0;
    let persianChars = 0;
    let otherChars = 0;
    for(let i = 0; i < text.length; i += 1){
        const code = text.charCodeAt(i);
        if (code >= 0x0600 && code <= 0x06ff || code >= 0xfb50 && code <= 0xfeff) {
            persianChars += 1;
        } else {
            otherChars += 1;
        }
    }
    return Math.ceil(persianChars / 3.2 + otherChars / 4.0);
}
const MARKDOWN_HEADING_RE = /^(#{1,4})\s+(.+)$/;
// Expanded Persian legal, accounting/financial, and medical structural headers.
// Numbered keywords (`ماده`, `بخش`, `فصل`, `بند`, `تبصره`, ...) REQUIRE an explicit numeral, ordinal, letter, `واحده`, or colon/dash separator
// so ordinary prose like "ماده اولیه پروژه از آلمان تامین شد" never turns into a false heading.
const PERSIAN_NUMBERED_HEADER_RE = /^(?:ماده\s+واحده(?:[\s:–—-].{0,80})?|(?:ماده|تبصره|بند|فصل|بخش|جدول|پیوست|الحاقیه|اصلاحیه|متمم|شیت|صفحه)\s+(?:[۰-۹0-9٠-٩]+(?:[./-][۰-۹0-9٠-٩]+)?|اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم|واحده|[الفبپتثجچحخدذرزسشصضطظعغفقکگلمنوهی](?=\s*[:–—\-\)\.]|\s*$))(?:[\s:–—-].{0,85})?|(?:ماده|تبصره|بند|فصل|بخش|جدول|پیوست|الحاقیه|اصلاحیه|متمم)\s*[:–—-]\s*.{1,80})$/;
const PERSIAN_SECTION_TITLE_RE = /^(?:نتایج آزمایش|شرح حال|شرح عمل|یافته‌های|گزارش پاتولوژی|گزارش سونوگرافی|گزارش رادیولوژی|گزارش MRI|گزارش CT|تشخیص|نسخه دارویی|سیر بیماری|خلاصه پرونده|ترازنامه|صورت سود و زیان|صورت جریان وجوه نقد|یادداشت توضیحی|یادداشت‌های توضیحی|تراز آزمایشی|صورت‌وضعیت|صورت وضعیت|خلاصه مالی|سند حسابداری|فاکتور فروش)(?:\s+[^\n.!؟]{1,70})?:?$/;
const ENGLISH_STRUCTURAL_HEADER_RE = /^(?:(?:Article|Clause|Section|Appendix|Schedule|Annex|Part|Chapter|Note|Table)\s+(?:[0-9]+(?:\.[0-9]+)*|[IVXLCDM]+|[A-Z])(?:\s*[:–—.-]\s*.{0,80})?|(?:Balance Sheet|Income Statement|Cash Flow Statement|Financial Highlights|Pathology Report|Clinical Summary|Laboratory Results|Lab Results|Operative Note|Discharge Summary|Medication List|Executive Summary)(?:\s*[:–—-]\s*[^\n.!?]{0,60})?:?)$/i;
const TOTAL_ROW_RE = /(?:جمع\s*کل|جمع\s*نهایی|جمع\s*بخش|جمع|مجموع|مانده\s*کل|خالص\s*قابل\s*پرداخت|قابل\s*پرداخت|مالیات\s*بر\s*ارزش\s*افزوده|مالیات|تخفیف|total|subtotal|grand\s*total|net\s*total|net\s*payable|vat|tax|discount)/i;
function isPersianStructuralHeader(trimmed) {
    if (trimmed.length === 0 || trimmed.length > 108) return false;
    if (/[.!؟?]$/.test(trimmed)) return false;
    if (trimmed.startsWith("|")) return false;
    return PERSIAN_NUMBERED_HEADER_RE.test(trimmed) || PERSIAN_SECTION_TITLE_RE.test(trimmed) || ENGLISH_STRUCTURAL_HEADER_RE.test(trimmed);
}
function isMarkdownTableLine(line) {
    const trimmed = line.trim();
    return trimmed.startsWith("|") && (trimmed.match(/\|/g)?.length ?? 0) >= 2;
}
function isTableDividerLine(line) {
    return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
}
function countUnquotedDelimiters(line, delimiter) {
    let count = 0;
    let inQuotes = false;
    for(let i = 0; i < line.length; i += 1){
        const ch = line[i];
        if (ch === '"') {
            inQuotes = !inQuotes;
        } else if (ch === delimiter && !inQuotes) {
            count += 1;
        }
    }
    return count;
}
/** Detects contiguous CSV (comma/semicolon) or TSV table blocks (>= 3 lines with consistent column count). */ function detectDelimitedTableAt(lines, startIdx) {
    const first = lines[startIdx]?.trim() ?? "";
    if (!first || first.startsWith("|") || first.startsWith("#")) return null;
    for (const [kind, sep, minCols] of [
        [
            "tsv",
            "\t",
            1
        ],
        [
            "csv",
            ";",
            2
        ],
        [
            "csv",
            ",",
            2
        ]
    ]){
        const firstCols = countUnquotedDelimiters(first, sep);
        if (firstCols < minCols) continue;
        let end = startIdx + 1;
        while(end < lines.length){
            const candidate = lines[end].trim();
            if (!candidate) break;
            const cols = countUnquotedDelimiters(candidate, sep);
            if (Math.abs(cols - firstCols) > 1 || cols < minCols) break;
            end += 1;
        }
        if (end - startIdx >= 3) {
            return {
                delimiter: kind,
                endIdx: end
            };
        }
    }
    return null;
}
function extractCrossReferences(rawText) {
    if (!rawText) return [];
    const refs = new Map();
    const patterns = [
        /(?:یادداشت\s*توضیحی|ماده|تبصره|بند|پیوست|جدول|یادداشت|الحاقیه|اصلاحیه|متمم|فصل|بخش|شماره\s*سند|سند\s*شماره)\s+(?:واحده|[۰-۹0-9٠-٩]+(?:[./-][۰-۹0-9٠-٩]+)?|الف|ب|پ|ت|ج|د|اول|دوم|سوم|چهارم|پنجم)/g,
        /(?:Article|Clause|Section|Appendix|Note|Table|Annex)\s+[0-9]+(?:\.[0-9]+)?/gi
    ];
    const canonicalizeRefKey = (val)=>val.replace(/[۰-۹]/g, (d)=>String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (d)=>String(d.charCodeAt(0) - 0x0660)).toLowerCase();
    for (const re of patterns){
        let match;
        while((match = re.exec(rawText)) !== null){
            const cleaned = match[0].replace(/\s+/g, " ").trim();
            if (cleaned.length >= 3 && cleaned.length <= 48) {
                const key = canonicalizeRefKey(cleaned);
                if (!refs.has(key)) {
                    refs.set(key, cleaned);
                }
                if (refs.size >= 16) break;
            }
        }
        if (refs.size >= 16) break;
    }
    return Array.from(refs.values());
}
/**
 * Parses raw document text into structural blocks while preserving exact raw lines
 * and exact 1-based line coordinates. Performs ZERO character normalization.
 */ function parseRawBlocks(rawText) {
    const lines = rawText.split(/\r?\n/);
    const blocks = [];
    let i = 0;
    while(i < lines.length){
        const line = lines[i];
        const trimmed = line.trim();
        if (!trimmed) {
            i += 1;
            continue;
        }
        const mdHeading = trimmed.match(MARKDOWN_HEADING_RE);
        if (mdHeading) {
            blocks.push({
                kind: "heading",
                headingLevel: mdHeading[1].length,
                text: line,
                startLine: i + 1,
                endLine: i + 1
            });
            i += 1;
            continue;
        }
        if (isMarkdownTableLine(line)) {
            const start = i;
            const tableLines = [];
            while(i < lines.length && isMarkdownTableLine(lines[i])){
                tableLines.push(lines[i]);
                i += 1;
            }
            blocks.push({
                kind: "table",
                tableDelimiter: "markdown",
                text: tableLines.join("\n"),
                startLine: start + 1,
                endLine: i
            });
            continue;
        }
        const delimitedTable = detectDelimitedTableAt(lines, i);
        if (delimitedTable) {
            const start = i;
            const tableLines = lines.slice(start, delimitedTable.endIdx);
            blocks.push({
                kind: "table",
                tableDelimiter: delimitedTable.delimiter,
                text: tableLines.join("\n"),
                startLine: start + 1,
                endLine: delimitedTable.endIdx
            });
            i = delimitedTable.endIdx;
            continue;
        }
        if (isPersianStructuralHeader(trimmed)) {
            blocks.push({
                kind: "heading",
                headingLevel: 2,
                text: line,
                startLine: i + 1,
                endLine: i + 1
            });
            i += 1;
            continue;
        }
        const start = i;
        const paraLines = [];
        while(i < lines.length){
            const cur = lines[i];
            const curTrim = cur.trim();
            if (!curTrim) break;
            if (i > start && (MARKDOWN_HEADING_RE.test(curTrim) || isMarkdownTableLine(cur))) {
                break;
            }
            if (i > start && detectDelimitedTableAt(lines, i)) {
                break;
            }
            if (i > start && isPersianStructuralHeader(curTrim)) {
                break;
            }
            paraLines.push(cur);
            i += 1;
        }
        blocks.push({
            kind: "paragraph",
            text: paraLines.join("\n"),
            startLine: start + 1,
            endLine: i
        });
    }
    return blocks;
}
/**
 * Splits an oversized Markdown or CSV/TSV table while repeating header rows in every sub-chunk
 * and keeping trailing Total/Summary rows attached to their header + preceding context.
 */ function splitOversizedTable(tableBlock, maxTokens) {
    const rows = tableBlock.text.split("\n");
    if (rows.length <= 2 || estimateMultilingualTokens(tableBlock.text) <= maxTokens) {
        return [
            {
                text: tableBlock.text,
                startLine: tableBlock.startLine,
                endLine: tableBlock.endLine
            }
        ];
    }
    const isMarkdown = tableBlock.tableDelimiter !== "csv" && tableBlock.tableDelimiter !== "tsv";
    const hasMdDivider = isMarkdown && rows.length >= 2 && isTableDividerLine(rows[1]);
    const headerRows = hasMdDivider ? [
        rows[0],
        rows[1]
    ] : [
        rows[0]
    ];
    const headerCount = headerRows.length;
    const dataRows = rows.slice(headerCount);
    const headerTokens = estimateMultilingualTokens(headerRows.join("\n"));
    // Detect trailing multi-row summary/footer block (up to 3 rows: Subtotal + VAT + Grand Total)
    let footerStartIdx = dataRows.length;
    for(let k = dataRows.length - 1; k >= Math.max(0, dataRows.length - 3); k -= 1){
        if (TOTAL_ROW_RE.test(dataRows[k])) {
            footerStartIdx = k;
        } else {
            break;
        }
    }
    const out = [];
    let currentRows = [
        ...headerRows
    ];
    let currentStartOffset = 0;
    for(let idx = 0; idx < dataRows.length; idx += 1){
        const row = dataRows[idx];
        const inTrailingFooter = idx >= footerStartIdx;
        const budget = inTrailingFooter ? Math.round(maxTokens * 1.24) : maxTokens;
        // Allow wide tables whose header alone meets/exceeds maxTokens to still split across row groups
        const effectiveBudget = headerTokens < maxTokens ? budget : Math.max(budget, headerTokens + Math.max(120, Math.floor(maxTokens * 0.6)));
        const candidate = [
            ...currentRows,
            row
        ].join("\n");
        if (currentRows.length > headerCount && estimateMultilingualTokens(candidate) > effectiveBudget) {
            out.push({
                text: currentRows.join("\n"),
                startLine: tableBlock.startLine + currentStartOffset,
                endLine: tableBlock.startLine + headerCount + idx - 1
            });
            currentRows = [
                ...headerRows,
                row
            ];
            currentStartOffset = headerCount + idx;
        } else {
            currentRows.push(row);
        }
    }
    if (currentRows.length > headerCount || out.length === 0) {
        out.push({
            text: currentRows.join("\n"),
            startLine: tableBlock.startLine + currentStartOffset,
            endLine: tableBlock.endLine
        });
    }
    return out;
}
const ABBREVIATION_END_RE = /(?:\b(?:Dr|Mr|Mrs|Ms|Prof|St|No|Fig|Inc|Ltd|Co|Corp|Est|Art|Sec|vs|etc|e\.g|i\.e|U\.S|a\.m|p\.m|b\.i\.d|t\.i\.d|q\.d|q\.i\.d|p\.r\.n)|(?:^|[\s(«\[،])(?:ش\.ت|ش\.م|ج\.ا|م\.ع|هـ\.ش|هـ\.ق|ق\.م|ص))$/i;
function splitBySentenceBoundaries(text) {
    if (!text || !text.trim()) return [];
    const sentences = [];
    let start = 0;
    for(let i = 0; i < text.length; i += 1){
        const ch = text[i];
        const next = text[i + 1] ?? "";
        const prev = text[i - 1] ?? "";
        if (ch === "\n") {
            const piece = text.slice(start, i).trim();
            if (piece) sentences.push(piece);
            start = i + 1;
            continue;
        }
        if (ch === "!" || ch === "؟" || ch === "؛" || ch === "?") {
            const piece = text.slice(start, i + 1).trim();
            if (piece) sentences.push(piece);
            start = i + 1;
            continue;
        }
        if (ch === ".") {
            const prevIsDigit = /[0-9۰-۹٠-٩]/.test(prev);
            const nextIsDigit = /[0-9۰-۹٠-٩]/.test(next);
            // Protect decimals (6.9, 1.15), version/clause chains (2.1.3), and ellipses (...)
            if (prevIsDigit && nextIsDigit || prev === "." || next === ".") {
                continue;
            }
            // Only break on a period followed by whitespace, quote/bracket, or end of text
            if (next && !/[\s\n)"'»\]،]/.test(next)) {
                continue;
            }
            const beforeDot = text.slice(start, i);
            if (ABBREVIATION_END_RE.test(beforeDot)) {
                continue;
            }
            const piece = text.slice(start, i + 1).trim();
            if (piece) sentences.push(piece);
            start = i + 1;
        }
    }
    const tail = text.slice(start).trim();
    if (tail) sentences.push(tail);
    return sentences.length > 0 ? sentences : [
        text.trim()
    ];
}
/**
 * Splits a single unspaced oversized token (e.g., long URL, base64, unspaced string)
 * at Unicode code-point boundaries with bounded overlap and zero character mutation.
 */ function splitOversizedToken(token, maxTokens, overlapRatio) {
    const codePoints = Array.from(token);
    const out = [];
    let start = 0;
    while(start < codePoints.length){
        // Initial conservative slice (~3.2 chars/token) then refine to stay <= maxTokens
        let end = Math.min(codePoints.length, start + Math.max(24, Math.floor(maxTokens * 3)));
        let slice = codePoints.slice(start, end).join("");
        while(end > start + 1 && estimateMultilingualTokens(slice) > maxTokens){
            end = Math.max(start + 1, Math.floor(start + (end - start) * 0.85));
            slice = codePoints.slice(start, end).join("");
        }
        while(end < codePoints.length){
            const nextEnd = Math.min(codePoints.length, end + 16);
            const nextSlice = codePoints.slice(start, nextEnd).join("");
            if (estimateMultilingualTokens(nextSlice) <= maxTokens) {
                end = nextEnd;
                slice = nextSlice;
            } else {
                break;
            }
        }
        out.push(slice);
        if (end >= codePoints.length) break;
        const stepLen = end - start;
        const overlapChars = Math.min(Math.max(0, stepLen - 1), Math.max(8, Math.floor(stepLen * overlapRatio)));
        start = Math.max(start + 1, end - overlapChars);
    }
    return out;
}
function splitSentenceUnitsWithJoiners(text) {
    const lines = text.split("\n");
    const units = [];
    lines.forEach((line, lineIdx)=>{
        const trimmed = line.trim();
        if (!trimmed) return;
        const lineSentences = splitBySentenceBoundaries(trimmed);
        lineSentences.forEach((s, sIdx)=>{
            units.push({
                text: s,
                joinerBefore: sIdx === 0 && lineIdx > 0 ? "\n" : " "
            });
        });
    });
    return units.length > 0 ? units : [
        {
            text: text.trim(),
            joinerBefore: " "
        }
    ];
}
function joinSentenceUnits(units) {
    let out = "";
    for(let i = 0; i < units.length; i += 1){
        if (i > 0) out += units[i].joinerBefore;
        out += units[i].text;
    }
    return out;
}
function splitOversizedText(text, maxTokens, overlapRatio) {
    if (estimateMultilingualTokens(text) <= maxTokens) {
        return [
            text
        ];
    }
    const units = splitSentenceUnitsWithJoiners(text);
    const chunks = [];
    let current = [];
    for (const unit of units){
        const sentence = unit.text;
        if (estimateMultilingualTokens(sentence) > maxTokens) {
            if (current.length > 0) {
                chunks.push(joinSentenceUnits(current));
                current = [];
            }
            const words = sentence.split(/\s+/);
            let wordBuf = [];
            for (const word of words){
                if (estimateMultilingualTokens(word) > maxTokens) {
                    if (wordBuf.length > 0) {
                        chunks.push(wordBuf.join(" "));
                        wordBuf = [];
                    }
                    chunks.push(...splitOversizedToken(word, maxTokens, overlapRatio));
                    continue;
                }
                const candidate = [
                    ...wordBuf,
                    word
                ].join(" ");
                if (wordBuf.length > 0 && estimateMultilingualTokens(candidate) > maxTokens) {
                    chunks.push(wordBuf.join(" "));
                    const overlapWords = Math.min(Math.max(0, wordBuf.length - 1), Math.max(2, Math.floor(wordBuf.length * overlapRatio)));
                    const carried = overlapWords > 0 ? wordBuf.slice(-overlapWords) : [];
                    wordBuf = estimateMultilingualTokens([
                        ...carried,
                        word
                    ].join(" ")) <= maxTokens ? [
                        ...carried,
                        word
                    ] : [
                        word
                    ];
                } else {
                    wordBuf.push(word);
                }
            }
            if (wordBuf.length > 0) {
                chunks.push(wordBuf.join(" "));
            }
            continue;
        }
        const candidate = joinSentenceUnits([
            ...current,
            unit
        ]);
        if (current.length > 0 && estimateMultilingualTokens(candidate) > maxTokens) {
            chunks.push(joinSentenceUnits(current));
            const targetOverlapTokens = Math.max(20, Math.floor(maxTokens * overlapRatio));
            const overlapUnits = [];
            let accTokens = 0;
            for(let j = current.length - 1; j >= 0; j -= 1){
                const sTokens = estimateMultilingualTokens(current[j].text);
                if (accTokens + sTokens > targetOverlapTokens) {
                    break;
                }
                const nextWithOverlap = joinSentenceUnits([
                    ...overlapUnits,
                    current[j],
                    unit
                ]);
                if (estimateMultilingualTokens(nextWithOverlap) > maxTokens) {
                    break;
                }
                overlapUnits.unshift(current[j]);
                accTokens += sTokens;
            }
            current = [
                ...overlapUnits,
                unit
            ];
        } else {
            current.push(unit);
        }
    }
    if (current.length > 0) {
        chunks.push(joinSentenceUnits(current));
    }
    return chunks;
}
function chunkPersianDocument(rawText, options) {
    const maxTokens = Math.max(60, options.maxTokens ?? 520);
    const overlapRatio = Math.min(0.2, Math.max(0.08, options.overlapRatio ?? 0.12));
    const minChunkChars = options.minChunkChars ?? 24;
    if (!rawText || !rawText.trim()) return [];
    const blocks = parseRawBlocks(rawText);
    const headingStack = [];
    const draftChunks = [];
    const docTitle = options.documentTitle?.trim() || "متن سند";
    let bufferText = "";
    let bufferHasBody = false;
    let bufferStartLine = 1;
    let bufferEndLine = 1;
    let bufferSection = docTitle;
    let bufferHeadingPath = docTitle;
    const currentHeadingPath = ()=>{
        if (headingStack.length === 0) return docTitle;
        return [
            docTitle,
            ...headingStack.map((h)=>h.label)
        ].join(" > ");
    };
    const currentSection = ()=>headingStack.length > 0 ? headingStack[headingStack.length - 1].label : docTitle;
    const flushBuffer = ()=>{
        const trimmed = bufferText.trim();
        if (!trimmed) {
            bufferText = "";
            bufferHasBody = false;
            return;
        }
        const parts = splitOversizedText(trimmed, maxTokens, overlapRatio);
        if (parts.length === 1) {
            draftChunks.push({
                section: bufferSection,
                headingPath: bufferHeadingPath,
                text: parts[0],
                startLine: bufferStartLine,
                endLine: bufferEndLine,
                isTable: false
            });
        } else {
            const bufLines = trimmed.split("\n");
            const totalSpan = Math.max(0, bufferEndLine - bufferStartLine);
            let searchFromLine = 0;
            for(let pIdx = 0; pIdx < parts.length; pIdx += 1){
                const part = parts[pIdx];
                const partLines = part.split("\n").map((l)=>l.trim()).filter(Boolean);
                const firstLine = partLines[0] ?? part;
                const lastLine = partLines[partLines.length - 1] ?? part;
                const firstAnchor = firstLine.slice(0, Math.min(36, firstLine.length)).trim();
                const firstShortAnchor = firstLine.split(/\s+/).slice(0, 4).join(" ").trim();
                const lastAnchor = lastLine.slice(Math.max(0, lastLine.length - 36)).trim();
                const lastShortAnchor = lastLine.split(/\s+/).slice(-4).join(" ").trim();
                let relStart = -1;
                for (const anchor of [
                    firstAnchor,
                    firstShortAnchor
                ]){
                    if (!anchor || relStart !== -1) continue;
                    for(let li = searchFromLine; li < bufLines.length; li += 1){
                        if (bufLines[li].includes(anchor)) {
                            relStart = li;
                            break;
                        }
                    }
                }
                if (relStart === -1) {
                    relStart = Math.floor(pIdx / parts.length * Math.max(1, bufLines.length));
                }
                let relEnd = -1;
                for (const anchor of [
                    lastAnchor,
                    lastShortAnchor
                ]){
                    if (!anchor || relEnd !== -1) continue;
                    for(let li = relStart; li < bufLines.length; li += 1){
                        if (bufLines[li].includes(anchor)) {
                            relEnd = li;
                            break;
                        }
                    }
                }
                if (relEnd === -1) {
                    relEnd = Math.max(relStart, Math.min(bufLines.length - 1, Math.floor((pIdx + 1) / parts.length * bufLines.length) - 1));
                }
                const scale = bufLines.length > 1 ? totalSpan / (bufLines.length - 1) : 0;
                const partStartLine = Math.min(bufferEndLine, bufferStartLine + Math.round(relStart * scale));
                const partEndLine = Math.max(partStartLine, Math.min(bufferEndLine, bufferStartLine + Math.round(relEnd * scale)));
                searchFromLine = Math.max(searchFromLine, relStart);
                draftChunks.push({
                    section: bufferSection,
                    headingPath: bufferHeadingPath,
                    text: part,
                    startLine: partStartLine,
                    endLine: partEndLine,
                    isTable: false
                });
            }
        }
        bufferText = "";
        bufferHasBody = false;
    };
    for (const block of blocks){
        if (block.kind === "heading") {
            if (bufferHasBody) {
                flushBuffer();
            }
            const cleanLabel = block.text.replace(/^#{1,4}\s+/, "").trim();
            const level = block.headingLevel ?? 2;
            while(headingStack.length > 0 && headingStack[headingStack.length - 1].level >= level){
                headingStack.pop();
            }
            headingStack.push({
                level,
                label: cleanLabel
            });
            bufferSection = currentSection();
            bufferHeadingPath = currentHeadingPath();
            if (bufferText && !bufferHasBody) {
                bufferText = `${bufferText}\n${block.text}`;
                bufferEndLine = block.endLine;
            } else {
                bufferText = block.text;
                bufferStartLine = block.startLine;
                bufferEndLine = block.endLine;
            }
            continue;
        }
        if (block.kind === "table") {
            const combined = bufferText ? `${bufferText}\n\n${block.text}` : block.text;
            if (bufferText && bufferHasBody && estimateMultilingualTokens(combined) > maxTokens) {
                flushBuffer();
            }
            const tableSegments = splitOversizedTable(block, maxTokens);
            if (tableSegments.length === 1 && bufferText && estimateMultilingualTokens(combined) <= maxTokens) {
                draftChunks.push({
                    section: currentSection(),
                    headingPath: currentHeadingPath(),
                    text: combined,
                    startLine: bufferStartLine,
                    endLine: block.endLine,
                    isTable: true
                });
                bufferText = "";
                bufferHasBody = false;
            } else {
                if (bufferText && bufferHasBody) flushBuffer();
                const headingPrefix = bufferText && !bufferHasBody ? `${bufferText}\n\n` : "";
                const prefixStartLine = bufferText && !bufferHasBody ? bufferStartLine : undefined;
                bufferText = "";
                bufferHasBody = false;
                tableSegments.forEach((seg, segIdx)=>{
                    draftChunks.push({
                        section: currentSection(),
                        headingPath: currentHeadingPath(),
                        text: segIdx === 0 && headingPrefix ? `${headingPrefix}${seg.text}` : seg.text,
                        startLine: segIdx === 0 && prefixStartLine ? prefixStartLine : seg.startLine,
                        endLine: seg.endLine,
                        isTable: true
                    });
                });
            }
            continue;
        }
        if (!bufferText) {
            bufferText = block.text;
            bufferHasBody = true;
            bufferStartLine = block.startLine;
            bufferEndLine = block.endLine;
            bufferSection = currentSection();
            bufferHeadingPath = currentHeadingPath();
        } else {
            const candidate = `${bufferText}\n\n${block.text}`;
            if (estimateMultilingualTokens(candidate) <= maxTokens) {
                bufferText = candidate;
                bufferHasBody = true;
                bufferEndLine = block.endLine;
            } else {
                flushBuffer();
                bufferText = block.text;
                bufferHasBody = true;
                bufferStartLine = block.startLine;
                bufferEndLine = block.endLine;
                bufferSection = currentSection();
                bufferHeadingPath = currentHeadingPath();
            }
        }
    }
    flushBuffer();
    const merged = [];
    for (const item of draftChunks){
        if (merged.length > 0 && item.text.length < minChunkChars && !item.isTable && estimateMultilingualTokens(`${merged[merged.length - 1].text}\n${item.text}`) <= maxTokens * 1.15) {
            merged[merged.length - 1] = {
                ...merged[merged.length - 1],
                text: `${merged[merged.length - 1].text}\n${item.text}`,
                endLine: item.endLine
            };
        } else if (merged.length === 1 && merged[0].text.length < minChunkChars && !merged[0].isTable && estimateMultilingualTokens(`${merged[0].text}\n${item.text}`) <= maxTokens * 1.15) {
            merged[0] = {
                ...item,
                text: `${merged[0].text}\n${item.text}`,
                startLine: merged[0].startLine
            };
        } else {
            merged.push({
                ...item
            });
        }
    }
    return merged.map((chunk, idx)=>{
        const crossRefs = extractCrossReferences(chunk.text);
        return {
            id: `${options.documentId}-ch-${idx + 1}`,
            position: idx,
            section: chunk.section,
            headingPath: chunk.headingPath,
            pageLabel: chunk.startLine === chunk.endLine ? `خط ${chunk.startLine}` : `خطوط ${chunk.startLine} تا ${chunk.endLine}`,
            startLine: chunk.startLine,
            endLine: chunk.endLine,
            isTable: chunk.isTable,
            crossReferences: crossRefs.length > 0 ? crossRefs : undefined,
            text: chunk.text
        };
    });
}
}),
"[project]/lib/vault-crypto/encrypted-local-cache.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "decryptLocalCachePayload",
    ()=>decryptLocalCachePayload,
    "encryptLocalCachePayload",
    ()=>encryptLocalCachePayload,
    "isEncryptedLocalCacheString",
    ()=>isEncryptedLocalCacheString
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/envelope.ts [app-ssr] (ecmascript)");
;
function buildLocalCacheAad(uid, storageKey) {
    return `lenz:local-cache:v1:${uid}:${storageKey}`;
}
function isEncryptedLocalCacheString(raw) {
    if (!raw) return false;
    try {
        const parsed = JSON.parse(raw);
        return parsed.__lenzEncryptedCache === 1 && typeof parsed.uid === "string" && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isEncryptedEnvelope"])(parsed.envelope);
    } catch  {
        return false;
    }
}
async function encryptLocalCachePayload(params) {
    const envelope = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(params.cacheDek, params.payload, buildLocalCacheAad(params.uid, params.storageKey), params.keyVersion);
    const wrapped = {
        __lenzEncryptedCache: 1,
        uid: params.uid,
        envelope
    };
    return JSON.stringify(wrapped);
}
async function decryptLocalCachePayload(params) {
    try {
        const parsed = JSON.parse(params.raw);
        if (parsed.__lenzEncryptedCache !== 1 || parsed.uid !== params.uid || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isEncryptedEnvelope"])(parsed.envelope)) {
            return null;
        }
        return await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["decryptJsonWithDek"])(params.cacheDek, parsed.envelope, buildLocalCacheAad(params.uid, params.storageKey));
    } catch  {
        return null;
    }
}
}),
"[project]/lib/seed-data.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "INITIAL_ARTIFACTS",
    ()=>INITIAL_ARTIFACTS,
    "INITIAL_CONNECTIONS",
    ()=>INITIAL_CONNECTIONS,
    "INITIAL_DOCUMENTS",
    ()=>INITIAL_DOCUMENTS,
    "INITIAL_EGRESS_HOSTS",
    ()=>INITIAL_EGRESS_HOSTS,
    "INITIAL_FOLDERS",
    ()=>INITIAL_FOLDERS,
    "INITIAL_JOB_PACKS",
    ()=>INITIAL_JOB_PACKS,
    "INITIAL_MODELS",
    ()=>INITIAL_MODELS,
    "INITIAL_PERSIAN_RAG_CONFIG",
    ()=>INITIAL_PERSIAN_RAG_CONFIG,
    "INITIAL_PLUGINS",
    ()=>INITIAL_PLUGINS,
    "INITIAL_QUESTIONNAIRE_ROWS",
    ()=>INITIAL_QUESTIONNAIRE_ROWS,
    "INITIAL_REDLINE_CLAUSES",
    ()=>INITIAL_REDLINE_CLAUSES,
    "INITIAL_THREADS",
    ()=>INITIAL_THREADS,
    "INITIAL_WORKSPACES",
    ()=>INITIAL_WORKSPACES
]);
const INITIAL_FOLDERS = [
    {
        id: "folder-legal",
        name: "قراردادها و اسناد حقوقی",
        parentId: null,
        description: "پوشه والد دسته‌بندی حقوقی — بارگذاری مستقیم قفل است؛ اسناد را در زیرپوشه‌ها بارگذاری کنید",
        allowUploads: false
    },
    {
        id: "folder-legal-contracts",
        name: "قراردادهای توسعه و پیمانکاری",
        parentId: "folder-legal",
        description: "پیش‌نویس توافق‌نامه‌ها، بندهای محرمانگی و سطح خدمات",
        allowUploads: true
    },
    {
        id: "folder-legal-governance",
        name: "حاکمیت داده و مقررات",
        parentId: "folder-legal",
        description: "استانداردها و دستورالعمل‌های تطبیق قانونی",
        allowUploads: true
    },
    {
        id: "folder-arch",
        name: "معماری و امنیت محلی",
        parentId: null,
        description: "سیاست‌های آفلاین، رمزنگاری کلیدها و پایش زیرساخت",
        allowUploads: true
    },
    {
        id: "folder-arch-audits",
        name: "ممیزی و مصوبات نهایی‌شده",
        parentId: "folder-arch",
        description: "بایگانی ممیزی‌های تأییدشده (بارگذاری جدید غیرفعال)",
        allowUploads: false
    },
    {
        id: "folder-arch-notes",
        name: "جلسات و یادداشت‌های فنی",
        parentId: "folder-arch",
        description: "رونوشت جلسات راهبردی و یادداشت‌های معماری",
        allowUploads: true
    },
    {
        id: "folder-finance",
        name: "بودجه و گزارش‌های مالی",
        parentId: null,
        description: "جداول هزینه‌های سخت‌افزاری و مقایسه راهکارهای پردازشی",
        allowUploads: true
    }
];
const INITIAL_DOCUMENTS = [
    {
        id: "doc-contract-1405",
        title: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx",
        format: "docx",
        folderId: "folder-legal-contracts",
        folderPath: "قراردادها و اسناد حقوقی / قراردادهای توسعه و پیمانکاری",
        status: "ready",
        sizeBytes: 1_842_000,
        updatedAt: "امروز · ۱۴:۲۰",
        summary: "توافق‌نامه جامع پیاده‌سازی موتور جست‌وجو و دستیار اسناد محلی شامل تعهدات محرمانگی، مالکیت فکری، شرایط فسخ و جریمه تأخیر.",
        chunks: [
            {
                id: "ch-c1",
                section: "ماده ۴ — محرمانگی و پردازش کاملاً محلی",
                pageLabel: "صفحه ۳ · بند ۴-۲",
                text: "پیمانکار متعهد است تمامی فرآیندهای نمایه‌سازی، تبدیل متن به بردار و تولید پاسخ را روی سرورهای درون‌سازمانی کارفرما اجرا کند و هیچ‌گونه متن یا سند محرمانه بدون تأیید کتبی کارفرما به سرویس‌های خارجی ارسال نشود."
            },
            {
                id: "ch-c2",
                section: "ماده ۷ — شرایط فسخ و جریمه تأخیر",
                pageLabel: "صفحه ۶ · بند ۷-۱",
                text: "در صورت تأخیر بیش از ۱۵ روز کاری در تحویل هر فاز عملیاتی، جریمه تأخیر معادل ۰.۵ درصد مبلغ همان فاز به ازای هر هفته تا سقف ۱۰ درصد اعمال می‌شود؛ تأخیر بیش از ۴۵ روز حق فسخ یک‌طرفه را برای کارفرما ایجاد می‌کند."
            },
            {
                id: "ch-c3",
                section: "ماده ۹ — مالکیت فکری و کد منبع",
                pageLabel: "صفحه ۸ · بند ۹-۳",
                text: "کلیه حقوق مالکیت فکری مدل‌های تنظیم‌شده، قالب‌های خروجی و افزونه‌های اختصاصی توسعه‌یافته در چارچوب این قرارداد پس از تسویه هر فاز به‌صورت انحصاری به کارفرما منتقل می‌گردد."
            }
        ]
    },
    {
        id: "doc-security-audit",
        title: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
        format: "pdf",
        folderId: "folder-arch-audits",
        folderPath: "معماری و امنیت محلی / ممیزی و مصوبات نهایی‌شده",
        status: "ready",
        sizeBytes: 3_410_500,
        updatedAt: "دیروز · ۱۸:۰۵",
        summary: "ارزیابی معماری بدون خروج داده (Air-Gapped)، ذخیره کلیدها با رمزنگاری پوششی و جداسازی صف پردازش اسناد.",
        chunks: [
            {
                id: "ch-s1",
                section: "بخش ۲ — سیاست پیش‌فرض قطع خروج شبکه",
                pageLabel: "صفحه ۵ · جدول ۱",
                text: "در پیکربندی پیش‌فرض لنز، تمام ارتباطات خروجی مسدود است. اتصال به مخازن مدل، موتور جست‌وجوی SearXNG یا افزونه‌های MCP تنها پس از رضایت صریح کاربر برای هر میزبان فعال می‌شود."
            },
            {
                id: "ch-s2",
                section: "بخش ۴ — رمزنگاری کلیدها و ذخیره SQLite",
                pageLabel: "صفحه ۱۱ · بند ۴-۴",
                text: "تمامی نمایه‌های متنی (FTS5) و برداری (sqlite-vec) در یک پایگاه‌داده محلی با حالت WAL نگهداری می‌شوند و کلیدهای API احتمالی با رمزنگاری پوششی متصل به کلیددان سیستم‌عامل محافظت می‌گردند."
            }
        ]
    },
    {
        id: "doc-budget-q4",
        title: "برآورد هزینه سخت‌افزار و مدل‌های محلی.xlsx",
        format: "xlsx",
        folderId: "folder-finance",
        folderPath: "بودجه و گزارش‌های مالی",
        status: "ready",
        sizeBytes: 648_200,
        updatedAt: "۲ روز پیش",
        summary: "مقایسه هزینه سه‌ساله اجرای مدل‌های GGUF روی ایستگاه کاری محلی در برابر اشتراک‌های ابری سازمانی برای تیم ۴۰ نفره.",
        chunks: [
            {
                id: "ch-b1",
                section: "شیت مقایسه — صرفه‌جویی سه‌ساله",
                pageLabel: "برگ ۱ · ردیف ۱۴",
                text: "استقرار سرور محلی با دو کارت گرافیک ۲۴ گیگابایتی در افق ۳۶ ماهه حدود ۶۴ درصد هزینه کمتری نسبت به اشتراک‌های ابری پرمصرف دارد و ریسک خروج اطلاعات تجاری را به صفر می‌رساند."
            },
            {
                id: "ch-b2",
                section: "شیت زمان‌بندی — نقطه سر‌به‌سر",
                pageLabel: "برگ ۲ · ردیف ۶",
                text: "نقطه سر‌به‌سر سرمایه‌گذاری سخت‌افزاری برای تیمی با میانگین ۱۲۰ پژوهش مستند در روز، ماه یازدهم پس از راه‌اندازی برآورد شده است."
            }
        ]
    },
    {
        id: "doc-meeting-audio",
        title: "ضبط جلسه کمیته راهبردی محصول — آذر ۱۴۰۵.mp3",
        format: "audio",
        folderId: "folder-arch-notes",
        folderPath: "معماری و امنیت محلی / جلسات و یادداشت‌های فنی",
        status: "ready",
        sizeBytes: 18_250_000,
        updatedAt: "۳ روز پیش",
        durationLabel: "۲۴ دقیقه · پیاده‌سازی کامل (Whisper)",
        summary: "رونوشت خودکار جلسه مدیران محصول و حقوقی درباره اولویت‌بندی قابلیت ویرایش قرارداد با ردیابی تغییرات و پشتیبانی کامل از فارسی.",
        chunks: [
            {
                id: "ch-a1",
                section: "دقیقه ۰۶:۱۲ — تمایز کلیدی از ابزارهای مشابه",
                pageLabel: "زمان ۰۶:۱۲ تا ۰۸:۴۰",
                text: "بزرگ‌ترین مزیت ما این است که فقط به اسناد پاسخ نمی‌دهیم؛ کاربر می‌تواند نسخه ویرایشی قرارداد را با حاشیه‌نویسی و ردیابی تغییرات بسازد، بدون آن‌که فایل اصلی دست‌کاری شود."
            }
        ]
    },
    {
        id: "doc-deck-board",
        title: "ارائه راهبردی استقرار هوش مصنوعی محلی.pptx",
        format: "pptx",
        folderId: "folder-finance",
        folderPath: "بودجه و گزارش‌های مالی",
        status: "ready",
        sizeBytes: 4_120_000,
        updatedAt: "۳ روز پیش",
        summary: "اسلایدهای هیئت‌مدیره درباره نقشه راه مهاجرت از ابزارهای ابری به میز کار محلی و شاخص‌های کنترل ریسک.",
        chunks: [
            {
                id: "ch-p1",
                section: "اسلاید ۵ — برنامه مهاجرت سه‌مرحله‌ای",
                pageLabel: "اسلاید ۵",
                text: "فاز اول شامل انتقال اسناد حقوقی و قراردادها، فاز دوم راه‌اندازی بسته‌های وظایف خودکار و فاز سوم اتصال افزونه‌های داخلی MCP است."
            }
        ]
    },
    {
        id: "doc-note-design",
        title: "یادداشت اصول طراحی رابط کاربری فارسی",
        format: "note",
        folderId: "folder-arch-notes",
        folderPath: "معماری و امنیت محلی / جلسات و یادداشت‌های فنی",
        status: "ready",
        sizeBytes: 14_800,
        updatedAt: "۴ روز پیش",
        summary: "یادداشت داخلی درباره طراحی میز کار راست‌به‌چپ با پالت فیروزه‌ای نیشابوری، کاغذ آهارمهره و حذف ساختار تکراری سه‌ستونه.",
        chunks: [
            {
                id: "ch-n1",
                section: "اصل ۱ — میز کار پژوهش به‌جای ستون‌های فشرده",
                pageLabel: "یادداشت شخصی",
                text: "چیدمان پژوهش باید فضای خوانش آرام و گسترده در سمت راست داشته باشد و لنز شواهد در سمت چپ تنها هنگام بررسی استناد یا پیش‌نمایش سند تمرکز کاربر را همراهی کند."
            }
        ]
    },
    {
        id: "doc-web-searx",
        title: "راهنمای استاندارد حاکمیت داده در سازمان‌های مالی",
        format: "web",
        folderId: "folder-legal-governance",
        folderPath: "قراردادها و اسناد حقوقی / حاکمیت داده و مقررات",
        status: "ready",
        sizeBytes: 92_400,
        updatedAt: "هفته گذشته",
        sourceUrl: "https://standards.local-privacy.org/data-sovereignty",
        summary: "مقاله وب ذخیره‌شده درباره الزامات نگهداری داده‌های حساس در داخل مرز شبکه سازمانی و ثبت گزارش استنادها.",
        chunks: [
            {
                id: "ch-w1",
                section: "الزام استنادپذیری پاسخ‌های هوشمند",
                pageLabel: "منبع وب · بند ۳",
                text: "هر پاسخ تولیدشده توسط دستیار سازمانی باید به قطعه دقیق منبع، شماره صفحه و نسخه سند ارجاع دهد تا در ممیزی‌های قانونی قابل راستی‌آزمایی باشد."
            }
        ]
    },
    {
        id: "doc-ocr-scan",
        title: "اسکن مصوبه کمیته امنیت اطلاعات (OCR).png",
        format: "image",
        folderId: "folder-arch-audits",
        folderPath: "معماری و امنیت محلی / ممیزی و مصوبات نهایی‌شده",
        status: "transcribing",
        progressPercent: 68,
        sizeBytes: 2_910_000,
        updatedAt: "در حال پردازش",
        summary: "استخراج متن فارسی از تصویر اسکن‌شده با موتور بینایی محلی (در حال نمایه‌سازی · ۶۸٪).",
        chunks: [
            {
                id: "ch-img1",
                section: "بخش استخراج‌شده اولیه",
                pageLabel: "تصویر ۱",
                text: "مصوبه شماره ۴۱۲: کلیه مکاتبات و فایل‌های قراردادی باید صرفاً در محیط ایزوله بررسی و نگهداری شوند."
            }
        ]
    }
];
const INITIAL_THREADS = [
    {
        id: "thread-main",
        title: "تحلیل تعهدات محرمانگی، فسخ قرارداد و توجیه مالی",
        updatedAt: "امروز · ۱۴:۳۵",
        mode: "grounded",
        messages: [
            {
                id: "msg-u1",
                role: "user",
                content: "تعهدات کلیدی محرمانگی در قرارداد ۱۴۰۵ چیست و چگونه با گزارش ممیزی امنیت ایزوله و برآورد مالی هم‌خوانی دارد؟",
                createdAt: "۱۴:۳۲"
            },
            {
                id: "msg-a1",
                role: "assistant",
                mode: "grounded",
                engineLabel: "موتور محلی Qwen3-8B · استناد دقیق",
                thinkingSummary: "جست‌وجوی ترکیبی روی اسناد فعال انجام شد و ۳ قطعه با بالاترین هم‌راستایی حقوقی، امنیتی و مالی استخراج گردید.",
                content: "بر اساس بررسی مستقیم اسناد فعال در مخزن محلی شما، سه محور حقوقی، امنیتی و مالی کاملاً یکدیگر را پشتیبانی می‌کنند:\n\n• **الزام پردازش درون‌سازمانی:** در قرارداد ۱۴۰۵ تصریح شده است که تمام مراحل نمایه‌سازی، برداری‌سازی و تولید پاسخ باید روی سرورهای کارفرما انجام شود و هیچ سندی بدون اجازه کتبی به بیرون ارسال نگردد [۱].\n\n• **تطابق کامل با معماری ایزوله:** گزارش ممیزی امنیت تأیید می‌کند که لنز به‌طور پیش‌فرض خروج شبکه را مسدود نگه می‌دارد و نمایه‌های FTS5 و sqlite-vec را به‌صورت یکپارچه روی دیسک محلی ذخیره می‌کند [۲].\n\n• **توجیه اقتصادی در افق ۳۶ ماهه:** برآورد مالی نشان می‌دهد استقرار ایستگاه کاری محلی علاوه بر صفر کردن ریسک افشای داده، حدود ۶۴ درصد هزینه کمتری نسبت به سرویس‌های ابری دارد و در ماه یازدهم به نقطه سر‌به‌سر می‌رسد [۳].",
                createdAt: "۱۴:۳۳",
                citations: [
                    {
                        index: 1,
                        chunkId: "ch-c1",
                        documentId: "doc-contract-1405",
                        documentTitle: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx",
                        folderId: "folder-legal-contracts",
                        folderPath: "قراردادها و اسناد حقوقی / قراردادهای توسعه و پیمانکاری",
                        format: "docx",
                        section: "ماده ۴ — محرمانگی و پردازش کاملاً محلی",
                        pageLabel: "صفحه ۳ · بند ۴-۲",
                        excerpt: "پیمانکار متعهد است تمامی فرآیندهای نمایه‌سازی، تبدیل متن به بردار و تولید پاسخ را روی سرورهای درون‌سازمانی کارفرما اجرا کند و هیچ‌گونه متن یا سند محرمانه بدون تأیید کتبی کارفرما به سرویس‌های خارجی ارسال نشود.",
                        contextAfter: "در صورت تأخیر بیش از ۱۵ روز کاری در تحویل هر فاز عملیاتی، جریمه تأخیر معادل ۰.۵ درصد مبلغ همان فاز به ازای هر هفته تا سقف ۱۰ درصد اعمال می‌شود.",
                        score: 14
                    },
                    {
                        index: 2,
                        chunkId: "ch-s1",
                        documentId: "doc-security-audit",
                        documentTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
                        folderId: "folder-arch-audits",
                        folderPath: "معماری و امنیت محلی / ممیزی و مصوبات نهایی‌شده",
                        format: "pdf",
                        section: "بخش ۲ — سیاست پیش‌فرض قطع خروج شبکه",
                        pageLabel: "صفحه ۵ · جدول ۱",
                        excerpt: "در پیکربندی پیش‌فرض لنز، تمام ارتباطات خروجی مسدود است. اتصال به مخازن مدل، موتور جست‌وجوی SearXNG یا افزونه‌های MCP تنها پس از رضایت صریح کاربر برای هر میزبان فعال می‌شود.",
                        contextAfter: "تمامی نمایه‌های متنی (FTS5) و برداری (sqlite-vec) در یک پایگاه‌داده محلی با حالت WAL نگهداری می‌شوند.",
                        score: 12
                    },
                    {
                        index: 3,
                        chunkId: "ch-b1",
                        documentId: "doc-budget-q4",
                        documentTitle: "برآورد هزینه سخت‌افزار و مدل‌های محلی.xlsx",
                        folderId: "folder-finance",
                        folderPath: "بودجه و گزارش‌های مالی",
                        format: "xlsx",
                        section: "شیت مقایسه — صرفه‌جویی سه‌ساله",
                        pageLabel: "برگ ۱ · ردیف ۱۴",
                        excerpt: "استقرار سرور محلی با دو کارت گرافیک ۲۴ گیگابایتی در افق ۳۶ ماهه حدود ۶۴ درصد هزینه کمتری نسبت به اشتراک‌های ابری پرمصرف دارد و ریسک خروج اطلاعات تجاری را به صفر می‌رساند.",
                        contextAfter: "نقطه سر‌به‌سر سرمایه‌گذاری سخت‌افزاری برای تیمی با میانگین ۱۲۰ پژوهش مستند در روز، ماه یازدهم پس از راه‌اندازی برآورد شده است.",
                        score: 11
                    }
                ]
            }
        ]
    },
    {
        id: "thread-redline-prep",
        title: "بررسی ریسک‌های بند فسخ و جریمه تأخیر",
        updatedAt: "دیروز · ۱۶:۱۰",
        mode: "agentic",
        messages: [
            {
                id: "msg-u2",
                role: "user",
                content: "سقف جریمه تأخیر و شرط فسخ یک‌طرفه در قرارداد فعلی چقدر است؟",
                createdAt: "۱۶:۰۸"
            },
            {
                id: "msg-a2",
                role: "assistant",
                mode: "agentic",
                engineLabel: "عامل ویرایشگر اسناد · بررسی حقوقی",
                thinkingSummary: "تطبیق ماده ۷ قرارداد با استانداردهای کمیته حقوقی انجام شد.",
                content: "مطابق ماده ۷ قرارداد ۱۴۰۵، تأخیر بیش از ۱۵ روز کاری مشمول جریمه ۰.۵ درصد در هفته تا سقف ۱۰ درصد مبلغ فاز است و پس از ۴۵ روز حق فسخ یک‌طرفه برای کارفرما ایجاد می‌شود [۱]. پیشنهاد می‌شود پیش‌نویس اصلاحی این بند را در بخش «وظایف و ویرایش اسناد» بازبینی کنید.",
                createdAt: "۱۶:۰۹",
                agentSteps: [
                    {
                        id: "st-init-1",
                        toolName: "بازیابی بندهای مرتبط از فایل Word",
                        summary: "ماده ۷ (بند ۷-۱) از قرارداد ۱۴۰۵ بازیابی شد.",
                        status: "done"
                    },
                    {
                        id: "st-init-2",
                        toolName: "تطبیق با دستورالعمل ریسک حقوقی",
                        summary: "نبود دوره تنفس اخطار کتبی به عنوان ریسک متوسط علامت‌گذاری شد.",
                        status: "done"
                    }
                ],
                citations: [
                    {
                        index: 1,
                        chunkId: "ch-c2",
                        documentId: "doc-contract-1405",
                        documentTitle: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx",
                        format: "docx",
                        section: "ماده ۷ — شرایط فسخ و جریمه تأخیر",
                        pageLabel: "صفحه ۶ · بند ۷-۱",
                        excerpt: "در صورت تأخیر بیش از ۱۵ روز کاری در تحویل هر فاز عملیاتی، جریمه تأخیر معادل ۰.۵ درصد مبلغ همان فاز به ازای هر هفته تا سقف ۱۰ درصد اعمال می‌شود؛ تأخیر بیش از ۴۵ روز حق فسخ یک‌طرفه را برای کارفرما ایجاد می‌کند.",
                        score: 15
                    }
                ]
            }
        ]
    }
];
const INITIAL_ARTIFACTS = [
    {
        id: "art-mindmap-1",
        kind: "mindmap",
        title: "نقشه ذهنی معماری و حاکمیت اسناد",
        createdAt: "امروز · ۱۳:۴۰",
        sourceCount: 5,
        summary: "نمای یکپارچه از پیوند میان الزامات حقوقی، امنیت محلی و اقتصاد زیرساخت",
        mindmap: {
            root: "سامانه پژوهش محرمانه لنز (Lenz Research)",
            branches: [
                {
                    id: "b-1",
                    label: "تعهدات حقوقی قرارداد ۱۴۰۵",
                    detail: "چارچوب محرمانگی، مالکیت فکری و شرایط فسخ",
                    children: [
                        "پردازش ۱۰۰٪ درون‌سازمانی",
                        "سقف ۱۰٪ جریمه تأخیر",
                        "انتقال مالکیت فکری پس از تسویه"
                    ]
                },
                {
                    id: "b-2",
                    label: "امنیت ایزوله و رمزنگاری",
                    detail: "جلوگیری پیش‌فرض از خروج داده",
                    children: [
                        "قطع پیش‌فرض ارتباط خروجی",
                        "نمایه‌سازی محلی FTS5 + sqlite-vec",
                        "کلیددان پوششی سیستم‌عامل"
                    ]
                },
                {
                    id: "b-3",
                    label: "توجیه مالی و سخت‌افزار",
                    detail: "بهینه‌سازی هزینه سه‌ساله تیم ۴۰ نفره",
                    children: [
                        "صرفه‌جویی ۶۴ درصدی",
                        "نقطه سر‌به‌سر در ماه ۱۱",
                        "دو کارت گرافیک ۲۴ گیگابایتی"
                    ]
                },
                {
                    id: "b-4",
                    label: "ویرایش و تولید خروجی",
                    detail: "تمایز اجرایی نسبت به ابزارهای خواندنی",
                    children: [
                        "ردیابی تغییرات بدون دست‌کاری اصل فایل",
                        "تولید پادکست محلی با رونوشت",
                        "آزمون، فلش‌کارت، صفحه وب و اسناد اداری"
                    ]
                }
            ]
        }
    },
    {
        id: "art-podcast-1",
        kind: "podcast",
        title: "پادکست تحلیلی: چرا هوش مصنوعی محلی برنده است؟",
        createdAt: "امروز · ۱۲:۱۵",
        sourceCount: 4,
        summary: "گفت‌وگوی صوتی دوگوینده ساخته‌شده از گزارش ممیزی امنیت و جدول مالی",
        podcast: {
            duration: "۰۳:۴۸",
            voiceModel: "Kokoro-82M محلی · استودیوی آفلاین",
            lines: [
                {
                    id: "p1",
                    speaker: "سارا (میزبان)",
                    timestamp: "۰۰:۰۰",
                    text: "خوش آمدید به نشست صوتی لنز. امروز سه سند حساس سازمانی را کنار هم گذاشته‌ایم: قرارداد ۱۴۰۵، گزارش ممیزی امنیت و برآورد سه‌ساله مالی."
                },
                {
                    id: "p2",
                    speaker: "آرش (تحلیل‌گر)",
                    timestamp: "۰۰:۴۲",
                    text: "عدد شگفت‌انگیز این بررسی در جدول مالی است؛ تیم ۴۰ نفره با استقرار سرور محلی حدود ۶۴ درصد نسبت به سرویس‌های ابری صرفه‌جویی می‌کند و در ماه یازدهم به نقطه سر‌به‌سر می‌رسد."
                },
                {
                    id: "p3",
                    speaker: "سارا (میزبان)",
                    timestamp: "۰۱:۳۵",
                    text: "و مهم‌تر از هزینه، الزام ماده ۴ قرارداد است: هیچ سندی نباید بدون اجازه کتبی از شبکه سازمان خارج شود. سیاست پیش‌فرض قطع خروج شبکه دقیقاً همین نگرانی را حل کرده است."
                },
                {
                    id: "p4",
                    speaker: "آرش (تحلیل‌گر)",
                    timestamp: "۰۲:۵۰",
                    text: "درست است؛ علاوه بر این، امکان ویرایش نسخه‌ای قرارداد با ردیابی تغییرات باعث می‌شود تیم حقوقی مستقیم در همین فضا به تصمیم نهایی برسد."
                }
            ]
        }
    },
    {
        id: "art-webpage-1",
        kind: "webpage",
        title: "صفحه وب تعاملی گزارش توجیهی هیئت‌مدیره",
        createdAt: "امروز · ۱۱:۰۰",
        sourceCount: 4,
        summary: "خروجی صفحه وب آماده بازبینی و ارائه درون‌سازمانی با کارت‌های کلیدی",
        webpage: {
            htmlTitle: "گزارش جامع استقرار سامانه پژوهش محلی لنز (Lenz Research)",
            tagline: "تلفیق الزامات امنیتی، حقوقی و مالی برای تیم‌های حساس",
            kpis: [
                {
                    label: "صرفه‌جویی ۳ ساله",
                    value: "۶۴٪"
                },
                {
                    label: "نقطه سر‌به‌سر",
                    value: "ماه ۱۱"
                },
                {
                    label: "خروج داده پیش‌فرض",
                    value: "صفر"
                }
            ],
            sections: [
                {
                    heading: "حاکمیت کامل داده در مرز سازمان",
                    body: "نمایه‌های متنی و برداری در SQLite محلی ذخیره شده و تمام ارتباطات خروجی تا زمان تأیید صریح کاربر مسدود باقی می‌مانند."
                },
                {
                    heading: "پاسخ‌گویی مستند و ویرایش غیرمخرب اسناد",
                    body: "پژوهشگران می‌توانند علاوه بر جست‌وجوی مستند، قراردادهای Word و پرسش‌نامه‌های Excel را با حفظ نسخه اصلی اصلاح کنند."
                }
            ]
        }
    },
    {
        id: "art-flashcards-1",
        kind: "flashcards",
        title: "فلش‌کارت‌های مرور بندهای کلیدی قرارداد و امنیت",
        createdAt: "دیروز · ۱۷:۲۰",
        sourceCount: 3,
        summary: "۴ کارت تعاملی برای مرور سریع اعداد، بندها و الزامات فنی پیش از جلسه",
        flashcards: [
            {
                id: "f1",
                front: "نقطه سر‌به‌سر و درصد صرفه‌جویی سرور محلی در افق ۳۶ ماهه چقدر است؟",
                back: "صرفه‌جویی ۶۴ درصدی در افق ۳۶ ماهه و رسیدن به نقطه سر‌به‌سر در ماه یازدهم با میانگین ۱۲۰ پژوهش روزانه.",
                sourceTitle: "برآورد هزینه سخت‌افزار و مدل‌های محلی.xlsx"
            },
            {
                id: "f2",
                front: "شرط اعمال حق فسخ یک‌طرفه کارفرما در ماده ۷ چیست؟",
                back: "تأخیر بیش از ۴۵ روز کاری در تحویل هر فاز عملیاتی حق فسخ یک‌طرفه را ایجاد می‌کند (جریمه تأخیر از روز پانزدهم با نرخ ۰.۵٪ هفتگی تا سقف ۱۰٪ محاسبه می‌شود).",
                sourceTitle: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx"
            },
            {
                id: "f3",
                front: "موتور جست‌وجوی محلی لنز از چه دو نمایه‌ای در SQLite استفاده می‌کند؟",
                back: "نمایه‌سازی واژگانی FTS5 در کنار جست‌وجوی برداری sqlite-vec در حالت WAL بدون نیاز به سرور پایگاه‌داده جداگانه.",
                sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf"
            },
            {
                id: "f4",
                front: "قانون طلایی لنز هنگام ویرایش اسناد ورد و اکسل چیست؟",
                back: "تمامی ویرایش‌ها و ردیابی تغییرات همیشه روی یک نسخه کپی تازه ذخیره می‌شوند و فایل اصلی کاربر هرگز تغییر نمی‌کند.",
                sourceTitle: "ضبط جلسه کمیته راهبردی محصول — آذر ۱۴۰۵.mp3"
            }
        ]
    },
    {
        id: "art-quiz-1",
        kind: "quiz",
        title: "آزمون سنجش آمادگی ممیزی امنیت و قرارداد",
        createdAt: "دیروز · ۱۵:۰۰",
        sourceCount: 3,
        summary: "۳ پرسش چهارگزینه‌ای با تحلیل مستند برای بررسی تسلط تیم",
        quiz: [
            {
                id: "q1",
                question: "مطابق گزارش ممیزی امنیت، وضعیت ارتباطات خروجی شبکه در پیکربندی پیش‌فرض چگونه است؟",
                options: [
                    "همه ارتباطات خروجی به‌طور پیش‌فرض مسدود هستند و تنها با رضایت صریح برای هر میزبان باز می‌شوند.",
                    "تمامی اسناد برای نمایه‌سازی سریع‌تر به‌صورت خودکار به ابر ارسال می‌شوند.",
                    "تنها افزونه‌های شخص ثالث بدون اجازه کاربر به اینترنت متصل می‌شوند.",
                    "گزارش‌های تله‌متری و متن گفتگوها روزانه همگام‌سازی می‌گردند."
                ],
                correctIndex: 0,
                explanation: "در بخش ۲ گزارش ممیزی تصریح شده که سیاست پیش‌فرض خروج شبکه (Egress) کاملاً بسته است.",
                sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf"
            },
            {
                id: "q2",
                question: "سقف جریمه تأخیر در ماده ۷ قرارداد ۱۴۰۵ چه میزان تعیین شده است؟",
                options: [
                    "۵ درصد کل مبلغ قرارداد",
                    "۱۰ درصد مبلغ همان فاز عملیاتی",
                    "۲۰ درصد مبلغ فاز نهایی",
                    "بدون سقف و به‌صورت نامحدود"
                ],
                correctIndex: 1,
                explanation: "بند ۷-۱ جریمه را معادل ۰.۵ درصد هفتگی تا سقف ۱۰ درصد مبلغ همان فاز تعیین کرده است.",
                sourceTitle: "قرارداد توسعه سامانه هوش مصنوعی سازمانی ۱۴۰۵.docx"
            },
            {
                id: "q3",
                question: "نقطه سر‌به‌سر سرمایه‌گذاری سخت‌افزار محلی در چه ماهی پیش‌بینی شده است؟",
                options: [
                    "ماه چهارم",
                    "ماه هفتم",
                    "ماه یازدهم",
                    "ماه بیست‌وچهارم"
                ],
                correctIndex: 2,
                explanation: "در شیت زمان‌بندی فایل برآورد مالی، ماه یازدهم به عنوان نقطه سر‌به‌سر ثبت شده است.",
                sourceTitle: "برآورد هزینه سخت‌افزار و مدل‌های محلی.xlsx"
            }
        ]
    },
    {
        id: "art-slides-1",
        kind: "slides",
        title: "اسلایدهای جلسه هیئت‌مدیره — طرح استقرار محلی",
        createdAt: "۲ روز پیش",
        sourceCount: 4,
        summary: "ارائه ۳ اسلایدی فشرده برای تصویب بودجه و سیاست امنیت اسناد",
        slides: [
            {
                id: "s1",
                title: "چرا استقرار کاملاً محلی؟",
                subtitle: "اسلاید ۱ از ۳ · حاکمیت داده",
                bullets: [
                    "اجرای موتور جست‌وجو، برداری‌سازی و مدل زبانی روی سرور داخلی",
                    "عدم خروج هیچ سند حقوقی یا مالی از مرز شبکه سازمانی",
                    "استناد دقیق به شماره صفحه و بند اصلی برای هر پاسخ"
                ],
                takeaway: "امنیت پیش‌فرض بدون کاهش بهره‌وری پژوهشگران"
            },
            {
                id: "s2",
                title: "بازگشت سرمایه در کمتر از یک سال",
                subtitle: "اسلاید ۲ از ۳ · تحلیل مالی",
                bullets: [
                    "کاهش ۶۴ درصدی هزینه‌های سه‌ساله برای تیم ۴۰ نفره",
                    "رسیدن به نقطه سر‌به‌سر در ماه یازدهم پس از بهره‌برداری",
                    "حذف هزینه‌های توکن متغیر و وابستگی به یک فروشنده"
                ],
                takeaway: "هزینه پیش‌بینی‌پذیر و دارایی سخت‌افزاری پایدار"
            },
            {
                id: "s3",
                title: "فراتر از پرسش‌وپاسخ: ویرایش اسناد",
                subtitle: "اسلاید ۳ از ۳ · نقشه راه عملیاتی",
                bullets: [
                    "تولید نسخه اصلاحی قراردادهای Word با ردیابی تغییرات",
                    "تکمیل خودکار پرسش‌نامه‌های امنیتی Excel با نقل‌قول دقیق",
                    "حفظ همیشگی نسخه اصلی سند بدون بازنویسی مخرب"
                ],
                takeaway: "تبدیل مستقیم پژوهش به خروجی آماده تحویل"
            }
        ]
    }
];
const INITIAL_REDLINE_CLAUSES = [
    {
        id: "rc-1",
        clauseNumber: "۴-۲",
        heading: "محدوده پردازش محلی و استثنای مدل‌های تأییدشده",
        originalText: "پیمانکار مجاز است در موارد اضطراری جهت افزایش سرعت پاسخ‌گویی، بخشی از متون را از طریق سرویس‌های ابری بین‌المللی پردازش نماید.",
        proposedText: "کلیه مراحل پردازش، نمایه‌سازی و استنتاج مدل باید به‌صورت انحصاری روی زیرساخت درون‌سازمانی کارفرما انجام شود و هرگونه اتصال به درگاه خارجی منوط به ثبت در فهرست مجاز خروجی و تأیید کتبی واحد امنیت اطلاعات است.",
        rationale: "تطبیق مستقیم با بخش ۲ گزارش ممیزی امنیت و حذف ابهام عبارت «موارد اضطراری».",
        playbookRef: "شیوه‌نامه امنیت سازمانی · بند ۲-۱",
        riskLevel: "بالا",
        comment: "درخواست طرف مقابل: در صورت نیاز به مدل ابری، فقط از فهرست میزبان‌های تأییدشده استفاده شود.",
        internalNote: "یادداشت داخلی واحد امنیت: پذیرش این اصلاح برای عبور از ممیزی سالانه الزامی است.",
        decision: "pending"
    },
    {
        id: "rc-2",
        clauseNumber: "۷-۱",
        heading: "دوره تنفس رفع نقص پیش از اعمال حق فسخ",
        originalText: "تأخیر بیش از ۴۵ روز کاری در تحویل هر فاز، حق فسخ فوری و بی‌قیدوشرط را برای کارفرما ایجاد می‌کند.",
        proposedText: "در صورت تأخیر بیش از ۴۵ روز کاری در تحویل هر فاز، کارفرما پس از ارسال اخطار کتبی و اعطای مهلت ۱۰ روزه رفع نقص، حق فسخ یک‌طرفه قرارداد و مطالبه خسارت تا سقف ۱۰ درصد مبلغ همان فاز را خواهد داشت.",
        rationale: "ایجاد رویه شفاف اخطار کتبی و هم‌راستایی با سقف جریمه تأخیر مصوب هیئت‌مدیره.",
        playbookRef: "دستورالعمل قراردادهای فناوری · بند ۷",
        riskLevel: "متوسط",
        comment: "تیم حقوقی هر دو طرف با مهلت ۱۰ روزه رفع نقص موافقت اولیه دارند.",
        internalNote: "یادداشت داخلی حقوقی: مهلت کمتر از ۷ روز با فرآیند آزمایش پذیرش سازگار نیست.",
        decision: "pending"
    },
    {
        id: "rc-3",
        clauseNumber: "۹-۳",
        heading: "انتقال مالکیت فکری افزونه‌ها و قالب‌های خروجی",
        originalText: "کدهای توسعه‌یافته در پروژه تحت مالکیت مشترک کارفرما و پیمانکار باقی می‌ماند.",
        proposedText: "کلیه حقوق مالکیت فکری افزونه‌های اختصاصی، اسکریپت‌های تبدیل سند و مدل‌های تنظیم‌شده پس از تسویه هر فاز به‌صورت انحصاری به کارفرما منتقل شده و هسته متن‌باز تحت مجوز Apache-2.0 حفظ می‌شود.",
        rationale: "شفاف‌سازی مرز میان هسته متن‌باز لنز و سفارشی‌سازی‌های اختصاصی سازمان.",
        playbookRef: "سیاست مالکیت فکری · بند ۹",
        riskLevel: "بالا",
        comment: "تفکیک لایه متن‌باز از مالکیت اختصاصی از اختلافات آتی جلوگیری می‌کند.",
        internalNote: "یادداشت داخلی: مورد تأیید مدیر فنی و وکیل شرکت.",
        decision: "accepted"
    }
];
const INITIAL_QUESTIONNAIRE_ROWS = [
    {
        id: "qr-1",
        rowNumber: 1,
        category: "حاکمیت داده",
        question: "آیا تمام ارتباطات خروجی شبکه در پیکربندی پیش‌فرض مسدود هستند؟",
        answer: "بله",
        detail: "در حالت پیش‌فرض (Air-Gapped) هیچ ترافیک خروجی برقرار نمی‌شود و هر میزبان نیازمند رضایت صریح است.",
        quote: "در پیکربندی پیش‌فرض لنز، تمام ارتباطات خروجی مسدود است. اتصال به مخازن مدل، موتور جست‌وجوی SearXNG یا افزونه‌های MCP تنها پس از رضایت صریح کاربر برای هر میزبان فعال می‌شود.",
        sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
        confidence: "بالا",
        confirmed: true,
        needsReview: false
    },
    {
        id: "qr-2",
        rowNumber: 2,
        category: "رمزنگاری و ذخیره‌سازی",
        question: "کلیدهای API و نمایه‌های برداری چگونه روی سیستم محلی محافظت می‌شوند؟",
        answer: "بله",
        detail: "نمایه‌ها در SQLite محلی (FTS5 + sqlite-vec) با WAL و کلیدها با رمزنگاری پوششی کلیددان سیستم‌عامل نگهداری می‌شوند.",
        quote: "تمامی نمایه‌های متنی (FTS5) و برداری (sqlite-vec) در یک پایگاه‌داده محلی با حالت WAL نگهداری می‌شوند و کلیدهای API احتمالی با رمزنگاری پوششی متصل به کلیددان سیستم‌عامل محافظت می‌گردند.",
        sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
        confidence: "بالا",
        confirmed: false,
        needsReview: false
    },
    {
        id: "qr-3",
        rowNumber: 3,
        category: "ممیزی و استنادپذیری",
        question: "آیا پاسخ‌های تولیدی به شماره صفحه و قطعه دقیق منبع ارجاع می‌دهند؟",
        answer: "بله",
        detail: "هر پاسخ به قطعه دقیق منبع، شماره صفحه و عنوان سند متصل است تا در ممیزی‌های قانونی قابل راستی‌آزمایی باشد.",
        quote: "هر پاسخ تولیدشده توسط دستیار سازمانی باید به قطعه دقیق منبع، شماره صفحه و نسخه سند ارجاع دهد تا در ممیزی‌های قانونی قابل راستی‌آزمایی باشد.",
        sourceTitle: "راهنمای استاندارد حاکمیت داده در سازمان‌های مالی",
        confidence: "بالا",
        confirmed: false,
        needsReview: false
    },
    {
        id: "qr-4",
        rowNumber: 4,
        category: "تداوم کسب‌وکار",
        question: "آیا پشتیبان‌گیری خودکار روزانه در منطقه جغرافیایی دوم تعریف شده است؟",
        answer: "نیاز به بررسی",
        detail: "در اسناد فعلی سیاست پشتیبان‌گیری برون‌سایت ذکر نشده و نیازمند تکمیل توسط واحد عملیات است.",
        quote: "قطعه صریحی درباره تکرارپذیری در منطقه جغرافیایی دوم در اسناد انتخابی یافت نشد.",
        sourceTitle: "گزارش ممیزی امنیت و حریم خصوصی ایزوله.pdf",
        confidence: "نیاز به بازبینی",
        confirmed: false,
        needsReview: true
    }
];
const INITIAL_JOB_PACKS = [
    {
        id: "pack-contract-redline",
        name: "بسته بازبینی و اصلاح قرارداد (Word)",
        kind: "word-clauses/1",
        version: "۱.۴",
        description: "تحلیل بندبه‌بند قرارداد در برابر شیوه‌نامه حقوقی با ردیابی تغییرات و یادداشت داخلی.",
        installedAt: "بسته پیش‌فرض",
        builtIn: true
    },
    {
        id: "pack-security-q",
        name: "بسته پرسش‌نامه امنیتی (Excel)",
        kind: "workbook-rows/1",
        version: "۱.۲",
        description: "پاسخ‌گویی خودکار ردیف‌به‌ردیف به پرسش‌نامه‌های ارزیابی ریسک با نقل‌قول دقیق از اسناد سیاست.",
        installedAt: "بسته پیش‌فرض",
        builtIn: true
    }
];
const INITIAL_WORKSPACES = [
    {
        id: "ws-main",
        name: "پرونده قرارداد و امنیت ۱۴۰۵",
        description: "تحلیل حقوقی، ممیزی ایزوله و توجیه مالی استقرار محلی",
        updatedAt: "امروز · ۱۴:۳۵",
        folders: INITIAL_FOLDERS,
        documents: INITIAL_DOCUMENTS,
        scope: {
            all: true,
            folderIds: [],
            excludedFolderIds: [],
            documentIds: [],
            excludedDocumentIds: []
        },
        threads: INITIAL_THREADS,
        artifacts: INITIAL_ARTIFACTS,
        redlines: INITIAL_REDLINE_CLAUSES,
        questionnaireRows: INITIAL_QUESTIONNAIRE_ROWS
    },
    {
        id: "ws-product-research",
        name: "پژوهش محصول و معماری فنی",
        description: "یادداشت‌های طراحی رابط فارسی، ارزیابی مدل‌های GGUF و بازخورد کاربران",
        updatedAt: "دیروز · ۱۹:۱۰",
        folders: [
            {
                id: "folder-ux",
                name: "طراحی و تجربه کاربری",
                parentId: null,
                description: "اصول تایپوگرافی فارسی و واکنش‌گرایی موبایل",
                allowUploads: true
            }
        ],
        documents: [
            {
                id: "doc-ws2-1",
                title: "راهنمای طراحی واکنش‌گرا و راست‌به‌چپ.md",
                format: "markdown",
                folderId: "folder-ux",
                folderPath: "طراحی و تجربه کاربری",
                status: "ready",
                sizeBytes: 38_400,
                updatedAt: "دیروز",
                summary: "اصول طراحی میز کار پژوهشی در موبایل، تبلت و نمایشگرهای عریض با احترام به ناحیه لمس شست.",
                chunks: [
                    {
                        id: "ch-ws2-1",
                        section: "استاندارد موبایل و تبلت",
                        pageLabel: "بخش ۱",
                        text: "در صفحه‌نمایش‌های کوچک، جابه‌جایی میان گفت‌وگو، لنز شواهد و منابع فعال باید بدون فشرده‌سازی ارتفاع و با دکمه‌های حداقل ۴۴ پیکسلی انجام شود."
                    }
                ]
            }
        ],
        scope: {
            all: true,
            folderIds: [],
            excludedFolderIds: [],
            documentIds: [],
            excludedDocumentIds: []
        },
        threads: [
            {
                id: "thread-ws2-1",
                title: "چک‌لیست کیفیت رابط موبایل و تبلت",
                updatedAt: "دیروز · ۱۹:۱۰",
                mode: "grounded",
                messages: []
            }
        ],
        artifacts: [],
        redlines: [],
        questionnaireRows: []
    },
    {
        id: "ws-medical-clinical",
        name: "پرونده بالینی و آزمایش‌های پزشکی",
        description: "نتایج آزمایشگاه دو‌زبانه، نسخه‌های دارویی و گزارش تصویربرداری MRI",
        updatedAt: "امروز · ۱۰:۱۵",
        folders: [
            {
                id: "folder-lab",
                name: "آزمایشگاه و تصویربرداری",
                parentId: null,
                description: "گزارش‌های FBS، HbA1c، پروفایل چربی و MRI"
            },
            {
                id: "folder-rx",
                name: "خلاصه پرونده و داروها",
                parentId: null,
                description: "دوز مصرفی، تداخلات دارویی و پیگیری پزشک متخصص"
            }
        ],
        documents: [
            {
                id: "doc-med-lab-1405",
                title: "گزارش آزمایش خون و متابولیک — بیمار ۴۴۲۱.pdf",
                format: "pdf",
                folderId: "folder-lab",
                status: "ready",
                parseStrategy: "vlm_markdown",
                chunkingPolicyVersion: "persian-v3-deep-zero-norm",
                sizeBytes: 940_000,
                updatedAt: "امروز · ۱۰:۱۰",
                summary: "جدول نتایج آزمایش خون ناشتا شامل FBS، HbA1c، کراتینین، eGFR و TSH با بازه مرجع استاندارد.",
                chunks: [
                    {
                        id: "ch-med-1",
                        position: 0,
                        section: "جدول نتایج بیوشیمی و هماتولوژی",
                        headingPath: "گزارش آزمایش خون > بیوشیمی و قند",
                        pageLabel: "صفحه ۱ · جدول آزمایش",
                        isTable: true,
                        llmContext: "بخش آزمایش خون ناشتا و قند سه ماهه (FBS, HbA1c, fasting blood sugar, هموگلوبین گلیکوزیله) و عملکرد کلیه (Creatinine, eGFR) بیمار ۴۴۲۱.",
                        text: "| شاخص آزمایش | مقدار ثبت‌شده | واحد | بازه مرجع | وضعیت |\n| --- | --- | --- | --- | --- |\n| FBS (قند خون ناشتا) | 138 | mg/dL | 70 - 99 | بالا |\n| HbA1c (قند سه‌ماهه) | 6.9 | % | < 5.7 | بالا (پیش‌دیابت/کنترل مرزی) |\n| Creatinine (کراتینین) | 1.05 | mg/dL | 0.7 - 1.3 | طبیعی |\n| eGFR | 78 | mL/min/1.73m2 | > 60 | طبیعی |\n| TSH | 2.4 | mIU/L | 0.4 - 4.0 | طبیعی |"
                    },
                    {
                        id: "ch-med-2",
                        position: 1,
                        section: "توصیه دارویی و پیگیری متخصص غدد",
                        headingPath: "گزارش آزمایش خون > طرح درمان و داروها",
                        pageLabel: "صفحه ۲ · نسخه",
                        llmContext: "برنامه دارویی بیمار شامل قرص Metformin 500mg متفورمین، آتورواستاتین Atorvastatin 20mg و زمان تکرار آزمایش سه‌ماهه.",
                        text: "با توجه به افزایش HbA1c به ۶.۹ درصد و قند خون ناشتای ۱۳۸، شروع داروی Metformin 500mg روزی دو نوبت همراه وعده غذایی و ادامه Atorvastatin 20mg شب‌ها تجویز شد. در صورت بروز علائم گوارشی یا افت قند، دوز به ۵۰۰ میلی‌گرم شبانه کاهش یابد و آزمایش HbA1c پس از ۱۲ هفته تکرار گردد."
                    }
                ]
            },
            {
                id: "doc-med-mri-1405",
                title: "گزارش تصویربرداری MRI ستون فقرات کمری.md",
                format: "markdown",
                folderId: "folder-lab",
                status: "ready",
                parseStrategy: "text_layer",
                chunkingPolicyVersion: "persian-v3-deep-zero-norm",
                sizeBytes: 42_000,
                updatedAt: "دیروز",
                summary: "گزارش رادیولوژی دیسک‌های بین‌مهره‌ای L4-L5 و L5-S1 و توصیه فیزیوتراپی.",
                chunks: [
                    {
                        id: "ch-mri-1",
                        position: 0,
                        section: "یافته‌های MRI کمری (Lumbar Spine)",
                        headingPath: "گزارش رادیولوژی > یافته‌های مهره‌های کمری",
                        pageLabel: "صفحه ۱",
                        llmContext: "گزارش ام آر آی کمر و بیرون‌زدگی دیسک L4-L5 و L5-S1، تنگی کانال نخاعی (spinal canal stenosis) و درد سیاتیک.",
                        text: "در سطح L4-L5 بیرون‌زدگی خفیف دیسک (Mild posterior disc bulging) بدون فشار شدید روی ریشه عصبی مشاهده می‌شود. در سطح L5-S1 فتق مرکزی دیسک با تماس ملایم با ریشه S1 چپ وجود دارد. علائم شکستگی یا ضایعه فضاگیر مشاهده نشد و درمان محافظه‌کارانه با فیزیوتراپی و ورزش‌های تقویتی کمر توصیه می‌گردد."
                    }
                ]
            }
        ],
        scope: {
            all: true,
            folderIds: [],
            excludedFolderIds: [],
            documentIds: [],
            excludedDocumentIds: []
        },
        threads: [
            {
                id: "thread-med-1",
                title: "بررسی قند خون ناشتا، HbA1c و دوز متفورمین",
                updatedAt: "امروز · ۱۰:۱۵",
                mode: "grounded",
                messages: []
            }
        ],
        artifacts: [],
        redlines: [],
        questionnaireRows: []
    }
];
const INITIAL_MODELS = [
    {
        id: "qwen3-8b-local",
        slot: "text_gen",
        name: "Qwen3 8B Instruct (GGUF · Q4_K_M)",
        provider: "محلی (llama.cpp)",
        quantization: "۴ بیتی بهینه",
        ramRequirement: "۶.۲ گیگابایت رم",
        contextWindow: "۳۲٬۰۰۰ توکن",
        isLocal: true,
        recommended: true
    },
    {
        id: "gemma3-12b-local",
        slot: "text_gen",
        name: "Gemma 3 12B Persian-Ready (GGUF)",
        provider: "محلی (llama.cpp)",
        quantization: "۴ بیتی متعادل",
        ramRequirement: "۸.۸ گیگابایت رم",
        contextWindow: "۶۴٬۰۰۰ توکن",
        isLocal: true
    },
    {
        id: "gemini-4-hydrogen",
        slot: "text_gen",
        name: "درگاه امن ابری (Gemini 4 Hydrogen)",
        provider: "دور (API امن)",
        quantization: "دقیق ابری",
        ramRequirement: "صفر (اجرای سرور)",
        contextWindow: "۱٬۰۰۰٬۰۰۰ توکن",
        isLocal: false
    },
    {
        id: "flux-schnell-local",
        slot: "image_gen",
        name: "FLUX.1 Schnell (تولید تصویر محلی)",
        provider: "محلی (llama.cpp)",
        quantization: "۸ بیتی",
        ramRequirement: "۱۰ گیگابایت رم",
        contextWindow: "۱۰۲۴×۱۰۲۴",
        isLocal: true,
        recommended: true
    },
    {
        id: "kokoro-82m-local",
        slot: "audio_gen",
        name: "Kokoro-82M + استودیوی پادکست محلی",
        provider: "محلی (ONNX / Whisper)",
        quantization: "سبک و سریع",
        ramRequirement: "۱.۱ گیگابایت رم",
        contextWindow: "دوگوینده",
        isLocal: true,
        recommended: true
    },
    {
        id: "whisper-v3-turbo",
        slot: "speech_to_text",
        name: "Whisper Large v3 Turbo (فارسی دقیق)",
        provider: "محلی (ONNX / Whisper)",
        quantization: "GGML · Q5",
        ramRequirement: "۲.۴ گیگابایت رم",
        contextWindow: "چندزبانه + فارسی",
        isLocal: true,
        recommended: true
    },
    {
        id: "bge-m3-embedder",
        slot: "embedder",
        name: "BGE-M3 Multilingual (برداری‌سازی فارسی)",
        provider: "محلی (ONNX / Whisper)",
        quantization: "FP16 محلی",
        ramRequirement: "۱.۸ گیگابایت رم",
        contextWindow: "۸٬۱۹۲ توکن",
        isLocal: true,
        recommended: true
    }
];
const INITIAL_CONNECTIONS = [
    {
        id: "conn-ollama",
        name: "سرور محلی Ollama",
        kind: "ollama",
        baseUrl: "http://127.0.0.1:11434/v1",
        status: "connected",
        enabled: true,
        modelsCount: 4
    },
    {
        id: "conn-vllm",
        name: "درگاه سازمانی OpenAI-Compatible (vLLM)",
        kind: "openai-compatible",
        baseUrl: "https://llm.internal.corp/v1",
        status: "untested",
        enabled: false,
        modelsCount: 2
    },
    {
        id: "conn-chatgpt",
        name: "اشتراک ChatGPT / Codex (OAuth اختیاری)",
        kind: "chatgpt-subscription",
        baseUrl: "https://api.openai.com/v1",
        status: "untested",
        enabled: false,
        modelsCount: 3
    }
];
const INITIAL_EGRESS_HOSTS = [
    {
        id: "eg-hf",
        host: "huggingface.co",
        purpose: "جست‌وجو و دریافت وزن مدل‌های محلی GGUF",
        allowed: false
    },
    {
        id: "eg-searx",
        host: "search.internal.local",
        purpose: "جست‌وجوی وب خصوصی از طریق سرور SearXNG سازمان",
        allowed: true
    },
    {
        id: "eg-gh",
        host: "api.github.com",
        purpose: "بررسی نسخه‌های امضاشده به‌روزرسانی نرم‌افزار",
        allowed: false
    }
];
const INITIAL_PLUGINS = [
    {
        id: "pl-web",
        name: "خوانشگر وب و رونوشت ویدیو (داخلی)",
        description: "استخراج متن صفحات وب و زیرنویس ویدیوها با اتصال مستقیم کاربر",
        transport: "داخلی · بدون مجوز",
        enabled: true,
        verified: true
    },
    {
        id: "pl-deepwiki",
        name: "DeepWiki MCP",
        description: "جست‌وجوی مستندات مخازن کد و معماری نرم‌افزار در حالت عامل هوشمند",
        transport: "MCP · Streamable HTTP",
        url: "https://mcp.deepwiki.com/mcp",
        enabled: false,
        verified: true
    },
    {
        id: "pl-notion",
        name: "همگام‌ساز اسناد Notion",
        description: "ورود انتخابی یادداشت‌ها و ویکی تیمی به کتابخانه محلی",
        transport: "MCP · OAuth محلی",
        url: "https://mcp.notion.com/mcp",
        enabled: false,
        verified: true
    }
];
const INITIAL_PERSIAN_RAG_CONFIG = {
    profile: "balanced",
    activeIndexId: "idx-gemini-1536",
    embeddingIndexes: [
        {
            id: "idx-gemini-1536",
            label: "Gemini Embedding 2 (۱۵۳۶ بُعدی · چندزبانه)",
            runnerKind: "gemini",
            baseUrl: "https://generativelanguage.googleapis.com/v1beta",
            modelId: "gemini-embedding-2",
            dimensions: 1536,
            sendDimensionsParam: true,
            cosineFloor: 0.48,
            semanticWeight: 0.65,
            queryPrefix: "",
            documentPrefix: "",
            maxTokens: 2048,
            state: "active",
            chunkCount: 0,
            createdAt: "پیش‌فرض سامانه"
        },
        {
            id: "idx-local-qwen-1024",
            label: "Qwen3-Embedding محلی (Ollama / vLLM · ۱۰۲۴ بُعد)",
            runnerKind: "openai_compatible",
            baseUrl: "http://127.0.0.1:11434/v1",
            modelId: "qwen3-embedding:0.6b",
            dimensions: 1024,
            sendDimensionsParam: true,
            cosineFloor: 0.42,
            semanticWeight: 0.65,
            queryPrefix: "Instruct: Given a Persian search query, retrieve relevant passages\nQuery: ",
            documentPrefix: "",
            maxTokens: 8192,
            state: "retired",
            chunkCount: 0,
            createdAt: "پروفایل آماده محلی"
        }
    ],
    utilityLlm: {
        providerKind: "gemini",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "gemini-4-hydrogen",
        enabled: true
    },
    visionParseLlm: {
        providerKind: "gemini",
        baseUrl: "http://127.0.0.1:11434/v1",
        modelId: "gemini-4-hydrogen",
        enabled: true
    },
    reranker: {
        providerKind: "llm_listwise",
        baseUrl: "http://127.0.0.1:8080/rerank",
        modelId: "BAAI/bge-reranker-v2-m3",
        enabled: true,
        candidatePool: 16
    },
    enableContextualChunking: true,
    enableNeighborExpansion: true,
    neighborWindowSize: 1,
    topK: 5,
    parentMaxTokens: 1400,
    childMaxTokens: 340,
    enableSemanticBoundarySplit: true,
    enableFullSchemaExtraction: true,
    privacyCloudGate: "warn"
};
}),
"[project]/lib/access-control/permission-resolver.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "GRANT_STATUS_LABELS_FA",
    ()=>GRANT_STATUS_LABELS_FA,
    "MAX_GATE_DOCUMENT_IDS",
    ()=>MAX_GATE_DOCUMENT_IDS,
    "MAX_GATE_FOLDER_IDS",
    ()=>MAX_GATE_FOLDER_IDS,
    "RESOURCE_TYPE_LABELS_FA",
    ()=>RESOURCE_TYPE_LABELS_FA,
    "ROLE_LABELS_FA",
    ()=>ROLE_LABELS_FA,
    "buildCollaboratorDirectory",
    ()=>buildCollaboratorDirectory,
    "canActorAssignRole",
    ()=>canActorAssignRole,
    "compileMemberGate",
    ()=>compileMemberGate,
    "computeExpiryIso",
    ()=>computeExpiryIso,
    "filterAccessibleContainerContent",
    ()=>filterAccessibleContainerContent,
    "getCapabilitiesForRole",
    ()=>getCapabilitiesForRole,
    "isGrantEffective",
    ()=>isGrantEffective,
    "isGrantExpired",
    ()=>isGrantExpired,
    "isValidEmail",
    ()=>isValidEmail,
    "mergeSelfMemberGateState",
    ()=>mergeSelfMemberGateState,
    "normalizeEmail",
    ()=>normalizeEmail,
    "resolveEffectiveAccess",
    ()=>resolveEffectiveAccess,
    "resolveResourceAccessList",
    ()=>resolveResourceAccessList
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-ssr] (ecmascript)");
;
const MAX_GATE_FOLDER_IDS = 150;
const MAX_GATE_DOCUMENT_IDS = 400;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const ROLE_RANK = {
    owner: 4,
    admin: 3,
    editor: 2,
    viewer: 1,
    none: 0
};
const ROLE_LABELS_FA = {
    owner: "مالک",
    admin: "مدیر دسترسی",
    editor: "ویرایشگر",
    viewer: "مشاهده‌گر",
    deny: "محدود / مسدود",
    none: "بدون دسترسی"
};
const RESOURCE_TYPE_LABELS_FA = {
    workspace: "فضای کاری",
    folder: "پوشه فضای کاری",
    document: "سند فضای کاری",
    global_library: "مخزن سراسری",
    global_folder: "پوشه سراسری",
    global_document: "سند سراسری"
};
const GRANT_STATUS_LABELS_FA = {
    active: "فعال",
    pending: "در انتظار پذیرش",
    declined: "ردشده",
    revoked: "لغوشده"
};
function normalizeEmail(raw) {
    return raw.trim().toLowerCase();
}
function isValidEmail(raw) {
    const normalized = normalizeEmail(raw);
    return normalized.length >= 5 && normalized.length <= 254 && EMAIL_PATTERN.test(normalized);
}
function isGrantExpired(grant, nowMs = Date.now()) {
    if (!grant.expiresAt) return false;
    const parsed = Date.parse(grant.expiresAt);
    if (Number.isNaN(parsed)) return false;
    return parsed <= nowMs;
}
function isGrantEffective(grant, options = {}) {
    const nowMs = options.nowMs ?? Date.now();
    if (grant.status === "revoked" || grant.status === "declined") return false;
    if (grant.status === "pending" && !options.includePending) return false;
    if (isGrantExpired(grant, nowMs)) return false;
    return true;
}
function getCapabilitiesForRole(role) {
    switch(role){
        case "owner":
            return {
                canRead: true,
                canRunAiChat: true,
                canWriteContent: true,
                canCreateFolders: true,
                canDeleteContent: true,
                canManageAccess: true,
                canDeleteContainer: true
            };
        case "admin":
            return {
                canRead: true,
                canRunAiChat: true,
                canWriteContent: true,
                canCreateFolders: true,
                canDeleteContent: true,
                canManageAccess: true,
                canDeleteContainer: false
            };
        case "editor":
            return {
                canRead: true,
                canRunAiChat: true,
                canWriteContent: true,
                canCreateFolders: true,
                canDeleteContent: true,
                canManageAccess: false,
                canDeleteContainer: false
            };
        case "viewer":
            return {
                canRead: true,
                canRunAiChat: true,
                canWriteContent: false,
                canCreateFolders: false,
                canDeleteContent: false,
                canManageAccess: false,
                canDeleteContainer: false
            };
        case "none":
        default:
            return {
                canRead: false,
                canRunAiChat: false,
                canWriteContent: false,
                canCreateFolders: false,
                canDeleteContent: false,
                canManageAccess: false,
                canDeleteContainer: false
            };
    }
}
function canActorAssignRole(actorRole, targetRole) {
    if (actorRole === "owner") return true;
    if (actorRole === "admin") {
        return targetRole === "admin" || targetRole === "editor" || targetRole === "viewer" || targetRole === "deny";
    }
    return false;
}
function computeExpiryIso(preset, customIso, nowMs = Date.now()) {
    if (preset === "never") return null;
    if (preset === "24h") return new Date(nowMs + 24 * 60 * 60 * 1000).toISOString();
    if (preset === "7d") return new Date(nowMs + 7 * 24 * 60 * 60 * 1000).toISOString();
    if (preset === "30d") return new Date(nowMs + 30 * 24 * 60 * 60 * 1000).toISOString();
    if (preset === "custom" && customIso) {
        const parsed = Date.parse(customIso);
        if (!Number.isNaN(parsed) && parsed > nowMs) {
            return new Date(parsed).toISOString();
        }
    }
    return null;
}
function getGranteeIdentityKey(grant) {
    const email = normalizeEmail(grant.granteeEmailNormalized);
    if (email) return `email:${email}`;
    return grant.granteeUid ? `uid:${grant.granteeUid}` : "unknown";
}
function grantMatchesUser(grant, user) {
    if (user.uid && grant.granteeUid && grant.granteeUid === user.uid) return true;
    if (user.email && normalizeEmail(user.email) === normalizeEmail(grant.granteeEmailNormalized)) {
        return true;
    }
    return false;
}
function containerRootType(containerType) {
    return containerType === "global_library" ? "global_library" : "workspace";
}
function folderResourceType(containerType) {
    return containerType === "global_library" ? "global_folder" : "folder";
}
function documentResourceType(containerType) {
    return containerType === "global_library" ? "global_document" : "document";
}
function buildAncestorChain(params) {
    const rootNode = {
        resourceType: containerRootType(params.containerType),
        resourceId: params.containerId
    };
    const fType = folderResourceType(params.containerType);
    const dType = documentResourceType(params.containerType);
    if (params.resourceType === "workspace" || params.resourceType === "global_library") {
        return [
            rootNode
        ];
    }
    if (params.resourceType === "folder" || params.resourceType === "global_folder") {
        const crumbs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(params.resourceId, params.folders);
        const folderNodes = [
            ...crumbs
        ].reverse().map((f)=>({
                resourceType: fType,
                resourceId: f.id
            }));
        if (folderNodes.length === 0) {
            folderNodes.push({
                resourceType: fType,
                resourceId: params.resourceId
            });
        }
        return [
            ...folderNodes,
            rootNode
        ];
    }
    // Document node -> enclosing folder chain (nearest first) -> root container
    const docNode = {
        resourceType: dType,
        resourceId: params.resourceId
    };
    const folderNodes = params.folderId ? [
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(params.folderId, params.folders)
    ].reverse().map((f)=>({
            resourceType: fType,
            resourceId: f.id
        })) : [];
    return [
        docNode,
        ...folderNodes,
        rootNode
    ];
}
function resolveEffectiveAccess(params) {
    if (params.user.uid && params.user.uid === params.ownerId) {
        return {
            effectiveRole: "owner",
            provenance: "owner",
            sourceGrant: null,
            capabilities: getCapabilitiesForRole("owner")
        };
    }
    const relevantGrants = params.grants.filter((g)=>g.containerType === params.containerType && g.containerId === params.containerId && isGrantEffective(g, {
            includePending: params.includePending,
            nowMs: params.nowMs
        }) && grantMatchesUser(g, params.user));
    if (relevantGrants.length === 0) {
        return {
            effectiveRole: "none",
            provenance: "none",
            sourceGrant: null,
            capabilities: getCapabilitiesForRole("none")
        };
    }
    const byNodeKey = new Map();
    for (const grant of relevantGrants){
        const key = `${grant.resourceType}:${grant.resourceId}`;
        const prev = byNodeKey.get(key);
        // If multiple records exist for the same exact node, 'deny' takes precedence; otherwise latest updatedAt
        if (!prev || grant.role === "deny" || prev.role !== "deny" && grant.updatedAt >= prev.updatedAt) {
            byNodeKey.set(key, grant);
        }
    }
    const chain = buildAncestorChain({
        containerType: params.containerType,
        containerId: params.containerId,
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        folderId: params.folderId,
        folders: params.folders
    });
    let nearestGrant = null;
    let nearestDepth = -1;
    let ancestorGrant = null;
    for(let idx = 0; idx < chain.length; idx += 1){
        const node = chain[idx];
        const matched = byNodeKey.get(`${node.resourceType}:${node.resourceId}`);
        if (matched) {
            if (nearestGrant === null) {
                nearestGrant = matched;
                nearestDepth = idx;
            } else if (ancestorGrant === null) {
                ancestorGrant = matched;
            }
        }
    }
    if (!nearestGrant) {
        return {
            effectiveRole: "none",
            provenance: "none",
            sourceGrant: null,
            capabilities: getCapabilitiesForRole("none")
        };
    }
    if (nearestGrant.role === "deny") {
        return {
            effectiveRole: "none",
            provenance: "denied",
            sourceGrant: nearestGrant,
            inheritedFromLabel: nearestDepth > 0 ? nearestGrant.resourceLabel : undefined,
            inheritedFromType: nearestDepth > 0 ? nearestGrant.resourceType : undefined,
            capabilities: getCapabilitiesForRole("none")
        };
    }
    let provenance;
    if (nearestDepth === 0) {
        provenance = ancestorGrant ? "overridden" : "direct";
    } else {
        provenance = "inherited";
    }
    return {
        effectiveRole: nearestGrant.role,
        provenance,
        sourceGrant: nearestGrant,
        inheritedFromLabel: nearestDepth > 0 ? nearestGrant.resourceLabel : undefined,
        inheritedFromType: nearestDepth > 0 ? nearestGrant.resourceType : undefined,
        capabilities: getCapabilitiesForRole(nearestGrant.role)
    };
}
function resolveResourceAccessList(params) {
    const nowMs = params.nowMs ?? Date.now();
    const containerGrants = params.grants.filter((g)=>g.containerType === params.containerType && g.containerId === params.containerId && isGrantEffective(g, {
            includePending: true,
            nowMs
        }));
    const chain = buildAncestorChain({
        containerType: params.containerType,
        containerId: params.containerId,
        resourceType: params.resourceType,
        resourceId: params.resourceId,
        folderId: params.folderId,
        folders: params.folders
    });
    const userBuckets = new Map();
    for (const grant of containerGrants){
        const key = getGranteeIdentityKey(grant);
        const bucket = userBuckets.get(key) ?? {
            uid: grant.granteeUid,
            email: normalizeEmail(grant.granteeEmailNormalized),
            displayName: grant.granteeDisplayName || grant.granteeEmailNormalized,
            grants: []
        };
        if (!bucket.uid && grant.granteeUid) bucket.uid = grant.granteeUid;
        if (grant.granteeDisplayName) bucket.displayName = grant.granteeDisplayName;
        bucket.grants.push(grant);
        userBuckets.set(key, bucket);
    }
    const entries = [];
    for (const [key, bucket] of userBuckets.entries()){
        const byNode = new Map();
        for (const g of bucket.grants){
            const nodeKey = `${g.resourceType}:${g.resourceId}`;
            const prev = byNode.get(nodeKey);
            if (!prev || g.role === "deny" || prev.role !== "deny" && g.updatedAt >= prev.updatedAt) {
                byNode.set(nodeKey, g);
            }
        }
        const directNode = chain[0];
        const directGrant = byNode.get(`${directNode.resourceType}:${directNode.resourceId}`) ?? null;
        let inheritedGrant = null;
        for(let i = 1; i < chain.length; i += 1){
            const candidate = byNode.get(`${chain[i].resourceType}:${chain[i].resourceId}`);
            if (candidate) {
                inheritedGrant = candidate;
                break;
            }
        }
        if (!directGrant && !inheritedGrant) {
            continue;
        }
        const effectiveGrant = directGrant ?? inheritedGrant;
        let effectiveRole = effectiveGrant.role === "deny" ? "none" : effectiveGrant.role;
        let provenance;
        if (effectiveGrant.role === "deny") {
            provenance = "denied";
            effectiveRole = "none";
        } else if (directGrant && inheritedGrant) {
            provenance = "overridden";
        } else if (directGrant) {
            provenance = "direct";
        } else {
            provenance = "inherited";
        }
        entries.push({
            granteeKey: key,
            granteeUid: bucket.uid,
            granteeEmailNormalized: bucket.email,
            granteeDisplayName: bucket.displayName,
            effectiveRole,
            provenance,
            directGrant,
            inheritedGrant,
            inheritedFromLabel: !directGrant && inheritedGrant ? inheritedGrant.resourceLabel : inheritedGrant ? inheritedGrant.resourceLabel : undefined,
            status: effectiveGrant.status,
            expiresAt: effectiveGrant.expiresAt ?? null
        });
    }
    entries.sort((a, b)=>{
        const rankDiff = ROLE_RANK[b.effectiveRole] - ROLE_RANK[a.effectiveRole];
        if (rankDiff !== 0) return rankDiff;
        return a.granteeEmailNormalized.localeCompare(b.granteeEmailNormalized);
    });
    return entries;
}
function compileMemberGate(params) {
    const nowMs = params.nowMs ?? Date.now();
    const userGrants = params.grants.filter((g)=>g.containerType === params.containerType && g.containerId === params.containerId && isGrantEffective(g, {
            includePending: false,
            nowMs
        }) && grantMatchesUser(g, {
            uid: params.memberUid,
            email: params.memberEmail
        }));
    const rootRes = resolveEffectiveAccess({
        user: {
            uid: params.memberUid,
            email: params.memberEmail
        },
        ownerId: params.ownerId,
        containerType: params.containerType,
        containerId: params.containerId,
        resourceType: containerRootType(params.containerType),
        resourceId: params.containerId,
        folders: params.folders,
        grants: userGrants,
        includePending: false,
        nowMs
    });
    const containerRole = rootRes.effectiveRole === "admin" || rootRes.effectiveRole === "editor" || rootRes.effectiveRole === "viewer" ? rootRes.effectiveRole : "none";
    const allowedFolderIds = [];
    const editableFolderIds = [];
    const readOnlyFolderIds = [];
    const deniedFolderIds = [];
    const fType = folderResourceType(params.containerType);
    for (const folder of params.folders){
        const res = resolveEffectiveAccess({
            user: {
                uid: params.memberUid,
                email: params.memberEmail
            },
            ownerId: params.ownerId,
            containerType: params.containerType,
            containerId: params.containerId,
            resourceType: fType,
            resourceId: folder.id,
            folders: params.folders,
            grants: userGrants,
            includePending: false,
            nowMs
        });
        if (res.provenance === "denied") {
            deniedFolderIds.push(folder.id);
        } else if (res.capabilities.canRead) {
            allowedFolderIds.push(folder.id);
            if (res.capabilities.canWriteContent) {
                editableFolderIds.push(folder.id);
            } else {
                readOnlyFolderIds.push(folder.id);
            }
        }
    }
    // Also preserve explicit folder deny grants even if folder wasn't in the passed snapshot
    for (const g of userGrants){
        if (g.resourceType === fType && g.role === "deny") {
            const denyTargets = g.scopeFolderIds?.length ? g.scopeFolderIds : [
                g.resourceId
            ];
            for (const fid of denyTargets){
                if (!deniedFolderIds.includes(fid)) {
                    deniedFolderIds.push(fid);
                }
            }
            for (const descId of (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDescendantFolderIds"])(g.resourceId, params.folders)){
                if (!deniedFolderIds.includes(descId)) {
                    deniedFolderIds.push(descId);
                }
            }
        }
    }
    // Also preserve explicit direct positive folder grants even if the folders snapshot was partial
    for (const g of userGrants){
        if (g.resourceType === fType && g.role !== "deny") {
            const folderIds = g.scopeFolderIds?.length ? g.scopeFolderIds : [
                g.resourceId
            ];
            for (const fid of folderIds){
                if (deniedFolderIds.includes(fid)) continue;
                if (!allowedFolderIds.includes(fid)) {
                    allowedFolderIds.push(fid);
                }
                if (g.role === "admin" || g.role === "editor") {
                    if (!editableFolderIds.includes(fid) && !readOnlyFolderIds.includes(fid)) {
                        editableFolderIds.push(fid);
                    }
                } else if (g.role === "viewer") {
                    if (!readOnlyFolderIds.includes(fid) && !editableFolderIds.includes(fid)) {
                        readOnlyFolderIds.push(fid);
                    }
                }
            }
        }
    }
    const allowedDocumentIds = [];
    const editableDocumentIds = [];
    const readOnlyDocumentIds = [];
    const deniedDocumentIds = [];
    const dType = documentResourceType(params.containerType);
    for (const docItem of params.documents){
        const res = resolveEffectiveAccess({
            user: {
                uid: params.memberUid,
                email: params.memberEmail
            },
            ownerId: params.ownerId,
            containerType: params.containerType,
            containerId: params.containerId,
            resourceType: dType,
            resourceId: docItem.id,
            folderId: docItem.folderId,
            folders: params.folders,
            grants: userGrants,
            includePending: false,
            nowMs
        });
        if (res.provenance === "denied") {
            deniedDocumentIds.push(docItem.id);
        } else if (res.capabilities.canRead) {
            allowedDocumentIds.push(docItem.id);
            if (res.capabilities.canWriteContent) {
                editableDocumentIds.push(docItem.id);
            } else {
                readOnlyDocumentIds.push(docItem.id);
            }
        }
    }
    // Include explicit direct document grants/denies even if documents list was partial
    for (const g of userGrants){
        if (g.resourceType === dType) {
            if (g.role === "deny") {
                if (!deniedDocumentIds.includes(g.resourceId)) deniedDocumentIds.push(g.resourceId);
            } else {
                if (!allowedDocumentIds.includes(g.resourceId) && !deniedDocumentIds.includes(g.resourceId)) {
                    allowedDocumentIds.push(g.resourceId);
                }
                if ((g.role === "admin" || g.role === "editor") && !editableDocumentIds.includes(g.resourceId) && !deniedDocumentIds.includes(g.resourceId)) {
                    editableDocumentIds.push(g.resourceId);
                } else if (g.role === "viewer" && !readOnlyDocumentIds.includes(g.resourceId) && !editableDocumentIds.includes(g.resourceId) && !deniedDocumentIds.includes(g.resourceId)) {
                    readOnlyDocumentIds.push(g.resourceId);
                }
            }
        }
    }
    const hasAnyReadAccess = containerRole !== "none" || allowedFolderIds.length > 0 || allowedDocumentIds.length > 0;
    // Pick the highest keyVersion (and most recently updated) non-null wrappedSharedDek from active grants
    const dekGrant = userGrants.filter((g)=>Boolean(g.wrappedSharedDek) && g.role !== "deny").sort((a, b)=>{
        const vDiff = (b.wrappedSharedDek?.keyVersion ?? 0) - (a.wrappedSharedDek?.keyVersion ?? 0);
        if (vDiff !== 0) return vDiff;
        return b.updatedAt.localeCompare(a.updatedAt);
    })[0];
    // Compute latest expiry if all positive grants have an expiry; null if any positive grant is permanent
    const positiveGrants = userGrants.filter((g)=>g.role !== "deny");
    let gateExpiresAt = null;
    if (positiveGrants.length > 0 && positiveGrants.every((g)=>Boolean(g.expiresAt))) {
        const latestTs = Math.max(...positiveGrants.map((g)=>Date.parse(g.expiresAt)).filter((n)=>!Number.isNaN(n)));
        gateExpiresAt = Number.isFinite(latestTs) ? new Date(latestTs).toISOString() : null;
    }
    return {
        uid: params.memberUid,
        ownerId: params.ownerId,
        containerType: params.containerType,
        containerId: params.containerId,
        containerRole,
        allowedFolderIds: allowedFolderIds.slice(0, MAX_GATE_FOLDER_IDS),
        editableFolderIds: editableFolderIds.slice(0, MAX_GATE_FOLDER_IDS),
        readOnlyFolderIds: readOnlyFolderIds.slice(0, MAX_GATE_FOLDER_IDS),
        deniedFolderIds: deniedFolderIds.slice(0, MAX_GATE_FOLDER_IDS),
        allowedDocumentIds: allowedDocumentIds.slice(0, MAX_GATE_DOCUMENT_IDS),
        editableDocumentIds: editableDocumentIds.slice(0, MAX_GATE_DOCUMENT_IDS),
        readOnlyDocumentIds: readOnlyDocumentIds.slice(0, MAX_GATE_DOCUMENT_IDS),
        deniedDocumentIds: deniedDocumentIds.slice(0, MAX_GATE_DOCUMENT_IDS),
        status: hasAnyReadAccess ? "active" : "revoked",
        expiresAt: gateExpiresAt,
        wrappedSharedDek: dekGrant?.wrappedSharedDek ?? null,
        updatedAt: new Date(nowMs).toISOString()
    };
}
function filterAccessibleContainerContent(params) {
    const fType = folderResourceType(params.containerType);
    const dType = documentResourceType(params.containerType);
    const visibleFolders = params.folders.filter((folder)=>{
        const res = resolveEffectiveAccess({
            user: params.user,
            ownerId: params.ownerId,
            containerType: params.containerType,
            containerId: params.containerId,
            resourceType: fType,
            resourceId: folder.id,
            folders: params.folders,
            grants: params.grants,
            includePending: false,
            nowMs: params.nowMs
        });
        return res.capabilities.canRead;
    });
    const visibleFolderIds = new Set(visibleFolders.map((f)=>f.id));
    // Re-root top-level permitted folders whose parent is NOT visible so the tree renders cleanly without leaking parents
    const normalizedFolders = visibleFolders.map((f)=>f.parentId && !visibleFolderIds.has(f.parentId) ? {
            ...f,
            parentId: null
        } : f);
    const visibleDocuments = params.documents.filter((docItem)=>{
        const res = resolveEffectiveAccess({
            user: params.user,
            ownerId: params.ownerId,
            containerType: params.containerType,
            containerId: params.containerId,
            resourceType: dType,
            resourceId: docItem.id,
            folderId: docItem.folderId,
            folders: params.folders,
            grants: params.grants,
            includePending: false,
            nowMs: params.nowMs
        });
        return res.capabilities.canRead;
    }).map((docItem)=>docItem.folderId && !visibleFolderIds.has(docItem.folderId) ? {
            ...docItem,
            folderId: null,
            folderPath: "اشتراک‌گذاری مستقیم"
        } : docItem);
    return {
        folders: normalizedFolders,
        documents: visibleDocuments
    };
}
function buildCollaboratorDirectory(grants, nowMs = Date.now()) {
    const nonRevoked = grants.filter((g)=>g.status !== "revoked" && g.status !== "declined");
    const groups = new Map();
    for (const grant of nonRevoked){
        const key = getGranteeIdentityKey(grant);
        const list = groups.get(key) ?? [];
        list.push(grant);
        groups.set(key, list);
    }
    const summaries = [];
    for (const [key, userGrants] of groups.entries()){
        // Identify containers where this user has an unexpired root grant so folder/file rules on those containers are marked as overrides
        const rootContainers = new Set(userGrants.filter((g)=>(g.resourceType === "workspace" || g.resourceType === "global_library") && g.role !== "deny" && !isGrantExpired(g, nowMs)).map((g)=>`${g.containerType}:${g.containerId}`));
        let highestRole = "none";
        let hasActive = false;
        let hasPending = false;
        let allExpired = true;
        let overrideCount = 0;
        let lastUpdatedAt = "";
        const containers = new Set();
        const breakdown = [];
        for (const g of userGrants){
            const expired = isGrantExpired(g, nowMs);
            if (!expired) {
                allExpired = false;
                if (g.status === "active") hasActive = true;
                if (g.status === "pending") hasPending = true;
                if (g.role !== "deny" && ROLE_RANK[g.role] > ROLE_RANK[highestRole]) {
                    highestRole = g.role;
                }
            }
            const isSubResource = g.resourceType !== "workspace" && g.resourceType !== "global_library";
            const isOverride = g.role === "deny" || isSubResource && rootContainers.has(`${g.containerType}:${g.containerId}`);
            if (isOverride) overrideCount += 1;
            containers.add(`${g.containerType}:${g.containerId}`);
            if (!lastUpdatedAt || g.updatedAt > lastUpdatedAt) {
                lastUpdatedAt = g.updatedAt;
            }
            breakdown.push({
                grantId: g.id,
                containerType: g.containerType,
                containerId: g.containerId,
                containerName: g.containerName,
                resourceType: g.resourceType,
                resourceId: g.resourceId,
                resourceLabel: g.resourceLabel,
                role: g.role,
                status: g.status,
                expiresAt: g.expiresAt ?? null,
                isOverride,
                isVaultEncrypted: g.isVaultEncrypted
            });
        }
        const sample = userGrants[0];
        const uid = userGrants.find((g)=>g.granteeUid)?.granteeUid ?? null;
        const displayName = userGrants.find((g)=>g.granteeDisplayName && g.granteeDisplayName !== g.granteeEmailNormalized)?.granteeDisplayName ?? sample.granteeDisplayName ?? sample.granteeEmailNormalized;
        let status;
        if (allExpired) {
            status = "expired";
        } else if (highestRole === "none") {
            status = "restricted";
        } else if (hasActive) {
            status = "active";
        } else if (hasPending) {
            status = "pending";
        } else {
            status = "active";
        }
        summaries.push({
            key,
            granteeUid: uid,
            email: normalizeEmail(sample.granteeEmailNormalized),
            displayName,
            highestRole,
            status,
            totalGrants: userGrants.length,
            overrideCount,
            containersCount: containers.size,
            lastUpdatedAt,
            grants: breakdown
        });
    }
    summaries.sort((a, b)=>{
        const rankDiff = ROLE_RANK[b.highestRole] - ROLE_RANK[a.highestRole];
        if (rankDiff !== 0) return rankDiff;
        return b.lastUpdatedAt.localeCompare(a.lastUpdatedAt);
    });
    return summaries;
}
const CONTAINER_ROLE_ORDER = {
    none: 0,
    viewer: 1,
    editor: 2,
    admin: 3
};
function unionBoundedIds(existing, added, maxLen) {
    const out = [];
    const seen = new Set();
    for (const id of [
        ...existing,
        ...added
    ]){
        if (!id || seen.has(id)) continue;
        seen.add(id);
        out.push(id);
        if (out.length >= maxLen) break;
    }
    return out;
}
function mergeSelfMemberGateState(params) {
    const { existing, grant } = params;
    const nowMs = params.nowMs ?? Date.now();
    const isContainerGrant = grant.resourceType === "workspace" || grant.resourceType === "global_library";
    const isFolderGrant = grant.resourceType === "folder" || grant.resourceType === "global_folder";
    const isDocGrant = grant.resourceType === "document" || grant.resourceType === "global_document";
    const isEditableRole = grant.role === "editor" || grant.role === "admin";
    const folderScope = grant.scopeFolderIds && grant.scopeFolderIds.length > 0 ? grant.scopeFolderIds : [
        grant.resourceId
    ];
    const existingExpired = Boolean(existing?.expiresAt) && Number.isFinite(Date.parse(existing.expiresAt)) && Date.parse(existing.expiresAt) <= nowMs;
    // Fresh gate (or reactivating a revoked/expired gate): initialize strictly from the newly activated grant
    if (!existing || existing.status !== "active" || existingExpired) {
        return {
            containerRole: isContainerGrant && grant.role !== "deny" ? grant.role : "none",
            allowedFolderIds: isFolderGrant ? unionBoundedIds([], folderScope, 150) : [],
            editableFolderIds: isFolderGrant && isEditableRole ? unionBoundedIds([], folderScope, 150) : [],
            allowedDocumentIds: isDocGrant ? [
                grant.resourceId
            ] : [],
            editableDocumentIds: isDocGrant && isEditableRole ? [
                grant.resourceId
            ] : [],
            status: "active",
            expiresAt: grant.expiresAt ?? null,
            sourceGrantId: grant.id,
            wrappedSharedDek: grant.wrappedSharedDek ?? null
        };
    }
    // Active unexpired existing gate: monotonically union the newly activated grant without wiping prior folders/docs
    const existingRole = existing.containerRole ?? "none";
    const grantContainerRole = isContainerGrant && grant.role !== "deny" ? grant.role : "none";
    const elevatesContainerRole = CONTAINER_ROLE_ORDER[grantContainerRole] > CONTAINER_ROLE_ORDER[existingRole];
    const nextContainerRole = CONTAINER_ROLE_ORDER[grantContainerRole] >= CONTAINER_ROLE_ORDER[existingRole] ? grantContainerRole : existingRole;
    const allowedFolderIds = isFolderGrant ? unionBoundedIds(existing.allowedFolderIds, folderScope, 150) : existing.allowedFolderIds;
    const editableFolderIds = isFolderGrant && isEditableRole ? unionBoundedIds(existing.editableFolderIds, folderScope, 150) : existing.editableFolderIds;
    const allowedDocumentIds = isDocGrant ? unionBoundedIds(existing.allowedDocumentIds, [
        grant.resourceId
    ], 400) : existing.allowedDocumentIds;
    const editableDocumentIds = isDocGrant && isEditableRole ? unionBoundedIds(existing.editableDocumentIds, [
        grant.resourceId
    ], 400) : existing.editableDocumentIds;
    // If a temporary grant elevates containerRole over a permanent gate, bound gate expiry to grant.expiresAt so temporary privilege cannot become permanent
    let nextExpiresAt = grant.expiresAt ?? null;
    if (elevatesContainerRole && grant.expiresAt != null) {
        nextExpiresAt = grant.expiresAt;
    } else if (existing.expiresAt == null || grant.expiresAt == null) {
        nextExpiresAt = null;
    } else {
        const existingMs = Date.parse(existing.expiresAt);
        const grantMs = Date.parse(grant.expiresAt);
        nextExpiresAt = Number.isFinite(existingMs) && Number.isFinite(grantMs) && existingMs > grantMs ? existing.expiresAt : grant.expiresAt;
    }
    return {
        containerRole: nextContainerRole,
        allowedFolderIds,
        editableFolderIds,
        allowedDocumentIds,
        editableDocumentIds,
        status: "active",
        expiresAt: nextExpiresAt,
        sourceGrantId: grant.id,
        wrappedSharedDek: existing.wrappedSharedDek ?? grant.wrappedSharedDek ?? null
    };
}
}),
"[project]/lib/persian-rag/fact-math-engine.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "auditNumericGrounding",
    ()=>auditNumericGrounding,
    "detectMathIntent",
    ()=>detectMathIntent,
    "executeDeterministicMath",
    ()=>executeDeterministicMath,
    "extractFactsFromDocument",
    ()=>extractFactsFromDocument,
    "extractPostMathModifier",
    ()=>extractPostMathModifier,
    "extractPostMathModifiers",
    ()=>extractPostMathModifiers,
    "extractQueryDateRange",
    ()=>extractQueryDateRange,
    "extractTablesFromMarkdown",
    ()=>extractTablesFromMarkdown,
    "extractTemporalInfo",
    ()=>extractTemporalInfo,
    "inferDocumentCategory",
    ()=>inferDocumentCategory,
    "isJalaliLeapYear",
    ()=>isJalaliLeapYear,
    "jalaliMonthLength",
    ()=>jalaliMonthLength,
    "jalaliToIsoDate",
    ()=>jalaliToIsoDate,
    "parseNumericWithUnit",
    ()=>parseNumericWithUnit,
    "toAsciiDigitsOnly",
    ()=>toAsciiDigitsOnly,
    "toPersianDigitsOnly",
    ()=>toPersianDigitsOnly
]);
const PERSIAN_DIGITS = "۰۱۲۳۴۵۶۷۸۹";
const ARABIC_DIGITS = "٠١٢٣٤٥٦٧٨٩";
function toAsciiDigitsOnly(input) {
    let out = "";
    for(let i = 0; i < input.length; i += 1){
        const ch = input[i];
        const pIdx = PERSIAN_DIGITS.indexOf(ch);
        if (pIdx !== -1) {
            out += String(pIdx);
            continue;
        }
        const aIdx = ARABIC_DIGITS.indexOf(ch);
        if (aIdx !== -1) {
            out += String(aIdx);
            continue;
        }
        out += ch;
    }
    return out;
}
function toPersianDigitsOnly(input) {
    return input.replace(/[0-9]/g, (d)=>PERSIAN_DIGITS[Number(d)] ?? d);
}
const JALALI_MONTH_NAMES = {
    فروردین: 1,
    اردیبهشت: 2,
    خرداد: 3,
    تیر: 4,
    مرداد: 5,
    امرداد: 5,
    شهریور: 6,
    مهر: 7,
    آبان: 8,
    آذر: 9,
    دی: 10,
    بهمن: 11,
    اسفند: 12
};
const ENGLISH_MONTH_NAMES = {
    january: 1,
    jan: 1,
    february: 2,
    feb: 2,
    march: 3,
    mar: 3,
    april: 4,
    apr: 4,
    may: 5,
    june: 6,
    jun: 6,
    july: 7,
    jul: 7,
    august: 8,
    aug: 8,
    september: 9,
    sep: 9,
    sept: 9,
    october: 10,
    oct: 10,
    november: 11,
    nov: 11,
    december: 12,
    dec: 12
};
const JALALI_SEASON_MONTHS = {
    بهار: [
        1,
        3
    ],
    تابستان: [
        4,
        6
    ],
    پاییز: [
        7,
        9
    ],
    پائیز: [
        7,
        9
    ],
    زمستان: [
        10,
        12
    ]
};
const JALALI_LEAP_REMAINDERS_33 = new Set([
    1,
    5,
    9,
    13,
    17,
    22,
    26,
    30
]);
function isJalaliLeapYear(jy) {
    const r = (jy % 33 + 33) % 33;
    return JALALI_LEAP_REMAINDERS_33.has(r);
}
function jalaliMonthLength(jy, jm) {
    if (jm <= 6) return 31;
    if (jm <= 11) return 30;
    return isJalaliLeapYear(jy) ? 30 : 29;
}
function gregorianMonthLength(gy, gm) {
    const isLeap = gy % 4 === 0 && gy % 100 !== 0 || gy % 400 === 0;
    const days = [
        0,
        31,
        isLeap ? 29 : 28,
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31
    ];
    return days[gm] ?? 30;
}
function formatGregorianIso(gy, gm, gd) {
    if (gy < 1900 || gy > 2199 || gm < 1 || gm > 12) return undefined;
    const maxDay = gregorianMonthLength(gy, gm);
    if (gd < 1 || gd > maxDay) return undefined;
    const pad = (n)=>String(n).padStart(2, "0");
    return `${gy}-${pad(gm)}-${pad(gd)}`;
}
function jalaliToIsoDate(jy, jm, jd) {
    if (jy < 1200 || jy > 1599 || jm < 1 || jm > 12) {
        return undefined;
    }
    const maxDay = jalaliMonthLength(jy, jm);
    if (jd < 1 || jd > maxDay) {
        return undefined;
    }
    let gy = jy <= 979 ? 621 : 1600;
    const jYear = jy <= 979 ? jy : jy - 979;
    let days = 365 * jYear + Math.floor(jYear / 33) * 8 + Math.floor((jYear % 33 + 3) / 4) + 78 + jd + (jm < 7 ? (jm - 1) * 31 : (jm - 7) * 30 + 186);
    gy += 400 * Math.floor(days / 146097);
    days %= 146097;
    if (days > 36524) {
        gy += 100 * Math.floor(--days / 36524);
        days %= 36524;
        if (days >= 365) days += 1;
    }
    gy += 4 * Math.floor(days / 1461);
    days %= 1461;
    if (days > 365) {
        gy += Math.floor((days - 1) / 365);
        days = (days - 1) % 365;
    }
    let gd = days + 1;
    const isLeap = gy % 4 === 0 && gy % 100 !== 0 || gy % 400 === 0;
    const monthDays = [
        0,
        31,
        isLeap ? 29 : 28,
        31,
        30,
        31,
        30,
        31,
        31,
        30,
        31,
        30,
        31
    ];
    let gm = 1;
    for(; gm <= 12 && gd > monthDays[gm]; gm += 1){
        gd -= monthDays[gm];
    }
    const pad = (n)=>String(n).padStart(2, "0");
    return `${gy}-${pad(gm)}-${pad(gd)}`;
}
function extractTemporalInfo(rawText) {
    if (!rawText) return {};
    const ascii = toAsciiDigitsOnly(rawText);
    // 1. Numeric Jalali YYYY/MM/DD or YYYY-MM-DD (years 1300-1499)
    const numericJalali = ascii.match(/(?:^|[^\d])(1[34]\d{2})[\/\-](\d{1,2})[\/\-](\d{1,2})(?:[^\d]|$)/);
    if (numericJalali) {
        const jy = Number(numericJalali[1]);
        const jm = Number(numericJalali[2]);
        const jd = Number(numericJalali[3]);
        const isoDate = jalaliToIsoDate(jy, jm, jd);
        if (isoDate) {
            const pad = (n)=>String(n).padStart(2, "0");
            return {
                jalaliDate: `${jy}/${pad(jm)}/${pad(jd)}`,
                isoDate,
                fiscalPeriod: detectFiscalPeriod(ascii) ?? `سال ${jy}`
            };
        }
    }
    // 2. Named Persian month: "15 آذر 1403" or "آذر 1403"
    const monthPattern = Object.keys(JALALI_MONTH_NAMES).join("|");
    const namedMonthRe = new RegExp(`(?:(\\d{1,2})\\s+)?(${monthPattern})\\s+(?:ماه\\s+)?(1[34]\\d{2})`);
    const namedMatch = ascii.match(namedMonthRe);
    if (namedMatch) {
        const jd = namedMatch[1] ? Number(namedMatch[1]) : 1;
        const jm = JALALI_MONTH_NAMES[namedMatch[2]];
        const jy = Number(namedMatch[3]);
        const isoDate = jalaliToIsoDate(jy, jm, jd);
        if (isoDate) {
            const pad = (n)=>String(n).padStart(2, "0");
            return {
                jalaliDate: `${jy}/${pad(jm)}/${pad(jd)}`,
                isoDate,
                fiscalPeriod: detectFiscalPeriod(ascii) ?? `${namedMatch[2]} ${jy}`
            };
        }
    }
    // 3. Numeric Gregorian YYYY-MM-DD or YYYY/MM/DD (19xx-20xx)
    const isoMatch = ascii.match(/(?:^|[^\d])((?:19|20)\d{2})[\-\/](\d{1,2})[\-\/](\d{1,2})(?:[^\d]|$)/);
    if (isoMatch) {
        const isoDate = formatGregorianIso(Number(isoMatch[1]), Number(isoMatch[2]), Number(isoMatch[3]));
        if (isoDate) {
            return {
                isoDate,
                fiscalPeriod: detectFiscalPeriod(ascii)
            };
        }
    }
    // 4. Named English Gregorian date: "Dec 5, 2024", "5 December 2024", "December 2024"
    const enMonthPattern = Object.keys(ENGLISH_MONTH_NAMES).join("|");
    const mdyMatch = ascii.match(new RegExp(`\\b(${enMonthPattern})\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:,\\s*|\\s+)((?:19|20)\\d{2})\\b`, "i"));
    if (mdyMatch) {
        const gm = ENGLISH_MONTH_NAMES[mdyMatch[1].toLowerCase()];
        const isoDate = formatGregorianIso(Number(mdyMatch[3]), gm, Number(mdyMatch[2]));
        if (isoDate) {
            return {
                isoDate,
                fiscalPeriod: detectFiscalPeriod(ascii)
            };
        }
    }
    const dmyMatch = ascii.match(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th)?\\s+(${enMonthPattern})\\.?(?:,\\s*|\\s+)((?:19|20)\\d{2})\\b`, "i"));
    if (dmyMatch) {
        const gm = ENGLISH_MONTH_NAMES[dmyMatch[2].toLowerCase()];
        const isoDate = formatGregorianIso(Number(dmyMatch[3]), gm, Number(dmyMatch[1]));
        if (isoDate) {
            return {
                isoDate,
                fiscalPeriod: detectFiscalPeriod(ascii)
            };
        }
    }
    const myMatch = ascii.match(new RegExp(`\\b(${enMonthPattern})\\.?\\s+((?:19|20)\\d{2})\\b`, "i"));
    if (myMatch) {
        const gm = ENGLISH_MONTH_NAMES[myMatch[1].toLowerCase()];
        const isoDate = formatGregorianIso(Number(myMatch[2]), gm, 1);
        if (isoDate) {
            return {
                isoDate,
                fiscalPeriod: detectFiscalPeriod(ascii) ?? `${myMatch[1]} ${myMatch[2]}`
            };
        }
    }
    const fiscalPeriod = detectFiscalPeriod(ascii);
    return fiscalPeriod ? {
        fiscalPeriod
    } : {};
}
function detectFiscalPeriod(asciiText) {
    const quarterMatch = asciiText.match(/(?:سه‌ماهه|سه\s*ماهه|فصل)\s+(اول|دوم|سوم|چهارم|[1-4])\s+(1[34]\d{2})/);
    if (quarterMatch) return `سه‌ماهه ${quarterMatch[1]} ${quarterMatch[2]}`;
    const enQuarter = asciiText.match(/\bQ([1-4])\s+((?:19|20)\d{2})\b/i);
    if (enQuarter) return `Q${enQuarter[1]} ${enQuarter[2]}`;
    const seasonPattern = Object.keys(JALALI_SEASON_MONTHS).join("|");
    const seasonMatch = asciiText.match(new RegExp(`(${seasonPattern})\\s+(1[34]\\d{2})`));
    if (seasonMatch) return `${seasonMatch[1]} ${seasonMatch[2]}`;
    const fiscalYearMatch = asciiText.match(/(?:سال\s*مالی|دوره\s*مالی)\s+(1[34]\d{2})/);
    if (fiscalYearMatch) return `سال مالی ${fiscalYearMatch[1]}`;
    const enFy = asciiText.match(/\bFY\s*((?:19|20)\d{2})\b/i);
    if (enFy) return `FY ${enFy[1]}`;
    return undefined;
}
function extractQueryDateRange(query) {
    const ascii = toAsciiDigitsOnly(query);
    // 1. Explicit range: two numeric Jalali dates
    const allJalali = Array.from(ascii.matchAll(/(1[34]\d{2})[\/\-](\d{1,2})[\/\-](\d{1,2})/g));
    if (allJalali.length >= 2) {
        const startIso = jalaliToIsoDate(Number(allJalali[0][1]), Number(allJalali[0][2]), Number(allJalali[0][3]));
        const endIso = jalaliToIsoDate(Number(allJalali[1][1]), Number(allJalali[1][2]), Number(allJalali[1][3]));
        if (startIso && endIso) {
            return {
                startJalali: `${allJalali[0][1]}/${allJalali[0][2].padStart(2, "0")}/${allJalali[0][3].padStart(2, "0")}`,
                endJalali: `${allJalali[1][1]}/${allJalali[1][2].padStart(2, "0")}/${allJalali[1][3].padStart(2, "0")}`,
                startIso,
                endIso
            };
        }
    }
    // 2. Explicit range: two numeric Gregorian dates (YYYY-MM-DD or YYYY/MM/DD)
    const allGreg = Array.from(ascii.matchAll(/((?:19|20)\d{2})[\-\/](\d{1,2})[\-\/](\d{1,2})/g));
    if (allGreg.length >= 2) {
        const startIso = formatGregorianIso(Number(allGreg[0][1]), Number(allGreg[0][2]), Number(allGreg[0][3]));
        const endIso = formatGregorianIso(Number(allGreg[1][1]), Number(allGreg[1][2]), Number(allGreg[1][3]));
        if (startIso && endIso) {
            return {
                startIso,
                endIso
            };
        }
    }
    // 3. Cross-year Jalali month range: "از دی ۱۴۰۳ تا خرداد ۱۴۰۴"
    const monthPattern = Object.keys(JALALI_MONTH_NAMES).join("|");
    const crossYearJalali = ascii.match(new RegExp(`(${monthPattern})\\s+(?:ماه\\s+)?(1[34]\\d{2})\\s+(?:تا|الی)\\s+(${monthPattern})\\s+(?:ماه\\s+)?(1[34]\\d{2})`));
    if (crossYearJalali) {
        const mStart = JALALI_MONTH_NAMES[crossYearJalali[1]];
        const yStart = Number(crossYearJalali[2]);
        const mEnd = JALALI_MONTH_NAMES[crossYearJalali[3]];
        const yEnd = Number(crossYearJalali[4]);
        const endDay = jalaliMonthLength(yEnd, mEnd);
        return {
            startJalali: `${yStart}/${String(mStart).padStart(2, "0")}/01`,
            endJalali: `${yEnd}/${String(mEnd).padStart(2, "0")}/${endDay}`,
            startIso: jalaliToIsoDate(yStart, mStart, 1),
            endIso: jalaliToIsoDate(yEnd, mEnd, endDay)
        };
    }
    // 4. Season + Jalali year (e.g. "پاییز ۱۴۰۳", "زمستان ۱۴۰۳")
    const seasonPattern = Object.keys(JALALI_SEASON_MONTHS).join("|");
    const seasonMatch = ascii.match(new RegExp(`(${seasonPattern})\\s+(1[34]\\d{2})`));
    if (seasonMatch) {
        const [mStart, mEnd] = JALALI_SEASON_MONTHS[seasonMatch[1]];
        const jy = Number(seasonMatch[2]);
        const endDay = jalaliMonthLength(jy, mEnd);
        return {
            startJalali: `${jy}/${String(mStart).padStart(2, "0")}/01`,
            endJalali: `${jy}/${String(mEnd).padStart(2, "0")}/${endDay}`,
            startIso: jalaliToIsoDate(jy, mStart, 1),
            endIso: jalaliToIsoDate(jy, mEnd, endDay)
        };
    }
    // 5. Quarter + Jalali year (e.g. "سه‌ماهه سوم ۱۴۰۳")
    const quarterMatch = ascii.match(/(?:سه‌ماهه|سه\s*ماهه)\s+(اول|دوم|سوم|چهارم|[1-4])\s+(1[34]\d{2})/);
    if (quarterMatch) {
        const qMap = {
            اول: [
                1,
                3
            ],
            "1": [
                1,
                3
            ],
            دوم: [
                4,
                6
            ],
            "2": [
                4,
                6
            ],
            سوم: [
                7,
                9
            ],
            "3": [
                7,
                9
            ],
            چهارم: [
                10,
                12
            ],
            "4": [
                10,
                12
            ]
        };
        const [mStart, mEnd] = qMap[quarterMatch[1]] ?? [
            1,
            12
        ];
        const jy = Number(quarterMatch[2]);
        const endDay = jalaliMonthLength(jy, mEnd);
        return {
            startJalali: `${jy}/${String(mStart).padStart(2, "0")}/01`,
            endJalali: `${jy}/${String(mEnd).padStart(2, "0")}/${endDay}`,
            startIso: jalaliToIsoDate(jy, mStart, 1),
            endIso: jalaliToIsoDate(jy, mEnd, endDay)
        };
    }
    // 6. Gregorian Quarter: "Q1 2024", "Q4 2025"
    const enQuarter = ascii.match(/\bQ([1-4])\s+((?:19|20)\d{2})\b/i);
    if (enQuarter) {
        const q = Number(enQuarter[1]);
        const gy = Number(enQuarter[2]);
        const mStart = (q - 1) * 3 + 1;
        const mEnd = q * 3;
        const endDay = gregorianMonthLength(gy, mEnd);
        return {
            startIso: formatGregorianIso(gy, mStart, 1),
            endIso: formatGregorianIso(gy, mEnd, endDay)
        };
    }
    // 7. Same-year named Persian month range: "از فروردین تا آذر ۱۴۰۳"
    const monthRange = ascii.match(new RegExp(`(${monthPattern})\\s+(?:تا|الی)\\s+(${monthPattern})\\s+(1[34]\\d{2})`));
    if (monthRange) {
        const mStart = JALALI_MONTH_NAMES[monthRange[1]];
        const mEnd = JALALI_MONTH_NAMES[monthRange[2]];
        const jy = Number(monthRange[3]);
        const endDay = jalaliMonthLength(jy, mEnd);
        return {
            startJalali: `${jy}/${String(mStart).padStart(2, "0")}/01`,
            endJalali: `${jy}/${String(mEnd).padStart(2, "0")}/${endDay}`,
            startIso: jalaliToIsoDate(jy, mStart, 1),
            endIso: jalaliToIsoDate(jy, mEnd, endDay)
        };
    }
    // 8. Named English month range: "Jan 2024 to Mar 2024" or "January to March 2024"
    const enMonthPattern = Object.keys(ENGLISH_MONTH_NAMES).join("|");
    const enMonthRange = ascii.match(new RegExp(`\\b(${enMonthPattern})\\.?(?:\\s+((?:19|20)\\d{2}))?\\s+(?:to|through|-)\\s+(${enMonthPattern})\\.?\\s+((?:19|20)\\d{2})\\b`, "i"));
    if (enMonthRange) {
        const mStart = ENGLISH_MONTH_NAMES[enMonthRange[1].toLowerCase()];
        const yEnd = Number(enMonthRange[4]);
        const yStart = enMonthRange[2] ? Number(enMonthRange[2]) : yEnd;
        const mEnd = ENGLISH_MONTH_NAMES[enMonthRange[3].toLowerCase()];
        return {
            startIso: formatGregorianIso(yStart, mStart, 1),
            endIso: formatGregorianIso(yEnd, mEnd, gregorianMonthLength(yEnd, mEnd))
        };
    }
    // 9. Named Persian month(s) + year: handles both multi-month comparisons ("آذر ۱۴۰۳ ... در مقایسه با بهمن ۱۴۰۳") and single month ("آذر ۱۴۰۳")
    const allPersianMonths = Array.from(ascii.matchAll(new RegExp(`(${monthPattern})\\s+(?:ماه\\s+)?(1[34]\\d{2})`, "g"))).map((m)=>({
            jy: Number(m[2]),
            jm: JALALI_MONTH_NAMES[m[1]]
        })).filter((x)=>Number.isFinite(x.jy) && Number.isFinite(x.jm)).sort((a, b)=>a.jy - b.jy || a.jm - b.jm);
    if (allPersianMonths.length >= 1) {
        const first = allPersianMonths[0];
        const last = allPersianMonths[allPersianMonths.length - 1];
        const endDay = jalaliMonthLength(last.jy, last.jm);
        return {
            startJalali: `${first.jy}/${String(first.jm).padStart(2, "0")}/01`,
            endJalali: `${last.jy}/${String(last.jm).padStart(2, "0")}/${endDay}`,
            startIso: jalaliToIsoDate(first.jy, first.jm, 1),
            endIso: jalaliToIsoDate(last.jy, last.jm, endDay)
        };
    }
    // 10. Named English month(s) + year: handles both comparisons ("Jan 2024 vs Dec 2024") and single month ("December 2024")
    const allEnMonths = Array.from(ascii.matchAll(new RegExp(`\\b(${enMonthPattern})\\.?\\s+((?:19|20)\\d{2})\\b`, "gi"))).map((m)=>({
            gy: Number(m[2]),
            gm: ENGLISH_MONTH_NAMES[m[1].toLowerCase()]
        })).filter((x)=>Number.isFinite(x.gy) && Number.isFinite(x.gm)).sort((a, b)=>a.gy - b.gy || a.gm - b.gm);
    if (allEnMonths.length >= 1) {
        const first = allEnMonths[0];
        const last = allEnMonths[allEnMonths.length - 1];
        return {
            startIso: formatGregorianIso(first.gy, first.gm, 1),
            endIso: formatGregorianIso(last.gy, last.gm, gregorianMonthLength(last.gy, last.gm))
        };
    }
    // 11. Whole Jalali year: "سال ۱۴۰۳"
    const yearMatch = ascii.match(/(?:سال\s*مالی|سال)\s+(1[34]\d{2})/);
    if (yearMatch) {
        const jy = Number(yearMatch[1]);
        const endDay = jalaliMonthLength(jy, 12);
        return {
            startJalali: `${jy}/01/01`,
            endJalali: `${jy}/12/${endDay}`,
            startIso: jalaliToIsoDate(jy, 1, 1),
            endIso: jalaliToIsoDate(jy, 12, endDay)
        };
    }
    // 12. Whole Gregorian year: "in 2024", "FY 2024", "year 2024", "سال 2024"
    const gregYearMatch = ascii.match(/(?:\bin\b|\byear\b|\bFY\b|سال(?:\s*مالی)?)\s*((?:19|20)\d{2})\b/i);
    if (gregYearMatch) {
        const gy = Number(gregYearMatch[1]);
        return {
            startIso: `${gy}-01-01`,
            endIso: `${gy}-12-31`
        };
    }
    return undefined;
}
function inferDocumentCategory(title, rawText) {
    const sample = `${title}\n${rawText.slice(0, 1200)}`;
    if (/(?:HbA1c|FBS|mg\/dL|بیمار|آزمایش|دارو|نسخه|دوز|پاتولوژی|سونوگرافی|رادیولوژی|پزشک|کلیه|دیابت|pathology|clinical|laboratory)/i.test(sample)) {
        return "medical";
    }
    if (/(?:ترازنامه|تراز آزمایشی|بدهکار|بستانکار|فاکتور|سند حسابداری|صورت سود و زیان|درآمد|هزینه|مالیات|ریال|تومان|balance\s*sheet|income\s*statement|invoice|ledger)/i.test(sample)) {
        return "accounting";
    }
    if (/(?:ماده\s+[۰-۹0-9]|تبصره|قرارداد|الحاقیه|اصلاحیه|فسخ|داوری|خسارت|مسئولیت حقوقی|مبایعه‌نامه|\barticle\s+\d|\bclause\s+\d|agreement|amendment)/i.test(sample)) {
        return "legal";
    }
    if (/(?:صورتجلسه|هیئت‌مدیره|هیئت مدیره|سهام|گزارش مدیریتی|بودجه|شرکت|board\s*minutes|shareholder|corporate)/i.test(sample)) {
        return "corporate";
    }
    return "general";
}
const CLINICAL_RANGE_TEXT_RE = /^(?:[<>≤≥]\s*\d|\d+(?:\.\d+)?\s*(?:[-–—~]|تا|الی|\bto\b)\s*\d+(?:\.\d+)?|(?:کمتر\s*از|بیشتر\s*از|حداقل|حداکثر|زیر|بالای|less\s*than|greater\s*than|up\s*to|below|above|negative|normal)\s*(?:\(?\s*[<>≤≥]?\s*\d))/i;
function parseNumericWithUnit(rawText, hintContext = "") {
    if (!rawText) return null;
    const ascii = toAsciiDigitsOnly(rawText).replace(/\u2212|\u2013/g, "-").trim();
    // Ignore dates (1403/09/15, 2024-12-05) and clinical reference ranges (70 - 99, ۷۰ تا ۹۹, < 5.7, Up to 200)
    if (/^\d{4}[\/\-]\d{1,2}[\/\-]\d{1,2}$/.test(ascii)) return null;
    if (CLINICAL_RANGE_TEXT_RE.test(ascii)) return null;
    const isParenNegative = /^\(\s*(?:[\$€£])?\s*[0-9,٬.٫\s]+(?:\s*(?:ریال|تومان|دلار|یورو|میلیون|میلیارد|هزار|million|billion|thousand|USD|EUR|IRR|IRT|M|B|K))?\s*\)(?:\s|$)/i.test(ascii);
    const isTrailingNegative = /^[0-9,٬.٫]+\s*-(?:\s|$|ریال|تومان|دلار|یورو|USD|EUR|IRR|IRT)/i.test(ascii);
    const numMatch = ascii.match(/([-+]?\d[\d,٬]*(?:[.٫]\d+)?)/);
    if (!numMatch) return null;
    const cleaned = numMatch[1].replace(/[,٬]/g, "").replace(/٫/g, ".");
    let value = Number(cleaned);
    if (!Number.isFinite(value)) return null;
    if ((isParenNegative || isTrailingNegative) && value > 0) value = -value;
    const combined = `${ascii} ${toAsciiDigitsOnly(hintContext)}`;
    const hasCurrencyContext = /ریال|تومان|دلار|یورو|\bIRR\b|\bIRT\b|\bUSD\b|\bEUR\b|\$|€/i.test(combined);
    // Scale words: apply once from cell text OR from column/sheet financial scale headers (Persian + English)
    const cellHasBillion = /میلیارد|\bbillions?\b/i.test(ascii) || hasCurrencyContext && /(?:\$|€)\s*\d[\d,.]*\s*B\b|\d[\d,.]*\s*B\s*(?:USD|EUR)\b/i.test(ascii);
    const cellHasMillion = /میلیون|\bmillions?\b/i.test(ascii) || hasCurrencyContext && /(?:\$|€)\s*\d[\d,.]*\s*M\b|\d[\d,.]*\s*M\s*(?:USD|EUR)\b/i.test(ascii);
    const cellHasThousand = /هزار\s*(?:ریال|تومان|دلار|یورو)|\bthousands?\b/i.test(ascii) || hasCurrencyContext && /هزار(?:\s|$)/.test(ascii);
    const headerHasBillion = /(?:\(|به\s+)میلیارد\s*(?:ریال|تومان|دلار|یورو)?\)?|(?:in\s+billions|\(\$B\)|\(\s*billions?\s*(?:USD|EUR)?\s*\))/i.test(hintContext);
    const headerHasMillion = /(?:\(|به\s+)میلیون\s*(?:ریال|تومان|دلار|یورو)?\)?|(?:in\s+millions|\(\$M\)|\(\s*millions?\s*(?:USD|EUR)?\s*\))/i.test(hintContext);
    const headerHasThousand = /(?:\(|به\s+)هزار\s*(?:ریال|تومان|دلار|یورو)?\)?|(?:in\s+thousands|\(000s?\)|\(\$K\)|\(\s*thousands?\s*(?:USD|EUR)?\s*\))/i.test(hintContext);
    if (cellHasBillion || !cellHasMillion && !cellHasThousand && headerHasBillion) {
        value *= 1_000_000_000;
    } else if (cellHasMillion || !cellHasThousand && headerHasMillion) {
        value *= 1_000_000;
    } else if (cellHasThousand || headerHasThousand) {
        value *= 1_000;
    }
    value = roundExact(value);
    let currency;
    let unit;
    if (/ریال|\bIRR\b/i.test(combined)) {
        currency = "IRR";
        unit = "ریال";
    } else if (/تومان|\bIRT\b/i.test(combined)) {
        currency = "IRT";
        unit = "تومان";
    } else if (/دلار|\bUSD\b|\$/i.test(combined)) {
        currency = "USD";
        unit = "USD";
    } else if (/یورو|\bEUR\b|€/i.test(combined)) {
        currency = "EUR";
        unit = "EUR";
    }
    const medUnitMatch = combined.match(/(mL\/min\/1\.73m2|mg\/dL|g\/dL|g\/L|mEq\/L|µIU\/mL|uIU\/mL|mIU\/L|IU\/L|U\/L|ng\/mL|ng\/dL|pg\/mL|µg\/dL|ug\/dL|K\/µL|K\/uL|mmHg|mmol\/L|\bmcg\b|\bfL\b|\bbpm\b|\bmg\b|\bmL\b|%|٪|درصد)/i);
    if (medUnitMatch && (!currency || /%|٪|درصد/.test(ascii))) {
        const rawU = medUnitMatch[1];
        if (/%|٪|درصد/.test(ascii) || !currency) {
            unit = rawU === "٪" || rawU === "درصد" ? "%" : rawU;
            if (unit === "%") currency = undefined;
        }
    }
    return {
        value,
        unit,
        currency
    };
}
function roundExact(val) {
    if (!Number.isFinite(val)) return 0;
    // Avoid exceeding Number.MAX_SAFE_INTEGER (9e15) when multiplying multi-trillion Rial values
    if (Math.abs(val) >= 1e11) {
        const scaledLarge = Math.round(val * 100) / 100;
        return Object.is(scaledLarge, -0) ? 0 : scaledLarge;
    }
    const scaled = Math.round(val * 10000) / 10000;
    return Object.is(scaled, -0) ? 0 : scaled;
}
function extractTablesFromMarkdown(rawText, documentId, documentTitle, temporal) {
    const lines = rawText.split(/\r?\n/);
    const tables = [];
    let i = 0;
    let tableIdx = 0;
    while(i < lines.length){
        const trimmed = lines[i].trim();
        if (trimmed.startsWith("|") && (trimmed.match(/\|/g)?.length ?? 0) >= 2) {
            const start = i;
            const blockLines = [];
            while(i < lines.length && lines[i].trim().startsWith("|") && (lines[i].trim().match(/\|/g)?.length ?? 0) >= 2){
                blockLines.push(lines[i].trim());
                i += 1;
            }
            if (blockLines.length >= 2) {
                const splitRow = (line)=>line.replace(/^\|/, "").replace(/\|$/, "").split("|").map((c)=>c.trim());
                const seenHdr = new Map();
                const headers = splitRow(blockLines[0]).map((h, idx)=>{
                    const base = h || `ستون_${idx + 1}`;
                    const cnt = (seenHdr.get(base) ?? 0) + 1;
                    seenHdr.set(base, cnt);
                    return cnt === 1 ? base : `${base}_${cnt}`;
                });
                const hasDivider = blockLines.length >= 2 && /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(blockLines[1]);
                const dataLines = hasDivider ? blockLines.slice(2) : blockLines.slice(1);
                if (dataLines.length > 0) {
                    tableIdx += 1;
                    const rows = dataLines.map((ln)=>{
                        const cells = splitRow(ln);
                        const rec = {};
                        headers.forEach((h, cIdx)=>{
                            rec[h] = cells[cIdx] ?? "";
                        });
                        return rec;
                    });
                    const prevLine = start > 0 ? lines[start - 1].trim() : "";
                    const prevPrevLine = start > 1 ? lines[start - 2].trim() : "";
                    const nearbyTitle = /^#{1,4}\s+/.test(prevLine) ? prevLine.replace(/^#{1,4}\s+/, "") : prevLine && prevLine.length <= 120 && /^#{1,4}\s+/.test(prevPrevLine) ? `${prevPrevLine.replace(/^#{1,4}\s+/, "")} — ${prevLine}` : prevLine && prevLine.length <= 100 && !prevLine.startsWith("|") ? prevLine : `جدول ${tableIdx}`;
                    const sample = `${nearbyTitle} ${headers.join(" ")} ${rows.slice(0, 3).map((r)=>Object.values(r).join(" ")).join(" ")}`;
                    const currencyUnit = /میلیارد\s*ریال|میلیون\s*ریال|هزار\s*ریال|ریال|\bIRR\b/i.test(sample) ? "ریال" : /میلیارد\s*تومان|میلیون\s*تومان|هزار\s*تومان|تومان|\bIRT\b/i.test(sample) ? "تومان" : /دلار|\bUSD\b|\$/i.test(sample) ? "USD" : /یورو|\bEUR\b|€/i.test(sample) ? "EUR" : undefined;
                    tables.push({
                        id: `${documentId}-mdtbl-${tableIdx}`,
                        documentId,
                        documentTitle,
                        sheetName: nearbyTitle,
                        headers,
                        rows,
                        rowCount: rows.length,
                        currencyUnit,
                        jalaliDate: temporal?.jalaliDate,
                        isoDate: temporal?.isoDate
                    });
                }
            }
            continue;
        }
        i += 1;
    }
    return tables;
}
const TOTAL_SUMMARY_ROW_RE = /^(?:جمع\s*کل|جمع\s*نهایی|جمع\s*بخش|جمع\s*فصل|جمع\s*دوره|جمع\s*فروش|جمع\s*هزینه|جمع\s*درآمد|جمع|مجموع|مانده\s*کل|خالص\s*قابل\s*پرداخت|قابل\s*پرداخت|total|grand\s*total|subtotal|net\s*total)(?:$|\s*[:–—-]|\s+(?:فصل|سال|کل|دوره|فروش|هزینه|درآمد|مالی|q[1-4]|sales|revenue|expenses?|cost|amount|payable|net))/i;
const ID_COL_RE = /^(?:ردیف|شماره|شماره\s*فاکتور(?:\s*فروش)?|شماره\s*سند(?:\s*حسابداری)?|شماره\s*قرارداد|کد\s*ملی|کد\s*حساب|کد|شناسه|invoice\s*(?:no\.?|number|id)|account\s*(?:code|id)|doc(?:ument)?\s*(?:no\.?|id)|id|no\.?|code|row|#)$/i;
const DATE_COL_RE = /(?:تاریخ|date|ماه|دوره|فصل)/i;
const UNIT_COL_RE = /^(?:واحد|واحد\s*اندازه‌گیری|ارز|واحد\s*پول|unit|currency)$/i;
const REF_RANGE_COL_RE = /(?:بازه\s*مرجع|محدوده\s*مرجع|حد\s*طبیعی|دامنه\s*نرمال|محدوده\s*طبیعی|مقدار\s*نرمال|نرمال|reference|ref\.?\s*range|normal\s*range|^range$)/i;
const GENERIC_VALUE_HEADER_RE = /^(?:مقدار|مقدار\s*ثبت‌شده|مقدار\s*ثبت\s*شده|مقدار\s*اندازه‌گیری|نتیجه\s*آزمایش|نتیجه|عدد|مبلغ|مبلغ\s*کل|مبلغ\s*خالص|value|result|patient\s*result|lab\s*value|measured\s*value|reading|amount|net\s*amount|total\s*amount)$/i;
const STANDALONE_NUMERIC_CELL_RE = /^\s*(?:\(\s*)?(?:[-+]?\s*)?(?:[\$€£]\s*)?\d[\d,٬]*(?:[.٫]\d+)?(?:\s*[-])?(?:\s*(?:%|٪|ریال|تومان|دلار|یورو|میلیون|میلیارد|هزار|USD|EUR|IRR|IRT|M|B|K|million|billion|thousand|mg\/dL|g\/dL|IU\/L|mL|mg|mcg))*\s*(?:\))?\s*$/i;
function extractFactsFromDocument(params) {
    const { documentId, documentTitle, chunks, tables, temporal } = params;
    const maxFacts = params.maxFacts ?? 25_000;
    const facts = [];
    const seenProse = new Set();
    let seq = 0;
    const appendFact = (fact)=>{
        if (facts.length >= maxFacts) return;
        seq += 1;
        facts.push({
            id: `${documentId}-fact-${seq}`,
            ...fact
        });
    };
    // 1. Extract facts from ALL structured table rows (100% lossless per row — never value-deduped!)
    for (const table of tables){
        const dateCol = table.headers.find((h)=>DATE_COL_RE.test(h));
        const unitCol = table.headers.find((h)=>UNIT_COL_RE.test(h.trim()));
        const isMostlyNumericCol = (col)=>{
            let nonEmpty = 0;
            let numeric = 0;
            const sampleCap = Math.min(table.rows.length, 12);
            for(let i = 0; i < sampleCap; i += 1){
                const v = String(table.rows[i]?.[col] ?? "").trim();
                if (!v) continue;
                nonEmpty += 1;
                const asciiCell = toAsciiDigitsOnly(v).replace(/\u2212|\u2013/g, "-");
                if (STANDALONE_NUMERIC_CELL_RE.test(asciiCell) && parseNumericWithUnit(v, col)) {
                    numeric += 1;
                }
            }
            return nonEmpty > 0 && numeric / nonEmpty >= 0.6;
        };
        const labelCol = table.headers.find((h)=>!ID_COL_RE.test(h.trim()) && h !== dateCol && h !== unitCol && !REF_RANGE_COL_RE.test(h) && !isMostlyNumericCol(h));
        for(let rIdx = 0; rIdx < table.rows.length; rIdx += 1){
            const row = table.rows[rIdx];
            const entityLabel = labelCol ? String(row[labelCol] ?? "").trim() : dateCol ? String(row[dateCol] ?? "").trim() : "";
            if (entityLabel && TOTAL_SUMMARY_ROW_RE.test(entityLabel)) continue;
            if (Object.values(row).some((v)=>TOTAL_SUMMARY_ROW_RE.test(String(v).trim()))) {
                continue;
            }
            const rowTemporal = dateCol ? extractTemporalInfo(row[dateCol] ?? "") : {};
            const effectiveJalali = rowTemporal.jalaliDate ?? table.jalaliDate ?? temporal?.jalaliDate;
            const effectiveIso = rowTemporal.isoDate ?? table.isoDate ?? temporal?.isoDate;
            const effectivePeriod = rowTemporal.fiscalPeriod ?? temporal?.fiscalPeriod;
            const rowUnitHint = unitCol ? String(row[unitCol] ?? "").trim() : "";
            const descriptorParts = [];
            if (entityLabel) descriptorParts.push(entityLabel);
            for (const h of table.headers){
                if (h === labelCol || h === dateCol || h === unitCol || ID_COL_RE.test(h.trim()) || REF_RANGE_COL_RE.test(h)) {
                    continue;
                }
                const v = String(row[h] ?? "").trim();
                if (v && !parseNumericWithUnit(v, h) && v.length <= 60) {
                    descriptorParts.push(v);
                }
            }
            const combinedEntity = descriptorParts.join(" · ").slice(0, 180) || table.sheetName;
            for (const header of table.headers){
                if (header === labelCol || header === dateCol || header === unitCol) continue;
                if (ID_COL_RE.test(header.trim())) continue;
                if (REF_RANGE_COL_RE.test(header)) continue;
                const cellVal = String(row[header] ?? "").trim();
                if (!cellVal) continue;
                const hint = [
                    header,
                    rowUnitHint,
                    rowUnitHint ? "" : table.currencyUnit ?? "",
                    table.sheetName ?? ""
                ].filter(Boolean).join(" ");
                const parsed = parseNumericWithUnit(cellVal, hint);
                if (!parsed) continue;
                const strippedHeader = header.replace(/\([^)]*\)/g, " ").replace(/(?:^|\s)(?:به|in)\s+(?:ریال|تومان|دلار|یورو|میلیون|میلیارد|هزار|USD|EUR|IRR|IRT|millions?|billions?|thousands?)\b/gi, " ").replace(/\s+/g, " ").trim();
                const effectiveMetric = GENERIC_VALUE_HEADER_RE.test(strippedHeader) && entityLabel ? `${entityLabel} (${header.trim()})` : header;
                appendFact({
                    documentId,
                    documentTitle,
                    metric: effectiveMetric.slice(0, 180),
                    entity: combinedEntity,
                    numericValue: parsed.value,
                    rawValueText: rowUnitHint ? `${cellVal} ${rowUnitHint}`.slice(0, 160) : cellVal.slice(0, 160),
                    unit: parsed.unit ?? (rowUnitHint || undefined),
                    currency: parsed.currency,
                    jalaliDate: effectiveJalali,
                    isoDate: effectiveIso,
                    fiscalPeriod: effectivePeriod,
                    confidence: 0.96
                });
            }
        }
    }
    // 2. Extract structured key:value / metric=value facts from narrative prose chunks
    const proseLineRe = /^[\s•\-–*]*([^\n:|]{2,64}?)(?:\s*[:=]\s*|\s+(?:برابر|معادل|به\s*مبلغ|به\s*میزان)\s+)([^\n]{1,84})$/;
    for (const chunk of chunks){
        if (chunk.isTable) continue;
        const chunkTemporal = extractTemporalInfo(chunk.text);
        const effectiveJalali = chunkTemporal.jalaliDate ?? temporal?.jalaliDate;
        const effectiveIso = chunkTemporal.isoDate ?? temporal?.isoDate;
        const effectivePeriod = chunkTemporal.fiscalPeriod ?? temporal?.fiscalPeriod;
        const lines = chunk.text.split(/\r?\n/);
        for(let lIdx = 0; lIdx < lines.length; lIdx += 1){
            const m = lines[lIdx].trim().match(proseLineRe);
            if (!m) continue;
            const metric = m[1].trim();
            const rawVal = m[2].trim();
            if (/^(?:تاریخ|شماره\s*سند|شماره\s*فاکتور|کد\s*ملی|تلفن|شماره\s*قرارداد|صفحه|date|invoice\s*no|page)/i.test(metric)) {
                continue;
            }
            const parsed = parseNumericWithUnit(rawVal, `${metric} ${chunk.section} ${documentTitle}`);
            if (!parsed) continue;
            const proseKey = `${chunk.id}|${lIdx}|${metric}|${parsed.value}`;
            if (seenProse.has(proseKey)) continue;
            seenProse.add(proseKey);
            appendFact({
                documentId,
                documentTitle,
                chunkId: chunk.id,
                metric: metric.slice(0, 180),
                entity: chunk.section.slice(0, 180),
                numericValue: parsed.value,
                rawValueText: rawVal.slice(0, 160),
                unit: parsed.unit,
                currency: parsed.currency,
                jalaliDate: effectiveJalali,
                isoDate: effectiveIso,
                fiscalPeriod: effectivePeriod,
                confidence: 0.85
            });
        }
    }
    return facts;
}
function detectMathIntent(query) {
    // Strip non-math Persian compound nouns ("جمع‌بندی", "جمع‌آوری") before testing for "جمع"
    const sanitized = query.replace(/جمع[\s\u200c]*(?:بندی|آوری|اوری)/g, "خلاصه");
    if (/(?:تعداد\s*(?:کل|ردیف|فاکتور|سند|موارد|بیماران|قرارداد)|چند\s*(?:فاکتور|ردیف|مورد|تراکنش|آزمایش)|\bcount\b|how\s+many\s+(?:invoices?|rows?|records?|items?|patients?|transactions?|contracts?))/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "count"
        };
    }
    if (/(?:درصد\s*تغییر|چند\s*درصد\s*(?:رشد|کاهش|افزایش|افت)|رشد\s*درصدی|تغییر\s*درصدی|درصد\s*رشد|روند\s*تغییر|percentage\s*change|percent\s*change|%\s*change|growth\s*rate)/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "pct_change"
        };
    }
    if (/(?:تراز|مانده\s*(?:حساب|خالص|نهایی)|سود\s*خالص|اختلاف\s*(?:بدهکار|درآمد)|\bnet\s*(?:balance|profit|income|cash\s*flow)\b|\bdebit\s*(?:vs\.?|minus|and)\s*credit\b)/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "balance"
        };
    }
    if (/(?:جمع\s*کل|مجموع|جمع\s*بزن|چقدر\s*شد|جمع\s+[^\s]{2,}|کل\s+(?:فروش|درآمد|هزینه|مبلغ|بدهی|پرداختی|فاکتور)|\bsum\b|\btotal\b)/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "sum"
        };
    }
    if (/(?:میانگین|متوسط|\baverage\b|\bmean\b|\bavg\b)/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "avg"
        };
    }
    if (/(?:بیشترین|حداکثر|بالاترین|\bmax\b|\bmaximum\b)/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "max"
        };
    }
    if (/(?:کمترین|حداقل|پایین‌ترین|\bmin\b|\bminimum\b)/i.test(sanitized)) {
        return {
            needsMath: true,
            operation: "min"
        };
    }
    return {
        needsMath: false
    };
}
function extractPostMathModifiers(query) {
    const ascii = toAsciiDigitsOnly(query);
    const found = [];
    const subRe = /(?:منهای|با\s*کسر|پس\s*از\s*کسر|کسر|\bless\b|\bminus\b|after\s*(?:deducting|a)?\s*(?:discount\s*of)?)\s*(\d+(?:\.\d+)?)\s*(?:%|٪|درصد)\s*(مالیات|ارزش\s*افزوده|تخفیف|کارمزد|کسورات|discount|tax|vat|fee)?/gi;
    let m;
    while((m = subRe.exec(ascii)) !== null){
        const pct = Number(m[1]);
        if (Number.isFinite(pct) && pct > 0 && pct <= 100) {
            found.push({
                index: m.index,
                mod: {
                    kind: "subtract_pct",
                    percent: pct,
                    label: m[2]?.trim() ? `کسر ${pct}% ${m[2].trim()}` : `کسر ${pct}%`
                }
            });
        }
    }
    const addRe = /(?:به\s*اضافه|با\s*احتساب|و\s*احتساب|به\s*علاوه|بعلاوه|\bplus\b|\bincluding\b|\badd\b|\+)\s*(\d+(?:\.\d+)?)\s*(?:%|٪|درصد)\s*(مالیات(?:\s*بر\s*ارزش\s*افزوده)?|ارزش\s*افزوده|جریمه|کارمزد|سود|vat|tax|fee|penalty)?/gi;
    while((m = addRe.exec(ascii)) !== null){
        const pct = Number(m[1]);
        if (Number.isFinite(pct) && pct > 0 && pct <= 100) {
            found.push({
                index: m.index,
                mod: {
                    kind: "add_pct",
                    percent: pct,
                    label: m[2]?.trim() ? `افزودن ${pct}% ${m[2].trim()}` : `افزودن ${pct}%`
                }
            });
        }
    }
    found.sort((a, b)=>a.index - b.index);
    return found.map((f)=>f.mod);
}
function extractPostMathModifier(query) {
    return extractPostMathModifiers(query)[0];
}
const SINGLE_LETTER_ENTITY_RE = /(شرکت|بیمار|شعبه|فاز|گروه|واحد|بخش|پروژه|طرف|company|branch|phase|group|patient|unit|client)\s+([\p{L}\p{N}])(?=$|[\s،؛.؟!()\-:·])/giu;
function tokenizeSimple(text) {
    const ascii = toAsciiDigitsOnly(text);
    const baseTokens = (ascii.match(/[\p{L}\p{N}]+/gu) ?? []).map((t)=>t.toLowerCase()).filter((t)=>t.length >= 2);
    // Preserve single-letter entity qualifiers (`شرکت ب`, `فاز A`, `بیمار ج`) as atomic compound tokens
    const compounds = [];
    let m;
    SINGLE_LETTER_ENTITY_RE.lastIndex = 0;
    while((m = SINGLE_LETTER_ENTITY_RE.exec(ascii)) !== null){
        compounds.push(`${m[1].toLowerCase()}_${m[2].toLowerCase()}`);
    }
    return Array.from(new Set([
        ...baseTokens,
        ...compounds
    ]));
}
const MATH_STOPWORDS = new Set([
    "جمع",
    "کل",
    "مجموع",
    "میانگین",
    "متوسط",
    "تعداد",
    "بیشترین",
    "کمترین",
    "حداکثر",
    "حداقل",
    "درصد",
    "تغییر",
    "رشد",
    "افت",
    "چند",
    "چقدر",
    "است",
    "هست",
    "بود",
    "باشد",
    "های",
    "برای",
    "در",
    "از",
    "به",
    "با",
    "تا",
    "این",
    "آن",
    "همه",
    "تمام",
    "تراز",
    "مانده",
    "سال",
    "ماه",
    "منهای",
    "کسر",
    "احتساب",
    "اضافه",
    "مالیات",
    "تخفیف",
    "ارزش",
    "افزوده",
    "ریال",
    "تومان",
    "بهار",
    "تابستان",
    "پاییز",
    "پائیز",
    "زمستان",
    "فصل",
    "سه‌ماهه",
    "سه",
    "ماهه",
    "حساب",
    "خالص",
    "نهایی",
    "پس",
    "میشود",
    "شود",
    "sum",
    "total",
    "avg",
    "average",
    "count",
    "min",
    "max",
    "the",
    "and",
    "for",
    "all",
    "less",
    "plus",
    "minus",
    "discount",
    "tax",
    "vat",
    "net",
    "balance",
    "in",
    "of",
    "from",
    "to"
]);
function isWithinDateRange(isoDate, range) {
    if (!range || !range.startIso && !range.endIso) return true;
    if (!isoDate) return false;
    if (range.startIso && isoDate < range.startIso) return false;
    if (range.endIso && isoDate > range.endIso) return false;
    return true;
}
function formatNumberClean(val) {
    const rounded = Math.abs(val) >= 1000 ? Math.round(val * 100) / 100 : Math.round(val * 10000) / 10000;
    return rounded.toLocaleString("en-US");
}
function detectRequestedCurrency(query) {
    const hasUsd = /دلار|\bUSD\b|\$/i.test(query);
    const hasEur = /یورو|\bEUR\b|€/i.test(query);
    const hasIrr = /ریال|\bIRR\b/i.test(query);
    const hasIrt = /تومان|\bIRT\b/i.test(query);
    const count = [
        hasUsd,
        hasEur,
        hasIrr || hasIrt
    ].filter(Boolean).length;
    if (count !== 1) return undefined;
    if (hasUsd) return "USD";
    if (hasEur) return "EUR";
    if (hasIrr || hasIrt) return "IRAN_CURRENCY";
    return undefined;
}
function detectRequestedIranUnit(query) {
    const explicitIrr = /(?:به|بر\s*حسب|برحسب|واحد)\s*ریال|\bin\s+(?:IRR|rials?)\b/i.test(query);
    const explicitIrt = /(?:به|بر\s*حسب|برحسب|واحد)\s*تومان|\bin\s+(?:IRT|tomans?)\b/i.test(query);
    if (explicitIrr && !explicitIrt) return "IRR";
    if (explicitIrt && !explicitIrr) return "IRT";
    const hasIrr = /ریال|\bIRR\b/i.test(query);
    const hasIrt = /تومان|\bIRT\b/i.test(query);
    if (hasIrr && !hasIrt) return "IRR";
    if (hasIrt && !hasIrr) return "IRT";
    return undefined;
}
function resolveChronologicalIso(fact) {
    if (fact.isoDate) return fact.isoDate;
    if (fact.jalaliDate) {
        const parsed = extractTemporalInfo(fact.jalaliDate);
        if (parsed.isoDate) return parsed.isoDate;
    }
    return "";
}
function executeDeterministicMath(params) {
    const readyDocs = params.docs.filter((d)=>d.status === "ready" && !d.deletedAt);
    if (readyDocs.length === 0) return [];
    const detected = detectMathIntent(params.query);
    const operation = params.operation ?? detected.operation;
    if (!operation) return [];
    const dateRange = params.dateRange ?? extractQueryDateRange(params.query);
    const postModifiers = extractPostMathModifiers(params.query);
    const requestedCurGroup = detectRequestedCurrency(params.query);
    const requestedIranUnit = detectRequestedIranUnit(params.query);
    const cleanedQueryForTerms = toAsciiDigitsOnly(params.query).replace(/\b(?:1[34]|19|20)\d{2}(?:[\/\-]\d{1,2}[\/\-]\d{1,2})?\b/g, " ").replace(/\d+(?:\.\d+)?\s*(?:%|٪|درصد)/g, " ");
    const queryTerms = tokenizeSimple(cleanedQueryForTerms).filter((t)=>!MATH_STOPWORDS.has(t) && !Object.keys(JALALI_MONTH_NAMES).includes(t) && !Object.keys(ENGLISH_MONTH_NAMES).includes(t));
    let totalTruncatedRows = 0;
    const allFacts = [];
    for (const doc of readyDocs){
        const temporal = {
            jalaliDate: doc.jalaliDate,
            isoDate: doc.isoDate,
            fiscalPeriod: doc.fiscalPeriod
        };
        const hasTables = Boolean(doc.extractedTables && doc.extractedTables.length > 0);
        if (hasTables) {
            for (const tbl of doc.extractedTables){
                if (tbl.truncatedRows && tbl.truncatedRows > 0) {
                    totalTruncatedRows += tbl.truncatedRows;
                }
            }
            const tableFacts = extractFactsFromDocument({
                documentId: doc.id,
                documentTitle: doc.title,
                chunks: [],
                tables: doc.extractedTables,
                temporal,
                maxFacts: 25_000
            });
            allFacts.push(...tableFacts);
            const proseFacts = (doc.extractedFacts ?? []).filter((f)=>Boolean(f.chunkId));
            if (proseFacts.length > 0) {
                allFacts.push(...proseFacts);
            } else {
                const derivedProse = extractFactsFromDocument({
                    documentId: doc.id,
                    documentTitle: doc.title,
                    chunks: doc.chunks,
                    tables: [],
                    temporal
                });
                allFacts.push(...derivedProse);
            }
        } else if (doc.extractedFacts && doc.extractedFacts.length > 0) {
            allFacts.push(...doc.extractedFacts);
        } else {
            const rawCombined = doc.chunks.map((c)=>c.text).join("\n\n");
            const tables = extractTablesFromMarkdown(rawCombined, doc.id, doc.title, temporal);
            const onFly = extractFactsFromDocument({
                documentId: doc.id,
                documentTitle: doc.title,
                chunks: doc.chunks,
                tables,
                temporal,
                maxFacts: 25_000
            });
            allFacts.push(...onFly);
        }
    }
    if (allFacts.length === 0) return [];
    const inRangeFacts = allFacts.filter((f)=>isWithinDateRange(f.isoDate, dateRange));
    if (inRangeFacts.length === 0) return [];
    const truncationNotice = totalTruncatedRows > 0 ? `هشدار: ${totalTruncatedRows.toLocaleString("en-US")} ردیف مازاد بر سقف جدول هنگام پارس کوتاه شده و در این محاسبه لحاظ نشده است.` : undefined;
    const isMonetaryAggregateQuery = (operation === "sum" || operation === "avg" || operation === "balance") && /(?:مبلغ|فروش|درآمد|هزینه|فاکتور|صورت‌وضعیت|صورت\s*وضعیت|بدهی|پرداخت(?:ی|ها)?|قسط|اقساط|اجاره|حقوق|حق‌الزحمه|حق\s*الزحمه|کارمزد|مالیات|سود|زیان|ریال|تومان|دلار|یورو|تراز|مانده|sales|revenue|expense|cost|invoice|amount|profit|income|balance|payment|installment|fee|salary|rent|tax)/i.test(params.query);
    // Score each fact separately on metric match vs entity/document match
    const scoredFacts = inRangeFacts.map((fact)=>{
        const metricTokens = tokenizeSimple(fact.metric);
        const titleTokens = new Set(tokenizeSimple(fact.documentTitle));
        const entityTokens = tokenizeSimple(`${fact.entity ?? ""} ${fact.documentTitle} ${fact.fiscalPeriod ?? ""}`);
        const isProseFact = (fact.confidence ?? 0.96) < 0.9;
        let metricScore = 0;
        let entityScore = 0;
        for (const q of queryTerms){
            const matchesMetric = metricTokens.some((m)=>m === q || q.length >= 3 && m.includes(q));
            const isTitleEchoOnly = isProseFact && titleTokens.has(q);
            if (matchesMetric && !isTitleEchoOnly) {
                metricScore += 3;
            } else if (entityTokens.some((e)=>e === q || q.length >= 3 && !q.includes("_") && e.includes(q))) {
                entityScore += q.includes("_") ? 3.5 : 1.8;
            }
        }
        const currencyBonus = isMonetaryAggregateQuery && metricScore > 0 ? fact.currency ? 2.8 : fact.unit === "%" ? -2.5 : 0 : 0;
        return {
            fact,
            metricScore,
            entityScore,
            score: Math.max(0, metricScore + entityScore + currencyBonus)
        };
    });
    // Special handling for `balance` (بدهکار vs بستانکار OR درآمد vs هزینه) WITH entity isolation
    if (operation === "balance") {
        let balanceScored = scoredFacts;
        const maxBalEntity = Math.max(0, ...balanceScored.map((s)=>s.entityScore));
        if (maxBalEntity >= 1.8) {
            const entityMatched = balanceScored.filter((s)=>s.entityScore >= maxBalEntity * 0.85);
            const hasBothSides = entityMatched.some((s)=>/بستانکار|درآمد|فروش|واریز|credit|revenue|income/i.test(s.fact.metric)) && entityMatched.some((s)=>/بدهکار|هزینه|برداشت|پرداخت|debit|expense|cost/i.test(s.fact.metric));
            if (hasBothSides) {
                balanceScored = entityMatched;
            }
        }
        const creditCandidates = balanceScored.map((s)=>s.fact).filter((f)=>/بستانکار|درآمد|فروش|واریز|credit|revenue|income/i.test(f.metric));
        const debitCandidates = balanceScored.map((s)=>s.fact).filter((f)=>/بدهکار|هزینه|برداشت|پرداخت|debit|expense|cost/i.test(f.metric));
        if (creditCandidates.length > 0 && debitCandidates.length > 0) {
            const allBal = [
                ...creditCandidates,
                ...debitCandidates
            ];
            const targetGroup = requestedCurGroup ? requestedCurGroup === "IRAN_CURRENCY" ? "IRAN_CURRENCY" : `CUR:${requestedCurGroup}` : getDominantUnitGroup(allBal);
            const excludedCount = allBal.filter((f)=>getUnitGroup(f) !== targetGroup).length;
            const creditFacts = creditCandidates.filter((f)=>getUnitGroup(f) === targetGroup);
            const debitFacts = debitCandidates.filter((f)=>getUnitGroup(f) === targetGroup);
            if (creditFacts.length > 0 && debitFacts.length > 0) {
                const unified = unifyCurrencies([
                    ...creditFacts,
                    ...debitFacts
                ], requestedIranUnit);
                const creditSum = roundExact(creditFacts.reduce((acc, f)=>acc + (unified.valueMap.get(f.id) ?? f.numericValue), 0));
                const debitSum = roundExact(debitFacts.reduce((acc, f)=>acc + (unified.valueMap.get(f.id) ?? f.numericValue), 0));
                let net = roundExact(creditSum - debitSum);
                let formulaSummary = `(${formatNumberClean(creditSum)}) - (${formatNumberClean(debitSum)}) = ${formatNumberClean(net)}`;
                if (postModifiers.length > 0) {
                    const applied = applyPostModifiersSequential(net, postModifiers);
                    net = applied.finalValue;
                    formulaSummary = `${formulaSummary} ← ${applied.stepsLabel}: ${formatNumberClean(net)}`;
                }
                const warnings = [
                    unified.warning,
                    excludedCount > 0 ? `${excludedCount} رکورد با ارز/واحد ناهمگن از محاسبه تراز کنار گذاشته شد تا ارزهای ناسازگار با هم جمع نشوند.` : undefined,
                    truncationNotice
                ].filter(Boolean).join(" ");
                return [
                    {
                        operation: "balance",
                        metricLabel: "تراز / مانده خالص (بستانکار/درآمد منهای بدهکار/هزینه)",
                        resultValue: net,
                        formattedValue: `${formatNumberClean(net)}${unified.unit ? ` ${unified.unit}` : ""}`,
                        unit: unified.unit,
                        currency: unified.currency,
                        matchedCount: creditFacts.length + debitFacts.length,
                        totalScanned: allFacts.length,
                        formulaSummary,
                        currencyWarning: warnings || undefined,
                        breakdown: [
                            ...creditFacts,
                            ...debitFacts
                        ].slice(0, 15).map((f)=>({
                                label: `${f.metric}${f.entity ? ` · ${f.entity}` : ""}`,
                                value: unified.valueMap.get(f.id) ?? f.numericValue,
                                rawText: f.rawValueText,
                                unit: unified.unit ?? f.unit,
                                currency: unified.currency ?? f.currency,
                                documentTitle: f.documentTitle,
                                jalaliDate: f.jalaliDate
                            }))
                    }
                ];
            }
        }
    }
    let matched = scoredFacts.filter((s)=>queryTerms.length > 0 ? s.score >= 1.8 : true).sort((a, b)=>b.score - a.score);
    if (matched.length === 0) return [];
    // Never mix metric-matched facts (e.g. installment payments) with entity-only facts (e.g. contract ceiling)
    const metricMatched = matched.filter((m)=>m.metricScore > 0);
    if (metricMatched.length > 0) {
        matched = metricMatched;
    }
    // In financial sum/avg queries, never let a legal percentage clause (%) hijack monetary rows
    if (isMonetaryAggregateQuery) {
        const monetaryOnly = matched.filter((m)=>Boolean(m.fact.currency) && m.metricScore > 0);
        if (monetaryOnly.length > 0) {
            matched = monetaryOnly;
        }
    }
    // Entity Isolation: activate even for single-token proper names (`سپهر`, `Alpha`) or single-letter entities (`شرکت_ب`)
    const top = matched[0];
    const topScore = top.score;
    const hasStrongEntityFilter = top.entityScore >= 1.8 && matched.some((m)=>m.metricScore >= top.metricScore * 0.8 && m.entityScore < top.entityScore);
    const threshold = hasStrongEntityFilter ? topScore * 0.92 : topScore >= 3 ? Math.max(2.5, topScore * 0.58) : 0;
    let selectedFacts = matched.filter((m)=>m.score >= threshold).map((m)=>m.fact);
    // Guard against mixing incompatible units/currencies while selecting dominant majority unit group
    const primaryUnitGroup = requestedCurGroup ? requestedCurGroup === "IRAN_CURRENCY" ? "IRAN_CURRENCY" : `CUR:${requestedCurGroup}` : getDominantUnitGroup(selectedFacts);
    const excludedIncompatible = selectedFacts.filter((f)=>getUnitGroup(f) !== primaryUnitGroup).length;
    selectedFacts = selectedFacts.filter((f)=>getUnitGroup(f) === primaryUnitGroup);
    if (selectedFacts.length === 0) return [];
    const unified = unifyCurrencies(selectedFacts, requestedIranUnit);
    const values = selectedFacts.map((f)=>({
            fact: f,
            val: unified.valueMap.get(f.id) ?? f.numericValue
        }));
    const metricLabel = selectedFacts[0].metric;
    let resultValue = 0;
    let formulaSummary = "";
    let resultUnit = unified.unit ?? selectedFacts[0].unit;
    if (operation === "sum") {
        resultValue = roundExact(values.reduce((acc, v)=>acc + v.val, 0));
        formulaSummary = `جمع دقیق ${values.length} ردیف/مقدار همسان = ${formatNumberClean(resultValue)}`;
        if (postModifiers.length > 0) {
            const baseVal = resultValue;
            const applied = applyPostModifiersSequential(baseVal, postModifiers);
            resultValue = applied.finalValue;
            formulaSummary = `جمع پایه ${values.length} ردیف (${formatNumberClean(baseVal)}) ← ${applied.stepsLabel} = ${formatNumberClean(resultValue)}`;
        }
    } else if (operation === "avg") {
        const sum = roundExact(values.reduce((acc, v)=>acc + v.val, 0));
        resultValue = roundExact(sum / values.length);
        formulaSummary = `${formatNumberClean(sum)} ÷ ${values.length} = ${formatNumberClean(resultValue)}`;
        if (postModifiers.length > 0) {
            const applied = applyPostModifiersSequential(resultValue, postModifiers);
            resultValue = applied.finalValue;
            formulaSummary = `${formulaSummary} ← ${applied.stepsLabel} = ${formatNumberClean(resultValue)}`;
        }
    } else if (operation === "count") {
        resultValue = values.length;
        resultUnit = "مورد";
        formulaSummary = `شمارش دقیق ${values.length} رکورد منطبق از کل ${allFacts.length} فکت`;
    } else if (operation === "min") {
        const best = values.reduce((a, b)=>b.val < a.val ? b : a);
        resultValue = roundExact(best.val);
        formulaSummary = `کمترین مقدار در میان ${values.length} رکورد (${best.fact.entity ?? best.fact.documentTitle})`;
    } else if (operation === "max") {
        const best = values.reduce((a, b)=>b.val > a.val ? b : a);
        resultValue = roundExact(best.val);
        formulaSummary = `بیشترین مقدار در میان ${values.length} رکورد (${best.fact.entity ?? best.fact.documentTitle})`;
    } else if (operation === "pct_change") {
        const chronological = [
            ...values
        ].sort((a, b)=>resolveChronologicalIso(a.fact).localeCompare(resolveChronologicalIso(b.fact)));
        if (chronological.length < 2 || chronological[0].val === 0) {
            return [];
        }
        const first = chronological[0];
        const last = chronological[chronological.length - 1];
        resultValue = roundExact((last.val - first.val) / Math.abs(first.val) * 100);
        resultUnit = "%";
        formulaSummary = `((${formatNumberClean(last.val)} - ${formatNumberClean(first.val)}) ÷ ${formatNumberClean(Math.abs(first.val))}) × 100 = ${formatNumberClean(resultValue)}%`;
    }
    const warnings = [
        unified.warning,
        excludedIncompatible > 0 ? `${excludedIncompatible} رکورد با واحد/ارز ناسازگار (مانند ارز خارجی یا درصد) از جمع کنار گذاشته شد.` : undefined,
        truncationNotice
    ].filter(Boolean).join(" ");
    const breakdown = values.slice(0, 15).map((v)=>({
            label: `${v.fact.metric}${v.fact.entity ? ` · ${v.fact.entity}` : ""}`,
            value: v.val,
            rawText: v.fact.rawValueText,
            unit: unified.unit ?? v.fact.unit,
            currency: unified.currency ?? v.fact.currency,
            documentTitle: v.fact.documentTitle,
            jalaliDate: v.fact.jalaliDate
        }));
    return [
        {
            operation,
            metricLabel,
            resultValue,
            formattedValue: `${formatNumberClean(resultValue)}${resultUnit ? ` ${resultUnit}` : ""}`,
            unit: resultUnit,
            currency: unified.currency,
            matchedCount: values.length,
            totalScanned: allFacts.length,
            formulaSummary,
            currencyWarning: warnings || undefined,
            breakdown
        }
    ];
}
function applyPostModifier(baseValue, modifier) {
    const factor = modifier.percent / 100;
    return modifier.kind === "subtract_pct" ? roundExact(baseValue * (1 - factor)) : roundExact(baseValue * (1 + factor));
}
function applyPostModifiersSequential(baseValue, modifiers) {
    let current = baseValue;
    const labels = [];
    for (const mod of modifiers){
        current = applyPostModifier(current, mod);
        labels.push(`پس از ${mod.label}`);
    }
    return {
        finalValue: current,
        stepsLabel: labels.join(" ← ")
    };
}
function getUnitGroup(fact) {
    if (fact.currency === "IRR" || fact.currency === "IRT") return "IRAN_CURRENCY";
    if (fact.currency) return `CUR:${fact.currency}`;
    if (fact.unit) return `UNIT:${fact.unit.toLowerCase()}`;
    return "PLAIN";
}
function getDominantUnitGroup(facts) {
    const counts = new Map();
    for (const f of facts){
        const g = getUnitGroup(f);
        counts.set(g, (counts.get(g) ?? 0) + 1);
    }
    let bestGroup = "PLAIN";
    let bestCount = -1;
    for (const [g, c] of counts.entries()){
        if (c > bestCount) {
            bestGroup = g;
            bestCount = c;
        }
    }
    return bestGroup;
}
function unifyCurrencies(facts, preferredIranUnit) {
    const valueMap = new Map();
    const hasIrr = facts.some((f)=>f.currency === "IRR");
    const hasIrt = facts.some((f)=>f.currency === "IRT");
    if (hasIrr && hasIrt) {
        if (preferredIranUnit === "IRT") {
            for (const f of facts){
                const converted = f.currency === "IRR" ? roundExact(f.numericValue / 10) : f.numericValue;
                valueMap.set(f.id, converted);
            }
            return {
                valueMap,
                currency: "IRT",
                unit: "تومان",
                warning: "ترکیب «ریال» و «تومان» در اسناد شناسایی شد؛ تمام مبالغ طبق درخواست شما با نسبت ۱۰ ریال = ۱ تومان به «تومان» هم‌واحد شدند."
            };
        }
        for (const f of facts){
            const converted = f.currency === "IRT" ? roundExact(f.numericValue * 10) : f.numericValue;
            valueMap.set(f.id, converted);
        }
        return {
            valueMap,
            currency: "IRR",
            unit: "ریال",
            warning: "ترکیب «ریال» و «تومان» در اسناد شناسایی شد؛ تمام مبالغ برای جلوگیری از خطای ۱۰ برابری با نسبت ۱ تومان = ۱۰ ریال هم‌واحد شدند."
        };
    }
    if (hasIrt && !hasIrr && preferredIranUnit === "IRR") {
        for (const f of facts){
            valueMap.set(f.id, roundExact(f.numericValue * 10));
        }
        return {
            valueMap,
            currency: "IRR",
            unit: "ریال",
            warning: "مبالغ اسناد بر حسب «تومان» ثبت شده بودند و طبق درخواست شما با نسبت ۱ تومان = ۱۰ ریال به «ریال» تبدیل شدند."
        };
    }
    if (hasIrr && !hasIrt && preferredIranUnit === "IRT") {
        for (const f of facts){
            valueMap.set(f.id, roundExact(f.numericValue / 10));
        }
        return {
            valueMap,
            currency: "IRT",
            unit: "تومان",
            warning: "مبالغ اسناد بر حسب «ریال» ثبت شده بودند و طبق درخواست شما با نسبت ۱۰ ریال = ۱ تومان به «تومان» تبدیل شدند."
        };
    }
    for (const f of facts){
        valueMap.set(f.id, f.numericValue);
    }
    const firstCur = facts.find((f)=>f.currency)?.currency;
    const firstUnit = facts.find((f)=>f.unit)?.unit;
    return {
        valueMap,
        currency: firstCur,
        unit: firstUnit
    };
}
const SIGNIFICANT_SINGLE_DIGIT_AFTER_RE = /^\s*(?:%|٪|درصد|mg|mcg|mL|g\b|IU|U\/L|قرص|کپسول|واحد|میلی‌گرم|میلیگرم|میلی‌لیتر|میلیون|میلیارد|هزار|ریال|تومان|دلار|یورو|USD|EUR|IRR|IRT|روز|هفته|ماه|سال|نوبت|بار|درجه|مرتبه|tablets?|capsules?|pills?|units?|days?|weeks?|months?|years?)/i;
const SIGNIFICANT_SINGLE_DIGIT_BEFORE_RE = /(?:دوز|مقدار|سقف|جریمه|HbA1c|INR|Stage|Grade|درجه|روزانه|هر|تعداد\s*قرص|dose|dosage)\s*[:=]?\s*$/i;
const NEGATIVE_SEMANTIC_CLAUSE_RE = /(?:زیان|کاهش|افت|کسری|منفی|loss|deficit|decrease|decline|drop)(?!.*(?:سود|درآمد|رشد|افزایش|مثبت|مازاد|profit|gain|increase|growth|surplus))/i;
const RIAL_TOMAN_CONTEXT_RE = /ریال|تومان|\bIRR\b|\bIRT\b/i;
function auditNumericGrounding(params) {
    const { answerText, citations, mathComputations = [] } = params;
    const asciiAnswer = toAsciiDigitsOnly(answerText).replace(/\u2212|\u2013/g, "-");
    // Strip bracketed citation markers [1], [2], markdown list ordinals, dates, and year labels
    const cleanedForScan = asciiAnswer.replace(/\[\d+\]/g, " ").replace(/^\s*\d+[.)]\s+/gm, " ").replace(/\b1[34]\d{2}[\/\-]\d{1,2}[\/\-]\d{1,2}\b/g, " ").replace(/\b(?:19|20)\d{2}[\-\/]\d{1,2}[\-\/]\d{1,2}\b/g, " ").replace(/(?:سال\s*مالی|سال)\s+(?:1[34]|19|20)\d{2}\b/g, " ").replace(/\b(?:in|year|FY)\s+(?:19|20)\d{2}\b/gi, " ");
    const evidenceNumbers = new Set();
    const addEvidenceValue = (n)=>{
        if (!Number.isFinite(n)) return;
        evidenceNumbers.add(Object.is(n, -0) ? 0 : n);
    };
    const collectNumbers = (text)=>{
        const ascii = toAsciiDigitsOnly(text).replace(/\u2212|\u2013/g, "-");
        // Mask matched accounting negatives before running stdRe so `(15,000,000)` NEVER leaks `+15000000`
        let remaining = ascii;
        // Capture parenthesized accounting negatives e.g. (25,000), ($25,000), (4.5 میلیون)
        const parenRe = /\(\s*(?:[\$€£])?\s*(\d[\d,٬]*(?:[.٫]\d+)?)\s*(میلیارد|میلیون|هزار|billion|million|thousand)?(?:\s*(?:ریال|تومان|دلار|یورو|USD|EUR|IRR|IRT))?\s*\)/gi;
        remaining = remaining.replace(parenRe, (fullMatch, numPart, scalePart)=>{
            const base = Number(numPart.replace(/[,٬]/g, "").replace(/٫/g, "."));
            if (Number.isFinite(base)) {
                addEvidenceValue(-base);
                const mult = scaleWordToMultiplier(scalePart ?? "");
                if (mult > 1) addEvidenceValue(-base * mult);
            }
            return " ".repeat(fullMatch.length);
        });
        // Capture trailing minus e.g. 15,000- or 4.5 میلیون-
        const trailRe = /(\d[\d,٬]*(?:[.٫]\d+)?)(?:\s*(میلیارد|میلیون|هزار|billion|million|thousand))?\s*-(?=\s|$|ریال|تومان|دلار|یورو|[.,،;])/gi;
        remaining = remaining.replace(trailRe, (fullMatch, numPart, scalePart)=>{
            const base = Number(numPart.replace(/[,٬]/g, "").replace(/٫/g, "."));
            if (Number.isFinite(base)) {
                addEvidenceValue(-base);
                const mult = scaleWordToMultiplier(scalePart ?? "");
                if (mult > 1) addEvidenceValue(-base * mult);
            }
            return " ".repeat(fullMatch.length);
        });
        // Capture standard signed numbers + optional Persian/English scale words on remaining unmasked spans
        const stdRe = /(-?\d[\d,٬]*(?:[.٫]\d+)?)(\s*(?:میلیارد|میلیون|هزار|\bbillions?\b|\bmillions?\b|\bthousands?\b))?/gi;
        let sm;
        while((sm = stdRe.exec(remaining)) !== null){
            const base = Number(sm[1].replace(/[,٬]/g, "").replace(/٫/g, "."));
            if (!Number.isFinite(base)) continue;
            addEvidenceValue(base);
            const mult = scaleWordToMultiplier((sm[2] ?? "").trim());
            if (mult > 1) addEvidenceValue(base * mult);
        }
    };
    for (const c of citations){
        collectNumbers(c.documentTitle);
        collectNumbers(c.section);
        collectNumbers(c.excerpt);
        if (c.parentSectionText) collectNumbers(c.parentSectionText);
        if (c.boundDefinitions) {
            for (const bd of c.boundDefinitions){
                collectNumbers(bd.definition);
            }
        }
        if (c.contextBefore) collectNumbers(c.contextBefore);
        if (c.contextAfter) collectNumbers(c.contextAfter);
    }
    for (const m of mathComputations){
        addEvidenceValue(m.resultValue);
        addEvidenceValue(Math.round(m.resultValue * 100) / 100);
        addEvidenceValue(Math.round(m.resultValue));
        addEvidenceValue(m.matchedCount);
        addEvidenceValue(m.totalScanned);
        collectNumbers(m.formattedValue);
        collectNumbers(m.formulaSummary);
        for (const b of m.breakdown){
            addEvidenceValue(b.value);
            if (b.rawText) collectNumbers(b.rawText);
        }
    }
    const answerNumRegex = /(-?\d[\d,٬]*(?:[.٫]\d+)?)(\s*(?:میلیارد|میلیون|هزار|\bbillions?\b|\bmillions?\b|\bthousands?\b))?/gi;
    let match;
    let totalNumbersChecked = 0;
    let groundedCount = 0;
    const ungroundedIssues = [];
    const seenUngrounded = new Set();
    const hasRialTomanConversion = mathComputations.some((m)=>m.currencyWarning && /ریال.*تومان|تومان.*ریال/.test(m.currencyWarning));
    while((match = answerNumRegex.exec(cleanedForScan)) !== null){
        const token = match[1];
        const scaleWord = (match[2] ?? "").trim();
        const rawNum = Number(token.replace(/[,٬]/g, "").replace(/٫/g, "."));
        if (!Number.isFinite(rawNum)) continue;
        const beforeSlice = cleanedForScan.slice(Math.max(0, match.index - 36), match.index);
        const afterSlice = cleanedForScan.slice(match.index + match[0].length, Math.min(cleanedForScan.length, match.index + match[0].length + 28));
        // Detect accounting negative formats inside the answer itself: `(15,000,000)` or `15,000-`
        const isParenNegative = rawNum > 0 && /\(\s*(?:[\$€£])?\s*$/.test(beforeSlice) && /^(?:\s*(?:ریال|تومان|دلار|یورو|USD|EUR|IRR|IRT))?\s*\)/i.test(afterSlice);
        const isTrailingMinus = rawNum > 0 && /^\s*-(?=\s|$|ریال|تومان|دلار|یورو|[.,،;])/.test(afterSlice);
        const signedRawNum = isParenNegative || isTrailingMinus ? -rawNum : rawNum;
        // Only skip bare single-digit prose counters (e.g. "در 2 بخش زیر") when NOT attached to clinical/financial/legal units
        const isSingleDigitInt = !scaleWord && !token.includes(".") && !token.includes("٫") && Math.abs(signedRawNum) <= 9;
        const hasSignificantUnit = SIGNIFICANT_SINGLE_DIGIT_AFTER_RE.test(afterSlice) || SIGNIFICANT_SINGLE_DIGIT_BEFORE_RE.test(beforeSlice);
        if (isSingleDigitInt && !hasSignificantUnit) {
            continue;
        }
        totalNumbersChecked += 1;
        const mult = scaleWordToMultiplier(scaleWord);
        const scaledNum = mult > 1 ? signedRawNum * mult : signedRawNum;
        // Clause-level semantic negative check: "زیان خالص سال جاری ۱۵٬۰۰۰٬۰۰۰ ریال" can match `-15000000`,
        // while "سود خالص سال جاری ۱۵٬۰۰۰٬۰۰۰ ریال" is STRICTLY rejected as a sign flip!
        const clauseBefore = beforeSlice.split(/[.،,;:\n()]/).pop() ?? beforeSlice;
        const hasSemanticNegation = signedRawNum > 0 && NEGATIVE_SEMANTIC_CLAUSE_RE.test(clauseBefore);
        const candidatesToMatch = scaleWord ? [
            signedRawNum,
            scaledNum
        ] : [
            signedRawNum
        ];
        if (hasSemanticNegation) {
            candidatesToMatch.push(-signedRawNum);
            if (mult > 1) candidatesToMatch.push(-scaledNum);
        }
        const tokenInRialTomanContext = hasRialTomanConversion && (RIAL_TOMAN_CONTEXT_RE.test(afterSlice) || RIAL_TOMAN_CONTEXT_RE.test(beforeSlice));
        let isGrounded = false;
        for (const candidateVal of candidatesToMatch){
            for (const ev of evidenceNumbers){
                // Strict sign check: never match +X against -X (catches flipped profit/loss or +20% vs -20%)
                if (ev < 0 && candidateVal > 0 || ev > 0 && candidateVal < 0) {
                    continue;
                }
                const tol = Math.max(0.01, Math.abs(ev) * 0.001);
                if (Math.abs(ev - candidateVal) <= tol) {
                    isGrounded = true;
                    break;
                }
                // Restrict 10x Rial <-> Toman equivalence strictly to tokens explicitly in Rial/Toman currency context
                if (tokenInRialTomanContext && (Math.abs(ev * 10 - candidateVal) <= tol * 10 || Math.abs(ev / 10 - candidateVal) <= tol)) {
                    isGrounded = true;
                    break;
                }
            }
            if (isGrounded) break;
        }
        if (isGrounded) {
            groundedCount += 1;
        } else if (!seenUngrounded.has(token)) {
            seenUngrounded.add(token);
            const start = Math.max(0, match.index - 28);
            const end = Math.min(cleanedForScan.length, match.index + match[0].length + 28);
            ungroundedIssues.push({
                numberText: scaleWord ? `${token} ${scaleWord}` : token,
                contextSnippet: cleanedForScan.slice(start, end).trim(),
                reason: "این عدد (یا علامت مثبت/منفی آن) در منابع بازیابی‌شده یا خروجی ماشین‌حساب دقیق یافت نشد."
            });
        }
    }
    return {
        passed: ungroundedIssues.length === 0,
        totalNumbersChecked,
        groundedCount,
        ungroundedIssues: ungroundedIssues.slice(0, 8)
    };
}
function scaleWordToMultiplier(scaleWord) {
    const lower = scaleWord.trim().toLowerCase();
    if (lower === "میلیارد" || lower === "billion" || lower === "billions") return 1_000_000_000;
    if (lower === "میلیون" || lower === "million" || lower === "millions") return 1_000_000;
    if (lower === "هزار" || lower === "thousand" || lower === "thousands") return 1_000;
    return 1;
}
}),
"[project]/lib/access-control/shared-document-helpers.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MAX_SHARED_FOLDER_DEPTH",
    ()=>MAX_SHARED_FOLDER_DEPTH,
    "MAX_SHARED_GLOBAL_FOLDERS",
    ()=>MAX_SHARED_GLOBAL_FOLDERS,
    "MAX_SHARED_WORKSPACE_FOLDERS",
    ()=>MAX_SHARED_WORKSPACE_FOLDERS,
    "SHARED_MAX_TABLE_SHARDS",
    ()=>SHARED_MAX_TABLE_SHARDS,
    "SHARED_TABLE_SHARD_SIZE_ENCRYPTED",
    ()=>SHARED_TABLE_SHARD_SIZE_ENCRYPTED,
    "SHARED_TABLE_SHARD_SIZE_PLAIN",
    ()=>SHARED_TABLE_SHARD_SIZE_PLAIN,
    "canCollaboratorCreateSubfolder",
    ()=>canCollaboratorCreateSubfolder,
    "canCollaboratorDeleteDocument",
    ()=>canCollaboratorDeleteDocument,
    "canCollaboratorEditDocument",
    ()=>canCollaboratorEditDocument,
    "canCollaboratorMoveDocument",
    ()=>canCollaboratorMoveDocument,
    "canCollaboratorWriteIntoFolder",
    ()=>canCollaboratorWriteIntoFolder,
    "computeSharedFolderDepth",
    ()=>computeSharedFolderDepth,
    "filterSharedSessionDocumentsByFolder",
    ()=>filterSharedSessionDocumentsByFolder,
    "getWritableFoldersForSession",
    ()=>getWritableFoldersForSession,
    "planTableShards",
    ()=>planTableShards,
    "reassembleShardedTables",
    ()=>reassembleShardedTables,
    "resolveSharedFolderPath",
    ()=>resolveSharedFolderPath,
    "sanitizeSharedRecordId",
    ()=>sanitizeSharedRecordId
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/access-control/permission-resolver.ts [app-ssr] (ecmascript)");
;
;
const SHARED_TABLE_SHARD_SIZE_PLAIN = 500;
const SHARED_TABLE_SHARD_SIZE_ENCRYPTED = 250;
const SHARED_MAX_TABLE_SHARDS = 20;
function sanitizeSharedRecordId(raw, fallbackPrefix) {
    const cleaned = raw.replace(/[^a-zA-Z0-9_-]/g, "_").slice(0, 110);
    return cleaned || `${fallbackPrefix}_${Date.now()}`;
}
function planTableShards(table, isEncrypted) {
    const baseTableId = sanitizeSharedRecordId(table.id, "tbl");
    const effectiveShardSize = isEncrypted ? SHARED_TABLE_SHARD_SIZE_ENCRYPTED : SHARED_TABLE_SHARD_SIZE_PLAIN;
    const rows = Array.isArray(table.rows) ? table.rows : [];
    const totalShards = Math.min(SHARED_MAX_TABLE_SHARDS, Math.max(1, Math.ceil(rows.length / effectiveShardSize)));
    const persistTruncated = (table.truncatedRows ?? 0) + Math.max(0, rows.length - totalShards * effectiveShardSize);
    const shards = [];
    for(let shardIdx = 0; shardIdx < totalShards; shardIdx += 1){
        const shardId = totalShards === 1 ? baseTableId : `${baseTableId}_s${shardIdx}`;
        const shardRows = rows.slice(shardIdx * effectiveShardSize, (shardIdx + 1) * effectiveShardSize);
        shards.push({
            shardId,
            parentTableId: baseTableId,
            shardIndex: shardIdx,
            shardCount: totalShards,
            rows: shardRows,
            rowCount: table.rowCount,
            truncatedRows: persistTruncated > 0 ? persistTruncated : undefined
        });
    }
    return shards;
}
function reassembleShardedTables(shards) {
    const shardsByParent = new Map();
    for (const shard of shards){
        const parentId = shard.parentTableId || shard.id;
        const key = `${shard.documentId}::${parentId}`;
        const list = shardsByParent.get(key) ?? [];
        list.push({
            ...shard,
            parentTableId: parentId
        });
        shardsByParent.set(key, list);
    }
    const tablesByDoc = new Map();
    for (const group of shardsByParent.values()){
        group.sort((a, b)=>a.shardIndex - b.shardIndex);
        const first = group[0];
        const mergedRows = group.flatMap((s)=>s.rows);
        const arr = tablesByDoc.get(first.documentId) ?? [];
        arr.push({
            id: first.parentTableId,
            documentId: first.documentId,
            documentTitle: first.documentTitle,
            sheetName: first.sheetName,
            headers: first.headers,
            rows: mergedRows,
            rowCount: Math.max(first.rowCount, mergedRows.length),
            truncatedRows: first.truncatedRows,
            currencyUnit: first.currencyUnit,
            jalaliDate: first.jalaliDate,
            isoDate: first.isoDate,
            parentSectionId: first.parentSectionId,
            tablePurpose: first.tablePurpose,
            columnSemantics: first.columnSemantics,
            footnotes: first.footnotes,
            keyTakeaways: first.keyTakeaways,
            extractionSource: first.extractionSource
        });
        tablesByDoc.set(first.documentId, arr);
    }
    return tablesByDoc;
}
function canCollaboratorWriteIntoFolder(params) {
    const { session, folderId } = params;
    if (!session.isUnlocked) {
        return {
            allowed: false,
            reason: "ابتدا قفل گاوصندوق این منبع اشتراکی را باز کنید.",
            resolvedFolderId: folderId
        };
    }
    // Single-file shares cannot create unrelated new files in the enclosing container
    if (session.resourceType === "document" || session.resourceType === "global_document") {
        return {
            allowed: false,
            reason: "این اشتراک فقط برای یک سند مشخص صادر شده است؛ افزودن سند جدید در پوشه مجاز نیست.",
            resolvedFolderId: null
        };
    }
    const resolvedFolderId = folderId ?? (session.resourceType === "folder" || session.resourceType === "global_folder" ? session.resourceId : session.folders[0]?.id ?? null);
    // Folder-level shares require every new file to land within the shared folder subtree
    if ((session.resourceType === "folder" || session.resourceType === "global_folder") && !resolvedFolderId) {
        return {
            allowed: false,
            reason: "پوشه مقصد در محدوده اشتراکی معتبر نیست.",
            resolvedFolderId: null
        };
    }
    if (resolvedFolderId) {
        const folder = session.folders.find((f)=>f.id === resolvedFolderId);
        if (!folder) {
            return {
                allowed: false,
                reason: "پوشه مقصد در محدوده دسترسی شما وجود ندارد.",
                resolvedFolderId
            };
        }
        if (folder.allowUploads === false) {
            return {
                allowed: false,
                reason: `بارگذاری در پوشه «${folder.name}» توسط مالک محدود (فقط‌خواندنی) شده است.`,
                resolvedFolderId
            };
        }
    }
    let canWrite = session.capabilities.canWriteContent;
    if (session.containerGrants && session.viewerIdentity) {
        const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveEffectiveAccess"])({
            user: session.viewerIdentity,
            ownerId: session.ownerId,
            containerType: session.containerType,
            containerId: session.containerId,
            resourceType: resolvedFolderId ? session.containerType === "global_library" ? "global_folder" : "folder" : session.containerType,
            resourceId: resolvedFolderId ?? session.containerId,
            folders: session.folders,
            grants: session.containerGrants,
            includePending: false
        });
        canWrite = res.capabilities.canWriteContent;
    }
    if (!canWrite) {
        return {
            allowed: false,
            reason: "نقش فعلی شما در این پوشه (مشاهده‌گر) مجاز به افزودن یا بارگذاری سند نیست.",
            resolvedFolderId
        };
    }
    return {
        allowed: true,
        resolvedFolderId
    };
}
function canCollaboratorEditDocument(params) {
    const { session, document } = params;
    if (!session.isUnlocked) {
        return {
            allowed: false,
            reason: "ابتدا قفل گاوصندوق این منبع اشتراکی را باز کنید."
        };
    }
    if (session.containerType === "global_library" && document.preventDelete) {
        return {
            allowed: false,
            reason: "این سند در مخزن سراسری تحت «نگهداری قانونی» (Legal Hold) است و قابل ویرایش توسط همکاران نیست."
        };
    }
    if (session.containerType === "global_library" && document.deletedAt) {
        return {
            allowed: false,
            reason: "این سند در سطل بازیابی است و قابل ویرایش نیست."
        };
    }
    let canWrite = session.capabilities.canWriteContent;
    if (session.containerGrants && session.viewerIdentity) {
        const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveEffectiveAccess"])({
            user: session.viewerIdentity,
            ownerId: session.ownerId,
            containerType: session.containerType,
            containerId: session.containerId,
            resourceType: session.containerType === "global_library" ? "global_document" : "document",
            resourceId: document.id,
            folderId: document.folderId,
            folders: session.folders,
            grants: session.containerGrants,
            includePending: false
        });
        canWrite = res.capabilities.canWriteContent;
    }
    if (!canWrite) {
        return {
            allowed: false,
            reason: "شما مجوز ویرایش این سند را ندارید."
        };
    }
    return {
        allowed: true
    };
}
function canCollaboratorDeleteDocument(params) {
    const { session, document } = params;
    if (!session.isUnlocked) {
        return {
            allowed: false,
            reason: "ابتدا قفل گاوصندوق این منبع اشتراکی را باز کنید."
        };
    }
    if (session.containerType === "global_library" && document.preventDelete) {
        return {
            allowed: false,
            reason: "این سند در مخزن سراسری تحت «نگهداری قانونی» (Legal Hold) است و قابل حذف توسط همکاران نیست."
        };
    }
    let canDelete = session.capabilities.canDeleteContent;
    if (session.containerGrants && session.viewerIdentity) {
        const res = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveEffectiveAccess"])({
            user: session.viewerIdentity,
            ownerId: session.ownerId,
            containerType: session.containerType,
            containerId: session.containerId,
            resourceType: session.containerType === "global_library" ? "global_document" : "document",
            resourceId: document.id,
            folderId: document.folderId,
            folders: session.folders,
            grants: session.containerGrants,
            includePending: false
        });
        canDelete = res.capabilities.canDeleteContent;
    }
    if (!canDelete) {
        return {
            allowed: false,
            reason: "شما مجوز حذف این سند در منبع اشتراکی را ندارید."
        };
    }
    return {
        allowed: true
    };
}
function canCollaboratorMoveDocument(params) {
    const { session, document, targetFolderId } = params;
    if (document.folderId === targetFolderId) {
        return {
            allowed: false,
            reason: "سند هم‌اکنون در همین پوشه قرار دارد."
        };
    }
    const editCheck = canCollaboratorEditDocument({
        session,
        document
    });
    if (!editCheck.allowed) {
        return editCheck;
    }
    // Single-document shares cannot move the document into unshared folders
    if (session.resourceType === "document" || session.resourceType === "global_document") {
        return {
            allowed: false,
            reason: "در اشتراک تک‌سندی امکان جابه‌جایی سند میان پوشه‌ها وجود ندارد."
        };
    }
    // Moving to root (null) is only permitted for container-level Editor/Admin
    if (targetFolderId === null) {
        if (session.resourceType !== "workspace" && session.resourceType !== "global_library") {
            return {
                allowed: false,
                reason: "در اشتراک پوشه‌ای نمی‌توان سند را به خارج از پوشه اشتراکی منتقل کرد."
            };
        }
        if (session.containerGrants && session.viewerIdentity) {
            const rootRes = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["resolveEffectiveAccess"])({
                user: session.viewerIdentity,
                ownerId: session.ownerId,
                containerType: session.containerType,
                containerId: session.containerId,
                resourceType: session.containerType,
                resourceId: session.containerId,
                folders: session.folders,
                grants: session.containerGrants,
                includePending: false
            });
            if (!rootRes.capabilities.canWriteContent) {
                return {
                    allowed: false,
                    reason: "شما مجوز انتقال سند به سطح ریشه را ندارید."
                };
            }
        }
        return {
            allowed: true
        };
    }
    const destCheck = canCollaboratorWriteIntoFolder({
        session,
        folderId: targetFolderId
    });
    if (!destCheck.allowed) {
        return {
            allowed: false,
            reason: destCheck.reason ?? "انتقال سند به پوشه مقصد مجاز نیست."
        };
    }
    return {
        allowed: true
    };
}
const MAX_SHARED_WORKSPACE_FOLDERS = 100;
const MAX_SHARED_GLOBAL_FOLDERS = 150;
const MAX_SHARED_FOLDER_DEPTH = 6;
function computeSharedFolderDepth(folderId, folders) {
    if (!folderId) return 0;
    const byId = new Map(folders.map((f)=>[
            f.id,
            f
        ]));
    let depth = 0;
    let cursor = folderId;
    const visited = new Set();
    while(cursor && !visited.has(cursor)){
        visited.add(cursor);
        const item = byId.get(cursor);
        if (!item) break;
        depth += 1;
        cursor = item.parentId;
    }
    return depth;
}
function canCollaboratorCreateSubfolder(params) {
    const { session, parentId } = params;
    if (!session.isUnlocked) {
        return {
            allowed: false,
            reason: "ابتدا قفل گاوصندوق این منبع اشتراکی را باز کنید."
        };
    }
    if (!session.capabilities.canCreateFolders || session.resourceType !== "workspace" && session.resourceType !== "global_library") {
        return {
            allowed: false,
            reason: "ایجاد پوشه فقط برای ویرایشگر یا مدیر کل فضای اشتراکی مجاز است."
        };
    }
    const maxFolders = session.containerType === "global_library" ? MAX_SHARED_GLOBAL_FOLDERS : MAX_SHARED_WORKSPACE_FOLDERS;
    if (session.folders.length >= maxFolders) {
        return {
            allowed: false,
            reason: `حداکثر ظرفیت پوشه‌های این مخزن (${maxFolders} پوشه) تکمیل شده است.`
        };
    }
    if (parentId !== null) {
        const parentWriteCheck = canCollaboratorWriteIntoFolder({
            session,
            folderId: parentId
        });
        if (!parentWriteCheck.allowed) {
            return {
                allowed: false,
                reason: parentWriteCheck.reason ?? "ایجاد زیرپوشه در این پوشه مجاز نیست."
            };
        }
        const parentDepth = computeSharedFolderDepth(parentId, session.folders);
        if (parentDepth >= MAX_SHARED_FOLDER_DEPTH) {
            return {
                allowed: false,
                reason: `حداکثر عمق مجاز پوشه‌ها (${MAX_SHARED_FOLDER_DEPTH} سطح) پر شده است.`
            };
        }
    }
    return {
        allowed: true
    };
}
function getWritableFoldersForSession(session) {
    if (!session.isUnlocked) return [];
    if (session.resourceType === "document" || session.resourceType === "global_document") {
        return [];
    }
    return session.folders.filter((folder)=>{
        const check = canCollaboratorWriteIntoFolder({
            session,
            folderId: folder.id
        });
        return check.allowed;
    });
}
function filterSharedSessionDocumentsByFolder(documents, folders, selectedFolderId) {
    if (selectedFolderId === "all") return documents;
    const allowedSet = new Set([
        selectedFolderId,
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDescendantFolderIds"])(selectedFolderId, folders)
    ]);
    return documents.filter((d)=>d.folderId !== null && allowedSet.has(d.folderId));
}
function resolveSharedFolderPath(folderId, folders) {
    if (!folderId) return "سطح ریشه";
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getFolderPath"])(folderId, folders) || "سطح ریشه";
}
}),
"[project]/lib/access-control/share-crypto.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MIN_SHARE_PASSPHRASE_LENGTH",
    ()=>MIN_SHARE_PASSPHRASE_LENGTH,
    "base64UrlToBytes",
    ()=>base64UrlToBytes,
    "buildShareDekAad",
    ()=>buildShareDekAad,
    "buildShareUrl",
    ()=>buildShareUrl,
    "bytesToBase64Url",
    ()=>bytesToBase64Url,
    "generateLinkKeySecret",
    ()=>generateLinkKeySecret,
    "generateShareToken",
    ()=>generateShareToken,
    "hashShareTokenToLinkId",
    ()=>hashShareTokenToLinkId,
    "parseShareInput",
    ()=>parseShareInput,
    "unwrapDekFromShareLinkKey",
    ()=>unwrapDekFromShareLinkKey,
    "unwrapDekFromSharePassphrase",
    ()=>unwrapDekFromSharePassphrase,
    "wrapDekForShareLinkKey",
    ()=>wrapDekForShareLinkKey,
    "wrapDekForSharePassphrase",
    ()=>wrapDekForSharePassphrase
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/envelope.ts [app-ssr] (ecmascript)");
;
const encoder = new TextEncoder();
const MIN_SHARE_PBKDF2_ITERATIONS = 100_000;
const MAX_SHARE_PBKDF2_ITERATIONS = 2_000_000;
const MIN_SHARE_PASSPHRASE_LENGTH = 8;
function validatePbkdf2Iterations(iterations) {
    if (!Number.isInteger(iterations) || iterations < MIN_SHARE_PBKDF2_ITERATIONS || iterations > MAX_SHARE_PBKDF2_ITERATIONS) {
        throw new Error("تعداد تکرار PBKDF2 در بسته کلید اشتراکی خارج از محدوده ایمن است.");
    }
    return iterations;
}
function getSubtle() {
    const cryptoObj = globalThis.crypto;
    if (!cryptoObj?.subtle) {
        throw new Error("Web Crypto API is unavailable in this runtime.");
    }
    return cryptoObj.subtle;
}
function randomBytes(length) {
    const buf = new ArrayBuffer(length);
    const out = new Uint8Array(buf);
    globalThis.crypto.getRandomValues(out);
    return out;
}
function toArrayBuffer(bytes) {
    const copy = new ArrayBuffer(bytes.byteLength);
    new Uint8Array(copy).set(bytes);
    return copy;
}
function bytesToBase64Url(bytes) {
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bytesToBase64"])(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function base64UrlToBytes(b64url) {
    const padded = b64url.replace(/-/g, "+").replace(/_/g, "/");
    const mod = padded.length % 4;
    const full = mod === 0 ? padded : padded + "=".repeat(4 - mod);
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["base64ToBytes"])(full);
}
function generateShareToken() {
    return bytesToBase64Url(randomBytes(24));
}
function generateLinkKeySecret() {
    return bytesToBase64Url(randomBytes(32));
}
async function hashShareTokenToLinkId(token) {
    const trimmed = token.trim();
    if (trimmed.length < 16) {
        throw new Error("توکن لینک اشتراک‌گذاری معتبر نیست.");
    }
    const digest = await getSubtle().digest("SHA-256", encoder.encode(trimmed));
    const hex = Array.from(new Uint8Array(digest)).map((b)=>b.toString(16).padStart(2, "0")).join("");
    return `link_${hex.slice(0, 48)}`;
}
function buildShareUrl(origin, token, linkSecret) {
    const cleanOrigin = origin.replace(/\/+$/, "");
    const params = new URLSearchParams();
    params.set("share", token);
    if (linkSecret) {
        params.set("k", linkSecret);
    }
    return `${cleanOrigin}/#${params.toString()}`;
}
function parseShareInput(rawInput) {
    const trimmed = rawInput.trim();
    if (!trimmed) return null;
    let queryPart = "";
    const hashIdx = trimmed.indexOf("#");
    if (hashIdx >= 0) {
        queryPart = trimmed.slice(hashIdx + 1);
    } else if (trimmed.includes("share=")) {
        const qIdx = trimmed.indexOf("?");
        queryPart = qIdx >= 0 ? trimmed.slice(qIdx + 1) : trimmed;
    }
    if (queryPart) {
        const params = new URLSearchParams(queryPart);
        const token = params.get("share")?.trim() ?? "";
        const linkSecret = params.get("k")?.trim() || null;
        if (token.length >= 16 && /^[a-zA-Z0-9_-]+$/.test(token)) {
            return {
                token,
                linkSecret
            };
        }
        return null;
    }
    // Raw token fallback
    if (trimmed.length >= 16 && trimmed.length <= 128 && /^[a-zA-Z0-9_-]+$/.test(trimmed)) {
        return {
            token: trimmed,
            linkSecret: null
        };
    }
    return null;
}
function buildShareDekAad(ownerUid, containerId, grantOrLinkId) {
    return `lenz:share-dek:v1:${ownerUid}:${containerId}:${grantOrLinkId}`;
}
async function wrapDekForSharePassphrase(params) {
    const normalizedPassphrase = params.passphrase.trim();
    if (normalizedPassphrase.length < MIN_SHARE_PASSPHRASE_LENGTH) {
        throw new Error("عبارت عبور اشتراک‌گذاری باید حداقل ۸ کاراکتر باشد.");
    }
    const iterations = validatePbkdf2Iterations(params.iterations ?? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PBKDF2_ITERATIONS"]);
    const salt = randomBytes(16);
    const iv = randomBytes(12);
    const kek = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deriveKekFromPassphrase"])(normalizedPassphrase, salt, iterations);
    const wrappedBuf = await getSubtle().wrapKey("raw", params.dek, kek, {
        name: "AES-GCM",
        iv,
        additionalData: encoder.encode(params.aad)
    });
    return {
        v: 1,
        mode: "passphrase",
        iv: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bytesToBase64"])(iv),
        wrappedKey: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bytesToBase64"])(new Uint8Array(wrappedBuf)),
        salt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bytesToBase64"])(salt),
        iterations,
        keyVersion: params.keyVersion
    };
}
async function unwrapDekFromSharePassphrase(params) {
    if (params.envelope.mode !== "passphrase") {
        throw new Error("نوع بسته کلید اشتراکی با عبارت عبور سازگار نیست.");
    }
    const salt = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["base64ToBytes"])(params.envelope.salt);
    const iv = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["base64ToBytes"])(params.envelope.iv);
    const wrappedKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["base64ToBytes"])(params.envelope.wrappedKey);
    if (iv.byteLength !== 12 || salt.byteLength < 16 || wrappedKey.byteLength < 32) {
        throw new Error("پارامترهای رمزنگاری بسته کلید اشتراکی نامعتبر هستند.");
    }
    const iterations = validatePbkdf2Iterations(params.envelope.iterations ?? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["PBKDF2_ITERATIONS"]);
    const normalizedPassphrase = params.passphrase.trim();
    const kek = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["deriveKekFromPassphrase"])(normalizedPassphrase, salt, iterations);
    const candidateAads = Array.from(new Set([
        params.aad,
        ...params.fallbackAads ?? []
    ].filter(Boolean)));
    for (const aad of candidateAads){
        try {
            return await getSubtle().unwrapKey("raw", wrappedKey, kek, {
                name: "AES-GCM",
                iv,
                additionalData: encoder.encode(aad)
            }, {
                name: "AES-GCM",
                length: 256
            }, true, [
                "encrypt",
                "decrypt"
            ]);
        } catch  {
        // Try next candidate AAD (e.g. inherited container grant AAD) before failing
        }
    }
    throw new Error("عبارت عبور اشتراک‌گذاری نادرست است یا بسته کلید دست‌کاری شده است.");
}
async function deriveLinkWrappingKey(linkSecret, salt) {
    const secretBytes = base64UrlToBytes(linkSecret);
    if (secretBytes.byteLength < 16) {
        throw new Error("کلید موجود در لینک اشتراک‌گذاری طول کافی ندارد.");
    }
    const subtle = getSubtle();
    const baseKey = await subtle.importKey("raw", secretBytes, {
        name: "HKDF"
    }, false, [
        "deriveKey"
    ]);
    return subtle.deriveKey({
        name: "HKDF",
        hash: "SHA-256",
        salt: toArrayBuffer(salt),
        info: encoder.encode("lenz-share-link-dek-v1")
    }, baseKey, {
        name: "AES-GCM",
        length: 256
    }, false, [
        "wrapKey",
        "unwrapKey"
    ]);
}
async function wrapDekForShareLinkKey(params) {
    const salt = randomBytes(16);
    const iv = randomBytes(12);
    const kek = await deriveLinkWrappingKey(params.linkSecret, salt);
    const wrappedBuf = await getSubtle().wrapKey("raw", params.dek, kek, {
        name: "AES-GCM",
        iv,
        additionalData: encoder.encode(params.aad)
    });
    return {
        v: 1,
        mode: "link_key",
        iv: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bytesToBase64"])(iv),
        wrappedKey: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bytesToBase64"])(new Uint8Array(wrappedBuf)),
        salt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["bytesToBase64"])(salt),
        keyVersion: params.keyVersion
    };
}
async function unwrapDekFromShareLinkKey(params) {
    if (params.envelope.mode !== "link_key") {
        throw new Error("نوع بسته کلید با لینک امن سازگار نیست.");
    }
    const salt = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["base64ToBytes"])(params.envelope.salt);
    const iv = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["base64ToBytes"])(params.envelope.iv);
    const wrappedKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["base64ToBytes"])(params.envelope.wrappedKey);
    if (iv.byteLength !== 12 || salt.byteLength < 16 || wrappedKey.byteLength < 32) {
        throw new Error("پارامترهای رمزنگاری لینک اشتراک‌گذاری نامعتبر هستند.");
    }
    const kek = await deriveLinkWrappingKey(params.linkSecret, salt);
    const candidateAads = Array.from(new Set([
        params.aad,
        ...params.fallbackAads ?? []
    ].filter(Boolean)));
    for (const aad of candidateAads){
        try {
            return await getSubtle().unwrapKey("raw", wrappedKey, kek, {
                name: "AES-GCM",
                iv,
                additionalData: encoder.encode(aad)
            }, {
                name: "AES-GCM",
                length: 256
            }, true, [
                "encrypt",
                "decrypt"
            ]);
        } catch  {
        // Try next candidate AAD before failing
        }
    }
    throw new Error("کلید موجود در لینک اشتراک‌گذاری نامعتبر است.");
}
}),
"[project]/lib/access-control/seed.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "createSeedIncomingSharedBundles",
    ()=>createSeedIncomingSharedBundles,
    "createSeedIssuedGrants",
    ()=>createSeedIssuedGrants,
    "createSeedShareLinks",
    ()=>createSeedShareLinks
]);
const NOW = "2026-12-10T09:30:00.000Z";
const PLUS_14D = "2027-01-15T23:59:59.000Z";
function createSeedIssuedGrants(ownerId, ownerName, firstWorkspaceId, firstWorkspaceName, firstFolderId, firstFolderName, globalFolderId, globalFolderName) {
    const grants = [
        {
            id: "grant_seed_maryam_ws",
            ownerId,
            ownerName,
            granteeUid: "uid_demo_maryam",
            granteeEmailNormalized: "maryam.hakimi@lenz.ir",
            granteeDisplayName: "مریم حکیمی (مشاور حقوقی)",
            containerType: "workspace",
            containerId: firstWorkspaceId,
            containerName: firstWorkspaceName,
            resourceType: "workspace",
            resourceId: firstWorkspaceId,
            resourceLabel: firstWorkspaceName,
            role: "editor",
            status: "active",
            expiresAt: null,
            createdAt: NOW,
            updatedAt: NOW
        },
        {
            id: "grant_seed_omid_ws",
            ownerId,
            ownerName,
            granteeUid: null,
            granteeEmailNormalized: "omid.karimi@audit-partner.ir",
            granteeDisplayName: "امید کریمی (حسابرس ارشد)",
            containerType: "workspace",
            containerId: firstWorkspaceId,
            containerName: firstWorkspaceName,
            resourceType: "workspace",
            resourceId: firstWorkspaceId,
            resourceLabel: firstWorkspaceName,
            role: "viewer",
            status: "pending",
            expiresAt: PLUS_14D,
            createdAt: NOW,
            updatedAt: NOW
        }
    ];
    if (firstFolderId && firstFolderName) {
        grants.push({
            id: "grant_seed_maryam_folder_override",
            ownerId,
            ownerName,
            granteeUid: "uid_demo_maryam",
            granteeEmailNormalized: "maryam.hakimi@lenz.ir",
            granteeDisplayName: "مریم حکیمی (مشاور حقوقی)",
            containerType: "workspace",
            containerId: firstWorkspaceId,
            containerName: firstWorkspaceName,
            resourceType: "folder",
            resourceId: firstFolderId,
            resourceLabel: firstFolderName,
            role: "viewer",
            status: "active",
            expiresAt: null,
            createdAt: NOW,
            updatedAt: NOW
        });
    }
    if (globalFolderId && globalFolderName) {
        grants.push({
            id: "grant_seed_niloofar_global",
            ownerId,
            ownerName,
            granteeUid: "uid_demo_niloofar",
            granteeEmailNormalized: "niloofar.rad@lenz.ir",
            granteeDisplayName: "نیلوفر راد (تحلیل‌گر مالی)",
            containerType: "global_library",
            containerId: "main",
            containerName: "مخزن سراسری",
            resourceType: "global_folder",
            resourceId: globalFolderId,
            resourceLabel: globalFolderName,
            role: "admin",
            status: "active",
            expiresAt: null,
            createdAt: NOW,
            updatedAt: NOW
        });
    }
    return grants;
}
function createSeedShareLinks(ownerId, ownerName, firstWorkspaceId, firstWorkspaceName) {
    return [
        {
            id: "link_seed_external_review_1",
            ownerId,
            ownerName,
            containerType: "workspace",
            containerId: firstWorkspaceId,
            containerName: firstWorkspaceName,
            resourceType: "workspace",
            resourceId: firstWorkspaceId,
            resourceLabel: firstWorkspaceName,
            role: "viewer",
            status: "active",
            expiresAt: PLUS_14D,
            maxUses: 5,
            usedCount: 1,
            isVaultEncrypted: false,
            createdAt: NOW,
            updatedAt: NOW
        }
    ];
}
function createSeedIncomingSharedBundles(currentEmail) {
    const email = currentEmail || "researcher@local.lenz";
    return [
        {
            grant: {
                id: "incoming_seed_legal_folder",
                ownerId: "owner_external_legal",
                ownerName: "دفتر حقوقی پارس‌نگر",
                ownerEmail: "counsel@parsnegar.ir",
                granteeUid: "local_researcher",
                granteeEmailNormalized: email,
                granteeDisplayName: "پژوهشگر فعلی",
                containerType: "workspace",
                containerId: "ws_shared_parsnegar",
                containerName: "پرونده ممیزی قراردادهای ۱۴۰۶",
                resourceType: "folder",
                resourceId: "fld_shared_sla",
                resourceLabel: "قراردادهای سطح خدمات (SLA)",
                role: "viewer",
                status: "active",
                expiresAt: PLUS_14D,
                isVaultEncrypted: false,
                createdAt: NOW,
                updatedAt: NOW
            },
            folders: [
                {
                    id: "fld_shared_sla",
                    name: "قراردادهای سطح خدمات (SLA)",
                    parentId: null,
                    description: "پوشه اشتراک‌گذاری‌شده با دسترسی مشاهده‌گر (فقط خواندنی)",
                    allowUploads: false
                }
            ],
            documents: [
                {
                    id: "doc_shared_sla_01",
                    title: "پیوست فنی و جرایم نقض SLA — نسخه نهایی ۱۴۰۶.pdf",
                    format: "pdf",
                    folderId: "fld_shared_sla",
                    folderPath: "قراردادهای سطح خدمات (SLA)",
                    status: "ready",
                    sizeBytes: 384000,
                    updatedAt: "اشتراکی · فقط خواندنی",
                    summary: "تعهد دسترس‌پذیری ۹۹.۹٪ ماهانه، سقف جریمه تأخیر ۱۵٪ از صورت‌حساب فصل و مهلت پاسخ‌گویی ۴ ساعته برای رخدادهای بحرانی.",
                    jalaliDate: "1405/09/12",
                    documentCategory: "legal",
                    chunks: [
                        {
                            id: "ch_shared_sla_1",
                            section: "ماده ۴ — شاخص دسترس‌پذیری و جرایم",
                            pageLabel: "صفحه ۳",
                            text: "پیمانکار متعهد است دسترس‌پذیری سامانه را در سطح ۹۹.۹٪ ماهانه حفظ کند. به ازای هر ۰.۱٪ افت زیر آستانه توافق‌شده، ۵٪ از صورت‌حساب همان ماه تا سقف ۱۵٪ به‌عنوان وجه التزام کسر خواهد شد.",
                            position: 1
                        }
                    ]
                }
            ]
        },
        {
            grant: {
                id: "incoming_seed_pending_finance",
                ownerId: "owner_external_finance",
                ownerName: "کمیته سرمایه‌گذاری سپهر",
                ownerEmail: "ic@sepehr-cap.ir",
                granteeUid: null,
                granteeEmailNormalized: email,
                granteeDisplayName: "پژوهشگر فعلی",
                containerType: "global_library",
                containerId: "main",
                containerName: "مخزن سراسری سپهر",
                resourceType: "global_folder",
                resourceId: "gf_shared_benchmarks",
                resourceLabel: "شاخص‌های استاندارد گزارشگری مالی",
                role: "editor",
                status: "pending",
                expiresAt: PLUS_14D,
                isVaultEncrypted: false,
                createdAt: NOW,
                updatedAt: NOW
            },
            folders: [
                {
                    id: "gf_shared_benchmarks",
                    name: "شاخص‌های استاندارد گزارشگری مالی",
                    parentId: null,
                    description: "پوشه مشترک مخزن سراسری برای همکاری ویرایشی",
                    allowUploads: true
                }
            ],
            documents: [
                {
                    id: "doc_shared_fin_01",
                    title: "دستورالعمل یکپارچه‌سازی نسبت‌های نقدینگی ۱۴۰۵.docx",
                    format: "docx",
                    folderId: "gf_shared_benchmarks",
                    folderPath: "شاخص‌های استاندارد گزارشگری مالی",
                    status: "ready",
                    sizeBytes: 215000,
                    updatedAt: "اشتراکی · ویرایشگر",
                    summary: "تعریف نسبت جاری، نسبت آنی و ضریب پوشش بهره برای مقایسه همسان شرکت‌های زیرمجموعه.",
                    jalaliDate: "1405/08/25",
                    documentCategory: "accounting",
                    chunks: [
                        {
                            id: "ch_shared_fin_1",
                            section: "بخش ۱ — نسبت‌های نقدینگی",
                            pageLabel: "صفحه ۱",
                            text: "حداقل نسبت جاری مجاز برای شرکت‌های عملیاتی ۱.۳۵ و نسبت آنی ۰.۹۰ تعیین شده است. گزارش انحراف فصلی باید حداکثر تا ۱۵ روز پس از پایان فصل بارگذاری شود.",
                            position: 1
                        }
                    ]
                }
            ]
        }
    ];
}
}),
"[project]/lib/firebase/access-control-repository.ts [app-ssr] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "appendSharedContainerFolderInFirestore",
    ()=>appendSharedContainerFolderInFirestore,
    "createShareLinkInFirestore",
    ()=>createShareLinkInFirestore,
    "deleteSharedDocumentFromFirestore",
    ()=>deleteSharedDocumentFromFirestore,
    "loadIncomingAccessGrants",
    ()=>loadIncomingAccessGrants,
    "loadOwnerAccessGrants",
    ()=>loadOwnerAccessGrants,
    "loadOwnerShareLinks",
    ()=>loadOwnerShareLinks,
    "loadSharedContainerContent",
    ()=>loadSharedContainerContent,
    "redeemShareLinkInFirestore",
    ()=>redeemShareLinkInFirestore,
    "respondToPendingGrantInFirestore",
    ()=>respondToPendingGrantInFirestore,
    "revokeAccessGrantAndRecompileGate",
    ()=>revokeAccessGrantAndRecompileGate,
    "revokeShareLinkInFirestore",
    ()=>revokeShareLinkInFirestore,
    "saveSharedDocumentToFirestore",
    ()=>saveSharedDocumentToFirestore,
    "updateSharedDocumentInFirestore",
    ()=>updateSharedDocumentInFirestore,
    "upsertAccessGrantAndMemberGate",
    ()=>upsertAccessGrantAndMemberGate
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/index.node.mjs [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/client.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/firestore-errors.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/workspace-repository.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/access-control/permission-resolver.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$shared$2d$document$2d$helpers$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/access-control/shared-document-helpers.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$share$2d$crypto$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/access-control/share-crypto.ts [app-ssr] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/envelope.ts [app-ssr] (ecmascript)");
"use client";
;
;
;
;
;
;
;
;
;
const ENCRYPTED_PLACEHOLDER = "[رمزنگاری‌شده]";
function stripUndefined(obj) {
    const out = {};
    for (const [key, value] of Object.entries(obj)){
        if (value !== undefined) {
            out[key] = value;
        }
    }
    return out;
}
function toIsoString(value, fallback = new Date().toISOString()) {
    if (!value) return fallback;
    if (typeof value === "string") return value;
    if (value instanceof __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Timestamp"]) return value.toDate().toISOString();
    if (typeof value === "object" && value !== null && "toDate" in value) {
        try {
            return value.toDate().toISOString();
        } catch  {
            return fallback;
        }
    }
    return fallback;
}
function toNullableIsoString(value) {
    if (!value) return null;
    return toIsoString(value, "");
}
function toFirestoreTimestampOrNull(iso) {
    if (!iso) return null;
    const parsed = Date.parse(iso);
    if (Number.isNaN(parsed)) return null;
    return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Timestamp"].fromDate(new Date(parsed));
}
function memberDocRef(ownerId, containerType, containerId, memberUid) {
    if (containerType === "global_library") {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", ownerId, "globalLibrary", "main", "members", memberUid);
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", ownerId, "workspaces", containerId, "members", memberUid);
}
function containerDocRef(ownerId, containerType, containerId) {
    if (containerType === "global_library") {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", ownerId, "globalLibrary", "main");
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "users", ownerId, "workspaces", containerId);
}
function containerSubcollectionPath(ownerId, containerType, containerId, subcollection) {
    if (containerType === "global_library") {
        return `users/${ownerId}/globalLibrary/main/${subcollection}`;
    }
    return `users/${ownerId}/workspaces/${containerId}/${subcollection}`;
}
function parseAccessGrantDoc(id, data) {
    return {
        id,
        ownerId: String(data.ownerId ?? ""),
        ownerName: String(data.ownerName ?? "مالک"),
        ownerEmail: typeof data.ownerEmail === "string" ? data.ownerEmail : undefined,
        granteeUid: typeof data.granteeUid === "string" ? data.granteeUid : null,
        granteeEmailNormalized: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeEmail"])(String(data.granteeEmailNormalized ?? "")),
        granteeDisplayName: String(data.granteeDisplayName ?? data.granteeEmailNormalized ?? "کاربر"),
        containerType: data.containerType === "global_library" ? "global_library" : "workspace",
        containerId: String(data.containerId ?? ""),
        containerName: String(data.containerName ?? ""),
        resourceType: data.resourceType,
        resourceId: String(data.resourceId ?? ""),
        resourceLabel: String(data.resourceLabel ?? ""),
        scopeFolderIds: Array.isArray(data.scopeFolderIds) ? data.scopeFolderIds.filter((x)=>typeof x === "string") : undefined,
        role: data.role,
        status: data.status,
        expiresAt: toNullableIsoString(data.expiresAt),
        shareLinkId: typeof data.shareLinkId === "string" ? data.shareLinkId : null,
        isVaultEncrypted: Boolean(data.isVaultEncrypted),
        wrappedSharedDek: data.wrappedSharedDek ?? null,
        createdByUid: typeof data.createdByUid === "string" ? data.createdByUid : undefined,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt)
    };
}
function parseShareLinkDoc(id, data) {
    return {
        id,
        ownerId: String(data.ownerId ?? ""),
        ownerName: String(data.ownerName ?? "مالک"),
        containerType: data.containerType === "global_library" ? "global_library" : "workspace",
        containerId: String(data.containerId ?? ""),
        containerName: String(data.containerName ?? ""),
        resourceType: data.resourceType,
        resourceId: String(data.resourceId ?? ""),
        resourceLabel: String(data.resourceLabel ?? ""),
        scopeFolderIds: Array.isArray(data.scopeFolderIds) ? data.scopeFolderIds.filter((x)=>typeof x === "string") : undefined,
        role: data.role === "editor" ? "editor" : "viewer",
        status: data.status === "revoked" ? "revoked" : "active",
        expiresAt: toIsoString(data.expiresAt),
        maxUses: typeof data.maxUses === "number" ? data.maxUses : null,
        usedCount: Number(data.usedCount ?? 0),
        isVaultEncrypted: Boolean(data.isVaultEncrypted),
        wrappedSharedDek: data.wrappedSharedDek ?? null,
        createdAt: toIsoString(data.createdAt),
        updatedAt: toIsoString(data.updatedAt)
    };
}
async function tryDecryptEnvelope(dek, rawEnvelope, aad) {
    if (!dek || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["isEncryptedEnvelope"])(rawEnvelope)) return null;
    try {
        return await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["decryptJsonWithDek"])(dek, rawEnvelope, aad);
    } catch  {
        return null;
    }
}
async function loadOwnerAccessGrants(uid) {
    const path = "accessGrants";
    try {
        const q = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], path), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(200));
        const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])(q);
        return snap.docs.map((d)=>parseAccessGrantDoc(d.id, d.data()));
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].LIST, path);
    }
}
async function loadOwnerShareLinks(uid) {
    const path = "shareLinks";
    try {
        const q = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], path), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(100));
        const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])(q);
        return snap.docs.map((d)=>parseShareLinkDoc(d.id, d.data()));
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].LIST, path);
    }
}
async function loadIncomingAccessGrants(uid, email) {
    const path = "accessGrants";
    const byId = new Map();
    try {
        const uidSnap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], path), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("granteeUid", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(150)));
        for (const d of uidSnap.docs){
            const parsed = parseAccessGrantDoc(d.id, d.data());
            if (parsed.ownerId !== uid) {
                byId.set(parsed.id, parsed);
            }
        }
        if (email) {
            const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeEmail"])(email);
            const emailSnap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], path), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("granteeEmailNormalized", "==", normalized), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(150)));
            for (const d of emailSnap.docs){
                const parsed = parseAccessGrantDoc(d.id, d.data());
                if (parsed.ownerId !== uid) {
                    byId.set(parsed.id, parsed);
                }
            }
        }
        return Array.from(byId.values()).sort((a, b)=>b.updatedAt.localeCompare(a.updatedAt));
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].LIST, path);
    }
}
async function upsertAccessGrantAndMemberGate(params) {
    const { grant, isNew, allContainerGrantsAfter, folders, documents } = params;
    const grantRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "accessGrants", grant.id);
    const batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"]);
    if (isNew) {
        batch.set(grantRef, stripUndefined({
            id: grant.id,
            ownerId: grant.ownerId,
            ownerName: grant.ownerName,
            ownerEmail: grant.ownerEmail ?? null,
            granteeUid: grant.granteeUid ?? null,
            granteeEmailNormalized: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeEmail"])(grant.granteeEmailNormalized),
            granteeDisplayName: grant.granteeDisplayName || grant.granteeEmailNormalized,
            containerType: grant.containerType,
            containerId: grant.containerId,
            containerName: grant.containerName,
            resourceType: grant.resourceType,
            resourceId: grant.resourceId,
            resourceLabel: grant.resourceLabel,
            scopeFolderIds: grant.scopeFolderIds ?? null,
            role: grant.role,
            status: grant.status,
            expiresAt: toFirestoreTimestampOrNull(grant.expiresAt),
            shareLinkId: grant.shareLinkId ?? null,
            isVaultEncrypted: Boolean(grant.isVaultEncrypted),
            wrappedSharedDek: grant.wrappedSharedDek ?? null,
            createdByUid: grant.createdByUid ?? grant.ownerId,
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])(),
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        }));
    } else {
        batch.update(grantRef, stripUndefined({
            role: grant.role,
            status: grant.status,
            expiresAt: toFirestoreTimestampOrNull(grant.expiresAt),
            resourceLabel: grant.resourceLabel,
            containerName: grant.containerName,
            scopeFolderIds: grant.scopeFolderIds ?? null,
            granteeDisplayName: grant.granteeDisplayName || grant.granteeEmailNormalized,
            wrappedSharedDek: grant.wrappedSharedDek ?? null,
            isVaultEncrypted: Boolean(grant.isVaultEncrypted),
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        }));
    }
    if (grant.granteeUid) {
        const compiled = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["compileMemberGate"])({
            ownerId: grant.ownerId,
            containerType: grant.containerType,
            containerId: grant.containerId,
            memberUid: grant.granteeUid,
            memberEmail: grant.granteeEmailNormalized,
            folders,
            documents,
            grants: allContainerGrantsAfter
        });
        const mRef = memberDocRef(grant.ownerId, grant.containerType, grant.containerId, grant.granteeUid);
        batch.set(mRef, stripUndefined({
            uid: compiled.uid,
            ownerId: compiled.ownerId,
            containerType: compiled.containerType,
            containerId: compiled.containerId,
            containerRole: compiled.containerRole,
            allowedFolderIds: compiled.allowedFolderIds,
            editableFolderIds: compiled.editableFolderIds,
            readOnlyFolderIds: compiled.readOnlyFolderIds,
            deniedFolderIds: compiled.deniedFolderIds,
            allowedDocumentIds: compiled.allowedDocumentIds,
            editableDocumentIds: compiled.editableDocumentIds,
            readOnlyDocumentIds: compiled.readOnlyDocumentIds,
            deniedDocumentIds: compiled.deniedDocumentIds,
            status: compiled.status,
            expiresAt: toFirestoreTimestampOrNull(compiled.expiresAt),
            sourceGrantId: grant.id,
            wrappedSharedDek: compiled.wrappedSharedDek ?? null,
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        }));
    }
    try {
        await batch.commit();
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, isNew ? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].CREATE : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].UPDATE, `accessGrants/${grant.id}`);
    }
}
async function revokeAccessGrantAndRecompileGate(params) {
    const { grant, allContainerGrantsAfter, folders, documents } = params;
    const grantRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "accessGrants", grant.id);
    const batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"]);
    batch.update(grantRef, {
        status: "revoked",
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    });
    if (grant.granteeUid) {
        const compiled = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["compileMemberGate"])({
            ownerId: grant.ownerId,
            containerType: grant.containerType,
            containerId: grant.containerId,
            memberUid: grant.granteeUid,
            memberEmail: grant.granteeEmailNormalized,
            folders,
            documents,
            grants: allContainerGrantsAfter
        });
        const mRef = memberDocRef(grant.ownerId, grant.containerType, grant.containerId, grant.granteeUid);
        batch.set(mRef, stripUndefined({
            uid: compiled.uid,
            ownerId: compiled.ownerId,
            containerType: compiled.containerType,
            containerId: compiled.containerId,
            containerRole: compiled.containerRole,
            allowedFolderIds: compiled.allowedFolderIds,
            editableFolderIds: compiled.editableFolderIds,
            readOnlyFolderIds: compiled.readOnlyFolderIds,
            deniedFolderIds: compiled.deniedFolderIds,
            allowedDocumentIds: compiled.allowedDocumentIds,
            editableDocumentIds: compiled.editableDocumentIds,
            readOnlyDocumentIds: compiled.readOnlyDocumentIds,
            deniedDocumentIds: compiled.deniedDocumentIds,
            status: compiled.status,
            expiresAt: toFirestoreTimestampOrNull(compiled.expiresAt),
            wrappedSharedDek: compiled.wrappedSharedDek ?? null,
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        }));
    }
    try {
        await batch.commit();
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].UPDATE, `accessGrants/${grant.id}`);
    }
}
async function createShareLinkInFirestore(link) {
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "shareLinks", link.id);
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["setDoc"])(ref, stripUndefined({
            id: link.id,
            ownerId: link.ownerId,
            ownerName: link.ownerName,
            containerType: link.containerType,
            containerId: link.containerId,
            containerName: link.containerName,
            resourceType: link.resourceType,
            resourceId: link.resourceId,
            resourceLabel: link.resourceLabel,
            scopeFolderIds: link.scopeFolderIds ?? null,
            role: link.role,
            status: "active",
            expiresAt: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["Timestamp"].fromDate(new Date(link.expiresAt)),
            maxUses: link.maxUses ?? null,
            usedCount: 0,
            isVaultEncrypted: Boolean(link.isVaultEncrypted),
            wrappedSharedDek: link.wrappedSharedDek ?? null,
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])(),
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        }));
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].CREATE, `shareLinks/${link.id}`);
    }
}
async function revokeShareLinkInFirestore(linkId) {
    const ref = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "shareLinks", linkId);
    try {
        await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["updateDoc"])(ref, {
            status: "revoked",
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        });
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].UPDATE, `shareLinks/${linkId}`);
    }
}
function toExistingSelfGateSnapshot(existingGateData) {
    if (!existingGateData) return null;
    return {
        status: existingGateData.status === "revoked" ? "revoked" : "active",
        containerRole: existingGateData.containerRole ?? "none",
        allowedFolderIds: Array.isArray(existingGateData.allowedFolderIds) ? existingGateData.allowedFolderIds.filter((id)=>typeof id === "string") : [],
        editableFolderIds: Array.isArray(existingGateData.editableFolderIds) ? existingGateData.editableFolderIds.filter((id)=>typeof id === "string") : [],
        allowedDocumentIds: Array.isArray(existingGateData.allowedDocumentIds) ? existingGateData.allowedDocumentIds.filter((id)=>typeof id === "string") : [],
        editableDocumentIds: Array.isArray(existingGateData.editableDocumentIds) ? existingGateData.editableDocumentIds.filter((id)=>typeof id === "string") : [],
        expiresAt: toNullableIsoString(existingGateData.expiresAt),
        wrappedSharedDek: existingGateData.wrappedSharedDek ?? null
    };
}
function buildMergedSelfMemberGatePayload(params) {
    const { grant, uid, existingGateData, includeDeniedFields } = params;
    const merged = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["mergeSelfMemberGateState"])({
        existing: toExistingSelfGateSnapshot(existingGateData),
        grant
    });
    if (!includeDeniedFields) {
        // Update path: only include self-updatable keys permitted by Firestore rules (never touch denied/readOnly)
        return stripUndefined({
            containerRole: merged.containerRole,
            allowedFolderIds: merged.allowedFolderIds,
            editableFolderIds: merged.editableFolderIds,
            allowedDocumentIds: merged.allowedDocumentIds,
            editableDocumentIds: merged.editableDocumentIds,
            status: merged.status,
            expiresAt: toFirestoreTimestampOrNull(merged.expiresAt),
            sourceGrantId: merged.sourceGrantId,
            wrappedSharedDek: merged.wrappedSharedDek,
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        });
    }
    const isFolderGrant = grant.resourceType === "folder" || grant.resourceType === "global_folder";
    const isDocGrant = grant.resourceType === "document" || grant.resourceType === "global_document";
    const isEditableRole = grant.role === "editor" || grant.role === "admin";
    return stripUndefined({
        uid,
        ownerId: grant.ownerId,
        containerType: grant.containerType,
        containerId: grant.containerId,
        containerRole: merged.containerRole,
        allowedFolderIds: merged.allowedFolderIds,
        editableFolderIds: merged.editableFolderIds,
        readOnlyFolderIds: isFolderGrant && !isEditableRole ? merged.allowedFolderIds : [],
        deniedFolderIds: [],
        allowedDocumentIds: merged.allowedDocumentIds,
        editableDocumentIds: merged.editableDocumentIds,
        readOnlyDocumentIds: isDocGrant && !isEditableRole ? merged.allowedDocumentIds : [],
        deniedDocumentIds: [],
        status: merged.status,
        expiresAt: toFirestoreTimestampOrNull(merged.expiresAt),
        sourceGrantId: merged.sourceGrantId,
        wrappedSharedDek: merged.wrappedSharedDek,
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    });
}
async function respondToPendingGrantInFirestore(params) {
    const { grant, uid, displayName, decision } = params;
    const grantRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "accessGrants", grant.id);
    if (decision === "decline") {
        try {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["updateDoc"])(grantRef, {
                status: "declined",
                granteeUid: uid,
                granteeDisplayName: displayName,
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            });
            return {
                ...grant,
                status: "declined",
                granteeUid: uid,
                granteeDisplayName: displayName,
                updatedAt: new Date().toISOString()
            };
        } catch (error) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].UPDATE, `accessGrants/${grant.id}`);
        }
    }
    const mRef = memberDocRef(grant.ownerId, grant.containerType, grant.containerId, uid);
    let existingGateData = null;
    try {
        const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])(mRef);
        existingGateData = snap.exists() ? snap.data() : null;
    } catch  {
        existingGateData = null;
    }
    const batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"]);
    batch.update(grantRef, {
        status: "active",
        granteeUid: uid,
        granteeDisplayName: displayName,
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    });
    if (grant.role !== "deny") {
        if (existingGateData) {
            batch.update(mRef, buildMergedSelfMemberGatePayload({
                grant,
                uid,
                existingGateData,
                includeDeniedFields: false
            }));
        } else {
            batch.set(mRef, buildMergedSelfMemberGatePayload({
                grant,
                uid,
                existingGateData: null,
                includeDeniedFields: true
            }));
        }
    }
    try {
        await batch.commit();
        return {
            ...grant,
            status: "active",
            granteeUid: uid,
            granteeDisplayName: displayName,
            updatedAt: new Date().toISOString()
        };
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].UPDATE, `accessGrants/${grant.id}`);
    }
}
async function redeemShareLinkInFirestore(params) {
    const linkId = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$share$2d$crypto$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["hashShareTokenToLinkId"])(params.token);
    const linkRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "shareLinks", linkId);
    let linkSnap;
    try {
        linkSnap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])(linkRef);
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].GET, `shareLinks/${linkId}`);
    }
    if (!linkSnap.exists()) {
        throw new Error("لینک اشتراک‌گذاری یافت نشد، منقضی شده یا لغو گردیده است.");
    }
    const link = parseShareLinkDoc(linkSnap.id, linkSnap.data());
    if (link.status !== "active") {
        throw new Error("این لینک اشتراک‌گذاری توسط مالک لغو شده است.");
    }
    if (Date.parse(link.expiresAt) <= Date.now()) {
        throw new Error("مهلت اعتبار این لینک اشتراک‌گذاری به پایان رسیده است.");
    }
    if (link.maxUses !== null && link.usedCount >= link.maxUses) {
        throw new Error("سقف مجاز استفاده از این لینک اشتراک‌گذاری تکمیل شده است.");
    }
    if (link.ownerId === params.uid) {
        throw new Error("شما مالک این منبع هستید و نیازی به باز کردن لینک اشتراک‌گذاری ندارید.");
    }
    const grantId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(`grant_${link.id.slice(0, 28)}_${params.uid.slice(0, 18)}`, "grant");
    // Idempotency: if this collaborator already redeemed this exact share link and it is still active, reuse it cleanly
    try {
        const existingGrantSnap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "accessGrants", grantId));
        if (existingGrantSnap.exists()) {
            const existingGrant = parseAccessGrantDoc(existingGrantSnap.id, existingGrantSnap.data());
            const isExpired = Boolean(existingGrant.expiresAt) && Date.parse(existingGrant.expiresAt) <= Date.now();
            if (existingGrant.status === "active" && !isExpired) {
                return {
                    grant: existingGrant,
                    link
                };
            }
            if (existingGrant.status === "revoked") {
                throw new Error("دسترسی پیشین شما از طریق این لینک لغو شده است.");
            }
        }
    } catch (err) {
        if (err instanceof Error && err.message.includes("لغو شده")) {
            throw err;
        }
    // Non-existent grant triggers normal creation below
    }
    const nowIso = new Date().toISOString();
    const newGrant = {
        id: grantId,
        ownerId: link.ownerId,
        ownerName: link.ownerName,
        granteeUid: params.uid,
        granteeEmailNormalized: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["normalizeEmail"])(params.email),
        granteeDisplayName: params.displayName || params.email,
        containerType: link.containerType,
        containerId: link.containerId,
        containerName: link.containerName,
        resourceType: link.resourceType,
        resourceId: link.resourceId,
        resourceLabel: link.resourceLabel,
        scopeFolderIds: link.scopeFolderIds,
        role: link.role,
        status: "active",
        expiresAt: link.expiresAt,
        shareLinkId: link.id,
        isVaultEncrypted: Boolean(link.isVaultEncrypted),
        wrappedSharedDek: link.wrappedSharedDek ?? null,
        createdByUid: params.uid,
        createdAt: nowIso,
        updatedAt: nowIso
    };
    const mRef = memberDocRef(link.ownerId, link.containerType, link.containerId, params.uid);
    let existingGateData = null;
    try {
        const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])(mRef);
        existingGateData = snap.exists() ? snap.data() : null;
    } catch  {
        existingGateData = null;
    }
    const batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"]);
    batch.set((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], "accessGrants", grantId), stripUndefined({
        id: newGrant.id,
        ownerId: newGrant.ownerId,
        ownerName: newGrant.ownerName,
        granteeUid: newGrant.granteeUid,
        granteeEmailNormalized: newGrant.granteeEmailNormalized,
        granteeDisplayName: newGrant.granteeDisplayName,
        containerType: newGrant.containerType,
        containerId: newGrant.containerId,
        containerName: newGrant.containerName,
        resourceType: newGrant.resourceType,
        resourceId: newGrant.resourceId,
        resourceLabel: newGrant.resourceLabel,
        scopeFolderIds: newGrant.scopeFolderIds ?? null,
        role: newGrant.role,
        status: "active",
        expiresAt: toFirestoreTimestampOrNull(newGrant.expiresAt),
        shareLinkId: newGrant.shareLinkId,
        isVaultEncrypted: Boolean(newGrant.isVaultEncrypted),
        wrappedSharedDek: newGrant.wrappedSharedDek ?? null,
        createdByUid: params.uid,
        createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])(),
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    }));
    if (existingGateData) {
        batch.update(mRef, buildMergedSelfMemberGatePayload({
            grant: newGrant,
            uid: params.uid,
            existingGateData,
            includeDeniedFields: false
        }));
    } else {
        batch.set(mRef, buildMergedSelfMemberGatePayload({
            grant: newGrant,
            uid: params.uid,
            existingGateData: null,
            includeDeniedFields: true
        }));
    }
    batch.update(linkRef, {
        usedCount: link.usedCount + 1,
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    });
    try {
        await batch.commit();
        return {
            grant: newGrant,
            link: {
                ...link,
                usedCount: link.usedCount + 1
            }
        };
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].WRITE, `shareLinks/${link.id}`);
    }
}
async function loadSharedContainerContent(params) {
    const { grant, callerUid, callerEmail, allIncomingGrantsForContainer, sharedDek } = params;
    const cRef = containerDocRef(grant.ownerId, grant.containerType, grant.containerId);
    const mRef = memberDocRef(grant.ownerId, grant.containerType, grant.containerId, callerUid);
    let containerSnap;
    let memberSnap;
    try {
        [containerSnap, memberSnap] = await Promise.all([
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])(cRef),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])(mRef)
        ]);
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].GET, cRef.path);
    }
    if (!containerSnap.exists()) {
        throw new Error("منبع اشتراک‌گذاری‌شده دیگر در دسترس نیست.");
    }
    const cData = containerSnap.data();
    const aadScopeId = grant.containerType === "global_library" ? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"] : grant.containerId;
    const containerAad = grant.containerType === "global_library" ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(grant.ownerId, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "globalLibrary", "main") : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(grant.ownerId, grant.containerId, "workspaces", grant.containerId);
    const decryptedContainer = await tryDecryptEnvelope(sharedDek, cData.encryptedPayload, containerAad);
    const containerName = decryptedContainer?.name ?? String(cData.name ?? grant.containerName);
    const rawFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(Array.isArray(decryptedContainer?.folders) ? decryptedContainer.folders : Array.isArray(cData.folders) ? cData.folders : []);
    const gateData = memberSnap.exists() ? memberSnap.data() : null;
    const gate = gateData ? {
        uid: String(gateData.uid ?? callerUid),
        ownerId: String(gateData.ownerId ?? grant.ownerId),
        containerType: grant.containerType,
        containerId: grant.containerId,
        containerRole: gateData.containerRole ?? "none",
        allowedFolderIds: Array.isArray(gateData.allowedFolderIds) ? gateData.allowedFolderIds : [],
        editableFolderIds: Array.isArray(gateData.editableFolderIds) ? gateData.editableFolderIds : [],
        readOnlyFolderIds: Array.isArray(gateData.readOnlyFolderIds) ? gateData.readOnlyFolderIds : [],
        deniedFolderIds: Array.isArray(gateData.deniedFolderIds) ? gateData.deniedFolderIds : [],
        allowedDocumentIds: Array.isArray(gateData.allowedDocumentIds) ? gateData.allowedDocumentIds : [],
        editableDocumentIds: Array.isArray(gateData.editableDocumentIds) ? gateData.editableDocumentIds : [],
        readOnlyDocumentIds: Array.isArray(gateData.readOnlyDocumentIds) ? gateData.readOnlyDocumentIds : [],
        deniedDocumentIds: Array.isArray(gateData.deniedDocumentIds) ? gateData.deniedDocumentIds : [],
        status: gateData.status === "revoked" ? "revoked" : "active",
        expiresAt: toNullableIsoString(gateData.expiresAt),
        wrappedSharedDek: gateData.wrappedSharedDek ?? null,
        updatedAt: toIsoString(gateData.updatedAt)
    } : null;
    const docsPath = containerSubcollectionPath(grant.ownerId, grant.containerType, grant.containerId, "documents");
    const sectionsPath = containerSubcollectionPath(grant.ownerId, grant.containerType, grant.containerId, "sections");
    const chunksPath = containerSubcollectionPath(grant.ownerId, grant.containerType, grant.containerId, "chunks");
    const tablesPath = containerSubcollectionPath(grant.ownerId, grant.containerType, grant.containerId, "tables");
    const factsPath = containerSubcollectionPath(grant.ownerId, grant.containerType, grant.containerId, "facts");
    // Fetch permitted documents without violating Firestore static rule query predicates
    const docMap = new Map();
    const hasDeniedDocs = Boolean(gate && gate.deniedDocumentIds.length > 0);
    const canListWholeContainer = gate && gate.containerRole !== "none" && gate.deniedFolderIds.length === 0 && !hasDeniedDocs;
    try {
        if (canListWholeContainer) {
            const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], docsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", grant.ownerId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(150)));
            for (const d of snap.docs){
                docMap.set(d.id, d.data());
            }
        } else if (hasDeniedDocs && gate) {
            // Try single-field `id not-in deniedDocumentIds` first when <= 10 denied docs and no denied folders
            // so newly uploaded documents by owner or collaborator appear immediately without stale allowedDocumentIds.
            let fetchedViaNotIn = false;
            if (gate.containerRole !== "none" && gate.deniedFolderIds.length === 0 && gate.deniedDocumentIds.length > 0 && gate.deniedDocumentIds.length <= 10) {
                try {
                    const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], docsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("id", "not-in", gate.deniedDocumentIds), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(150)));
                    for (const d of snap.docs){
                        if (!gate.deniedDocumentIds.includes(d.id)) {
                            docMap.set(d.id, d.data());
                        }
                    }
                    fetchedViaNotIn = true;
                } catch  {
                    fetchedViaNotIn = false;
                }
            }
            if (!fetchedViaNotIn) {
                // Fallback: fetch authorized document IDs via batched `getDoc` calls
                const allowedIds = gate.allowedDocumentIds.filter((id)=>!gate.deniedDocumentIds.includes(id)).slice(0, 150);
                for(let i = 0; i < allowedIds.length; i += 20){
                    const chunkIds = allowedIds.slice(i, i + 20);
                    const snaps = await Promise.all(chunkIds.map(async (id)=>{
                        try {
                            return await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], docsPath, id));
                        } catch  {
                            return null;
                        }
                    }));
                    for (const snap of snaps){
                        if (snap && snap.exists()) {
                            docMap.set(snap.id, snap.data());
                        }
                    }
                }
            }
        } else {
            // If container-level collaborator has denied folders (but no denied individual docs), include root-level docs too
            if (gate && gate.containerRole !== "none") {
                const rootSnap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], docsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("folderId", "==", null), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(100)));
                for (const d of rootSnap.docs){
                    docMap.set(d.id, d.data());
                }
            }
            const folderIdsToFetch = gate ? gate.containerRole !== "none" ? rawFolders.map((f)=>f.id).filter((fid)=>!gate.deniedFolderIds.includes(fid)) : gate.allowedFolderIds.filter((fid)=>!gate.deniedFolderIds.includes(fid)) : grant.resourceType === "folder" || grant.resourceType === "global_folder" ? grant.scopeFolderIds?.length ? grant.scopeFolderIds : [
                grant.resourceId
            ] : [];
            // Query folders in slices of 10 to stay well within Firestore `in` operator limits
            for(let i = 0; i < folderIdsToFetch.length; i += 10){
                const slice = folderIdsToFetch.slice(i, i + 10);
                if (slice.length === 0) continue;
                const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], docsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("folderId", "in", slice), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(100)));
                for (const d of snap.docs){
                    if (!gate?.deniedDocumentIds.includes(d.id)) {
                        docMap.set(d.id, d.data());
                    }
                }
            }
            const directDocIds = gate ? gate.allowedDocumentIds.filter((id)=>!gate.deniedDocumentIds.includes(id)) : grant.resourceType === "document" || grant.resourceType === "global_document" ? [
                grant.resourceId
            ] : [];
            for (const directDocId of directDocIds.slice(0, 40)){
                if (docMap.has(directDocId)) continue;
                try {
                    const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], docsPath, directDocId));
                    if (snap.exists()) {
                        docMap.set(snap.id, snap.data());
                    }
                } catch  {
                // Skip individual unreadable doc
                }
            }
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].LIST, docsPath);
    }
    const parsedDocs = [];
    for (const [docId, d] of docMap.entries()){
        // Skip trashed Global Library documents from active shared view
        if (grant.containerType === "global_library" && d.deletedAt != null) {
            continue;
        }
        const decryptedDoc = await tryDecryptEnvelope(sharedDek, d.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(grant.ownerId, aadScopeId, "documents", docId));
        const sections = [];
        const chunks = [];
        const rawTableShards = [];
        const facts = [];
        try {
            const [sSnap, cSnap, tSnap, fSnap] = await Promise.all([
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], sectionsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("documentId", "==", docId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(150))).catch(()=>null),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], chunksPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("documentId", "==", docId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(400))),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], tablesPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("documentId", "==", docId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(200))),
                (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], factsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("documentId", "==", docId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(250)))
            ]);
            if (sSnap) {
                for (const sec of sSnap.docs){
                    const sData = sec.data();
                    const secId = String(sData.id ?? sec.id);
                    const decSec = await tryDecryptEnvelope(sharedDek, sData.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(grant.ownerId, aadScopeId, "sections", secId));
                    sections.push({
                        id: secId,
                        documentId: docId,
                        position: typeof sData.position === "number" ? sData.position : 0,
                        title: String(decSec?.title ?? sData.title ?? "بخش"),
                        headingPath: String(decSec?.headingPath ?? sData.headingPath ?? ""),
                        text: String(decSec?.text ?? sData.text ?? ""),
                        startLine: typeof sData.startLine === "number" ? sData.startLine : 1,
                        endLine: typeof sData.endLine === "number" ? sData.endLine : 1,
                        pageStart: typeof sData.pageStart === "number" ? sData.pageStart : undefined,
                        pageEnd: typeof sData.pageEnd === "number" ? sData.pageEnd : undefined,
                        childChunkIds: Array.isArray(sData.childChunkIds) ? sData.childChunkIds : [],
                        isTableSection: typeof sData.isTableSection === "boolean" ? sData.isTableSection : undefined,
                        tokenEstimate: typeof sData.tokenEstimate === "number" ? sData.tokenEstimate : 0,
                        domains: Array.isArray(decSec?.domains) ? decSec.domains : Array.isArray(sData.domains) ? sData.domains : [],
                        sectionSummary: String(decSec?.sectionSummary ?? sData.sectionSummary ?? ""),
                        entities: Array.isArray(decSec?.entities) ? decSec.entities : Array.isArray(sData.entities) ? sData.entities : undefined,
                        temporalSpans: Array.isArray(decSec?.temporalSpans) ? decSec.temporalSpans : Array.isArray(sData.temporalSpans) ? sData.temporalSpans : undefined,
                        definedTerms: Array.isArray(decSec?.definedTerms) ? decSec.definedTerms : Array.isArray(sData.definedTerms) ? sData.definedTerms : undefined,
                        keyClaimsOrEvents: Array.isArray(decSec?.keyClaimsOrEvents) ? decSec.keyClaimsOrEvents : Array.isArray(sData.keyClaimsOrEvents) ? sData.keyClaimsOrEvents : undefined,
                        crossReferences: Array.isArray(decSec?.crossReferences) ? decSec.crossReferences : Array.isArray(sData.crossReferences) ? sData.crossReferences : undefined,
                        adaptiveAttributes: Array.isArray(decSec?.adaptiveAttributes) ? decSec.adaptiveAttributes : Array.isArray(sData.adaptiveAttributes) ? sData.adaptiveAttributes : undefined,
                        sensitivityFlags: Array.isArray(decSec?.sensitivityFlags) ? decSec.sensitivityFlags : Array.isArray(sData.sensitivityFlags) ? sData.sensitivityFlags : undefined,
                        extractionSource: sData.extractionSource === "llm" ? "llm" : "deterministic_fallback",
                        extractionError: typeof sData.extractionError === "string" ? sData.extractionError : undefined
                    });
                }
            }
            for (const ch of cSnap.docs){
                const chData = ch.data();
                const chId = String(chData.id ?? ch.id);
                const decChunk = await tryDecryptEnvelope(sharedDek, chData.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(grant.ownerId, aadScopeId, "chunks", chId));
                chunks.push({
                    id: chId,
                    section: String(decChunk?.section ?? chData.section ?? "متن"),
                    pageLabel: String(decChunk?.pageLabel ?? chData.pageLabel ?? "صفحه ۱"),
                    text: String(decChunk?.text ?? chData.text ?? ""),
                    position: typeof chData.position === "number" ? chData.position : undefined,
                    startLine: typeof chData.startLine === "number" ? chData.startLine : undefined,
                    endLine: typeof chData.endLine === "number" ? chData.endLine : undefined,
                    pageStart: typeof chData.pageStart === "number" ? chData.pageStart : undefined,
                    pageEnd: typeof chData.pageEnd === "number" ? chData.pageEnd : undefined,
                    parentSectionId: typeof chData.parentSectionId === "string" ? chData.parentSectionId : undefined,
                    headingPath: typeof (decChunk?.headingPath ?? chData.headingPath) === "string" ? decChunk?.headingPath ?? chData.headingPath : undefined,
                    llmContext: typeof (decChunk?.llmContext ?? chData.llmContext) === "string" ? decChunk?.llmContext ?? chData.llmContext : undefined,
                    embeddingIndexId: typeof chData.embeddingIndexId === "string" ? chData.embeddingIndexId : undefined,
                    embedding: Array.isArray(decChunk?.embedding) ? decChunk.embedding : Array.isArray(chData.embedding) ? chData.embedding : undefined,
                    isTable: typeof chData.isTable === "boolean" ? chData.isTable : undefined,
                    crossReferences: Array.isArray(decChunk?.crossReferences) ? decChunk.crossReferences : Array.isArray(chData.crossReferences) ? chData.crossReferences : undefined,
                    inheritedDomains: Array.isArray(decChunk?.inheritedDomains) ? decChunk.inheritedDomains : Array.isArray(chData.inheritedDomains) ? chData.inheritedDomains : undefined,
                    inheritedEntities: Array.isArray(decChunk?.inheritedEntities) ? decChunk.inheritedEntities : Array.isArray(chData.inheritedEntities) ? chData.inheritedEntities : undefined,
                    boundDefinitions: Array.isArray(decChunk?.boundDefinitions) ? decChunk.boundDefinitions : Array.isArray(chData.boundDefinitions) ? chData.boundDefinitions : undefined
                });
            }
            for (const tb of tSnap.docs){
                const tbData = tb.data();
                const shardId = String(tbData.id ?? tb.id);
                const parentTableId = typeof tbData.parentTableId === "string" && tbData.parentTableId ? tbData.parentTableId : shardId;
                const decTable = await tryDecryptEnvelope(sharedDek, tbData.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(grant.ownerId, aadScopeId, "tables", shardId));
                rawTableShards.push({
                    id: shardId,
                    parentTableId,
                    shardIndex: typeof tbData.shardIndex === "number" ? tbData.shardIndex : 0,
                    documentId: docId,
                    documentTitle: String(decTable?.documentTitle ?? tbData.documentTitle ?? ""),
                    sheetName: typeof (decTable?.sheetName ?? tbData.sheetName) === "string" ? decTable?.sheetName ?? tbData.sheetName : undefined,
                    headers: Array.isArray(decTable?.headers) ? decTable.headers : Array.isArray(tbData.headers) ? tbData.headers : [],
                    rows: Array.isArray(decTable?.rows) ? decTable.rows : Array.isArray(tbData.rows) ? tbData.rows : [],
                    rowCount: typeof tbData.rowCount === "number" ? tbData.rowCount : 0,
                    truncatedRows: typeof tbData.truncatedRows === "number" ? tbData.truncatedRows : undefined,
                    currencyUnit: typeof (decTable?.currencyUnit ?? tbData.currencyUnit) === "string" ? decTable?.currencyUnit ?? tbData.currencyUnit : undefined,
                    jalaliDate: typeof (decTable?.jalaliDate ?? tbData.jalaliDate) === "string" ? decTable?.jalaliDate ?? tbData.jalaliDate : undefined,
                    isoDate: typeof (decTable?.isoDate ?? tbData.isoDate) === "string" ? decTable?.isoDate ?? tbData.isoDate : undefined,
                    parentSectionId: typeof tbData.parentSectionId === "string" ? tbData.parentSectionId : undefined,
                    tablePurpose: typeof (decTable?.tablePurpose ?? tbData.tablePurpose) === "string" ? decTable?.tablePurpose ?? tbData.tablePurpose : undefined,
                    columnSemantics: Array.isArray(decTable?.columnSemantics) ? decTable.columnSemantics : Array.isArray(tbData.columnSemantics) ? tbData.columnSemantics : undefined,
                    footnotes: Array.isArray(decTable?.footnotes) ? decTable.footnotes : Array.isArray(tbData.footnotes) ? tbData.footnotes : undefined,
                    keyTakeaways: Array.isArray(decTable?.keyTakeaways) ? decTable.keyTakeaways : Array.isArray(tbData.keyTakeaways) ? tbData.keyTakeaways : undefined,
                    extractionSource: tbData.extractionSource === "llm" || tbData.extractionSource === "deterministic_fallback" ? tbData.extractionSource : undefined
                });
            }
            for (const fc of fSnap.docs){
                const fcData = fc.data();
                const factId = String(fcData.id ?? fc.id);
                const decFact = await tryDecryptEnvelope(sharedDek, fcData.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(grant.ownerId, aadScopeId, "facts", factId));
                facts.push({
                    id: factId,
                    documentId: docId,
                    documentTitle: String(decFact?.documentTitle ?? fcData.documentTitle ?? ""),
                    chunkId: typeof fcData.chunkId === "string" ? fcData.chunkId : undefined,
                    metric: String(decFact?.metric ?? fcData.metric ?? ""),
                    entity: typeof (decFact?.entity ?? fcData.entity) === "string" ? decFact?.entity ?? fcData.entity : undefined,
                    numericValue: Number(decFact?.numericValue ?? fcData.numericValue ?? 0),
                    rawValueText: String(decFact?.rawValueText ?? fcData.rawValueText ?? ""),
                    unit: typeof (decFact?.unit ?? fcData.unit) === "string" ? decFact?.unit ?? fcData.unit : undefined,
                    currency: typeof (decFact?.currency ?? fcData.currency) === "string" ? decFact?.currency ?? fcData.currency : undefined,
                    jalaliDate: typeof (decFact?.jalaliDate ?? fcData.jalaliDate) === "string" ? decFact?.jalaliDate ?? fcData.jalaliDate : undefined,
                    isoDate: typeof (decFact?.isoDate ?? fcData.isoDate) === "string" ? decFact?.isoDate ?? fcData.isoDate : undefined,
                    fiscalPeriod: typeof (decFact?.fiscalPeriod ?? fcData.fiscalPeriod) === "string" ? decFact?.fiscalPeriod ?? fcData.fiscalPeriod : undefined,
                    confidence: typeof fcData.confidence === "number" ? fcData.confidence : undefined
                });
            }
        } catch  {
        // Child subcollections may be empty or restricted if document was just revoked
        }
        sections.sort((a, b)=>a.position - b.position);
        chunks.sort((a, b)=>(a.position ?? 0) - (b.position ?? 0));
        const reassembledTables = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$shared$2d$document$2d$helpers$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["reassembleShardedTables"])(rawTableShards).get(docId) ?? [];
        parsedDocs.push({
            id: docId,
            title: String(decryptedDoc?.title ?? d.title ?? "سند بدون عنوان"),
            format: d.format ?? "note",
            folderId: typeof d.folderId === "string" ? d.folderId : null,
            folderPath: typeof (decryptedDoc?.folderPath ?? d.folderPath) === "string" ? decryptedDoc?.folderPath ?? d.folderPath : undefined,
            origin: grant.containerType === "global_library" ? "global" : "workspace",
            originLabel: grant.containerType === "global_library" ? "مخزن سراسری" : containerName,
            contentSha256: typeof d.contentSha256 === "string" ? d.contentSha256 : undefined,
            preventDelete: d.preventDelete === true ? true : undefined,
            status: d.status ?? "ready",
            sizeBytes: typeof d.sizeBytes === "number" ? d.sizeBytes : 0,
            updatedAt: sharedDek && d.encryptedPayload ? "رمزنگاری‌شده (E2E)" : "همگام‌شده",
            summary: String(decryptedDoc?.summary ?? d.summary ?? ""),
            parseStrategy: typeof d.parseStrategy === "string" ? d.parseStrategy : undefined,
            chunkingPolicyVersion: typeof d.chunkingPolicyVersion === "string" ? d.chunkingPolicyVersion : undefined,
            embeddingIndexId: typeof d.embeddingIndexId === "string" ? d.embeddingIndexId : undefined,
            bidiWarning: typeof d.bidiWarning === "boolean" ? d.bidiWarning : undefined,
            triageScore: typeof d.triageScore === "number" ? d.triageScore : undefined,
            jalaliDate: decryptedDoc?.jalaliDate ?? d.jalaliDate,
            isoDate: decryptedDoc?.isoDate ?? d.isoDate,
            fiscalPeriod: decryptedDoc?.fiscalPeriod ?? d.fiscalPeriod,
            documentCategory: decryptedDoc?.documentCategory ?? d.documentCategory,
            domains: Array.isArray(decryptedDoc?.domains) ? decryptedDoc.domains : Array.isArray(d.domains) ? d.domains : undefined,
            detectedGenres: Array.isArray(decryptedDoc?.detectedGenres) ? decryptedDoc.detectedGenres : Array.isArray(d.detectedGenres) ? d.detectedGenres : undefined,
            timelineSummary: decryptedDoc?.timelineSummary ?? d.timelineSummary,
            sectionCount: typeof d.sectionCount === "number" ? d.sectionCount : sections.length > 0 ? sections.length : undefined,
            entityCount: typeof d.entityCount === "number" ? d.entityCount : undefined,
            glossaryCount: typeof d.glossaryCount === "number" ? d.glossaryCount : undefined,
            sensitivitySummary: Array.isArray(decryptedDoc?.sensitivitySummary) ? decryptedDoc.sensitivitySummary : Array.isArray(d.sensitivitySummary) ? d.sensitivitySummary : undefined,
            extractionStatus: d.extractionStatus === "complete" || d.extractionStatus === "partial" || d.extractionStatus === "fallback" ? d.extractionStatus : undefined,
            supersedesDocId: typeof d.supersedesDocId === "string" ? d.supersedesDocId : undefined,
            sections: sections.length > 0 ? sections : undefined,
            chunks,
            extractedTables: reassembledTables,
            extractedFacts: facts
        });
    }
    const syncedDocs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(parsedDocs, rawFolders, {
        preserveMissingFolders: true
    });
    const filtered = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["filterAccessibleContainerContent"])({
        user: {
            uid: callerUid,
            email: callerEmail
        },
        ownerId: grant.ownerId,
        containerType: grant.containerType,
        containerId: grant.containerId,
        folders: rawFolders,
        documents: syncedDocs,
        grants: allIncomingGrantsForContainer
    });
    return {
        containerName,
        folders: filtered.folders,
        documents: filtered.documents,
        gate
    };
}
const SHARED_BATCH_LIMIT = 340;
async function commitBatchedOps(ops, errorOp, errorPath) {
    try {
        for(let i = 0; i < ops.length; i += SHARED_BATCH_LIMIT){
            const slice = ops.slice(i, i + SHARED_BATCH_LIMIT);
            const batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"]);
            for (const op of slice){
                if (op.kind === "set" && op.data) {
                    batch.set(op.ref, op.data);
                } else if (op.kind === "update" && op.data) {
                    batch.update(op.ref, op.data);
                } else if (op.kind === "delete") {
                    batch.delete(op.ref);
                }
            }
            await batch.commit();
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, errorOp, errorPath);
    }
}
async function buildSharedDocumentChildOps(params) {
    const { ownerId, containerType, containerId, docId, docItem, sharedDek, keyVersion } = params;
    const aadScopeId = containerType === "global_library" ? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"] : containerId;
    const scopeField = containerType === "global_library" ? {
        libraryId: "main"
    } : {
        workspaceId: containerId
    };
    const sectionsPath = containerSubcollectionPath(ownerId, containerType, containerId, "sections");
    const chunksPath = containerSubcollectionPath(ownerId, containerType, containerId, "chunks");
    const tablesPath = containerSubcollectionPath(ownerId, containerType, containerId, "tables");
    const factsPath = containerSubcollectionPath(ownerId, containerType, containerId, "facts");
    const ops = [];
    const safeDocTitle = (docItem.title || "سند بدون عنوان").slice(0, 250);
    for(let i = 0; i < Math.min(docItem.sections?.length ?? 0, 150); i += 1){
        const sec = docItem.sections[i];
        const secId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(sec.id, `sec_${i}`);
        const safeSecText = (sec.text && sec.text.length > 0 ? sec.text : " ").slice(0, 40000);
        const secPayload = sharedDek ? stripUndefined({
            id: secId,
            ownerId,
            ...scopeField,
            documentId: docId,
            position: sec.position ?? i + 1,
            title: ENCRYPTED_PLACEHOLDER,
            headingPath: ENCRYPTED_PLACEHOLDER,
            text: ENCRYPTED_PLACEHOLDER,
            startLine: sec.startLine ?? 1,
            endLine: sec.endLine ?? 1,
            pageStart: sec.pageStart,
            pageEnd: sec.pageEnd,
            childChunkIds: (sec.childChunkIds ?? []).slice(0, 64),
            isTableSection: sec.isTableSection,
            tokenEstimate: sec.tokenEstimate ?? 0,
            domains: [],
            sectionSummary: "",
            extractionSource: sec.extractionSource ?? "deterministic_fallback",
            extractionError: sec.extractionError?.slice(0, 300),
            encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(sharedDek, {
                title: (sec.title || "بخش").slice(0, 300),
                headingPath: (sec.headingPath || "").slice(0, 600),
                text: safeSecText,
                domains: (sec.domains ?? []).slice(0, 12),
                sectionSummary: (sec.sectionSummary || "").slice(0, 2000),
                entities: sec.entities?.slice(0, 40),
                temporalSpans: sec.temporalSpans?.slice(0, 30),
                definedTerms: sec.definedTerms?.slice(0, 30),
                keyClaimsOrEvents: sec.keyClaimsOrEvents?.slice(0, 24),
                crossReferences: sec.crossReferences?.slice(0, 32),
                adaptiveAttributes: sec.adaptiveAttributes?.slice(0, 30),
                sensitivityFlags: sec.sensitivityFlags?.slice(0, 8)
            }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(ownerId, aadScopeId, "sections", secId), keyVersion),
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])(),
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        }) : stripUndefined({
            id: secId,
            ownerId,
            ...scopeField,
            documentId: docId,
            position: sec.position ?? i + 1,
            title: (sec.title || "بخش").slice(0, 300),
            headingPath: (sec.headingPath || "").slice(0, 600),
            text: safeSecText,
            startLine: sec.startLine ?? 1,
            endLine: sec.endLine ?? 1,
            pageStart: sec.pageStart,
            pageEnd: sec.pageEnd,
            childChunkIds: (sec.childChunkIds ?? []).slice(0, 64),
            isTableSection: sec.isTableSection,
            tokenEstimate: sec.tokenEstimate ?? 0,
            domains: (sec.domains ?? []).slice(0, 12),
            sectionSummary: (sec.sectionSummary || "").slice(0, 2000),
            entities: sec.entities?.slice(0, 40),
            temporalSpans: sec.temporalSpans?.slice(0, 30),
            definedTerms: sec.definedTerms?.slice(0, 30),
            keyClaimsOrEvents: sec.keyClaimsOrEvents?.slice(0, 24),
            crossReferences: sec.crossReferences?.slice(0, 32),
            adaptiveAttributes: sec.adaptiveAttributes?.slice(0, 30),
            sensitivityFlags: sec.sensitivityFlags?.slice(0, 8),
            extractionSource: sec.extractionSource ?? "deterministic_fallback",
            extractionError: sec.extractionError?.slice(0, 300),
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])(),
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        });
        ops.push({
            kind: "set",
            ref: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], sectionsPath, secId),
            data: secPayload
        });
    }
    for(let i = 0; i < Math.min(docItem.chunks.length, 400); i += 1){
        const ch = docItem.chunks[i];
        const chId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(ch.id, `ch_${i}`);
        const safeText = (ch.text && ch.text.length > 0 ? ch.text : " ").slice(0, 12000);
        const chunkPayload = sharedDek ? stripUndefined({
            id: chId,
            ownerId,
            ...scopeField,
            documentId: docId,
            section: ENCRYPTED_PLACEHOLDER,
            pageLabel: ENCRYPTED_PLACEHOLDER,
            text: ENCRYPTED_PLACEHOLDER,
            position: ch.position ?? i + 1,
            startLine: ch.startLine,
            endLine: ch.endLine,
            pageStart: ch.pageStart,
            pageEnd: ch.pageEnd,
            parentSectionId: ch.parentSectionId?.slice(0, 128),
            embeddingIndexId: ch.embeddingIndexId?.slice(0, 128),
            isTable: ch.isTable,
            encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(sharedDek, {
                section: (ch.section || "متن").slice(0, 300),
                pageLabel: (ch.pageLabel || "صفحه ۱").slice(0, 120),
                text: safeText,
                headingPath: ch.headingPath?.slice(0, 600),
                llmContext: ch.llmContext?.slice(0, 1200),
                embedding: Array.isArray(ch.embedding) ? ch.embedding.slice(0, 3072) : undefined,
                crossReferences: Array.isArray(ch.crossReferences) ? ch.crossReferences.slice(0, 32) : undefined,
                inheritedDomains: Array.isArray(ch.inheritedDomains) ? ch.inheritedDomains.slice(0, 12) : undefined,
                inheritedEntities: Array.isArray(ch.inheritedEntities) ? ch.inheritedEntities.slice(0, 32) : undefined,
                boundDefinitions: Array.isArray(ch.boundDefinitions) ? ch.boundDefinitions.slice(0, 16) : undefined
            }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(ownerId, aadScopeId, "chunks", chId), keyVersion),
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])(),
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        }) : stripUndefined({
            id: chId,
            ownerId,
            ...scopeField,
            documentId: docId,
            section: (ch.section || "متن").slice(0, 300),
            pageLabel: (ch.pageLabel || "صفحه ۱").slice(0, 120),
            text: safeText,
            position: ch.position ?? i + 1,
            startLine: ch.startLine,
            endLine: ch.endLine,
            pageStart: ch.pageStart,
            pageEnd: ch.pageEnd,
            parentSectionId: ch.parentSectionId?.slice(0, 128),
            headingPath: ch.headingPath?.slice(0, 600),
            llmContext: ch.llmContext?.slice(0, 1200),
            embeddingIndexId: ch.embeddingIndexId?.slice(0, 128),
            embedding: Array.isArray(ch.embedding) ? ch.embedding.slice(0, 3072) : undefined,
            isTable: ch.isTable,
            crossReferences: Array.isArray(ch.crossReferences) ? ch.crossReferences.slice(0, 32) : undefined,
            inheritedDomains: Array.isArray(ch.inheritedDomains) ? ch.inheritedDomains.slice(0, 12) : undefined,
            inheritedEntities: Array.isArray(ch.inheritedEntities) ? ch.inheritedEntities.slice(0, 32) : undefined,
            boundDefinitions: Array.isArray(ch.boundDefinitions) ? ch.boundDefinitions.slice(0, 16) : undefined,
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])(),
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        });
        ops.push({
            kind: "set",
            ref: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], chunksPath, chId),
            data: chunkPayload
        });
    }
    for (const tbl of (docItem.extractedTables ?? []).slice(0, 20)){
        const shards = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$shared$2d$document$2d$helpers$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["planTableShards"])(tbl, Boolean(sharedDek));
        const tableTitle = (tbl.documentTitle || safeDocTitle).slice(0, 250);
        for (const shard of shards){
            const tablePayload = sharedDek ? stripUndefined({
                id: shard.shardId,
                ownerId,
                ...scopeField,
                documentId: docId,
                documentTitle: ENCRYPTED_PLACEHOLDER,
                parentSectionId: tbl.parentSectionId?.slice(0, 128),
                headers: [],
                rows: [],
                rowCount: shard.rowCount,
                truncatedRows: shard.truncatedRows,
                parentTableId: shard.parentTableId,
                shardIndex: shard.shardIndex,
                shardCount: shard.shardCount,
                extractionSource: tbl.extractionSource,
                encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(sharedDek, {
                    documentTitle: tableTitle,
                    sheetName: tbl.sheetName?.slice(0, 200),
                    headers: tbl.headers.slice(0, 64),
                    rows: shard.rows,
                    currencyUnit: tbl.currencyUnit?.slice(0, 64),
                    jalaliDate: tbl.jalaliDate?.slice(0, 32),
                    isoDate: tbl.isoDate?.slice(0, 32),
                    tablePurpose: tbl.tablePurpose?.slice(0, 1200),
                    columnSemantics: tbl.columnSemantics?.slice(0, 64),
                    footnotes: tbl.footnotes?.slice(0, 20),
                    keyTakeaways: tbl.keyTakeaways?.slice(0, 12)
                }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(ownerId, aadScopeId, "tables", shard.shardId), keyVersion),
                createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])(),
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            }) : stripUndefined({
                id: shard.shardId,
                ownerId,
                ...scopeField,
                documentId: docId,
                documentTitle: tableTitle,
                parentSectionId: tbl.parentSectionId?.slice(0, 128),
                sheetName: tbl.sheetName?.slice(0, 200),
                headers: tbl.headers.slice(0, 64),
                rows: shard.rows,
                rowCount: shard.rowCount,
                truncatedRows: shard.truncatedRows,
                parentTableId: shard.parentTableId,
                shardIndex: shard.shardIndex,
                shardCount: shard.shardCount,
                currencyUnit: tbl.currencyUnit?.slice(0, 64),
                jalaliDate: tbl.jalaliDate?.slice(0, 32),
                isoDate: tbl.isoDate?.slice(0, 32),
                tablePurpose: tbl.tablePurpose?.slice(0, 1200),
                columnSemantics: tbl.columnSemantics?.slice(0, 64),
                footnotes: tbl.footnotes?.slice(0, 20),
                keyTakeaways: tbl.keyTakeaways?.slice(0, 12),
                extractionSource: tbl.extractionSource,
                createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])(),
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            });
            ops.push({
                kind: "set",
                ref: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], tablesPath, shard.shardId),
                data: tablePayload
            });
        }
    }
    for (const f of (docItem.extractedFacts ?? []).slice(0, 250)){
        const factId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(f.id, "fact");
        const factTitle = (f.documentTitle || safeDocTitle).slice(0, 250);
        const factMetric = (f.metric || "شاخص").slice(0, 200);
        const factPayload = sharedDek ? stripUndefined({
            id: factId,
            ownerId,
            ...scopeField,
            documentId: docId,
            documentTitle: ENCRYPTED_PLACEHOLDER,
            chunkId: f.chunkId?.slice(0, 128),
            metric: ENCRYPTED_PLACEHOLDER,
            numericValue: 0,
            confidence: f.confidence,
            encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(sharedDek, {
                documentTitle: factTitle,
                metric: factMetric,
                entity: f.entity?.slice(0, 200),
                numericValue: Number(f.numericValue) || 0,
                rawValueText: f.rawValueText?.slice(0, 200),
                unit: f.unit?.slice(0, 64),
                currency: f.currency?.slice(0, 32),
                jalaliDate: f.jalaliDate?.slice(0, 32),
                isoDate: f.isoDate?.slice(0, 32),
                fiscalPeriod: f.fiscalPeriod?.slice(0, 64)
            }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(ownerId, aadScopeId, "facts", factId), keyVersion),
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])(),
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        }) : stripUndefined({
            id: factId,
            ownerId,
            ...scopeField,
            documentId: docId,
            documentTitle: factTitle,
            chunkId: f.chunkId?.slice(0, 128),
            metric: factMetric,
            entity: f.entity?.slice(0, 200),
            numericValue: Number(f.numericValue) || 0,
            rawValueText: f.rawValueText?.slice(0, 200),
            unit: f.unit?.slice(0, 64),
            currency: f.currency?.slice(0, 32),
            jalaliDate: f.jalaliDate?.slice(0, 32),
            isoDate: f.isoDate?.slice(0, 32),
            fiscalPeriod: f.fiscalPeriod?.slice(0, 64),
            confidence: f.confidence,
            createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])(),
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        });
        ops.push({
            kind: "set",
            ref: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], factsPath, factId),
            data: factPayload
        });
    }
    return ops;
}
async function buildSharedDocumentMutableFields(params) {
    const { ownerId, containerType, containerId, docId, docItem, sharedDek, keyVersion, isCreate } = params;
    const aadScopeId = containerType === "global_library" ? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"] : containerId;
    const safeTitle = (docItem.title || "سند بدون عنوان").slice(0, 250);
    const encryptedDocPayload = sharedDek ? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(sharedDek, {
        title: safeTitle,
        summary: (docItem.summary ?? "").slice(0, 4000),
        folderPath: docItem.folderPath?.slice(0, 400),
        jalaliDate: docItem.jalaliDate?.slice(0, 32),
        isoDate: docItem.isoDate?.slice(0, 32),
        fiscalPeriod: docItem.fiscalPeriod?.slice(0, 64),
        documentCategory: docItem.documentCategory?.slice(0, 64),
        domains: docItem.domains?.slice(0, 12),
        detectedGenres: docItem.detectedGenres?.slice(0, 12),
        timelineSummary: docItem.timelineSummary,
        sensitivitySummary: docItem.sensitivitySummary?.slice(0, 8)
    }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(ownerId, aadScopeId, "documents", docId), keyVersion) : undefined;
    const globalOnlyFields = containerType === "global_library" ? isCreate ? {
        contentSha256: docItem.contentSha256?.slice(0, 128),
        preventDelete: false,
        deletedAt: null,
        originalFolderId: null
    } : {
        contentSha256: docItem.contentSha256?.slice(0, 128)
    } : {};
    return stripUndefined({
        title: sharedDek ? ENCRYPTED_PLACEHOLDER : safeTitle,
        folderId: docItem.folderId ?? null,
        folderPath: sharedDek ? undefined : docItem.folderPath?.slice(0, 400),
        status: docItem.status,
        sizeBytes: Math.max(0, Number(docItem.sizeBytes) || 0),
        summary: sharedDek ? "" : (docItem.summary ?? "").slice(0, 4000),
        parseStrategy: docItem.parseStrategy?.slice(0, 64),
        chunkingPolicyVersion: docItem.chunkingPolicyVersion?.slice(0, 64),
        embeddingIndexId: docItem.embeddingIndexId?.slice(0, 128),
        bidiWarning: docItem.bidiWarning,
        triageScore: docItem.triageScore,
        jalaliDate: sharedDek ? undefined : docItem.jalaliDate?.slice(0, 32),
        isoDate: sharedDek ? undefined : docItem.isoDate?.slice(0, 32),
        fiscalPeriod: sharedDek ? undefined : docItem.fiscalPeriod?.slice(0, 64),
        documentCategory: sharedDek ? undefined : docItem.documentCategory?.slice(0, 64),
        domains: sharedDek ? undefined : docItem.domains?.slice(0, 12),
        detectedGenres: sharedDek ? undefined : docItem.detectedGenres?.slice(0, 12),
        timelineSummary: sharedDek ? undefined : docItem.timelineSummary,
        sectionCount: docItem.sectionCount ?? docItem.sections?.length ?? 0,
        entityCount: docItem.entityCount,
        glossaryCount: docItem.glossaryCount,
        sensitivitySummary: sharedDek ? undefined : docItem.sensitivitySummary?.slice(0, 8),
        extractionStatus: docItem.extractionStatus,
        supersedesDocId: docItem.supersedesDocId?.slice(0, 128),
        chunkCount: docItem.chunks.length,
        tableCount: docItem.extractedTables?.length ?? 0,
        factCount: docItem.extractedFacts?.length ?? 0,
        ...globalOnlyFields,
        encryptedPayload: encryptedDocPayload
    });
}
async function collectAllChildRefsForDocument(params) {
    const subcollections = [
        "sections",
        "chunks",
        "tables",
        "facts"
    ];
    const refs = [];
    for (const sub of subcollections){
        const subPath = containerSubcollectionPath(params.ownerId, params.containerType, params.containerId, sub);
        const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], subPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["where"])("documentId", "==", params.documentId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["limit"])(400)));
        for (const d of snap.docs){
            refs.push(d.ref);
        }
    }
    return refs;
}
async function saveSharedDocumentToFirestore(params) {
    const { ownerId, containerType, containerId, document: docItem, sharedDek } = params;
    const keyVersion = params.keyVersion ?? 1;
    const docId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(docItem.id, "doc");
    const docsPath = containerSubcollectionPath(ownerId, containerType, containerId, "documents");
    const mutableFields = await buildSharedDocumentMutableFields({
        ownerId,
        containerType,
        containerId,
        docId,
        docItem,
        sharedDek,
        keyVersion,
        isCreate: true
    });
    const docPayload = stripUndefined({
        id: docId,
        ownerId,
        ...containerType === "global_library" ? {
            libraryId: "main"
        } : {
            workspaceId: containerId
        },
        format: docItem.format,
        ...mutableFields,
        createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])(),
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    });
    const childOps = await buildSharedDocumentChildOps({
        ownerId,
        containerType,
        containerId,
        docId,
        docItem,
        sharedDek,
        keyVersion
    });
    // Parent document MUST be first in Batch 1 so child create rules (`existsAfter`/`getAfter`) succeed across all batches
    const allOps = [
        {
            kind: "set",
            ref: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], docsPath, docId),
            data: docPayload
        },
        ...childOps
    ];
    await commitBatchedOps(allOps, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].CREATE, `${docsPath}/${docId}`);
}
async function updateSharedDocumentInFirestore(params) {
    const { ownerId, containerType, containerId, document: docItem, replaceChildren, sharedDek } = params;
    const keyVersion = params.keyVersion ?? 1;
    const docId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(docItem.id, "doc");
    const docsPath = containerSubcollectionPath(ownerId, containerType, containerId, "documents");
    const mutableFields = await buildSharedDocumentMutableFields({
        ownerId,
        containerType,
        containerId,
        docId,
        docItem,
        sharedDek,
        keyVersion,
        isCreate: false
    });
    if (replaceChildren) {
        try {
            const oldChildRefs = await collectAllChildRefsForDocument({
                ownerId,
                containerType,
                containerId,
                documentId: docId
            });
            if (oldChildRefs.length > 0) {
                await commitBatchedOps(oldChildRefs.map((ref)=>({
                        kind: "delete",
                        ref
                    })), __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].DELETE, `${docsPath}/${docId}`);
            }
        } catch (error) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].DELETE, `${docsPath}/${docId}`);
        }
    }
    const childOps = replaceChildren ? await buildSharedDocumentChildOps({
        ownerId,
        containerType,
        containerId,
        docId,
        docItem,
        sharedDek,
        keyVersion
    }) : [];
    const allOps = [
        {
            kind: "update",
            ref: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], docsPath, docId),
            data: stripUndefined({
                ...mutableFields,
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            })
        },
        ...childOps
    ];
    await commitBatchedOps(allOps, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].UPDATE, `${docsPath}/${docId}`);
}
async function appendSharedContainerFolderInFirestore(params) {
    const { ownerId, containerType, containerId, newFolder, sharedDek } = params;
    const keyVersion = params.keyVersion ?? 1;
    const cRef = containerDocRef(ownerId, containerType, containerId);
    try {
        const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["getDoc"])(cRef);
        if (!snap.exists()) {
            throw new Error("منبع اشتراکی برای به‌روزرسانی پوشه‌ها یافت نشد.");
        }
        const existingData = snap.data();
        const isEncryptedContainer = Boolean(existingData.encryptedPayload);
        if (isEncryptedContainer && !sharedDek) {
            throw new Error("برای ایجاد پوشه در منبع رمزنگاری‌شده ابتدا قفل گاوصندوق اشتراکی را باز کنید.");
        }
        const maxFolders = containerType === "global_library" ? __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$shared$2d$document$2d$helpers$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_SHARED_GLOBAL_FOLDERS"] : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$shared$2d$document$2d$helpers$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_SHARED_WORKSPACE_FOLDERS"];
        if (sharedDek && isEncryptedContainer) {
            const containerAad = containerType === "global_library" ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(ownerId, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "globalLibrary", "main") : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["buildRecordAad"])(ownerId, containerId, "workspaces", containerId);
            const decryptedExisting = await tryDecryptEnvelope(sharedDek, existingData.encryptedPayload, containerAad) ?? {};
            const existingFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(Array.isArray(decryptedExisting.folders) ? decryptedExisting.folders : []);
            if (existingFolders.length >= maxFolders) {
                throw new Error(`حداکثر ظرفیت پوشه‌های این مخزن (${maxFolders} پوشه) تکمیل شده است.`);
            }
            if (newFolder.parentId && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$shared$2d$document$2d$helpers$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["computeSharedFolderDepth"])(newFolder.parentId, existingFolders) >= __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$shared$2d$document$2d$helpers$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_SHARED_FOLDER_DEPTH"]) {
                throw new Error(`حداکثر عمق مجاز پوشه‌ها (${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$shared$2d$document$2d$helpers$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_SHARED_FOLDER_DEPTH"]} سطح) پر شده است.`);
            }
            const mergedFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])([
                ...existingFolders.filter((f)=>f.id !== newFolder.id),
                newFolder
            ]);
            const reEncrypted = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(sharedDek, {
                ...decryptedExisting,
                folders: mergedFolders
            }, containerAad, keyVersion);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["updateDoc"])(cRef, {
                folders: [],
                encryptedPayload: reEncrypted,
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            });
        } else {
            const existingFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(Array.isArray(existingData.folders) ? existingData.folders : []);
            if (existingFolders.length >= maxFolders) {
                throw new Error(`حداکثر ظرفیت پوشه‌های این مخزن (${maxFolders} پوشه) تکمیل شده است.`);
            }
            if (newFolder.parentId && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$shared$2d$document$2d$helpers$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["computeSharedFolderDepth"])(newFolder.parentId, existingFolders) >= __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$shared$2d$document$2d$helpers$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_SHARED_FOLDER_DEPTH"]) {
                throw new Error(`حداکثر عمق مجاز پوشه‌ها (${__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$shared$2d$document$2d$helpers$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["MAX_SHARED_FOLDER_DEPTH"]} سطح) پر شده است.`);
            }
            const mergedFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])([
                ...existingFolders.filter((f)=>f.id !== newFolder.id),
                newFolder
            ]);
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["updateDoc"])(cRef, {
                folders: mergedFolders,
                updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            });
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].UPDATE, cRef.path);
    }
}
async function deleteSharedDocumentFromFirestore(params) {
    const docsPath = containerSubcollectionPath(params.ownerId, params.containerType, params.containerId, "documents");
    try {
        // Delete all child chunks/tables/facts BEFORE deleting the parent document so child rules see exists(parentDoc)
        const childRefs = await collectAllChildRefsForDocument(params);
        const ops = [
            ...childRefs.map((ref)=>({
                    kind: "delete",
                    ref
                })),
            {
                kind: "delete",
                ref: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$node$2e$mjs__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["db"], docsPath, params.documentId)
            }
        ];
        await commitBatchedOps(ops, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].DELETE, `${docsPath}/${params.documentId}`);
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$ssr$5d$__$28$ecmascript$29$__["OperationType"].DELETE, `${docsPath}/${params.documentId}`);
    }
}
}),
];

//# sourceMappingURL=lib_ab682186._.js.map