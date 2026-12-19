module.exports = [
"[project]/.next-internal/server/app/api/rag/ingest/route/actions.js [app-rsc] (server actions loader, ecmascript)", ((__turbopack_context__, module, exports) => {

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
    "renameDocumentMetadata",
    ()=>renameDocumentMetadata,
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
    const allowUploads = raw.policy && typeof raw.policy.allowUploads === "boolean" ? raw.policy.allowUploads : raw.allowUploads !== false;
    const normalized = {
        id,
        name: sanitizeText(raw.name, MAX_FOLDER_NAME_LENGTH) || "پوشه بدون نام",
        parentId,
        description: sanitizeText(raw.description, MAX_FOLDER_DESC_LENGTH),
        allowUploads,
        createdAt: typeof raw.createdAt === "string" ? raw.createdAt.slice(0, 64) : undefined,
        updatedAt: typeof raw.updatedAt === "string" ? raw.updatedAt.slice(0, 64) : undefined
    };
    if (raw.policy && typeof raw.policy === "object") {
        normalized.policy = {
            ...raw.policy,
            allowUploads
        };
    }
    if (typeof raw.deletedAt === "string") {
        normalized.deletedAt = raw.deletedAt.slice(0, 64);
    }
    if (raw.originalParentId !== undefined) {
        normalized.originalParentId = typeof raw.originalParentId === "string" && FOLDER_ID_PATTERN.test(raw.originalParentId) ? raw.originalParentId : null;
    }
    if (typeof raw.originalPath === "string") {
        normalized.originalPath = sanitizeText(raw.originalPath, 400);
    }
    return normalized;
}
function sanitizeFoldersInput(raw, maxFolders = MAX_FOLDERS_PER_WORKSPACE) {
    if (!Array.isArray(raw)) return [];
    const seen = new Set();
    const prelim = [];
    for (const item of raw.slice(0, maxFolders)){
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
    const limitCount = input.maxFolders ?? MAX_FOLDERS_PER_WORKSPACE;
    if (folders.length >= limitCount) {
        return {
            ok: false,
            error: `سقف مجاز تعداد پوشه‌ها (${limitCount} پوشه) تکمیل شده است.`,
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
    const effectiveAllowUploads = input.policy && typeof input.policy.allowUploads === "boolean" ? input.policy.allowUploads : input.allowUploads !== false;
    const folder = normalizeFolderItem({
        id: input.id,
        name: cleanName,
        parentId,
        description: sanitizeText(input.description, MAX_FOLDER_DESC_LENGTH),
        allowUploads: effectiveAllowUploads,
        policy: input.policy ? {
            ...input.policy,
            allowUploads: effectiveAllowUploads
        } : undefined,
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
    const nextAllowUploads = input.policy && typeof input.policy.allowUploads === "boolean" ? input.policy.allowUploads : input.allowUploads !== undefined ? Boolean(input.allowUploads) : existing.allowUploads !== false;
    const nextPolicy = input.policy !== undefined ? {
        ...input.policy,
        allowUploads: nextAllowUploads
    } : existing.policy ? {
        ...existing.policy,
        allowUploads: nextAllowUploads
    } : undefined;
    const updated = {
        ...existing,
        name: nextName,
        parentId: nextParentId,
        description: input.description !== undefined ? sanitizeText(input.description, MAX_FOLDER_DESC_LENGTH) : existing.description,
        allowUploads: nextAllowUploads,
        ...nextPolicy ? {
            policy: nextPolicy
        } : {},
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
function syncChunkHeadingPathForFolderChange(headingPath, docTitle, oldFolderPath, newFolderPath) {
    if (!headingPath) return headingPath;
    const oldPrefix = oldFolderPath ? `${oldFolderPath} / ` : "";
    const newPrefix = newFolderPath ? `${newFolderPath} / ` : "";
    if (oldPrefix && headingPath.startsWith(oldPrefix)) {
        return `${newPrefix}${headingPath.slice(oldPrefix.length)}`;
    }
    // If moving from root into a folder, prepend newPrefix only when headingPath starts with docTitle
    if (!oldPrefix && newPrefix && docTitle && headingPath.startsWith(docTitle)) {
        return `${newPrefix}${headingPath}`;
    }
    // Fallback: if headingPath has an earlier "folder / docTitle..." prefix that differs from newPrefix
    if (docTitle) {
        const titleMarker = ` / ${docTitle}`;
        const idx = headingPath.indexOf(titleMarker);
        if (idx > 0) {
            const rest = headingPath.slice(idx + 3); // starts with docTitle
            return `${newPrefix}${rest}`;
        }
    }
    return headingPath;
}
function refreshDocumentFolderPaths(documents, folders, options = {}) {
    const byId = new Set(folders.map((f)=>f.id));
    const preserveMissing = options.preserveMissingFolders === true;
    return documents.map((doc)=>{
        const folderFound = Boolean(doc.folderId && byId.has(doc.folderId));
        if (!folderFound && preserveMissing && doc.folderId) {
            return doc;
        }
        const validFolderId = folderFound ? doc.folderId : null;
        const nextFolderPath = validFolderId ? getFolderPath(validFolderId, folders) || undefined : undefined;
        const folderChanged = doc.folderId !== validFolderId || doc.folderPath !== nextFolderPath;
        if (!folderChanged) {
            return doc;
        }
        // Keep chunk.headingPath synchronized with directory renames/moves without EVER touching chunk.text
        let chunksChanged = false;
        const syncedChunks = doc.chunks.map((chunk)=>{
            const nextHeading = syncChunkHeadingPathForFolderChange(chunk.headingPath, doc.title, doc.folderPath, nextFolderPath);
            if (nextHeading !== chunk.headingPath) {
                chunksChanged = true;
                return {
                    ...chunk,
                    headingPath: nextHeading
                };
            }
            return chunk;
        });
        return {
            ...doc,
            folderId: validFolderId,
            folderPath: nextFolderPath,
            chunks: chunksChanged ? syncedChunks : doc.chunks
        };
    });
}
function renameDocumentMetadata(doc, nextTitle) {
    const cleaned = nextTitle.trim();
    if (!cleaned || cleaned === doc.title) return doc;
    const oldPrefix = doc.folderPath ? `${doc.folderPath} / ${doc.title}` : doc.title;
    const newPrefix = doc.folderPath ? `${doc.folderPath} / ${cleaned}` : cleaned;
    let chunksChanged = false;
    const syncedChunks = doc.chunks.map((chunk)=>{
        if (!chunk.headingPath) return chunk;
        if (chunk.headingPath.startsWith(oldPrefix)) {
            chunksChanged = true;
            return {
                ...chunk,
                headingPath: `${newPrefix}${chunk.headingPath.slice(oldPrefix.length)}`
            };
        }
        if (chunk.headingPath.startsWith(doc.title)) {
            chunksChanged = true;
            return {
                ...chunk,
                headingPath: `${cleaned}${chunk.headingPath.slice(doc.title.length)}`
            };
        }
        return chunk;
    });
    return {
        ...doc,
        title: cleaned,
        updatedAt: "هم‌اکنون",
        chunks: chunksChanged ? syncedChunks : doc.chunks,
        extractedTables: doc.extractedTables?.map((tbl)=>({
                ...tbl,
                documentTitle: cleaned
            })),
        extractedFacts: doc.extractedFacts?.map((fact)=>({
                ...fact,
                documentTitle: cleaned
            }))
    };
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
"[project]/lib/global-library/policy-engine.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-route] (ecmascript)");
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
    const chain = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(folderId, folders);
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
    const folderPath = folderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderPath"])(folderId, folders) : "ریشه مخزن سراسری";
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
        const crumbs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderBreadcrumbs"])(doc.folderId, folders);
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
"[externals]/node:zlib [external] (node:zlib, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:zlib", () => require("node:zlib"));

module.exports = mod;
}),
"[externals]/stream [external] (stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("stream", () => require("stream"));

module.exports = mod;
}),
"[externals]/events [external] (events, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("events", () => require("events"));

module.exports = mod;
}),
"[externals]/buffer [external] (buffer, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("buffer", () => require("buffer"));

module.exports = mod;
}),
"[externals]/util [external] (util, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("util", () => require("util"));

module.exports = mod;
}),
"[externals]/url [external] (url, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("url", () => require("url"));

module.exports = mod;
}),
"[externals]/os [external] (os, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("os", () => require("os"));

module.exports = mod;
}),
"[externals]/fs [external] (fs, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs", () => require("fs"));

module.exports = mod;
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
    "isSafeRasterImageDataUrl",
    ()=>isSafeRasterImageDataUrl,
    "isSafeRasterImageMimeType",
    ()=>isSafeRasterImageMimeType,
    "sanitizeBoundedText",
    ()=>sanitizeBoundedText,
    "validateSafeHttpUrl",
    ()=>validateSafeHttpUrl
]);
const API_LIMITS = {
    maxQueryLength: 4000,
    maxTitleLength: 250,
    maxUrlLength: 2048,
    maxDocumentsPerRequest: 250,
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
    const isLoopback = isLoopbackHost(parsed.hostname);
    const isInternal = isPrivateOrLoopbackHost(parsed.hostname);
    if (!options.allowPrivateHosts && isInternal) {
        if (!(options.allowLoopbackOnly && isLoopback)) {
            return {
                valid: false,
                error: options.allowLoopbackOnly ? "دسترسی به نشانی‌های شبکه داخلی سازمان (RFC1918/Internal) بدون مجوز صریح سرور مسدود است؛ تنها درگاه محلی (localhost) مجاز است." : "نشانی‌های شبکه داخلی یا لوکال برای دریافت مستقیم وب مجاز نیستند."
            };
        }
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
const SAFE_RASTER_IMAGE_MIMES = new Set([
    "image/png",
    "image/jpeg",
    "image/jpg",
    "image/webp",
    "image/gif"
]);
function isSafeRasterImageMimeType(mimeType) {
    if (typeof mimeType !== "string") return false;
    return SAFE_RASTER_IMAGE_MIMES.has(mimeType.trim().toLowerCase());
}
function isSafeRasterImageDataUrl(rawUrl, maxLength = 4_500_000) {
    if (typeof rawUrl !== "string" || rawUrl.length === 0 || rawUrl.length > maxLength) {
        return false;
    }
    const match = rawUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
    if (!match) return false;
    return isSafeRasterImageMimeType(match[1]);
}
}),
"[externals]/child_process [external] (child_process, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("child_process", () => require("child_process"));

module.exports = mod;
}),
"[externals]/https [external] (https, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("https", () => require("https"));

module.exports = mod;
}),
"[externals]/process [external] (process, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("process", () => require("process"));

module.exports = mod;
}),
"[externals]/querystring [external] (querystring, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("querystring", () => require("querystring"));

module.exports = mod;
}),
"[externals]/fs/promises [external] (fs/promises, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("fs/promises", () => require("fs/promises"));

module.exports = mod;
}),
"[externals]/node:stream [external] (node:stream, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:stream", () => require("node:stream"));

module.exports = mod;
}),
"[externals]/node:stream/promises [external] (node:stream/promises, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("node:stream/promises", () => require("node:stream/promises"));

module.exports = mod;
}),
"[externals]/http [external] (http, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("http", () => require("http"));

module.exports = mod;
}),
"[externals]/net [external] (net, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("net", () => require("net"));

module.exports = mod;
}),
"[externals]/tls [external] (tls, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("tls", () => require("tls"));

