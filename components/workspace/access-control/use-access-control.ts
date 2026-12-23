"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import {
  buildCollaboratorDirectory,
  isValidEmail,
  normalizeEmail,
  resolveEffectiveAccess,
  resolveResourceAccessList,
} from "@/lib/access-control/permission-resolver";
import { buildShareUrl, parseShareInput } from "@/lib/access-control/share-crypto";
import type {
  AccessGrant,
  ActiveSharedSession,
  GrantRole,
  ResourceAccessEntry,
  ShareLinkRecord,
  ShareLinkRole,
  ShareTargetContext,
} from "@/lib/access-control/types";
import { toPersianDigits } from "@/lib/research-engine";
import { V2ApiError, v2Client, type V2AccessGrant, type V2ShareLink } from "@/lib/v2-client";
import { getDescendantFolderIds } from "@/lib/directory-tree";
import type { FolderItem, SourceDocument, WorkspaceRecord } from "@/lib/types";

export interface PendingHashShareRedemption {
  rawInput: string;
  token: string;
}

const EXPIRY_HOURS = { "24h": 24, "7d": 168, "30d": 720 } as const;

function mapV2GrantToUi(g: V2AccessGrant): AccessGrant {
  return {
    id: g.id,
    ownerId: g.ownerId,
    ownerEmail: g.ownerEmail,
    ownerName: g.ownerName || g.ownerEmail,
    granteeUid: g.memberUid,
    granteeEmailNormalized: normalizeEmail(g.memberEmail),
    granteeDisplayName: g.memberName || g.memberEmail,
    containerId: g.workspaceId,
    containerName: g.workspaceName,
    resourceType: g.targetType,
    resourceId: g.targetId,
    resourceLabel: g.targetLabel || g.workspaceName,
    role: g.effect === "deny" ? "deny" : g.role,
    status: g.status === "accepted" ? "active" : g.status,
    createdAt: g.createdAt,
    updatedAt: g.createdAt,
    expiresAt: g.expiresAt,
  };
}

function mapV2LinkToUi(l: V2ShareLink, rawToken?: string): ShareLinkRecord {
  return {
    id: l.id,
    containerId: l.workspaceId,
    resourceType: l.targetType,
    resourceId: l.targetId,
    resourceLabel: l.targetLabel,
    role: l.role,
    status: l.revoked ? "revoked" : "active",
    shareUrl: rawToken ? buildShareUrl(window.location.origin, rawToken) : undefined,
    createdAt: l.createdAt,
    expiresAt: l.expiresAt || "",
    maxUses: l.maxUses,
    usedCount: l.usedCount,
    hasPassword: l.hasPassword,
  };
}

/** The server already hides what is closed to this person. This keeps only what the opened share is about. */
function narrowToGrant(grant: AccessGrant, folders: FolderItem[], documents: SourceDocument[]) {
  if (grant.resourceType === "document") {
    return { folders: [], documents: documents.filter((d) => d.id === grant.resourceId) };
  }
  if (grant.resourceType === "folder") {
    const inside = new Set([grant.resourceId, ...getDescendantFolderIds(grant.resourceId, folders)]);
    return {
      folders: folders.filter((f) => inside.has(f.id)),
      documents: documents.filter((d) => d.folderId !== null && inside.has(d.folderId)),
    };
  }
  return { folders, documents };
}

