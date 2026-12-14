(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/lib/utils.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "cn",
    ()=>cn
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/clsx/dist/clsx.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/tailwind-merge/dist/bundle-mjs.mjs [app-client] (ecmascript)");
;
;
function cn() {
    for(var _len = arguments.length, inputs = new Array(_len), _key = 0; _key < _len; _key++){
        inputs[_key] = arguments[_key];
    }
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$tailwind$2d$merge$2f$dist$2f$bundle$2d$mjs$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["twMerge"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$clsx$2f$dist$2f$clsx$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["clsx"])(inputs));
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/global-library/policy-engine.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-client] (ecmascript)");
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
function sanitizeDirectoryPolicy(raw) {
    let fallbackAllowUploads = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : true;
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
    const chain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(folderId, folders);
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
                var _effective_inheritedFromFolderName;
                effective.inheritedFromFolderName = (_effective_inheritedFromFolderName = effective.inheritedFromFolderName) !== null && _effective_inheritedFromFolderName !== void 0 ? _effective_inheritedFromFolderName : node.name;
            }
            effective.preventDelete = true;
        }
        if (pol.defaultSharedToWorkspaces === false) {
            if (effective.defaultSharedToWorkspaces && !isTarget) {
                var _effective_inheritedFromFolderName1;
                effective.inheritedFromFolderName = (_effective_inheritedFromFolderName1 = effective.inheritedFromFolderName) !== null && _effective_inheritedFromFolderName1 !== void 0 ? _effective_inheritedFromFolderName1 : node.name;
            }
            effective.defaultSharedToWorkspaces = false;
        }
        var _pol_allowedFormats;
        effective.allowedFormats = intersectFormats(effective.allowedFormats, (_pol_allowedFormats = pol.allowedFormats) !== null && _pol_allowedFormats !== void 0 ? _pol_allowedFormats : null);
        var _pol_maxFileSizeMb;
        effective.maxFileSizeMb = minNullable(effective.maxFileSizeMb, (_pol_maxFileSizeMb = pol.maxFileSizeMb) !== null && _pol_maxFileSizeMb !== void 0 ? _pol_maxFileSizeMb : null);
        var _pol_maxTotalSizeMb;
        effective.maxTotalSizeMb = minNullable(effective.maxTotalSizeMb, (_pol_maxTotalSizeMb = pol.maxTotalSizeMb) !== null && _pol_maxTotalSizeMb !== void 0 ? _pol_maxTotalSizeMb : null);
        var _pol_maxFiles;
        effective.maxFiles = minNullable(effective.maxFiles, (_pol_maxFiles = pol.maxFiles) !== null && _pol_maxFiles !== void 0 ? _pol_maxFiles : null);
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
    const folderPath = folderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(folderId, folders) : "ریشه مخزن سراسری";
    if (effectivePolicy.readOnly) {
        const inheritNote = effectivePolicy.inheritedFromFolderName ? " (به ارث رسیده از پوشه «".concat(effectivePolicy.inheritedFromFolderName, "»)") : "";
        return {
            allowed: false,
            status: 403,
            code: "DIRECTORY_READ_ONLY",
            reason: "پوشه «".concat(folderPath, "» در حالت فقط‌خواندنی (قفل تغییر) است").concat(inheritNote, "."),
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
            reason: "بارگذاری مستقیم فایل در پوشه «".concat(folderPath, "» غیرفعال است. زیرپوشه‌ای مجاز انتخاب کنید."),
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
            reason: "قالب ".concat(format.toUpperCase(), " در پوشه «").concat(folderPath, "» مجاز نیست. قالب‌های مجاز: ").concat(allowedText, "."),
            sanitizedFileName: safeName.sanitized,
            folderPath,
            effectivePolicy
        };
    }
    const safeBytes = Math.max(0, Number(sizeBytes) || 0);
    var _effectivePolicy_maxFileSizeMb;
    const maxSingleMb = Math.min((_effectivePolicy_maxFileSizeMb = effectivePolicy.maxFileSizeMb) !== null && _effectivePolicy_maxFileSizeMb !== void 0 ? _effectivePolicy_maxFileSizeMb : SYSTEM_MAX_SINGLE_FILE_MB, SYSTEM_MAX_SINGLE_FILE_MB);
    if (safeBytes > maxSingleMb * 1024 * 1024) {
        return {
            allowed: false,
            status: 413,
            code: "FILE_TOO_LARGE",
            reason: "حجم فایل از سقف مجاز این پوشه (".concat(maxSingleMb, " مگابایت) بیشتر است."),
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
                reason: "سقف تعداد فایل‌های پوشه «".concat(folderPath, "» (").concat(effectivePolicy.maxFiles, " فایل) تکمیل شده است."),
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
                    reason: "ظرفیت مجاز پوشه «".concat(folderPath, "» (").concat(effectivePolicy.maxTotalSizeMb, " مگابایت) تکمیل می‌شود."),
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
            reason: "سقف کل فضای مخزن سراسری (".concat(quotaMb, " مگابایت) تکمیل شده است. ابتدا فایل‌های غیرضروری یا سطل بازیافت را پاک‌سازی کنید."),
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
            reason: "پوشه «".concat(folder.name, "» در حالت فقط‌خواندنی است؛ ابتدا قفل فقط‌خواندنی را باز کنید.")
        };
    }
    if (action === "delete" && effective.preventDelete) {
        return {
            allowed: false,
            status: 403,
            code: "LEGAL_HOLD_ACTIVE",
            reason: "محافظت حذف (Legal Hold) روی پوشه «".concat(folder.name, "» فعال است؛ ابتدا این محافظت را با تأیید هویت غیرفعال کنید.")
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
    const activeHit = activeDocuments.find((d)=>{
        var _d_contentSha256;
        return ((_d_contentSha256 = d.contentSha256) === null || _d_contentSha256 === void 0 ? void 0 : _d_contentSha256.toLowerCase()) === normalized;
    });
    if (activeHit) {
        return {
            matched: true,
            location: "active",
            document: activeHit
        };
    }
    const trashHit = trashedDocuments.find((d)=>{
        var _d_contentSha256;
        return ((_d_contentSha256 = d.contentSha256) === null || _d_contentSha256 === void 0 ? void 0 : _d_contentSha256.toLowerCase()) === normalized;
    });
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
function computeGlobalStorageStats(activeDocuments, trashedDocuments, folders) {
    let quotaLimitBytes = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : DEFAULT_GLOBAL_QUOTA_BYTES;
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
        const crumbs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(doc.folderId, folders);
        var _crumbs_;
        const rootFolder = (_crumbs_ = crumbs[0]) !== null && _crumbs_ !== void 0 ? _crumbs_ : null;
        const key = rootFolder ? rootFolder.id : "__root__";
        var _topFolderMap_get;
        const entry = (_topFolderMap_get = topFolderMap.get(key)) !== null && _topFolderMap_get !== void 0 ? _topFolderMap_get : {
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/global-library/corpus-resolver.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "computeWorkspaceUsageForGlobalDoc",
    ()=>computeWorkspaceUsageForGlobalDoc,
    "createDefaultWorkspaceGlobalPolicy",
    ()=>createDefaultWorkspaceGlobalPolicy,
    "resolveEffectiveKnowledgeCorpus",
    ()=>resolveEffectiveKnowledgeCorpus
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-client] (ecmascript)");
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
    const wsResolved = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveScopedDocuments"])(workspace.documents, workspace.folders, workspace.scope);
    const workspaceReadyDocs = wsResolved.readyDocs.map((d)=>({
            ...d,
            origin: "workspace",
            originLabel: workspace.name
        }));
    var _workspace_globalLibraryPolicy;
    const policy = (_workspace_globalLibraryPolicy = workspace.globalLibraryPolicy) !== null && _workspace_globalLibraryPolicy !== void 0 ? _workspace_globalLibraryPolicy : createDefaultWorkspaceGlobalPolicy();
    const globalEnabledForWorkspace = policy.enabled !== false;
    const globalEnabledForThread = globalEnabledForWorkspace && (thread === null || thread === void 0 ? void 0 : thread.includeGlobalLibrary) !== false;
    // Exclude trashed documents and documents inside Staging/Draft-only global folders.
    const allGlobalShareableDocs = globalLibrary.documents.filter((d)=>!d.deletedAt && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isGlobalFolderSharedToWorkspaces"])(d.folderId, globalLibrary.folders)).map((d)=>({
            ...d,
            origin: "global",
            originLabel: globalLibrary.name || "مخزن سراسری"
        }));
    let globalReadyDocs = [];
    let globalIndexing = 0;
    let globalFailed = 0;
    let globalTotal = 0;
    if (globalEnabledForThread) {
        const globalScoped = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveScopedDocuments"])(allGlobalShareableDocs, globalLibrary.folders, policy.scope);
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
    const isShareable = !doc.deletedAt && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isGlobalFolderSharedToWorkspaces"])(doc.folderId, globalFolders);
    return workspaces.map((ws)=>{
        if (!isShareable) {
            return {
                workspaceId: ws.id,
                workspaceName: ws.name,
                status: "staging"
            };
        }
        var _ws_globalLibraryPolicy;
        const policy = (_ws_globalLibraryPolicy = ws.globalLibraryPolicy) !== null && _ws_globalLibraryPolicy !== void 0 ? _ws_globalLibraryPolicy : createDefaultWorkspaceGlobalPolicy();
        if (!policy.enabled) {
            return {
                workspaceId: ws.id,
                workspaceName: ws.name,
                status: "disabled"
            };
        }
        const resolved = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveScopedDocuments"])([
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/api-client.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
    "postResearchQuery",
    ()=>postResearchQuery,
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
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$swc$2f$helpers$2f$esm$2f$_define_property$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@swc/helpers/esm/_define_property.js [app-client] (ecmascript)");
;
class ApiClientError extends Error {
    constructor(message, status = 500){
        super(message), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$swc$2f$helpers$2f$esm$2f$_define_property$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["_"])(this, "status", void 0);
        this.name = "ApiClientError";
        this.status = status;
    }
}
async function getOptionalAuthHeaders() {
    if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
    ;
    const headers = {
        "X-Requested-With": "LenzResearch"
    };
    try {
        var _auth_currentUser;
        const { auth, getOptionalAppCheckToken } = await __turbopack_context__.A("[project]/lib/firebase/client.ts [app-client] (ecmascript, async loader)");
        const [idToken, appCheckToken] = await Promise.all([
            (_auth_currentUser = auth.currentUser) === null || _auth_currentUser === void 0 ? void 0 : _auth_currentUser.getIdToken().catch(()=>null),
            getOptionalAppCheckToken().catch(()=>null)
        ]);
        if (idToken) headers.Authorization = "Bearer ".concat(idToken);
        if (appCheckToken) headers["X-Firebase-AppCheck"] = appCheckToken;
    } catch (e) {
    // Non-blocking in offline mode
    }
    return headers;
}
async function requestJson(url) {
    let init = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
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
            const msg = typeof (data === null || data === void 0 ? void 0 : data.error) === "string" ? data.error : typeof (data === null || data === void 0 ? void 0 : data.message) === "string" ? data.message : "درخواست به سرور با خطا مواجه شد.";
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
        timeoutMs: 35_000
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
    const timeoutId = window.setTimeout(()=>controller.abort(), 45_000);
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
            throw new ApiClientError(typeof (data === null || data === void 0 ? void 0 : data.error) === "string" ? data.error : "بارگذاری و پارس فایل با خطا مواجه شد.", response.status);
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/firebase/global-library-repository.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@firebase/firestore/dist/index.esm.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/client.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/firestore-errors.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/firebase/workspace-repository.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/envelope.ts [app-client] (ecmascript)");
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
    if (!dek || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isEncryptedEnvelope"])(rawEnvelope)) return null;
    try {
        return await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["decryptJsonWithDek"])(dek, rawEnvelope, aad);
    } catch (e) {
        return null;
    }
}
async function loadGlobalLibraryFromFirestore(uid, vaultContext) {
    const libPath = "users/".concat(uid, "/globalLibrary/").concat(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]);
    const libRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]);
    const dek = vaultContext === null || vaultContext === void 0 ? void 0 : vaultContext.workspaceDeks.get(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"]);
    let libSnap;
    try {
        libSnap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDoc"])(libRef);
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["OperationType"].GET, libPath);
    }
    if (!libSnap.exists()) {
        return null;
    }
    knownGlobalDocPaths.add(libPath);
    const libData = libSnap.data();
    const decLib = await tryDecryptEnvelope(dek, libData.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]));
    const docsPath = "".concat(libPath, "/documents");
    const chunksPath = "".concat(libPath, "/chunks");
    const tablesPath = "".concat(libPath, "/tables");
    const factsPath = "".concat(libPath, "/facts");
    try {
        const [docsSnap, chunksSnap, tablesSnap, factsSnap] = await Promise.all([
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"], docsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["limit"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_DOCUMENTS"]))),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"], chunksPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["limit"])(1500))),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"], tablesPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["limit"])(300))),
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"], factsPath), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["limit"])(2000)))
        ]);
        const chunksByDoc = new Map();
        for (const d of chunksSnap.docs){
            knownGlobalDocPaths.add("".concat(chunksPath, "/").concat(d.id));
            const data = d.data();
            var _data_id;
            const chunkId = String((_data_id = data.id) !== null && _data_id !== void 0 ? _data_id : d.id);
            var _data_documentId;
            const docId = String((_data_documentId = data.documentId) !== null && _data_documentId !== void 0 ? _data_documentId : "");
            const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "chunks", chunkId));
            var _chunksByDoc_get;
            const list = (_chunksByDoc_get = chunksByDoc.get(docId)) !== null && _chunksByDoc_get !== void 0 ? _chunksByDoc_get : [];
            var _dec_section, _ref, _dec_pageLabel, _ref1, _dec_text, _ref2, _dec_headingPath, _dec_headingPath1, _dec_llmContext, _dec_llmContext1;
            list.push({
                id: chunkId,
                section: String((_ref = (_dec_section = dec === null || dec === void 0 ? void 0 : dec.section) !== null && _dec_section !== void 0 ? _dec_section : data.section) !== null && _ref !== void 0 ? _ref : ""),
                pageLabel: String((_ref1 = (_dec_pageLabel = dec === null || dec === void 0 ? void 0 : dec.pageLabel) !== null && _dec_pageLabel !== void 0 ? _dec_pageLabel : data.pageLabel) !== null && _ref1 !== void 0 ? _ref1 : ""),
                text: String((_ref2 = (_dec_text = dec === null || dec === void 0 ? void 0 : dec.text) !== null && _dec_text !== void 0 ? _dec_text : data.text) !== null && _ref2 !== void 0 ? _ref2 : ""),
                position: typeof data.position === "number" ? data.position : undefined,
                startLine: typeof data.startLine === "number" ? data.startLine : undefined,
                endLine: typeof data.endLine === "number" ? data.endLine : undefined,
                headingPath: typeof ((_dec_headingPath = dec === null || dec === void 0 ? void 0 : dec.headingPath) !== null && _dec_headingPath !== void 0 ? _dec_headingPath : data.headingPath) === "string" ? (_dec_headingPath1 = dec === null || dec === void 0 ? void 0 : dec.headingPath) !== null && _dec_headingPath1 !== void 0 ? _dec_headingPath1 : data.headingPath : undefined,
                llmContext: typeof ((_dec_llmContext = dec === null || dec === void 0 ? void 0 : dec.llmContext) !== null && _dec_llmContext !== void 0 ? _dec_llmContext : data.llmContext) === "string" ? (_dec_llmContext1 = dec === null || dec === void 0 ? void 0 : dec.llmContext) !== null && _dec_llmContext1 !== void 0 ? _dec_llmContext1 : data.llmContext : undefined,
                embeddingIndexId: typeof data.embeddingIndexId === "string" ? data.embeddingIndexId : undefined,
                embedding: Array.isArray(dec === null || dec === void 0 ? void 0 : dec.embedding) ? dec.embedding : Array.isArray(data.embedding) ? data.embedding : undefined,
                isTable: typeof data.isTable === "boolean" ? data.isTable : undefined,
                crossReferences: Array.isArray(dec === null || dec === void 0 ? void 0 : dec.crossReferences) ? dec.crossReferences : Array.isArray(data.crossReferences) ? data.crossReferences : undefined
            });
            chunksByDoc.set(docId, list);
        }
        const shardsByParent = new Map();
        for (const d of tablesSnap.docs){
            knownGlobalDocPaths.add("".concat(tablesPath, "/").concat(d.id));
            const data = d.data();
            var _data_id1;
            const shardId = String((_data_id1 = data.id) !== null && _data_id1 !== void 0 ? _data_id1 : d.id);
            var _data_documentId1;
            const docId = String((_data_documentId1 = data.documentId) !== null && _data_documentId1 !== void 0 ? _data_documentId1 : "");
            const parentTableId = typeof data.parentTableId === "string" && data.parentTableId ? data.parentTableId : shardId;
            const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "tables", shardId));
            const key = "".concat(docId, "::").concat(parentTableId);
            var _shardsByParent_get;
            const list = (_shardsByParent_get = shardsByParent.get(key)) !== null && _shardsByParent_get !== void 0 ? _shardsByParent_get : [];
            var _dec_documentTitle, _ref3, _dec_sheetName, _dec_sheetName1, _dec_currencyUnit, _dec_currencyUnit1, _dec_jalaliDate, _dec_jalaliDate1, _dec_isoDate, _dec_isoDate1;
            list.push({
                id: shardId,
                parentTableId,
                shardIndex: typeof data.shardIndex === "number" ? data.shardIndex : 0,
                documentId: docId,
                documentTitle: String((_ref3 = (_dec_documentTitle = dec === null || dec === void 0 ? void 0 : dec.documentTitle) !== null && _dec_documentTitle !== void 0 ? _dec_documentTitle : data.documentTitle) !== null && _ref3 !== void 0 ? _ref3 : ""),
                sheetName: typeof ((_dec_sheetName = dec === null || dec === void 0 ? void 0 : dec.sheetName) !== null && _dec_sheetName !== void 0 ? _dec_sheetName : data.sheetName) === "string" ? (_dec_sheetName1 = dec === null || dec === void 0 ? void 0 : dec.sheetName) !== null && _dec_sheetName1 !== void 0 ? _dec_sheetName1 : data.sheetName : undefined,
                headers: Array.isArray(dec === null || dec === void 0 ? void 0 : dec.headers) ? dec.headers : Array.isArray(data.headers) ? data.headers : [],
                rows: Array.isArray(dec === null || dec === void 0 ? void 0 : dec.rows) ? dec.rows : Array.isArray(data.rows) ? data.rows : [],
                rowCount: typeof data.rowCount === "number" ? data.rowCount : 0,
                truncatedRows: typeof data.truncatedRows === "number" ? data.truncatedRows : undefined,
                currencyUnit: typeof ((_dec_currencyUnit = dec === null || dec === void 0 ? void 0 : dec.currencyUnit) !== null && _dec_currencyUnit !== void 0 ? _dec_currencyUnit : data.currencyUnit) === "string" ? (_dec_currencyUnit1 = dec === null || dec === void 0 ? void 0 : dec.currencyUnit) !== null && _dec_currencyUnit1 !== void 0 ? _dec_currencyUnit1 : data.currencyUnit : undefined,
                jalaliDate: typeof ((_dec_jalaliDate = dec === null || dec === void 0 ? void 0 : dec.jalaliDate) !== null && _dec_jalaliDate !== void 0 ? _dec_jalaliDate : data.jalaliDate) === "string" ? (_dec_jalaliDate1 = dec === null || dec === void 0 ? void 0 : dec.jalaliDate) !== null && _dec_jalaliDate1 !== void 0 ? _dec_jalaliDate1 : data.jalaliDate : undefined,
                isoDate: typeof ((_dec_isoDate = dec === null || dec === void 0 ? void 0 : dec.isoDate) !== null && _dec_isoDate !== void 0 ? _dec_isoDate : data.isoDate) === "string" ? (_dec_isoDate1 = dec === null || dec === void 0 ? void 0 : dec.isoDate) !== null && _dec_isoDate1 !== void 0 ? _dec_isoDate1 : data.isoDate : undefined
            });
            shardsByParent.set(key, list);
        }
        const tablesByDoc = new Map();
        for (const shards of shardsByParent.values()){
            shards.sort((a, b)=>a.shardIndex - b.shardIndex);
            const first = shards[0];
            const mergedRows = shards.flatMap((s)=>s.rows);
            var _tablesByDoc_get;
            const list = (_tablesByDoc_get = tablesByDoc.get(first.documentId)) !== null && _tablesByDoc_get !== void 0 ? _tablesByDoc_get : [];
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
                isoDate: first.isoDate
            });
            tablesByDoc.set(first.documentId, list);
        }
        const factsByDoc = new Map();
        for (const d of factsSnap.docs){
            knownGlobalDocPaths.add("".concat(factsPath, "/").concat(d.id));
            const data = d.data();
            var _data_id2;
            const factId = String((_data_id2 = data.id) !== null && _data_id2 !== void 0 ? _data_id2 : d.id);
            var _data_documentId2;
            const docId = String((_data_documentId2 = data.documentId) !== null && _data_documentId2 !== void 0 ? _data_documentId2 : "");
            const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "facts", factId));
            var _factsByDoc_get;
            const list = (_factsByDoc_get = factsByDoc.get(docId)) !== null && _factsByDoc_get !== void 0 ? _factsByDoc_get : [];
            var _dec_documentTitle1, _ref4, _dec_metric, _ref5, _dec_entity, _dec_entity1, _dec_numericValue, _ref6, _dec_rawValueText, _ref7, _dec_unit, _dec_unit1, _dec_currency, _dec_currency1, _dec_jalaliDate2, _dec_jalaliDate3, _dec_isoDate2, _dec_isoDate3, _dec_fiscalPeriod, _dec_fiscalPeriod1;
            list.push({
                id: factId,
                documentId: docId,
                documentTitle: String((_ref4 = (_dec_documentTitle1 = dec === null || dec === void 0 ? void 0 : dec.documentTitle) !== null && _dec_documentTitle1 !== void 0 ? _dec_documentTitle1 : data.documentTitle) !== null && _ref4 !== void 0 ? _ref4 : ""),
                chunkId: typeof data.chunkId === "string" ? data.chunkId : undefined,
                metric: String((_ref5 = (_dec_metric = dec === null || dec === void 0 ? void 0 : dec.metric) !== null && _dec_metric !== void 0 ? _dec_metric : data.metric) !== null && _ref5 !== void 0 ? _ref5 : ""),
                entity: typeof ((_dec_entity = dec === null || dec === void 0 ? void 0 : dec.entity) !== null && _dec_entity !== void 0 ? _dec_entity : data.entity) === "string" ? (_dec_entity1 = dec === null || dec === void 0 ? void 0 : dec.entity) !== null && _dec_entity1 !== void 0 ? _dec_entity1 : data.entity : undefined,
                numericValue: Number((_ref6 = (_dec_numericValue = dec === null || dec === void 0 ? void 0 : dec.numericValue) !== null && _dec_numericValue !== void 0 ? _dec_numericValue : data.numericValue) !== null && _ref6 !== void 0 ? _ref6 : 0),
                rawValueText: String((_ref7 = (_dec_rawValueText = dec === null || dec === void 0 ? void 0 : dec.rawValueText) !== null && _dec_rawValueText !== void 0 ? _dec_rawValueText : data.rawValueText) !== null && _ref7 !== void 0 ? _ref7 : ""),
                unit: typeof ((_dec_unit = dec === null || dec === void 0 ? void 0 : dec.unit) !== null && _dec_unit !== void 0 ? _dec_unit : data.unit) === "string" ? (_dec_unit1 = dec === null || dec === void 0 ? void 0 : dec.unit) !== null && _dec_unit1 !== void 0 ? _dec_unit1 : data.unit : undefined,
                currency: typeof ((_dec_currency = dec === null || dec === void 0 ? void 0 : dec.currency) !== null && _dec_currency !== void 0 ? _dec_currency : data.currency) === "string" ? (_dec_currency1 = dec === null || dec === void 0 ? void 0 : dec.currency) !== null && _dec_currency1 !== void 0 ? _dec_currency1 : data.currency : undefined,
                jalaliDate: typeof ((_dec_jalaliDate2 = dec === null || dec === void 0 ? void 0 : dec.jalaliDate) !== null && _dec_jalaliDate2 !== void 0 ? _dec_jalaliDate2 : data.jalaliDate) === "string" ? (_dec_jalaliDate3 = dec === null || dec === void 0 ? void 0 : dec.jalaliDate) !== null && _dec_jalaliDate3 !== void 0 ? _dec_jalaliDate3 : data.jalaliDate : undefined,
                isoDate: typeof ((_dec_isoDate2 = dec === null || dec === void 0 ? void 0 : dec.isoDate) !== null && _dec_isoDate2 !== void 0 ? _dec_isoDate2 : data.isoDate) === "string" ? (_dec_isoDate3 = dec === null || dec === void 0 ? void 0 : dec.isoDate) !== null && _dec_isoDate3 !== void 0 ? _dec_isoDate3 : data.isoDate : undefined,
                fiscalPeriod: typeof ((_dec_fiscalPeriod = dec === null || dec === void 0 ? void 0 : dec.fiscalPeriod) !== null && _dec_fiscalPeriod !== void 0 ? _dec_fiscalPeriod : data.fiscalPeriod) === "string" ? (_dec_fiscalPeriod1 = dec === null || dec === void 0 ? void 0 : dec.fiscalPeriod) !== null && _dec_fiscalPeriod1 !== void 0 ? _dec_fiscalPeriod1 : data.fiscalPeriod : undefined,
                confidence: typeof data.confidence === "number" ? data.confidence : undefined
            });
            factsByDoc.set(docId, list);
        }
        const activeDocuments = [];
        const trashedDocuments = [];
        for (const d of docsSnap.docs){
            knownGlobalDocPaths.add("".concat(docsPath, "/").concat(d.id));
            const data = d.data();
            var _data_id3;
            const id = String((_data_id3 = data.id) !== null && _data_id3 !== void 0 ? _data_id3 : d.id);
            const dec = await tryDecryptEnvelope(dek, data.encryptedPayload, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "documents", id));
            var _chunksByDoc_get1;
            const docChunks = ((_chunksByDoc_get1 = chunksByDoc.get(id)) !== null && _chunksByDoc_get1 !== void 0 ? _chunksByDoc_get1 : []).sort((a, b)=>{
                var _a_position, _b_position;
                return ((_a_position = a.position) !== null && _a_position !== void 0 ? _a_position : 0) - ((_b_position = b.position) !== null && _b_position !== void 0 ? _b_position : 0);
            });
            var _dec_title, _ref8, _dec_folderPath, _dec_folderPath1, _dec_originalFolderPath, _dec_originalFolderPath1, _data_status, _dec_summary, _ref9, _dec_jalaliDate4, _dec_isoDate4, _dec_fiscalPeriod2, _dec_documentCategory;
            const record = {
                id,
                title: String((_ref8 = (_dec_title = dec === null || dec === void 0 ? void 0 : dec.title) !== null && _dec_title !== void 0 ? _dec_title : data.title) !== null && _ref8 !== void 0 ? _ref8 : "سند بدون عنوان"),
                format: data.format,
                folderId: typeof data.folderId === "string" ? data.folderId : null,
                folderPath: typeof ((_dec_folderPath = dec === null || dec === void 0 ? void 0 : dec.folderPath) !== null && _dec_folderPath !== void 0 ? _dec_folderPath : data.folderPath) === "string" ? (_dec_folderPath1 = dec === null || dec === void 0 ? void 0 : dec.folderPath) !== null && _dec_folderPath1 !== void 0 ? _dec_folderPath1 : data.folderPath : undefined,
                origin: "global",
                originLabel: "مخزن سراسری",
                contentSha256: typeof data.contentSha256 === "string" ? data.contentSha256 : undefined,
                preventDelete: typeof data.preventDelete === "boolean" ? data.preventDelete : undefined,
                deletedAt: typeof data.deletedAt === "string" ? data.deletedAt : undefined,
                originalFolderId: typeof data.originalFolderId === "string" ? data.originalFolderId : data.originalFolderId === null ? null : undefined,
                originalFolderPath: typeof ((_dec_originalFolderPath = dec === null || dec === void 0 ? void 0 : dec.originalFolderPath) !== null && _dec_originalFolderPath !== void 0 ? _dec_originalFolderPath : data.originalFolderPath) === "string" ? (_dec_originalFolderPath1 = dec === null || dec === void 0 ? void 0 : dec.originalFolderPath) !== null && _dec_originalFolderPath1 !== void 0 ? _dec_originalFolderPath1 : data.originalFolderPath : undefined,
                status: (_data_status = data.status) !== null && _data_status !== void 0 ? _data_status : "ready",
                sizeBytes: typeof data.sizeBytes === "number" ? data.sizeBytes : 0,
                updatedAt: dek && data.encryptedPayload ? "رمزنگاری‌شده (E2E)" : "ذخیره‌شده در مخزن سراسری",
                summary: String((_ref9 = (_dec_summary = dec === null || dec === void 0 ? void 0 : dec.summary) !== null && _dec_summary !== void 0 ? _dec_summary : data.summary) !== null && _ref9 !== void 0 ? _ref9 : ""),
                parseStrategy: data.parseStrategy,
                chunkingPolicyVersion: data.chunkingPolicyVersion,
                embeddingIndexId: data.embeddingIndexId,
                bidiWarning: data.bidiWarning,
                triageScore: data.triageScore,
                jalaliDate: (_dec_jalaliDate4 = dec === null || dec === void 0 ? void 0 : dec.jalaliDate) !== null && _dec_jalaliDate4 !== void 0 ? _dec_jalaliDate4 : data.jalaliDate,
                isoDate: (_dec_isoDate4 = dec === null || dec === void 0 ? void 0 : dec.isoDate) !== null && _dec_isoDate4 !== void 0 ? _dec_isoDate4 : data.isoDate,
                fiscalPeriod: (_dec_fiscalPeriod2 = dec === null || dec === void 0 ? void 0 : dec.fiscalPeriod) !== null && _dec_fiscalPeriod2 !== void 0 ? _dec_fiscalPeriod2 : data.fiscalPeriod,
                documentCategory: (_dec_documentCategory = dec === null || dec === void 0 ? void 0 : dec.documentCategory) !== null && _dec_documentCategory !== void 0 ? _dec_documentCategory : data.documentCategory,
                supersedesDocId: data.supersedesDocId,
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
        const loadedFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(Array.isArray(decLib === null || decLib === void 0 ? void 0 : decLib.folders) ? decLib.folders : Array.isArray(libData.folders) ? libData.folders : [], __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]);
        const loadedTrashedFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(Array.isArray(decLib === null || decLib === void 0 ? void 0 : decLib.trashedFolders) ? decLib.trashedFolders : Array.isArray(libData.trashedFolders) ? libData.trashedFolders : [], __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]);
        var _decLib_name, _ref10, _decLib_description, _ref11;
        return {
            id: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
            name: String((_ref10 = (_decLib_name = decLib === null || decLib === void 0 ? void 0 : decLib.name) !== null && _decLib_name !== void 0 ? _decLib_name : libData.name) !== null && _ref10 !== void 0 ? _ref10 : "مخزن سراسری"),
            description: String((_ref11 = (_decLib_description = decLib === null || decLib === void 0 ? void 0 : decLib.description) !== null && _decLib_description !== void 0 ? _decLib_description : libData.description) !== null && _ref11 !== void 0 ? _ref11 : ""),
            updatedAt: dek && libData.encryptedPayload ? "همگام‌سازی رمزنگاری‌شده (Global DEK)" : "همگام‌سازی‌شده",
            quotaLimitBytes: typeof libData.quotaLimitBytes === "number" && libData.quotaLimitBytes > 0 ? libData.quotaLimitBytes : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"],
            folders: loadedFolders,
            trashedFolders: loadedTrashedFolders,
            documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(activeDocuments, loadedFolders),
            trashedDocuments
        };
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["OperationType"].LIST, docsPath);
    }
}
async function syncGlobalLibraryToFirestore(globalLibrary, vaultContext) {
    const user = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["auth"].currentUser;
    if (!user || !user.emailVerified) return;
    const uid = user.uid;
    const libPath = "users/".concat(uid, "/globalLibrary/").concat(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]);
    const libRef = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]);
    const dek = vaultContext === null || vaultContext === void 0 ? void 0 : vaultContext.workspaceDeks.get(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"]);
    var _vaultContext_keyVersion;
    const keyVersion = (_vaultContext_keyVersion = vaultContext === null || vaultContext === void 0 ? void 0 : vaultContext.keyVersion) !== null && _vaultContext_keyVersion !== void 0 ? _vaultContext_keyVersion : 1;
    if (!knownGlobalDocPaths.has(libPath)) {
        try {
            const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDoc"])(libRef);
            if (snap.exists()) knownGlobalDocPaths.add(libPath);
        } catch (e) {
        // Proceed with create path
        }
    }
    const libExists = knownGlobalDocPaths.has(libPath);
    const libMutable = dek ? deepStripUndefined({
        name: ENCRYPTED_PLACEHOLDER,
        description: "",
        quotaLimitBytes: Math.max(1024 * 1024, Number(globalLibrary.quotaLimitBytes) || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"]),
        folders: [],
        trashedFolders: [],
        encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
            name: (globalLibrary.name || "مخزن سراسری").slice(0, 200),
            description: (globalLibrary.description || "").slice(0, 1000),
            folders: globalLibrary.folders.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]),
            trashedFolders: globalLibrary.trashedFolders.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"])
        }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]), keyVersion),
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    }) : deepStripUndefined({
        name: (globalLibrary.name || "مخزن سراسری").slice(0, 200),
        description: (globalLibrary.description || "").slice(0, 1000),
        quotaLimitBytes: Math.max(1024 * 1024, Number(globalLibrary.quotaLimitBytes) || __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"]),
        folders: globalLibrary.folders.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]),
        trashedFolders: globalLibrary.trashedFolders.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]),
        updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverTimestamp"])()
    });
    try {
        if (libExists) {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setDoc"])(libRef, libMutable, {
                merge: true
            });
        } else {
            await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["setDoc"])(libRef, {
                id: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
                ownerId: uid,
                ...libMutable,
                createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverTimestamp"])()
            });
            knownGlobalDocPaths.add(libPath);
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["OperationType"].WRITE, libPath);
    }
    let batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"]);
    let batchCount = 0;
    let pendingNewPaths = [];
    const flushBatch = async (pathHint)=>{
        if (batchCount === 0) return;
        try {
            await batch.commit();
            for (const p of pendingNewPaths)knownGlobalDocPaths.add(p);
        } catch (error) {
            (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["OperationType"].WRITE, pathHint);
        }
        batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"]);
        batchCount = 0;
        pendingNewPaths = [];
    };
    const enqueueUpsert = async (ref, fullPath, immutableFields, mutableFields)=>{
        const exists = knownGlobalDocPaths.has(fullPath);
        const cleanedMutable = deepStripUndefined({
            ...mutableFields,
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverTimestamp"])()
        });
        if (exists) {
            batch.set(ref, cleanedMutable, {
                merge: true
            });
        } else {
            batch.set(ref, deepStripUndefined({
                ...immutableFields,
                ...cleanedMutable,
                createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["serverTimestamp"])()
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
    ].slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["MAX_GLOBAL_DOCUMENTS"]);
    for (const d of allDocs){
        var _d_contentSha256, _d_parseStrategy, _d_chunkingPolicyVersion, _d_embeddingIndexId, _d_supersedesDocId, _d_extractedTables, _d_extractedFacts, _d_folderPath, _d_originalFolderPath, _d_jalaliDate, _d_isoDate, _d_fiscalPeriod, _d_documentCategory, _d_folderPath1, _d_contentSha2561, _d_originalFolderPath1, _d_parseStrategy1, _d_chunkingPolicyVersion1, _d_embeddingIndexId1, _d_jalaliDate1, _d_isoDate1, _d_fiscalPeriod1, _d_documentCategory1, _d_supersedesDocId1, _d_extractedTables1, _d_extractedFacts1;
        const docId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(d.id, "gdoc");
        const docPath = "".concat(libPath, "/documents/").concat(docId);
        var _d_extractedTables_length, _d_extractedFacts_length, _d_extractedTables_length1, _d_extractedFacts_length1;
        const docMutable = dek ? {
            title: ENCRYPTED_PLACEHOLDER,
            folderId: d.folderId ? String(d.folderId).slice(0, 128) : null,
            contentSha256: (_d_contentSha256 = d.contentSha256) === null || _d_contentSha256 === void 0 ? void 0 : _d_contentSha256.slice(0, 128),
            preventDelete: d.preventDelete === true,
            deletedAt: d.deletedAt ? d.deletedAt.slice(0, 64) : null,
            originalFolderId: d.originalFolderId ? String(d.originalFolderId).slice(0, 128) : null,
            status: d.status,
            sizeBytes: Math.max(0, Number(d.sizeBytes) || 0),
            summary: "",
            parseStrategy: (_d_parseStrategy = d.parseStrategy) === null || _d_parseStrategy === void 0 ? void 0 : _d_parseStrategy.slice(0, 64),
            chunkingPolicyVersion: (_d_chunkingPolicyVersion = d.chunkingPolicyVersion) === null || _d_chunkingPolicyVersion === void 0 ? void 0 : _d_chunkingPolicyVersion.slice(0, 64),
            embeddingIndexId: (_d_embeddingIndexId = d.embeddingIndexId) === null || _d_embeddingIndexId === void 0 ? void 0 : _d_embeddingIndexId.slice(0, 128),
            bidiWarning: d.bidiWarning,
            triageScore: d.triageScore,
            supersedesDocId: (_d_supersedesDocId = d.supersedesDocId) === null || _d_supersedesDocId === void 0 ? void 0 : _d_supersedesDocId.slice(0, 128),
            chunkCount: d.chunks.length,
            tableCount: (_d_extractedTables_length = (_d_extractedTables = d.extractedTables) === null || _d_extractedTables === void 0 ? void 0 : _d_extractedTables.length) !== null && _d_extractedTables_length !== void 0 ? _d_extractedTables_length : 0,
            factCount: (_d_extractedFacts_length = (_d_extractedFacts = d.extractedFacts) === null || _d_extractedFacts === void 0 ? void 0 : _d_extractedFacts.length) !== null && _d_extractedFacts_length !== void 0 ? _d_extractedFacts_length : 0,
            encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                title: (d.title || "سند").slice(0, 250),
                summary: (d.summary || "").slice(0, 4000),
                folderPath: (_d_folderPath = d.folderPath) === null || _d_folderPath === void 0 ? void 0 : _d_folderPath.slice(0, 400),
                originalFolderPath: (_d_originalFolderPath = d.originalFolderPath) === null || _d_originalFolderPath === void 0 ? void 0 : _d_originalFolderPath.slice(0, 400),
                jalaliDate: (_d_jalaliDate = d.jalaliDate) === null || _d_jalaliDate === void 0 ? void 0 : _d_jalaliDate.slice(0, 32),
                isoDate: (_d_isoDate = d.isoDate) === null || _d_isoDate === void 0 ? void 0 : _d_isoDate.slice(0, 32),
                fiscalPeriod: (_d_fiscalPeriod = d.fiscalPeriod) === null || _d_fiscalPeriod === void 0 ? void 0 : _d_fiscalPeriod.slice(0, 64),
                documentCategory: (_d_documentCategory = d.documentCategory) === null || _d_documentCategory === void 0 ? void 0 : _d_documentCategory.slice(0, 64)
            }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "documents", docId), keyVersion)
        } : {
            title: (d.title || "سند").slice(0, 250),
            folderId: d.folderId ? String(d.folderId).slice(0, 128) : null,
            folderPath: (_d_folderPath1 = d.folderPath) === null || _d_folderPath1 === void 0 ? void 0 : _d_folderPath1.slice(0, 400),
            contentSha256: (_d_contentSha2561 = d.contentSha256) === null || _d_contentSha2561 === void 0 ? void 0 : _d_contentSha2561.slice(0, 128),
            preventDelete: d.preventDelete === true,
            deletedAt: d.deletedAt ? d.deletedAt.slice(0, 64) : null,
            originalFolderId: d.originalFolderId ? String(d.originalFolderId).slice(0, 128) : null,
            originalFolderPath: (_d_originalFolderPath1 = d.originalFolderPath) === null || _d_originalFolderPath1 === void 0 ? void 0 : _d_originalFolderPath1.slice(0, 400),
            status: d.status,
            sizeBytes: Math.max(0, Number(d.sizeBytes) || 0),
            summary: (d.summary || "").slice(0, 4000),
            parseStrategy: (_d_parseStrategy1 = d.parseStrategy) === null || _d_parseStrategy1 === void 0 ? void 0 : _d_parseStrategy1.slice(0, 64),
            chunkingPolicyVersion: (_d_chunkingPolicyVersion1 = d.chunkingPolicyVersion) === null || _d_chunkingPolicyVersion1 === void 0 ? void 0 : _d_chunkingPolicyVersion1.slice(0, 64),
            embeddingIndexId: (_d_embeddingIndexId1 = d.embeddingIndexId) === null || _d_embeddingIndexId1 === void 0 ? void 0 : _d_embeddingIndexId1.slice(0, 128),
            bidiWarning: d.bidiWarning,
            triageScore: d.triageScore,
            jalaliDate: (_d_jalaliDate1 = d.jalaliDate) === null || _d_jalaliDate1 === void 0 ? void 0 : _d_jalaliDate1.slice(0, 32),
            isoDate: (_d_isoDate1 = d.isoDate) === null || _d_isoDate1 === void 0 ? void 0 : _d_isoDate1.slice(0, 32),
            fiscalPeriod: (_d_fiscalPeriod1 = d.fiscalPeriod) === null || _d_fiscalPeriod1 === void 0 ? void 0 : _d_fiscalPeriod1.slice(0, 64),
            documentCategory: (_d_documentCategory1 = d.documentCategory) === null || _d_documentCategory1 === void 0 ? void 0 : _d_documentCategory1.slice(0, 64),
            supersedesDocId: (_d_supersedesDocId1 = d.supersedesDocId) === null || _d_supersedesDocId1 === void 0 ? void 0 : _d_supersedesDocId1.slice(0, 128),
            chunkCount: d.chunks.length,
            tableCount: (_d_extractedTables_length1 = (_d_extractedTables1 = d.extractedTables) === null || _d_extractedTables1 === void 0 ? void 0 : _d_extractedTables1.length) !== null && _d_extractedTables_length1 !== void 0 ? _d_extractedTables_length1 : 0,
            factCount: (_d_extractedFacts_length1 = (_d_extractedFacts1 = d.extractedFacts) === null || _d_extractedFacts1 === void 0 ? void 0 : _d_extractedFacts1.length) !== null && _d_extractedFacts_length1 !== void 0 ? _d_extractedFacts_length1 : 0
        };
        await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"], "documents", docId), docPath, {
            id: docId,
            ownerId: uid,
            libraryId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
            format: d.format
        }, docMutable);
        for (const ch of d.chunks.slice(0, 160)){
            var _ch_embeddingIndexId, _ch_headingPath, _ch_llmContext, _ch_crossReferences, _ch_headingPath1, _ch_llmContext1, _ch_embeddingIndexId1, _ch_crossReferences1;
            const chunkId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(ch.id, "gch");
            const chunkPath = "".concat(libPath, "/chunks/").concat(chunkId);
            const chunkMutable = dek ? {
                section: ENCRYPTED_PLACEHOLDER,
                pageLabel: "—",
                text: ENCRYPTED_PLACEHOLDER,
                position: ch.position,
                startLine: ch.startLine,
                endLine: ch.endLine,
                embeddingIndexId: (_ch_embeddingIndexId = ch.embeddingIndexId) === null || _ch_embeddingIndexId === void 0 ? void 0 : _ch_embeddingIndexId.slice(0, 128),
                isTable: ch.isTable,
                encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                    section: (ch.section || "بخش").slice(0, 300),
                    pageLabel: (ch.pageLabel || "صفحه ۱").slice(0, 120),
                    text: (ch.text || " ").slice(0, 12000),
                    headingPath: (_ch_headingPath = ch.headingPath) === null || _ch_headingPath === void 0 ? void 0 : _ch_headingPath.slice(0, 600),
                    llmContext: (_ch_llmContext = ch.llmContext) === null || _ch_llmContext === void 0 ? void 0 : _ch_llmContext.slice(0, 1200),
                    embedding: ch.embedding ? ch.embedding.slice(0, 3072) : undefined,
                    crossReferences: (_ch_crossReferences = ch.crossReferences) === null || _ch_crossReferences === void 0 ? void 0 : _ch_crossReferences.slice(0, 32)
                }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "chunks", chunkId), keyVersion)
            } : {
                section: (ch.section || "بخش").slice(0, 300),
                pageLabel: (ch.pageLabel || "صفحه ۱").slice(0, 120),
                text: (ch.text || " ").slice(0, 12000),
                position: ch.position,
                startLine: ch.startLine,
                endLine: ch.endLine,
                headingPath: (_ch_headingPath1 = ch.headingPath) === null || _ch_headingPath1 === void 0 ? void 0 : _ch_headingPath1.slice(0, 600),
                llmContext: (_ch_llmContext1 = ch.llmContext) === null || _ch_llmContext1 === void 0 ? void 0 : _ch_llmContext1.slice(0, 1200),
                embeddingIndexId: (_ch_embeddingIndexId1 = ch.embeddingIndexId) === null || _ch_embeddingIndexId1 === void 0 ? void 0 : _ch_embeddingIndexId1.slice(0, 128),
                embedding: ch.embedding ? ch.embedding.slice(0, 3072) : undefined,
                isTable: ch.isTable,
                crossReferences: (_ch_crossReferences1 = ch.crossReferences) === null || _ch_crossReferences1 === void 0 ? void 0 : _ch_crossReferences1.slice(0, 32)
            };
            await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"], "chunks", chunkId), chunkPath, {
                id: chunkId,
                ownerId: uid,
                libraryId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
                documentId: docId
            }, chunkMutable);
        }
        var _d_extractedTables2;
        for (const tbl of ((_d_extractedTables2 = d.extractedTables) !== null && _d_extractedTables2 !== void 0 ? _d_extractedTables2 : []).slice(0, 20)){
            const baseTableId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(tbl.id, "gtbl");
            const effectiveShardSize = dek ? 250 : TABLE_SHARD_SIZE;
            const totalShards = Math.min(MAX_TABLE_SHARDS, Math.max(1, Math.ceil(tbl.rows.length / effectiveShardSize)));
            var _tbl_truncatedRows;
            const persistTruncated = ((_tbl_truncatedRows = tbl.truncatedRows) !== null && _tbl_truncatedRows !== void 0 ? _tbl_truncatedRows : 0) + Math.max(0, tbl.rows.length - totalShards * effectiveShardSize);
            for(let shardIdx = 0; shardIdx < totalShards; shardIdx += 1){
                var _tbl_sheetName, _tbl_currencyUnit, _tbl_jalaliDate, _tbl_isoDate, _tbl_sheetName1, _tbl_currencyUnit1, _tbl_jalaliDate1, _tbl_isoDate1;
                const shardId = totalShards === 1 ? baseTableId : "".concat(baseTableId, "_s").concat(shardIdx);
                const shardRows = tbl.rows.slice(shardIdx * effectiveShardSize, (shardIdx + 1) * effectiveShardSize);
                const tablePath = "".concat(libPath, "/tables/").concat(shardId);
                const tableMutable = dek ? {
                    headers: [],
                    rows: [],
                    rowCount: tbl.rowCount,
                    truncatedRows: persistTruncated > 0 ? persistTruncated : undefined,
                    parentTableId: baseTableId,
                    shardIndex: shardIdx,
                    shardCount: totalShards,
                    encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                        documentTitle: (tbl.documentTitle || d.title).slice(0, 250),
                        sheetName: (_tbl_sheetName = tbl.sheetName) === null || _tbl_sheetName === void 0 ? void 0 : _tbl_sheetName.slice(0, 200),
                        headers: tbl.headers.slice(0, 64),
                        rows: shardRows,
                        currencyUnit: (_tbl_currencyUnit = tbl.currencyUnit) === null || _tbl_currencyUnit === void 0 ? void 0 : _tbl_currencyUnit.slice(0, 64),
                        jalaliDate: (_tbl_jalaliDate = tbl.jalaliDate) === null || _tbl_jalaliDate === void 0 ? void 0 : _tbl_jalaliDate.slice(0, 32),
                        isoDate: (_tbl_isoDate = tbl.isoDate) === null || _tbl_isoDate === void 0 ? void 0 : _tbl_isoDate.slice(0, 32)
                    }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "tables", shardId), keyVersion)
                } : {
                    sheetName: (_tbl_sheetName1 = tbl.sheetName) === null || _tbl_sheetName1 === void 0 ? void 0 : _tbl_sheetName1.slice(0, 200),
                    headers: tbl.headers.slice(0, 64),
                    rows: shardRows,
                    rowCount: tbl.rowCount,
                    truncatedRows: persistTruncated > 0 ? persistTruncated : undefined,
                    parentTableId: baseTableId,
                    shardIndex: shardIdx,
                    shardCount: totalShards,
                    currencyUnit: (_tbl_currencyUnit1 = tbl.currencyUnit) === null || _tbl_currencyUnit1 === void 0 ? void 0 : _tbl_currencyUnit1.slice(0, 64),
                    jalaliDate: (_tbl_jalaliDate1 = tbl.jalaliDate) === null || _tbl_jalaliDate1 === void 0 ? void 0 : _tbl_jalaliDate1.slice(0, 32),
                    isoDate: (_tbl_isoDate1 = tbl.isoDate) === null || _tbl_isoDate1 === void 0 ? void 0 : _tbl_isoDate1.slice(0, 32)
                };
                await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"], "tables", shardId), tablePath, {
                    id: shardId,
                    ownerId: uid,
                    libraryId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
                    documentId: docId,
                    documentTitle: dek ? ENCRYPTED_PLACEHOLDER : (tbl.documentTitle || d.title).slice(0, 250)
                }, tableMutable);
            }
        }
        var _d_extractedFacts2;
        for (const f of ((_d_extractedFacts2 = d.extractedFacts) !== null && _d_extractedFacts2 !== void 0 ? _d_extractedFacts2 : []).slice(0, 250)){
            var _f_entity, _f_rawValueText, _f_unit, _f_currency, _f_jalaliDate, _f_isoDate, _f_fiscalPeriod, _f_entity1, _f_rawValueText1, _f_unit1, _f_currency1, _f_jalaliDate1, _f_isoDate1, _f_fiscalPeriod1, _f_chunkId;
            const factId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(f.id, "gfact");
            const factPath = "".concat(libPath, "/facts/").concat(factId);
            const factMutable = dek ? {
                metric: ENCRYPTED_PLACEHOLDER,
                numericValue: 0,
                confidence: f.confidence,
                encryptedPayload: await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(dek, {
                    documentTitle: (f.documentTitle || d.title).slice(0, 250),
                    metric: (f.metric || "شاخص").slice(0, 200),
                    entity: (_f_entity = f.entity) === null || _f_entity === void 0 ? void 0 : _f_entity.slice(0, 200),
                    numericValue: Number(f.numericValue) || 0,
                    rawValueText: (_f_rawValueText = f.rawValueText) === null || _f_rawValueText === void 0 ? void 0 : _f_rawValueText.slice(0, 200),
                    unit: (_f_unit = f.unit) === null || _f_unit === void 0 ? void 0 : _f_unit.slice(0, 64),
                    currency: (_f_currency = f.currency) === null || _f_currency === void 0 ? void 0 : _f_currency.slice(0, 32),
                    jalaliDate: (_f_jalaliDate = f.jalaliDate) === null || _f_jalaliDate === void 0 ? void 0 : _f_jalaliDate.slice(0, 32),
                    isoDate: (_f_isoDate = f.isoDate) === null || _f_isoDate === void 0 ? void 0 : _f_isoDate.slice(0, 32),
                    fiscalPeriod: (_f_fiscalPeriod = f.fiscalPeriod) === null || _f_fiscalPeriod === void 0 ? void 0 : _f_fiscalPeriod.slice(0, 64)
                }, (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildRecordAad"])(uid, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DEK_ID"], "facts", factId), keyVersion)
            } : {
                metric: (f.metric || "شاخص").slice(0, 200),
                entity: (_f_entity1 = f.entity) === null || _f_entity1 === void 0 ? void 0 : _f_entity1.slice(0, 200),
                numericValue: Number(f.numericValue) || 0,
                rawValueText: (_f_rawValueText1 = f.rawValueText) === null || _f_rawValueText1 === void 0 ? void 0 : _f_rawValueText1.slice(0, 200),
                unit: (_f_unit1 = f.unit) === null || _f_unit1 === void 0 ? void 0 : _f_unit1.slice(0, 64),
                currency: (_f_currency1 = f.currency) === null || _f_currency1 === void 0 ? void 0 : _f_currency1.slice(0, 32),
                jalaliDate: (_f_jalaliDate1 = f.jalaliDate) === null || _f_jalaliDate1 === void 0 ? void 0 : _f_jalaliDate1.slice(0, 32),
                isoDate: (_f_isoDate1 = f.isoDate) === null || _f_isoDate1 === void 0 ? void 0 : _f_isoDate1.slice(0, 32),
                fiscalPeriod: (_f_fiscalPeriod1 = f.fiscalPeriod) === null || _f_fiscalPeriod1 === void 0 ? void 0 : _f_fiscalPeriod1.slice(0, 64),
                confidence: f.confidence
            };
            await enqueueUpsert((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"], "facts", factId), factPath, {
                id: factId,
                ownerId: uid,
                libraryId: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"],
                documentId: docId,
                documentTitle: dek ? ENCRYPTED_PLACEHOLDER : (f.documentTitle || d.title).slice(0, 250),
                chunkId: (_f_chunkId = f.chunkId) === null || _f_chunkId === void 0 ? void 0 : _f_chunkId.slice(0, 128)
            }, factMutable);
        }
    }
    await flushBatch(libPath);
}
async function purgeGlobalDocumentFromFirestore(documentId) {
    const user = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["auth"].currentUser;
    if (!user || !user.emailVerified) return;
    const uid = user.uid;
    const docId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$workspace$2d$repository$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["sanitizeFirestoreId"])(documentId, "gdoc");
    const libPath = "users/".concat(uid, "/globalLibrary/").concat(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"]);
    try {
        const subcollections = [
            "chunks",
            "tables",
            "facts"
        ];
        const refsToDelete = [
            {
                ref: (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["doc"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"], "users", uid, "globalLibrary", __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GLOBAL_LIBRARY_DOC_ID"], "documents", docId),
                path: "".concat(libPath, "/documents/").concat(docId)
            }
        ];
        for (const sub of subcollections){
            const snap = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDocs"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["query"])((0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["collection"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"], "".concat(libPath, "/").concat(sub)), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["where"])("ownerId", "==", uid), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["where"])("documentId", "==", docId), (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["limit"])(400)));
            snap.docs.forEach((d)=>{
                refsToDelete.push({
                    ref: d.ref,
                    path: "".concat(libPath, "/").concat(sub, "/").concat(d.id)
                });
            });
        }
        for(let i = 0; i < refsToDelete.length; i += 350){
            const batch = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$firebase$2f$firestore$2f$dist$2f$index$2e$esm$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["writeBatch"])(__TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["db"]);
            const slice = refsToDelete.slice(i, i + 350);
            slice.forEach((entry)=>batch.delete(entry.ref));
            await batch.commit();
            slice.forEach((entry)=>knownGlobalDocPaths.delete(entry.path));
        }
    } catch (error) {
        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["handleFirestoreError"])(error, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$firebase$2f$firestore$2d$errors$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["OperationType"].DELETE, "".concat(libPath, "/documents/").concat(docId));
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/global-library/seed.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "INITIAL_GLOBAL_DOCUMENTS",
    ()=>INITIAL_GLOBAL_DOCUMENTS,
    "INITIAL_GLOBAL_FOLDERS",
    ()=>INITIAL_GLOBAL_FOLDERS,
    "INITIAL_GLOBAL_LIBRARY",
    ()=>INITIAL_GLOBAL_LIBRARY
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-client] (ecmascript)");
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
    quotaLimitBytes: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DEFAULT_GLOBAL_QUOTA_BYTES"],
    folders: INITIAL_GLOBAL_FOLDERS,
    trashedFolders: [],
    documents: INITIAL_GLOBAL_DOCUMENTS,
    trashedDocuments: []
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/global-library/trash-manager.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-client] (ecmascript)");
;
;
function moveDocumentToGlobalTrash(state, docId) {
    let nowIso = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : new Date().toISOString();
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
            error: "محافظت حذف (Legal Hold) روی سند «".concat(doc.title, "» فعال است. ابتدا محافظت حذف را غیرفعال کنید."),
            status: 403,
            code: "LEGAL_HOLD_ACTIVE"
        };
    }
    const folderPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveEffectiveFolderPolicy"])(doc.folderId, state.folders);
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
    const originalFolderPath = doc.folderPath || (doc.folderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(doc.folderId, state.folders) : undefined);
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
function moveFolderToGlobalTrash(state, folderId, mode) {
    let nowIso = arguments.length > 3 && arguments[3] !== void 0 ? arguments[3] : new Date().toISOString();
    const target = state.folders.find((f)=>f.id === folderId);
    if (!target) {
        return {
            ok: false,
            error: "پوشه مورد نظر یافت نشد.",
            status: 404
        };
    }
    const targetPolicy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveEffectiveFolderPolicy"])(folderId, state.folders);
    if (targetPolicy.readOnly) {
        return {
            ok: false,
            error: "پوشه «".concat(target.name, "» در حالت فقط‌خواندنی است و قابل حذف نیست."),
            status: 403,
            code: "DIRECTORY_READ_ONLY"
        };
    }
    if (targetPolicy.preventDelete) {
        return {
            ok: false,
            error: "محافظت حذف (Legal Hold) روی پوشه «".concat(target.name, "» فعال است."),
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
            originalPath: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(target.id, state.folders)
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
            documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])(movedDocs, nextFolders)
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
    const subtreeIds = new Set((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(folderId, state.folders));
    for (const id of subtreeIds){
        const pol = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveEffectiveFolderPolicy"])(id, state.folders);
        const f = state.folders.find((item)=>item.id === id);
        if (pol.readOnly) {
            var _f_name;
            return {
                ok: false,
                error: "زیرپوشه «".concat((_f_name = f === null || f === void 0 ? void 0 : f.name) !== null && _f_name !== void 0 ? _f_name : id, "» در حالت فقط‌خواندنی است و مانع حذف پوشه والد می‌شود."),
                status: 403,
                code: "DIRECTORY_READ_ONLY"
            };
        }
        if (pol.preventDelete) {
            var _f_name1;
            return {
                ok: false,
                error: "محافظت حذف روی زیرپوشه «".concat((_f_name1 = f === null || f === void 0 ? void 0 : f.name) !== null && _f_name1 !== void 0 ? _f_name1 : id, "» فعال است و مانع حذف کل شاخه می‌شود."),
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
            error: "سند «".concat(protectedDoc.title, "» دارای محافظت حذف (Legal Hold) است؛ ابتدا آن را آزاد کنید."),
            status: 403,
            code: "LEGAL_HOLD_ACTIVE"
        };
    }
    const newlyTrashedFolders = state.folders.filter((f)=>subtreeIds.has(f.id)).map((f)=>({
            ...f,
            deletedAt: nowIso,
            originalParentId: f.parentId,
            originalPath: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(f.id, state.folders)
        }));
    const newlyTrashedDocs = docsInSubtree.map((d)=>({
            ...d,
            deletedAt: nowIso,
            originalFolderId: d.folderId,
            originalFolderPath: d.folderPath || (d.folderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(d.folderId, state.folders) : undefined)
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
    var _doc_originalFolderId, _ref;
    const candidateFolderId = (_ref = (_doc_originalFolderId = doc.originalFolderId) !== null && _doc_originalFolderId !== void 0 ? _doc_originalFolderId : doc.folderId) !== null && _ref !== void 0 ? _ref : null;
    const folderStillExists = candidateFolderId !== null && state.folders.some((f)=>f.id === candidateFolderId);
    const restoredFolderId = folderStillExists ? candidateFolderId : null;
    const restoredDoc = {
        ...doc,
        folderId: restoredFolderId,
        folderPath: restoredFolderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(restoredFolderId, state.folders) || undefined : undefined,
        deletedAt: undefined,
        originalFolderId: undefined,
        originalFolderPath: undefined,
        updatedAt: "بازیابی‌شده"
    };
    const nextState = {
        ...state,
        updatedAt: "هم‌اکنون",
        documents: [
            restoredDoc,
            ...state.documents.filter((d)=>d.id !== docId)
        ],
        trashedDocuments: state.trashedDocuments.filter((d)=>d.id !== docId)
    };
    return {
        ok: true,
        data: {
            state: nextState,
            restoredDoc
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
    const trashedSubtreeIds = new Set((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(folderId, state.trashedFolders));
    const activeFolderIdSet = new Set(state.folders.map((f)=>f.id));
    const restoredFolders = state.trashedFolders.filter((f)=>trashedSubtreeIds.has(f.id)).map((f)=>{
        var _f_originalParentId, _ref;
        const desiredParent = (_ref = (_f_originalParentId = f.originalParentId) !== null && _f_originalParentId !== void 0 ? _f_originalParentId : f.parentId) !== null && _ref !== void 0 ? _ref : null;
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
        var _d_originalFolderId;
        const orig = (_d_originalFolderId = d.originalFolderId) !== null && _d_originalFolderId !== void 0 ? _d_originalFolderId : d.folderId;
        return orig !== null && trashedSubtreeIds.has(orig);
    });
    const restoredDocs = matchingTrashedDocs.map((d)=>{
        var _d_originalFolderId, _ref;
        const orig = (_ref = (_d_originalFolderId = d.originalFolderId) !== null && _d_originalFolderId !== void 0 ? _d_originalFolderId : d.folderId) !== null && _ref !== void 0 ? _ref : null;
        return {
            ...d,
            folderId: orig,
            folderPath: orig ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(orig, nextFolders) || undefined : undefined,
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
        documents: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["refreshDocumentFolderPaths"])([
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
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/persian-rag/index-state.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
    const tableName = "chunk_vectors_".concat(safeSuffix);
    const rawDims = Number.isFinite(index.dimensions) ? index.dimensions : 1024;
    const dims = Math.max(32, Math.min(8192, Math.floor(rawDims)));
    const ddl = "CREATE VIRTUAL TABLE IF NOT EXISTS ".concat(tableName, " USING vec0(chunk_id TEXT PRIMARY KEY, embedding float[").concat(dims, "]);");
    return {
        tableName,
        ddl
    };
}
function createBuildingIndex(config, draft) {
    var _draft_id;
    const id = ((_draft_id = draft.id) === null || _draft_id === void 0 ? void 0 : _draft_id.trim()) || "idx-".concat(draft.modelId.toLowerCase().replace(/[^a-z0-9]+/g, "-").slice(0, 18), "-").concat(draft.dimensions, "-").concat(Date.now().toString(36).slice(-4));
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
                    chunkCount: chunkCount !== null && chunkCount !== void 0 ? chunkCount : idx.chunkCount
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
    var _config_embeddingIndexes_find, _ref;
    return (_ref = (_config_embeddingIndexes_find = config.embeddingIndexes.find((idx)=>idx.id === config.activeIndexId)) !== null && _config_embeddingIndexes_find !== void 0 ? _config_embeddingIndexes_find : config.embeddingIndexes.find((idx)=>idx.state === "active")) !== null && _ref !== void 0 ? _ref : config.embeddingIndexes[0];
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/persian-rag/structure-chunker.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
    var _trimmed_match;
    const trimmed = line.trim();
    var _trimmed_match_length;
    return trimmed.startsWith("|") && ((_trimmed_match_length = (_trimmed_match = trimmed.match(/\|/g)) === null || _trimmed_match === void 0 ? void 0 : _trimmed_match.length) !== null && _trimmed_match_length !== void 0 ? _trimmed_match_length : 0) >= 2;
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
    var _lines_startIdx;
    var _lines_startIdx_trim;
    const first = (_lines_startIdx_trim = (_lines_startIdx = lines[startIdx]) === null || _lines_startIdx === void 0 ? void 0 : _lines_startIdx.trim()) !== null && _lines_startIdx_trim !== void 0 ? _lines_startIdx_trim : "";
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
        var _text_;
        const next = (_text_ = text[i + 1]) !== null && _text_ !== void 0 ? _text_ : "";
        var _text_1;
        const prev = (_text_1 = text[i - 1]) !== null && _text_1 !== void 0 ? _text_1 : "";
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
    var _options_documentTitle;
    var _options_maxTokens;
    const maxTokens = Math.max(60, (_options_maxTokens = options.maxTokens) !== null && _options_maxTokens !== void 0 ? _options_maxTokens : 520);
    var _options_overlapRatio;
    const overlapRatio = Math.min(0.2, Math.max(0.08, (_options_overlapRatio = options.overlapRatio) !== null && _options_overlapRatio !== void 0 ? _options_overlapRatio : 0.12));
    var _options_minChunkChars;
    const minChunkChars = (_options_minChunkChars = options.minChunkChars) !== null && _options_minChunkChars !== void 0 ? _options_minChunkChars : 24;
    if (!rawText || !rawText.trim()) return [];
    const blocks = parseRawBlocks(rawText);
    const headingStack = [];
    const draftChunks = [];
    const docTitle = ((_options_documentTitle = options.documentTitle) === null || _options_documentTitle === void 0 ? void 0 : _options_documentTitle.trim()) || "متن سند";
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
                var _partLines_;
                const firstLine = (_partLines_ = partLines[0]) !== null && _partLines_ !== void 0 ? _partLines_ : part;
                var _partLines_1;
                const lastLine = (_partLines_1 = partLines[partLines.length - 1]) !== null && _partLines_1 !== void 0 ? _partLines_1 : part;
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
            var _block_headingLevel;
            const level = (_block_headingLevel = block.headingLevel) !== null && _block_headingLevel !== void 0 ? _block_headingLevel : 2;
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
                bufferText = "".concat(bufferText, "\n").concat(block.text);
                bufferEndLine = block.endLine;
            } else {
                bufferText = block.text;
                bufferStartLine = block.startLine;
                bufferEndLine = block.endLine;
            }
            continue;
        }
        if (block.kind === "table") {
            const combined = bufferText ? "".concat(bufferText, "\n\n").concat(block.text) : block.text;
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
                const headingPrefix = bufferText && !bufferHasBody ? "".concat(bufferText, "\n\n") : "";
                const prefixStartLine = bufferText && !bufferHasBody ? bufferStartLine : undefined;
                bufferText = "";
                bufferHasBody = false;
                tableSegments.forEach((seg, segIdx)=>{
                    draftChunks.push({
                        section: currentSection(),
                        headingPath: currentHeadingPath(),
                        text: segIdx === 0 && headingPrefix ? "".concat(headingPrefix).concat(seg.text) : seg.text,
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
            const candidate = "".concat(bufferText, "\n\n").concat(block.text);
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
        if (merged.length > 0 && item.text.length < minChunkChars && !item.isTable && estimateMultilingualTokens("".concat(merged[merged.length - 1].text, "\n").concat(item.text)) <= maxTokens * 1.15) {
            merged[merged.length - 1] = {
                ...merged[merged.length - 1],
                text: "".concat(merged[merged.length - 1].text, "\n").concat(item.text),
                endLine: item.endLine
            };
        } else if (merged.length === 1 && merged[0].text.length < minChunkChars && !merged[0].isTable && estimateMultilingualTokens("".concat(merged[0].text, "\n").concat(item.text)) <= maxTokens * 1.15) {
            merged[0] = {
                ...item,
                text: "".concat(merged[0].text, "\n").concat(item.text),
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
            id: "".concat(options.documentId, "-ch-").concat(idx + 1),
            position: idx,
            section: chunk.section,
            headingPath: chunk.headingPath,
            pageLabel: chunk.startLine === chunk.endLine ? "خط ".concat(chunk.startLine) : "خطوط ".concat(chunk.startLine, " تا ").concat(chunk.endLine),
            startLine: chunk.startLine,
            endLine: chunk.endLine,
            isTable: chunk.isTable,
            crossReferences: crossRefs.length > 0 ? crossRefs : undefined,
            text: chunk.text
        };
    });
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/vault-crypto/encrypted-local-cache.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "decryptLocalCachePayload",
    ()=>decryptLocalCachePayload,
    "encryptLocalCachePayload",
    ()=>encryptLocalCachePayload,
    "isEncryptedLocalCacheString",
    ()=>isEncryptedLocalCacheString
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/envelope.ts [app-client] (ecmascript)");
;
function buildLocalCacheAad(uid, storageKey) {
    return "lenz:local-cache:v1:".concat(uid, ":").concat(storageKey);
}
function isEncryptedLocalCacheString(raw) {
    if (!raw) return false;
    try {
        const parsed = JSON.parse(raw);
        return parsed.__lenzEncryptedCache === 1 && typeof parsed.uid === "string" && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isEncryptedEnvelope"])(parsed.envelope);
    } catch (e) {
        return false;
    }
}
async function encryptLocalCachePayload(params) {
    const envelope = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["encryptJsonWithDek"])(params.cacheDek, params.payload, buildLocalCacheAad(params.uid, params.storageKey), params.keyVersion);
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
        if (parsed.__lenzEncryptedCache !== 1 || parsed.uid !== params.uid || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isEncryptedEnvelope"])(parsed.envelope)) {
            return null;
        }
        return await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["decryptJsonWithDek"])(params.cacheDek, parsed.envelope, buildLocalCacheAad(params.uid, params.storageKey));
    } catch (e) {
        return null;
    }
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/seed-data.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
    topK: 5
};
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=lib_ec5702c2._.js.map