module.exports = mod;
}),
"[externals]/zlib [external] (zlib, cjs)", ((__turbopack_context__, module, exports) => {

const mod = __turbopack_context__.x("zlib", () => require("zlib"));

module.exports = mod;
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
    "extractClientKey",
    ()=>extractClientKey,
    "readBoundedJson",
    ()=>readBoundedJson,
    "resetRateLimitStoreForTests",
    ()=>resetRateLimitStoreForTests,
    "setAppCheckPublicKeysForTests",
    ()=>setAppCheckPublicKeysForTests,
    "validateSafeHttpUrlWithDns",
    ()=>validateSafeHttpUrlWithDns,
    "verifyFirebaseAppCheckToken",
    ()=>verifyFirebaseAppCheckToken,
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
function isHostInEnvAllowlist(hostname, specificAllowlistEnv) {
    const cleanHost = hostname.toLowerCase().replace(/^\[|\]$/g, "").replace(/\.$/, "");
    const rawLists = [
        specificAllowlistEnv ? process.env[specificAllowlistEnv] : undefined,
        process.env.ALLOWED_OUTBOUND_HOSTS
    ].filter((v)=>typeof v === "string" && v.trim().length > 0).join(",");
    if (!rawLists) return false;
    const allowedHosts = rawLists.split(",").map((entry)=>entry.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "")).filter(Boolean);
    return allowedHosts.some((allowed)=>cleanHost === allowed || allowed.startsWith("*.") && cleanHost.endsWith(allowed.slice(1)));
}
async function validateSafeHttpUrlWithDns(rawUrl, options = {}) {
    let effectiveAllowPrivate = Boolean(options.allowPrivateHosts);
    if (!effectiveAllowPrivate && options.allowLoopbackOnly) {
        if (process.env.ALLOW_PRIVATE_NETWORK_ENDPOINTS === "true") {
            effectiveAllowPrivate = true;
        } else {
            try {
                const parsedHost = new URL(rawUrl.trim()).hostname;
                if (isHostInEnvAllowlist(parsedHost, options.specificAllowlistEnv)) {
                    effectiveAllowPrivate = true;
                }
            } catch  {
            // Invalid URL handled by validateSafeHttpUrl below
            }
        }
    }
    const baseCheck = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateSafeHttpUrl"])(rawUrl, {
        allowPrivateHosts: effectiveAllowPrivate,
        allowLoopbackOnly: options.allowLoopbackOnly
    });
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
    // Loopback hostname (localhost) does not require external DNS check when loopback is permitted
    if ((effectiveAllowPrivate || options.allowLoopbackOnly) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isLoopbackHost"])(bareHost)) {
        return baseCheck;
    }
    try {
        const records = await (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$dns$2f$promises__$5b$external$5d$__$28$node$3a$dns$2f$promises$2c$__cjs$29$__["lookup"])(bareHost, {
            all: true,
            verbatim: true
        });
        if (!records || records.length === 0) {
            return {
                valid: false,
                error: "امکان تفکیک DNS برای نشانی واردشده وجود ندارد."
            };
        }
        for (const rec of records){
            if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isCloudMetadataHost"])(rec.address)) {
                return {
                    valid: false,
                    error: "نشانی دامنه به آدرس متادیتای کلود اشاره دارد و مسدود شد."
                };
            }
            if (!effectiveAllowPrivate && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isPrivateOrLoopbackHost"])(rec.address)) {
                return {
                    valid: false,
                    error: "نشانی دامنه به شبکه داخلی یا لوکال اشاره دارد و مسدود شد."
                };
            }
        }
    } catch  {
        // Fail closed when DNS resolution fails for non-offline external requests
        return {
            valid: false,
            error: "بررسی DNS نشانی واردشده ناموفق بود؛ از صحت دامنه مطمئن شوید."
        };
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
    return isHostInEnvAllowlist(hostname, specificAllowlistEnv);
}
const GOOGLE_CERTS_URL = "https://www.googleapis.com/robot/v1/metadata/x509/securetoken@system.gserviceaccount.com";
const APP_CHECK_JWKS_URL = "https://firebaseappcheck.googleapis.com/v1/jwks";
const CERT_REFRESH_COOLDOWN_MS = 60_000;
let cachedCerts = null;
let cachedAppCheckKeys = null;
async function fetchFirebasePublicCerts(forceRefresh = false) {
    const now = Date.now();
    if (!forceRefresh && cachedCerts && now < cachedCerts.expiresAt) {
        return cachedCerts.certs;
    }
    if (forceRefresh && cachedCerts && now - cachedCerts.fetchedAt < CERT_REFRESH_COOLDOWN_MS) {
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
            fetchedAt: now,
            expiresAt: now + Math.min(ttlMs, 6 * 3600 * 1000)
        };
        return certs;
    } catch  {
        return null;
    }
}
async function fetchAppCheckPublicKeys(forceRefresh = false) {
    const now = Date.now();
    if (!forceRefresh && cachedAppCheckKeys && now < cachedAppCheckKeys.expiresAt) {
        return cachedAppCheckKeys.keysByKid;
    }
    if (forceRefresh && cachedAppCheckKeys && now - cachedAppCheckKeys.fetchedAt < CERT_REFRESH_COOLDOWN_MS) {
        return cachedAppCheckKeys.keysByKid;
    }
    try {
        const res = await fetch(APP_CHECK_JWKS_URL, {
            signal: AbortSignal.timeout(6000),
            redirect: "error"
        });
        if (!res.ok) return null;
        const body = await res.json();
        if (!body || !Array.isArray(body.keys)) return null;
        const keysByKid = new Map();
        for (const jwk of body.keys){
            if (typeof jwk.kid === "string" && jwk.kid && jwk.kty === "RSA") {
                try {
                    keysByKid.set(jwk.kid, (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createPublicKey"])({
                        key: jwk,
                        format: "jwk"
                    }));
                } catch  {
                // Skip malformed JWK entry
                }
            }
        }
        const cacheControl = res.headers.get("cache-control") ?? "";
        const maxAgeMatch = cacheControl.match(/max-age=(\d+)/i);
        const ttlMs = (maxAgeMatch ? Number(maxAgeMatch[1]) : 3600) * 1000;
        cachedAppCheckKeys = {
            keysByKid,
            fetchedAt: now,
            expiresAt: now + Math.min(ttlMs, 6 * 3600 * 1000)
        };
        return keysByKid;
    } catch  {
        return null;
    }
}
function setAppCheckPublicKeysForTests(keys) {
    if (!keys) {
        cachedAppCheckKeys = null;
        return;
    }
    const now = Date.now();
    cachedAppCheckKeys = {
        keysByKid: keys,
        fetchedAt: now,
        expiresAt: now + 60_000
    };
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
const MAX_ID_TOKEN_LIFETIME_SECONDS = 7200;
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
        if (header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid || header.kid.length > 128 || typeof payload.sub !== "string" || payload.sub.length < 1 || payload.sub.length > 128 || payload.aud !== projectId || payload.iss !== `https://securetoken.google.com/${projectId}` || typeof payload.exp !== "number" || payload.exp <= nowSec || typeof payload.iat !== "number" || payload.iat > nowSec + CLOCK_SKEW_SECONDS || payload.exp - payload.iat > MAX_ID_TOKEN_LIFETIME_SECONDS || typeof payload.nbf === "number" && payload.nbf > nowSec + CLOCK_SKEW_SECONDS || typeof payload.auth_time === "number" && payload.auth_time > nowSec + CLOCK_SKEW_SECONDS) {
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
        let certs = await fetchFirebasePublicCerts(false);
        let cert = certs && Object.prototype.hasOwnProperty.call(certs, header.kid) ? certs[header.kid] : undefined;
        if (!cert) {
            certs = await fetchFirebasePublicCerts(true);
            cert = certs && Object.prototype.hasOwnProperty.call(certs, header.kid) ? certs[header.kid] : undefined;
        }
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
async function verifyFirebaseAppCheckToken(token) {
    if (!token || token.length > 8192) {
        return {
            valid: false,
            error: "توکن App Check نامعتبر است."
        };
    }
    const parts = token.split(".");
    if (parts.length !== 3) {
        return {
            valid: false,
            error: "قالب توکن App Check نامعتبر است."
        };
    }
    try {
        const header = JSON.parse(base64UrlDecode(parts[0]).toString("utf8"));
        const payload = JSON.parse(base64UrlDecode(parts[1]).toString("utf8"));
        const projectId = __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json__$28$json$29$__["default"].projectId;
        const projectNumber = __TURBOPACK__imported__module__$5b$project$5d2f$firebase$2d$applet$2d$config$2e$json__$28$json$29$__["default"].messagingSenderId;
        const nowSec = Math.floor(Date.now() / 1000);
        const expectedIss = `https://firebaseappcheck.googleapis.com/${projectNumber}`;
        const audList = Array.isArray(payload.aud) ? payload.aud : typeof payload.aud === "string" ? [
            payload.aud
        ] : [];
        const expectedAudMatch = audList.includes(`projects/${projectNumber}`) || audList.includes(`projects/${projectId}`);
        if (header.alg !== "RS256" || typeof header.kid !== "string" || !header.kid || header.kid.length > 128 || payload.iss !== expectedIss || !expectedAudMatch || typeof payload.sub !== "string" || payload.sub.length < 1 || payload.sub.length > 256 || typeof payload.exp !== "number" || payload.exp <= nowSec || typeof payload.iat !== "number" || payload.iat > nowSec + CLOCK_SKEW_SECONDS) {
            return {
                valid: false,
                error: "ادعاهای امنیتی توکن App Check نامعتبر یا منقضی است."
            };
        }
        let keys = await fetchAppCheckPublicKeys(false);
        let pubKey = keys?.get(header.kid);
        if (!pubKey) {
            keys = await fetchAppCheckPublicKeys(true);
            pubKey = keys?.get(header.kid);
        }
        if (!pubKey) {
            return {
                valid: false,
                error: "کلید عمومی App Check یافت نشد."
            };
        }
        const verifier = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$crypto__$5b$external$5d$__$28$node$3a$crypto$2c$__cjs$29$__["createVerify"])("RSA-SHA256");
        verifier.update(`${parts[0]}.${parts[1]}`);
        verifier.end();
        const validSig = verifier.verify(pubKey, base64UrlDecode(parts[2]));
        if (!validSig) {
            return {
                valid: false,
                error: "امضای دیجیتال توکن App Check معتبر نیست."
            };
        }
        return {
            valid: true,
            appId: payload.sub
        };
    } catch  {
        return {
            valid: false,
            error: "بررسی توکن App Check با خطا مواجه شد."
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
        const appCheckRes = await verifyFirebaseAppCheckToken(appCheckToken);
        if (!appCheckRes.valid) {
            return {
                allowed: false,
                status: 401,
                error: appCheckRes.error ?? "تأیید اصالت کلاینت (App Check) برای این درخواست الزامی است."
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
function sanitizeIpSegment(raw) {
    return raw.trim().replace(/[^a-fA-F0-9.:]/g, "").slice(0, 64);
}
function extractClientKey(req, callerUid) {
    if (callerUid) return `uid:${callerUid.slice(0, 128)}`;
    const realIp = req.headers.get("x-real-ip");
    if (realIp) {
        const clean = sanitizeIpSegment(realIp);
        if (clean) return `ip:${clean}`;
    }
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) {
        const parts = forwarded.split(",").map((p)=>sanitizeIpSegment(p)).filter(Boolean);
        const rightmostIp = parts[parts.length - 1];
        if (rightmostIp) return `ip:${rightmostIp}`;
    }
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
async function readBoundedTextStream(req, maxBytes) {
    if (req.body && typeof req.body.getReader === "function") {
        const reader = req.body.getReader();
        const chunks = [];
        let totalBytes = 0;
        try {
            while(true){
                const { done, value } = await reader.read();
                if (done) break;
                if (value) {
                    totalBytes += value.byteLength;
                    if (totalBytes > maxBytes) {
                        await reader.cancel().catch(()=>{});
                        return {
                            ok: false,
                            status: 413,
                            error: "حجم بدنه درخواست بیش از سقف مجاز است."
                        };
                    }
                    chunks.push(value);
                }
            }
        } finally{
            reader.releaseLock();
        }
        const merged = Buffer.concat(chunks.map((c)=>Buffer.from(c)));
        return {
            ok: true,
            text: merged.toString("utf8")
        };
    }
    const rawText = await req.text();
    if (Buffer.byteLength(rawText, "utf8") > maxBytes) {
        return {
            ok: false,
            status: 413,
            error: "حجم بدنه درخواست بیش از سقف مجاز است."
        };
    }
    return {
        ok: true,
        text: rawText
    };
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
        const streamed = await readBoundedTextStream(req, maxBytes);
        if (!streamed.ok) {
            return streamed;
        }
        const rawText = streamed.text;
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
"[project]/lib/persian-rag/llm-client.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "callConfiguredLlm",
    ()=>callConfiguredLlm,
    "callConfiguredLlmStructuredJson",
    ()=>callConfiguredLlmStructuredJson,
    "createGeminiClient",
    ()=>createGeminiClient,
    "parseDocumentWithVisionLlm",
    ()=>parseDocumentWithVisionLlm,
    "parseLooseJsonObject",
    ()=>parseLooseJsonObject,
    "sanitizeGeminiModelId",
    ()=>sanitizeGeminiModelId
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/@google/genai/dist/node/index.mjs [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/security.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server-security.ts [app-route] (ecmascript)");
;
;
;
const SAFE_GEMINI_MODEL_RE = /^gemini-[a-z0-9][a-z0-9._-]{0,63}$/i;
function sanitizeGeminiModelId(rawModel, fallback) {
    const trimmed = (rawModel ?? "").trim();
    if (trimmed && SAFE_GEMINI_MODEL_RE.test(trimmed) && !trimmed.includes("..")) {
        return trimmed;
    }
    return fallback;
}
/**
 * Normalizes an OpenAI-compatible base URL into its /chat/completions endpoint
 * while enforcing DNS-aware SSRF validation and air-gapped policy.
 */ async function resolveChatCompletionsUrl(baseUrl, airGapped) {
    const check = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateSafeHttpUrlWithDns"])(baseUrl, {
        allowLoopbackOnly: true,
        specificAllowlistEnv: "ALLOWED_LLM_HOSTS",
        skipDnsInOffline: airGapped
    });
    if (!check.valid || !check.normalized) {
        return {
            isLocal: false,
            error: check.error ?? "نشانی سرور مدل نامعتبر است."
        };
    }
    const isLocal = Boolean(check.isInternal);
    if (airGapped && !isLocal) {
        return {
            isLocal: false,
            error: "در حالت کاملاً آفلاین، فراخوانی مدل ابری خارجی مجاز نیست."
        };
    }
    const clean = check.normalized.replace(/\/+$/, "");
    const url = clean.endsWith("/chat/completions") ? clean : `${clean}/chat/completions`;
    return {
        url,
        isLocal
    };
}
function createGeminiClient() {
    const apiKey = process.env.GEMINI_API_KEY?.trim();
    if (!apiKey) return null;
    return new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["GoogleGenAI"]({
        apiKey,
        httpOptions: {
            headers: {
                "User-Agent": "aistudio-build"
            }
        }
    });
}
function parseDataUrlImage(dataUrl) {
    const match = dataUrl.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([A-Za-z0-9+/=]+)$/);
    if (!match || !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isSafeRasterImageMimeType"])(match[1])) return null;
    return {
        mimeType: match[1].toLowerCase(),
        base64Data: match[2]
    };
}
async function callConfiguredLlm(req) {
    if (!req.endpoint.enabled || req.endpoint.providerKind === "disabled") {
        return null;
    }
    const startedAt = Date.now();
    const timeoutMs = req.timeoutMs ?? 12_000;
    if (req.endpoint.providerKind === "openai_compatible") {
        const resolved = await resolveChatCompletionsUrl(req.endpoint.baseUrl, req.airGapped);
        if (!resolved.url) return null;
        const controller = new AbortController();
        const timer = setTimeout(()=>controller.abort(), timeoutMs);
        try {
            const headers = {
                "Content-Type": "application/json"
            };
            const serverApiKey = process.env.OPENAI_COMPATIBLE_API_KEY?.trim();
            if (serverApiKey && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["canAttachServerSecretForUrl"])(resolved.url, "ALLOWED_LLM_HOSTS")) {
                headers.Authorization = `Bearer ${serverApiKey}`;
            }
            const userContent = req.imageDataUrl ? [
                {
                    type: "text",
                    text: req.userPrompt
                },
                {
                    type: "image_url",
                    image_url: {
                        url: req.imageDataUrl
                    }
                }
            ] : req.userPrompt;
            const body = {
                model: req.endpoint.modelId || "qwen3:8b",
                messages: [
                    {
                        role: "system",
                        content: req.systemPrompt
                    },
                    {
                        role: "user",
                        content: userContent
                    }
                ],
                max_tokens: req.maxOutputTokens ?? 1024
            };
            if (req.expectJson) {
                body.response_format = {
                    type: "json_object"
                };
            }
            const res = await fetch(resolved.url, {
                method: "POST",
                headers,
                body: JSON.stringify(body),
                signal: controller.signal,
                redirect: "error"
            });
            if (!res.ok) return null;
            const payload = await res.json();
            const text = payload.choices?.[0]?.message?.content?.trim();
            if (!text) return null;
            return {
                text,
                providerLabel: `OpenAI-Compatible (${req.endpoint.modelId})`,
                latencyMs: Date.now() - startedAt
            };
        } catch  {
            return null;
        } finally{
            clearTimeout(timer);
        }
    }
    // Gemini server-side provider
    if (req.airGapped) return null;
    const ai = createGeminiClient();
    if (!ai) return null;
    const model = sanitizeGeminiModelId(req.endpoint.modelId, "gemini-4-hydrogen");
    let timer;
    try {
        const parts = [
            {
                text: req.userPrompt
            }
        ];
        if (req.imageDataUrl) {
            const parsedImage = parseDataUrlImage(req.imageDataUrl);
            if (parsedImage) {
                parts.unshift({
                    inlineData: {
                        mimeType: parsedImage.mimeType,
                        data: parsedImage.base64Data
                    }
                });
            }
        }
        const config = {
            systemInstruction: req.systemPrompt,
            // ThinkingLevel.LOW shares maxOutputTokens with output; keep safe floor so short JSON responses never truncate
            maxOutputTokens: Math.max(req.maxOutputTokens ?? 1024, 512),
            thinkingConfig: {
                thinkingLevel: __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f40$google$2f$genai$2f$dist$2f$node$2f$index$2e$mjs__$5b$app$2d$route$5d$__$28$ecmascript$29$__["ThinkingLevel"].LOW
            }
        };
        if (req.expectJson) {
            config.responseMimeType = "application/json";
        }
        const response = await Promise.race([
            ai.models.generateContent({
                model,
                contents: [
                    {
                        role: "user",
                        parts
                    }
                ],
                config
            }),
            new Promise((_, reject)=>{
                timer = setTimeout(()=>reject(new Error("timeout")), timeoutMs);
            })
        ]);
        const text = response.text?.trim();
        if (!text) return null;
        return {
            text,
            providerLabel: `Gemini (${model})`,
            latencyMs: Date.now() - startedAt
        };
    } catch  {
        return null;
    } finally{
        if (timer) clearTimeout(timer);
    }
}
function parseLooseJsonObject(raw) {
    const trimmed = raw.trim();
    const candidates = [
        trimmed
    ];
    const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
    if (fenced?.[1]) {
        candidates.unshift(fenced[1].trim());
    }
    const firstBrace = trimmed.indexOf("{");
    const lastBrace = trimmed.lastIndexOf("}");
    if (firstBrace !== -1 && lastBrace > firstBrace) {
        candidates.push(trimmed.slice(firstBrace, lastBrace + 1));
    }
    for (const candidate of candidates){
        try {
            const parsed = JSON.parse(candidate);
            if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
                return parsed;
            }
        } catch  {
        // Try next candidate
        }
    }
    return null;
}
async function sleepMs(ms) {
    await new Promise((resolve)=>setTimeout(resolve, ms));
}
async function callConfiguredLlmStructuredJson(req) {
    const startedAt = Date.now();
    if (!req.endpoint.enabled || req.endpoint.providerKind === "disabled") {
        return {
            ok: false,
            data: null,
            latencyMs: 0,
            error: "مدل استخراج ساختاریافته غیرفعال است."
        };
    }
    const maxRetries = Math.max(0, Math.min(2, req.maxRetries ?? 1));
    const timeoutMs = req.timeoutMs ?? 18_000;
    if (req.endpoint.providerKind === "openai_compatible") {
        for(let attempt = 0; attempt <= maxRetries; attempt += 1){
            const res = await callConfiguredLlm({
                endpoint: req.endpoint,
                systemPrompt: req.systemPrompt,
                userPrompt: req.userPrompt,
                airGapped: req.airGapped,
                expectJson: true,
                maxOutputTokens: 1600,
                timeoutMs
            });
            if (res?.text) {
                const parsed = parseLooseJsonObject(res.text);
                if (parsed) {
                    return {
                        ok: true,
                        data: parsed,
                        providerLabel: res.providerLabel,
                        latencyMs: Date.now() - startedAt
                    };
                }
            }
            if (attempt < maxRetries) {
                await sleepMs(350 * (attempt + 1));
            }
        }
        return {
            ok: false,
            data: null,
            latencyMs: Date.now() - startedAt,
            error: "پاسخ JSON معتبر از سرور OpenAI-Compatible دریافت نشد."
        };
    }
    // Gemini Interactions API (server-side)
    if (req.airGapped) {
        return {
            ok: false,
            data: null,
            latencyMs: 0,
            error: "حالت آفلاین فعال است؛ فراخوانی ابری مسدود شد."
        };
    }
    const ai = createGeminiClient();
    if (!ai) {
        return {
            ok: false,
            data: null,
            latencyMs: 0,
            error: "کلید سرور Gemini در محیط تنظیم نشده است."
        };
    }
    const model = sanitizeGeminiModelId(req.endpoint.modelId, "gemini-4-hydrogen");
    let lastError = "خطای نامشخص در استخراج ساختاریافته";
    for(let attempt = 0; attempt <= maxRetries; attempt += 1){
        let timer;
        try {
            const interaction = await Promise.race([
                ai.interactions.create({
                    model,
                    input: req.userPrompt,
                    system_instruction: req.systemPrompt,
                    store: false,
                    generation_config: {
                        thinking_level: "low"
                    },
                    response_format: {
                        type: "text",
                        mime_type: "application/json",
                        schema: req.jsonSchema
                    }
                }),
                new Promise((_, reject)=>{
                    timer = setTimeout(()=>reject(new Error("timeout")), timeoutMs);
                })
            ]);
            const rawText = typeof interaction.output_text === "string" ? interaction.output_text?.trim() : "";
            if (rawText) {
                const parsed = parseLooseJsonObject(rawText);
                if (parsed) {
                    return {
                        ok: true,
                        data: parsed,
                        providerLabel: `Gemini Interactions (${model})`,
                        latencyMs: Date.now() - startedAt
                    };
                }
            }
            lastError = "خروجی JSON معتبر از مدل دریافت نشد.";
        } catch (err) {
            lastError = err instanceof Error ? err.message : "خطای شبکه یا محدودیت نرخ";
        } finally{
            if (timer) clearTimeout(timer);
        }
        if (attempt < maxRetries) {
            await sleepMs(400 * (attempt + 1));
        }
    }
    return {
        ok: false,
        data: null,
        latencyMs: Date.now() - startedAt,
        error: lastError.slice(0, 180)
    };
}
async function parseDocumentWithVisionLlm(params) {
    const systemPrompt = [
        "شما یک مبدل دقیق اسناد فارسی (پزشکی، حقوقی، مالی و فنی) به Markdown ساختاریافته هستید.",
        "قوانین الزامی:",
        "1. ترتیب صحیح راست‌به‌چپ فارسی و عبارات انگلیسی/لاتین را کاملاً حفظ کنید.",
        "2. جداول (مثل نتایج آزمایشگاه یا جداول مالی) را به جدول استاندارد Markdown با ستون‌های دقیق تبدیل کنید.",
        "3. هیچ عدد، دوز دارو، واحد آزمایش، کد ماده قانونی یا نامی را تغییر ندهید، گرد نکنید و حذف نکنید.",
        "4. صرفاً متن بازسازی‌شده سند را به صورت Markdown برگردانید؛ توضیح اضافه ننویسید."
    ].join("\n");
    const userPrompt = params.imageDataUrl ? `عنوان سند: ${params.documentTitle}\nمتن تصویر را با دقت کامل به Markdown فارسی ساختاریافته تبدیل کن.` : `عنوان سند: ${params.documentTitle}\nمتن زیر از لایه PDF معیوب (بهم‌ریختگی BiDi یا کاراکترهای نمایشی عربی) استخراج شده است. ساختار، ترتیب حروف و جداول آن را بدون تغییر اعداد و دوزها به Markdown سالم بازسازی کن:\n\n${params.rawBrokenText ?? ""}`;
    const result = await callConfiguredLlm({
        endpoint: params.endpoint,
        systemPrompt,
        userPrompt,
        airGapped: params.airGapped,
        imageDataUrl: params.imageDataUrl,
        maxOutputTokens: 2048,
        timeoutMs: 18_000
    });
    if (result?.text) {
        return {
            markdown: result.text,
            usedVlm: true,
            providerLabel: result.providerLabel
        };
    }
    return {
        markdown: params.rawBrokenText ?? "",
        usedVlm: false
    };
}
}),
"[project]/lib/persian-rag/persian-triage.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "triagePersianDocument",
    ()=>triagePersianDocument,
    "triagePersianPages",
    ()=>triagePersianPages
]);
// Unicode Arabic Presentation Forms-A (FB50-FDFF) & Forms-B (FE70-FEFF)
// Produced by broken Persian PDF text layers (non-ToUnicode font glyphs).
const PRESENTATION_FORM_RE = /[\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const PERSIAN_ARABIC_LETTER_RE = /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/g;
const REPLACEMENT_CHAR_RE = /\uFFFD/g;
const BIDI_OVERRIDE_RE = /[\u202A-\u202E\u2066-\u2069]/g;
// Unambiguous reversed Persian function/domain words typical of visual-order PDF extraction.
// Excludes valid Persian words (e.g., never include "نامرد") to prevent false positives.
const REVERSED_PERSIAN_TOKENS = new Set([
    "تسا",
    "دراد",
    "دوش",
    "دشاب",
    "دنک",
    "دادرارق",
    "هحفص",
    "هدام",
    "خسف",
    "رامیب",
    "راميب",
    "شیامزآ",
    "شرازگ",
    "یارب",
    "تكرش",
    "تکرش",
    "ناریا",
    "غلبم",
    "خیرات",
    "روتكاف",
    "روتکاف",
    "تخادرپ",
    "سناژروا",
    "هخسن",
    "یرامیب",
    "دوجوم"
]);
function triagePersianDocument(rawText, format, options = {}) {
    const trimmed = rawText.trim();
    const reasons = [];
    if (format === "image" || options.hasImageAttachment) {
        return {
            passed: false,
            recommendedStrategy: "vlm_markdown",
            score: 15,
            reasons: [
                "سند تصویری یا اسکن‌شده است و باید با Vision LLM به Markdown تبدیل شود."
            ],
            presentationFormsRatio: 0,
            replacementCharCount: 0,
            isolatedCharRatio: 0,
            hasMarkdownTable: false
        };
    }
    const nonEmptyLines = trimmed.split(/\r?\n/).map((l)=>l.trim()).filter(Boolean);
    const looksLikeHeaderFooterOnlyScan = format === "pdf" && nonEmptyLines.length <= 2 && trimmed.length < 75 && /(?:صفحه\s*[۰-۹0-9]+|\bpage\s*\d+)/i.test(trimmed);
    if ((trimmed.length < 30 || looksLikeHeaderFooterOnlyScan) && format === "pdf") {
        return {
            passed: false,
            recommendedStrategy: "vlm_markdown",
            score: 10,
            reasons: [
                "لایه متنی PDF خالی یا صرفاً شامل سرصفحه/پاصفحه است (احتمال اسکن تصویری)."
            ],
            presentationFormsRatio: 0,
            replacementCharCount: 0,
            isolatedCharRatio: 0,
            hasMarkdownTable: false
        };
    }
    const persianLetters = trimmed.match(PERSIAN_ARABIC_LETTER_RE) ?? [];
    const presentationForms = trimmed.match(PRESENTATION_FORM_RE) ?? [];
    const replacementChars = trimmed.match(REPLACEMENT_CHAR_RE) ?? [];
    const totalPersian = Math.max(persianLetters.length, 1);
    const presentationFormsRatio = presentationForms.length / totalPersian;
    const replacementCharCount = replacementChars.length;
    // Detect isolated single Persian letter sequences like "ق ر ا ر د ا د"
    const whitespaceTokens = trimmed.split(/\s+/).filter(Boolean);
    const singlePersianTokens = whitespaceTokens.filter((tok)=>tok.length === 1 && /[\u0600-\u06FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(tok));
    const isolatedCharRatio = whitespaceTokens.length > 0 ? singlePersianTokens.length / whitespaceTokens.length : 0;
    let reversedHits = 0;
    for (const tok of whitespaceTokens){
        if (REVERSED_PERSIAN_TOKENS.has(tok)) {
            reversedHits += 1;
        }
    }
    const lines = trimmed.split(/\r?\n/);
    const hasMarkdownTable = lines.some((line)=>(line.match(/\|/g)?.length ?? 0) >= 2);
    const hasCollapsedTabularLines = format === "pdf" && !hasMarkdownTable && lines.filter((line)=>/\S+\s{3,}\S+\s{3,}\S+/.test(line)).length >= 3;
    const bidiOverrideCount = (trimmed.match(BIDI_OVERRIDE_RE) ?? []).length;
    let score = 100;
    if (presentationFormsRatio >= 0.08) {
        score -= 48;
        reasons.push(`نسبت بالای کاراکترهای نمایشی عربی (${Math.round(presentationFormsRatio * 100)}٪) ناشی از فونت معیوب PDF.`);
    }
    if (replacementCharCount >= 2) {
        score -= 35;
        reasons.push(`وجود ${replacementCharCount} نویسه خراب (U+FFFD) در لایه متنی.`);
    }
    if (isolatedCharRatio >= 0.25 && whitespaceTokens.length >= 8) {
        score -= 40;
        reasons.push(`گسستگی حروف فارسی (${Math.round(isolatedCharRatio * 100)}٪ تک‌حرف جداافتاده) در استخراج PDF.`);
    }
    if (reversedHits >= 2 || reversedHits >= 1 && presentationFormsRatio >= 0.01) {
        score -= 42;
        reasons.push("الگوی معکوس‌شدگی ترتیب حروف فارسی (BiDi Reversal) شناسایی شد.");
    }
    if (bidiOverrideCount >= 6) {
        score -= 25;
        reasons.push("تراکم غیرعادی نویسه‌های کنترلی جهت‌دهی BiDi در متن استخراج‌شده.");
    }
    if (hasCollapsedTabularLines) {
        score -= 22;
        reasons.push("ساختار جدولی غیرساخت‌یافته در PDF شناسایی شد؛ تبدیل جدولی با VLM توصیه می‌شود.");
    }
    score = Math.max(0, Math.min(100, score));
    const passed = score >= 65;
    let recommendedStrategy = "text_layer";
    if (!passed) {
        recommendedStrategy = "vlm_markdown";
    } else if (format === "docx" || format === "xlsx" || format === "pptx") {
        recommendedStrategy = "docx_native";
    }
    return {
        passed,
        recommendedStrategy,
        score,
        reasons,
        presentationFormsRatio: Number(presentationFormsRatio.toFixed(3)),
        replacementCharCount,
        isolatedCharRatio: Number(isolatedCharRatio.toFixed(3)),
        hasMarkdownTable
    };
}
function triagePersianPages(pages) {
    if (pages.length === 0) {
        const empty = triagePersianDocument("", "pdf");
        return {
            pages: [],
            cleanPageNumbers: [],
            vlmPageNumbers: [],
            overallReport: empty
        };
    }
    const items = pages.map((page)=>{
        const report = triagePersianDocument(page.text, "pdf");
        return {
            pageNumber: page.pageNumber,
            report,
            needsVlm: !report.passed
        };
    });
    const cleanPageNumbers = items.filter((p)=>!p.needsVlm).map((p)=>p.pageNumber);
    const vlmPageNumbers = items.filter((p)=>p.needsVlm).map((p)=>p.pageNumber);
    const avgScore = Math.round(items.reduce((acc, p)=>acc + p.report.score, 0) / items.length);
    const maxPresRatio = Math.max(...items.map((p)=>p.report.presentationFormsRatio));
    const totalReplacements = items.reduce((acc, p)=>acc + p.report.replacementCharCount, 0);
    const maxIsolated = Math.max(...items.map((p)=>p.report.isolatedCharRatio));
    const anyTable = items.some((p)=>p.report.hasMarkdownTable);
    const reasons = [];
    if (vlmPageNumbers.length > 0) {
        reasons.push(`${vlmPageNumbers.length} صفحه از ${items.length} صفحه (صفحات ${vlmPageNumbers.slice(0, 8).join("، ")}) نیازمند پردازش تصویری VLM تشخیص داده شد.`);
    }
    const uniquePageReasons = Array.from(new Set(items.flatMap((p)=>p.report.reasons))).slice(0, 4);
    reasons.push(...uniquePageReasons);
    return {
        pages: items,
        cleanPageNumbers,
        vlmPageNumbers,
        overallReport: {
            passed: vlmPageNumbers.length === 0,
            recommendedStrategy: vlmPageNumbers.length > 0 ? "vlm_markdown" : "text_layer",
            score: avgScore,
            reasons,
            presentationFormsRatio: Number(maxPresRatio.toFixed(3)),
            replacementCharCount: totalReplacements,
            isolatedCharRatio: Number(maxIsolated.toFixed(3)),
            hasMarkdownTable: anyTable
        }
    };
}
}),
"[project]/lib/persian-rag/safe-xlsx.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildSafeXlsxBuffer",
    ()=>buildSafeXlsxBuffer,
    "parseSafeXlsxBuffer",
    ()=>parseSafeXlsxBuffer
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jszip$2f$lib$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/jszip/lib/index.js [app-route] (ecmascript)");
;
const MAX_SHEETS = 64;
const MAX_ZIP_ENTRIES = 500;
const MAX_XML_CHARS = 64 * 1024 * 1024; // 64 MB decompressed XML cap against ZIP bombs
const MAX_TOTAL_DECOMPRESSED_CHARS = 128 * 1024 * 1024;
const MAX_COLUMNS_PER_ROW = 256;
const EXCEL_BUILTIN_DATE_FMT_IDS = new Set([
    14,
    15,
    16,
    17,
    18,
    19,
    20,
    21,
    22,
    45,
    46,
    47
]);
function decodeXmlEntities(input) {
    if (!input.includes("&") && !input.includes("_x")) return input;
    return input.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&#x([0-9a-fA-F]{1,6});/g, (full, hex)=>{
        const cp = parseInt(hex, 16);
        return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }).replace(/&#([0-9]{1,7});/g, (full, dec)=>{
        const cp = parseInt(dec, 10);
        return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }).replace(/_x([0-9a-fA-F]{4})_/g, (full, hex)=>{
        const cp = parseInt(hex, 16);
        return Number.isInteger(cp) && cp >= 0x20 && cp <= 0xffff ? String.fromCodePoint(cp) : full;
    });
}
function escapeXml(input) {
    return input.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}
