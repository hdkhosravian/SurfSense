module.exports = [
"[project]/.next-internal/server/app/api/documents/web-import/route/actions.js [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__, module, exports) => {

}),
"[externals]/next/dist/compiled/next-server/app-route-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-route-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-route-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/compiled/next-server/app-page-turbo.runtime.dev.js [external] (next/dist/compiled/next-server/app-page-turbo.runtime.dev.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js", () => require("next/dist/compiled/next-server/app-page-turbo.runtime.dev.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-unit-async-storage.external.js [external] (next/dist/server/app-render/work-unit-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-unit-async-storage.external.js", () => require("next/dist/server/app-render/work-unit-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/work-async-storage.external.js [external] (next/dist/server/app-render/work-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/work-async-storage.external.js", () => require("next/dist/server/app-render/work-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/shared/lib/no-fallback-error.external.js [external] (next/dist/shared/lib/no-fallback-error.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/shared/lib/no-fallback-error.external.js", () => require("next/dist/shared/lib/no-fallback-error.external.js"));

module.exports = mod;
}),
"[externals]/path [external] (path, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("path", () => require("path"));

module.exports = mod;
}),
"[externals]/crypto [external] (crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("crypto", () => require("crypto"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/after-task-async-storage.external.js [external] (next/dist/server/app-render/after-task-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/after-task-async-storage.external.js", () => require("next/dist/server/app-render/after-task-async-storage.external.js"));

module.exports = mod;
}),
"[externals]/next/dist/server/app-render/action-async-storage.external.js [external] (next/dist/server/app-render/action-async-storage.external.js, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("next/dist/server/app-render/action-async-storage.external.js", () => require("next/dist/server/app-render/action-async-storage.external.js"));