export function useAccessControl({ workspaces }: { workspaces: WorkspaceRecord[] }) {
  const { user, authReady } = useAuth();
  const uid = user?.uid;
  const currentEmail = normalizeEmail(user?.email ?? "");
  const currentName = user?.displayName || user?.email || "کاربر سامانه";

  const [issuedGrants, setIssuedGrants] = useState<AccessGrant[]>([]);
  const [shareLinks, setShareLinks] = useState<ShareLinkRecord[]>([]);
  const [incomingGrants, setIncomingGrants] = useState<AccessGrant[]>([]);
  const [isBusy, setIsBusy] = useState(false);
  const [shareTarget, setShareTarget] = useState<ShareTargetContext | null>(null);
  const [activeSharedSession, setActiveSharedSession] = useState<ActiveSharedSession | null>(null);
  const [pendingHashShare, setPendingHashShare] = useState<PendingHashShareRedemption | null>(null);

  /** One place for the busy flag and for telling the person what failed. */
  const run = useCallback(async <T,>(action: () => Promise<T>, fallback: string): Promise<T | null> => {
    setIsBusy(true);
    try {
      return await action();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : fallback);
      return null;
    } finally {
      setIsBusy(false);
    }
  }, []);

  const refreshAccessState = useCallback(async () => {
    try {
      const [outRes, inRes, linksRes] = await Promise.all([
        v2Client.listAccessGrants(),
        v2Client.listIncomingGrants(),
        v2Client.listShareLinks(),
      ]);
      setIssuedGrants(outRes.grants.map(mapV2GrantToUi));
      setIncomingGrants(inRes.grants.map(mapV2GrantToUi));
      setShareLinks(linksRes.shareLinks.map((l) => mapV2LinkToUi(l)));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "فهرست دسترسی‌ها خوانده نشد.");
    }
  }, []);

  useEffect(() => {
    if (!authReady || !uid) return;
    void refreshAccessState();
  }, [authReady, uid, refreshAccessState]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash || "";
    if (!hash.includes("share=")) return;
    const parsed = parseShareInput(window.location.href);
    if (parsed) {
      setPendingHashShare({
        rawInput: window.location.href,
        token: parsed.token,
      });
    }
  }, []);

  const collaboratorDirectory = useMemo(
    () => buildCollaboratorDirectory(issuedGrants),
    [issuedGrants]
  );

  const pendingIncomingCount = useMemo(
    () => incomingGrants.filter((g) => g.status === "pending").length,
    [incomingGrants]
  );

  const getResourceAccessEntries = useCallback(
    (target: ShareTargetContext): ResourceAccessEntry[] => {
      const folders = workspaces.find((w) => w.id === target.containerId)?.folders ?? [];
      return resolveResourceAccessList({
        ownerId: uid ?? "",
        containerId: target.containerId,
        resourceType: target.resourceType,
        resourceId: target.resourceId,
        folderId: target.folderId ?? null,
        folders,
        grants: issuedGrants,
      });
    },
    [issuedGrants, workspaces, uid]
  );

  const upsertUserAccess = useCallback(
    async (input: {
      target: ShareTargetContext;
      email: string;
      role: GrantRole;
      expiryPreset: "never" | "24h" | "7d" | "30d";
    }) => {
      const memberEmail = normalizeEmail(input.email);
      if (!isValidEmail(memberEmail)) {
        toast.error("نشانی ایمیل واردشده معتبر نیست.");
        return null;
      }
      const res = await run(
        () =>
          v2Client.createAccessGrant({
            memberEmail,
            workspaceId: input.target.containerId,
            targetType: input.target.resourceType,
            targetId: input.target.resourceId,
            role: input.role === "deny" ? "viewer" : input.role,
            effect: input.role === "deny" ? "deny" : "allow",
            expiresInHours: input.expiryPreset === "never" ? undefined : EXPIRY_HOURS[input.expiryPreset],
          }),
        "ثبت دسترسی ناموفق بود."
      );
      if (!res) return null;
      const mapped = mapV2GrantToUi(res.grant);
      setIssuedGrants((prev) => [mapped, ...prev.filter((g) => g.id !== mapped.id)]);
      toast.success(
        mapped.role === "deny"
          ? `دسترسی «${memberEmail}» به این مورد بسته شد.`
          : mapped.status === "pending"
            ? `دعوت برای «${memberEmail}» ثبت شد. پس از پذیرش، دسترسی او باز می‌شود.`
            : `دسترسی «${memberEmail}» ثبت شد.`
      );
      return mapped;
    },
    [run]
  );

  const updateGrantRole = useCallback(
    async (grantId: string, role: GrantRole) => {
      const res = await run(
        () =>
          v2Client.updateAccessGrant(grantId, role === "deny" ? { effect: "deny" } : { role, effect: "allow" }),
        "تغییر نقش ناموفق بود."
      );
      if (!res) return;
      const mapped = mapV2GrantToUi(res.grant);
      setIssuedGrants((prev) => prev.map((g) => (g.id === grantId ? mapped : g)));
      toast.success("نقش همکار به‌روزرسانی شد.");
    },
    [run]
  );

  const revokeGrant = useCallback(
    async (grantId: string) => {
      const res = await run(() => v2Client.revokeAccessGrant(grantId), "لغو دسترسی ناموفق بود.");
      if (!res) return;
      setIssuedGrants((prev) => prev.filter((g) => g.id !== grantId));
      toast.info("دسترسی همکار لغو شد.");
    },
    [run]
  );

  const revokeAllGrantsForCollaborator = useCallback(
    async (email: string) => {
      const matching = issuedGrants.filter((g) => g.granteeEmailNormalized === normalizeEmail(email));
      // A deny goes last: removing it first would open the item while the allow still stands.
      matching.sort((a, b) => Number(a.role === "deny") - Number(b.role === "deny"));
      for (const g of matching) await revokeGrant(g.id);
    },
    [issuedGrants, revokeGrant]
  );

  const createShareLink = useCallback(
    async (input: {
      target: ShareTargetContext;
      role: ShareLinkRole;
      expiryPreset: "24h" | "7d" | "30d";
      maxUses: number;
      password?: string;
    }): Promise<ShareLinkRecord | null> => {
      const res = await run(
        () =>
          v2Client.createShareLink({
            workspaceId: input.target.containerId,
            targetType: input.target.resourceType,
            targetId: input.target.resourceId,
            targetLabel: input.target.resourceLabel,
            role: input.role,
            expiresInHours: EXPIRY_HOURS[input.expiryPreset],
            maxUses: input.maxUses,
            password: input.password || undefined,
          }),
        "ایجاد لینک اشتراک ناموفق بود."
      );
      if (!res) return null;
      const mapped = mapV2LinkToUi(res.shareLink, res.token);
      setShareLinks((prev) => [mapped, ...prev]);
      toast.success("لینک اشتراک‌گذاری ایجاد شد.");
      return mapped;
    },
    [run]
  );

  const revokeShareLink = useCallback(
    async (linkId: string) => {
      const res = await run(() => v2Client.revokeShareLink(linkId), "ابطال لینک ناموفق بود.");
      if (!res) return;
      setShareLinks((prev) => prev.map((l) => (l.id === linkId ? { ...l, status: "revoked" as const } : l)));
      toast.info("لینک اشتراک‌گذاری باطل شد.");
    },
    [run]
  );

  const respondToIncomingGrant = useCallback(
    async (grantId: string, decision: "accept" | "decline") => {
      const res = await run(
        () => v2Client.respondIncomingGrant(grantId, decision),
        "ثبت پاسخ به دعوت ناموفق بود."
      );
      if (!res) return;
      const mapped = mapV2GrantToUi(res.grant);
      setIncomingGrants((prev) => prev.map((g) => (g.id === grantId ? mapped : g)));
      toast.success(decision === "accept" ? "دعوت همکاری پذیرفته شد." : "دعوت همکاری رد شد.");
    },
    [run]
  );

  const loadSharedSession = useCallback(
    async (grant: AccessGrant) => {
      const [{ workspaces: visible }, { documents }, { grants }] = await Promise.all([
        v2Client.listWorkspaces(),
        v2Client.listDocuments(grant.containerId),
        v2Client.listIncomingGrants(),
      ]);
      const incoming = grants.map(mapV2GrantToUi);
      setIncomingGrants(incoming);
      const ws = visible.find((w) => w.id === grant.containerId);
      if (!ws) throw new Error("این فضای کاری دیگر برای شما باز نیست.");
      const viewerIdentity = { uid: uid ?? null, email: currentEmail };
      const containerGrants = incoming.filter((g) => g.containerId === grant.containerId);
      // Another grant can raise or close what this one gives, so the role comes from all of them.
      const { effectiveRole, capabilities } = resolveEffectiveAccess({
        user: viewerIdentity,
        ownerId: grant.ownerId,
        containerId: grant.containerId,
        resourceType: grant.resourceType,
        resourceId: grant.resourceId,
        folderId: documents.find((d) => d.id === grant.resourceId)?.folderId,
        folders: ws.folders,
        grants: containerGrants,
      });
      setActiveSharedSession({
        grantId: grant.id,
        ownerId: grant.ownerId,
        ownerName: grant.ownerName,
        containerId: grant.containerId,
        containerName: ws.name,
        resourceType: grant.resourceType,
        resourceId: grant.resourceId,
        resourceLabel: grant.resourceLabel,
        effectiveRole,
        capabilities,
        containerGrants,
        viewerIdentity,
        ...narrowToGrant(grant, ws.folders, documents),
      });
    },
    [uid, currentEmail]
  );

  const openSharedGrant = useCallback(
    async (grant: AccessGrant) => {
      await run(() => loadSharedSession(grant), "بازگشایی فضای اشتراکی ناموفق بود.");
    },
    [run, loadSharedSession]
  );

  const redeemShareLinkInput = useCallback(
    async (rawInput: string, password?: string): Promise<boolean> => {
      const token = parseShareInput(rawInput)?.token;
      if (!token) {
        toast.error("کد یا لینک اشتراک معتبر نیست.");
        return false;
      }
      const res = await run(
        () => v2Client.redeemShareLink(token, password),
        "فعال‌سازی لینک اشتراک ناموفق بود."
      );
      if (!res) return false;
      setPendingHashShare(null);
      // The token must not stay in the address bar, where a reload or a copied address would send it again.
      if (window.location.hash.includes("share=")) {
        window.history.replaceState(null, "", window.location.pathname + window.location.search);
      }
      if (res.alreadyMember) {
        toast.info("این مورد از قبل برای شما باز است.");
      } else {
        toast.success("لینک فعال شد و به فهرست موارد اشتراکی شما افزوده شد.");
      }
      await refreshAccessState();
      return true;
    },
    [run, refreshAccessState]
  );

  const refreshSharedSession = useCallback(async () => {
    const grant = incomingGrants.find((g) => g.id === activeSharedSession?.grantId);
    if (!grant) return;
    await run(async () => {
      try {
        await loadSharedSession(grant);
      } catch (err) {
        // Access that was taken away must not leave the loaded documents on the screen.
        if (err instanceof V2ApiError && (err.status === 403 || err.status === 404)) {
          setActiveSharedSession(null);
          await refreshAccessState();
          throw new Error("دسترسی شما به این مورد اشتراکی پایان یافته است.");
        }
        throw err;
      }
    }, "به‌روزرسانی اسناد اشتراکی ناموفق بود.");
  }, [activeSharedSession?.grantId, incomingGrants, run, loadSharedSession, refreshAccessState]);

  const sharedWorkspaceId = activeSharedSession?.containerId;

  const updateSharedDocuments = useCallback((change: (documents: SourceDocument[]) => SourceDocument[]) => {
    setActiveSharedSession((prev) => (prev ? { ...prev, documents: change(prev.documents) } : null));
  }, []);

  const addNoteInSharedSession = useCallback(
    async (title: string, content: string, folderId: string | null): Promise<boolean> => {
      const res = await run(
        () =>
          v2Client.uploadNoteJson({
            workspaceId: sharedWorkspaceId,
            folderId,
            title,
            rawText: content,
            format: "note",
          }),
        "ثبت یادداشت ناموفق بود."
      );
      if (!res) return false;
      updateSharedDocuments((docs) => [res.document, ...docs]);
      toast.success("یادداشت در فضای اشتراکی ثبت شد.");
      return true;
    },
    [sharedWorkspaceId, run, updateSharedDocuments]
  );

  const uploadFilesInSharedSession = useCallback(
    async (files: FileList | File[], folderId: string | null) => {
      if (!sharedWorkspaceId) return;
      let uploaded = 0;
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("workspaceId", sharedWorkspaceId);
        if (folderId) fd.append("folderId", folderId);
        const res = await run(() => v2Client.uploadDocumentForm(fd), `بارگذاری «${file.name}» ناموفق بود.`);
        if (!res) continue;
        uploaded += 1;
        updateSharedDocuments((docs) => [res.document, ...docs.filter((d) => d.id !== res.document.id)]);
      }
      if (uploaded > 0) toast.success(`${toPersianDigits(uploaded)} فایل در فضای اشتراکی بارگذاری شد.`);
    },
    [sharedWorkspaceId, run, updateSharedDocuments]
  );

  const patchSharedDocument = useCallback(
    async (docId: string, body: Record<string, unknown>): Promise<boolean> => {
      if (!sharedWorkspaceId) return false;
      const res = await run(
        () => v2Client.patchDocument(sharedWorkspaceId, docId, body),
        "ذخیره تغییر سند ناموفق بود."
      );
      if (!res) return false;
      updateSharedDocuments((docs) => docs.map((d) => (d.id === docId ? res.document : d)));
      return true;
    },
    [sharedWorkspaceId, run, updateSharedDocuments]
  );

  const editNoteInSharedSession = useCallback(
    (docId: string, title: string, content: string) => patchSharedDocument(docId, { title, rawText: content }),
    [patchSharedDocument]
  );
  const renameDocumentInSharedSession = useCallback(
    (docId: string, title: string) => patchSharedDocument(docId, { title }),
    [patchSharedDocument]
  );
  const moveDocumentInSharedSession = useCallback(
    (docId: string, folderId: string | null) => patchSharedDocument(docId, { folderId }),
    [patchSharedDocument]
  );

  const createFolderInSharedSession = useCallback(
    async (name: string, parentId: string | null): Promise<boolean> => {
      const res = await run(
        () =>
          v2Client.directoryAction({ action: "create", workspaceId: sharedWorkspaceId, name, parentId }),
        "ساخت پوشه ناموفق بود."
      );
      if (!res) return false;
      setActiveSharedSession((prev) => (prev ? { ...prev, folders: res.folders } : null));
      return true;
    },
    [sharedWorkspaceId, run]
  );

  const deleteDocInSharedSession = useCallback(
    async (docId: string) => {
      if (!sharedWorkspaceId) return;
      const res = await run(() => v2Client.trashDocument(sharedWorkspaceId, docId), "حذف سند ناموفق بود.");
      if (!res) return;
      updateSharedDocuments((docs) => docs.filter((d) => d.id !== docId));
      toast.info("سند به سطل بازیافت فضای اشتراکی رفت.");
    },
    [sharedWorkspaceId, run, updateSharedDocuments]
  );

  const exitSharedSession = useCallback(() => setActiveSharedSession(null), []);
  const dismissPendingHashShare = useCallback(() => setPendingHashShare(null), []);

  return {
    currentEmail,
    currentName,
    issuedGrants,
    shareLinks,
    incomingGrants,
    collaboratorDirectory,
    pendingIncomingCount,
    isBusy,
    shareTarget,
    setShareTarget,
    activeSharedSession,
    pendingHashShare,
    dismissPendingHashShare,
    getResourceAccessEntries,
    upsertUserAccess,
    updateGrantRole,
    revokeGrant,
    revokeAllGrantsForCollaborator,
    createShareLink,
    revokeShareLink,
    respondToIncomingGrant,
    openSharedGrant,
    redeemShareLinkInput,
    addNoteInSharedSession,
    uploadFilesInSharedSession,
    editNoteInSharedSession,
    renameDocumentInSharedSession,
    moveDocumentInSharedSession,
    createFolderInSharedSession,
    refreshSharedSession,
    refreshAccessState,
    deleteDocInSharedSession,
    exitSharedSession,
  };
}