function assertSafeXml(xml, label) {
    if (xml.length > MAX_XML_CHARS) {
        throw new Error(`XML entry exceeds safe size limit: ${label}`);
    }
    // Reject DOCTYPE / ENTITY declarations to prevent XXE / entity-expansion bombs
    if (/<!(?:DOCTYPE|ENTITY)\b/i.test(xml.slice(0, 4096))) {
        throw new Error(`Unsafe XML declaration rejected in ${label}`);
    }
}
function parseAttributes(tagAttrs) {
    const attrs = new Map();
    const attrRe = /([A-Za-z0-9:_-]+)\s*=\s*"([^"]*)"/g;
    let m;
    while((m = attrRe.exec(tagAttrs)) !== null){
        attrs.set(m[1], decodeXmlEntities(m[2]));
    }
    return attrs;
}
function columnLettersToIndex(col) {
    let idx = 0;
    for(let i = 0; i < col.length; i += 1){
        const code = col.charCodeAt(i);
        if (code >= 65 && code <= 90) {
            idx = idx * 26 + (code - 64);
        } else if (code >= 97 && code <= 122) {
            idx = idx * 26 + (code - 96);
        }
    }
    return idx - 1;
}
function columnIndexToLetters(index) {
    let n = index + 1;
    let out = "";
    while(n > 0){
        const rem = (n - 1) % 26;
        out = String.fromCharCode(65 + rem) + out;
        n = Math.floor((n - 1) / 26);
    }
    return out;
}
function extractInlineText(xmlSnippet) {
    const parts = [];
    const tRe = /<t\b[^>]*>([\s\S]*?)<\/t>/g;
    let m;
    while((m = tRe.exec(xmlSnippet)) !== null){
        parts.push(decodeXmlEntities(m[1]));
    }
    return parts.join("");
}
function parseSharedStrings(xml) {
    assertSafeXml(xml, "xl/sharedStrings.xml");
    const strings = [];
    let pos = 0;
    while(true){
        const start = xml.indexOf("<si", pos);
        if (start === -1) break;
        const openEnd = xml.indexOf(">", start);
        if (openEnd === -1) break;
        if (xml[openEnd - 1] === "/") {
            strings.push("");
            pos = openEnd + 1;
            continue;
        }
        const end = xml.indexOf("</si>", openEnd);
        if (end === -1) break;
        const inner = xml.slice(openEnd + 1, end);
        strings.push(extractInlineText(inner));
        pos = end + 5;
    }
    return strings;
}
function parseDateStyleIndices(stylesXml) {
    assertSafeXml(stylesXml, "xl/styles.xml");
    const customDateFmtIds = new Set();
    const numFmtRe = /<numFmt\b([^>]*?)\/>/g;
    let m;
    while((m = numFmtRe.exec(stylesXml)) !== null){
        const attrs = parseAttributes(m[1]);
        const id = Number(attrs.get("numFmtId"));
        const code = (attrs.get("formatCode") ?? "").replace(/"[^"]*"/g, "");
        if (Number.isInteger(id) && /[ymd]/i.test(code) && !/\[Red\]|0\.00/i.test(code)) {
            customDateFmtIds.add(id);
        }
    }
    const dateStyles = new Set();
    const cellXfsMatch = stylesXml.match(/<cellXfs\b[^>]*>([\s\S]*?)<\/cellXfs>/);
    if (!cellXfsMatch) return dateStyles;
    const xfRe = /<xf\b([^>]*?)(?:\/>|>)/g;
    let idx = 0;
    while((m = xfRe.exec(cellXfsMatch[1])) !== null){
        const attrs = parseAttributes(m[1]);
        const numFmtId = Number(attrs.get("numFmtId"));
        if (EXCEL_BUILTIN_DATE_FMT_IDS.has(numFmtId) || customDateFmtIds.has(numFmtId)) {
            dateStyles.add(idx);
        }
        idx += 1;
    }
    return dateStyles;
}
function formatExcelSerialDate(serial) {
    if (!Number.isFinite(serial) || serial < 1 || serial > 2958465) {
        return String(serial);
    }
    const utcMs = Math.round((serial - 25569) * 86400 * 1000);
    const d = new Date(utcMs);
    if (Number.isNaN(d.getTime())) return String(serial);
    const yyyy = d.getUTCFullYear();
    const mm = String(d.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(d.getUTCDate()).padStart(2, "0");
    return `${yyyy}-${mm}-${dd}`;
}
function parseWorksheetMatrix(xml, sharedStrings, dateStyleIndices) {
    assertSafeXml(xml, "worksheet");
    const sheetDataStart = xml.indexOf("<sheetData");
    if (sheetDataStart === -1) return [];
    const sheetDataEnd = xml.indexOf("</sheetData>", sheetDataStart);
    const dataSlice = sheetDataEnd === -1 ? xml.slice(sheetDataStart) : xml.slice(sheetDataStart, sheetDataEnd);
    const matrix = [];
    let pos = 0;
    while(true){
        const rowStart = dataSlice.indexOf("<row", pos);
        if (rowStart === -1) break;
        const rowOpenEnd = dataSlice.indexOf(">", rowStart);
        if (rowOpenEnd === -1) break;
        if (dataSlice[rowOpenEnd - 1] === "/") {
            pos = rowOpenEnd + 1;
            continue;
        }
        const rowEnd = dataSlice.indexOf("</row>", rowOpenEnd);
        if (rowEnd === -1) break;
        const rowBody = dataSlice.slice(rowOpenEnd + 1, rowEnd);
        const rowValues = [];
        let colCursor = 0;
        let cPos = 0;
        while(true){
            const cStart = rowBody.indexOf("<c", cPos);
            if (cStart === -1) break;
            const nextChar = rowBody[cStart + 2];
            if (nextChar !== " " && nextChar !== ">" && nextChar !== "/") {
                cPos = cStart + 2;
                continue;
            }
            const cOpenEnd = rowBody.indexOf(">", cStart);
            if (cOpenEnd === -1) break;
            const isSelfClosing = rowBody[cOpenEnd - 1] === "/";
            const attrStr = rowBody.slice(cStart + 2, isSelfClosing ? cOpenEnd - 1 : cOpenEnd);
            const cEnd = isSelfClosing ? cOpenEnd + 1 : rowBody.indexOf("</c>", cOpenEnd);
            if (cEnd === -1) break;
            const cellInner = isSelfClosing ? "" : rowBody.slice(cOpenEnd + 1, cEnd);
            cPos = isSelfClosing ? cOpenEnd + 1 : cEnd + 4;
            const attrs = parseAttributes(attrStr);
            const ref = attrs.get("r");
            let colIdx = colCursor;
            if (ref) {
                const colMatch = ref.match(/^([A-Za-z]+)/);
                if (colMatch) {
                    colIdx = columnLettersToIndex(colMatch[1]);
                }
            }
            if (colIdx < 0 || colIdx >= MAX_COLUMNS_PER_ROW) {
                colCursor += 1;
                continue;
            }
            colCursor = colIdx + 1;
            const cellType = attrs.get("t") ?? "";
            let value = "";
            if (cellType === "inlineStr") {
                value = extractInlineText(cellInner);
            } else {
                const vStart = cellInner.indexOf("<v");
                if (vStart !== -1) {
                    const vOpenEnd = cellInner.indexOf(">", vStart);
                    const vEnd = vOpenEnd !== -1 ? cellInner.indexOf("</v>", vOpenEnd) : -1;
                    if (vOpenEnd !== -1 && vEnd !== -1) {
                        const rawVal = decodeXmlEntities(cellInner.slice(vOpenEnd + 1, vEnd));
                        if (cellType === "s") {
                            const ssIdx = Number(rawVal);
                            value = Number.isInteger(ssIdx) && ssIdx >= 0 && ssIdx < sharedStrings.length ? sharedStrings[ssIdx] : "";
                        } else if (cellType === "b") {
                            value = rawVal === "1" ? "TRUE" : "FALSE";
                        } else if (cellType === "str" || cellType === "e") {
                            value = rawVal;
                        } else {
                            const styleIdx = attrs.has("s") ? Number(attrs.get("s")) : -1;
                            if (dateStyleIndices.has(styleIdx)) {
                                value = formatExcelSerialDate(Number(rawVal));
                            } else {
                                value = rawVal;
                            }
                        }
                    }
                }
            }
            while(rowValues.length < colIdx){
                rowValues.push("");
            }
            rowValues[colIdx] = value;
        }
        if (rowValues.some((v)=>v.trim().length > 0)) {
            matrix.push(rowValues);
        }
        pos = rowEnd + 6;
    }
    return matrix;
}
function normalizeZipPath(target) {
    if (!target || target.includes("\0") || target.includes("\\")) {
        throw new Error("Unsafe path in XLSX relationship target");
    }
    const cleaned = target.replace(/^\/+/, "");
    const segments = cleaned.split("/").filter(Boolean);
    if (segments.some((seg)=>seg === "..")) {
        throw new Error("Path traversal rejected in XLSX relationship target");
    }
    const normalizedSegments = segments.filter((seg)=>seg !== ".");
    const joined = normalizedSegments.join("/");
    if (!joined) {
        throw new Error("Empty path in XLSX relationship target");
    }
    if (joined.startsWith("xl/")) return joined;
    return `xl/${joined}`;
}
async function parseSafeXlsxBuffer(buffer) {
    if (!Buffer.isBuffer(buffer) || buffer.byteLength < 4) {
        throw new Error("Empty or invalid XLSX buffer");
    }
    if (buffer[0] !== 0x50 || buffer[1] !== 0x4b) {
        throw new Error("Unsupported legacy binary spreadsheet format; expected OOXML .xlsx");
    }
    const zip = await __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jszip$2f$lib$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].loadAsync(buffer);
    const entryNames = Object.keys(zip.files);
    if (entryNames.length > MAX_ZIP_ENTRIES) {
        throw new Error("XLSX archive exceeded safe ZIP entry count limit");
    }
    let totalDecompressed = 0;
    const readZipText = async (path)=>{
        const entry = zip.file(path);
        if (!entry) return null;
        const text = await entry.async("string");
        totalDecompressed += text.length;
        if (totalDecompressed > MAX_TOTAL_DECOMPRESSED_CHARS) {
            throw new Error("XLSX archive exceeded safe decompressed size limit");
        }
        return text;
    };
    const sharedStringsXml = await readZipText("xl/sharedStrings.xml");
    const sharedStrings = sharedStringsXml ? parseSharedStrings(sharedStringsXml) : [];
    const stylesXml = await readZipText("xl/styles.xml");
    const dateStyleIndices = stylesXml ? parseDateStyleIndices(stylesXml) : new Set();
    const relMap = new Map();
    const relsXml = await readZipText("xl/_rels/workbook.xml.rels");
    if (relsXml) {
        assertSafeXml(relsXml, "xl/_rels/workbook.xml.rels");
        const relRe = /<Relationship\b([^>]*?)\/>/g;
        let m;
        while((m = relRe.exec(relsXml)) !== null){
            const attrs = parseAttributes(m[1]);
            const id = attrs.get("Id");
            const target = attrs.get("Target");
            if (id && target) {
                relMap.set(id, normalizeZipPath(target));
            }
        }
    }
    const sheetSpecs = [];
    const workbookXml = await readZipText("xl/workbook.xml");
    if (workbookXml) {
        assertSafeXml(workbookXml, "xl/workbook.xml");
        const sheetRe = /<sheet\b([^>]*?)\/>/g;
        let m;
        let idx = 1;
        while((m = sheetRe.exec(workbookXml)) !== null && sheetSpecs.length < MAX_SHEETS){
            const attrs = parseAttributes(m[1]);
            const name = attrs.get("name") || `Sheet${idx}`;
            const rId = attrs.get("r:id") || attrs.get("id");
            const targetPath = rId && relMap.get(rId) || `xl/worksheets/sheet${idx}.xml`;
            sheetSpecs.push({
                name,
                path: targetPath
            });
            idx += 1;
        }
    }
    if (sheetSpecs.length === 0) {
        const fallbackPaths = Object.keys(zip.files).filter((k)=>/^xl\/worksheets\/sheet\d+\.xml$/i.test(k)).sort().slice(0, MAX_SHEETS);
        fallbackPaths.forEach((path, i)=>{
            sheetSpecs.push({
                name: `Sheet${i + 1}`,
                path
            });
        });
    }
    const sheets = [];
    for (const spec of sheetSpecs){
        const sheetXml = await readZipText(spec.path);
        if (!sheetXml) continue;
        const matrix = parseWorksheetMatrix(sheetXml, sharedStrings, dateStyleIndices);
        sheets.push({
            name: spec.name,
            matrix
        });
    }
    return sheets;
}
async function buildSafeXlsxBuffer(sheets) {
    const zip = new __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$jszip$2f$lib$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"]();
    const contentTypesOverrides = sheets.map((_, i)=>`<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("");
    zip.file("[Content_Types].xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` + `<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` + `<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>` + `<Default Extension="xml" ContentType="application/xml"/>` + `<Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/>` + contentTypesOverrides + `</Types>`);
    zip.file("_rels/.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` + `<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/>` + `</Relationships>`);
    const sheetTags = sheets.map((s, i)=>`<sheet name="${escapeXml(s.name.slice(0, 31) || `Sheet${i + 1}`)}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join("");
    zip.file("xl/workbook.xml", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` + `<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">` + `<sheets>${sheetTags}</sheets>` + `</workbook>`);
    const wbRels = sheets.map((_, i)=>`<Relationship Id="rId${i + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join("");
    zip.file("xl/_rels/workbook.xml.rels", `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` + `<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` + wbRels + `</Relationships>`);
    sheets.forEach((sheet, idx)=>{
        const rowXmlParts = [];
        for(let r = 0; r < sheet.rows.length; r += 1){
            const row = sheet.rows[r] ?? [];
            const cellParts = [];
            for(let c = 0; c < row.length; c += 1){
                const val = row[c];
                if (val === null || val === undefined || val === "") continue;
                const ref = `${columnIndexToLetters(c)}${r + 1}`;
                if (typeof val === "number" && Number.isFinite(val)) {
                    cellParts.push(`<c r="${ref}"><v>${val}</v></c>`);
                } else if (typeof val === "boolean") {
                    cellParts.push(`<c r="${ref}" t="b"><v>${val ? 1 : 0}</v></c>`);
                } else {
                    cellParts.push(`<c r="${ref}" t="inlineStr"><is><t>${escapeXml(String(val))}</t></is></c>`);
                }
            }
            rowXmlParts.push(`<row r="${r + 1}">${cellParts.join("")}</row>`);
        }
        zip.file(`xl/worksheets/sheet${idx + 1}.xml`, `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>` + `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">` + `<sheetData>${rowXmlParts.join("")}</sheetData>` + `</worksheet>`);
    });
    const out = await zip.generateAsync({
        type: "nodebuffer",
        compression: "DEFLATE"
    });
    return Buffer.from(out);
}
}),
"[project]/lib/persian-rag/binary-parser.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "MAX_ROWS_PER_TABLE",
    ()=>MAX_ROWS_PER_TABLE,
    "convertDocxHtmlToMarkdownAndTables",
    ()=>convertDocxHtmlToMarkdownAndTables,
    "deduplicateHeaders",
    ()=>deduplicateHeaders,
    "inferFormatFromFileName",
    ()=>inferFormatFromFileName,
    "parseBinaryDocument",
    ()=>parseBinaryDocument,
    "parseDelimitedText",
    ()=>parseDelimitedText
]);
var __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$zlib__$5b$external$5d$__$28$node$3a$zlib$2c$__cjs$29$__ = __turbopack_context__.i("[externals]/node:zlib [external] (node:zlib, cjs)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$mammoth$2f$lib$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/mammoth/lib/index.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/security.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/llm-client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$triage$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/persian-triage.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$safe$2d$xlsx$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/safe-xlsx.ts [app-route] (ecmascript)");
;
;
;
;
;
;
const MAX_ROWS_PER_TABLE = 25_000;
function inferFormatFromFileName(fileName, mimeType) {
    const lower = fileName.toLowerCase();
    if (lower.endsWith(".xlsx") || lower.endsWith(".xls")) return "xlsx";
    if (lower.endsWith(".csv") || lower.endsWith(".tsv")) return "csv";
    if (lower.endsWith(".docx") || lower.endsWith(".doc")) return "docx";
    if (lower.endsWith(".pdf")) return "pdf";
    if (lower.endsWith(".md") || lower.endsWith(".markdown")) return "markdown";
    if (lower.endsWith(".pptx") || lower.endsWith(".ppt")) return "pptx";
    if (/\.(png|jpe?g|webp|gif|bmp|tiff?)$/.test(lower)) return "image";
    if (mimeType?.includes("spreadsheet") || mimeType?.includes("excel")) return "xlsx";
    if (mimeType?.includes("csv") || mimeType?.includes("tab-separated")) return "csv";
    if (mimeType?.includes("wordprocessingml")) return "docx";
    if (mimeType?.includes("pdf")) return "pdf";
    if (mimeType?.startsWith("image/")) return "image";
    return "note";
}
function detectCurrencyHint(text) {
    if (/میلیون\s*ریال|میلیارد\s*ریال|هزار\s*ریال|ریال|\bIRR\b/i.test(text)) return "ریال";
    if (/میلیون\s*تومان|میلیارد\s*تومان|هزار\s*تومان|تومان|\bIRT\b/i.test(text)) return "تومان";
    if (/دلار|\bUSD\b|\$/i.test(text)) return "USD";
    if (/یورو|\bEUR\b|€/i.test(text)) return "EUR";
    return undefined;
}
function escapeMdCell(cell) {
    return String(cell ?? "").replace(/\r?\n/g, " ").replace(/\|/g, "\\|").trim();
}
function tableToMarkdown(headers, rows, title, bannerLines) {
    if (headers.length === 0) return "";
    const lines = [];
    if (title) lines.push(`## ${title}`);
    if (bannerLines && bannerLines.length > 0) {
        lines.push(bannerLines.join(" — "));
    }
    lines.push(`| ${headers.map(escapeMdCell).join(" | ")} |`);
    lines.push(`| ${headers.map(()=>"---").join(" | ")} |`);
    for (const row of rows){
        lines.push(`| ${headers.map((h)=>escapeMdCell(row[h] ?? "")).join(" | ")} |`);
    }
    return lines.join("\n");
}
function deduplicateHeaders(raw) {
    const seen = new Map();
    return raw.map((cell, idx)=>{
        let base = String(cell ?? "").trim() || `ستون_${idx + 1}`;
        if ((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isDangerousObjectKey"])(base)) {
            base = `ستون_${base}`;
        }
        const count = (seen.get(base) ?? 0) + 1;
        seen.set(base, count);
        return count === 1 ? base : `${base}_${count}`;
    });
}
/**
 * Skips leading title/banner rows in Excel sheets (e.g. "صورت فروش پاییز ۱۴۰۳ — ارقام به میلیون ریال")
 * when row 0 has only 1 non-empty cell and a subsequent row within the first 6 rows has >= 2 columns.
 */ function findBestHeaderRowIndex(matrix) {
    const nonEmptyCells = (row)=>(row ?? []).map((c)=>String(c ?? "").trim()).filter((c)=>c.length > 0);
    const firstCells = nonEmptyCells(matrix[0]);
    if (firstCells.length >= 2) {
        return {
            headerIdx: 0,
            bannerLines: []
        };
    }
    const scanLimit = Math.min(matrix.length, 6);
    for(let r = 1; r < scanLimit; r += 1){
        const cells = nonEmptyCells(matrix[r]);
        if (cells.length >= 2) {
            const bannerLines = [];
            for(let b = 0; b < r; b += 1){
                const bannerText = nonEmptyCells(matrix[b]).join(" — ");
                if (bannerText) bannerLines.push(bannerText);
            }
            return {
                headerIdx: r,
                bannerLines
            };
        }
    }
    return {
        headerIdx: 0,
        bannerLines: []
    };
}
function detectDelimiterFromSample(cleaned) {
    // Inspect up to the first 2 logical lines while ignoring quoted delimiters/newlines
    let inQuotes = false;
    let logicalLines = 0;
    let tabs = 0;
    let semis = 0;
    let commas = 0;
    for(let i = 0; i < cleaned.length; i += 1){
        const ch = cleaned[i];
        const next = cleaned[i + 1];
        if (inQuotes) {
            if (ch === '"' && next === '"') {
                i += 1;
            } else if (ch === '"') {
                inQuotes = false;
            }
            continue;
        }
        if (ch === '"') {
            inQuotes = true;
        } else if (ch === "\t") {
            tabs += 1;
        } else if (ch === ";") {
            semis += 1;
        } else if (ch === ",") {
            commas += 1;
        } else if (ch === "\n") {
            logicalLines += 1;
            if (logicalLines >= 2) break;
        }
    }
    if (tabs >= 1 && tabs >= commas && tabs >= semis) return "\t";
    if (semis > commas) return ";";
    return ",";
}
function parseDelimitedText(rawCsv) {
    const cleaned = rawCsv.replace(/^\uFEFF/, "");
    const delimiter = detectDelimiterFromSample(cleaned);
    const matrix = [];
    let row = [];
    let cell = "";
    let inQuotes = false;
    for(let i = 0; i < cleaned.length; i += 1){
        const ch = cleaned[i];
        const next = cleaned[i + 1];
        if (inQuotes) {
            if (ch === '"' && next === '"') {
                cell += '"';
                i += 1;
            } else if (ch === '"') {
                inQuotes = false;
            } else {
                cell += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === delimiter) {
            row.push(cell.trim());
            cell = "";
        } else if (ch === "\n") {
            row.push(cell.trim());
            if (row.some((c)=>c.length > 0)) {
                matrix.push(row);
            }
            row = [];
            cell = "";
        } else if (ch !== "\r") {
            cell += ch;
        }
    }
    if (cell.length > 0 || row.length > 0) {
        row.push(cell.trim());
        if (row.some((c)=>c.length > 0)) {
            matrix.push(row);
        }
    }
    if (matrix.length === 0) {
        return {
            headers: [],
            rows: [],
            totalRowCount: 0,
            truncatedRows: 0
        };
    }
    const headers = deduplicateHeaders(matrix[0]);
    const totalRowCount = Math.max(0, matrix.length - 1);
    const rows = [];
    for(let r = 1; r < matrix.length && rows.length < MAX_ROWS_PER_TABLE; r += 1){
        const record = {};
        headers.forEach((h, cIdx)=>{
            record[h] = matrix[r][cIdx] ?? "";
        });
        rows.push(record);
    }
    const truncatedRows = Math.max(0, totalRowCount - rows.length);
    return {
        headers,
        rows,
        totalRowCount,
        truncatedRows
    };
}
function decodeHtmlEntities(input) {
    return input.replace(/&nbsp;/gi, " ").replace(/&amp;/gi, "&").replace(/&lt;/gi, "<").replace(/&gt;/gi, ">").replace(/&quot;/gi, '"').replace(/&#39;/gi, "'").replace(/&#x([0-9a-f]{1,6});/gi, (full, hex)=>{
        const cp = parseInt(hex, 16);
        return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    }).replace(/&#([0-9]{1,7});/g, (full, dec)=>{
        const cp = parseInt(dec, 10);
        return Number.isInteger(cp) && cp >= 0 && cp <= 0x10ffff ? String.fromCodePoint(cp) : full;
    });
}
function stripTags(html) {
    return decodeHtmlEntities(html.replace(/<[^>]+>/g, " ")).replace(/[ \t]+/g, " ").trim();
}
function convertDocxHtmlToMarkdownAndTables(html, documentId, documentTitle) {
    const tables = [];
    const tableMarkdowns = [];
    let tableIdx = 0;
    const withPlaceholders = html.replace(/<table[\s\S]*?<\/table>/gi, (tableHtml)=>{
        const trMatches = tableHtml.match(/<tr[\s\S]*?<\/tr>/gi) ?? [];
        const matrix = trMatches.map((tr)=>{
            const cells = tr.match(/<(?:td|th)[\s\S]*?<\/(?:td|th)>/gi) ?? [];
            return cells.map((c)=>stripTags(c));
        }).filter((row)=>row.some((c)=>c.length > 0));
        if (matrix.length === 0) return "";
        tableIdx += 1;
        const headers = deduplicateHeaders(matrix[0]);
        const allRows = matrix.slice(1).map((vals)=>{
            const obj = {};
            headers.forEach((h, i)=>{
                obj[h] = vals[i] ?? "";
            });
            return obj;
        });
        const keptRows = allRows.slice(0, MAX_ROWS_PER_TABLE);
        const truncatedRows = Math.max(0, allRows.length - keptRows.length);
        const tableTextSample = `${headers.join(" ")} ${keptRows.slice(0, 5).map((r)=>Object.values(r).join(" ")).join(" ")}`;
        tables.push({
            id: `${documentId}-tbl-${tableIdx}`,
            documentId,
            documentTitle,
            sheetName: `جدول ${tableIdx}`,
            headers,
            rows: keptRows,
            rowCount: allRows.length,
            truncatedRows: truncatedRows > 0 ? truncatedRows : undefined,
            currencyUnit: detectCurrencyHint(tableTextSample)
        });
        const placeholder = `@@LENZ_DOCX_TABLE_${tableIdx}@@`;
        tableMarkdowns.push(tableToMarkdown(headers, keptRows));
        return `\n\n${placeholder}\n\n`;
    });
    let markdown = decodeHtmlEntities(withPlaceholders.replace(/<h1[^>]*>([\s\S]*?)<\/h1>/gi, "\n# $1\n").replace(/<h2[^>]*>([\s\S]*?)<\/h2>/gi, "\n## $1\n").replace(/<h3[^>]*>([\s\S]*?)<\/h3>/gi, "\n### $1\n").replace(/<h4[^>]*>([\s\S]*?)<\/h4>/gi, "\n#### $1\n").replace(/<li[^>]*>([\s\S]*?)<\/li>/gi, "\n- $1").replace(/<br\s*\/?>/gi, "\n").replace(/<\/p>/gi, "\n\n").replace(/<[^>]+>/g, ""));
    tableMarkdowns.forEach((mdTable, idx)=>{
        markdown = markdown.replace(`@@LENZ_DOCX_TABLE_${idx + 1}@@`, mdTable);
    });
    markdown = markdown.replace(/\n{3,}/g, "\n\n").trim();
    return {
        markdown,
        tables
    };
}
// Pure-Node PNG encoder for scanned PDF embedded images when native canvas is unavailable.
const CRC_TABLE = (()=>{
    const table = new Uint32Array(256);
    for(let n = 0; n < 256; n += 1){
        let c = n;
        for(let k = 0; k < 8; k += 1){
            c = c & 1 ? 0xedb88320 ^ c >>> 1 : c >>> 1;
        }
        table[n] = c >>> 0;
    }
    return table;
})();
function crc32(buf) {
    let c = 0xffffffff;
    for(let i = 0; i < buf.length; i += 1){
        c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ c >>> 8;
    }
    return (c ^ 0xffffffff) >>> 0;
}
function pngChunk(type, data) {
    const len = Buffer.alloc(4);
    len.writeUInt32BE(data.length, 0);
    const typeBuf = Buffer.from(type, "ascii");
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([
        typeBuf,
        data
    ])), 0);
    return Buffer.concat([
        len,
        typeBuf,
        data,
        crcBuf
    ]);
}
function encodeRawPixelsToPngDataUrl(data, width, height, channels) {
    if (width <= 0 || height <= 0 || width * height > 25_000_000) return undefined;
    const colorType = channels === 1 ? 0 : channels === 4 ? 6 : 2;
    const bytesPerPixel = colorType === 0 ? 1 : colorType === 6 ? 4 : 3;
    const stride = width * bytesPerPixel;
    if (data.length < stride * height) return undefined;
    const raw = Buffer.alloc((stride + 1) * height);
    for(let y = 0; y < height; y += 1){
        const rowStart = y * (stride + 1);
        raw[rowStart] = 0; // filter type None
        const srcStart = y * stride;
        for(let x = 0; x < stride; x += 1){
            raw[rowStart + 1 + x] = data[srcStart + x];
        }
    }
    const ihdr = Buffer.alloc(13);
    ihdr.writeUInt32BE(width, 0);
    ihdr.writeUInt32BE(height, 4);
    ihdr[8] = 8; // bit depth
    ihdr[9] = colorType;
    ihdr[10] = 0;
    ihdr[11] = 0;
    ihdr[12] = 0;
    const idat = (0, __TURBOPACK__imported__module__$5b$externals$5d2f$node$3a$zlib__$5b$external$5d$__$28$node$3a$zlib$2c$__cjs$29$__["deflateSync"])(raw, {
        level: 6
    });
    const sig = Buffer.from([
        137,
        80,
        78,
        71,
        13,
        10,
        26,
        10
    ]);
    const png = Buffer.concat([
        sig,
        pngChunk("IHDR", ihdr),
        pngChunk("IDAT", idat),
        pngChunk("IEND", Buffer.alloc(0))
    ]);
    return `data:image/png;base64,${png.toString("base64")}`;
}
async function extractPdfPageImageDataUrl(pdf, pageNumber, unpdfMod) {
    // 1. Try full page rasterization if canvas support is available
    if (typeof unpdfMod.renderPageAsImage === "function") {
        try {
            const rendered = await unpdfMod.renderPageAsImage(pdf, pageNumber, {
                scale: 1.5,
                toDataURL: true
            });
            if (typeof rendered === "string" && rendered.startsWith("data:image/")) {
                return rendered;
            }
            if (rendered instanceof ArrayBuffer) {
                return `data:image/png;base64,${Buffer.from(rendered).toString("base64")}`;
            }
        } catch  {
        // Fall back to embedded image extraction (zero native canvas dependency)
        }
    }
    // 2. Fallback: extract largest embedded scanned image from PDF page and encode to PNG
    if (typeof unpdfMod.extractImages === "function") {
        try {
            const images = await unpdfMod.extractImages(pdf, pageNumber) ?? [];
            const best = images.filter((img)=>img.data && (img.width ?? 0) * (img.height ?? 0) >= 64).sort((a, b)=>(b.width ?? 0) * (b.height ?? 0) - (a.width ?? 0) * (a.height ?? 0))[0];
            if (best?.data && best.width && best.height) {
                return encodeRawPixelsToPngDataUrl(best.data, best.width, best.height, best.channels ?? 3);
            }
        } catch  {
            return undefined;
        }
    }
    return undefined;
}
async function parseBinaryDocument(input) {
    const format = input.format ?? inferFormatFromFileName(input.fileName, input.mimeType);
    // 1. Excel workbooks (.xlsx) via hardened zero-CVE OOXML parser
    if (format === "xlsx") {
        let parsedSheets;
        try {
            parsedSheets = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$safe$2d$xlsx$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["parseSafeXlsxBuffer"])(input.buffer);
        } catch  {
            throw new Error(`فایل اکسل «${input.fileName}» خراب، با قالب قدیمی یا رمزگذاری‌شده است و قابل خواندن نیست.`);
        }
        const tables = [];
        const mdSections = [];
        parsedSheets.forEach(({ name: sheetName, matrix }, sheetIdx)=>{
            if (matrix.length === 0) return;
            const { headerIdx, bannerLines } = findBestHeaderRowIndex(matrix);
            const rawHeaders = deduplicateHeaders(matrix[headerIdx] ?? []);
            const rows = [];
            let totalNonEmptyRows = 0;
            for(let r = headerIdx + 1; r < matrix.length; r += 1){
                const line = matrix[r] ?? [];
                if (!line.some((c)=>String(c ?? "").trim().length > 0)) continue;
                totalNonEmptyRows += 1;
                if (rows.length < MAX_ROWS_PER_TABLE) {
                    const record = {};
                    rawHeaders.forEach((h, cIdx)=>{
                        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isDangerousObjectKey"])(h)) {
                            record[h] = String(line[cIdx] ?? "").trim();
                        }
                    });
                    rows.push(record);
                }
            }
            const truncatedRows = Math.max(0, totalNonEmptyRows - rows.length);
            const sample = `${sheetName} ${bannerLines.join(" ")} ${rawHeaders.join(" ")} ${rows.slice(0, 5).map((r)=>Object.values(r).join(" ")).join(" ")}`;
            tables.push({
                id: `${input.documentId}-sheet-${sheetIdx + 1}`,
                documentId: input.documentId,
                documentTitle: input.documentTitle,
                sheetName: bannerLines.length > 0 ? `${sheetName} — ${bannerLines[0]}` : sheetName,
                headers: rawHeaders,
                rows,
                rowCount: totalNonEmptyRows,
                truncatedRows: truncatedRows > 0 ? truncatedRows : undefined,
                currencyUnit: detectCurrencyHint(sample)
            });
            mdSections.push(tableToMarkdown(rawHeaders, rows.slice(0, 250), `شیت ${sheetName}`, bannerLines));
        });
        const rawText = mdSections.join("\n\n").trim();
        const triage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$triage$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["triagePersianDocument"])(rawText, "xlsx");
        return {
            format: "xlsx",
            rawText,
            parseStrategy: "spreadsheet_native",
            triage: {
                ...triage,
                passed: true,
                score: Math.max(92, triage.score)
            },
            tables,
            usedVlm: false
        };
    }
    // 2. CSV / TSV files
    if (format === "csv") {
        const rawCsv = input.buffer.toString("utf-8");
        const parsed = parseDelimitedText(rawCsv);
        const tables = [];
        let rawText = rawCsv;
        if (parsed.headers.length > 0) {
            const sample = `${parsed.headers.join(" ")} ${parsed.rows.slice(0, 5).map((r)=>Object.values(r).join(" ")).join(" ")}`;
            tables.push({
                id: `${input.documentId}-csv-1`,
                documentId: input.documentId,
                documentTitle: input.documentTitle,
                sheetName: input.documentTitle,
                headers: parsed.headers,
                rows: parsed.rows,
                rowCount: parsed.totalRowCount,
                truncatedRows: parsed.truncatedRows > 0 ? parsed.truncatedRows : undefined,
                currencyUnit: detectCurrencyHint(sample)
            });
            rawText = tableToMarkdown(parsed.headers, parsed.rows.slice(0, 250), input.documentTitle);
        }
        const triage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$triage$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["triagePersianDocument"])(rawText, "csv");
        return {
            format: "csv",
            rawText,
            parseStrategy: "spreadsheet_native",
            triage: {
                ...triage,
                passed: true,
                score: Math.max(92, triage.score)
            },
            tables,
            usedVlm: false
        };
    }
    // 3. Word (.docx)
    if (format === "docx") {
        let html;
        try {
            const converted = await __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$mammoth$2f$lib$2f$index$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["default"].convertToHtml({
                buffer: input.buffer
            });
            html = converted.value;
        } catch  {
            throw new Error(`فایل Word «${input.fileName}» خراب یا با قالب قدیمی (.doc) است و قابل پارس نیست.`);
        }
        const { markdown, tables } = convertDocxHtmlToMarkdownAndTables(html, input.documentId, input.documentTitle);
        const triage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$triage$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["triagePersianDocument"])(markdown, "docx");
        return {
            format: "docx",
            rawText: markdown,
            parseStrategy: "docx_native",
            triage,
            tables,
            usedVlm: false
        };
    }
    // 4. PDF (.pdf) — page-by-page extraction + per-page Persian BiDi/scan triage + VLM image repair
    if (format === "pdf") {
        let unpdfMod;
        let pdf;
        let pageTexts;
        try {
            unpdfMod = await __turbopack_context__.A("[project]/node_modules/unpdf/dist/index.mjs [app-route] (ecmascript, async loader)");
            const getDocumentProxy = unpdfMod.getDocumentProxy;
            const extractText = unpdfMod.extractText;
            pdf = await getDocumentProxy(new Uint8Array(input.buffer));
            const extracted = await extractText(pdf, {
                mergePages: false
            });
            pageTexts = Array.isArray(extracted.text) ? extracted.text : [
                String(extracted.text ?? "")
            ];
        } catch  {
            throw new Error(`فایل PDF «${input.fileName}» آسیب‌دیده یا رمزگذاری‌شده است و قابل استخراج نیست.`);
        }
        const pageEntries = pageTexts.map((text, idx)=>({
                pageNumber: idx + 1,
                text: String(text ?? "").trim()
            }));
        const pagesTriage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$triage$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["triagePersianPages"])(pageEntries);
        const maxVlmPages = Math.max(1, input.maxVlmPages ?? 20);
        const renderedPages = [];
        let usedVlm = false;
        let vlmRepairedCount = 0;
        let unrepairedVlmPages = 0;
        for (const entry of pageEntries){
            const pageTriage = pagesTriage.pages[entry.pageNumber - 1];
            if (pageTriage?.needsVlm) {
                if (input.visionParseLlm?.enabled && input.visionParseLlm.providerKind !== "disabled" && vlmRepairedCount < maxVlmPages) {
                    const imageDataUrl = await extractPdfPageImageDataUrl(pdf, entry.pageNumber, unpdfMod);
                    if (imageDataUrl || entry.text.length >= 4) {
                        const repaired = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["parseDocumentWithVisionLlm"])({
                            rawBrokenText: entry.text || undefined,
                            imageDataUrl,
                            documentTitle: `${input.documentTitle} — صفحه ${entry.pageNumber}`,
                            endpoint: input.visionParseLlm,
                            airGapped: Boolean(input.airGapped)
                        });
                        if (repaired.usedVlm && repaired.markdown.trim().length > 0) {
                            usedVlm = true;
                            vlmRepairedCount += 1;
                            renderedPages.push(`## صفحه ${entry.pageNumber}\n${repaired.markdown.trim()}`);
                            continue;
                        }
                    }
                }
                unrepairedVlmPages += 1;
                renderedPages.push(`## صفحه ${entry.pageNumber} (هشدار لایه متنی / نیازمند VLM)\n${entry.text || "[صفحه تصویری یا اسکن‌شده بدون لایه متنی قابل‌خواندن]"}`);
            } else {
                renderedPages.push(`## صفحه ${entry.pageNumber}\n${entry.text}`);
            }
        }
        const rawText = renderedPages.join("\n\n").trim();
        const parseStrategy = pagesTriage.vlmPageNumbers.length === 0 ? "text_layer" : pagesTriage.cleanPageNumbers.length > 0 ? "hybrid_pdf_vlm" : "vlm_markdown";
        const extraReasons = [];
        if (vlmRepairedCount > 0) {
            extraReasons.push(`${vlmRepairedCount} صفحه معیوب/اسکن‌شده با Vision Parse LLM بازسازی شد.`);
        }
        if (unrepairedVlmPages > 0) {
            extraReasons.push(`${unrepairedVlmPages} صفحه اسکن‌شده یا معیوب بازسازی نشد؛ برای استخراج کامل، مدل Vision LLM را فعال یا سقف صفحات را بررسی کنید.`);
        }
        return {
            format: "pdf",
            rawText,
            parseStrategy,
            triage: usedVlm || extraReasons.length > 0 ? {
                ...pagesTriage.overallReport,
                passed: unrepairedVlmPages === 0,
                score: unrepairedVlmPages === 0 ? Math.max(88, pagesTriage.overallReport.score) : pagesTriage.overallReport.score,
                reasons: [
                    ...pagesTriage.overallReport.reasons,
                    ...extraReasons
                ]
            } : pagesTriage.overallReport,
            tables: [],
            pageCount: pageEntries.length,
            vlmPageNumbers: pagesTriage.vlmPageNumbers,
            usedVlm
        };
    }
    // 5. Image files -> Vision LLM Markdown conversion
    if (format === "image") {
        const safeMime = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isSafeRasterImageMimeType"])(input.mimeType) ? input.mimeType.trim().toLowerCase() : "image/png";
        const base64DataUrl = `data:${safeMime};base64,${input.buffer.toString("base64")}`;
        let extractedMarkdown = "";
        let usedVlm = false;
        if (input.visionParseLlm?.enabled && input.visionParseLlm.providerKind !== "disabled") {
            const vlmRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["callConfiguredLlm"])({
                endpoint: input.visionParseLlm,
                systemPrompt: "تمام متن فارسی و انگلیسی و جداول تصویر سند را دقیقاً با حفظ اعداد، دوزها، مبالغ و تاریخ‌های شمسی به Markdown تمیز تبدیل کن. هیچ عددی را تغییر نده.",
                userPrompt: `تصویر سند «${input.documentTitle}» را دقیق استخراج کن.`,
                imageDataUrl: base64DataUrl,
                airGapped: Boolean(input.airGapped),
                maxOutputTokens: 2048,
                timeoutMs: 20_000
            });
            if (vlmRes?.text?.trim()) {
                extractedMarkdown = vlmRes.text.trim();
                usedVlm = true;
            }
        }
        const triage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$triage$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["triagePersianDocument"])(extractedMarkdown, "image", {
            hasImageAttachment: !usedVlm
        });
        return {
            format: "image",
            rawText: extractedMarkdown || `[سند تصویری: ${input.documentTitle} — برای استخراج خودکار، مدل Vision Parse LLM را در تنظیمات فعال کنید.]`,
            parseStrategy: "vlm_markdown",
            triage: usedVlm ? {
                ...triage,
                passed: true,
                score: 88,
                reasons: [
                    "استخراج ساختاریافته توسط Vision LLM انجام شد."
                ]
            } : triage,
            tables: [],
            usedVlm
        };
    }
    // 6. Plain text / Markdown / Note — untouched raw UTF-8
    const rawText = input.buffer.toString("utf-8").replace(/^\uFEFF/, "");
    const triage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$triage$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["triagePersianDocument"])(rawText, format);
    return {
        format,
        rawText,
        parseStrategy: "text_layer",
        triage,
        tables: [],
        usedVlm: false
    };
}
}),
"[project]/lib/seed-data.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/lib/persian-rag/config-sanitizer.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "sanitizeConversationHistory",
    ()=>sanitizeConversationHistory,
    "sanitizeEmbeddingIndex",
    ()=>sanitizeEmbeddingIndex,
    "sanitizeRagConfig",
    ()=>sanitizeRagConfig,
    "sanitizeSourceDocuments",
    ()=>sanitizeSourceDocuments
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/seed-data.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/security.ts [app-route] (ecmascript)");
;
;
const VALID_PRIVACY_GATES = [
    "off",
    "warn",
    "redact_before_cloud"
];
const VALID_SENSITIVITY_FLAGS = [
    "phi",
    "pii",
    "financial_confidential",
    "privileged_legal",
    "none"
];
const VALID_PROFILES = [
    "fast",
    "balanced",
    "max_precision"
];
const VALID_RUNNER_KINDS = [
    "openai_compatible",
    "gemini",
    "local_lexical_fallback"
];
const VALID_INDEX_STATES = [
    "building",
    "active",
    "retired"
];
const VALID_LLM_PROVIDERS = [
    "openai_compatible",
    "gemini",
    "disabled"
];
const VALID_RERANK_PROVIDERS = [
    "external_rerank",
    "llm_listwise",
    "disabled"
];
function clampNumber(value, fallback, min, max) {
    const num = typeof value === "number" ? value : Number(value);
    if (!Number.isFinite(num)) return fallback;
    return Math.max(min, Math.min(max, num));
}
function clampInteger(value, fallback, min, max) {
    return Math.floor(clampNumber(value, fallback, min, max));
}
function sanitizeEmbeddingIndex(raw, fallback = __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].embeddingIndexes[0]) {
    if (!raw || typeof raw !== "object") return null;
    const obj = raw;
    const runnerKind = VALID_RUNNER_KINDS.includes(obj.runnerKind) ? obj.runnerKind : fallback.runnerKind;
    const modelId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.modelId, 160);
    if (!modelId && runnerKind !== "local_lexical_fallback") {
        return null;
    }
    const state = VALID_INDEX_STATES.includes(obj.state) ? obj.state : "building";
    return {
        id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.id, 80) || `idx-${Date.now().toString(36)}`,
        label: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.label, 140) || modelId || fallback.label,
        runnerKind,
        baseUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.baseUrl, 320) || fallback.baseUrl,
        modelId: modelId || "local-lexical-v2",
        dimensions: clampInteger(obj.dimensions, fallback.dimensions, 32, 8192),
        sendDimensionsParam: typeof obj.sendDimensionsParam === "boolean" ? obj.sendDimensionsParam : fallback.sendDimensionsParam,
        cosineFloor: Number(clampNumber(obj.cosineFloor, fallback.cosineFloor, 0.05, 0.92).toFixed(3)),
        semanticWeight: Number(clampNumber(obj.semanticWeight, fallback.semanticWeight, 0.25, 0.85).toFixed(3)),
        queryPrefix: typeof obj.queryPrefix === "string" ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.queryPrefix, 80) : undefined,
        documentPrefix: typeof obj.documentPrefix === "string" ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.documentPrefix, 80) : undefined,
        maxTokens: clampInteger(obj.maxTokens, fallback.maxTokens, 128, 32768),
        state,
        chunkCount: clampInteger(obj.chunkCount, 0, 0, 1_000_000),
        createdAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.createdAt, 60) || "هم‌اکنون"
    };
}
function sanitizeEndpointConfig(raw, fallback) {
    if (!raw || typeof raw !== "object") return fallback;
    const obj = raw;
    const providerKind = VALID_LLM_PROVIDERS.includes(obj.providerKind) ? obj.providerKind : fallback.providerKind;
    return {
        providerKind,
        baseUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.baseUrl, 320) || fallback.baseUrl,
        modelId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.modelId, 160) || fallback.modelId,
        enabled: typeof obj.enabled === "boolean" ? obj.enabled : fallback.enabled
    };
}
function sanitizeRerankerConfig(raw, fallback) {
    if (!raw || typeof raw !== "object") return fallback;
    const obj = raw;
    const providerKind = VALID_RERANK_PROVIDERS.includes(obj.providerKind) ? obj.providerKind : fallback.providerKind;
    return {
        providerKind,
        baseUrl: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.baseUrl, 320) || fallback.baseUrl,
        modelId: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(obj.modelId, 160) || fallback.modelId,
        enabled: typeof obj.enabled === "boolean" ? obj.enabled : fallback.enabled,
        candidatePool: clampInteger(obj.candidatePool, fallback.candidatePool, 4, 40)
    };
}
function sanitizeRagConfig(raw) {
    if (!raw || typeof raw !== "object") return __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"];
    const candidate = raw;
    const profile = VALID_PROFILES.includes(candidate.profile) ? candidate.profile : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].profile;
    const sanitizedIndexes = Array.isArray(candidate.embeddingIndexes) ? candidate.embeddingIndexes.slice(0, 12).map((idx)=>sanitizeEmbeddingIndex(idx)).filter((idx)=>idx !== null) : [];
    const embeddingIndexes = sanitizedIndexes.length > 0 ? sanitizedIndexes : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].embeddingIndexes;
    const rawActiveId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(candidate.activeIndexId, 80);
    const activeIndexId = embeddingIndexes.some((i)=>i.id === rawActiveId) ? rawActiveId : embeddingIndexes.find((i)=>i.state === "active")?.id ?? embeddingIndexes[0].id;
    return {
        profile,
        activeIndexId,
        embeddingIndexes,
        utilityLlm: sanitizeEndpointConfig(candidate.utilityLlm, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].utilityLlm),
        visionParseLlm: sanitizeEndpointConfig(candidate.visionParseLlm, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].visionParseLlm),
        reranker: sanitizeRerankerConfig(candidate.reranker, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].reranker),
        enableContextualChunking: typeof candidate.enableContextualChunking === "boolean" ? candidate.enableContextualChunking : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].enableContextualChunking,
        enableNeighborExpansion: typeof candidate.enableNeighborExpansion === "boolean" ? candidate.enableNeighborExpansion : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].enableNeighborExpansion,
        neighborWindowSize: clampInteger(candidate.neighborWindowSize, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].neighborWindowSize, 1, 2),
        topK: clampInteger(candidate.topK, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].topK, 1, 15),
        parentMaxTokens: clampInteger(candidate.parentMaxTokens, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].parentMaxTokens ?? 1400, 400, 4000),
        childMaxTokens: clampInteger(candidate.childMaxTokens, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].childMaxTokens ?? 340, 160, 1000),
        enableSemanticBoundarySplit: typeof candidate.enableSemanticBoundarySplit === "boolean" ? candidate.enableSemanticBoundarySplit : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].enableSemanticBoundarySplit ?? true,
        enableFullSchemaExtraction: typeof candidate.enableFullSchemaExtraction === "boolean" ? candidate.enableFullSchemaExtraction : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].enableFullSchemaExtraction ?? true,
        privacyCloudGate: VALID_PRIVACY_GATES.includes(candidate.privacyCloudGate) ? candidate.privacyCloudGate : __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$seed$2d$data$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["INITIAL_PERSIAN_RAG_CONFIG"].privacyCloudGate ?? "warn"
    };
}
function sanitizeSourceDocuments(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxDocumentsPerRequest).filter((doc)=>{
        if (typeof doc !== "object" || doc === null || typeof doc.id !== "string" || typeof doc.title !== "string" || !Array.isArray(doc.chunks)) {
            return false;
        }
        // Never allow soft-deleted Recycle Bin documents to enter RAG, artifacts, or questionnaires
        const deletedAt = doc.deletedAt;
        if (typeof deletedAt === "string" && deletedAt.trim().length > 0) {
            return false;
        }
        return true;
    }).map((doc)=>{
        const docId = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.id, 128) || `doc-${Date.now()}`;
        const docTitle = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.title, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxTitleLength);
        const sanitizedTables = Array.isArray(doc.extractedTables) ? doc.extractedTables.slice(0, 30).map((t, tIdx)=>{
            const rawRows = Array.isArray(t.rows) ? t.rows : [];
            const cappedRows = rawRows.slice(0, 25_000).map((row)=>{
                const cleanRow = {};
                if (row && typeof row === "object" && !Array.isArray(row)) {
                    const entries = Object.entries(row).slice(0, 64);
                    for (const [k, v] of entries){
                        if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isDangerousObjectKey"])(k) && k.length <= 120) {
                            cleanRow[k] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(typeof v === "string" ? v : v == null ? "" : String(v), 1000);
                        }
                    }
                }
                return cleanRow;
            });
            const droppedHere = Math.max(0, rawRows.length - cappedRows.length);
            const prevTrunc = typeof t.truncatedRows === "number" && Number.isFinite(t.truncatedRows) ? Math.max(0, Math.floor(t.truncatedRows)) : 0;
            const totalTrunc = prevTrunc + droppedHere;
            return {
                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.id, 128) || `${docId}-tbl-${tIdx + 1}`,
                documentId: docId,
                documentTitle: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.documentTitle, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxTitleLength) || docTitle,
                sheetName: t.sheetName ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.sheetName, 160) : undefined,
                headers: Array.isArray(t.headers) ? t.headers.slice(0, 64).map((h)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(h, 120)).filter((h)=>h && !(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isDangerousObjectKey"])(h)) : [],
                rows: cappedRows,
                rowCount: typeof t.rowCount === "number" && Number.isFinite(t.rowCount) ? Math.max(cappedRows.length, Math.floor(t.rowCount)) : rawRows.length,
                truncatedRows: totalTrunc > 0 ? totalTrunc : undefined,
                currencyUnit: t.currencyUnit ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.currencyUnit, 40) : undefined,
                jalaliDate: t.jalaliDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.jalaliDate, 32) : undefined,
                isoDate: t.isoDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.isoDate, 32) : undefined,
                parentSectionId: t.parentSectionId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.parentSectionId, 128) : undefined,
                tablePurpose: t.tablePurpose ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(t.tablePurpose, 400) : undefined,
                columnSemantics: Array.isArray(t.columnSemantics) ? t.columnSemantics.slice(0, 64).map((col)=>({
                        header: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(col?.header, 120),
                        role: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(col?.role, 80) || "value",
                        unit: col?.unit ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(col.unit, 48) : undefined,
                        currency: col?.currency ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(col.currency, 32) : undefined,
                        scale: col?.scale ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(col.scale, 48) : undefined
                    })) : undefined,
                footnotes: Array.isArray(t.footnotes) ? t.footnotes.slice(0, 16).map((fn)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(fn, 300)).filter(Boolean) : undefined,
                keyTakeaways: Array.isArray(t.keyTakeaways) ? t.keyTakeaways.slice(0, 8).map((kt)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(kt, 280)).filter(Boolean) : undefined,
                extractionSource: t.extractionSource === "llm" || t.extractionSource === "deterministic_fallback" ? t.extractionSource : undefined
            };
        }) : undefined;
        const sanitizedFacts = Array.isArray(doc.extractedFacts) ? doc.extractedFacts.slice(0, 25_000).filter((f)=>f && typeof f === "object" && typeof f.metric === "string" && typeof f.numericValue === "number" && Number.isFinite(f.numericValue)).map((f, fIdx)=>({
                id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.id, 128) || `${docId}-fact-${fIdx + 1}`,
                documentId: docId,
                documentTitle: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.documentTitle, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxTitleLength) || docTitle,
                chunkId: f.chunkId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.chunkId, 128) : undefined,
                metric: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.metric, 180),
                entity: f.entity ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.entity, 180) : undefined,
                numericValue: f.numericValue,
                rawValueText: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.rawValueText, 160),
                unit: f.unit ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.unit, 48) : undefined,
                currency: f.currency ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.currency, 24) : undefined,
                jalaliDate: f.jalaliDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.jalaliDate, 32) : undefined,
                isoDate: f.isoDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.isoDate, 32) : undefined,
                fiscalPeriod: f.fiscalPeriod ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(f.fiscalPeriod, 64) : undefined,
                confidence: typeof f.confidence === "number" && Number.isFinite(f.confidence) ? f.confidence : undefined
            })) : undefined;
        const validFormats = [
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
        const safeFormat = validFormats.includes(doc.format) ? doc.format : "note";
        const safeStatus = doc.status === "ready" || doc.status === "indexing" || doc.status === "transcribing" || doc.status === "failed" ? doc.status : "ready";
        return {
            id: docId,
            title: docTitle,
            format: safeFormat,
            folderId: typeof doc.folderId === "string" && doc.folderId.trim() ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.folderId, 128) : null,
            folderPath: typeof doc.folderPath === "string" && doc.folderPath.trim() ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.folderPath, 400) : undefined,
            origin: doc.origin === "global" || doc.origin === "workspace" ? doc.origin : undefined,
            originLabel: typeof doc.originLabel === "string" && doc.originLabel.trim() ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.originLabel, 120) : undefined,
            contentSha256: typeof doc.contentSha256 === "string" && /^[a-fA-F0-9]{16,128}$/.test(doc.contentSha256.trim()) ? doc.contentSha256.trim().toLowerCase() : undefined,
            preventDelete: typeof doc.preventDelete === "boolean" ? doc.preventDelete : undefined,
            status: safeStatus,
            sizeBytes: typeof doc.sizeBytes === "number" && Number.isFinite(doc.sizeBytes) ? Math.max(0, Math.floor(doc.sizeBytes)) : 0,
            updatedAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.updatedAt, 64) || "هم‌اکنون",
            summary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.summary, 600),
            parseStrategy: doc.parseStrategy,
            chunkingPolicyVersion: doc.chunkingPolicyVersion ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.chunkingPolicyVersion, 64) : undefined,
            embeddingIndexId: doc.embeddingIndexId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.embeddingIndexId, 128) : undefined,
            bidiWarning: typeof doc.bidiWarning === "boolean" ? doc.bidiWarning : undefined,
            triageScore: typeof doc.triageScore === "number" && Number.isFinite(doc.triageScore) ? doc.triageScore : undefined,
            jalaliDate: doc.jalaliDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.jalaliDate, 32) : undefined,
            isoDate: doc.isoDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.isoDate, 32) : undefined,
            fiscalPeriod: doc.fiscalPeriod ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.fiscalPeriod, 64) : undefined,
            documentCategory: doc.documentCategory,
            domains: Array.isArray(doc.domains) ? doc.domains.slice(0, 16).map((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(d, 48)).filter(Boolean) : undefined,
            detectedGenres: Array.isArray(doc.detectedGenres) ? doc.detectedGenres.slice(0, 8).map((g)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(g, 48)).filter(Boolean) : undefined,
            timelineSummary: doc.timelineSummary && typeof doc.timelineSummary === "object" ? {
                earliestIso: doc.timelineSummary.earliestIso ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.timelineSummary.earliestIso, 32) : undefined,
                latestIso: doc.timelineSummary.latestIso ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.timelineSummary.latestIso, 32) : undefined,
                jalaliSpan: doc.timelineSummary.jalaliSpan ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.timelineSummary.jalaliSpan, 64) : undefined
            } : undefined,
            sectionCount: typeof doc.sectionCount === "number" && Number.isFinite(doc.sectionCount) ? Math.max(0, Math.floor(doc.sectionCount)) : undefined,
            entityCount: typeof doc.entityCount === "number" && Number.isFinite(doc.entityCount) ? Math.max(0, Math.floor(doc.entityCount)) : undefined,
            glossaryCount: typeof doc.glossaryCount === "number" && Number.isFinite(doc.glossaryCount) ? Math.max(0, Math.floor(doc.glossaryCount)) : undefined,
            sensitivitySummary: Array.isArray(doc.sensitivitySummary) ? doc.sensitivitySummary.filter((s)=>VALID_SENSITIVITY_FLAGS.includes(s)) : undefined,
            extractionStatus: doc.extractionStatus === "complete" || doc.extractionStatus === "partial" || doc.extractionStatus === "fallback" ? doc.extractionStatus : undefined,
            supersedesDocId: doc.supersedesDocId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(doc.supersedesDocId, 128) : undefined,
            sections: Array.isArray(doc.sections) ? doc.sections.slice(0, 400).filter((s)=>Boolean(s && typeof s === "object")).map((s, sIdx)=>({
                    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(s.id, 128) || `${docId}-sec-${sIdx + 1}`,
                    documentId: docId,
                    position: typeof s.position === "number" && Number.isFinite(s.position) ? Math.max(0, Math.floor(s.position)) : sIdx,
                    title: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(s.title, 260) || docTitle,
                    headingPath: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(s.headingPath, 400) || docTitle,
                    text: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(s.text, 24_000),
                    startLine: typeof s.startLine === "number" && Number.isFinite(s.startLine) ? Math.max(1, Math.floor(s.startLine)) : 1,
                    endLine: typeof s.endLine === "number" && Number.isFinite(s.endLine) ? Math.max(1, Math.floor(s.endLine)) : 1,
                    pageStart: typeof s.pageStart === "number" && Number.isFinite(s.pageStart) ? Math.max(1, Math.floor(s.pageStart)) : undefined,
                    pageEnd: typeof s.pageEnd === "number" && Number.isFinite(s.pageEnd) ? Math.max(1, Math.floor(s.pageEnd)) : undefined,
                    childChunkIds: Array.isArray(s.childChunkIds) ? s.childChunkIds.slice(0, 64).map((cid)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(cid, 128)).filter(Boolean) : [],
                    isTableSection: typeof s.isTableSection === "boolean" ? s.isTableSection : undefined,
                    tokenEstimate: typeof s.tokenEstimate === "number" && Number.isFinite(s.tokenEstimate) ? Math.max(0, Math.floor(s.tokenEstimate)) : 0,
                    domains: Array.isArray(s.domains) ? s.domains.slice(0, 8).map((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(d, 48)).filter(Boolean) : [
                        "general"
                    ],
                    sectionSummary: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(s.sectionSummary, 1000),
                    entities: Array.isArray(s.entities) ? s.entities.slice(0, 24).map((e)=>({
                            name: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(e?.name, 140),
                            type: e?.type || "other",
                            role: e?.role ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(e.role, 120) : undefined,
                            aliases: Array.isArray(e?.aliases) ? e.aliases.slice(0, 6).map((a)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(a, 100)).filter(Boolean) : undefined
                        })) : undefined,
                    temporalSpans: Array.isArray(s.temporalSpans) ? s.temporalSpans.slice(0, 12).map((ts)=>({
                            rawText: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(ts?.rawText, 120),
                            jalaliDate: ts?.jalaliDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(ts.jalaliDate, 32) : undefined,
                            isoDate: ts?.isoDate ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(ts.isoDate, 32) : undefined,
                            validFrom: ts?.validFrom ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(ts.validFrom, 32) : undefined,
                            validTo: ts?.validTo ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(ts.validTo, 32) : undefined,
                            dateRole: ts?.dateRole || "other"
                        })) : undefined,
                    definedTerms: Array.isArray(s.definedTerms) ? s.definedTerms.slice(0, 16).map((dt)=>({
                            term: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(dt?.term, 140),
                            definition: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(dt?.definition, 400)
                        })) : undefined,
                    keyClaimsOrEvents: Array.isArray(s.keyClaimsOrEvents) ? s.keyClaimsOrEvents.slice(0, 12).map((c)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c, 320)).filter(Boolean) : undefined,
                    crossReferences: Array.isArray(s.crossReferences) ? s.crossReferences.slice(0, 16).map((r)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(r, 80)).filter(Boolean) : undefined,
                    adaptiveAttributes: Array.isArray(s.adaptiveAttributes) ? s.adaptiveAttributes.slice(0, 16).map((a)=>({
                            key: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(a?.key, 80),
                            value: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(a?.value, 240),
                            category: a?.category ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(a.category, 48) : undefined
                        })) : undefined,
                    sensitivityFlags: Array.isArray(s.sensitivityFlags) ? s.sensitivityFlags.filter((f)=>VALID_SENSITIVITY_FLAGS.includes(f)) : undefined,
                    extractionSource: s.extractionSource === "llm" ? "llm" : "deterministic_fallback",
                    extractionError: s.extractionError ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(s.extractionError, 200) : undefined
                })) : undefined,
            extractedTables: sanitizedTables,
            extractedFacts: sanitizedFacts,
            chunks: doc.chunks.slice(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxChunksPerDocument).filter((c)=>c && typeof c === "object" && typeof c.text === "string").map((c, idx)=>{
                const validEmbedding = Array.isArray(c.embedding) && c.embedding.length >= 32 && c.embedding.length <= 8192 && c.embedding.every((n)=>typeof n === "number" && Number.isFinite(n)) ? c.embedding : undefined;
                const validCrossRefs = Array.isArray(c.crossReferences) ? c.crossReferences.filter((r)=>typeof r === "string").slice(0, 16).map((r)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(r, 60)).filter(Boolean) : undefined;
                return {
                    id: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.id, 128) || `${docId}-ch-${idx + 1}`,
                    position: typeof c.position === "number" && Number.isFinite(c.position) ? Math.max(0, Math.floor(c.position)) : idx,
                    startLine: typeof c.startLine === "number" && Number.isFinite(c.startLine) ? Math.max(0, Math.floor(c.startLine)) : undefined,
                    endLine: typeof c.endLine === "number" && Number.isFinite(c.endLine) ? Math.max(0, Math.floor(c.endLine)) : undefined,
                    pageStart: typeof c.pageStart === "number" && Number.isFinite(c.pageStart) ? Math.max(1, Math.floor(c.pageStart)) : undefined,
                    pageEnd: typeof c.pageEnd === "number" && Number.isFinite(c.pageEnd) ? Math.max(1, Math.floor(c.pageEnd)) : undefined,
                    parentSectionId: c.parentSectionId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.parentSectionId, 128) : undefined,
                    section: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.section, 240),
                    headingPath: c.headingPath ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.headingPath, 320) : undefined,
                    llmContext: c.llmContext ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.llmContext, 800) : undefined,
                    pageLabel: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.pageLabel, 100),
                    text: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.text, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxChunkTextLength),
                    embedding: validEmbedding,
                    embeddingIndexId: c.embeddingIndexId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(c.embeddingIndexId, 128) : undefined,
                    isTable: typeof c.isTable === "boolean" ? c.isTable : undefined,
                    crossReferences: validCrossRefs && validCrossRefs.length > 0 ? validCrossRefs : undefined,
                    inheritedDomains: Array.isArray(c.inheritedDomains) ? c.inheritedDomains.slice(0, 8).map((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(d, 48)).filter(Boolean) : undefined,
                    inheritedEntities: Array.isArray(c.inheritedEntities) ? c.inheritedEntities.slice(0, 16).map((e)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(e, 100)).filter(Boolean) : undefined,
                    boundDefinitions: Array.isArray(c.boundDefinitions) ? c.boundDefinitions.slice(0, 8).map((d)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(d, 120)).filter(Boolean) : undefined
                };
            })
        };
    });
}
function sanitizeConversationHistory(raw) {
    if (!Array.isArray(raw)) return [];
    return raw.slice(-6).filter((item)=>typeof item === "object" && item !== null && (item.role === "user" || item.role === "assistant") && typeof item.content === "string").map((turn)=>({
            role: turn.role,
            content: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(turn.content, 600)
        }));
}
}),
"[project]/lib/persian-rag/embedder.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "buildChunkEmbeddingInput",
    ()=>buildChunkEmbeddingInput,
    "cosineSimilarity",
    ()=>cosineSimilarity,
    "embedTexts",
    ()=>embedTexts,
    "l2Normalize",
    ()=>l2Normalize,
    "probeEmbeddingEndpoint",
    ()=>probeEmbeddingEndpoint
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server-security.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/llm-client.ts [app-route] (ecmascript)");
;
;
/** Returns true only when every element of a vector is a finite number. */ function isValidNumericVector(vec) {
    return Array.isArray(vec) && vec.length > 0 && vec.every((v)=>typeof v === "number" && Number.isFinite(v));
}
function l2Normalize(vec) {
    if (!isValidNumericVector(vec)) return [];
    let sumSq = 0;
    for(let i = 0; i < vec.length; i += 1){
        sumSq += vec[i] * vec[i];
    }
    const norm = Math.sqrt(sumSq);
    if (!Number.isFinite(norm) || norm === 0) return vec.slice();
    return vec.map((v)=>v / norm);
}
function cosineSimilarity(a, b) {
    if (!a.length || a.length !== b.length) return 0;
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for(let i = 0; i < a.length; i += 1){
        const av = a[i];
        const bv = b[i];
        if (!Number.isFinite(av) || !Number.isFinite(bv)) return 0;
        dot += av * bv;
        normA += av * av;
        normB += bv * bv;
    }
    const denom = Math.sqrt(normA) * Math.sqrt(normB);
    if (!Number.isFinite(denom) || denom === 0) return 0;
    return Math.max(-1, Math.min(1, dot / denom));
}
function buildChunkEmbeddingInput(chunk, documentTitle, documentPrefix, folderPath) {
    const parts = [];
    const cleanFolder = folderPath?.trim();
    const alreadyHasFolder = Boolean(cleanFolder) && ((chunk.headingPath ?? "").includes(cleanFolder) || documentTitle.includes(cleanFolder));
    if (cleanFolder && !alreadyHasFolder) {
        parts.push(`پوشه: ${cleanFolder}`);
    }
    if (chunk.headingPath) {
        parts.push(`مسیر سند: ${chunk.headingPath}`);
    } else {
        parts.push(`سند: ${documentTitle} · ${chunk.section}`);
    }
    if (chunk.inheritedDomains && chunk.inheritedDomains.length > 0) {
        parts.push(`حوزه‌ها: ${chunk.inheritedDomains.join("، ")}`);
    }
    if (chunk.inheritedEntities && chunk.inheritedEntities.length > 0) {
        parts.push(`موجودیت‌ها: ${chunk.inheritedEntities.slice(0, 8).join("، ")}`);
    }
    if (chunk.llmContext) {
        parts.push(`زمینه بازیابی: ${chunk.llmContext}`);
    }
    parts.push(chunk.text);
    const body = parts.join("\n").slice(0, 6000);
    return documentPrefix ? `${documentPrefix}${body}` : body;
}
async function resolveEmbeddingsUrl(baseUrl, airGapped) {
    const check = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["validateSafeHttpUrlWithDns"])(baseUrl, {
        allowLoopbackOnly: true,
        specificAllowlistEnv: "ALLOWED_EMBEDDING_HOSTS",
        skipDnsInOffline: airGapped
    });
    if (!check.valid || !check.normalized) {
        return {
            error: check.error ?? "نشانی درگاه امبدینگ نامعتبر است."
        };
    }
    if (airGapped && !check.isInternal) {
        return {
            error: "در حالت آفلاین، ارسال متن به سرور امبدینگ ابری مسدود است."
        };
    }
    const clean = check.normalized.replace(/\/+$/, "");
    const url = clean.endsWith("/embeddings") ? clean : `${clean}/embeddings`;
    return {
        url
    };
}
async function embedTexts(texts, indexConfig, options) {
    const startedAt = Date.now();
    if (texts.length === 0) {
        return {
            ok: true,
            vectors: [],
            actualDimensions: indexConfig.dimensions,
            latencyMs: 0,
            providerLabel: indexConfig.modelId
        };
    }
    if (indexConfig.runnerKind === "local_lexical_fallback") {
        return {
            ok: false,
            vectors: [],
            actualDimensions: 0,
            latencyMs: Date.now() - startedAt,
            providerLabel: "واژگانی محلی",
            error: "ایندکس فعلی در حالت بدون بردار (واژگانی) تنظیم شده است."
        };
    }
    const preparedTexts = texts.map((t, idx)=>{
        const itemMode = options.modes?.[idx] ?? options.mode;
        const prefix = itemMode === "query" ? indexConfig.queryPrefix ?? "" : indexConfig.documentPrefix ?? "";
        if (!prefix) return t;
        // Idempotent guard so callers passing pre-prefixed text never double-prefix
        return t.startsWith(prefix) ? t : `${prefix}${t}`;
    });
    const batchSize = Math.max(1, Math.min(64, options.batchSize ?? 32));
    const timeoutMs = options.timeoutMs ?? 15_000;
    if (indexConfig.runnerKind === "openai_compatible") {
        const resolved = await resolveEmbeddingsUrl(indexConfig.baseUrl, options.airGapped);
        if (!resolved.url) {
            return {
                ok: false,
                vectors: [],
                actualDimensions: 0,
                latencyMs: Date.now() - startedAt,
                providerLabel: indexConfig.modelId,
                error: resolved.error
            };
        }
        const allVectors = [];
        const serverKey = process.env.EMBEDDING_API_KEY?.trim() || process.env.OPENAI_COMPATIBLE_API_KEY?.trim();
        const allowAttachSecret = Boolean(serverKey) && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["canAttachServerSecretForUrl"])(resolved.url, "ALLOWED_EMBEDDING_HOSTS");
        for(let i = 0; i < preparedTexts.length; i += batchSize){
            const batch = preparedTexts.slice(i, i + batchSize);
            const controller = new AbortController();
            const timer = setTimeout(()=>controller.abort(), timeoutMs);
            try {
                const headers = {
                    "Content-Type": "application/json"
                };
                if (serverKey && allowAttachSecret) {
                    headers.Authorization = `Bearer ${serverKey}`;
                }
                const payload = {
                    model: indexConfig.modelId,
                    input: batch
                };
                if (indexConfig.sendDimensionsParam && Number.isInteger(indexConfig.dimensions) && indexConfig.dimensions >= 32 && indexConfig.dimensions <= 8192) {
                    payload.dimensions = indexConfig.dimensions;
                }
                const res = await fetch(resolved.url, {
                    method: "POST",
                    headers,
                    body: JSON.stringify(payload),
                    signal: controller.signal,
                    redirect: "error"
                });
                if (!res.ok) {
                    const errSnippet = (await res.text().catch(()=>"")).slice(0, 180);
                    return {
                        ok: false,
                        vectors: [],
                        actualDimensions: 0,
                        latencyMs: Date.now() - startedAt,
                        providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
                        error: `پاسخ خطای سرور امبدینگ (HTTP ${res.status}): ${errSnippet || "ناموفق"}`
                    };
                }
                const json = await res.json();
                const items = Array.isArray(json.data) ? [
                    ...json.data
                ] : [];
                items.sort((a, b)=>(a.index ?? 0) - (b.index ?? 0));
                if (items.length !== batch.length) {
                    return {
                        ok: false,
                        vectors: [],
                        actualDimensions: 0,
                        latencyMs: Date.now() - startedAt,
                        providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
                        error: "تعداد بردارهای بازگشتی با تعداد قطعات ورودی برابر نیست."
                    };
                }
                for (const item of items){
                    if (!isValidNumericVector(item.embedding)) {
                        return {
                            ok: false,
                            vectors: [],
                            actualDimensions: 0,
                            latencyMs: Date.now() - startedAt,
                            providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
                            error: "ساختار بردار بازگشتی از سرور امبدینگ نامعتبر است یا شامل مقدار غیرعددی است."
                        };
                    }
                    if (allVectors.length > 0 && item.embedding.length !== allVectors[0].length) {
                        return {
                            ok: false,
                            vectors: [],
                            actualDimensions: 0,
                            latencyMs: Date.now() - startedAt,
                            providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
                            error: "بُعد بردارهای بازگشتی بین دسته‌های مختلف یکسان نیست."
                        };
                    }
                    allVectors.push(l2Normalize(item.embedding));
                }
            } catch (err) {
                const message = err instanceof Error && err.name === "AbortError" ? "مهلت زمانی پاسخ سرور امبدینگ به پایان رسید." : "امکان اتصال به نشانی سرور امبدینگ فراهم نشد.";
                return {
                    ok: false,
                    vectors: [],
                    actualDimensions: 0,
                    latencyMs: Date.now() - startedAt,
                    providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`,
                    error: message
                };
            } finally{
                clearTimeout(timer);
            }
        }
        return {
            ok: true,
            vectors: allVectors,
            actualDimensions: allVectors[0]?.length ?? indexConfig.dimensions,
            latencyMs: Date.now() - startedAt,
            providerLabel: `OpenAI-Compatible (${indexConfig.modelId})`
        };
    }
    // Gemini Embedding 2 path
    if (options.airGapped) {
        return {
            ok: false,
            vectors: [],
            actualDimensions: 0,
            latencyMs: Date.now() - startedAt,
            providerLabel: `Gemini (${indexConfig.modelId})`,
            error: "حالت کاملاً آفلاین فعال است؛ فراخوانی Gemini Embedding انجام نشد."
        };
    }
    const ai = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["createGeminiClient"])();
    if (!ai) {
        return {
            ok: false,
            vectors: [],
            actualDimensions: 0,
            latencyMs: Date.now() - startedAt,
            providerLabel: `Gemini (${indexConfig.modelId})`,
            error: "متغیر محیطی GEMINI_API_KEY روی سرور پیکربندی نشده است."
        };
    }
    const model = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeGeminiModelId"])(indexConfig.modelId, "gemini-embedding-2");
    const allVectors = [];
    const hasDimensions = indexConfig.sendDimensionsParam && Number.isInteger(indexConfig.dimensions) && indexConfig.dimensions >= 32 && indexConfig.dimensions <= 8192;
    // Group contiguous items by asymmetric retrieval mode so mixed probes (query + document)
    // send accurate RETRIEVAL_QUERY vs RETRIEVAL_DOCUMENT taskType to Gemini Embedding 2.
    const modeRuns = [];
    for(let i = 0; i < preparedTexts.length; i += 1){
        const itemMode = options.modes?.[i] ?? options.mode;
        const prevRun = modeRuns[modeRuns.length - 1];
        if (prevRun && prevRun.mode === itemMode && prevRun.items.length < batchSize) {
            prevRun.items.push(preparedTexts[i]);
        } else {
            modeRuns.push({
                mode: itemMode,
                items: [
                    preparedTexts[i]
                ]
            });
        }
    }
    try {
        for (const run of modeRuns){
            let timer;
            let response;
            try {
                const embedConfig = {
                    taskType: run.mode === "query" ? "RETRIEVAL_QUERY" : "RETRIEVAL_DOCUMENT"
                };
                if (hasDimensions) {
                    embedConfig.outputDimensionality = indexConfig.dimensions;
                }
                response = await Promise.race([
                    ai.models.embedContent({
                        model,
                        contents: run.items,
                        config: embedConfig
                    }),
                    new Promise((_, reject)=>{
                        timer = setTimeout(()=>reject(new Error("timeout")), timeoutMs);
                    })
                ]);
            } finally{
                if (timer) clearTimeout(timer);
            }
            const returned = response.embeddings ?? [];
            if (returned.length !== run.items.length) {
                return {
                    ok: false,
                    vectors: [],
                    actualDimensions: 0,
                    latencyMs: Date.now() - startedAt,
                    providerLabel: `Gemini (${model})`,
                    error: "تعداد بردارهای دریافتی از Gemini با ورودی هم‌خوانی ندارد."
                };
            }
            for (const emb of returned){
                const values = emb.values ?? [];
                if (!isValidNumericVector(values)) {
                    return {
                        ok: false,
                        vectors: [],
                        actualDimensions: 0,
                        latencyMs: Date.now() - startedAt,
                        providerLabel: `Gemini (${model})`,
                        error: "بردار خالی یا نامعتبر از سرویس امبدینگ دریافت شد."
                    };
                }
                if (allVectors.length > 0 && values.length !== allVectors[0].length) {
                    return {
                        ok: false,
                        vectors: [],
                        actualDimensions: 0,
                        latencyMs: Date.now() - startedAt,
                        providerLabel: `Gemini (${model})`,
                        error: "بُعد بردارهای دریافتی از Gemini بین دسته‌ها یکسان نیست."
                    };
                }
                allVectors.push(l2Normalize(values));
            }
        }
        return {
            ok: true,
            vectors: allVectors,
            actualDimensions: allVectors[0]?.length ?? indexConfig.dimensions,
            latencyMs: Date.now() - startedAt,
            providerLabel: `Gemini (${model})`
        };
    } catch (err) {
        const rawMsg = err instanceof Error ? err.message : "";
        let diagnostic = "خطا در ارتباط با سرویس Gemini Embedding 2.";
        if (rawMsg === "timeout") {
            diagnostic = "مهلت زمانی پاسخ سرویس Gemini Embedding 2 به پایان رسید.";
        } else if (/403|PERMISSION_DENIED|API_KEY_INVALID|400/i.test(rawMsg)) {
            diagnostic = "کلید یا مجوز سرویس Gemini Embedding 2 معتبر نیست (لطفاً Secrets را بررسی کنید).";
        } else if (/429|RESOURCE_EXHAUSTED/i.test(rawMsg)) {
            diagnostic = "سهمیه فراخوانی سرویس Gemini Embedding 2 موقتاً تکمیل شده است (HTTP 429).";
        } else if (/404|NOT_FOUND/i.test(rawMsg)) {
            diagnostic = `مدل امبدینگ «${model}» در سرویس Gemini یافت نشد (HTTP 404).`;
        } else if (rawMsg) {
            const safeSnippet = rawMsg.replace(/AIza[0-9A-Za-z_-]{10,}/g, "[REDACTED]").slice(0, 140);
            diagnostic = `خطا در سرویس Gemini Embedding 2: ${safeSnippet}`;
        }
        return {
            ok: false,
            vectors: [],
            actualDimensions: 0,
            latencyMs: Date.now() - startedAt,
            providerLabel: `Gemini (${model})`,
            error: diagnostic
        };
    }
}
async function probeEmbeddingEndpoint(input, airGapped) {
    const probeTexts = [
        "میزان قند خون ناشتا FBS و HbA1c در گزارش آزمایش خون بیمار چقدر است؟",
        "Fasting blood sugar FBS 138 mg/dL and HbA1c 6.9% clinical laboratory result.",
        "شرط فسخ یک‌طرفه قرارداد و سقف ۱۰ درصد جریمه تأخیر در ماده ۷ توافق‌نامه.",
        "زمان وقوع خورشیدگرفتگی حلقوی و رصد سیاره زحل در آسمان کویر مرکزی ایران."
    ];
    const embedRes = await embedTexts(probeTexts, {
        runnerKind: input.runnerKind,
        baseUrl: input.baseUrl,
        modelId: input.modelId,
        dimensions: input.dimensions,
        sendDimensionsParam: input.sendDimensionsParam,
        queryPrefix: input.queryPrefix,
        documentPrefix: input.documentPrefix
    }, {
        mode: "document",
        modes: [
            "query",
            "document",
            "document",
            "document"
        ],
        airGapped,
        timeoutMs: 12_000
    });
    if (!embedRes.ok || embedRes.vectors.length < 4) {
        return {
            ok: false,
            actualDimensions: 0,
            requestedDimensions: input.dimensions,
            dimensionsMatched: false,
            calibratedCosineFloor: 0.45,
            relatedSimilarity: 0,
            unrelatedSimilarity: 0,
            latencyMs: embedRes.latencyMs,
            providerLabel: embedRes.providerLabel,
            message: embedRes.error ?? "تست درگاه امبدینگ ناموفق بود."
        };
    }
    const [vMedFa, vMedEn, vLegalFa, vAstroFa] = embedRes.vectors;
    const relatedSim = cosineSimilarity(vMedFa, vMedEn);
    const unrelatedSims = [
        cosineSimilarity(vMedFa, vAstroFa),
        cosineSimilarity(vLegalFa, vAstroFa),
        cosineSimilarity(vMedEn, vAstroFa),
        cosineSimilarity(vMedFa, vLegalFa)
    ];
    const avgUnrelated = unrelatedSims.reduce((sum, val)=>sum + val, 0) / unrelatedSims.length;
    // Calibrate floor strictly below relatedSimilarity when space separates related vs unrelated
    const rawFloor = Math.max(0.2, Math.min(0.85, avgUnrelated + 0.06));
    const boundedFloor = relatedSim > 0.25 && rawFloor >= relatedSim ? Math.max(0.15, relatedSim - 0.05) : rawFloor;
    const calibratedCosineFloor = Number(boundedFloor.toFixed(3));
    const actualDimensions = embedRes.actualDimensions;
    const dimensionsMatched = actualDimensions === input.dimensions;
    const message = dimensionsMatched ? `تست موفق · بُعد واقعی ${actualDimensions} با مقدار درخواستی منطبق است و کف کسینوسی روی ${calibratedCosineFloor} کالیبره شد.` : `تست موفق · مدل بُعد واقعی ${actualDimensions} برگرداند (درخواستی: ${input.dimensions})؛ مقدار بُعد و کف کسینوسی (${calibratedCosineFloor}) خودکار تنظیم می‌شوند.`;
    return {
        ok: true,
        actualDimensions,
        requestedDimensions: input.dimensions,
        dimensionsMatched,
        calibratedCosineFloor,
        relatedSimilarity: Number(relatedSim.toFixed(3)),
        unrelatedSimilarity: Number(avgUnrelated.toFixed(3)),
        latencyMs: embedRes.latencyMs,
        providerLabel: embedRes.providerLabel,
        message
    };
}
}),
"[project]/lib/persian-rag/fact-math-engine.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/lib/persian-rag/index-state.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/lib/persian-rag/index-lifecycle.ts [app-route] (ecmascript) <locals>", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "reembedDocumentsForIndex",
    ()=>reembedDocumentsForIndex
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/embedder.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/index-state.ts [app-route] (ecmascript)");
;
;
async function reembedDocumentsForIndex(documents, targetIndex, airGapped) {
    const flatRefs = [];
    documents.forEach((doc, docIdx)=>{
        doc.chunks.forEach((chunk, chunkIdx)=>{
            flatRefs.push({
                docIdx,
                chunkIdx,
                inputText: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildChunkEmbeddingInput"])(chunk, doc.title, undefined, doc.folderPath)
            });
        });
    });
    if (flatRefs.length === 0) {
        return {
            ok: true,
            documents,
            embeddedChunkCount: 0,
            actualDimensions: targetIndex.dimensions
        };
    }
    const embedRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["embedTexts"])(flatRefs.map((ref)=>ref.inputText), targetIndex, {
        mode: "document",
        airGapped,
        batchSize: 32
    });
    if (!embedRes.ok || embedRes.vectors.length !== flatRefs.length) {
        return {
            ok: false,
            documents,
            embeddedChunkCount: 0,
            actualDimensions: 0,
            error: embedRes.error ?? "بازبرداری‌سازی قطعات ناموفق بود."
        };
    }
    const clonedDocs = documents.map((doc)=>({
            ...doc,
            embeddingIndexId: doc.chunks.length > 0 ? targetIndex.id : doc.embeddingIndexId,
            chunks: doc.chunks.map((c)=>({
                    ...c
                }))
        }));
    flatRefs.forEach((ref, i)=>{
        clonedDocs[ref.docIdx].chunks[ref.chunkIdx] = {
            ...clonedDocs[ref.docIdx].chunks[ref.chunkIdx],
            embedding: embedRes.vectors[i],
            embeddingIndexId: targetIndex.id
        };
    });
    return {
        ok: true,
        documents: clonedDocs,
        embeddedChunkCount: flatRefs.length,
        actualDimensions: embedRes.actualDimensions
    };
}
}),
"[project]/lib/persian-rag/structure-chunker.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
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
"[project]/lib/persian-rag/schema-extractor.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "applySectionMetadataToChildrenAndRollup",
    ()=>applySectionMetadataToChildrenAndRollup,
    "buildDeterministicSectionMetadata",
    ()=>buildDeterministicSectionMetadata,
    "detectSectionDomainsDeterministic",
    ()=>detectSectionDomainsDeterministic,
    "detectSensitivityFlags",
    ()=>detectSensitivityFlags,
    "extractAllSectionSchemas",
    ()=>extractAllSectionSchemas,
    "extractAllTableSchemas",
    ()=>extractAllTableSchemas,
    "redactSensitiveIdentifiersForCloud",
    ()=>redactSensitiveIdentifiersForCloud
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/fact-math-engine.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/llm-client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/structure-chunker.ts [app-route] (ecmascript)");
;
;
;
const VALID_ENTITY_TYPES = new Set([
    "person",
    "character",
    "organization",
    "location",
    "concept",
    "medication",
    "biomarker",
    "financial_metric",
    "clause",
    "event",
    "product",
    "other"
]);
const VALID_DATE_ROLES = new Set([
    "effective",
    "expiry",
    "reporting_period",
    "lab_date",
    "amendment_date",
    "narrative_time",
    "event_date",
    "other"
]);
const VALID_SENSITIVITY_FLAGS = new Set([
    "phi",
    "pii",
    "financial_confidential",
    "privileged_legal",
    "none"
]);
const SECTION_EXTRACTION_JSON_SCHEMA = {
    type: "object",
    properties: {
        domains: {
            type: "array",
            items: {
                type: "string"
            },
            description: "1 to 4 concise domain/genre tags in lowercase English (e.g. finance, legal, health, narrative, technical, academic, corporate, policy, general)."
        },
        sectionSummary: {
            type: "string",
            description: "Concise 2-sentence Persian/bilingual retrieval context summarizing who/what/when and common search synonyms without altering any numbers or dosages."
        },
        entities: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    name: {
                        type: "string"
                    },
                    type: {
                        type: "string"
                    },
                    role: {
                        type: "string"
                    },
                    aliases: {
                        type: "array",
                        items: {
                            type: "string"
                        }
                    }
                },
                required: [
                    "name",
                    "type"
                ]
            }
        },
        temporalSpans: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    rawText: {
                        type: "string"
                    },
                    jalaliDate: {
                        type: "string"
                    },
                    isoDate: {
                        type: "string"
                    },
                    validFrom: {
                        type: "string"
                    },
                    validTo: {
                        type: "string"
                    },
                    dateRole: {
                        type: "string"
                    }
                },
                required: [
                    "rawText",
                    "dateRole"
                ]
            }
        },
        definedTerms: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    term: {
                        type: "string"
                    },
                    definition: {
                        type: "string"
                    }
                },
                required: [
                    "term",
                    "definition"
                ]
            }
        },
        keyClaimsOrEvents: {
            type: "array",
            items: {
                type: "string"
            },
            description: "3 to 8 atomic self-contained facts, obligations, thresholds, clinical findings, or narrative plot events preserving exact numbers."
        },
        crossReferences: {
            type: "array",
            items: {
                type: "string"
            }
        },
        adaptiveAttributes: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    key: {
                        type: "string"
                    },
                    value: {
                        type: "string"
                    },
                    category: {
                        type: "string"
                    }
                },
                required: [
                    "key",
                    "value"
                ]
            }
        },
        sensitivityFlags: {
            type: "array",
            items: {
                type: "string"
            }
        }
    },
    required: [
        "domains",
        "sectionSummary"
    ]
};
const TABLE_EXTRACTION_JSON_SCHEMA = {
    type: "object",
    properties: {
        tablePurpose: {
            type: "string",
            description: "Concise 1-2 sentence description of what this table measures or records."
        },
        columnSemantics: {
            type: "array",
            items: {
                type: "object",
                properties: {
                    header: {
                        type: "string"
                    },
                    role: {
                        type: "string"
                    },
                    unit: {
                        type: "string"
                    },
                    currency: {
                        type: "string"
                    },
                    scale: {
                        type: "string"
                    }
                },
                required: [
                    "header",
                    "role"
                ]
            }
        },
        footnotes: {
            type: "array",
            items: {
                type: "string"
            }
        },
        keyTakeaways: {
            type: "array",
            items: {
                type: "string"
            }
        }
    },
    required: [
        "tablePurpose",
        "columnSemantics"
    ]
};
function detectSensitivityFlags(text) {
    if (!text) return [];
    const ascii = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["toAsciiDigitsOnly"])(text);
    const flags = new Set();
    // PII: Iranian national IDs, emails, phone numbers, IBAN/Shaba, card numbers
    if (/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/i.test(ascii) || /(?:کد\s*ملی|شماره\s*ملی|National\s*ID)\s*[:：]?\s*\d{10}\b/i.test(ascii) || /(?:\+98|0098|0)9\d{9}\b/.test(ascii) || /\bIR\d{24}\b/i.test(ascii)) {
        flags.add("pii");
    }
    // PHI: Clinical patient identifiers, lab panels, prescriptions, diagnoses
    if (/(?:نام\s*بیمار|پرونده\s*پزشکی|شماره\s*پذیرش|تشخیص|نسخه\s*دارویی|HbA1c|FBS|Creatinine|Biopsy|Pathology|Patient\s*ID|MRN|ICD-10|mg\/dL|میلی‌گرم)/i.test(ascii)) {
        flags.add("phi");
    }
    // Financial confidential
    if (/(?:محرمانه\s*مالی|حساب\s*بانکی|شبا|ترازنامه|صورت\s*سود\s*و\s*زیان|EBITDA|Revenue|Balance\s*Sheet|حقوق\s*و\s*دستمزد)/i.test(ascii)) {
        flags.add("financial_confidential");
    }
    // Privileged legal
    if (/(?:محرمانگی|عدم\s*افشا|NDA|قرارداد|ماده\s+\d+|الحاقیه|وکالت|داوری|Privileged|Confidential\s+Agreement|Indemnity)/i.test(ascii)) {
        flags.add("privileged_legal");
    }
    return Array.from(flags);
}
function redactSensitiveIdentifiersForCloud(text) {
    return text.replace(/\b[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}\b/gi, "[REDACTED_EMAIL]").replace(/\bIR[0-9۰-۹]{24}\b/gi, "[REDACTED_IBAN]").replace(/(?:\+98|0098|0)9[0-9۰-۹]{9}\b/g, "[REDACTED_PHONE]").replace(/(کد\s*ملی|شماره\s*ملی|National\s*ID|Patient\s*ID|MRN)(\s*[:：]?\s*)[0-9۰-۹A-Za-z-]{6,16}/gi, "$1$2[REDACTED_ID]");
}
function detectSectionDomainsDeterministic(text) {
    const sample = text.slice(0, 6000);
    const domains = [];
    if (/(?:ترازنامه|سود\s*و\s*زیان|جریان\s*وجوه\s*نقد|بدهکار|بستانکار|مالیات|ارزش\s*افزوده|فاکتور|درآمد|هزینه|ریال|تومان|EBITDA|revenue|balance\s*sheet|cash\s*flow|invoice|fiscal)/i.test(sample)) {
        domains.push("finance");
    }
    if (/(?:قرارداد|ماده\s+[۰-۹0-9]|تبصره|فسخ|تعهدات|محرمانگی|داوری|الحاقیه|متمم|جریمه\s*تأخیر|مالکیت\s*فکری|article\s+\d+|clause\s+\d+|indemnity|governing\s*law|termination|contract|agreement)/i.test(sample)) {
        domains.push("legal");
    }
    if (/(?:آزمایش|بیمار|تشخیص|دارو|دوز|پزشک|پاتولوژی|سونوگرافی|رادیولوژی|خون|HbA1c|FBS|mg\/dL|patient|clinical|diagnosis|dosage|contraindication|symptom|therapy|pathology)/i.test(sample)) {
        domains.push("health");
    }
    if (/(?:داستان|قصه|رمان|گفت:|لبخند\s*زد|نگاه\s*کرد|شخصیت\s*داستان|قهرمان|پرده\s+(?:اول|دوم|سوم|[۰-۹0-9])|صحنه\s+(?:اول|دوم|سوم|[۰-۹0-9])|prologue|epilogue|whispered|replied|narrator|novel|fiction|\bstory\b)/i.test(sample)) {
        domains.push("narrative");
    }
    if (/(?:API|SDK|SQLite|PostgreSQL|Docker|Kubernetes|TypeScript|Python|معماری|الگوریتم|سرور|پایگاه\s*داده|پروتکل|latency|throughput|architecture|endpoint|schema)/i.test(sample)) {
        domains.push("technical");
    }
    if (/(?:پژوهش|چکیده|یافته‌ها|روش‌شناسی|منابع|abstract|methodology|hypothesis|dataset|benchmark|citation|peer-reviewed)/i.test(sample)) {
        domains.push("academic");
    }
    return domains.length > 0 ? domains.slice(0, 4) : [
        "general"
    ];
}
function extractDefinedTermsDeterministic(text) {
    const out = [];
    const seen = new Set();
    const patterns = [
        /(?:منظور\s+از|اصطلاح)\s+[«"']?([^«»"':\n]{2,60})[»"']?\s+(?:عبارت\s+است\s+از|به\s+معنای|یعنی)\s+([^\n.!؟]{8,260})/g,
        /[«"]([^«»"\n]{2,50})[»"]\s+(?:means|shall\s+mean|refers\s+to)\s+([^\n.]{8,240})/gi
    ];
    for (const re of patterns){
        let match;
        while((match = re.exec(text)) !== null){
            const term = match[1].trim();
            const def = match[2].trim();
            const key = term.toLowerCase();
            if (term.length >= 2 && def.length >= 6 && !seen.has(key)) {
                seen.add(key);
                out.push({
                    term,
                    definition: def
                });
                if (out.length >= 8) return out;
            }
        }
    }
    return out;
}
function buildDeterministicSectionMetadata(section, documentTitle) {
    const domains = detectSectionDomainsDeterministic(`${section.headingPath}\n${section.text}`);
    const temporal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractTemporalInfo"])(section.text);
    const temporalSpans = [];
    if (temporal.jalaliDate || temporal.isoDate || temporal.fiscalPeriod) {
        temporalSpans.push({
            rawText: temporal.jalaliDate ?? temporal.isoDate ?? temporal.fiscalPeriod ?? "",
            jalaliDate: temporal.jalaliDate,
            isoDate: temporal.isoDate,
            dateRole: domains.includes("health") ? "lab_date" : domains.includes("finance") ? "reporting_period" : domains.includes("legal") ? "effective" : domains.includes("narrative") ? "narrative_time" : "event_date"
        });
    }
    const definedTerms = extractDefinedTermsDeterministic(section.text);
    const crossReferences = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractCrossReferences"])(section.text);
    const sensitivityFlags = detectSensitivityFlags(section.text);
    const preview = section.text.replace(/\s+/g, " ").trim().slice(0, 180);
    return {
        ...section,
        domains,
        sectionSummary: section.sectionSummary && section.sectionSummary !== `${documentTitle} · ${section.title}` ? section.sectionSummary : `${documentTitle} — ${section.title}: ${preview}`,
        temporalSpans: temporalSpans.length > 0 ? temporalSpans : section.temporalSpans,
        definedTerms: definedTerms.length > 0 ? definedTerms : section.definedTerms,
        crossReferences: crossReferences.length > 0 ? crossReferences : section.crossReferences,
        sensitivityFlags: sensitivityFlags.length > 0 ? sensitivityFlags : section.sensitivityFlags,
        extractionSource: "deterministic_fallback"
    };
}
function normalizeSectionLlmOutput(raw, fallback) {
    const domains = Array.isArray(raw.domains) ? Array.from(new Set(raw.domains.filter((d)=>typeof d === "string").map((d)=>d.trim().toLowerCase().slice(0, 40)).filter(Boolean))).slice(0, 6) : [];
    const sectionSummary = typeof raw.sectionSummary === "string" && raw.sectionSummary.trim().length > 8 ? raw.sectionSummary.replace(/\s+/g, " ").trim().slice(0, 640) : fallback.sectionSummary;
    const entities = Array.isArray(raw.entities) ? raw.entities.slice(0, 20).filter((e)=>Boolean(e && typeof e === "object" && typeof e.name === "string")).map((e)=>{
        const rawType = String(e.type ?? "other").trim().toLowerCase();
        return {
            name: String(e.name).trim().slice(0, 120),
            type: VALID_ENTITY_TYPES.has(rawType) ? rawType : "other",
            role: typeof e.role === "string" && e.role.trim() ? e.role.trim().slice(0, 100) : undefined,
            aliases: Array.isArray(e.aliases) ? e.aliases.filter((a)=>typeof a === "string" && a.trim().length > 0).slice(0, 5).map((a)=>a.trim().slice(0, 80)) : undefined
        };
    }).filter((e)=>e.name.length > 0) : [];
    const temporalSpans = Array.isArray(raw.temporalSpans) ? raw.temporalSpans.slice(0, 10).filter((t)=>Boolean(t && typeof t === "object" && typeof t.rawText === "string")).map((t)=>{
        const rawRole = String(t.dateRole ?? "other").trim().toLowerCase();
        const rawText = String(t.rawText).trim().slice(0, 100);
        const parsedFallback = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractTemporalInfo"])(rawText);
        return {
            rawText,
            jalaliDate: typeof t.jalaliDate === "string" && t.jalaliDate.trim() ? t.jalaliDate.trim().slice(0, 32) : parsedFallback.jalaliDate,
            isoDate: typeof t.isoDate === "string" && t.isoDate.trim() ? t.isoDate.trim().slice(0, 32) : parsedFallback.isoDate,
            validFrom: typeof t.validFrom === "string" && t.validFrom.trim() ? t.validFrom.trim().slice(0, 32) : undefined,
            validTo: typeof t.validTo === "string" && t.validTo.trim() ? t.validTo.trim().slice(0, 32) : undefined,
            dateRole: VALID_DATE_ROLES.has(rawRole) ? rawRole : "other"
        };
    }).filter((t)=>t.rawText.length > 0) : [];
    const definedTerms = Array.isArray(raw.definedTerms) ? raw.definedTerms.slice(0, 12).filter((d)=>Boolean(d && typeof d === "object" && typeof d.term === "string" && typeof d.definition === "string")).map((d)=>({
            term: String(d.term).trim().slice(0, 120),
            definition: String(d.definition).trim().slice(0, 360)
        })).filter((d)=>d.term.length > 0 && d.definition.length > 0) : [];
    const keyClaimsOrEvents = Array.isArray(raw.keyClaimsOrEvents) ? raw.keyClaimsOrEvents.filter((c)=>typeof c === "string" && c.trim().length > 4).slice(0, 10).map((c)=>c.replace(/\s+/g, " ").trim().slice(0, 280)) : [];
    const llmCrossRefs = Array.isArray(raw.crossReferences) ? raw.crossReferences.filter((r)=>typeof r === "string" && r.trim().length > 1).slice(0, 12).map((r)=>r.trim().slice(0, 72)) : [];
    const mergedCrossRefs = Array.from(new Set([
        ...fallback.crossReferences ?? [],
        ...llmCrossRefs
    ])).slice(0, 16);
    const adaptiveAttributes = Array.isArray(raw.adaptiveAttributes) ? raw.adaptiveAttributes.slice(0, 12).filter((a)=>Boolean(a && typeof a === "object" && typeof a.key === "string" && typeof a.value === "string")).map((a)=>({
            key: String(a.key).trim().slice(0, 72),
            value: String(a.value).trim().slice(0, 220),
            category: typeof a.category === "string" && a.category.trim() ? a.category.trim().slice(0, 40) : undefined
        })).filter((a)=>a.key.length > 0 && a.value.length > 0) : [];
    const llmSensitivity = Array.isArray(raw.sensitivityFlags) ? raw.sensitivityFlags.filter((s)=>typeof s === "string").map((s)=>s.trim().toLowerCase()).filter((s)=>VALID_SENSITIVITY_FLAGS.has(s) && s !== "none") : [];
    const mergedSensitivity = Array.from(new Set([
        ...fallback.sensitivityFlags ?? [],
        ...llmSensitivity
    ]));
    return {
        ...fallback,
        domains: domains.length > 0 ? domains : fallback.domains,
        sectionSummary,
        entities: entities.length > 0 ? entities : fallback.entities,
        temporalSpans: temporalSpans.length > 0 ? temporalSpans : fallback.temporalSpans,
        definedTerms: definedTerms.length > 0 ? definedTerms : fallback.definedTerms,
        keyClaimsOrEvents: keyClaimsOrEvents.length > 0 ? keyClaimsOrEvents : fallback.keyClaimsOrEvents,
        crossReferences: mergedCrossRefs.length > 0 ? mergedCrossRefs : undefined,
        adaptiveAttributes: adaptiveAttributes.length > 0 ? adaptiveAttributes : undefined,
        sensitivityFlags: mergedSensitivity.length > 0 ? mergedSensitivity : undefined,
        extractionSource: "llm",
        extractionError: undefined
    };
}
async function extractAllSectionSchemas(params) {
    const { documentTitle, sections, utilityLlm, airGapped, enabled, privacyCloudGate = "warn", onlySectionIds } = params;
    if (sections.length === 0) {
        return {
            sections: [],
            llmExtractedCount: 0,
            failedSectionIds: []
        };
    }
    const baseSections = sections.map((sec)=>onlySectionIds && !onlySectionIds.has(sec.id) ? sec : buildDeterministicSectionMetadata(sec, documentTitle));
    const canCallLlm = enabled && utilityLlm.enabled && utilityLlm.providerKind !== "disabled" && !(airGapped && utilityLlm.providerKind === "gemini");
    if (!canCallLlm) {
        return {
            sections: baseSections,
            llmExtractedCount: baseSections.filter((s)=>s.extractionSource === "llm").length,
            failedSectionIds: []
        };
    }
    const isCloudProvider = utilityLlm.providerKind === "gemini" || !/^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])/i.test(utilityLlm.baseUrl);
    const systemPrompt = [
        "You are a universal bilingual (Persian + English) structured metadata extractor for a high-precision research system.",
        "You work on ANY genre: finance, legal, healthcare, stories/fiction/narratives, technical documentation, academic papers, or hybrid multi-domain documents.",
        "Extract structured JSON strictly matching the schema for this parent section:",
        "1. domains: 1-4 concise lowercase tags describing this specific section (e.g. finance, legal, health, narrative, technical, academic, corporate, general).",
        "2. sectionSummary: 2 concise sentences in Persian (including key English/colloquial synonyms) explaining context, actors, time, and purpose.",
        "3. entities: key people, fictional characters, organizations, places, medications, biomarkers, financial metrics, legal clauses, or events with type & optional role/aliases.",
        "4. temporalSpans: every date, reporting period, lab date, validity window (validFrom/validTo), or narrative timeframe in this section.",
        "5. definedTerms: explicit definitions, acronyms, legal defined terms, or world-building/concept definitions introduced here.",
        "6. keyClaimsOrEvents: 3-8 atomic self-contained facts, obligations, thresholds, clinical findings, or narrative plot beats.",
        "7. adaptiveAttributes: genre-specific structured key-value attributes (e.g., for stories: pov/setting/tone; legal: governingLaw/penaltyCap; health: dosage/referenceRange; finance: currency/scale/fiscalPeriod).",
        "8. sensitivityFlags: include any of phi, pii, financial_confidential, privileged_legal if applicable.",
        "CRITICAL ACCURACY RULE: Never alter, round, or hallucinate any number, monetary value, medication dosage, reference range, date, or clause number."
    ].join("\n");
    const updated = [
        ...baseSections
    ];
    const targetIndices = updated.map((s, idx)=>({
            s,
            idx
        })).filter(({ s })=>!onlySectionIds || onlySectionIds.has(s.id)).map(({ idx })=>idx);
    let llmExtractedCount = updated.filter((s, idx)=>!targetIndices.includes(idx) && s.extractionSource === "llm").length;
    const failedSectionIds = [];
    let providerLabel;
    const concurrency = 5;
    for(let start = 0; start < targetIndices.length; start += concurrency){
        const batch = targetIndices.slice(start, start + concurrency);
        await Promise.all(batch.map(async (idx)=>{
            const sec = updated[idx];
            const hasSensitiveFlags = Boolean(sec.sensitivityFlags?.includes("phi") || sec.sensitivityFlags?.includes("pii"));
            const shouldRedact = isCloudProvider && privacyCloudGate === "redact_before_cloud" && hasSensitiveFlags;
            const safeText = shouldRedact ? redactSensitiveIdentifiersForCloud(sec.text) : sec.text;
            const userPrompt = [
                `Document Title: ${documentTitle}`,
                `Section Breadcrumb: ${sec.headingPath}`,
                sec.pageStart ? `Page Span: ${sec.pageStart}${sec.pageEnd && sec.pageEnd !== sec.pageStart ? `-${sec.pageEnd}` : ""}` : "",
                `Section Text (verbatim):\n${safeText.slice(0, 6500)}`
            ].filter(Boolean).join("\n");
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["callConfiguredLlmStructuredJson"])({
                endpoint: utilityLlm,
                systemPrompt,
                userPrompt,
                jsonSchema: SECTION_EXTRACTION_JSON_SCHEMA,
                airGapped,
                timeoutMs: 18_000,
                maxRetries: 1
            });
            if (res.ok && res.data) {
                updated[idx] = normalizeSectionLlmOutput(res.data, sec);
                llmExtractedCount += 1;
                providerLabel = res.providerLabel ?? providerLabel;
            } else {
                updated[idx] = {
                    ...sec,
                    extractionSource: "deterministic_fallback",
                    extractionError: res.error ?? "استخراج LLM این بخش ناموفق بود."
                };
                failedSectionIds.push(sec.id);
            }
        }));
    }
    return {
        sections: updated,
        llmExtractedCount,
        failedSectionIds,
        providerLabel
    };
}
function buildDeterministicTableSemantics(table, sections) {
    // Link table to best matching parent section by sheetName + multi-header overlap score
    let parentSectionId = table.parentSectionId;
    if (!parentSectionId && sections.length > 0) {
        let bestSection;
        let bestScore = -1;
        const checkHeaders = table.headers.filter((h)=>h.trim().length > 0).slice(0, 8);
        for (const sec of sections){
            let score = sec.isTableSection ? 2 : 0;
            if (table.sheetName && (sec.title.includes(table.sheetName) || sec.headingPath.includes(table.sheetName))) {
                score += 5;
            }
            for (const h of checkHeaders){
                if (sec.text.includes(h)) score += 2;
            }
            if (score > bestScore) {
                bestScore = score;
                bestSection = sec;
            }
        }
        parentSectionId = bestScore > 0 ? bestSection?.id : sections.find((s)=>s.isTableSection)?.id;
    }
    const columnSemantics = table.headers.slice(0, 64).map((h)=>{
        const lower = h.toLowerCase();
        let role = "attribute";
        if (/(?:تاریخ|ماه|سال|فصل|دوره|date|period|year|month)/i.test(lower)) {
            role = "temporal";
        } else if (/(?:مبلغ|فروش|هزینه|درآمد|بدهکار|بستانکار|سود|مانده|جمع|ریال|تومان|price|amount|total|revenue|cost|tax|vat)/i.test(lower)) {
            role = "currency_metric";
        } else if (/(?:تعداد|درصد|مقدار|دوز|نتیجه|رنج|واحد|count|qty|percent|dosage|result|range|unit)/i.test(lower)) {
            role = "numeric_metric";
        } else if (/(?:نام|شرح|عنوان|کد|محصول|بیمار|آزمایش|آیتم|ردیف|name|item|title|desc|test|code|entity)/i.test(lower)) {
            role = "entity_label";
        }
        return {
            header: h,
            role,
            currency: role === "currency_metric" ? table.currencyUnit : undefined
        };
    });
    return {
        ...table,
        parentSectionId,
        tablePurpose: table.tablePurpose ?? `جدول «${table.sheetName || table.documentTitle}» شامل ${table.rowCount} ردیف و ${table.headers.length} ستون.`,
        columnSemantics: table.columnSemantics && table.columnSemantics.length > 0 ? table.columnSemantics : columnSemantics,
        extractionSource: table.extractionSource ?? "deterministic_fallback"
    };
}
async function extractAllTableSchemas(params) {
    const { documentTitle, tables, sections, utilityLlm, airGapped, enabled, privacyCloudGate = "warn" } = params;
    if (tables.length === 0) {
        return {
            tables: [],
            llmExtractedCount: 0
        };
    }
    const baseTables = tables.map((t)=>buildDeterministicTableSemantics(t, sections));
    const canCallLlm = enabled && utilityLlm.enabled && utilityLlm.providerKind !== "disabled" && !(airGapped && utilityLlm.providerKind === "gemini");
    if (!canCallLlm) {
        return {
            tables: baseTables,
            llmExtractedCount: 0
        };
    }
    const isCloudProvider = utilityLlm.providerKind === "gemini" || !/^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])/i.test(utilityLlm.baseUrl);
    const systemPrompt = [
        "You are a precision bilingual (Persian + English) table schema analyst.",
        "Given table headers, sample rows (first 12 and last 4 rows), and document context, extract:",
        "1. tablePurpose: concise Persian description of the table's role.",
        "2. columnSemantics: for each header, its semantic role (entity_label, temporal, currency_metric, numeric_metric, percentage, status, reference_range, attribute), unit, currency, and numeric scale (e.g. میلیون ریال, billions USD) if present.",
        "3. footnotes: any unit/currency/caveat notes implied by headers or summary rows.",
        "4. keyTakeaways: 1-3 verifiable observations quoting exact values without rounding."
    ].join("\n");
    const updated = [
        ...baseTables
    ];
    let llmExtractedCount = 0;
    const concurrency = 4;
    for(let start = 0; start < updated.length; start += concurrency){
        const batchIndices = Array.from({
            length: Math.min(concurrency, updated.length - start)
        }, (_, offset)=>start + offset);
        await Promise.all(batchIndices.map(async (idx)=>{
            const tbl = updated[idx];
            const sampleRows = [
                ...tbl.rows.slice(0, 12),
                ...tbl.rows.length > 16 ? tbl.rows.slice(-4) : tbl.rows.slice(12)
            ];
            const previewLines = [
                `Headers: ${tbl.headers.join(" | ")}`,
                `Total Rows: ${tbl.rowCount}`,
                tbl.currencyUnit ? `Detected Currency: ${tbl.currencyUnit}` : "",
                ...sampleRows.map((row)=>tbl.headers.map((h)=>String(row[h] ?? "")).join(" | "))
            ].filter(Boolean).join("\n");
            const tableHasSensitiveFlags = detectSensitivityFlags(previewLines).some((f)=>f === "phi" || f === "pii");
            const shouldRedact = isCloudProvider && privacyCloudGate === "redact_before_cloud" && tableHasSensitiveFlags;
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["callConfiguredLlmStructuredJson"])({
                endpoint: utilityLlm,
                systemPrompt,
                userPrompt: `Document: ${documentTitle}\nSheet/Table: ${tbl.sheetName || tbl.id}\n\n${(shouldRedact ? redactSensitiveIdentifiersForCloud(previewLines) : previewLines).slice(0, 4500)}`,
                jsonSchema: TABLE_EXTRACTION_JSON_SCHEMA,
                airGapped,
                timeoutMs: 16_000,
                maxRetries: 1
            });
            if (res.ok && res.data) {
                const parsedCols = Array.isArray(res.data.columnSemantics) ? res.data.columnSemantics.slice(0, 64).filter((c)=>Boolean(c && typeof c === "object" && typeof c.header === "string")).map((c)=>({
                        header: String(c.header).trim().slice(0, 120),
                        role: typeof c.role === "string" && c.role.trim() ? c.role.trim().slice(0, 64) : "attribute",
                        unit: typeof c.unit === "string" && c.unit.trim() ? c.unit.trim().slice(0, 40) : undefined,
                        currency: typeof c.currency === "string" && c.currency.trim() ? c.currency.trim().slice(0, 32) : undefined,
                        scale: typeof c.scale === "string" && c.scale.trim() ? c.scale.trim().slice(0, 48) : undefined
                    })) : [];
                updated[idx] = {
                    ...tbl,
                    tablePurpose: typeof res.data.tablePurpose === "string" && res.data.tablePurpose.trim() ? res.data.tablePurpose.replace(/\s+/g, " ").trim().slice(0, 380) : tbl.tablePurpose,
                    columnSemantics: parsedCols.length > 0 ? parsedCols : tbl.columnSemantics,
                    footnotes: Array.isArray(res.data.footnotes) ? res.data.footnotes.filter((f)=>typeof f === "string" && f.trim().length > 0).slice(0, 12).map((f)=>f.trim().slice(0, 260)) : tbl.footnotes,
                    keyTakeaways: Array.isArray(res.data.keyTakeaways) ? res.data.keyTakeaways.filter((k)=>typeof k === "string" && k.trim().length > 0).slice(0, 6).map((k)=>k.trim().slice(0, 260)) : tbl.keyTakeaways,
                    extractionSource: "llm"
                };
                llmExtractedCount += 1;
            }
        }));
    }
    return {
        tables: updated,
        llmExtractedCount
    };
}
function applySectionMetadataToChildrenAndRollup(params) {
    const { sections, chunks, documentTitle } = params;
    const sectionById = new Map(sections.map((s)=>[
            s.id,
            s
        ]));
    // Document-wide glossary map for automatic term binding on every child chunk
    const glossaryList = [];
    const seenTerms = new Set();
    const domainSet = new Set();
    const entityNameSet = new Set();
    const sensitivitySet = new Set();
    const isoDates = [];
    const jalaliDates = [];
    for (const sec of sections){
        for (const d of sec.domains){
            if (d && d !== "general") domainSet.add(d);
        }
        for (const e of sec.entities ?? []){
            entityNameSet.add(e.name.toLowerCase());
        }
        for (const flag of sec.sensitivityFlags ?? []){
            if (flag !== "none") sensitivitySet.add(flag);
        }
        for (const ts of sec.temporalSpans ?? []){
            if (ts.isoDate) isoDates.push(ts.isoDate);
            if (ts.validFrom) isoDates.push(ts.validFrom);
            if (ts.validTo) isoDates.push(ts.validTo);
            if (ts.jalaliDate) jalaliDates.push(ts.jalaliDate);
        }
        for (const dt of sec.definedTerms ?? []){
            const k = dt.term.toLowerCase();
            if (!seenTerms.has(k)) {
                seenTerms.add(k);
                glossaryList.push(dt);
            }
        }
    }
    const enrichedChunks = chunks.map((chunk)=>{
        const parent = chunk.parentSectionId ? sectionById.get(chunk.parentSectionId) : undefined;
        if (!parent) return chunk;
        const inheritedDomains = parent.domains.slice(0, 6);
        const inheritedEntities = (parent.entities ?? []).map((e)=>e.name).filter(Boolean).slice(0, 12);
        // Auto-bind any document-wide defined terms referenced inside this child chunk
        const lowerChunk = chunk.text.toLowerCase();
        const matchedGlossary = glossaryList.filter((dt)=>dt.term.length >= 2 && (chunk.text.includes(dt.term) || lowerChunk.includes(dt.term.toLowerCase()))).slice(0, 5);
        const boundDefinitions = matchedGlossary.map((dt)=>dt.term);
        const claimsHint = parent.keyClaimsOrEvents && parent.keyClaimsOrEvents.length > 0 ? `نکات کلیدی: ${parent.keyClaimsOrEvents.slice(0, 3).join("؛ ")}` : "";
        const defHint = matchedGlossary.length > 0 ? `تعاریف مرتبط: ${matchedGlossary.map((d)=>`${d.term} (${d.definition.slice(0, 90)})`).join(" · ")}` : "";
        const composedContext = [
            parent.sectionSummary || `${documentTitle} · ${parent.title}`,
            claimsHint,
            defHint
        ].filter(Boolean).join(" | ").slice(0, 780);
        return {
            ...chunk,
            // Guarantee verbatim raw text is NEVER touched
            llmContext: composedContext,
            inheritedDomains: inheritedDomains.length > 0 ? inheritedDomains : undefined,
            inheritedEntities: inheritedEntities.length > 0 ? inheritedEntities : undefined,
            boundDefinitions: boundDefinitions.length > 0 ? boundDefinitions : undefined
        };
    });
    const sortedIso = Array.from(new Set(isoDates)).sort();
    const sortedJalali = Array.from(new Set(jalaliDates)).sort();
    const timelineSummary = sortedIso.length > 0 || sortedJalali.length > 0 ? {
        earliestIso: sortedIso[0],
        latestIso: sortedIso[sortedIso.length - 1],
        jalaliSpan: sortedJalali.length > 1 ? `${sortedJalali[0]} تا ${sortedJalali[sortedJalali.length - 1]}` : sortedJalali[0]
    } : undefined;
    const llmCount = sections.filter((s)=>s.extractionSource === "llm").length;
    const extractionStatus = sections.length > 0 && llmCount === sections.length ? "complete" : llmCount > 0 ? "partial" : "fallback";
    const finalDomains = domainSet.size > 0 ? Array.from(domainSet).slice(0, 12) : [
        "general"
    ];
    return {
        chunks: enrichedChunks,
        domains: finalDomains,
        timelineSummary,
        sectionCount: sections.length,
        entityCount: entityNameSet.size,
        glossaryCount: glossaryList.length,
        sensitivitySummary: Array.from(sensitivitySet),
        extractionStatus,
        primaryJalaliDate: sortedJalali[0],
        primaryIsoDate: sortedIso[0]
    };
}
}),
"[project]/lib/persian-rag/unified-chunker.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "UNIFIED_CHUNKING_POLICY_VERSION",
    ()=>UNIFIED_CHUNKING_POLICY_VERSION,
    "chunkDocumentUnified",
    ()=>chunkDocumentUnified,
    "parseAndStitchLayoutBlocks",
    ()=>parseAndStitchLayoutBlocks
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/embedder.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/structure-chunker.ts [app-route] (ecmascript)");
;
;
const UNIFIED_CHUNKING_POLICY_VERSION = "unified-v4-adaptive-hierarchical";
const PAGE_MARKER_RE = /^#{1,3}\s+(?:صفحه|Page)\s+([۰-۹0-9٠-٩]+)(?:\s*\([^)]*\))?\s*$/i;
const MARKDOWN_HEADING_RE = /^(#{1,4})\s+(.+)$/;
const FENCED_CODE_RE = /^(`{3,}|~{3,})/;
// Universal Persian & English structural + narrative headings
const PERSIAN_UNIVERSAL_HEADER_RE = /^(?:ماده\s+واحده(?:[\s:–—-].{0,80})?|(?:ماده|تبصره|بند|فصل|بخش|پرده|صحنه|اپیزود|قسمت|جدول|پیوست|الحاقیه|اصلاحیه|متمم|شیت|صفحه)\s+(?:[۰-۹0-9٠-٩]+(?:[./-][۰-۹0-9٠-٩]+)?|اول|دوم|سوم|چهارم|پنجم|ششم|هفتم|هشتم|نهم|دهم|واحده|پایانی|آخر|[الفبپتثجچحخدذرزسشصضطظعغفقکگلمنوهی](?=\s*[:–—\-\)\.]|\s*$))(?:[\s:–—-].{0,85})?|(?:ماده|تبصره|بند|فصل|بخش|پرده|صحنه|جدول|پیوست|الحاقیه|اصلاحیه|متمم|مقدمه|پیشگفتار|موخره|خلاصه)\s*[:–—-]\s*.{1,80}|(?:مقدمه|پیشگفتار|موخره|نتیجه‌گیری|خاتمه|نتایج آزمایش|شرح حال|شرح عمل|یافته‌های|گزارش پاتولوژی|گزارش سونوگرافی|گزارش رادیولوژی|گزارش MRI|گزارش CT|تشخیص|نسخه دارویی|سیر بیماری|خلاصه پرونده|ترازنامه|صورت سود و زیان|صورت جریان وجوه نقد|یادداشت توضیحی|یادداشت‌های توضیحی|تراز آزمایشی|صورت‌وضعیت|صورت وضعیت|خلاصه مالی|سند حسابداری|فاکتور فروش)(?:\s+[^\n.!؟]{1,70})?:?)$/;
const ENGLISH_UNIVERSAL_HEADER_RE = /^(?:(?:Article|Clause|Section|Appendix|Schedule|Annex|Part|Chapter|Act|Scene|Episode|Note|Table)\s+(?:[0-9]+(?:\.[0-9]+)*|[IVXLCDM]+|[A-Z]|One|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten)(?:\s*[:–—.-]\s*.{0,80})?|(?:Prologue|Epilogue|Introduction|Conclusion|Abstract|References|Balance Sheet|Income Statement|Cash Flow Statement|Financial Highlights|Pathology Report|Clinical Summary|Laboratory Results|Lab Results|Operative Note|Discharge Summary|Medication List|Executive Summary)(?:\s*[:–—-]\s*[^\n.!?]{0,60})?:?)$/i;
function parsePageNumberDigits(raw) {
    const ascii = raw.replace(/[۰-۹]/g, (d)=>String(d.charCodeAt(0) - 0x06f0)).replace(/[٠-٩]/g, (d)=>String(d.charCodeAt(0) - 0x0660));
    const num = Number(ascii);
    return Number.isFinite(num) && num > 0 ? Math.floor(num) : undefined;
}
function isUniversalStructuralHeader(trimmed) {
    if (trimmed.length === 0 || trimmed.length > 112) return false;
    if (/[.!؟?]$/.test(trimmed)) return false;
    if (trimmed.startsWith("|")) return false;
    return PERSIAN_UNIVERSAL_HEADER_RE.test(trimmed) || ENGLISH_UNIVERSAL_HEADER_RE.test(trimmed);
}
function isMarkdownTableLine(line) {
    const trimmed = line.trim();
    return trimmed.startsWith("|") && (trimmed.match(/\|/g)?.length ?? 0) >= 2;
}
function isTableDividerLine(line) {
    return /^\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)+\|?$/.test(line.trim());
}
function countMarkdownCols(line) {
    const trimmed = line.trim().replace(/^\|/, "").replace(/\|$/, "");
    return trimmed.split("|").length;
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
function detectDelimitedTableAt(lines, startIdx) {
    const first = lines[startIdx]?.raw.trim() ?? "";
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
            const candidate = lines[end].raw.trim();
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
function annotateLinesWithPages(rawText) {
    const rawLines = rawText.split(/\r?\n/);
    const annotated = [];
    let currentPage;
    for(let i = 0; i < rawLines.length; i += 1){
        const line = rawLines[i];
        const trimmed = line.trim();
        const pageMatch = trimmed.match(PAGE_MARKER_RE);
        if (pageMatch) {
            currentPage = parsePageNumberDigits(pageMatch[1]) ?? currentPage;
        }
        annotated.push({
            raw: line,
            originalLineNumber: i + 1,
            pageNumber: currentPage
        });
    }
    return annotated;
}
function parseAndStitchLayoutBlocks(rawText) {
    const lines = annotateLinesWithPages(rawText);
    const rawBlocks = [];
    let i = 0;
    while(i < lines.length){
        const cur = lines[i];
        const trimmed = cur.raw.trim();
        if (!trimmed) {
            i += 1;
            continue;
        }
        if (PAGE_MARKER_RE.test(trimmed)) {
            rawBlocks.push({
                kind: "heading",
                headingLevel: 2,
                text: cur.raw,
                startLine: cur.originalLineNumber,
                endLine: cur.originalLineNumber,
                pageStart: cur.pageNumber,
                pageEnd: cur.pageNumber,
                isPageMarker: true
            });
            i += 1;
            continue;
        }
        const fenceMatch = trimmed.match(FENCED_CODE_RE);
        if (fenceMatch) {
            const fenceToken = fenceMatch[1][0];
            const start = i;
            const codeLines = [
                cur.raw
            ];
            i += 1;
            while(i < lines.length){
                codeLines.push(lines[i].raw);
                if (lines[i].raw.trim().startsWith(fenceToken.repeat(3))) {
                    i += 1;
                    break;
                }
                i += 1;
            }
            const last = lines[Math.min(i - 1, lines.length - 1)];
            rawBlocks.push({
                kind: "code",
                text: codeLines.join("\n"),
                startLine: lines[start].originalLineNumber,
                endLine: last.originalLineNumber,
                pageStart: lines[start].pageNumber,
                pageEnd: last.pageNumber
            });
            continue;
        }
        const mdHeading = trimmed.match(MARKDOWN_HEADING_RE);
        if (mdHeading) {
            rawBlocks.push({
                kind: "heading",
                headingLevel: mdHeading[1].length,
                text: cur.raw,
                startLine: cur.originalLineNumber,
                endLine: cur.originalLineNumber,
                pageStart: cur.pageNumber,
                pageEnd: cur.pageNumber
            });
            i += 1;
            continue;
        }
        if (isMarkdownTableLine(cur.raw)) {
            const start = i;
            const tableLines = [];
            while(i < lines.length && isMarkdownTableLine(lines[i].raw)){
                tableLines.push(lines[i].raw);
                i += 1;
            }
            const last = lines[i - 1];
            rawBlocks.push({
                kind: "table",
                tableDelimiter: "markdown",
                text: tableLines.join("\n"),
                startLine: lines[start].originalLineNumber,
                endLine: last.originalLineNumber,
                pageStart: lines[start].pageNumber,
                pageEnd: last.pageNumber
            });
            continue;
        }
        const delimited = detectDelimitedTableAt(lines, i);
        if (delimited) {
            const start = i;
            const tableLines = lines.slice(start, delimited.endIdx).map((l)=>l.raw);
            const last = lines[delimited.endIdx - 1];
            rawBlocks.push({
                kind: "table",
                tableDelimiter: delimited.delimiter,
                text: tableLines.join("\n"),
                startLine: lines[start].originalLineNumber,
                endLine: last.originalLineNumber,
                pageStart: lines[start].pageNumber,
                pageEnd: last.pageNumber
            });
            i = delimited.endIdx;
            continue;
        }
        if (isUniversalStructuralHeader(trimmed)) {
            rawBlocks.push({
                kind: "heading",
                headingLevel: 2,
                text: cur.raw,
                startLine: cur.originalLineNumber,
                endLine: cur.originalLineNumber,
                pageStart: cur.pageNumber,
                pageEnd: cur.pageNumber
            });
            i += 1;
            continue;
        }
        const start = i;
        const paraLines = [];
        while(i < lines.length){
            const lineObj = lines[i];
            const t = lineObj.raw.trim();
            if (!t) break;
            if (i > start && (PAGE_MARKER_RE.test(t) || MARKDOWN_HEADING_RE.test(t) || FENCED_CODE_RE.test(t) || isMarkdownTableLine(lineObj.raw) || detectDelimitedTableAt(lines, i) || isUniversalStructuralHeader(t))) {
                break;
            }
            paraLines.push(lineObj.raw);
            i += 1;
        }
        const last = lines[i - 1];
        rawBlocks.push({
            kind: "paragraph",
            text: paraLines.join("\n"),
            startLine: lines[start].originalLineNumber,
            endLine: last.originalLineNumber,
            pageStart: lines[start].pageNumber,
            pageEnd: last.pageNumber
        });
    }
    // Stitch cross-page continuations interrupted only by a `## صفحه N` marker
    const stitched = [];
    let stitchedPageBreaks = 0;
    for(let idx = 0; idx < rawBlocks.length; idx += 1){
        const block = rawBlocks[idx];
        if (block.isPageMarker) {
            const prev = stitched[stitched.length - 1];
            const next = rawBlocks[idx + 1];
            // Case A: Table continued across page break with compatible column count
            if (prev && next && prev.kind === "table" && next.kind === "table" && prev.tableDelimiter === "markdown" && next.tableDelimiter === "markdown") {
                const prevRows = prev.text.split("\n");
                const nextRows = next.text.split("\n");
                const prevCols = countMarkdownCols(prevRows[0] ?? "");
                const nextCols = countMarkdownCols(nextRows[0] ?? "");
                if (Math.abs(prevCols - nextCols) <= 1) {
                    // Drop duplicate repeated header + divider on continuation page if identical
                    let skipNextRows = 0;
                    if (nextRows.length >= 2 && prevRows[0]?.trim() === nextRows[0]?.trim() && isTableDividerLine(nextRows[1] ?? "")) {
                        skipNextRows = 2;
                    } else if (nextRows.length >= 1 && prevRows[0]?.trim() === nextRows[0]?.trim()) {
                        skipNextRows = 1;
                    }
                    const continuationRows = nextRows.slice(skipNextRows);
                    if (continuationRows.length > 0) {
                        prev.text = `${prev.text}\n${continuationRows.join("\n")}`;
                        prev.endLine = next.endLine;
                        prev.pageEnd = next.pageEnd ?? prev.pageEnd;
                        stitchedPageBreaks += 1;
                        idx += 1; // consume `next`
                        continue;
                    }
                }
            }
            // Case B: Mid-sentence paragraph continued directly onto next page
            if (prev && next && prev.kind === "paragraph" && next.kind === "paragraph" && !/[.!؟?:؛»"'\])]\s*$/.test(prev.text.trim())) {
                prev.text = `${prev.text}\n${next.text}`;
                prev.endLine = next.endLine;
                prev.pageEnd = next.pageEnd ?? prev.pageEnd;
                stitchedPageBreaks += 1;
                idx += 1; // consume `next`
                continue;
            }
            // Keep page marker only if the document has no other non-page headings right after it
            if (next && next.kind === "heading" && !next.isPageMarker) {
                continue;
            }
        }
        stitched.push({
            kind: block.kind,
            headingLevel: block.headingLevel,
            text: block.text,
            startLine: block.startLine,
            endLine: block.endLine,
            pageStart: block.pageStart,
            pageEnd: block.pageEnd,
            tableDelimiter: block.tableDelimiter
        });
    }
    return {
        blocks: stitched,
        stitchedPageBreaks
    };
}
function lexicalSimilarity(a, b) {
    const tokA = new Set((a.match(/[\p{L}\p{N}]{2,}/gu) ?? []).map((t)=>t.toLowerCase()));
    const tokB = new Set((b.match(/[\p{L}\p{N}]{2,}/gu) ?? []).map((t)=>t.toLowerCase()));
    if (tokA.size === 0 || tokB.size === 0) return 0;
    let inter = 0;
    for (const t of tokA){
        if (tokB.has(t)) inter += 1;
    }
    return inter / Math.sqrt(tokA.size * tokB.size);
}
/**
 * Splits a sequence of body blocks exceeding `parentMaxTokens` at the strongest
 * semantic-similarity valley (vector cosine if embeddings are provided, otherwise
 * lexical discourse shift) within `[0.45 * parentMaxTokens, parentMaxTokens]`.
 */ function splitOversizedParagraphBlocks(blocks, parentMaxTokens) {
    const out = [];
    const maxSingleBlockTokens = Math.max(360, Math.floor(parentMaxTokens * 1.15));
    const subBlockTarget = Math.max(220, Math.floor(parentMaxTokens * 0.42));
    for (const block of blocks){
        if (block.kind !== "paragraph" || (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["estimateMultilingualTokens"])(block.text) <= maxSingleBlockTokens) {
            out.push(block);
            continue;
        }
        const sentences = block.text.split(/(?<=[.!؟?؛\n])\s+/).map((s)=>s.trim()).filter(Boolean);
        if (sentences.length <= 1) {
            out.push(block);
            continue;
        }
        let acc = [];
        let accTokens = 0;
        for (const sentence of sentences){
            const sTokens = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["estimateMultilingualTokens"])(sentence);
            if (acc.length > 0 && accTokens + sTokens > subBlockTarget) {
                out.push({
                    ...block,
                    text: acc.join(" ")
                });
                acc = [
                    sentence
                ];
                accTokens = sTokens;
            } else {
                acc.push(sentence);
                accTokens += sTokens;
            }
        }
        if (acc.length > 0) {
            out.push({
                ...block,
                text: acc.join(" ")
            });
        }
    }
    return out;
}
async function partitionBlocksBySemanticValleys(rawBlocks, parentMaxTokens, enableSemanticSplit, embedParagraphs) {
    const blocks = splitOversizedParagraphBlocks(rawBlocks, parentMaxTokens);
    const totalTokens = blocks.reduce((acc, b)=>acc + (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["estimateMultilingualTokens"])(b.text), 0);
    if (blocks.length <= 1 || totalTokens <= parentMaxTokens) {
        return {
            groups: blocks.length > 0 ? [
                blocks
            ] : [],
            semanticSplits: 0
        };
    }
    let pairSims = [];
    if (enableSemanticSplit && blocks.length >= 3) {
        let vectors = null;
        if (embedParagraphs && blocks.length <= 96) {
            try {
                vectors = await embedParagraphs(blocks.map((b)=>b.text.slice(0, 1200)));
            } catch  {
                vectors = null;
            }
        }
        for(let i = 0; i < blocks.length - 1; i += 1){
            if (vectors && vectors.length === blocks.length) {
                pairSims.push((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["cosineSimilarity"])(vectors[i], vectors[i + 1]));
            } else {
                pairSims.push(lexicalSimilarity(blocks[i].text, blocks[i + 1].text));
            }
        }
    } else {
        pairSims = blocks.slice(0, -1).map(()=>0.5);
    }
    const groups = [];
    let cursor = 0;
    let semanticSplits = 0;
    const minWindowTokens = Math.max(180, Math.floor(parentMaxTokens * 0.45));
    while(cursor < blocks.length){
        let accTokens = 0;
        let maxReach = cursor;
        while(maxReach < blocks.length){
            const bTokens = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["estimateMultilingualTokens"])(blocks[maxReach].text);
            if (maxReach > cursor && accTokens + bTokens > parentMaxTokens) {
                break;
            }
            accTokens += bTokens;
            maxReach += 1;
        }
        if (maxReach >= blocks.length) {
            groups.push(blocks.slice(cursor));
            break;
        }
        // Find deepest semantic valley inside [cursor..maxReach-1] once past minWindowTokens
        let bestSplitIdx = maxReach;
        let lowestSim = Number.POSITIVE_INFINITY;
        let runningTokens = 0;
        for(let k = cursor; k < maxReach; k += 1){
            runningTokens += (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["estimateMultilingualTokens"])(blocks[k].text);
            if (runningTokens >= minWindowTokens && k < blocks.length - 1) {
                const sim = pairSims[k] ?? 0.5;
                if (sim < lowestSim) {
                    lowestSim = sim;
                    bestSplitIdx = k + 1;
                }
            }
        }
        if (bestSplitIdx > cursor && bestSplitIdx < maxReach) {
            semanticSplits += 1;
        } else {
            bestSplitIdx = Math.max(cursor + 1, maxReach);
        }
        groups.push(blocks.slice(cursor, bestSplitIdx));
        cursor = bestSplitIdx;
    }
    return {
        groups,
        semanticSplits
    };
}
function buildPageLabel(startLine, endLine, pageStart, pageEnd) {
    const linePart = startLine === endLine ? `خط ${startLine}` : `خطوط ${startLine} تا ${endLine}`;
    if (pageStart && pageEnd && pageEnd !== pageStart) {
        return `صفحات ${pageStart} تا ${pageEnd} · ${linePart}`;
    }
    if (pageStart) {
        return `صفحه ${pageStart} · ${linePart}`;
    }
    return linePart;
}
async function chunkDocumentUnified(rawText, options) {
    if (!rawText || !rawText.trim()) {
        return {
            sections: [],
            chunks: [],
            policyVersion: UNIFIED_CHUNKING_POLICY_VERSION,
            stitchedPageBreaks: 0,
            semanticSplitsCount: 0
        };
    }
    const parentMaxTokens = Math.max(400, Math.min(4000, options.parentMaxTokens ?? 1400));
    const childMaxTokens = Math.max(160, Math.min(1000, Math.floor(parentMaxTokens * 0.65), options.childMaxTokens ?? 340));
    const overlapRatio = Math.min(0.2, Math.max(0.08, options.overlapRatio ?? 0.12));
    const minChunkChars = options.minChunkChars ?? 24;
    const enableSemanticSplit = options.enableSemanticBoundarySplit !== false;
    const docTitle = options.documentTitle?.trim() || "متن سند";
    const { blocks, stitchedPageBreaks } = parseAndStitchLayoutBlocks(rawText);
    const totalTokens = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["estimateMultilingualTokens"])(rawText);
    // Fast-path natural collapse for short documents (notes, FAQs, short stories)
    const shortCollapseCeiling = Math.max(400, childMaxTokens);
    if (totalTokens <= shortCollapseCeiling) {
        const trimmed = rawText.trim();
        const linesCount = Math.max(1, trimmed.split(/\r?\n/).length);
        const firstBlock = blocks[0];
        const lastBlock = blocks[blocks.length - 1];
        const hasTable = blocks.some((b)=>b.kind === "table");
        const sectionTitle = firstBlock?.kind === "heading" ? firstBlock.text.replace(/^#{1,4}\s+/, "").trim() || docTitle : docTitle;
        const headingPath = sectionTitle === docTitle ? docTitle : `${docTitle} > ${sectionTitle}`;
        const pageStart = firstBlock?.pageStart;
        const pageEnd = lastBlock?.pageEnd ?? pageStart;
        const crossRefs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractCrossReferences"])(trimmed);
        const sectionId = `${options.documentId}-sec-1`;
        const chunkId = `${options.documentId}-ch-1`;
        const childChunk = {
            id: chunkId,
            position: 0,
            parentSectionId: sectionId,
            section: sectionTitle,
            headingPath,
            pageLabel: buildPageLabel(1, linesCount, pageStart, pageEnd),
            startLine: 1,
            endLine: linesCount,
            pageStart,
            pageEnd,
            isTable: hasTable,
            crossReferences: crossRefs.length > 0 ? crossRefs : undefined,
            text: trimmed
        };
        const parentSection = {
            id: sectionId,
            documentId: options.documentId,
            position: 0,
            title: sectionTitle,
            headingPath,
            text: trimmed,
            startLine: 1,
            endLine: linesCount,
            pageStart,
            pageEnd,
            childChunkIds: [
                chunkId
            ],
            isTableSection: hasTable,
            tokenEstimate: totalTokens,
            domains: [
                "general"
            ],
            sectionSummary: `${docTitle} · ${sectionTitle}`,
            crossReferences: crossRefs.length > 0 ? crossRefs : undefined,
            extractionSource: "deterministic_fallback"
        };
        return {
            sections: [
                parentSection
            ],
            chunks: [
                childChunk
            ],
            policyVersion: UNIFIED_CHUNKING_POLICY_VERSION,
            stitchedPageBreaks,
            semanticSplitsCount: 0
        };
    }
    const headingStack = [];
    const segments = [];
    const getHeadingPath = ()=>headingStack.length === 0 ? docTitle : [
            docTitle,
            ...headingStack.map((h)=>h.label)
        ].join(" > ");
    const getSectionTitle = ()=>headingStack.length > 0 ? headingStack[headingStack.length - 1].label : docTitle;
    let activeSegment = {
        title: docTitle,
        headingPath: docTitle,
        headingPrefixText: "",
        bodyBlocks: []
    };
    for (const block of blocks){
        if (block.kind === "heading") {
            if (activeSegment.bodyBlocks.length > 0) {
                segments.push(activeSegment);
                activeSegment = {
                    title: getSectionTitle(),
                    headingPath: getHeadingPath(),
                    headingPrefixText: "",
                    bodyBlocks: []
                };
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
            activeSegment.title = getSectionTitle();
            activeSegment.headingPath = getHeadingPath();
            activeSegment.headingPrefixText = activeSegment.headingPrefixText ? `${activeSegment.headingPrefixText}\n${block.text}` : block.text;
            activeSegment.headingStartLine = activeSegment.headingStartLine ?? block.startLine;
            activeSegment.headingPageStart = activeSegment.headingPageStart ?? block.pageStart;
            continue;
        }
        activeSegment.bodyBlocks.push(block);
    }
    if (activeSegment.bodyBlocks.length > 0 || activeSegment.headingPrefixText) {
        segments.push(activeSegment);
    }
    const draftParents = [];
    let semanticSplitsCount = 0;
    for (const seg of segments){
        if (seg.bodyBlocks.length === 0) {
            if (seg.headingPrefixText.trim()) {
                draftParents.push({
                    title: seg.title,
                    headingPath: seg.headingPath,
                    text: seg.headingPrefixText.trim(),
                    startLine: seg.headingStartLine ?? 1,
                    endLine: seg.headingStartLine ?? 1,
                    pageStart: seg.headingPageStart,
                    pageEnd: seg.headingPageStart,
                    isTableSection: false
                });
            }
            continue;
        }
        const prefixTokens = seg.headingPrefixText ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["estimateMultilingualTokens"])(seg.headingPrefixText) : 0;
        const effectiveBudget = Math.max(360, parentMaxTokens - Math.min(180, prefixTokens));
        const { groups, semanticSplits } = await partitionBlocksBySemanticValleys(seg.bodyBlocks, effectiveBudget, enableSemanticSplit, options.embedParagraphs);
        semanticSplitsCount += semanticSplits;
        groups.forEach((grp, gIdx)=>{
            const bodyText = grp.map((b)=>b.text).join("\n\n").trim();
            const fullText = gIdx === 0 && seg.headingPrefixText ? `${seg.headingPrefixText}\n\n${bodyText}`.trim() : bodyText;
            const firstB = grp[0];
            const lastB = grp[grp.length - 1];
            const startLine = gIdx === 0 && seg.headingStartLine ? seg.headingStartLine : firstB.startLine;
            const endLine = lastB.endLine;
            const pageStart = gIdx === 0 && seg.headingPageStart ? seg.headingPageStart : firstB.pageStart;
            const pageEnd = lastB.pageEnd ?? firstB.pageEnd ?? pageStart;
            const isTableSection = grp.some((b)=>b.kind === "table");
            const partLabel = groups.length > 1 ? `${seg.title} (بخش ${gIdx + 1} از ${groups.length})` : seg.title;
            draftParents.push({
                title: partLabel,
                headingPath: groups.length > 1 ? `${seg.headingPath} · بخش ${gIdx + 1}` : seg.headingPath,
                text: fullText,
                startLine,
                endLine,
                pageStart,
                pageEnd,
                isTableSection
            });
        });
    }
    // Merge adjacent tiny non-table parent sections (< 120 tokens) sharing compatible boundaries
    const compactParents = [];
    for (const p of draftParents){
        const prev = compactParents[compactParents.length - 1];
        if (prev && !prev.isTableSection && !p.isTableSection && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["estimateMultilingualTokens"])(p.text) < 110 && (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["estimateMultilingualTokens"])(`${prev.text}\n\n${p.text}`) <= parentMaxTokens) {
            prev.text = `${prev.text}\n\n${p.text}`;
            prev.endLine = p.endLine;
            prev.pageEnd = p.pageEnd ?? prev.pageEnd;
        } else {
            compactParents.push({
                ...p
            });
        }
    }
    // Subdivide each Parent Section into retrieval-optimal Child Chunks
    const sections = [];
    const chunks = [];
    let globalChunkPos = 0;
    for(let sIdx = 0; sIdx < compactParents.length; sIdx += 1){
        const parent = compactParents[sIdx];
        const sectionId = `${options.documentId}-sec-${sIdx + 1}`;
        const parentTokens = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["estimateMultilingualTokens"])(parent.text);
        const parentCrossRefs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractCrossReferences"])(parent.text);
        const childIds = [];
        // Keep compact parent as 1 child without unnecessary splitting
        if (parentTokens <= Math.round(childMaxTokens * 1.15)) {
            const chunkId = `${options.documentId}-ch-${globalChunkPos + 1}`;
            childIds.push(chunkId);
            chunks.push({
                id: chunkId,
                position: globalChunkPos,
                parentSectionId: sectionId,
                section: parent.title,
                headingPath: parent.headingPath,
                pageLabel: buildPageLabel(parent.startLine, parent.endLine, parent.pageStart, parent.pageEnd),
                startLine: parent.startLine,
                endLine: parent.endLine,
                pageStart: parent.pageStart,
                pageEnd: parent.pageEnd,
                isTable: parent.isTableSection,
                crossReferences: parentCrossRefs.length > 0 ? parentCrossRefs : undefined,
                text: parent.text
            });
            globalChunkPos += 1;
        } else {
            // Reuse battle-tested zero-norm structure/table/sentence splitter within this parent span
            const subChunks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$structure$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["chunkPersianDocument"])(parent.text, {
                documentId: `${options.documentId}-s${sIdx + 1}`,
                documentTitle: parent.title,
                maxTokens: childMaxTokens,
                overlapRatio,
                minChunkChars
            });
            const parentLineCount = Math.max(1, parent.text.split("\n").length);
            const parentLineSpan = Math.max(0, parent.endLine - parent.startLine);
            for (const sub of subChunks){
                const chunkId = `${options.documentId}-ch-${globalChunkPos + 1}`;
                childIds.push(chunkId);
                const relStartRatio = Math.max(0, Math.min(1, ((sub.startLine ?? 1) - 1) / Math.max(1, parentLineCount - 1)));
                const relEndRatio = Math.max(relStartRatio, Math.min(1, ((sub.endLine ?? parentLineCount) - 1) / Math.max(1, parentLineCount - 1)));
                const mappedStartLine = parent.startLine + Math.round(relStartRatio * parentLineSpan);
                const mappedEndLine = Math.max(mappedStartLine, Math.min(parent.endLine, parent.startLine + Math.round(relEndRatio * parentLineSpan)));
                let mappedPageStart = parent.pageStart;
                let mappedPageEnd = parent.pageEnd;
                if (parent.pageStart !== undefined && parent.pageEnd !== undefined && parent.pageEnd > parent.pageStart) {
                    const pageSpan = parent.pageEnd - parent.pageStart;
                    mappedPageStart = parent.pageStart + Math.floor(relStartRatio * pageSpan);
                    mappedPageEnd = Math.max(mappedPageStart, Math.min(parent.pageEnd, parent.pageStart + Math.round(relEndRatio * pageSpan)));
                }
                const subCrossRefs = sub.crossReferences && sub.crossReferences.length > 0 ? sub.crossReferences : undefined;
                chunks.push({
                    id: chunkId,
                    position: globalChunkPos,
                    parentSectionId: sectionId,
                    section: parent.title,
                    headingPath: parent.headingPath,
                    pageLabel: buildPageLabel(mappedStartLine, mappedEndLine, mappedPageStart, mappedPageEnd),
                    startLine: mappedStartLine,
                    endLine: mappedEndLine,
                    pageStart: mappedPageStart,
                    pageEnd: mappedPageEnd,
                    isTable: sub.isTable ?? parent.isTableSection,
                    crossReferences: subCrossRefs,
                    text: sub.text
                });
                globalChunkPos += 1;
            }
        }
        sections.push({
            id: sectionId,
            documentId: options.documentId,
            position: sIdx,
            title: parent.title,
            headingPath: parent.headingPath,
            text: parent.text,
            startLine: parent.startLine,
            endLine: parent.endLine,
            pageStart: parent.pageStart,
            pageEnd: parent.pageEnd,
            childChunkIds: childIds,
            isTableSection: parent.isTableSection,
            tokenEstimate: parentTokens,
            domains: [
                "general"
            ],
            sectionSummary: `${docTitle} · ${parent.title}`,
            crossReferences: parentCrossRefs.length > 0 ? parentCrossRefs : undefined,
            extractionSource: "deterministic_fallback"
        });
    }
    return {
        sections,
        chunks,
        policyVersion: UNIFIED_CHUNKING_POLICY_VERSION,
        stitchedPageBreaks,
        semanticSplitsCount
    };
}
}),
"[project]/app/api/rag/ingest/route.ts [app-route] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "POST",
    ()=>POST
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/server.js [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/directory-tree.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/global-library/policy-engine.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$binary$2d$parser$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/binary-parser.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$config$2d$sanitizer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/config-sanitizer.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/embedder.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/fact-math-engine.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$lifecycle$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__ = __turbopack_context__.i("[project]/lib/persian-rag/index-lifecycle.ts [app-route] (ecmascript) <locals>");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/index-state.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/llm-client.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$triage$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/persian-triage.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$schema$2d$extractor$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/schema-extractor.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$unified$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/persian-rag/unified-chunker.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/security.ts [app-route] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/server-security.ts [app-route] (ecmascript)");
;
;
;
;
;
;
;
;
;
;
;
;
;
;
const VALID_FORMATS = [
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
function isCloudEmbeddingIndex(index) {
    if (!index) return false;
    if (index.runnerKind === "gemini") return true;
    if (index.runnerKind === "openai_compatible" && index.baseUrl && !/^https?:\/\/(?:localhost|127\.0\.0\.1|\[::1\])/i.test(index.baseUrl)) {
        return true;
    }
    return false;
}
function maybeRedactForCloudEmbed(text, ragConfig, isCloudIndex) {
    if (!isCloudIndex || ragConfig.privacyCloudGate !== "redact_before_cloud") {
        return text;
    }
    const flags = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$schema$2d$extractor$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["detectSensitivityFlags"])(text);
    if (flags.includes("phi") || flags.includes("pii")) {
        return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$schema$2d$extractor$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["redactSensitiveIdentifiersForCloud"])(text);
    }
    return text;
}
function reconstructRawTextFromDocument(doc) {
    if (doc.sections && doc.sections.length > 0) {
        return [
            ...doc.sections
        ].sort((a, b)=>a.position - b.position).map((s)=>s.text).filter(Boolean).join("\n\n");
    }
    return [
        ...doc.chunks
    ].sort((a, b)=>(a.position ?? 0) - (b.position ?? 0)).map((c)=>c.text).filter(Boolean).join("\n\n");
}
async function runUnifiedIngestPipeline(params) {
    const { docId, title, format, workingText, sizeBytes, contentSha256, folderId, folderPath, supersedesDocId, parseStrategy, triage, usedVlm, preExtractedTables, ragConfig, airGapped, isGlobal } = params;
    const activeIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getActiveEmbeddingIndex"])(ragConfig);
    const cloudIndex = isCloudEmbeddingIndex(activeIndex);
    const temporal = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractTemporalInfo"])(`${title}\n${workingText.slice(0, 2500)}`);
    const documentCategory = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["inferDocumentCategory"])(title, workingText);
    const canVectorSplit = Boolean(activeIndex) && activeIndex.runnerKind !== "local_lexical_fallback" && !(airGapped && activeIndex.runnerKind === "gemini") && ragConfig.enableSemanticBoundarySplit !== false;
    const embedParagraphsCallback = canVectorSplit ? async (paragraphs)=>{
        const inputs = paragraphs.map((p)=>maybeRedactForCloudEmbed(p.slice(0, 1200), ragConfig, cloudIndex));
        const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["embedTexts"])(inputs, activeIndex, {
            mode: "document",
            airGapped,
            batchSize: 32,
            timeoutMs: 10_000
        });
        return res.ok && res.vectors.length === paragraphs.length ? res.vectors : null;
    } : undefined;
    const childMaxTokens = Math.min(ragConfig.childMaxTokens ?? 340, Math.floor((activeIndex?.maxTokens ?? 2048) * 0.45));
    const parentMaxTokens = Math.max(childMaxTokens + 200, ragConfig.parentMaxTokens ?? 1400);
    // 1. Unified Adaptive Hierarchical Chunking (Parent Sections + Child Chunks)
    const chunked = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$unified$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["chunkDocumentUnified"])(workingText, {
        documentId: docId,
        documentTitle: folderPath ? `${folderPath} / ${title}` : title,
        parentMaxTokens,
        childMaxTokens,
        overlapRatio: 0.12,
        enableSemanticBoundarySplit: ragConfig.enableSemanticBoundarySplit !== false,
        embedParagraphs: embedParagraphsCallback
    });
    // 2. Merge native binary tables (Excel/CSV/DOCX) with any Markdown tables inside prose/PDF/VLM
    const rawTables = preExtractedTables.length > 0 ? preExtractedTables.map((t)=>({
            ...t,
            jalaliDate: t.jalaliDate ?? temporal.jalaliDate,
            isoDate: t.isoDate ?? temporal.isoDate
        })) : (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractTablesFromMarkdown"])(workingText, docId, title, temporal);
    const shouldRunFullLlmExtraction = ragConfig.enableFullSchemaExtraction !== false && ragConfig.enableContextualChunking && ragConfig.profile !== "fast";
    // 3. Full LLM Schema Extraction on EVERY Parent Section (no 200-chunk ceiling)
    const sectionExtraction = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$schema$2d$extractor$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractAllSectionSchemas"])({
        documentTitle: folderPath ? `${title} (پوشه: ${folderPath})` : title,
        sections: chunked.sections,
        utilityLlm: ragConfig.utilityLlm,
        airGapped,
        enabled: shouldRunFullLlmExtraction,
        privacyCloudGate: ragConfig.privacyCloudGate ?? "warn"
    });
    // 4. Full LLM Schema Extraction on EVERY Extracted Table
    const tableExtraction = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$schema$2d$extractor$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractAllTableSchemas"])({
        documentTitle: folderPath ? `${title} (پوشه: ${folderPath})` : title,
        tables: rawTables,
        sections: sectionExtraction.sections,
        utilityLlm: ragConfig.utilityLlm,
        airGapped,
        enabled: shouldRunFullLlmExtraction,
        privacyCloudGate: ragConfig.privacyCloudGate ?? "warn"
    });
    const tables = tableExtraction.tables;
    // 5. Propagate Parent Metadata + Document Glossary to Child Chunks & Compute Rollup
    const rollup = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$schema$2d$extractor$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["applySectionMetadataToChildrenAndRollup"])({
        sections: sectionExtraction.sections,
        chunks: chunked.chunks,
        documentTitle: title
    });
    const extractedFacts = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$fact$2d$math$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractFactsFromDocument"])({
        documentId: docId,
        documentTitle: title,
        chunks: rollup.chunks,
        tables,
        temporal
    });
    const summary = sectionExtraction.sections[0]?.sectionSummary?.slice(0, 220) || workingText.replace(/\s+/g, " ").trim().slice(0, 180) || "سند نمایه‌سازی‌شده با موتور ساختارمحور یکپارچه";
    // 6. Vector Embedding on Enriched Child Chunks (respecting Privacy Cloud Gate)
    let finalChunks = rollup.chunks;
    let embeddedCount = 0;
    if (activeIndex && activeIndex.runnerKind !== "local_lexical_fallback" && finalChunks.length > 0) {
        const embedInputs = finalChunks.map((chunk)=>maybeRedactForCloudEmbed((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildChunkEmbeddingInput"])(chunk, title, undefined, folderPath), ragConfig, cloudIndex));
        const embedRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["embedTexts"])(embedInputs, activeIndex, {
            mode: "document",
            airGapped,
            batchSize: 32,
            timeoutMs: 14_000
        });
        if (embedRes.ok && embedRes.vectors.length === finalChunks.length) {
            finalChunks = finalChunks.map((c, idx)=>({
                    ...c,
                    embedding: embedRes.vectors[idx],
                    embeddingIndexId: activeIndex.id
                }));
            embeddedCount = finalChunks.length;
        }
    }
    const document = {
        id: docId,
        title,
        format,
        folderId,
        folderPath: folderPath || undefined,
        origin: isGlobal ? "global" : "workspace",
        originLabel: isGlobal ? "مخزن سراسری" : undefined,
        contentSha256,
        status: "ready",
        sizeBytes: Math.max(512, sizeBytes),
        updatedAt: "هم‌اکنون",
        summary,
        parseStrategy,
        chunkingPolicyVersion: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$unified$2d$chunker$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["UNIFIED_CHUNKING_POLICY_VERSION"],
        embeddingIndexId: embeddedCount > 0 ? activeIndex?.id : undefined,
        bidiWarning: !triage.passed && !usedVlm,
        triageScore: triage.score,
        jalaliDate: temporal.jalaliDate ?? rollup.primaryJalaliDate,
        isoDate: temporal.isoDate ?? rollup.primaryIsoDate,
        fiscalPeriod: temporal.fiscalPeriod,
        documentCategory,
        supersedesDocId,
        domains: rollup.domains,
        timelineSummary: rollup.timelineSummary,
        sectionCount: rollup.sectionCount,
        entityCount: rollup.entityCount,
        glossaryCount: rollup.glossaryCount,
        sensitivitySummary: rollup.sensitivitySummary.length > 0 ? rollup.sensitivitySummary : undefined,
        extractionStatus: rollup.extractionStatus,
        sections: sectionExtraction.sections,
        extractedTables: tables.length > 0 ? tables : undefined,
        extractedFacts: extractedFacts.length > 0 ? extractedFacts : undefined,
        chunks: finalChunks
    };
    return {
        document,
        triage,
        usedVlm,
        enrichedCount: sectionExtraction.llmExtractedCount,
        embeddedCount,
        tableCount: tables.length,
        factCount: extractedFacts.length,
        sectionCount: sectionExtraction.sections.length,
        llmSectionExtractedCount: sectionExtraction.llmExtractedCount,
        failedSectionIds: sectionExtraction.failedSectionIds,
        llmTableExtractedCount: tableExtraction.llmExtractedCount,
        stitchedPageBreaks: chunked.stitchedPageBreaks,
        semanticSplitsCount: chunked.semanticSplitsCount
    };
}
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
            bucket: "rag-ingest",
            limit: 30,
            windowMs: 60_000,
            callerUid: authCheck.caller?.uid
        });
        if (!rate.allowed) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "تعداد درخواست‌های نمایه‌سازی بیش از حد مجاز است؛ لحظاتی دیگر تلاش کنید."
            }, {
                status: 429,
                headers: {
                    "Retry-After": String(rate.retryAfterSec ?? 30)
                }
            });
        }
        const contentType = req.headers.get("content-type") ?? "";
        // Path 1: Multipart binary file upload (Excel, CSV, Word DOCX, PDF page-by-page, Image, Markdown)
        if (contentType.includes("multipart/form-data")) {
            const declaredLength = Number(req.headers.get("content-length") ?? "");
            if (Number.isFinite(declaredLength) && declaredLength > __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxUploadFileBytes + 2 * 1024 * 1024) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: "حجم کل درخواست بارگذاری بیش از سقف مجاز ۲۰ مگابایت است."
                }, {
                    status: 413
                });
            }
            const formData = await req.formData();
            const file = formData.get("file");
            if (!(file instanceof File)) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: "فایلی برای بارگذاری و پارس دریافت نشد."
                }, {
                    status: 400
                });
            }
            if (file.size > __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxUploadFileBytes) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: "حجم فایل بیش از سقف مجاز ۲۰ مگابایت است."
                }, {
                    status: 413
                });
            }
            const rawConfigStr = formData.get("ragConfig");
            let parsedRagConfig = undefined;
            if (typeof rawConfigStr === "string") {
                try {
                    parsedRagConfig = JSON.parse(rawConfigStr);
                } catch  {
                    parsedRagConfig = undefined;
                }
            }
            const ragConfig = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$config$2d$sanitizer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeRagConfig"])(parsedRagConfig);
            const airGapped = formData.get("airGapped") !== "false";
            const folderIdRaw = formData.get("folderId");
            const folderId = typeof folderIdRaw === "string" && folderIdRaw.trim() ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(folderIdRaw, 128) : null;
            const rawFoldersStr = formData.get("folders");
            let parsedFolders = undefined;
            if (typeof rawFoldersStr === "string") {
                try {
                    parsedFolders = JSON.parse(rawFoldersStr);
                } catch  {
                    parsedFolders = undefined;
                }
            }
            const folders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(parsedFolders, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]);
            const format = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$binary$2d$parser$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["inferFormatFromFileName"])(file.name, file.type);
            const title = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(formData.get("title") || file.name, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxTitleLength) || "سند بارگذاری‌شده";
            const rawQuota = formData.get("quotaLimitBytes");
            const parsedQuota = typeof rawQuota === "string" && rawQuota.trim() ? Number(rawQuota.trim()) : undefined;
            const quotaLimitBytes = typeof parsedQuota === "number" && Number.isFinite(parsedQuota) && parsedQuota > 0 ? parsedQuota : undefined;
            const isGlobal = formData.get("isGlobal") === "true";
            const policyFolderId = folderId && folders.length > 0 ? folderId : null;
            const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
                folderId: policyFolderId,
                folders: policyFolderId ? folders : [],
                existingDocuments: [],
                fileName: file.name,
                format,
                sizeBytes: file.size || 0,
                quotaLimitBytes
            });
            if (!policy.allowed) {
                const responseCode = !policyFolderId && policy.code === "GLOBAL_QUOTA_EXCEEDED" ? "QUOTA_EXCEEDED" : policy.code ?? "DIRECTORY_UPLOAD_DISABLED";
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: policy.reason ?? "بارگذاری فایل در این پوشه غیرفعال است.",
                    code: responseCode
                }, {
                    status: policy.status
                });
            }
            const resolvedFolderPath = policyFolderId ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderPath"])(policyFolderId, folders) || undefined : undefined;
            const supersedesRaw = formData.get("supersedesDocId");
            const supersedesDocId = typeof supersedesRaw === "string" && supersedesRaw.trim() ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(supersedesRaw, 128) : undefined;
            const docId = `doc-bin-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
            const arrayBuf = await file.arrayBuffer();
            const buffer = Buffer.from(arrayBuf);
            const contentSha256 = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["computeSha256Hex"])(new Uint8Array(arrayBuf));
            let parsed;
            try {
                parsed = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$binary$2d$parser$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["parseBinaryDocument"])({
                    fileName: file.name,
                    mimeType: file.type,
                    format,
                    buffer,
                    documentId: docId,
                    documentTitle: title,
                    visionParseLlm: ragConfig.visionParseLlm,
                    airGapped
                });
            } catch (parseErr) {
                const rawMsg = parseErr instanceof Error ? parseErr.message : "";
                const safeParseError = rawMsg && rawMsg.length <= 240 ? rawMsg : "استخراج ساختار و متن این فایل باینری ناموفق بود؛ لطفاً سلامت فایل را بررسی کنید.";
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: safeParseError,
                    code: "BINARY_PARSE_FAILED"
                }, {
                    status: 422
                });
            }
            const result = await runUnifiedIngestPipeline({
                docId,
                title,
                format: parsed.format,
                workingText: parsed.rawText,
                sizeBytes: file.size || buffer.byteLength,
                contentSha256,
                folderId,
                folderPath: resolvedFolderPath,
                supersedesDocId,
                parseStrategy: parsed.parseStrategy,
                triage: parsed.triage,
                usedVlm: parsed.usedVlm,
                preExtractedTables: parsed.tables,
                ragConfig,
                airGapped,
                isGlobal
            });
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ...result,
                pageCount: parsed.pageCount,
                vlmPageNumbers: parsed.vlmPageNumbers
            });
        }
        // Path 2: JSON ingest_document or reembed_workspace
        const parsedBody = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$server$2d$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["readBoundedJson"])(req, 18 * 1024 * 1024);
        if (!parsedBody.ok) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: parsedBody.error
            }, {
                status: parsedBody.status
            });
        }
        const body = parsedBody.data;
        const action = body.action === "reembed_workspace" ? "reembed_workspace" : body.action === "reindex_document" ? "reindex_document" : body.action === "retry_failed_sections" ? "retry_failed_sections" : "ingest_document";
        const airGapped = body.airGapped !== false;
        if (action === "reembed_workspace") {
            const docs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$config$2d$sanitizer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeSourceDocuments"])(body.documents);
            const targetIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$config$2d$sanitizer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeEmbeddingIndex"])(body.targetIndex);
            if (!targetIndex) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: "مشخصات ایندکس مقصد برای بازبرداری‌سازی نامعتبر است."
                }, {
                    status: 400
                });
            }
            const res = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$lifecycle$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__$3c$locals$3e$__["reembedDocumentsForIndex"])(docs, targetIndex, airGapped);
            const vectorTableSpec = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getVectorTableSpec"])(targetIndex);
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                ...res,
                vectorTableSpec
            }, {
                status: res.ok ? 200 : 422
            });
        }
        if (action === "reindex_document") {
            const sanitizedDocs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$config$2d$sanitizer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeSourceDocuments"])(body.document ? [
                body.document
            ] : []);
            const existingDoc = sanitizedDocs[0];
            if (!existingDoc) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: "سند معتبری برای بازنمایه‌سازی ارسال نشد."
                }, {
                    status: 400
                });
            }
            const ragConfig = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$config$2d$sanitizer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeRagConfig"])(body.ragConfig);
            const providedRaw = typeof body.rawText === "string" ? body.rawText.replace(/\u0000/g, "").slice(0, 2_000_000).trim() : "";
            const workingText = providedRaw || reconstructRawTextFromDocument(existingDoc);
            if (!workingText) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: "متن قابل استخراجی در این سند برای بازنمایه‌سازی وجود ندارد."
                }, {
                    status: 400
                });
            }
            const triage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$triage$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["triagePersianDocument"])(workingText, existingDoc.format);
            const contentSha256 = existingDoc.contentSha256 ?? await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["computeSha256Hex"])(workingText);
            const result = await runUnifiedIngestPipeline({
                docId: existingDoc.id,
                title: existingDoc.title,
                format: existingDoc.format,
                workingText,
                sizeBytes: existingDoc.sizeBytes || new TextEncoder().encode(workingText).length,
                contentSha256,
                folderId: existingDoc.folderId,
                folderPath: existingDoc.folderPath,
                supersedesDocId: existingDoc.supersedesDocId,
                parseStrategy: existingDoc.parseStrategy ?? triage.recommendedStrategy,
                triage,
                usedVlm: existingDoc.parseStrategy === "vlm_markdown",
                preExtractedTables: existingDoc.extractedTables ?? [],
                ragConfig,
                airGapped,
                isGlobal: existingDoc.origin === "global"
            });
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(result);
        }
        if (action === "retry_failed_sections") {
            const sanitizedDocs = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$config$2d$sanitizer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeSourceDocuments"])(body.document ? [
                body.document
            ] : []);
            const existingDoc = sanitizedDocs[0];
            if (!existingDoc || !existingDoc.sections || existingDoc.sections.length === 0) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: "سند دارای بخش‌های والد برای استخراج مجدد نیست."
                }, {
                    status: 400
                });
            }
            const ragConfig = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$config$2d$sanitizer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeRagConfig"])(body.ragConfig);
            const requestedIds = Array.isArray(body.sectionIds) ? body.sectionIds.filter((id)=>typeof id === "string" && id.trim().length > 0) : existingDoc.sections.filter((s)=>s.extractionSource !== "llm").map((s)=>s.id);
            const onlySectionIds = new Set(requestedIds);
            if (onlySectionIds.size === 0) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    document: existingDoc,
                    llmSectionExtractedCount: existingDoc.sections.filter((s)=>s.extractionSource === "llm").length,
                    failedSectionIds: [],
                    embeddedCount: 0
                });
            }
            const sectionExtraction = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$schema$2d$extractor$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["extractAllSectionSchemas"])({
                documentTitle: existingDoc.folderPath ? `${existingDoc.title} (پوشه: ${existingDoc.folderPath})` : existingDoc.title,
                sections: existingDoc.sections,
                utilityLlm: ragConfig.utilityLlm,
                airGapped,
                enabled: true,
                privacyCloudGate: ragConfig.privacyCloudGate ?? "warn",
                onlySectionIds
            });
            const rollup = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$schema$2d$extractor$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["applySectionMetadataToChildrenAndRollup"])({
                sections: sectionExtraction.sections,
                chunks: existingDoc.chunks,
                documentTitle: existingDoc.title
            });
            let finalChunks = rollup.chunks;
            let embeddedCount = 0;
            const activeIndex = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$index$2d$state$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getActiveEmbeddingIndex"])(ragConfig);
            const cloudIndex = isCloudEmbeddingIndex(activeIndex);
            if (activeIndex && activeIndex.runnerKind !== "local_lexical_fallback" && finalChunks.length > 0) {
                const affectedIndices = [];
                finalChunks.forEach((c, idx)=>{
                    if (c.parentSectionId && onlySectionIds.has(c.parentSectionId)) {
                        affectedIndices.push(idx);
                    }
                });
                if (affectedIndices.length > 0) {
                    const inputs = affectedIndices.map((idx)=>maybeRedactForCloudEmbed((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["buildChunkEmbeddingInput"])(finalChunks[idx], existingDoc.title, undefined, existingDoc.folderPath), ragConfig, cloudIndex));
                    const embedRes = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$embedder$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["embedTexts"])(inputs, activeIndex, {
                        mode: "document",
                        airGapped,
                        batchSize: 32,
                        timeoutMs: 14_000
                    });
                    if (embedRes.ok && embedRes.vectors.length === affectedIndices.length) {
                        const updatedChunks = [
                            ...finalChunks
                        ];
                        affectedIndices.forEach((chunkIdx, pos)=>{
                            updatedChunks[chunkIdx] = {
                                ...updatedChunks[chunkIdx],
                                embedding: embedRes.vectors[pos],
                                embeddingIndexId: activeIndex.id
                            };
                        });
                        finalChunks = updatedChunks;
                        embeddedCount = affectedIndices.length;
                    }
                }
            }
            const updatedDoc = {
                ...existingDoc,
                updatedAt: "هم‌اکنون",
                domains: rollup.domains,
                timelineSummary: rollup.timelineSummary,
                sectionCount: rollup.sectionCount,
                entityCount: rollup.entityCount,
                glossaryCount: rollup.glossaryCount,
                sensitivitySummary: rollup.sensitivitySummary.length > 0 ? rollup.sensitivitySummary : undefined,
                extractionStatus: rollup.extractionStatus,
                jalaliDate: existingDoc.jalaliDate ?? rollup.primaryJalaliDate,
                isoDate: existingDoc.isoDate ?? rollup.primaryIsoDate,
                sections: sectionExtraction.sections,
                chunks: finalChunks
            };
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                document: updatedDoc,
                llmSectionExtractedCount: sectionExtraction.llmExtractedCount,
                failedSectionIds: sectionExtraction.failedSectionIds,
                embeddedCount
            });
        }
        const title = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(body.title, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["API_LIMITS"].maxTitleLength) || "سند جدید بدون عنوان";
        const format = VALID_FORMATS.includes(body.format) ? body.format : "markdown";
        // Preserve raw document text verbatim (Zero-Norm invariant); only strip null bytes and cap at 2M chars
        const rawText = typeof body.rawText === "string" ? body.rawText.replace(/\u0000/g, "").slice(0, 2_000_000).trim() : "";
        const imageDataUrl = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["isSafeRasterImageDataUrl"])(body.imageDataUrl, 4_500_000) ? body.imageDataUrl : undefined;
        if (!rawText && !imageDataUrl) {
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                error: "متن یا تصویر سند برای نمایه‌سازی ارسال نشده است."
            }, {
                status: 400
            });
        }
        const ragConfig = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$config$2d$sanitizer$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeRagConfig"])(body.ragConfig);
        const triage = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$persian$2d$triage$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["triagePersianDocument"])(rawText, format, {
            hasImageAttachment: Boolean(imageDataUrl)
        });
        let workingText = rawText;
        let usedVlm = false;
        let parseStrategy = triage.recommendedStrategy;
        if (!triage.passed && ragConfig.visionParseLlm.enabled) {
            const vlm = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$persian$2d$rag$2f$llm$2d$client$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["parseDocumentWithVisionLlm"])({
                rawBrokenText: rawText,
                imageDataUrl,
                documentTitle: title,
                endpoint: ragConfig.visionParseLlm,
                airGapped
            });
            if (vlm.usedVlm && vlm.markdown.trim().length > 0) {
                workingText = vlm.markdown;
                usedVlm = true;
                parseStrategy = "vlm_markdown";
            }
        }
        const docId = `doc-rag-${Date.now()}`;
        const supersedesDocId = typeof body.supersedesDocId === "string" && body.supersedesDocId.trim() ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(body.supersedesDocId, 128) : undefined;
        const isGlobal = body.isGlobal === true;
        const targetFolderId = typeof body.folderId === "string" && body.folderId.trim() ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$security$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeBoundedText"])(body.folderId, 128) : null;
        const bodyFolders = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["sanitizeFoldersInput"])(body.folders, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["MAX_GLOBAL_FOLDERS"]);
        const textSizeBytes = new TextEncoder().encode(workingText).length;
        let bodyFolderPath;
        if (targetFolderId && bodyFolders.length > 0) {
            // Normalize Jalali date slashes in human display titles while preserving policy checks
            const safeVirtualFileName = title.replace(/[\\/]+/g, "-").replace(/\.\.+/g, ".") || "note.md";
            const policy = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["evaluateGlobalUploadPolicy"])({
                folderId: targetFolderId,
                folders: bodyFolders,
                existingDocuments: [],
                fileName: safeVirtualFileName,
                format,
                sizeBytes: textSizeBytes
            });
            if (!policy.allowed) {
                return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
                    error: policy.reason ?? "بارگذاری فایل در این پوشه غیرفعال است.",
                    code: policy.code ?? "DIRECTORY_UPLOAD_DISABLED"
                }, {
                    status: policy.status
                });
            }
            bodyFolderPath = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$directory$2d$tree$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["getFolderPath"])(targetFolderId, bodyFolders) || undefined;
        }
        const contentSha256 = await (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$global$2d$library$2f$policy$2d$engine$2e$ts__$5b$app$2d$route$5d$__$28$ecmascript$29$__["computeSha256Hex"])(workingText);
        const result = await runUnifiedIngestPipeline({
            docId,
            title,
            format,
            workingText,
            sizeBytes: textSizeBytes,
            contentSha256,
            folderId: targetFolderId,
            folderPath: bodyFolderPath,
            supersedesDocId,
            parseStrategy,
            triage,
            usedVlm,
            preExtractedTables: [],
            ragConfig,
            airGapped,
            isGlobal
        });
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json(result);
    } catch  {
        return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$server$2e$js__$5b$app$2d$route$5d$__$28$ecmascript$29$__["NextResponse"].json({
            error: "خطا در اجرای خط لوله نمایه‌سازی فارسی."
        }, {
            status: 500
        });
    }
}
}),
];

//# sourceMappingURL=%5Broot-of-the-server%5D__bbb5ecb0._.js.map