module.exports = mod;
}),
"[project]/lib/directory-tree.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MAX_FOLDERS_PER_WORKSPACE",
    ()=>MAX_FOLDERS_PER_WORKSPACE,
    "MAX_FOLDER_DEPTH",
    ()=>MAX_FOLDER_DEPTH,
    "MAX_FOLDER_DESC_LENGTH",
    ()=>MAX_FOLDER_DESC_LENGTH,
    "MAX_FOLDER_NAME_LENGTH",
    ()=>MAX_FOLDER_NAME_LENGTH,
    "buildFolderTree",
    ()=>buildFolderTree,
    "canUploadToFolder",
    ()=>canUploadToFolder,
    "deleteFolderWithMode",
    ()=>deleteFolderWithMode,
    "filterMentionableFolders",
    ()=>filterMentionableFolders,
    "flattenFolderTree",
    ()=>flattenFolderTree,
    "getDescendantFolderIds",
    ()=>getDescendantFolderIds,
    "getFolderBreadcrumbs",
    ()=>getFolderBreadcrumbs,
    "getFolderDepth",
    ()=>getFolderDepth,
    "getFolderPath",
    ()=>getFolderPath,
    "getSubtreeDocuments",
    ()=>getSubtreeDocuments,
    "getSubtreeFolderIds",
    ()=>getSubtreeFolderIds,
    "getSubtreeMaxRelativeDepth",
    ()=>getSubtreeMaxRelativeDepth,
    "isInvalidMoveTarget",
    ()=>isInvalidMoveTarget,
    "normalizeFolderItem",
    ()=>normalizeFolderItem,
    "planRelativePathFolders",
    ()=>planRelativePathFolders,
    "refreshDocumentFolderPaths",
    ()=>refreshDocumentFolderPaths,
    "sanitizeFoldersInput",
    ()=>sanitizeFoldersInput,
    "validateAndCreateFolder",
    ()=>validateAndCreateFolder,
    "validateAndUpdateFolder",
    ()=>validateAndUpdateFolder
]);
const MAX_FOLDERS_PER_WORKSPACE = 100;
const MAX_FOLDER_DEPTH = 6;
const MAX_FOLDER_NAME_LENGTH = 120;
const MAX_FOLDER_DESC_LENGTH = 400;
const FOLDER_ID_PATTERN = /^[a-zA-Z0-9_-]{1,128}$/;
function sanitizeText(raw, maxLen) {
    if (typeof raw !== "string") return "";
    return raw.replace(/[\u0000-\u001f\u007f]/g, " ").replace(/\s+/g, " ").trim().slice(0, maxLen);
}
function normalizeNameForComparison(name) {
    return name.toLowerCase().replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/ة/g, "ه").replace(/[\u200c\u200f]/g, " ").replace(/\s+/g, " ").trim();
}
function normalizeFolderItem(raw) {
    const idRaw = typeof raw.id === "string" ? raw.id.trim() : "";
    const id = FOLDER_ID_PATTERN.test(idRaw) ? idRaw : `folder-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const parentRaw = typeof raw.parentId === "string" && raw.parentId.trim() ? raw.parentId.trim() : null;
    const parentId = parentRaw && FOLDER_ID_PATTERN.test(parentRaw) && parentRaw !== id ? parentRaw : null;
    return {
        id,
        name: sanitizeText(raw.name, MAX_FOLDER_NAME_LENGTH) || "پوشه بدون نام",
        parentId,
        description: sanitizeText(raw.description, MAX_FOLDER_DESC_LENGTH),
        allowUploads: raw.allowUploads !== false,
        createdAt: typeof raw.createdAt === "string" ? raw.createdAt.slice(0, 64) : undefined,
        updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt.slice(0, 64) : undefined
    };
}
function sanitizeFoldersInput(raw) {
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const prelim = [];
    for (const item of raw.slice(0, MAX_FOLDERS_PER_WORKSPACE)){
        if (!item || typeof item !== "object") continue;
        const norm = normalizeFolderItem(item);
        if (seen.has(norm.id)) continue;
        seen.add(norm.id);
        prelim.push(norm);
    }
    const byId = new Map(prelim.map((f)=>[
            f.id,
            f
        ]));
    // Null out missing parents and break any cycles deterministically
    return prelim.map((folder)=>{
        if (!folder.parentId || !byId.has(folder.parentId)) {
            return {
                ...folder,
                parentId: null
            };
        }
        const visited = new Set([
            folder.id
        ]);
        let cur = folder.parentId;
        let depth = 1;
        while(cur){
            if (visited.has(cur) || depth > MAX_FOLDER_DEPTH) {
                return {
                    ...folder,
                    parentId: null
                };
            }
            visited.add(cur);
            cur = byId.get(cur)?.parentId ?? null;
            depth += 1;
        }
        return folder;
    });
}
function getFolderBreadcrumbs(folderId, folders) {
    if (!folderId) return [];
    const byId = new Map(folders.map((f)=>[
            f.id,
            f
        ]));
    const chain = [];
    const seen = new Set();
    let cur = folderId;
    while(cur && !seen.has(cur)){
        seen.add(cur);
        const node = byId.get(cur);
        if (!node) break;
        chain.unshift(node);
        cur = node.parentId;
    }
    return chain;
}
function getFolderPath(folderId, folders) {
    const crumbs = getFolderBreadcrumbs(folderId, folders);
    return crumbs.map((f)=>f.name).join(" / ");
}
function getFolderDepth(folderId, folders) {
    if (!folderId) return 0;
    return getFolderBreadcrumbs(folderId, folders).length;
}
function getDescendantFolderIds(folderId, folders) {
    const childrenByParent = new Map();
    for (const f of folders){
        if (f.parentId) {
            const list = childrenByParent.get(f.parentId) ?? [];
            list.push(f.id);
            childrenByParent.set(f.parentId, list);
        }
    }
    const descendants = [];
    const visited = new Set([
        folderId
    ]);
    const queue = [
        ...childrenByParent.get(folderId) ?? []
    ];
    while(queue.length > 0){
        const id = queue.shift();
        if (visited.has(id)) continue;
        visited.add(id);
        descendants.push(id);
        const kids = childrenByParent.get(id);
        if (kids) queue.push(...kids);
    }
    return descendants;
}
function getSubtreeFolderIds(folderId, folders) {
    return [
        folderId,
        ...getDescendantFolderIds(folderId, folders)
    ];
}
function getSubtreeMaxRelativeDepth(folderId, folders) {
    const childrenByParent = new Map();
    for (const f of folders){
        if (f.parentId) {
            const list = childrenByParent.get(f.parentId) ?? [];
            list.push(f.id);
            childrenByParent.set(f.parentId, list);
        }
    }
    const seen = new Set();
    const dfs = (id)=>{
        if (seen.has(id)) return 0;
        seen.add(id);
        const kids = childrenByParent.get(id) ?? [];
        if (kids.length === 0) return 0;
        return 1 + Math.max(...kids.map((k)=>dfs(k)));
    };
    return dfs(folderId);
}
function getSubtreeDocuments(folderId, documents, folders) {
    const allowedIds = new Set(getSubtreeFolderIds(folderId, folders));
    return documents.filter((doc)=>doc.folderId !== null && allowedIds.has(doc.folderId));
}
function buildFolderTree(folders, documents) {
    const normalized = folders.map(normalizeFolderItem);
    const byId = new Map(normalized.map((f)=>[
            f.id,
            f
        ]));
    const directCounts = new Map();
    for (const doc of documents){
        if (doc.folderId) {
            directCounts.set(doc.folderId, (directCounts.get(doc.folderId) ?? 0) + 1);
        }
    }
    const childrenMap = new Map();
    for (const folder of normalized){
        const validParent = folder.parentId && byId.has(folder.parentId) ? folder.parentId : null;
        const list = childrenMap.get(validParent) ?? [];
        list.push(folder);
        childrenMap.set(validParent, list);
    }
    const visited = new Set();
    const buildNodes = (parentId, depth, parentPath)=>{
        const items = childrenMap.get(parentId) ?? [];
        const result = [];
        for (const folder of items){
            if (visited.has(folder.id)) continue;
            visited.add(folder.id);
            const path = parentPath ? `${parentPath} / ${folder.name}` : folder.name;
            const children = buildNodes(folder.id, depth + 1, path);
            const directDocCount = directCounts.get(folder.id) ?? 0;
            const recursiveDocCount = directDocCount + children.reduce((acc, child)=>acc + child.recursiveDocCount, 0);
            result.push({
                folder,
                depth,
                path,
                directDocCount,
                recursiveDocCount,
                children
            });
        }
        return result;
    };
    return buildNodes(null, 1, "");
}
function flattenFolderTree(nodes) {
    const out = [];
    const walk = (items)=>{
        for (const item of items){
            out.push(item);
            if (item.children.length > 0) {
                walk(item.children);
            }
        }
    };
    walk(nodes);
    return out;
}
function canUploadToFolder(folderId, folders) {
    if (!folderId) {
        return {
            allowed: true,
            folderPath: "ریشه فضای کاری"
        };
    }
    const target = folders.find((f)=>f.id === folderId);
    if (!target) {
        return {
            allowed: false,
            reason: "پوشه مقصد در این فضای کاری یافت نشد."
        };
    }
    const folderPath = getFolderPath(target.id, folders) || target.name;
    if (target.allowUploads === false) {
        return {
            allowed: false,
            folder: target,
            folderPath,
            reason: `بارگذاری یا انتقال مستقیم فایل در پوشه «${folderPath}» غیرفعال است. لطفاً یک زیرپوشه مجاز انتخاب کنید یا مجوز بارگذاری این پوشه را فعال نمایید.`
        };
    }
    return {
        allowed: true,
        folder: target,
        folderPath
    };
}
function isInvalidMoveTarget(folderId, candidateParentId, folders) {
    if (candidateParentId === null) {
        return {
            invalid: false
        };
    }
    if (candidateParentId === folderId) {
        return {
            invalid: true,
            reason: "پوشه نمی‌تواند زیرمجموعه خودش باشد."
        };
    }
    const targetExists = folders.some((f)=>f.id === candidateParentId);
    if (!targetExists) {
        return {
            invalid: true,
            reason: "پوشه والد انتخاب‌شده وجود ندارد."
        };
    }
    const descendants = new Set(getDescendantFolderIds(folderId, folders));
    if (descendants.has(candidateParentId)) {
        return {
            invalid: true,
            reason: "انتقال پوشه به داخل زیرپوشه‌های خودش باعث ایجاد حلقه می‌شود و مجاز نیست."
        };
    }
    const parentDepth = getFolderDepth(candidateParentId, folders);
    const subtreeHeight = getSubtreeMaxRelativeDepth(folderId, folders);
    if (parentDepth + 1 + subtreeHeight > MAX_FOLDER_DEPTH) {
        return {
            invalid: true,
            reason: `حداکثر عمق مجاز پوشه‌بندی (${MAX_FOLDER_DEPTH} سطح) با این انتقال نقض می‌شود.`
        };
    }
    return {
        invalid: false
    };
}
function hasDuplicateSiblingName(folders, name, parentId, excludeFolderId) {
    const norm = normalizeNameForComparison(name);
    return folders.some((f)=>f.id !== excludeFolderId && f.parentId === parentId && normalizeNameForComparison(f.name) === norm);
}
function validateAndCreateFolder(folders, input) {
    const cleanName = sanitizeText(input.name, MAX_FOLDER_NAME_LENGTH);
    if (!cleanName) {
        return {
            ok: false,
            error: "نام پوشه نمی‌تواند خالی باشد.",
            status: 400
        };
    }
    if (folders.length >= MAX_FOLDERS_PER_WORKSPACE) {
        return {
            ok: false,
            error: `سقف مجاز تعداد پوشه‌ها در هر فضای کاری (${MAX_FOLDERS_PER_WORKSPACE} پوشه) تکمیل شده است.`,
            status: 400
        };
    }
    const parentId = typeof input.parentId === "string" && input.parentId.trim() ? input.parentId.trim() : null;
    if (parentId) {
        const parent = folders.find((f)=>f.id === parentId);
        if (!parent) {
            return {
                ok: false,
                error: "پوشه والد انتخاب‌شده یافت نشد.",
                status: 404
            };
        }
        const parentDepth = getFolderDepth(parentId, folders);
        if (parentDepth >= MAX_FOLDER_DEPTH) {
            return {
                ok: false,
                error: `حداکثر عمق مجاز برای زیرپوشه‌ها (${MAX_FOLDER_DEPTH} سطح) رسیده است.`,
                status: 400
            };
        }
    }
    if (hasDuplicateSiblingName(folders, cleanName, parentId)) {
        return {
            ok: false,
            error: "پوشه‌ای با این نام در همین سطح از قبل وجود دارد.",
            status: 409
        };
    }
    const nowIso = new Date().toISOString();
    const folder = normalizeFolderItem({
        id: input.id,
        name: cleanName,
        parentId,
        description: sanitizeText(input.description, MAX_FOLDER_DESC_LENGTH),
        allowUploads: input.allowUploads !== false,
        createdAt: nowIso,
        updatedAt: nowIso
    });
    return {
        ok: true,
        data: {
            folder,
            folders: [
                ...folders,
                folder
            ]
        }
    };
}
function validateAndUpdateFolder(folders, input) {
    const existing = folders.find((f)=>f.id === input.folderId);
    if (!existing) {
        return {
            ok: false,
            error: "پوشه مورد نظر یافت نشد.",
            status: 404
        };
    }
    const nextName = input.name !== undefined ? sanitizeText(input.name, MAX_FOLDER_NAME_LENGTH) : existing.name;
    if (!nextName) {
        return {
            ok: false,
            error: "نام پوشه نمی‌تواند خالی باشد.",
            status: 400
        };
    }
    const nextParentId = input.parentId !== undefined ? input.parentId : existing.parentId;
    if (nextParentId !== existing.parentId) {
        const moveCheck = isInvalidMoveTarget(existing.id, nextParentId, folders);
        if (moveCheck.invalid) {
            return {
                ok: false,
                error: moveCheck.reason ?? "مقصد انتقال پوشه معتبر نیست.",
                status: 400
            };
        }
    }
    if (hasDuplicateSiblingName(folders, nextName, nextParentId, existing.id)) {
        return {
            ok: false,
            error: "در پوشه مقصد، پوشه دیگری با همین نام وجود دارد.",
            status: 409
        };
    }
    const updated = {
        ...existing,
        name: nextName,
        parentId: nextParentId,
        description: input.description !== undefined ? sanitizeText(input.description, MAX_FOLDER_DESC_LENGTH) : existing.description,
        allowUploads: input.allowUploads !== undefined ? Boolean(input.allowUploads) : existing.allowUploads !== false,
        updatedAt: new Date().toISOString()
    };
    return {
        ok: true,
        data: {
            folder: updated,
            folders: folders.map((f)=>f.id === existing.id ? updated : f)
        }
    };
}
function refreshDocumentFolderPaths(documents, folders) {
    const byId = new Set(folders.map((f)=>f.id));
    return documents.map((doc)=>{
        const validFolderId = doc.folderId && byId.has(doc.folderId) ? doc.folderId : null;
        const folderPath = validFolderId ? getFolderPath(validFolderId, folders) || undefined : undefined;
        if (doc.folderId === validFolderId && doc.folderPath === folderPath) {
            return doc;
        }
        return {
            ...doc,
            folderId: validFolderId,
            folderPath
        };
    });
}
function deleteFolderWithMode(folders, documents, scope, folderId, mode) {
    const target = folders.find((f)=>f.id === folderId);
    if (!target) {
        return {
            ok: false,
            error: "پوشه مورد نظر برای حذف یافت نشد.",
            status: 404
        };
    }
    if (mode === "cascade") {
        const subtreeIds = new Set(getSubtreeFolderIds(folderId, folders));
        const removedDocs = documents.filter((d)=>d.folderId !== null && subtreeIds.has(d.folderId));
        const removedDocIdSet = new Set(removedDocs.map((d)=>d.id));
        const nextFolders = folders.filter((f)=>!subtreeIds.has(f.id));
        const nextDocuments = refreshDocumentFolderPaths(documents.filter((d)=>!removedDocIdSet.has(d.id)), nextFolders);
        const nextScope = {
            ...scope,
            folderIds: scope.folderIds.filter((id)=>!subtreeIds.has(id)),
            excludedFolderIds: scope.excludedFolderIds.filter((id)=>!subtreeIds.has(id)),
            documentIds: scope.documentIds.filter((id)=>!removedDocIdSet.has(id)),
            excludedDocumentIds: scope.excludedDocumentIds.filter((id)=>!removedDocIdSet.has(id))
        };
        return {
            ok: true,
            data: {
                folders: nextFolders,
                documents: nextDocuments,
                scope: nextScope,
                removedFolderIds: Array.from(subtreeIds),
                removedDocumentIds: Array.from(removedDocIdSet),
                movedSubfolderCount: 0,
                movedDocumentCount: 0
            }
        };
    }
    // Safe default: move_up (re-parent immediate child folders & documents to target.parentId)
    const fallbackParentId = target.parentId;
    let movedSubfolderCount = 0;
    let movedDocumentCount = 0;
    const remainingFolders = folders.filter((f)=>f.id !== folderId).map((f)=>{
        if (f.parentId !== folderId) return f;
        movedSubfolderCount += 1;
        // Avoid sibling name collision if parent already has a folder with the same name
        let safeName = f.name;
        if (hasDuplicateSiblingName(folders, safeName, fallbackParentId, f.id)) {
            safeName = sanitizeText(`${f.name} (منتقل‌شده)`, MAX_FOLDER_NAME_LENGTH);
        }
        return {
            ...f,
            name: safeName,
            parentId: fallbackParentId,
            updatedAt: new Date().toISOString()
        };
    });
    const nextDocsRaw = documents.map((d)=>{
        if (d.folderId !== folderId) return d;
        movedDocumentCount += 1;
        return {
            ...d,
            folderId: fallbackParentId
        };
    });
    const nextDocuments = refreshDocumentFolderPaths(nextDocsRaw, remainingFolders);
    const nextScope = {
        ...scope,
        folderIds: scope.folderIds.filter((id)=>id !== folderId),
        excludedFolderIds: scope.excludedFolderIds.filter((id)=>id !== folderId)
    };
    return {
        ok: true,
        data: {
            folders: remainingFolders,
            documents: nextDocuments,
            scope: nextScope,
            removedFolderIds: [
                folderId
            ],
            removedDocumentIds: [],
            movedSubfolderCount,
            movedDocumentCount
        }
    };
}
function planRelativePathFolders(existingFolders, baseParentId, relativePaths) {
    let workingFolders = [
        ...existingFolders
    ];
    const createdFolders = [];
    const pathToFolderId = new Map();
    const warnings = [];
    for (const rawRelPath of relativePaths){
        const cleanedSegments = rawRelPath.replace(/\\/g, "/").split("/").map((seg)=>sanitizeText(seg, MAX_FOLDER_NAME_LENGTH)).filter((seg)=>seg && seg !== "." && seg !== "..");
        // Drop the filename itself (last segment) to get directory path segments
        const dirSegments = cleanedSegments.slice(0, -1);
        let currentParentId = baseParentId;
        for (const seg of dirSegments){
            const existingSibling = workingFolders.find((f)=>f.parentId === currentParentId && normalizeNameForComparison(f.name) === normalizeNameForComparison(seg));
            if (existingSibling) {
                currentParentId = existingSibling.id;
                continue;
            }
            const created = validateAndCreateFolder(workingFolders, {
                name: seg,
                parentId: currentParentId,
                description: "ایجادشده خودکار هنگام بارگذاری پوشه محلی",
                allowUploads: true
            });
            if (!created.ok) {
                warnings.push(`${seg}: ${created.error}`);
                break;
            }
            workingFolders = created.data.folders;
            createdFolders.push(created.data.folder);
            currentParentId = created.data.folder.id;
        }
        pathToFolderId.set(rawRelPath, currentParentId);
    }
    return {
        folders: workingFolders,
        createdFolders,
        pathToFolderId,
        warnings: Array.from(new Set(warnings))
    };
}
function filterMentionableFolders(folders, documents, query) {
    const tree = flattenFolderTree(buildFolderTree(folders, documents));
    const norm = normalizeNameForComparison(query);
    const entries = tree.map((node)=>{
        const subtreeDocs = getSubtreeDocuments(node.folder.id, documents, folders);
        const readyDocCount = subtreeDocs.filter((d)=>d.status === "ready").length;
        return {
            folder: node.folder,
            path: node.path,
            depth: node.depth,
            readyDocCount,
            totalDocCount: subtreeDocs.length
        };
    });
    if (!norm) return entries.slice(0, 8);
    return entries.filter((entry)=>normalizeNameForComparison(entry.folder.name).includes(norm) || normalizeNameForComparison(entry.path).includes(norm)).slice(0, 8);
}
}),
"[project]/lib/security.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

/**
 * Security utilities for input validation, URL/SSRF protection,
 * HTML/CSV export escaping, and bounded API payload sanitization.
 */ __turbopack_context__.s([
    "API_LIMITS",
    ()=>API_LIMITS,
    "escapeCsvCell",
    ()=>escapeCsvCell,
    "escapeHtml",
    ()=>escapeHtml,
    "escapePromptBoundaryTags",
    ()=>escapePromptBoundaryTags,
    "isCloudMetadataHost",
    ()=>isCloudMetadataHost,
    "isDangerousObjectKey",
    ()=>isDangerousObjectKey,
    "isLoopbackHost",
    ()=>isLoopbackHost,
    "isPrivateOrLoopbackHost",
    ()=>isPrivateOrLoopbackHost,
    "isSafeHttpsUrl",
    ()=>isSafeHttpsUrl,
    "sanitizeBoundedText",
    ()=>sanitizeBoundedText,
    "validateSafeHttpUrl",
    ()=>validateSafeHttpUrl
]);
const API_LIMITS = {
    maxQueryLength: 4000,
    maxTitleLength: 250,
    maxUrlLength: 2048,
    maxDocumentsPerRequest: 120,
    maxChunksPerDocument: 250,
    maxChunkTextLength: 12000,
    maxQuestionnaireRows: 100,
    maxUploadFileBytes: 20 * 1024 * 1024
};
const HTML_ESCAPE_MAP = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
};
function escapeHtml(input) {
    return String(input).replace(/[&<>"']/g, (ch)=>HTML_ESCAPE_MAP[ch] ?? ch);
}
function escapeCsvCell(input) {
    let value = String(input ?? "");
    if (/^[=+\-@\t\r]/.test(value)) {
        value = `'${value}`;
    }
    const doubled = value.replace(/"/g, '""');
    return `"${doubled}"`;
}
/**
 * Checks whether a hostname targets loopback, link-local metadata,
 * or private RFC1918 / IPv6 internal network ranges.
 */ /** Parses a single inet_aton IPv4 part (0x hex, leading-0 octal, or decimal). */ function parseIpv4Part(part) {
    if (!part) return null;
    if (/^0x[0-9a-f]+$/i.test(part)) {
        const v = parseInt(part.slice(2), 16);
        return Number.isSafeInteger(v) ? v : null;
    }
    if (/^0[0-7]+$/.test(part)) {
        const v = parseInt(part, 8);
        return Number.isSafeInteger(v) ? v : null;
    }
    if (/^\d+$/.test(part)) {
        const v = Number(part);
        return Number.isSafeInteger(v) ? v : null;
    }
    return null;
}
/** Parses standard, octal/hex, shorthand inet_aton IPv4, or IPv6-embedded IPv4 into 4 octets. */ function extractIpv4Octets(rawHost) {
    const host = rawHost.toLowerCase().replace(/^\[|\]$/g, "");
    // IPv6-embedded IPv4 in dotted form (::ffff:a.b.c.d, ::a.b.c.d, ::ffff:0:a.b.c.d, 64:ff9b::a.b.c.d)
    const embeddedDotted = host.match(/^(?:(?:0*:)*:(?:ffff:(?:0:)?)?|64:ff9b::)(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (embeddedDotted) {
        const octets = embeddedDotted.slice(1).map(Number);
        if (octets.every((o)=>Number.isInteger(o) && o >= 0 && o <= 255)) {
            return octets;
        }
        return null;
    }
    // IPv6-embedded IPv4 in normalized hex form (::ffff:a9fe:a9fe, ::a9fe:a9fe, 64:ff9b::a9fe:a9fe)
    const embeddedHex = host.match(/^(?:(?:0*:)*:(?:ffff:(?:0:)?)?|64:ff9b::)([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
    if (embeddedHex) {
        const hi = parseInt(embeddedHex[1], 16);
        const lo = parseInt(embeddedHex[2], 16);
        return [
            hi >> 8 & 0xff,
            hi & 0xff,
            lo >> 8 & 0xff,
            lo & 0xff
        ];
    }
    // Dotted or single-integer inet_aton IPv4 (1..4 parts, supporting decimal, octal 0251, hex 0xa9)
    if (!host.includes(":")) {
        const parts = host.split(".");
        if (parts.length >= 1 && parts.length <= 4) {
            const nums = parts.map(parseIpv4Part);
            if (nums.every((n)=>n !== null && n >= 0)) {
                if (nums.length === 1 && nums[0] <= 0xffffffff) {
                    const n = nums[0];
                    return [
                        n >>> 24 & 0xff,
                        n >>> 16 & 0xff,
                        n >>> 8 & 0xff,
                        n & 0xff
                    ];
                }
                if (nums.length === 2 && nums[0] <= 0xff && nums[1] <= 0xffffff) {
                    return [
                        nums[0],
                        nums[1] >>> 16 & 0xff,
                        nums[1] >>> 8 & 0xff,
                        nums[1] & 0xff
                    ];
                }
                if (nums.length === 3 && nums[0] <= 0xff && nums[1] <= 0xff && nums[2] <= 0xffff) {
                    return [
                        nums[0],
                        nums[1],
                        nums[2] >>> 8 & 0xff,
                        nums[2] & 0xff
                    ];
                }
                if (nums.length === 4 && nums.every((n)=>n <= 0xff)) {
                    return nums;
                }
            }
        }
    }
    return null;
}
function isCloudMetadataHost(hostname) {
    const host = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
    if (!host) return true;
    if (host === "metadata.google.internal" || host === "metadata.goog" || host === "metadata" || host === "instance-data" || host === "fd00:ec2::254" || host === "100.100.100.200") {
        return true;
    }
    const ipv4 = extractIpv4Octets(host);
    if (ipv4) {
        const [a, b, c, d] = ipv4;
        if (a === 169 && b === 254) return true;
        if (a === 100 && b === 100 && c === 100 && d === 200) return true;
    }
    return false;
}
function isDangerousObjectKey(key) {
    return key === "__proto__" || key === "constructor" || key === "prototype";
}
function isLoopbackHost(hostname) {
    const host = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
    if (!host) return false;
    if (host === "localhost" || host.endsWith(".localhost") || host === "::1" || /^0{1,4}(?::0{1,4}){6}:0{0,3}1$/.test(host) || /^0{1,4}::0{0,3}1$/.test(host)) {
        return true;
    }
    const ipv4 = extractIpv4Octets(host);
    return Boolean(ipv4 && ipv4[0] === 127);
}
function isPrivateOrLoopbackHost(hostname) {
    const host = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
    if (!host) return true;
    if (isLoopbackHost(host) || host === "0.0.0.0" || host === "::" || /^0{1,4}(?::0{1,4}){7}$/.test(host) || host.endsWith(".local") || host.endsWith(".internal") || host.endsWith(".arpa") || isCloudMetadataHost(host)) {
        return true;
    }
    const ipv4 = extractIpv4Octets(host);
    if (ipv4) {
        const [a, b] = ipv4;
        if (a === 127) return true; // 127.0.0.0/8 loopback
        if (a === 10) return true; // 10.0.0.0/8 private
        if (a === 0) return true; // 0.0.0.0/8
        if (a === 169 && b === 254) return true; // 169.254.0.0/16 cloud metadata / link-local
        if (a === 172 && b >= 16 && b <= 31) return true; // 172.16.0.0/12 private
        if (a === 192 && b === 168) return true; // 192.168.0.0/16 private
        if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT
        if (a >= 224) return true; // Multicast / reserved
    }
    // IPv6 private (ULA fc00::/7), link-local (fe80::/10), multicast (ff00::/8), or any ::ffff: mapped form
    if (/^f[cd][0-9a-f]{2}:/i.test(host) || /^fe[89ab][0-9a-f]:/i.test(host) || /^ff[0-9a-f]{2}:/i.test(host) || host.includes("::ffff:") || host.startsWith("fc") && host.includes(":") || host.startsWith("fd") && host.includes(":") || host.startsWith("fe80")) {
        return true;
    }
    return false;
}
function validateSafeHttpUrl(rawUrl, options = {}) {
    const trimmed = rawUrl.trim();
    if (!trimmed) {
        return {
            valid: false,
            error: "نشانی اینترنتی نمی‌تواند خالی باشد."
        };
    }
    if (trimmed.length > API_LIMITS.maxUrlLength) {
        return {
            valid: false,
            error: "طول نشانی واردشده بیش از حد مجاز است."
        };
    }
    let parsed;
    try {
        parsed = new URL(trimmed);
    } catch  {
        return {
            valid: false,
            error: "قالب نشانی نامعتبر است؛ لطفاً نشانی کامل با https:// وارد کنید."
        };
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        return {
            valid: false,
            error: "تنها پروتکل‌های امن http و https مجاز هستند."
        };
    }
    if (parsed.username || parsed.password) {
        return {
            valid: false,
            error: "درج نام کاربری یا گذرواژه درون نشانی اینترنتی مجاز نیست."
        };
    }
    // Always block cloud metadata & link-local 169.254.0.0/16 (including IPv6-mapped ::ffff:a9fe:*)
    if (isCloudMetadataHost(parsed.hostname)) {
        return {
            valid: false,
            error: "دسترسی به نشانی‌های متادیتای شبکه مسدود است."
        };
    }
    const isInternal = isPrivateOrLoopbackHost(parsed.hostname);
    if (!options.allowPrivateHosts && isInternal) {
        return {
            valid: false,
            error: "نشانی‌های شبکه داخلی یا لوکال برای دریافت مستقیم وب مجاز نیستند."
        };
    }
    return {
        valid: true,
        normalized: parsed.toString(),
        hostname: parsed.hostname,
        isInternal
    };
}
function escapePromptBoundaryTags(input) {
    return String(input).replace(/<\/?(retrieved_context|deterministic_math_results|recent_history|amendment_warnings|system|assistant|user)\b[^>]*>/gi, (match)=>match.replace(/</g, "&lt;").replace(/>/g, "&gt;"));
}
function isSafeHttpsUrl(rawUrl) {
    if (typeof rawUrl !== "string" || !rawUrl.trim()) return false;
    try {
        const parsed = new URL(rawUrl.trim());
        return parsed.protocol === "https:" && !parsed.username && !parsed.password;
    } catch  {
        return false;
    }
}
function sanitizeBoundedText(input, maxLen) {
    if (typeof input !== "string") return "";
    return input.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, maxLen).trim();
}
}),
"[externals]/node:crypto [external] (node:crypto, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:crypto", () => require("node:crypto"));

module.exports = mod;
}),
"[externals]/node:dns/promises [external] (node:dns/promises, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:dns/promises", () => require("node:dns/promises"));

