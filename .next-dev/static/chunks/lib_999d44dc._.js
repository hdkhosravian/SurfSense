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
        // Enforce maxFiles and maxTotalSizeMb on the target folder AND every inheriting ancestor
        // across its entire subtree so creating subfolders cannot bypass parent quotas.
        const chain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(folderId, folders);
        for(let idx = 0; idx < chain.length; idx += 1){
            const node = chain[idx];
            const isTarget = idx === chain.length - 1;
            const nodePol = sanitizeDirectoryPolicy(node.policy, node.allowUploads !== false);
            if (!isTarget && nodePol.inheritPoliciesToChildren === false) continue;
            const subtreeIds = new Set((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getSubtreeFolderIds"])(node.id, folders));
            const docsInSubtree = existingDocuments.filter((d)=>d.folderId !== null && subtreeIds.has(d.folderId) && !d.deletedAt);
            const nodePath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderPath"])(node.id, folders) || node.name;
            if (typeof nodePol.maxFiles === "number" && docsInSubtree.length + 1 > nodePol.maxFiles) {
                return {
                    allowed: false,
                    status: 403,
                    code: "FOLDER_FILE_LIMIT_EXCEEDED",
                    reason: "سقف تعداد فایل‌های پوشه «".concat(nodePath, "» (").concat(nodePol.maxFiles, " فایل) تکمیل شده است."),
                    sanitizedFileName: safeName.sanitized,
                    folderPath,
                    effectivePolicy
                };
            }
            if (typeof nodePol.maxTotalSizeMb === "number") {
                const currentSubtreeBytes = docsInSubtree.reduce((acc, d)=>acc + Math.max(0, d.sizeBytes || 0), 0);
                if (currentSubtreeBytes + safeBytes > nodePol.maxTotalSizeMb * 1024 * 1024) {
                    return {
                        allowed: false,
                        status: 413,
                        code: "FOLDER_QUOTA_EXCEEDED",
                        reason: "ظرفیت مجاز پوشه «".concat(nodePath, "» (").concat(nodePol.maxTotalSizeMb, " مگابایت) تکمیل می‌شود."),
                        sanitizedFileName: safeName.sanitized,
                        folderPath,
                        effectivePolicy
                    };
                }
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
    "INITIAL_SELECTED_MODELS",
    ()=>INITIAL_SELECTED_MODELS,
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
const INITIAL_SELECTED_MODELS = {
    text_gen: "qwen3-8b-local",
    image_gen: "flux-schnell-local",
    audio_gen: "kokoro-82m-local",
    speech_to_text: "whisper-v3-turbo",
    embedder: "bge-m3-embedder"
};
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
"[project]/lib/access-control/permission-resolver.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-client] (ecmascript)");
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
function roleWeight(role) {
    if (role === "deny") return 0;
    var _ROLE_RANK_role;
    return (_ROLE_RANK_role = ROLE_RANK[role]) !== null && _ROLE_RANK_role !== void 0 ? _ROLE_RANK_role : 0;
}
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
function isGrantExpired(grant) {
    let nowMs = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : Date.now();
    if (!grant.expiresAt) return false;
    const parsed = Date.parse(grant.expiresAt);
    if (Number.isNaN(parsed)) return false;
    return parsed <= nowMs;
}
function isGrantEffective(grant) {
    let options = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : {};
    var _options_nowMs;
    const nowMs = (_options_nowMs = options.nowMs) !== null && _options_nowMs !== void 0 ? _options_nowMs : Date.now();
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
function computeExpiryIso(preset, customIso) {
    let nowMs = arguments.length > 2 && arguments[2] !== void 0 ? arguments[2] : Date.now();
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
    if (email) return "email:".concat(email);
    return grant.granteeUid ? "uid:".concat(grant.granteeUid) : "unknown";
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
        const crumbs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(params.resourceId, params.folders);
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
        ...(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(params.folderId, params.folders)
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
        const key = "".concat(grant.resourceType, ":").concat(grant.resourceId);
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
        const matched = byNodeKey.get("".concat(node.resourceType, ":").concat(node.resourceId));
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
    var _params_nowMs;
    const nowMs = (_params_nowMs = params.nowMs) !== null && _params_nowMs !== void 0 ? _params_nowMs : Date.now();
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
        var _userBuckets_get;
        const bucket = (_userBuckets_get = userBuckets.get(key)) !== null && _userBuckets_get !== void 0 ? _userBuckets_get : {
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
            const nodeKey = "".concat(g.resourceType, ":").concat(g.resourceId);
            const prev = byNode.get(nodeKey);
            if (!prev || g.role === "deny" || prev.role !== "deny" && g.updatedAt >= prev.updatedAt) {
                byNode.set(nodeKey, g);
            }
        }
        const directNode = chain[0];
        var _byNode_get;
        const directGrant = (_byNode_get = byNode.get("".concat(directNode.resourceType, ":").concat(directNode.resourceId))) !== null && _byNode_get !== void 0 ? _byNode_get : null;
        let inheritedGrant = null;
        for(let i = 1; i < chain.length; i += 1){
            const candidate = byNode.get("".concat(chain[i].resourceType, ":").concat(chain[i].resourceId));
            if (candidate) {
                inheritedGrant = candidate;
                break;
            }
        }
        if (!directGrant && !inheritedGrant) {
            continue;
        }
        const effectiveGrant = directGrant !== null && directGrant !== void 0 ? directGrant : inheritedGrant;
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
        var _effectiveGrant_expiresAt;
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
            expiresAt: (_effectiveGrant_expiresAt = effectiveGrant.expiresAt) !== null && _effectiveGrant_expiresAt !== void 0 ? _effectiveGrant_expiresAt : null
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
    var _params_nowMs;
    const nowMs = (_params_nowMs = params.nowMs) !== null && _params_nowMs !== void 0 ? _params_nowMs : Date.now();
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
            var _g_scopeFolderIds;
            const denyTargets = ((_g_scopeFolderIds = g.scopeFolderIds) === null || _g_scopeFolderIds === void 0 ? void 0 : _g_scopeFolderIds.length) ? g.scopeFolderIds : [
                g.resourceId
            ];
            for (const fid of denyTargets){
                if (!deniedFolderIds.includes(fid)) {
                    deniedFolderIds.push(fid);
                }
            }
            for (const descId of (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getDescendantFolderIds"])(g.resourceId, params.folders)){
                if (!deniedFolderIds.includes(descId)) {
                    deniedFolderIds.push(descId);
                }
            }
        }
    }
    // Also preserve explicit direct positive folder grants even if the folders snapshot was partial
    for (const g of userGrants){
        if (g.resourceType === fType && g.role !== "deny") {
            var _g_scopeFolderIds1;
            const folderIds = ((_g_scopeFolderIds1 = g.scopeFolderIds) === null || _g_scopeFolderIds1 === void 0 ? void 0 : _g_scopeFolderIds1.length) ? g.scopeFolderIds : [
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
        var _b_wrappedSharedDek, _a_wrappedSharedDek;
        var _b_wrappedSharedDek_keyVersion, _a_wrappedSharedDek_keyVersion;
        const vDiff = ((_b_wrappedSharedDek_keyVersion = (_b_wrappedSharedDek = b.wrappedSharedDek) === null || _b_wrappedSharedDek === void 0 ? void 0 : _b_wrappedSharedDek.keyVersion) !== null && _b_wrappedSharedDek_keyVersion !== void 0 ? _b_wrappedSharedDek_keyVersion : 0) - ((_a_wrappedSharedDek_keyVersion = (_a_wrappedSharedDek = a.wrappedSharedDek) === null || _a_wrappedSharedDek === void 0 ? void 0 : _a_wrappedSharedDek.keyVersion) !== null && _a_wrappedSharedDek_keyVersion !== void 0 ? _a_wrappedSharedDek_keyVersion : 0);
        if (vDiff !== 0) return vDiff;
        return b.updatedAt.localeCompare(a.updatedAt);
    })[0];
    // Bound gate expiry whenever any temporary positive grant contributes elevated privileges or extra scope,
    // preventing a temporary editor/admin grant from becoming permanent when combined with a permanent viewer grant.
    const positiveGrants = userGrants.filter((g)=>g.role !== "deny");
    const expiringPositive = positiveGrants.map((g)=>({
            grant: g,
            ts: g.expiresAt ? Date.parse(g.expiresAt) : Number.NaN
        })).filter((entry)=>Number.isFinite(entry.ts));
    const permanentPositive = positiveGrants.filter((g)=>!g.expiresAt);
    let gateExpiresAt = null;
    if (positiveGrants.length > 0 && expiringPositive.length > 0) {
        if (permanentPositive.length === 0) {
            // All active positive grants expire: gate expires at the earliest expiring elevation or latest remaining grant.
            const maxRoleWeight = Math.max(...expiringPositive.map((e)=>roleWeight(e.grant.role)));
            const topRoleExpiries = expiringPositive.filter((e)=>roleWeight(e.grant.role) === maxRoleWeight).map((e)=>e.ts);
            const boundedTs = Math.min(...topRoleExpiries);
            gateExpiresAt = Number.isFinite(boundedTs) ? new Date(boundedTs).toISOString() : null;
        } else {
            // Mix of permanent and expiring grants: if any expiring grant elevates role or adds scope beyond permanent grants,
            // bound gateExpiresAt to the earliest such expiring grant so Firestore forces re-compilation upon expiry.
            const maxPermContainerWeight = Math.max(0, ...permanentPositive.filter((g)=>g.resourceType === params.containerType).map((g)=>roleWeight(g.role)));
            const permScopeSet = new Set(permanentPositive.map((g)=>"".concat(g.resourceType, ":").concat(g.resourceId, ":").concat(roleWeight(g.role))));
            const elevatingExpiries = expiringPositive.filter((param)=>{
                let { grant } = param;
                if (grant.resourceType === params.containerType) {
                    return roleWeight(grant.role) > maxPermContainerWeight;
                }
                return !permScopeSet.has("".concat(grant.resourceType, ":").concat(grant.resourceId, ":").concat(roleWeight(grant.role)));
            });
            if (elevatingExpiries.length > 0) {
                const earliestElevatedTs = Math.min(...elevatingExpiries.map((e)=>e.ts));
                gateExpiresAt = Number.isFinite(earliestElevatedTs) ? new Date(earliestElevatedTs).toISOString() : null;
            }
        }
    }
    // Prioritize explicit direct deny grants first; if deny lists overflow Firestore rule caps,
    // fail closed on containerRole so denied items cannot silently leak past the slice boundary.
    const explicitDeniedFolders = new Set(userGrants.filter((g)=>g.resourceType === fType && g.role === "deny").map((g)=>g.resourceId));
    const explicitDeniedDocs = new Set(userGrants.filter((g)=>g.resourceType === dType && g.role === "deny").map((g)=>g.resourceId));
    const orderedDeniedFolders = [
        ...Array.from(explicitDeniedFolders),
        ...deniedFolderIds.filter((id)=>!explicitDeniedFolders.has(id))
    ];
    const orderedDeniedDocs = [
        ...Array.from(explicitDeniedDocs),
        ...deniedDocumentIds.filter((id)=>!explicitDeniedDocs.has(id))
    ];
    const denyOverflowed = orderedDeniedFolders.length > MAX_GATE_FOLDER_IDS || orderedDeniedDocs.length > MAX_GATE_DOCUMENT_IDS;
    const safeContainerRole = denyOverflowed ? "none" : containerRole;
    var _dekGrant_wrappedSharedDek;
    return {
        uid: params.memberUid,
        ownerId: params.ownerId,
        containerType: params.containerType,
        containerId: params.containerId,
        containerRole: safeContainerRole,
        allowedFolderIds: allowedFolderIds.slice(0, MAX_GATE_FOLDER_IDS),
        editableFolderIds: editableFolderIds.slice(0, MAX_GATE_FOLDER_IDS),
        readOnlyFolderIds: readOnlyFolderIds.slice(0, MAX_GATE_FOLDER_IDS),
        deniedFolderIds: orderedDeniedFolders.slice(0, MAX_GATE_FOLDER_IDS),
        allowedDocumentIds: allowedDocumentIds.slice(0, MAX_GATE_DOCUMENT_IDS),
        editableDocumentIds: editableDocumentIds.slice(0, MAX_GATE_DOCUMENT_IDS),
        readOnlyDocumentIds: readOnlyDocumentIds.slice(0, MAX_GATE_DOCUMENT_IDS),
        deniedDocumentIds: orderedDeniedDocs.slice(0, MAX_GATE_DOCUMENT_IDS),
        status: hasAnyReadAccess ? "active" : "revoked",
        expiresAt: gateExpiresAt,
        wrappedSharedDek: (_dekGrant_wrappedSharedDek = dekGrant === null || dekGrant === void 0 ? void 0 : dekGrant.wrappedSharedDek) !== null && _dekGrant_wrappedSharedDek !== void 0 ? _dekGrant_wrappedSharedDek : null,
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
function buildCollaboratorDirectory(grants) {
    let nowMs = arguments.length > 1 && arguments[1] !== void 0 ? arguments[1] : Date.now();
    const nonRevoked = grants.filter((g)=>g.status !== "revoked" && g.status !== "declined");
    const groups = new Map();
    for (const grant of nonRevoked){
        const key = getGranteeIdentityKey(grant);
        var _groups_get;
        const list = (_groups_get = groups.get(key)) !== null && _groups_get !== void 0 ? _groups_get : [];
        list.push(grant);
        groups.set(key, list);
    }
    const summaries = [];
    for (const [key, userGrants] of groups.entries()){
        var _userGrants_find, _userGrants_find1;
        // Identify containers where this user has an unexpired root grant so folder/file rules on those containers are marked as overrides
        const rootContainers = new Set(userGrants.filter((g)=>(g.resourceType === "workspace" || g.resourceType === "global_library") && g.role !== "deny" && !isGrantExpired(g, nowMs)).map((g)=>"".concat(g.containerType, ":").concat(g.containerId)));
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
            const isOverride = g.role === "deny" || isSubResource && rootContainers.has("".concat(g.containerType, ":").concat(g.containerId));
            if (isOverride) overrideCount += 1;
            containers.add("".concat(g.containerType, ":").concat(g.containerId));
            if (!lastUpdatedAt || g.updatedAt > lastUpdatedAt) {
                lastUpdatedAt = g.updatedAt;
            }
            var _g_expiresAt;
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
                expiresAt: (_g_expiresAt = g.expiresAt) !== null && _g_expiresAt !== void 0 ? _g_expiresAt : null,
                isOverride,
                isVaultEncrypted: g.isVaultEncrypted
            });
        }
        const sample = userGrants[0];
        var _userGrants_find_granteeUid;
        const uid = (_userGrants_find_granteeUid = (_userGrants_find = userGrants.find((g)=>g.granteeUid)) === null || _userGrants_find === void 0 ? void 0 : _userGrants_find.granteeUid) !== null && _userGrants_find_granteeUid !== void 0 ? _userGrants_find_granteeUid : null;
        var _userGrants_find_granteeDisplayName, _ref;
        const displayName = (_ref = (_userGrants_find_granteeDisplayName = (_userGrants_find1 = userGrants.find((g)=>g.granteeDisplayName && g.granteeDisplayName !== g.granteeEmailNormalized)) === null || _userGrants_find1 === void 0 ? void 0 : _userGrants_find1.granteeDisplayName) !== null && _userGrants_find_granteeDisplayName !== void 0 ? _userGrants_find_granteeDisplayName : sample.granteeDisplayName) !== null && _ref !== void 0 ? _ref : sample.granteeEmailNormalized;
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
    var _params_nowMs;
    const nowMs = (_params_nowMs = params.nowMs) !== null && _params_nowMs !== void 0 ? _params_nowMs : Date.now();
    const isContainerGrant = grant.resourceType === "workspace" || grant.resourceType === "global_library";
    const isFolderGrant = grant.resourceType === "folder" || grant.resourceType === "global_folder";
    const isDocGrant = grant.resourceType === "document" || grant.resourceType === "global_document";
    const isEditableRole = grant.role === "editor" || grant.role === "admin";
    const folderScope = grant.scopeFolderIds && grant.scopeFolderIds.length > 0 ? grant.scopeFolderIds : [
        grant.resourceId
    ];
    const existingExpired = Boolean(existing === null || existing === void 0 ? void 0 : existing.expiresAt) && Number.isFinite(Date.parse(existing.expiresAt)) && Date.parse(existing.expiresAt) <= nowMs;
    // Fresh gate (or reactivating a revoked/expired gate): initialize strictly from the newly activated grant
    if (!existing || existing.status !== "active" || existingExpired) {
        var _grant_expiresAt, _grant_wrappedSharedDek;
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
            expiresAt: (_grant_expiresAt = grant.expiresAt) !== null && _grant_expiresAt !== void 0 ? _grant_expiresAt : null,
            sourceGrantId: grant.id,
            wrappedSharedDek: (_grant_wrappedSharedDek = grant.wrappedSharedDek) !== null && _grant_wrappedSharedDek !== void 0 ? _grant_wrappedSharedDek : null
        };
    }
    var _existing_containerRole;
    // Active unexpired existing gate: monotonically union the newly activated grant without wiping prior folders/docs
    const existingRole = (_existing_containerRole = existing.containerRole) !== null && _existing_containerRole !== void 0 ? _existing_containerRole : "none";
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
    var _grant_expiresAt1;
    // If a temporary grant elevates containerRole over a permanent gate, bound gate expiry to grant.expiresAt so temporary privilege cannot become permanent
    let nextExpiresAt = (_grant_expiresAt1 = grant.expiresAt) !== null && _grant_expiresAt1 !== void 0 ? _grant_expiresAt1 : null;
    if (elevatesContainerRole && grant.expiresAt != null) {
        nextExpiresAt = grant.expiresAt;
    } else if (existing.expiresAt == null || grant.expiresAt == null) {
        nextExpiresAt = null;
    } else {
        const existingMs = Date.parse(existing.expiresAt);
        const grantMs = Date.parse(grant.expiresAt);
        nextExpiresAt = Number.isFinite(existingMs) && Number.isFinite(grantMs) && existingMs > grantMs ? existing.expiresAt : grant.expiresAt;
    }
    var _existing_wrappedSharedDek, _ref;
    return {
        containerRole: nextContainerRole,
        allowedFolderIds,
        editableFolderIds,
        allowedDocumentIds,
        editableDocumentIds,
        status: "active",
        expiresAt: nextExpiresAt,
        sourceGrantId: grant.id,
        wrappedSharedDek: (_ref = (_existing_wrappedSharedDek = existing.wrappedSharedDek) !== null && _existing_wrappedSharedDek !== void 0 ? _existing_wrappedSharedDek : grant.wrappedSharedDek) !== null && _ref !== void 0 ? _ref : null
    };
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/lib/access-control/share-crypto.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/vault-crypto/envelope.ts [app-client] (ecmascript)");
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
    if (!(cryptoObj === null || cryptoObj === void 0 ? void 0 : cryptoObj.subtle)) {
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
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["bytesToBase64"])(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}
function base64UrlToBytes(b64url) {
    const padded = b64url.replace(/-/g, "+").replace(/_/g, "/");
    const mod = padded.length % 4;
    const full = mod === 0 ? padded : padded + "=".repeat(4 - mod);
    return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["base64ToBytes"])(full);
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
    return "link_".concat(hex.slice(0, 48));
}
function buildShareUrl(origin, token, linkSecret) {
    const cleanOrigin = origin.replace(/\/+$/, "");
    const params = new URLSearchParams();
    params.set("share", token);
    if (linkSecret) {
        params.set("k", linkSecret);
    }
    return "".concat(cleanOrigin, "/#").concat(params.toString());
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
        var _params_get, _params_get1;
        const params = new URLSearchParams(queryPart);
        var _params_get_trim;
        const token = (_params_get_trim = (_params_get = params.get("share")) === null || _params_get === void 0 ? void 0 : _params_get.trim()) !== null && _params_get_trim !== void 0 ? _params_get_trim : "";
        const linkSecret = ((_params_get1 = params.get("k")) === null || _params_get1 === void 0 ? void 0 : _params_get1.trim()) || null;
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
    return "lenz:share-dek:v1:".concat(ownerUid, ":").concat(containerId, ":").concat(grantOrLinkId);
}
async function wrapDekForSharePassphrase(params) {
    const normalizedPassphrase = params.passphrase.trim();
    if (normalizedPassphrase.length < MIN_SHARE_PASSPHRASE_LENGTH) {
        throw new Error("عبارت عبور اشتراک‌گذاری باید حداقل ۸ کاراکتر باشد.");
    }
    var _params_iterations;
    const iterations = validatePbkdf2Iterations((_params_iterations = params.iterations) !== null && _params_iterations !== void 0 ? _params_iterations : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PBKDF2_ITERATIONS"]);
    const salt = randomBytes(16);
    const iv = randomBytes(12);
    const kek = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deriveKekFromPassphrase"])(normalizedPassphrase, salt, iterations);
    const wrappedBuf = await getSubtle().wrapKey("raw", params.dek, kek, {
        name: "AES-GCM",
        iv,
        additionalData: encoder.encode(params.aad)
    });
    return {
        v: 1,
        mode: "passphrase",
        iv: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["bytesToBase64"])(iv),
        wrappedKey: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["bytesToBase64"])(new Uint8Array(wrappedBuf)),
        salt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["bytesToBase64"])(salt),
        iterations,
        keyVersion: params.keyVersion
    };
}
async function unwrapDekFromSharePassphrase(params) {
    if (params.envelope.mode !== "passphrase") {
        throw new Error("نوع بسته کلید اشتراکی با عبارت عبور سازگار نیست.");
    }
    const salt = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["base64ToBytes"])(params.envelope.salt);
    const iv = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["base64ToBytes"])(params.envelope.iv);
    const wrappedKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["base64ToBytes"])(params.envelope.wrappedKey);
    if (iv.byteLength !== 12 || salt.byteLength < 16 || wrappedKey.byteLength < 32) {
        throw new Error("پارامترهای رمزنگاری بسته کلید اشتراکی نامعتبر هستند.");
    }
    var _params_envelope_iterations;
    const iterations = validatePbkdf2Iterations((_params_envelope_iterations = params.envelope.iterations) !== null && _params_envelope_iterations !== void 0 ? _params_envelope_iterations : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["PBKDF2_ITERATIONS"]);
    const normalizedPassphrase = params.passphrase.trim();
    const kek = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["deriveKekFromPassphrase"])(normalizedPassphrase, salt, iterations);
    var _params_fallbackAads;
    const candidateAads = Array.from(new Set([
        params.aad,
        ...(_params_fallbackAads = params.fallbackAads) !== null && _params_fallbackAads !== void 0 ? _params_fallbackAads : []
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
        } catch (e) {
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
        iv: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["bytesToBase64"])(iv),
        wrappedKey: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["bytesToBase64"])(new Uint8Array(wrappedBuf)),
        salt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["bytesToBase64"])(salt),
        keyVersion: params.keyVersion
    };
}
async function unwrapDekFromShareLinkKey(params) {
    if (params.envelope.mode !== "link_key") {
        throw new Error("نوع بسته کلید با لینک امن سازگار نیست.");
    }
    const salt = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["base64ToBytes"])(params.envelope.salt);
    const iv = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["base64ToBytes"])(params.envelope.iv);
    const wrappedKey = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$vault$2d$crypto$2f$envelope$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["base64ToBytes"])(params.envelope.wrappedKey);
    if (iv.byteLength !== 12 || salt.byteLength < 16 || wrappedKey.byteLength < 32) {
        throw new Error("پارامترهای رمزنگاری لینک اشتراک‌گذاری نامعتبر هستند.");
    }
    const kek = await deriveLinkWrappingKey(params.linkSecret, salt);
    var _params_fallbackAads;
    const candidateAads = Array.from(new Set([
        params.aad,
        ...(_params_fallbackAads = params.fallbackAads) !== null && _params_fallbackAads !== void 0 ? _params_fallbackAads : []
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
        } catch (e) {
        // Try next candidate AAD before failing
        }
    }
    throw new Error("کلید موجود در لینک اشتراک‌گذاری نامعتبر است.");
}
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=lib_999d44dc._.js.map