(globalThis.TURBOPACK || (globalThis.TURBOPACK = [])).push([typeof document === "object" ? document.currentScript : undefined,
"[project]/components/workspace/access-control/use-access-control.ts [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "generateRandomSharePassphrase",
    ()=>generateRandomSharePassphrase,
    "useAccessControl",
    ()=>useAccessControl
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/auth-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/providers/vault-provider.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/access-control/permission-resolver.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$share$2d$crypto$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/access-control/share-crypto.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/v2-client.ts [app-client] (ecmascript)");
var _s = __turbopack_context__.k.signature();
"use client";
;
;
;
;
;
;
;
function generateRandomSharePassphrase() {
    const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    const bytes = new Uint8Array(12);
    if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
        globalThis.crypto.getRandomValues(bytes);
    }
    const chars = Array.from(bytes).map((b)=>alphabet[b % alphabet.length]);
    return "".concat(chars.slice(0, 4).join(""), "-").concat(chars.slice(4, 8).join(""), "-").concat(chars.slice(8, 12).join(""));
}
function mapV2GrantToUi(g) {
    return {
        id: g.id,
        ownerId: g.ownerId,
        ownerEmail: g.ownerEmail,
        ownerName: g.ownerName,
        granteeUid: g.memberUid,
        granteeEmailNormalized: g.memberEmail.toLowerCase(),
        granteeDisplayName: g.memberName || g.memberEmail,
        containerType: g.containerType,
        containerId: g.workspaceId || "main",
        containerName: g.targetLabel,
        resourceType: g.containerType === "global_library" && g.targetType === "folder" ? "global_folder" : g.containerType === "global_library" && g.targetType === "document" ? "global_document" : g.targetType,
        resourceId: g.targetId,
        resourceLabel: g.targetLabel,
        role: g.effect === "deny" ? "deny" : g.role === "admin" ? "admin" : g.role === "editor" ? "editor" : "viewer",
        status: g.status === "accepted" ? "active" : g.status === "declined" ? "declined" : g.status === "revoked" ? "revoked" : "pending",
        createdAt: g.createdAt,
        updatedAt: g.updatedAt,
        expiresAt: null,
        isVaultEncrypted: false
    };
}
function mapV2LinkToUi(l, rawToken) {
    const token = rawToken || l.tokenPreview;
    return {
        id: l.id,
        ownerId: l.ownerId,
        ownerName: l.ownerName,
        containerType: l.containerType,
        containerId: l.workspaceId || "main",
        containerName: l.targetLabel,
        resourceType: l.targetType,
        resourceId: l.targetId,
        resourceLabel: l.targetLabel,
        role: l.role,
        status: l.isRevoked ? "revoked" : "active",
        shareUrl: rawToken ? (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$share$2d$crypto$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildShareUrl"])(("TURBOPACK compile-time truthy", 1) ? window.location.origin : "TURBOPACK unreachable", token) : "",
        createdAt: l.createdAt,
        updatedAt: l.createdAt,
        expiresAt: l.expiresAt || "",
        maxUses: l.maxUses,
        usedCount: l.useCount,
        isVaultEncrypted: false
    };
}
function useAccessControl(params) {
    _s();
    const { workspaces, globalLibrary } = params;
    const { user, authReady } = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"])();
    const vault = (0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVault"])();
    const isCloudMode = Boolean(authReady && user);
    var _user_uid;
    const currentUid = (_user_uid = user === null || user === void 0 ? void 0 : user.uid) !== null && _user_uid !== void 0 ? _user_uid : "";
    var _user_email;
    const currentEmail = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeEmail"])((_user_email = user === null || user === void 0 ? void 0 : user.email) !== null && _user_email !== void 0 ? _user_email : "");
    const currentName = (user === null || user === void 0 ? void 0 : user.displayName) || (user === null || user === void 0 ? void 0 : user.email) || "کاربر سامانه";
    const [issuedGrants, setIssuedGrants] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [shareLinks, setShareLinks] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [incomingGrants, setIncomingGrants] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])([]);
    const [isLoadingAccess, setIsLoadingAccess] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [isBusy, setIsBusy] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    const [shareTarget, setShareTarget] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [activeSharedSession, setActiveSharedSession] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [pendingDekRotationPrompt, setPendingDekRotationPrompt] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [pendingHashShare, setPendingHashShare] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const refreshAccessState = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[refreshAccessState]": async ()=>{
            if (!user) return;
            setIsLoadingAccess(true);
            try {
                const [outRes, inRes, linksRes] = await Promise.all([
                    __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listAccessGrants(),
                    __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listIncomingGrants(),
                    __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listShareLinks()
                ]);
                setIssuedGrants((outRes.grants || []).map(mapV2GrantToUi));
                setIncomingGrants((inRes.grants || []).map(mapV2GrantToUi));
                setShareLinks((linksRes.shareLinks || []).map({
                    "useAccessControl.useCallback[refreshAccessState]": (l)=>mapV2LinkToUi(l)
                }["useAccessControl.useCallback[refreshAccessState]"]));
            } catch (e) {
            // Non-fatal on initial load.
            } finally{
                setIsLoadingAccess(false);
            }
        }
    }["useAccessControl.useCallback[refreshAccessState]"], [
        user
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useAccessControl.useEffect": ()=>{
            if (!authReady || !user) return;
            void refreshAccessState();
        }
    }["useAccessControl.useEffect"], [
        authReady,
        user,
        refreshAccessState
    ]);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "useAccessControl.useEffect": ()=>{
            if ("TURBOPACK compile-time falsy", 0) //TURBOPACK unreachable
            ;
            const hash = window.location.hash || "";
            if (!hash.includes("share=")) return;
            const parsed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$share$2d$crypto$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["parseShareInput"])(window.location.href);
            if (parsed) {
                setPendingHashShare({
                    rawInput: window.location.href,
                    token: parsed.token,
                    linkSecret: parsed.linkSecret
                });
            }
        }
    }["useAccessControl.useEffect"], []);
    const collaboratorDirectory = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useAccessControl.useMemo[collaboratorDirectory]": ()=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["buildCollaboratorDirectory"])(issuedGrants)
    }["useAccessControl.useMemo[collaboratorDirectory]"], [
        issuedGrants
    ]);
    const pendingIncomingCount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useAccessControl.useMemo[pendingIncomingCount]": ()=>incomingGrants.filter({
                "useAccessControl.useMemo[pendingIncomingCount]": (g)=>g.status === "pending"
            }["useAccessControl.useMemo[pendingIncomingCount]"]).length
    }["useAccessControl.useMemo[pendingIncomingCount]"], [
        incomingGrants
    ]);
    const activeShareLinksCount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "useAccessControl.useMemo[activeShareLinksCount]": ()=>shareLinks.filter({
                "useAccessControl.useMemo[activeShareLinksCount]": (l)=>l.status === "active"
            }["useAccessControl.useMemo[activeShareLinksCount]"]).length
    }["useAccessControl.useMemo[activeShareLinksCount]"], [
        shareLinks
    ]);
    const getResourceAccessEntries = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[getResourceAccessEntries]": (target)=>{
            const ws = target.containerType === "workspace" ? workspaces.find({
                "useAccessControl.useCallback[getResourceAccessEntries]": (w)=>w.id === target.containerId
            }["useAccessControl.useCallback[getResourceAccessEntries]"]) : null;
            const folders = target.containerType === "global_library" ? globalLibrary.folders : (ws === null || ws === void 0 ? void 0 : ws.folders) || [];
            var _target_folderId;
            return (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["resolveResourceAccessList"])({
                ownerId: (user === null || user === void 0 ? void 0 : user.uid) || "",
                containerType: target.containerType,
                containerId: target.containerId,
                resourceType: target.resourceType,
                resourceId: target.resourceId,
                folderId: (_target_folderId = target.folderId) !== null && _target_folderId !== void 0 ? _target_folderId : null,
                folders,
                grants: issuedGrants
            });
        }
    }["useAccessControl.useCallback[getResourceAccessEntries]"], [
        issuedGrants,
        workspaces,
        globalLibrary.folders,
        user === null || user === void 0 ? void 0 : user.uid
    ]);
    const getResourceCollaboratorCount = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[getResourceCollaboratorCount]": (target)=>getResourceAccessEntries(target).length
    }["useAccessControl.useCallback[getResourceCollaboratorCount]"], [
        getResourceAccessEntries
    ]);
    const upsertUserAccess = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[upsertUserAccess]": async (input)=>{
            const normalized = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeEmail"])(input.email);
            if (!(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["isValidEmail"])(normalized)) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("نشانی ایمیل واردشده معتبر نیست.");
                return null;
            }
            setIsBusy(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].createAccessGrant({
                    memberEmail: normalized,
                    memberName: input.displayName || normalized.split("@")[0],
                    containerType: input.target.containerType,
                    workspaceId: input.target.containerType === "workspace" ? input.target.containerId : null,
                    targetType: input.target.resourceType === "global_folder" ? "folder" : input.target.resourceType === "global_document" ? "document" : input.target.resourceType,
                    targetId: input.target.resourceId,
                    targetLabel: input.target.resourceLabel,
                    role: input.role === "deny" ? "viewer" : input.role,
                    effect: input.role === "deny" ? "deny" : "allow",
                    expiresAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computeExpiryIso"])(input.expiryPreset)
                });
                const mapped = mapV2GrantToUi(res.grant);
                setIssuedGrants({
                    "useAccessControl.useCallback[upsertUserAccess]": (prev)=>[
                            mapped,
                            ...prev.filter({
                                "useAccessControl.useCallback[upsertUserAccess]": (g)=>g.id !== mapped.id
                            }["useAccessControl.useCallback[upsertUserAccess]"])
                        ]
                }["useAccessControl.useCallback[upsertUserAccess]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("دسترسی «".concat(normalized, "» با موفقیت ثبت شد."));
                return mapped;
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ثبت دسترسی ناموفق بود.");
                return null;
            } finally{
                setIsBusy(false);
            }
        }
    }["useAccessControl.useCallback[upsertUserAccess]"], []);
    const updateGrantRole = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[updateGrantRole]": async (grantId, role)=>{
            if (role === "deny") return;
            setIsBusy(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].updateAccessGrant(grantId, {
                    role
                });
                const mapped = mapV2GrantToUi(res.grant);
                setIssuedGrants({
                    "useAccessControl.useCallback[updateGrantRole]": (prev)=>prev.map({
                            "useAccessControl.useCallback[updateGrantRole]": (g)=>g.id === grantId ? mapped : g
                        }["useAccessControl.useCallback[updateGrantRole]"])
                }["useAccessControl.useCallback[updateGrantRole]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("نقش همکار به‌روزرسانی شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "تغییر نقش ناموفق بود.");
            } finally{
                setIsBusy(false);
            }
        }
    }["useAccessControl.useCallback[updateGrantRole]"], []);
    const revokeGrant = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[revokeGrant]": async (grantId)=>{
            const existing = issuedGrants.find({
                "useAccessControl.useCallback[revokeGrant].existing": (g)=>g.id === grantId
            }["useAccessControl.useCallback[revokeGrant].existing"]);
            setIsBusy(true);
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].revokeAccessGrant(grantId);
                setIssuedGrants({
                    "useAccessControl.useCallback[revokeGrant]": (prev)=>prev.filter({
                            "useAccessControl.useCallback[revokeGrant]": (g)=>g.id !== grantId
                        }["useAccessControl.useCallback[revokeGrant]"])
                }["useAccessControl.useCallback[revokeGrant]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("دسترسی همکار لغو شد.");
                if (existing && vault.status === "unlocked") {
                    setPendingDekRotationPrompt({
                        containerType: existing.containerType,
                        containerId: existing.containerId,
                        containerName: existing.containerName,
                        revokedGranteeLabel: existing.granteeEmailNormalized
                    });
                }
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "لغو دسترسی ناموفق بود.");
            } finally{
                setIsBusy(false);
            }
        }
    }["useAccessControl.useCallback[revokeGrant]"], [
        issuedGrants,
        vault.status
    ]);
    const revokeAllGrantsForCollaborator = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[revokeAllGrantsForCollaborator]": async (email)=>{
            const targetEmail = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeEmail"])(email);
            const matching = issuedGrants.filter({
                "useAccessControl.useCallback[revokeAllGrantsForCollaborator].matching": (g)=>(0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["normalizeEmail"])(g.granteeEmailNormalized) === targetEmail
            }["useAccessControl.useCallback[revokeAllGrantsForCollaborator].matching"]);
            for (const g of matching){
                await revokeGrant(g.id);
            }
        }
    }["useAccessControl.useCallback[revokeAllGrantsForCollaborator]"], [
        issuedGrants,
        revokeGrant
    ]);
    const createShareLink = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[createShareLink]": async (input)=>{
            setIsBusy(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].createShareLink({
                    containerType: input.target.containerType,
                    workspaceId: input.target.containerType === "workspace" ? input.target.containerId : null,
                    targetType: input.target.resourceType === "global_folder" ? "folder" : input.target.resourceType === "global_document" ? "document" : input.target.resourceType,
                    targetId: input.target.resourceId,
                    targetLabel: input.target.resourceLabel,
                    role: input.role,
                    expiresAt: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["computeExpiryIso"])(input.expiryPreset),
                    maxUses: input.maxUses,
                    password: input.sharePassphrase || undefined
                });
                const mapped = mapV2LinkToUi(res.shareLink, res.rawToken);
                setShareLinks({
                    "useAccessControl.useCallback[createShareLink]": (prev)=>[
                            mapped,
                            ...prev
                        ]
                }["useAccessControl.useCallback[createShareLink]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("لینک اشتراک‌گذاری ایجاد شد.");
                return mapped;
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ایجاد لینک اشتراک ناموفق بود.");
                return null;
            } finally{
                setIsBusy(false);
            }
        }
    }["useAccessControl.useCallback[createShareLink]"], []);
    const revokeShareLink = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[revokeShareLink]": async (linkId)=>{
            setIsBusy(true);
            try {
                await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].revokeShareLink(linkId);
                setShareLinks({
                    "useAccessControl.useCallback[revokeShareLink]": (prev)=>prev.map({
                            "useAccessControl.useCallback[revokeShareLink]": (l)=>l.id === linkId ? {
                                    ...l,
                                    status: "revoked"
                                } : l
                        }["useAccessControl.useCallback[revokeShareLink]"])
                }["useAccessControl.useCallback[revokeShareLink]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("لینک اشتراک‌گذاری باطل شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ابطال لینک ناموفق بود.");
            } finally{
                setIsBusy(false);
            }
        }
    }["useAccessControl.useCallback[revokeShareLink]"], []);
    const respondToIncomingGrant = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[respondToIncomingGrant]": async (grantId, decision)=>{
            setIsBusy(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].respondIncomingGrant(grantId, decision);
                const mapped = mapV2GrantToUi(res.grant);
                setIncomingGrants({
                    "useAccessControl.useCallback[respondToIncomingGrant]": (prev)=>prev.map({
                            "useAccessControl.useCallback[respondToIncomingGrant]": (g)=>g.id === grantId ? mapped : g
                        }["useAccessControl.useCallback[respondToIncomingGrant]"])
                }["useAccessControl.useCallback[respondToIncomingGrant]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success(decision === "accept" ? "دعوت همکاری پذیرفته شد." : "دعوت همکاری رد شد.");
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "ثبت پاسخ به دعوت ناموفق بود.");
            } finally{
                setIsBusy(false);
            }
        }
    }["useAccessControl.useCallback[respondToIncomingGrant]"], []);
    const openSharedGrant = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[openSharedGrant]": async (grant)=>{
            setIsBusy(true);
            try {
                const docsRes = grant.containerType === "workspace" ? await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listDocuments(grant.containerId) : {
                    documents: []
                };
                const wsList = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listWorkspaces();
                const ws = wsList.workspaces.find({
                    "useAccessControl.useCallback[openSharedGrant].ws": (w)=>w.id === grant.containerId
                }["useAccessControl.useCallback[openSharedGrant].ws"]);
                const effRole = grant.role === "deny" ? "none" : grant.role;
                setActiveSharedSession({
                    grantId: grant.id,
                    ownerId: grant.ownerId,
                    ownerName: grant.ownerName,
                    containerType: grant.containerType,
                    containerId: grant.containerId,
                    containerName: (ws === null || ws === void 0 ? void 0 : ws.name) || grant.containerName,
                    resourceType: grant.resourceType,
                    resourceId: grant.resourceId,
                    resourceLabel: grant.resourceLabel,
                    effectiveRole: effRole,
                    capabilities: (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["getCapabilitiesForRole"])(effRole),
                    folders: (ws === null || ws === void 0 ? void 0 : ws.folders) || [],
                    documents: docsRes.documents || [],
                    isVaultEncrypted: false,
                    isUnlocked: true,
                    isPreviewDemo: false
                });
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "بازگشایی فضای اشتراکی ناموفق بود.");
            } finally{
                setIsBusy(false);
            }
        }
    }["useAccessControl.useCallback[openSharedGrant]"], []);
    const redeemShareLinkInput = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[redeemShareLinkInput]": async (rawInput)=>{
            const parsed = (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$share$2d$crypto$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["parseShareInput"])(rawInput);
            const token = (parsed === null || parsed === void 0 ? void 0 : parsed.token) || rawInput.trim();
            if (!token) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("کد یا لینک اشتراک معتبر نیست.");
                return null;
            }
            setIsBusy(true);
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].redeemShareLink(token);
                const mapped = mapV2GrantToUi(res.grant);
                setIncomingGrants({
                    "useAccessControl.useCallback[redeemShareLinkInput]": (prev)=>[
                            mapped,
                            ...prev.filter({
                                "useAccessControl.useCallback[redeemShareLinkInput]": (g)=>g.id !== mapped.id
                            }["useAccessControl.useCallback[redeemShareLinkInput]"])
                        ]
                }["useAccessControl.useCallback[redeemShareLinkInput]"]);
                setPendingHashShare(null);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("لینک اشتراک‌گذاری فعال شد و به فهرست فضاهای اشتراکی افزوده شد.");
                return mapped;
            } catch (err) {
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error(err instanceof Error ? err.message : "فعال‌سازی لینک اشتراک ناموفق بود.");
                return null;
            } finally{
                setIsBusy(false);
            }
        }
    }["useAccessControl.useCallback[redeemShareLinkInput]"], []);
    const refreshSharedSession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[refreshSharedSession]": async ()=>{
            if (!activeSharedSession) return;
            const docsRes = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].listDocuments(activeSharedSession.containerId).catch({
                "useAccessControl.useCallback[refreshSharedSession]": ()=>null
            }["useAccessControl.useCallback[refreshSharedSession]"]);
            if (docsRes) {
                setActiveSharedSession({
                    "useAccessControl.useCallback[refreshSharedSession]": (prev)=>prev ? {
                            ...prev,
                            documents: docsRes.documents
                        } : null
                }["useAccessControl.useCallback[refreshSharedSession]"]);
            }
        }
    }["useAccessControl.useCallback[refreshSharedSession]"], [
        activeSharedSession
    ]);
    const addNoteInSharedSession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[addNoteInSharedSession]": async (title, content, folderId)=>{
            if (!activeSharedSession) return;
            const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].uploadNoteJson({
                workspaceId: activeSharedSession.containerId,
                folderId,
                title,
                rawText: content,
                format: "note"
            });
            if (res.document) {
                setActiveSharedSession({
                    "useAccessControl.useCallback[addNoteInSharedSession]": (prev)=>prev ? {
                            ...prev,
                            documents: [
                                res.document,
                                ...prev.documents
                            ]
                        } : null
                }["useAccessControl.useCallback[addNoteInSharedSession]"]);
                __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("یادداشت در فضای اشتراکی ثبت شد.");
            }
        }
    }["useAccessControl.useCallback[addNoteInSharedSession]"], [
        activeSharedSession
    ]);
    const uploadFilesInSharedSession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[uploadFilesInSharedSession]": async (files, folderId)=>{
            if (!activeSharedSession) return;
            for (const file of Array.from(files)){
                const fd = new FormData();
                fd.append("file", file);
                fd.append("workspaceId", activeSharedSession.containerId);
                if (folderId) fd.append("folderId", folderId);
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].uploadDocumentForm(fd);
                if (res.document) {
                    setActiveSharedSession({
                        "useAccessControl.useCallback[uploadFilesInSharedSession]": (prev)=>prev ? {
                                ...prev,
                                documents: [
                                    res.document,
                                    ...prev.documents
                                ]
                            } : null
                    }["useAccessControl.useCallback[uploadFilesInSharedSession]"]);
                }
            }
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("فایل‌ها در فضای اشتراکی بارگذاری شدند.");
        }
    }["useAccessControl.useCallback[uploadFilesInSharedSession]"], [
        activeSharedSession
    ]);
    const editNoteInSharedSession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[editNoteInSharedSession]": async (docId, title, content)=>{
            if (!activeSharedSession) return false;
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].patchDocument(activeSharedSession.containerId, docId, {
                    title,
                    rawText: content
                });
                setActiveSharedSession({
                    "useAccessControl.useCallback[editNoteInSharedSession]": (prev)=>prev ? {
                            ...prev,
                            documents: prev.documents.map({
                                "useAccessControl.useCallback[editNoteInSharedSession]": (d)=>d.id === docId ? res.document : d
                            }["useAccessControl.useCallback[editNoteInSharedSession]"])
                        } : null
                }["useAccessControl.useCallback[editNoteInSharedSession]"]);
                return true;
            } catch (e) {
                return false;
            }
        }
    }["useAccessControl.useCallback[editNoteInSharedSession]"], [
        activeSharedSession
    ]);
    const renameDocumentInSharedSession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[renameDocumentInSharedSession]": async (docId, title)=>{
            if (!activeSharedSession) return false;
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].patchDocument(activeSharedSession.containerId, docId, {
                    title
                });
                setActiveSharedSession({
                    "useAccessControl.useCallback[renameDocumentInSharedSession]": (prev)=>prev ? {
                            ...prev,
                            documents: prev.documents.map({
                                "useAccessControl.useCallback[renameDocumentInSharedSession]": (d)=>d.id === docId ? res.document : d
                            }["useAccessControl.useCallback[renameDocumentInSharedSession]"])
                        } : null
                }["useAccessControl.useCallback[renameDocumentInSharedSession]"]);
                return true;
            } catch (e) {
                return false;
            }
        }
    }["useAccessControl.useCallback[renameDocumentInSharedSession]"], [
        activeSharedSession
    ]);
    const moveDocumentInSharedSession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[moveDocumentInSharedSession]": async (docId, folderId)=>{
            if (!activeSharedSession) return false;
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].patchDocument(activeSharedSession.containerId, docId, {
                    folderId
                });
                setActiveSharedSession({
                    "useAccessControl.useCallback[moveDocumentInSharedSession]": (prev)=>prev ? {
                            ...prev,
                            documents: prev.documents.map({
                                "useAccessControl.useCallback[moveDocumentInSharedSession]": (d)=>d.id === docId ? res.document : d
                            }["useAccessControl.useCallback[moveDocumentInSharedSession]"])
                        } : null
                }["useAccessControl.useCallback[moveDocumentInSharedSession]"]);
                return true;
            } catch (e) {
                return false;
            }
        }
    }["useAccessControl.useCallback[moveDocumentInSharedSession]"], [
        activeSharedSession
    ]);
    const createFolderInSharedSession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[createFolderInSharedSession]": async (name, parentId)=>{
            if (!activeSharedSession) return false;
            try {
                const res = await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].directoryAction({
                    action: "create",
                    workspaceId: activeSharedSession.containerId,
                    name,
                    parentId
                });
                if (res.folders) {
                    setActiveSharedSession({
                        "useAccessControl.useCallback[createFolderInSharedSession]": (prev)=>prev ? {
                                ...prev,
                                folders: res.folders
                            } : null
                    }["useAccessControl.useCallback[createFolderInSharedSession]"]);
                }
                return true;
            } catch (e) {
                return false;
            }
        }
    }["useAccessControl.useCallback[createFolderInSharedSession]"], [
        activeSharedSession
    ]);
    const deleteDocInSharedSession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[deleteDocInSharedSession]": async (docId)=>{
            if (!activeSharedSession) return;
            await __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$v2$2d$client$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["v2Client"].trashDocument(activeSharedSession.containerId, docId);
            setActiveSharedSession({
                "useAccessControl.useCallback[deleteDocInSharedSession]": (prev)=>prev ? {
                        ...prev,
                        documents: prev.documents.filter({
                            "useAccessControl.useCallback[deleteDocInSharedSession]": (d)=>d.id !== docId
                        }["useAccessControl.useCallback[deleteDocInSharedSession]"])
                    } : null
            }["useAccessControl.useCallback[deleteDocInSharedSession]"]);
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].info("سند از فضای اشتراکی حذف شد.");
        }
    }["useAccessControl.useCallback[deleteDocInSharedSession]"], [
        activeSharedSession
    ]);
    const unlockSharedSessionWithPassphrase = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[unlockSharedSessionWithPassphrase]": async ()=>true
    }["useAccessControl.useCallback[unlockSharedSessionWithPassphrase]"], []);
    const exitSharedSession = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[exitSharedSession]": ()=>setActiveSharedSession(null)
    }["useAccessControl.useCallback[exitSharedSession]"], []);
    const dismissDekRotationPrompt = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[dismissDekRotationPrompt]": ()=>setPendingDekRotationPrompt(null)
    }["useAccessControl.useCallback[dismissDekRotationPrompt]"], []);
    const dismissPendingHashShare = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useCallback"])({
        "useAccessControl.useCallback[dismissPendingHashShare]": ()=>setPendingHashShare(null)
    }["useAccessControl.useCallback[dismissPendingHashShare]"], []);
    return {
        isCloudMode,
        currentUid,
        currentEmail,
        currentName,
        issuedGrants,
        shareLinks,
        incomingGrants,
        collaboratorDirectory,
        pendingIncomingCount,
        activeShareLinksCount,
        isLoadingAccess,
        isBusy,
        shareTarget,
        setShareTarget,
        activeSharedSession,
        pendingDekRotationPrompt,
        dismissDekRotationPrompt,
        pendingHashShare,
        dismissPendingHashShare,
        getResourceAccessEntries,
        getResourceCollaboratorCount,
        upsertUserAccess,
        updateGrantRole,
        revokeGrant,
        revokeAllGrantsForCollaborator,
        createShareLink,
        revokeShareLink,
        respondToIncomingGrant,
        openSharedGrant,
        unlockSharedSessionWithPassphrase,
        redeemShareLinkInput,
        addNoteInSharedSession,
        uploadFilesInSharedSession,
        editNoteInSharedSession,
        renameDocumentInSharedSession,
        moveDocumentInSharedSession,
        createFolderInSharedSession,
        refreshSharedSession,
        deleteDocInSharedSession,
        exitSharedSession
    };
}
_s(useAccessControl, "VJSdcVV0Y7gk8T0naSx7UoFEc98=", false, function() {
    return [
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$auth$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useAuth"],
        __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$providers$2f$vault$2d$provider$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useVault"]
    ];
});
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
"[project]/components/workspace/access-control/contextual-share-dialog.tsx [app-client] (ecmascript)", ((__turbopack_context__) => {
"use strict";

__turbopack_context__.s([
    "ContextualShareDialog",
    ()=>ContextualShareDialog
]);
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/jsx-dev-runtime.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/next/dist/compiled/react/index.js [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/check.js [app-client] (ecmascript) <export default as Check>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/copy.js [app-client] (ecmascript) <export default as Copy>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/file-text.js [app-client] (ecmascript) <export default as FileText>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/folder.js [app-client] (ecmascript) <export default as Folder>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/globe.js [app-client] (ecmascript) <export default as Globe>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$key$2d$round$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__KeyRound$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/key-round.js [app-client] (ecmascript) <export default as KeyRound>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/layers.js [app-client] (ecmascript) <export default as Layers>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$link$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Link2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/link-2.js [app-client] (ecmascript) <export default as Link2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/lock.js [app-client] (ecmascript) <export default as Lock>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$refresh$2d$cw$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RefreshCw$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/refresh-cw.js [app-client] (ecmascript) <export default as RefreshCw>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/shield-alert.js [app-client] (ecmascript) <export default as ShieldAlert>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/shield-check.js [app-client] (ecmascript) <export default as ShieldCheck>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/trash-2.js [app-client] (ecmascript) <export default as Trash2>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$user$2d$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__UserPlus$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/user-plus.js [app-client] (ecmascript) <export default as UserPlus>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__ = __turbopack_context__.i("[project]/node_modules/lucide-react/dist/esm/icons/users.js [app-client] (ecmascript) <export default as Users>");
var __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/node_modules/sonner/dist/index.mjs [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/button.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/dialog.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/ui/input.tsx [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/access-control/permission-resolver.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$access$2d$control$2f$use$2d$access$2d$control$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/components/workspace/access-control/use-access-control.ts [app-client] (ecmascript)");
var __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__ = __turbopack_context__.i("[project]/lib/research-engine.ts [app-client] (ecmascript)");
;
var _s = __turbopack_context__.k.signature();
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
function getResourceIcon(type) {
    switch(type){
        case "workspace":
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$layers$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Layers$3e$__["Layers"];
        case "folder":
        case "global_folder":
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$folder$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Folder$3e$__["Folder"];
        case "global_library":
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$globe$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Globe$3e$__["Globe"];
        case "document":
        case "global_document":
        default:
            return __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$file$2d$text$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__FileText$3e$__["FileText"];
    }
}
function formatShortExpiry(iso) {
    if (!iso) return "دائمی";
    const ts = Date.parse(iso);
    if (Number.isNaN(ts)) return "دائمی";
    if (ts <= Date.now()) return "منقضی‌شده";
    const diffHours = Math.ceil((ts - Date.now()) / 3600000);
    if (diffHours <= 24) return "".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(diffHours), " ساعت باقیمانده");
    const diffDays = Math.ceil(diffHours / 24);
    return "".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(diffDays), " روز باقیمانده");
}
function ContextualShareDialog(param) {
    let { target, onClose, ownerName, ownerEmail, vaultStatus, isBusy, accessEntries, resourceLinks, onUpsertUserAccess, onUpdateGrantRole, onRevokeGrant, onCreateShareLink, onRevokeShareLink } = param;
    _s();
    const [activeTab, setActiveTab] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("people");
    // Invite form state
    const [emailInput, setEmailInput] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [displayNameInput, setDisplayNameInput] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [roleInput, setRoleInput] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("viewer");
    const [expiryPreset, setExpiryPreset] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("never");
    const [invitePassphrase, setInvitePassphrase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [copiedPassphrase, setCopiedPassphrase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(false);
    // Share link form state
    const [linkRole, setLinkRole] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("viewer");
    const [linkExpiry, setLinkExpiry] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("7d");
    const [linkMaxUses, setLinkMaxUses] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("5");
    const [linkVaultMode, setLinkVaultMode] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("link_key");
    const [linkPassphrase, setLinkPassphrase] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])("");
    const [latestCreatedLink, setLatestCreatedLink] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const [copiedLinkId, setCopiedLinkId] = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useState"])(null);
    const isSubResource = target !== null && target.resourceType !== "workspace" && target.resourceType !== "global_library";
    const isVaultActive = vaultStatus === "unlocked" || Boolean(target === null || target === void 0 ? void 0 : target.isVaultEncrypted);
    (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useEffect"])({
        "ContextualShareDialog.useEffect": ()=>{
            if (!target) return;
            setActiveTab("people");
            setEmailInput("");
            setDisplayNameInput("");
            setRoleInput("viewer");
            setExpiryPreset("never");
            setLatestCreatedLink(null);
            if (vaultStatus === "unlocked") {
                setInvitePassphrase((0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$access$2d$control$2f$use$2d$access$2d$control$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["generateRandomSharePassphrase"])());
                setLinkPassphrase((0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$access$2d$control$2f$use$2d$access$2d$control$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["generateRandomSharePassphrase"])());
            } else {
                setInvitePassphrase("");
                setLinkPassphrase("");
            }
        }
    }["ContextualShareDialog.useEffect"], [
        target,
        vaultStatus
    ]);
    const activeLinks = (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$index$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["useMemo"])({
        "ContextualShareDialog.useMemo[activeLinks]": ()=>resourceLinks.filter({
                "ContextualShareDialog.useMemo[activeLinks]": (l)=>l.status === "active"
            }["ContextualShareDialog.useMemo[activeLinks]"])
    }["ContextualShareDialog.useMemo[activeLinks]"], [
        resourceLinks
    ]);
    if (!target) return null;
    const TargetIcon = getResourceIcon(target.resourceType);
    const handleCopyText = async (text, marker)=>{
        try {
            await navigator.clipboard.writeText(text);
            if (marker === "passphrase") {
                setCopiedPassphrase(true);
                setTimeout(()=>setCopiedPassphrase(false), 1800);
            } else {
                setCopiedLinkId(marker);
                setTimeout(()=>setCopiedLinkId(null), 1800);
            }
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].success("در حافظه کپی شد.");
        } catch (e) {
            __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$sonner$2f$dist$2f$index$2e$mjs__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toast"].error("کپی خودکار در این مرورگر مجاز نیست؛ لطفاً متن را دستی انتخاب کنید.");
        }
    };
    const handleSubmitInvite = async (e)=>{
        e.preventDefault();
        if (!emailInput.trim()) return;
        const result = await onUpsertUserAccess({
            target,
            email: emailInput,
            displayName: displayNameInput,
            role: roleInput,
            expiryPreset,
            sharePassphrase: isVaultActive && roleInput !== "deny" ? invitePassphrase : undefined
        });
        if (result) {
            setEmailInput("");
            setDisplayNameInput("");
        }
    };
    const handleCreateLink = async (e)=>{
        e.preventDefault();
        const maxUsesNum = linkMaxUses === "unlimited" ? null : Math.max(1, Number(linkMaxUses) || 5);
        const created = await onCreateShareLink({
            target,
            role: linkRole,
            expiryPreset: linkExpiry,
            maxUses: maxUsesNum,
            vaultWrapMode: isVaultActive ? linkVaultMode : undefined,
            sharePassphrase: isVaultActive && linkVaultMode === "passphrase" ? linkPassphrase : undefined
        });
        if (created) {
            setLatestCreatedLink(created);
        }
    };
    const handleEntryRoleChange = async (entry, nextRole)=>{
        var _entry_inheritedGrant;
        if (entry.directGrant) {
            await onUpdateGrantRole(entry.directGrant.id, nextRole);
            return;
        }
        // Changing an inherited user's role on a folder/file creates an explicit override at this node.
        // Reuse their existing container Vault wrappedSharedDek so we never clobber their working passphrase.
        const hasExistingVaultKey = Boolean((_entry_inheritedGrant = entry.inheritedGrant) === null || _entry_inheritedGrant === void 0 ? void 0 : _entry_inheritedGrant.wrappedSharedDek);
        await onUpsertUserAccess({
            target,
            email: entry.granteeEmailNormalized,
            displayName: entry.granteeDisplayName,
            role: nextRole,
            expiryPreset: "never",
            reuseExistingWrappedDek: hasExistingVaultKey,
            sharePassphrase: isVaultActive && nextRole !== "deny" && !hasExistingVaultKey ? invitePassphrase : undefined,
            existingGranteeUid: entry.granteeUid
        });
    };
    return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Dialog"], {
        open: target !== null,
        onOpenChange: (open)=>!open && onClose(),
        children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogContent"], {
            className: "sm:max-w-2xl max-h-[90vh] overflow-y-auto p-0 gap-0",
            children: [
                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogHeader"], {
                    className: "px-5 pt-5 pb-4 border-b border-border text-right",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "flex items-start gap-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-muted/50 text-primary",
                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(TargetIcon, {
                                        className: "h-5 w-5"
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                        lineNumber: 264,
                                        columnNumber: 15
                                    }, this)
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 263,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "min-w-0 flex-1",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogTitle"], {
                                            className: "text-base font-semibold text-foreground truncate",
                                            children: "اشتراک‌گذاری و مدیریت دسترسی"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 267,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$dialog$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["DialogDescription"], {
                                            className: "mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "font-medium text-foreground truncate max-w-[260px]",
                                                    children: target.resourceLabel
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 271,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    "aria-hidden": "true",
                                                    children: "·"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 274,
                                                    columnNumber: 17
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["RESOURCE_TYPE_LABELS_FA"][target.resourceType]
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 275,
                                                    columnNumber: 17
                                                }, this),
                                                isSubResource && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            "aria-hidden": "true",
                                                            children: "·"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 278,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "truncate max-w-[180px]",
                                                            children: target.containerName
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 279,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true),
                                                isVaultActive && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            "aria-hidden": "true",
                                                            children: "·"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 286,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            className: "inline-flex items-center gap-1 text-primary font-medium",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__["Lock"], {
                                                                    className: "h-3 w-3"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 288,
                                                                    columnNumber: 23
                                                                }, this),
                                                                "رمزنگاری گاوصندوق فعال"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 287,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 270,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 266,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                            lineNumber: 262,
                            columnNumber: 11
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            role: "tablist",
                            "aria-label": "بخش‌های اشتراک‌گذاری",
                            className: "mt-4 grid grid-cols-2 rounded-xl border border-border bg-muted/40 p-1",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    role: "tab",
                                    "aria-selected": activeTab === "people",
                                    onClick: ()=>setActiveTab("people"),
                                    className: "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ".concat(activeTab === "people" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$users$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Users$3e$__["Users"], {
                                            className: "h-3.5 w-3.5"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 314,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "افراد و دسترسی‌ها"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 315,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "persian-nums text-[11px] text-muted-foreground",
                                            children: [
                                                "(",
                                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(accessEntries.length + 1),
                                                ")"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 316,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 303,
                                    columnNumber: 13
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("button", {
                                    type: "button",
                                    role: "tab",
                                    "aria-selected": activeTab === "links",
                                    onClick: ()=>setActiveTab("links"),
                                    className: "flex items-center justify-center gap-1.5 rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ".concat(activeTab === "links" ? "bg-card text-foreground shadow-xs" : "text-muted-foreground hover:text-foreground"),
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$link$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Link2$3e$__["Link2"], {
                                            className: "h-3.5 w-3.5"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 331,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            children: "لینک‌های زمان‌دار"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 332,
                                            columnNumber: 15
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "persian-nums text-[11px] text-muted-foreground",
                                            children: [
                                                "(",
                                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(activeLinks.length),
                                                ")"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 333,
                                            columnNumber: 15
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 320,
                                    columnNumber: 13
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                            lineNumber: 298,
                            columnNumber: 11
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                    lineNumber: 261,
                    columnNumber: 9
                }, this),
                activeTab === "people" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "p-5 space-y-5",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: handleSubmitInvite,
                            className: "space-y-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid grid-cols-1 sm:grid-cols-12 gap-2.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "sm:col-span-5 space-y-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    htmlFor: "share-user-email",
                                                    className: "text-[11px] font-medium text-muted-foreground",
                                                    children: "ایمیل کاربر (حساب گوگل)"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 346,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                                    id: "share-user-email",
                                                    type: "email",
                                                    dir: "ltr",
                                                    required: true,
                                                    value: emailInput,
                                                    onChange: (e)=>setEmailInput(e.target.value),
                                                    placeholder: "colleague@company.ir",
                                                    className: "h-9 text-xs text-left"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 352,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 345,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "sm:col-span-3 space-y-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    htmlFor: "share-user-name",
                                                    className: "text-[11px] font-medium text-muted-foreground",
                                                    children: "نام نمایشی (اختیاری)"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 364,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                                    id: "share-user-name",
                                                    type: "text",
                                                    value: displayNameInput,
                                                    onChange: (e)=>setDisplayNameInput(e.target.value),
                                                    placeholder: "سارا احمدی",
                                                    className: "h-9 text-xs"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 370,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 363,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "sm:col-span-2 space-y-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    htmlFor: "share-user-role",
                                                    className: "text-[11px] font-medium text-muted-foreground",
                                                    children: "نقش"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 380,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                    id: "share-user-role",
                                                    "aria-label": "انتخاب نقش کاربر",
                                                    value: roleInput,
                                                    onChange: (e)=>setRoleInput(e.target.value),
                                                    className: "h-9 w-full rounded-md border border-input bg-background px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "viewer",
                                                            children: "مشاهده‌گر"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 393,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "editor",
                                                            children: "ویرایشگر"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 394,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "admin",
                                                            children: "مدیر دسترسی"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 395,
                                                            columnNumber: 21
                                                        }, this),
                                                        isSubResource && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "deny",
                                                            children: "محدود / مسدود"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 397,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 386,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 379,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "sm:col-span-2 space-y-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    htmlFor: "share-user-expiry",
                                                    className: "text-[11px] font-medium text-muted-foreground",
                                                    children: "اعتبار"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 402,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                    id: "share-user-expiry",
                                                    "aria-label": "مدت اعتبار دسترسی",
                                                    value: expiryPreset,
                                                    onChange: (e)=>setExpiryPreset(e.target.value),
                                                    className: "h-9 w-full rounded-md border border-input bg-background px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "never",
                                                            children: "دائمی"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 419,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "24h",
                                                            children: "۲۴ ساعت"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 420,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "7d",
                                                            children: "۷ روز"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 421,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "30d",
                                                            children: "۳۰ روز"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 422,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 408,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 401,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 344,
                                    columnNumber: 15
                                }, this),
                                isVaultActive && roleInput !== "deny" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-xl border border-border bg-muted/35 p-3 space-y-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center justify-between gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center gap-1.5 text-xs font-medium text-foreground",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$key$2d$round$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__KeyRound$3e$__["KeyRound"], {
                                                            className: "h-3.5 w-3.5 text-primary"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 431,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                            children: "عبارت عبور اشتراکی گاوصندوق (برای بازگشایی کلید)"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 432,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 430,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center gap-1",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                            type: "button",
                                                            variant: "ghost",
                                                            size: "sm",
                                                            className: "h-7 px-2 text-[11px]",
                                                            onClick: ()=>setInvitePassphrase((0, __TURBOPACK__imported__module__$5b$project$5d2f$components$2f$workspace$2f$access$2d$control$2f$use$2d$access$2d$control$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["generateRandomSharePassphrase"])()),
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$refresh$2d$cw$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__RefreshCw$3e$__["RefreshCw"], {
                                                                    className: "h-3 w-3"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 444,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: "رمز تازه"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 445,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 435,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                            type: "button",
                                                            variant: "ghost",
                                                            size: "sm",
                                                            className: "h-7 px-2 text-[11px]",
                                                            onClick: ()=>void handleCopyText(invitePassphrase, "passphrase"),
                                                            children: [
                                                                copiedPassphrase ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                                    className: "h-3 w-3 text-emerald-600"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 457,
                                                                    columnNumber: 27
                                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                                                                    className: "h-3 w-3"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 459,
                                                                    columnNumber: 27
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: "کپی"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 461,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 447,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 434,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 429,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                            "aria-label": "عبارت عبور اشتراکی گاوصندوق",
                                            dir: "ltr",
                                            value: invitePassphrase,
                                            onChange: (e)=>setInvitePassphrase(e.target.value),
                                            placeholder: "حداقل ۶ کاراکتر",
                                            className: "h-8 font-mono text-xs text-left bg-background"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 465,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-[11px] text-muted-foreground leading-relaxed",
                                            children: "کلید رمزنگاری این منبع در مرورگر شما با این عبارت عبور بسته‌بندی می‌شود. این کد را از کانال امن (مثل پیام‌رسان) در اختیار همکار قرار دهید."
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 473,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 428,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center justify-between gap-3 pt-1",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-[11px] text-muted-foreground",
                                            children: isSubResource ? "اعطای دسترسی در این سطح به والدها یا پوشه‌های هم‌سطح سرایت نمی‌کند." : "دسترسی در سطح ریشه به زیرپوشه‌ها به ارث می‌رسد و در هر پوشه قابل استثناسازی است."
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 482,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "submit",
                                            size: "sm",
                                            disabled: isBusy || !emailInput.trim(),
                                            className: "h-9 px-3.5 shrink-0",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$user$2d$plus$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__UserPlus$3e$__["UserPlus"], {
                                                    className: "h-3.5 w-3.5"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 493,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "افزودن کاربر"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 494,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 487,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 481,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                            lineNumber: 343,
                            columnNumber: 13
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center justify-between",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                            className: "text-xs font-semibold text-foreground",
                                            children: "فهرست افراد دارای دسترسی به این مورد"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 502,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-[11px] text-muted-foreground persian-nums",
                                            children: [
                                                (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(accessEntries.length + 1),
                                                " نفر"
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 505,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 501,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-xl border border-border divide-y divide-border bg-card",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center justify-between gap-3 px-3.5 py-2.5",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "min-w-0",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            className: "text-xs font-medium text-foreground truncate",
                                                            children: [
                                                                ownerName,
                                                                " (شما)"
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 514,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            dir: "ltr",
                                                            className: "text-[11px] text-muted-foreground font-mono truncate text-right",
                                                            children: ownerEmail
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 517,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 513,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center gap-2 shrink-0 text-xs",
                                                    children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                        className: "inline-flex items-center gap-1 font-medium text-primary",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldCheck$3e$__["ShieldCheck"], {
                                                                className: "h-3.5 w-3.5"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                lineNumber: 526,
                                                                columnNumber: 23
                                                            }, this),
                                                            "مالک"
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                        lineNumber: 525,
                                                        columnNumber: 21
                                                    }, this)
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 524,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 512,
                                            columnNumber: 17
                                        }, this),
                                        accessEntries.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "px-4 py-6 text-center text-xs text-muted-foreground",
                                            children: "هنوز هیچ همکار دیگری به این منبع دسترسی ندارد. با وارد کردن ایمیل در بالا دسترسی اعطا کنید."
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 533,
                                            columnNumber: 19
                                        }, this) : accessEntries.map((entry)=>{
                                            const isDenied = entry.provenance === "denied";
                                            const isInherited = entry.provenance === "inherited";
                                            const currentSelectValue = isDenied ? "deny" : entry.effectiveRole === "admin" || entry.effectiveRole === "editor" || entry.effectiveRole === "viewer" ? entry.effectiveRole : "viewer";
                                            var _entry_inheritedFromLabel;
                                            return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                className: "flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-3.5 py-2.5",
                                                children: [
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "min-w-0",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "flex items-center gap-2 min-w-0",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                                        className: "text-xs font-medium text-foreground truncate",
                                                                        children: entry.granteeDisplayName
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                        lineNumber: 556,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    isDenied && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        className: "inline-flex items-center gap-1 text-[11px] font-medium text-destructive shrink-0",
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$shield$2d$alert$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__ShieldAlert$3e$__["ShieldAlert"], {
                                                                                className: "h-3 w-3"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                                lineNumber: 561,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            "مسدود در این سطح"
                                                                        ]
                                                                    }, void 0, true, {
                                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                        lineNumber: 560,
                                                                        columnNumber: 31
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                lineNumber: 555,
                                                                columnNumber: 27
                                                            }, this),
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                                className: "mt-0.5 flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] text-muted-foreground",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        dir: "ltr",
                                                                        className: "font-mono",
                                                                        children: entry.granteeEmailNormalized
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                        lineNumber: 567,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        "aria-hidden": "true",
                                                                        children: "·"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                        lineNumber: 570,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        children: isInherited ? "ارث‌بری از «".concat((_entry_inheritedFromLabel = entry.inheritedFromLabel) !== null && _entry_inheritedFromLabel !== void 0 ? _entry_inheritedFromLabel : target.containerName, "»") : entry.provenance === "overridden" ? "استثنای اختصاصی این سطح" : entry.provenance === "denied" ? "محدودشده (قطع ارث‌بری)" : "دسترسی مستقیم"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                        lineNumber: 571,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        "aria-hidden": "true",
                                                                        children: "·"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                        lineNumber: 580,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                        children: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["GRANT_STATUS_LABELS_FA"][entry.status]
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                        lineNumber: 581,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    entry.expiresAt && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Fragment"], {
                                                                        children: [
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                "aria-hidden": "true",
                                                                                children: "·"
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                                lineNumber: 584,
                                                                                columnNumber: 33
                                                                            }, this),
                                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                                className: "persian-nums",
                                                                                children: formatShortExpiry(entry.expiresAt)
                                                                            }, void 0, false, {
                                                                                fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                                lineNumber: 585,
                                                                                columnNumber: 33
                                                                            }, this)
                                                                        ]
                                                                    }, void 0, true)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                lineNumber: 566,
                                                                columnNumber: 27
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                        lineNumber: 554,
                                                        columnNumber: 25
                                                    }, this),
                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                        className: "flex items-center gap-1.5 shrink-0",
                                                        children: [
                                                            /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                                "aria-label": "تغییر نقش ".concat(entry.granteeDisplayName),
                                                                disabled: isBusy,
                                                                value: currentSelectValue,
                                                                onChange: (e)=>void handleEntryRoleChange(entry, e.target.value),
                                                                className: "h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                                children: [
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                        value: "viewer",
                                                                        children: "مشاهده‌گر"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                        lineNumber: 606,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                        value: "editor",
                                                                        children: "ویرایشگر"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                        lineNumber: 607,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                        value: "admin",
                                                                        children: "مدیر دسترسی"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                        lineNumber: 608,
                                                                        columnNumber: 29
                                                                    }, this),
                                                                    isSubResource && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                                        value: "deny",
                                                                        children: "محدود / مسدود"
                                                                    }, void 0, false, {
                                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                        lineNumber: 610,
                                                                        columnNumber: 31
                                                                    }, this)
                                                                ]
                                                            }, void 0, true, {
                                                                fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                lineNumber: 594,
                                                                columnNumber: 27
                                                            }, this),
                                                            entry.directGrant ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                                type: "button",
                                                                variant: "ghost",
                                                                size: "icon",
                                                                disabled: isBusy,
                                                                "aria-label": "لغو دسترسی مستقیم ".concat(entry.granteeDisplayName),
                                                                title: entry.inheritedGrant ? "حذف استثنای این سطح و بازگشت به ارث‌بری" : "لغو دسترسی",
                                                                onClick: ()=>void onRevokeGrant(entry.directGrant.id),
                                                                className: "h-8 w-8 text-muted-foreground hover:text-destructive",
                                                                children: /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$trash$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Trash2$3e$__["Trash2"], {
                                                                    className: "h-3.5 w-3.5"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 631,
                                                                    columnNumber: 31
                                                                }, this)
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                lineNumber: 615,
                                                                columnNumber: 29
                                                            }, this) : isSubResource && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                                type: "button",
                                                                variant: "outline",
                                                                size: "sm",
                                                                disabled: isBusy,
                                                                onClick: ()=>void handleEntryRoleChange(entry, "deny"),
                                                                className: "h-8 px-2 text-[11px] text-destructive hover:text-destructive",
                                                                children: "مسدودسازی"
                                                            }, void 0, false, {
                                                                fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                lineNumber: 635,
                                                                columnNumber: 31
                                                            }, this)
                                                        ]
                                                    }, void 0, true, {
                                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                        lineNumber: 593,
                                                        columnNumber: 25
                                                    }, this)
                                                ]
                                            }, entry.granteeKey, true, {
                                                fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                lineNumber: 550,
                                                columnNumber: 23
                                            }, this);
                                        })
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 510,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                            lineNumber: 500,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                    lineNumber: 342,
                    columnNumber: 11
                }, this),
                activeTab === "links" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                    className: "p-5 space-y-5",
                    children: [
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("form", {
                            onSubmit: handleCreateLink,
                            className: "space-y-3",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "grid grid-cols-1 sm:grid-cols-3 gap-2.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    htmlFor: "link-role-select",
                                                    className: "text-[11px] font-medium text-muted-foreground",
                                                    children: "نقش دریافت‌کننده لینک"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 665,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                    id: "link-role-select",
                                                    value: linkRole,
                                                    onChange: (e)=>setLinkRole(e.target.value),
                                                    className: "h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "viewer",
                                                            children: "مشاهده‌گر (فقط خواندنی)"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 679,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "editor",
                                                            children: "ویرایشگر (خواندن و ویرایش)"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 680,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 671,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 664,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    htmlFor: "link-expiry-select",
                                                    className: "text-[11px] font-medium text-muted-foreground",
                                                    children: "مهلت انقضا"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 685,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                    id: "link-expiry-select",
                                                    value: linkExpiry,
                                                    onChange: (e)=>setLinkExpiry(e.target.value),
                                                    className: "h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "24h",
                                                            children: "۲۴ ساعت"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 699,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "7d",
                                                            children: "۷ روز"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 700,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "30d",
                                                            children: "۳۰ روز"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 701,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 691,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 684,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "space-y-1",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                    htmlFor: "link-max-uses",
                                                    className: "text-[11px] font-medium text-muted-foreground",
                                                    children: "سقف تعداد استفاده"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 706,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("select", {
                                                    id: "link-max-uses",
                                                    value: linkMaxUses,
                                                    onChange: (e)=>setLinkMaxUses(e.target.value),
                                                    className: "h-9 w-full rounded-md border border-input bg-background px-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "1",
                                                            children: "یک‌بار مصرف (۱ نفر)"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 718,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "5",
                                                            children: "حداکثر ۵ نفر"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 719,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "25",
                                                            children: "حداکثر ۲۵ نفر"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 720,
                                                            columnNumber: 21
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("option", {
                                                            value: "unlimited",
                                                            children: "نامحدود تا زمان انقضا"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 721,
                                                            columnNumber: 21
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 712,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 705,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 663,
                                    columnNumber: 15
                                }, this),
                                isVaultActive && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-xl border border-border bg-muted/35 p-3 space-y-2.5",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex flex-wrap items-center justify-between gap-2",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    className: "text-xs font-medium text-foreground flex items-center gap-1.5",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$lock$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Lock$3e$__["Lock"], {
                                                            className: "h-3.5 w-3.5 text-primary"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 730,
                                                            columnNumber: 23
                                                        }, this),
                                                        "حالت انتقال کلید گاوصندوق"
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 729,
                                                    columnNumber: 21
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center gap-2 text-xs",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            className: "inline-flex items-center gap-1.5 cursor-pointer",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                    type: "radio",
                                                                    name: "vault-link-mode",
                                                                    checked: linkVaultMode === "link_key",
                                                                    onChange: ()=>setLinkVaultMode("link_key")
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 735,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: "کلید امن درون لینک (#k)"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 741,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 734,
                                                            columnNumber: 23
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("label", {
                                                            className: "inline-flex items-center gap-1.5 cursor-pointer",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("input", {
                                                                    type: "radio",
                                                                    name: "vault-link-mode",
                                                                    checked: linkVaultMode === "passphrase",
                                                                    onChange: ()=>setLinkVaultMode("passphrase")
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 744,
                                                                    columnNumber: 25
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: "عبارت عبور جداگانه"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 750,
                                                                    columnNumber: 25
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 743,
                                                            columnNumber: 23
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 733,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 728,
                                            columnNumber: 19
                                        }, this),
                                        linkVaultMode === "passphrase" && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                            "aria-label": "عبارت عبور لینک اشتراک‌گذاری",
                                            dir: "ltr",
                                            value: linkPassphrase,
                                            onChange: (e)=>setLinkPassphrase(e.target.value),
                                            placeholder: "عبارت عبور جداگانه",
                                            className: "h-8 font-mono text-xs text-left bg-background"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 755,
                                            columnNumber: 21
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 727,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center justify-between gap-3",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                            className: "text-[11px] text-muted-foreground",
                                            children: "توکن لینک به‌صورت هش‌شده ذخیره می‌شود و هر زمان قابل لغو فوری است."
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 768,
                                            columnNumber: 17
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "submit",
                                            size: "sm",
                                            disabled: isBusy,
                                            className: "h-9 px-3.5 shrink-0",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$link$2d$2$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Link2$3e$__["Link2"], {
                                                    className: "h-3.5 w-3.5"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 777,
                                                    columnNumber: 19
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "ساخت لینک اشتراک‌گذاری"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 778,
                                                    columnNumber: 19
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 771,
                                            columnNumber: 17
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 767,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                            lineNumber: 662,
                            columnNumber: 13
                        }, this),
                        (latestCreatedLink === null || latestCreatedLink === void 0 ? void 0 : latestCreatedLink.shareUrl) && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "rounded-xl border border-primary/35 bg-primary/5 p-3.5 space-y-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "flex items-center justify-between gap-2",
                                    children: [
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                            className: "text-xs font-semibold text-primary",
                                            children: "لینک آماده ارسال است (یک‌بار نمایش داده می‌شود)"
                                        }, void 0, false, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 786,
                                            columnNumber: 19
                                        }, this),
                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                            type: "button",
                                            size: "sm",
                                            variant: "outline",
                                            className: "h-7 px-2.5 text-xs",
                                            onClick: ()=>void handleCopyText(latestCreatedLink.shareUrl, latestCreatedLink.id),
                                            children: [
                                                copiedLinkId === latestCreatedLink.id ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                    className: "h-3.5 w-3.5 text-emerald-600"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 802,
                                                    columnNumber: 23
                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                                                    className: "h-3.5 w-3.5"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 804,
                                                    columnNumber: 23
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                    children: "کپی لینک"
                                                }, void 0, false, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 806,
                                                    columnNumber: 21
                                                }, this)
                                            ]
                                        }, void 0, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 789,
                                            columnNumber: 19
                                        }, this)
                                    ]
                                }, void 0, true, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 785,
                                    columnNumber: 17
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$input$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Input"], {
                                    readOnly: true,
                                    dir: "ltr",
                                    "aria-label": "نشانی لینک اشتراک‌گذاری ساخته‌شده",
                                    value: latestCreatedLink.shareUrl,
                                    className: "h-8 font-mono text-[11px] text-left bg-background"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 809,
                                    columnNumber: 17
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                            lineNumber: 784,
                            columnNumber: 15
                        }, this),
                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                            className: "space-y-2",
                            children: [
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("h3", {
                                    className: "text-xs font-semibold text-foreground",
                                    children: "لینک‌های فعال این مورد"
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 820,
                                    columnNumber: 15
                                }, this),
                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                    className: "rounded-xl border border-border divide-y divide-border bg-card",
                                    children: resourceLinks.length === 0 ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                        className: "px-4 py-6 text-center text-xs text-muted-foreground",
                                        children: "هنوز لینکی برای این مورد ساخته نشده است."
                                    }, void 0, false, {
                                        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                        lineNumber: 825,
                                        columnNumber: 19
                                    }, this) : resourceLinks.map((link)=>{
                                        const expired = Date.parse(link.expiresAt) <= Date.now();
                                        const isRevoked = link.status === "revoked";
                                        return /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                            className: "flex items-center justify-between gap-3 px-3.5 py-2.5",
                                            children: [
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "min-w-0",
                                                    children: [
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                            className: "flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs",
                                                            children: [
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "font-medium text-foreground",
                                                                    children: __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$access$2d$control$2f$permission$2d$resolver$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["ROLE_LABELS_FA"][link.role]
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 839,
                                                                    columnNumber: 29
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    "aria-hidden": "true",
                                                                    className: "text-muted-foreground",
                                                                    children: "·"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 842,
                                                                    columnNumber: 29
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: "text-muted-foreground persian-nums",
                                                                    children: [
                                                                        "استفاده:",
                                                                        " ",
                                                                        (0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(link.usedCount),
                                                                        link.maxUses !== null ? " از ".concat((0, __TURBOPACK__imported__module__$5b$project$5d2f$lib$2f$research$2d$engine$2e$ts__$5b$app$2d$client$5d$__$28$ecmascript$29$__["toPersianDigits"])(link.maxUses)) : " (نامحدود)"
                                                                    ]
                                                                }, void 0, true, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 845,
                                                                    columnNumber: 29
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    "aria-hidden": "true",
                                                                    className: "text-muted-foreground",
                                                                    children: "·"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 852,
                                                                    columnNumber: 29
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    className: isRevoked || expired ? "text-destructive" : "text-muted-foreground persian-nums",
                                                                    children: isRevoked ? "لغوشده" : formatShortExpiry(link.expiresAt)
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 855,
                                                                    columnNumber: 29
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 838,
                                                            columnNumber: 27
                                                        }, this),
                                                        /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("p", {
                                                            dir: "ltr",
                                                            title: link.id,
                                                            className: "mt-0.5 text-[11px] font-mono text-muted-foreground truncate text-right",
                                                            children: link.id.length > 28 ? "".concat(link.id.slice(0, 14), "…").concat(link.id.slice(-8)) : link.id
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 867,
                                                            columnNumber: 27
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 837,
                                                    columnNumber: 25
                                                }, this),
                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("div", {
                                                    className: "flex items-center gap-1.5 shrink-0",
                                                    children: [
                                                        link.shareUrl && !isRevoked && !expired && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                            type: "button",
                                                            variant: "outline",
                                                            size: "sm",
                                                            className: "h-8 px-2.5 text-xs",
                                                            onClick: ()=>void handleCopyText(link.shareUrl, link.id),
                                                            children: [
                                                                copiedLinkId === link.id ? /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$check$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Check$3e$__["Check"], {
                                                                    className: "h-3.5 w-3.5 text-emerald-600"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 890,
                                                                    columnNumber: 33
                                                                }, this) : /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$lucide$2d$react$2f$dist$2f$esm$2f$icons$2f$copy$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__$3c$export__default__as__Copy$3e$__["Copy"], {
                                                                    className: "h-3.5 w-3.5"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 892,
                                                                    columnNumber: 33
                                                                }, this),
                                                                /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])("span", {
                                                                    children: "کپی"
                                                                }, void 0, false, {
                                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                                    lineNumber: 894,
                                                                    columnNumber: 31
                                                                }, this)
                                                            ]
                                                        }, void 0, true, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 880,
                                                            columnNumber: 29
                                                        }, this),
                                                        !isRevoked && /*#__PURE__*/ (0, __TURBOPACK__imported__module__$5b$project$5d2f$node_modules$2f$next$2f$dist$2f$compiled$2f$react$2f$jsx$2d$dev$2d$runtime$2e$js__$5b$app$2d$client$5d$__$28$ecmascript$29$__["jsxDEV"])(__TURBOPACK__imported__module__$5b$project$5d2f$components$2f$ui$2f$button$2e$tsx__$5b$app$2d$client$5d$__$28$ecmascript$29$__["Button"], {
                                                            type: "button",
                                                            variant: "ghost",
                                                            size: "sm",
                                                            disabled: isBusy,
                                                            onClick: ()=>void onRevokeShareLink(link.id),
                                                            className: "h-8 px-2.5 text-xs text-destructive hover:text-destructive",
                                                            children: "لغو لینک"
                                                        }, void 0, false, {
                                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                            lineNumber: 898,
                                                            columnNumber: 29
                                                        }, this)
                                                    ]
                                                }, void 0, true, {
                                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                                    lineNumber: 878,
                                                    columnNumber: 25
                                                }, this)
                                            ]
                                        }, link.id, true, {
                                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                            lineNumber: 833,
                                            columnNumber: 23
                                        }, this);
                                    })
                                }, void 0, false, {
                                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                                    lineNumber: 823,
                                    columnNumber: 15
                                }, this)
                            ]
                        }, void 0, true, {
                            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                            lineNumber: 819,
                            columnNumber: 13
                        }, this)
                    ]
                }, void 0, true, {
                    fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
                    lineNumber: 661,
                    columnNumber: 11
                }, this)
            ]
        }, void 0, true, {
            fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
            lineNumber: 259,
            columnNumber: 7
        }, this)
    }, void 0, false, {
        fileName: "[project]/components/workspace/access-control/contextual-share-dialog.tsx",
        lineNumber: 258,
        columnNumber: 5
    }, this);
}
_s(ContextualShareDialog, "NLaNW+ljdcVIzOMwgmwQr6cXthA=");
_c = ContextualShareDialog;
var _c;
__turbopack_context__.k.register(_c, "ContextualShareDialog");
if (typeof globalThis.$RefreshHelpers$ === 'object' && globalThis.$RefreshHelpers !== null) {
    __turbopack_context__.k.registerExports(__turbopack_context__.m, globalThis.$RefreshHelpers$);
}
}),
]);

//# sourceMappingURL=components_workspace_access-control_117ad658._.js.map