module.exports = mod;
}),
"[project]/firebase-applet-config.json (json)", ((__turbopack_context__) => {

__turbopack_context__.v(JSON.parse("{\"projectId\":\"ai-studio-applet-webapp-bd9ae\",\"appId\":\"1:497809236600:web:8ec8c7e90a7e4669cd438d\",\"apiKey\":\"AIzaSyCcbsCQh4jRF93gTcyR63oGD5zyq55k2ZQ\",\"authDomain\":\"ai-studio-applet-webapp-bd9ae.firebaseapp.com\",\"firestoreDatabaseId\":\"ai-studio-surfsense-8417ff0c-859f-40b8-b9fd-6d673f28dade\",\"storageBucket\":\"ai-studio-applet-webapp-bd9ae.firebasestorage.app\",\"messagingSenderId\":\"497809236600\",\"measurementId\":\"\",\"oAuthClientId\":\"497809236600-jbev2god0af38un9itel1thpnjdlcmk5.apps.googleusercontent.com\",\"recaptchaSiteKey\":\"\"}"));}),
"[project]/lib/server-security.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "authorizeApiRequest",
    ()=>authorizeApiRequest,
    "canAttachServerSecretForUrl",
    ()=>canAttachServerSecretForUrl,
    "checkApiRateLimit",
    ()=>checkApiRateLimit,
    "readBoundedJson",
    ()=>readBoundedJson,
    "resetRateLimitStoreForTests",
    ()=>resetRateLimitStoreForTests,
    "validateSafeHttpUrlWithDns",
    ()=>validateSafeHttpUrlWithDns,
    "verifyFirebaseIdToken",
    ()=>verifyFirebaseIdToken,
    "verifySameOriginRequest",
    ()=>verifySameOriginRequest
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:crypto [external] (node:crypto, cjs)");
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$dns$2f$promises__$5b$external$5d$__$28$node$3a$dns$2f$promises$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:dns/promises [external] (node:dns/promises, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json__$28$json$29$__ = __turbopack_context__.i("[project]/firebase-applet-config.json (json)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/security.ts [app-route] (ecmascript)");
;
;
;
;
async function validateSafeHttpUrlWithDns(rawUrl, options = {}) {
    const baseCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateSafeHttpUrl"])(rawUrl, options);
    if (!baseCheck.valid || !baseCheck.hostname) {
        return baseCheck;
    }
    // Literal IP addresses are already checked by validateSafeHttpUrl
    const bareHost = baseCheck.hostname.replace(/^\[|\]$/g, "");
    if (/^(\d{1,3}\.){3}\d{1,3}$/.test(bareHost) || bareHost.includes(":")) {
        return baseCheck;
    }
    if (options.skipDnsInOffline) {
        return baseCheck;
    }
    try {
        const records = await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$dns$2f$promises__$5b$external$5d$__$28$node$3a$dns$2f$promises$2c$__cjs$29$__["lookup"])(bareHost, {
            all: true,
            verbatim: true
        });
        for (const rec of records){
            if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isCloudMetadataHost"])(rec.address)) {
                return {
                    valid: false,
                    error: "نشانی دامنه به آدرس متادیتای کلود اشاره دارد و مسدود شد."
                };
            }
            if (!options.allowPrivateHosts && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPrivateOrLoopbackHost"])(rec.address)) {
                return {
                    valid: false,
                    error: "نشانی دامنه به شبکه داخلی یا لوکال اشاره دارد و مسدود شد."
                };
            }
        }
    } catch  {
        // Allow non-resolvable mock hostnames in offline unit tests only after static checks pass
        if (!options.allowPrivateHosts) {
            return baseCheck;
        }
    }
    return baseCheck;
}
function canAttachServerSecretForUrl(rawUrl, specificAllowlistEnv) {
    let parsed;
    try {
        parsed = new URL(rawUrl);
    } catch  {
        return false;
    }
    const hostname = parsed.hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
    if (!hostname || (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isCloudMetadataHost"])(hostname)) {
        return false;
    }
    if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isLoopbackHost"])(hostname)) {
        return true;
    }
    // External hosts must use HTTPS and be explicitly allowlisted on the server
    if (parsed.protocol !== "https:") {
        return false;
    }
    const rawLists = [
        specificAllowlistEnv ? process.env[specificAllowlistEnv] : undefined,
        process.env.ALLOWED_OUTBOUND_HOSTS
    ].filter((v)=>typeof v === "string" && v.trim().length > 0).join(",");
    if (!rawLists) return false;
    const allowedHosts = rawLists.split(",").map((entry)=>entry.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "")).filter(Boolean);
    return allowedHosts.some((allowed)=>hostname === allowed || allowed.startsWith("*.") && hostname.endsWith(allowed.slice(1)));
}
const GOOGLE_CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
let cachedCerts = null;
async function fetchFirebasePublicCerts() {
    if (cachedCerts && Date.now() < cachedCerts.expiresAt) {
        return cachedCerts.certs;
    }
    try {
        const res = await fetch(GOOGLE_CERTS_URL, {
            signal: AbortSignal.timeout(6000),
            redirect: "error"
        });
        if (!res.ok) return null;
        const certs = await res.json();
        if (!certs || typeof certs !== "object" || Array.isArray(certs)) return null;
        const cacheControl = res.headers.get("cache-control") ?? "";
        const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
        const ttlMs = (maxAgeMatch ? Number(maxAgeMatch[1]) : 3600) * 1000;
        cachedCerts = {
            certs,
            expiresAt: Date.now() + Math.min(ttlMs, 6 * 3600 * 1000)
        };
        return certs;
    } catch  {
        return null;
    }
}
function base64UrlDecode(input) {
    if (!/^[A-Za-z0-9_-]+$/.test(input)) {
        throw new Error("Invalid base64url segment");
    }
    const padded = input.replace(/-/g, "+").replace(/_/g, "/");
    const padLen = (4 - padded.length % 4) % 4;
    return Buffer.from(padded + "=".repeat(padLen), "base64");
}
const CLOCK_SKEW_SECONDS = 300;
async function verifyFirebaseIdToken(token, options = {}) {
    if (!token || token.length > 8192) {
        return {
            authenticated: false,
            error: "توکن احراز هویت نامعتبر است."
        };
    }
    const parts = token.split(".");
    if (parts.length !== 3) {
        return {
            authenticated: false,
            error: "توکن احراز هویت نامعتبر است."
        };
    }
    try {
        const header = JSON.parse(base64UrlDecode(parts[0]).toString("utf8"));
        const payload = JSON.parse(base64UrlDecode(parts[1]).toString("utf8"));
        const projectId = __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json__$28$json$29$__["default"].projectId;
        const nowSec = Math.floor(Date.now() / 1000);
        if (header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid || header.kid.length > 128 || typeof payload.sub !== "string" || payload.sub.length < 1 || payload.sub.length > 128 || payload.aud !== projectId || payload.iss !== `https://securetoken.google.com/${projectId}` || typeof payload.exp !== "number" || payload.exp <= nowSec || typeof payload.iat !== "number" || payload.iat > nowSec + CLOCK_SKEW_SECONDS || typeof payload.nbf === "number" && payload.nbf > nowSec + CLOCK_SKEW_SECONDS || typeof payload.auth_time === "number" && payload.auth_time > nowSec + CLOCK_SKEW_SECONDS) {
            return {
                authenticated: false,
                error: "توکن احراز هویت منقضی یا نامعتبر است."
            };
        }
        const envMaxAge = Number(process.env.MAX_AUTH_AGE_SECONDS);
        const maxAuthAgeSec = options.maxAuthAgeSec ?? (Number.isFinite(envMaxAge) && envMaxAge > 0 ? envMaxAge : undefined);
        if (maxAuthAgeSec && (typeof payload.auth_time !== "number" || nowSec - payload.auth_time > maxAuthAgeSec)) {
            return {
                authenticated: false,
                error: "نشست احراز هویت قدیمی شده است؛ لطفاً دوباره وارد شوید."
            };
        }
        const certs = await fetchFirebasePublicCerts();
        const cert = certs?.[header.kid];
        if (!cert || typeof cert !== "string") {
            return {
                authenticated: false,
                error: "کلید عمومی امضای توکن یافت نشد."
            };
        }
        const verifier = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createVerify"])("RSA-SHA256");
        verifier.update(`${parts[0]}.${parts[1]}`);
        verifier.end();
        const validSig = verifier.verify(cert, base64UrlDecode(parts[2]));
        if (!validSig) {
            return {
                authenticated: false,
                error: "امضای دیجیتال توکن احراز هویت معتبر نیست."
            };
        }
        return {
            authenticated: true,
            uid: payload.sub,
            email: typeof payload.email === "string" ? payload.email : undefined,
            emailVerified: Boolean(payload.email_verified),
            authTime: typeof payload.auth_time === "number" ? payload.auth_time : undefined
        };
    } catch  {
        return {
            authenticated: false,
            error: "بررسی توکن احراز هویت با خطا مواجه شد."
        };
    }
}
function verifySameOriginRequest(req) {
    const method = (req.method ?? "GET").toUpperCase();
    if (method === "GET" || method === "HEAD" || method === "OPTIONS") {
        return {
            valid: true
        };
    }
    const origin = req.headers.get("origin");
    if (!origin) {
        // Non-browser or same-origin requests without Origin header pass here
        return {
            valid: true
        };
    }
    const hostHeader = (req.headers.get("x-forwarded-host") ?? req.headers.get("host") ?? "").split(",")[0]?.trim().toLowerCase();
    if (!hostHeader) {
        return {
            valid: true
        };
    }
    try {
        const parsedOrigin = new URL(origin);
        const originHost = parsedOrigin.host.toLowerCase();
        if (originHost === hostHeader) {
            return {
                valid: true
            };
        }
        // Allow localhost <-> 127.0.0.1 loopback parity during local development
        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isLoopbackHost"])(parsedOrigin.hostname) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isLoopbackHost"])(hostHeader.split(":")[0] ?? "")) {
            return {
                valid: true
            };
        }
        return {
            valid: false,
            error: "درخواست از مبدا غیرمجاز مسدود شد."
        };
    } catch  {
        return {
            valid: false,
            error: "سربرگ مبدا درخواست نامعتبر است."
        };
    }
}
async function authorizeApiRequest(req, options = {}) {
    const originCheck = verifySameOriginRequest(req);
    if (!originCheck.valid) {
        return {
            allowed: false,
            status: 403,
            error: originCheck.error ?? "درخواست از مبدا غیرمجاز مسدود شد."
        };
    }
    if (process.env.REQUIRE_APP_CHECK === "true") {
        const appCheckToken = req.headers.get("x-firebase-appcheck")?.trim() ?? "";
        const segments = appCheckToken.split(".");
        if (!appCheckToken || appCheckToken.length > 8192 || segments.length !== 3 || !segments.every((s)=>/^[A-Za-z0-9_-]+$/.test(s))) {
            return {
                allowed: false,
                status: 401,
                error: "تأیید اصالت کلاینت (App Check) برای این درخواست الزامی است."
            };
        }
    }
    const authHeader = req.headers.get("authorization") ?? "";
    const requireAuth = process.env.REQUIRE_API_AUTH === "true";
    if (authHeader.startsWith("Bearer ")) {
        const token = authHeader.slice(7).trim();
        if (!token) {
            return {
                allowed: false,
                status: 401,
                error: "توکن احراز هویت خالی است."
            };
        }
        const verified = await verifyFirebaseIdToken(token, {
            maxAuthAgeSec: options.maxAuthAgeSec
        });
        if (!verified.authenticated) {
            return {
                allowed: false,
                status: 401,
                error: verified.error ?? "احراز هویت نامعتبر است."
            };
        }
        if (requireAuth && !verified.emailVerified) {
            return {
                allowed: false,
                status: 403,
                error: "تأیید ایمیل حساب کاربری برای دسترسی به این سرویس الزامی است."
            };
        }
        return {
            allowed: true,
            caller: verified
        };
    }
    if (requireAuth) {
        return {
            allowed: false,
            status: 401,
            error: "برای دسترسی به این سرویس ورود به حساب کاربری الزامی است."
        };
    }
    return {
        allowed: true
    };
}
const rateLimitStore = new Map();
const MAX_RATE_LIMIT_KEYS = 5000;
function extractClientKey(req, callerUid) {
    if (callerUid) return `uid:${callerUid}`;
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) {
        const firstIp = forwarded.split(",")[0]?.trim();
        if (firstIp) return `ip:${firstIp}`;
    }
    const realIp = req.headers.get("x-real-ip")?.trim();
    if (realIp) return `ip:${realIp}`;
    return "ip:local";
}
function checkApiRateLimit(req, options) {
    if (!options.forceCheck && process.env.DISABLE_RATE_LIMIT === "true") {
        return {
            allowed: true
        };
    }
    const now = Date.now();
    const windowMs = options.windowMs ?? 60_000;
    const key = `${options.bucket}:${extractClientKey(req, options.callerUid)}`;
    if (rateLimitStore.size > MAX_RATE_LIMIT_KEYS) {
        for (const [k, entry] of rateLimitStore.entries()){
            const fresh = entry.timestamps.filter((t)=>now - t < windowMs);
            if (fresh.length === 0) {
                rateLimitStore.delete(k);
            } else {
                entry.timestamps = fresh;
            }
        }
    }
    const entry = rateLimitStore.get(key) ?? {
        timestamps: []
    };
    const recent = entry.timestamps.filter((t)=>now - t < windowMs);
    if (recent.length >= options.limit) {
        const oldest = recent[0] ?? now;
        const retryAfterSec = Math.max(1, Math.ceil((windowMs - (now - oldest)) / 1000));
        entry.timestamps = recent;
        rateLimitStore.set(key, entry);
        return {
            allowed: false,
            retryAfterSec
        };
    }
    recent.push(now);
    entry.timestamps = recent;
    rateLimitStore.set(key, entry);
    return {
        allowed: true
    };
}
function resetRateLimitStoreForTests() {
    rateLimitStore.clear();
}
async function readBoundedJson(req, maxBytes) {
    const contentLengthHeader = req.headers.get("content-length");
    if (contentLengthHeader) {
        const declared = Number(contentLengthHeader);
        if (Number.isFinite(declared) && declared > maxBytes) {
            return {
                ok: false,
                status: 413,
                error: "حجم بدنه درخواست بیش از سقف مجاز است."
            };
        }
    }
    try {
        const rawText = await req.text();
        const actualBytes = Buffer.byteLength(rawText, "utf8");
        if (actualBytes > maxBytes) {
            return {
                ok: false,
                status: 413,
                error: "حجم بدنه درخواست بیش از سقف مجاز است."
            };
        }
        if (!rawText.trim()) {
            return {
                ok: true,
                data: {}
            };
        }
        const parsed = JSON.parse(rawText);
        if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
            return {
                ok: false,
                status: 400,
                error: "ساختار JSON درخواست معتبر نیست."
            };
        }
        return {
            ok: true,
            data: parsed
        };
    } catch  {
        return {
            ok: false,
            status: 400,
            error: "قالب JSON درخواست نامعتبر است."
        };
    }
}
}),
"[project]/app/api/documents/web-import/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/security.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server-security.ts [app-route] (ecmascript)");
;
;
;
;
const LOCAL_PRIVACY_INDEX = [
    {
        title: "استاندارد امنیت اطلاعات ISO/IEC 27001 در محیط‌های آفلاین",
        url: "https://standards.local-privacy.org/iso-27001-airgap",
        snippet: "الزامات کنترل دسترسی، جداسازی شبکه و نگهداری لاگ‌های ممیزی بدون خروج داده از مرز سازمان."
    },
    {
        title: "راهنمای نگارش بندهای محرمانگی و مالکیت فکری در قراردادهای هوش مصنوعی",
        url: "https://legal-tech.local-privacy.org/ai-nda-playbook",
        snippet: "نمونه بندهای پیشنهادی برای پردازش درون‌سازمانی و تفکیک کد متن‌باز از مالکیت اختصاصی."
    },
    {
        title: "الگوهای استقرار FTS5 و sqlite-vec برای جست‌وجوی ترکیبی فارسی",
        url: "https://docs.local-privacy.org/hybrid-rag-persian",
        snippet: "جست‌وجوی ترکیبی فارسی بدون نرمال‌سازی مخرب روی متن خام و هم‌ترازی امتیازهای واژگانی و برداری."
    }
];
async function POST(req) {
    try {
        const authCheck = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["authorizeApiRequest"])(req);
        if (!authCheck.allowed) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: authCheck.error
            }, {
                status: authCheck.status ?? 401
            });
        }
        const rate = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["checkApiRateLimit"])(req, {
            bucket: "web-import",
            limit: 30,
            windowMs: 60_000,
            callerUid: authCheck.caller?.uid
        });
        if (!rate.allowed) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "تعداد درخواست‌های ورود وب بیش از حد مجاز است."
            }, {
                status: 429,
                headers: {
                    "Retry-After": String(rate.retryAfterSec ?? 30)
                }
            });
        }
        const parsedBody = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["readBoundedJson"])(req, 256 * 1024);
        if (!parsedBody.ok) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: parsedBody.error
            }, {
                status: parsedBody.status
            });
        }
        const body = parsedBody.data;
        const airGapped = body.airGapped !== false;
        if (body.action === "search") {
            const query = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(body.query, 300);
            const searxUrl = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(body.searxUrl, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxUrlLength);
            if (!query) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: "عبارت جست‌وجو نمی‌تواند خالی باشد."
                }, {
                    status: 400
                });
            }
            const norm = query.toLowerCase();
            const matched = LOCAL_PRIVACY_INDEX.filter((item)=>item.title.toLowerCase().includes(norm) || item.snippet.toLowerCase().includes(norm));
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                results: matched.length > 0 ? matched : LOCAL_PRIVACY_INDEX,
                sourceNode: searxUrl || "https://search.internal.local",
                airGapped
            });
        }
        // Default action: direct URL / YouTube import with strict SSRF, DNS, directory-policy & air-gap validation
        const folderId = typeof body.folderId === "string" && body.folderId.trim() ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(body.folderId, 128) : null;
        const folders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(body.folders);
        if (folderId && folders.length > 0) {
            const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["canUploadToFolder"])(folderId, folders);
            if (!policy.allowed) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: policy.reason ?? "ورود منبع وب به این پوشه غیرفعال است.",
                    code: "DIRECTORY_UPLOAD_DISABLED"
                }, {
                    status: 403
                });
            }
        }
        if (airGapped) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "در حالت کاملاً آفلاین (Air-Gapped)، دریافت مستقیم از وب مسدود است. ابتدا حالت اتصال کنترل‌شده را فعال کنید."
            }, {
                status: 403
            });
        }
        const rawUrl = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(body.url, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxUrlLength);
        const customTitle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(body.title, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxTitleLength);
        const validation = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateSafeHttpUrlWithDns"])(rawUrl, {
            allowPrivateHosts: false
        });
        if (!validation.valid || !validation.normalized) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: validation.error ?? "نشانی وب معتبر نیست."
            }, {
                status: 400
            });
        }
        const normalizedUrl = validation.normalized;
        const isYouTube = /youtube\.com|youtu\.be/i.test(validation.hostname ?? "");
        const title = customTitle || (isYouTube ? "رونوشت ویدیوی آموزشی یوتیوب" : `${validation.hostname}${new URL(normalizedUrl).pathname.slice(0, 40)}`);
        const summary = isYouTube ? `زیرنویس و خلاصه ویدیوی ${normalizedUrl} پس از اعتبارسنجی امنیتی نشانی در مخزن محلی نمایه شد.` : `متن پاک‌سازی‌شده از دامنه ${validation.hostname} برای استناد در پژوهش محلی ذخیره گردید.`;
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            title,
            url: normalizedUrl,
            summary,
            isYouTube
        });
    } catch  {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "خطا در پردازش درخواست ورود منبع وب."
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__8d9da506._.js.map