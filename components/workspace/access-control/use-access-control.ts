"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { useVault } from "@/components/providers/vault-provider";
import {
  buildCollaboratorDirectory,
  computeExpiryIso,
  getCapabilitiesForRole,
  isValidEmail,
  normalizeEmail,
  resolveResourceAccessList,
} from "@/lib/access-control/permission-resolver";
import { buildShareUrl, parseShareInput } from "@/lib/access-control/share-crypto";
import type {
  AccessGrant,
  ActiveSharedSession,
  ContainerType,
  GrantRole,
  ResourceAccessEntry,
  ShareDekWrapMode,
  ShareLinkRecord,
  ShareLinkRole,
  ShareTargetContext,
} from "@/lib/access-control/types";
import { v2Client, type V2AccessGrant, type V2ShareLink } from "@/lib/v2-client";
import type { GlobalLibraryState, PersianRagConfig, WorkspaceRecord } from "@/lib/types";

export interface PendingDekRotationPrompt {
  containerType: ContainerType;
  containerId: string;
  containerName: string;
  revokedGranteeLabel: string;
}

export interface PendingHashShareRedemption {
  rawInput: string;
  token: string;
  linkSecret: string | null;
}

export function generateRandomSharePassphrase(): string {
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  const bytes = new Uint8Array(12);
  if (typeof globalThis.crypto !== "undefined" && globalThis.crypto.getRandomValues) {
    globalThis.crypto.getRandomValues(bytes);
  }
  const chars = Array.from(bytes).map((b) => alphabet[b % alphabet.length]);
  return `${chars.slice(0, 4).join("")}-${chars.slice(4, 8).join("")}-${chars.slice(8, 12).join("")}`;
}

function mapV2GrantToUi(g: V2AccessGrant): AccessGrant {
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
    resourceType:
      g.containerType === "global_library" && g.targetType === "folder"
        ? "global_folder"
        : g.containerType === "global_library" && g.targetType === "document"
          ? "global_document"
          : g.targetType,
    resourceId: g.targetId,
    resourceLabel: g.targetLabel,
    role:
      g.effect === "deny"
        ? "deny"
        : g.role === "admin"
          ? "admin"
          : g.role === "editor"
            ? "editor"
            : "viewer",
    status:
      g.status === "accepted"
        ? "active"
        : g.status === "declined"
          ? "declined"
          : g.status === "revoked"
            ? "revoked"
            : "pending",
    createdAt: g.createdAt,
    updatedAt: g.updatedAt,
    expiresAt: null,
    isVaultEncrypted: false,
  };
}

function mapV2LinkToUi(l: V2ShareLink, rawToken?: string): ShareLinkRecord {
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
    shareUrl: rawToken
      ? buildShareUrl(typeof window !== "undefined" ? window.location.origin : "http://localhost:3000", token)
      : "",
    createdAt: l.createdAt,
    updatedAt: l.createdAt,
    expiresAt: l.expiresAt || "",
    maxUses: l.maxUses,
    usedCount: l.useCount,
    isVaultEncrypted: false,
  };
}

export function useAccessControl(params: {
  workspaces: WorkspaceRecord[];
  globalLibrary: GlobalLibraryState;
  ragConfig: PersianRagConfig;
  airGapped: boolean;
}) {
  const { workspaces, globalLibrary } = params;
  const { user, authReady } = useAuth();
  const vault = useVault();

  const isCloudMode = Boolean(authReady && user);
  const currentUid = user?.uid ?? "";
  const currentEmail = normalizeEmail(user?.email ?? "");
  const currentName = user?.displayName || user?.email || "کاربر سامانه";

  const [issuedGrants, setIssuedGrants] = useState<AccessGrant[]>([]);
  const [shareLinks, setShareLinks] = useState<ShareLinkRecord[]>([]);
  const [incomingGrants, setIncomingGrants] = useState<AccessGrant[]>([]);
  const [isLoadingAccess, setIsLoadingAccess] = useState(false);
  const [isBusy, setIsBusy] = useState(false);
  const [shareTarget, setShareTarget] = useState<ShareTargetContext | null>(null);
  const [activeSharedSession, setActiveSharedSession] = useState<ActiveSharedSession | null>(null);
  const [pendingDekRotationPrompt, setPendingDekRotationPrompt] =
    useState<PendingDekRotationPrompt | null>(null);
  const [pendingHashShare, setPendingHashShare] = useState<PendingHashShareRedemption | null>(null);

  const refreshAccessState = useCallback(async () => {
    if (!user) return;
    setIsLoadingAccess(true);
    try {
      const [outRes, inRes, linksRes] = await Promise.all([
        v2Client.listAccessGrants(),
        v2Client.listIncomingGrants(),
        v2Client.listShareLinks(),
      ]);
      setIssuedGrants((outRes.grants || []).map(mapV2GrantToUi));
      setIncomingGrants((inRes.grants || []).map(mapV2GrantToUi));
      setShareLinks((linksRes.shareLinks || []).map((l) => mapV2LinkToUi(l)));
    } catch {
      // Non-fatal on initial load.
    } finally {
      setIsLoadingAccess(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authReady || !user) return;
    void refreshAccessState();
  }, [authReady, user, refreshAccessState]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hash = window.location.hash || "";
    if (!hash.includes("share=")) return;
    const parsed = parseShareInput(window.location.href);
    if (parsed) {
      setPendingHashShare({
        rawInput: window.location.href,
        token: parsed.token,
        linkSecret: parsed.linkSecret,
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

  const activeShareLinksCount = useMemo(
    () => shareLinks.filter((l) => l.status === "active").length,
    [shareLinks]
  );

  const getResourceAccessEntries = useCallback(
    (target: ShareTargetContext): ResourceAccessEntry[] => {
      const ws =
        target.containerType === "workspace"
          ? workspaces.find((w) => w.id === target.containerId)
          : null;
      const folders = target.containerType === "global_library" ? globalLibrary.folders : ws?.folders || [];
      return resolveResourceAccessList({
        ownerId: user?.uid || "",
        containerType: target.containerType,
        containerId: target.containerId,
        resourceType: target.resourceType,
        resourceId: target.resourceId,
        folderId: target.folderId ?? null,
        folders,
        grants: issuedGrants,
      });
    },
    [issuedGrants, workspaces, globalLibrary.folders, user?.uid]
  );

  const getResourceCollaboratorCount = useCallback(
    (target: ShareTargetContext) => getResourceAccessEntries(target).length,
    [getResourceAccessEntries]
  );

  const upsertUserAccess = useCallback(
    async (input: {
      target: ShareTargetContext;
      email: string;
      displayName?: string;
      role: GrantRole;
      expiryPreset: "never" | "24h" | "7d" | "30d";
      sharePassphrase?: string;
    }) => {
      const normalized = normalizeEmail(input.email);
      if (!isValidEmail(normalized)) {
        toast.error("نشانی ایمیل واردشده معتبر نیست.");
        return null;
      }
      setIsBusy(true);
      try {
        const res = await v2Client.createAccessGrant({
          memberEmail: normalized,
          memberName: input.displayName || normalized.split("@")[0],
          containerType: input.target.containerType,
          workspaceId: input.target.containerType === "workspace" ? input.target.containerId : null,
          targetType:
            input.target.resourceType === "global_folder"
              ? "folder"
              : input.target.resourceType === "global_document"
                ? "document"
                : input.target.resourceType,
          targetId: input.target.resourceId,
          targetLabel: input.target.resourceLabel,
          role: input.role === "deny" ? "viewer" : input.role,
          effect: input.role === "deny" ? "deny" : "allow",
          expiresAt: computeExpiryIso(input.expiryPreset),
        });
        const mapped = mapV2GrantToUi(res.grant);
        setIssuedGrants((prev) => [mapped, ...prev.filter((g) => g.id !== mapped.id)]);
        toast.success(`دسترسی «${normalized}» با موفقیت ثبت شد.`);
        return mapped;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "ثبت دسترسی ناموفق بود.");
        return null;
      } finally {
        setIsBusy(false);
      }
    },
    []
  );

  const updateGrantRole = useCallback(async (grantId: string, role: GrantRole) => {
    if (role === "deny") return;
    setIsBusy(true);
    try {
      const res = await v2Client.updateAccessGrant(grantId, { role });
      const mapped = mapV2GrantToUi(res.grant);
      setIssuedGrants((prev) => prev.map((g) => (g.id === grantId ? mapped : g)));
      toast.success("نقش همکار به‌روزرسانی شد.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "تغییر نقش ناموفق بود.");
    } finally {
      setIsBusy(false);
    }
  }, []);

  const revokeGrant = useCallback(
    async (grantId: string) => {
      const existing = issuedGrants.find((g) => g.id === grantId);
      setIsBusy(true);
      try {
        await v2Client.revokeAccessGrant(grantId);
        setIssuedGrants((prev) => prev.filter((g) => g.id !== grantId));
        toast.info("دسترسی همکار لغو شد.");
        if (existing && vault.status === "unlocked") {
          setPendingDekRotationPrompt({
            containerType: existing.containerType,
            containerId: existing.containerId,
            containerName: existing.containerName,
            revokedGranteeLabel: existing.granteeEmailNormalized,
          });
        }
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "لغو دسترسی ناموفق بود.");
      } finally {
        setIsBusy(false);
      }
    },
    [issuedGrants, vault.status]
  );

  const revokeAllGrantsForCollaborator = useCallback(
    async (email: string) => {
      const targetEmail = normalizeEmail(email);
      const matching = issuedGrants.filter((g) => normalizeEmail(g.granteeEmailNormalized) === targetEmail);
      for (const g of matching) {
        await revokeGrant(g.id);
      }
    },
    [issuedGrants, revokeGrant]
  );

  const createShareLink = useCallback(
    async (input: {
      target: ShareTargetContext;
      role: ShareLinkRole;
      expiryPreset: "24h" | "7d" | "30d";
      maxUses: number | null;
      vaultWrapMode?: ShareDekWrapMode;
      sharePassphrase?: string;
    }): Promise<ShareLinkRecord | null> => {
      setIsBusy(true);
      try {
        const res = await v2Client.createShareLink({
          containerType: input.target.containerType,
          workspaceId: input.target.containerType === "workspace" ? input.target.containerId : null,
          targetType:
            input.target.resourceType === "global_folder"
              ? "folder"
              : input.target.resourceType === "global_document"
                ? "document"
                : input.target.resourceType,
          targetId: input.target.resourceId,
          targetLabel: input.target.resourceLabel,
          role: input.role,
          expiresAt: computeExpiryIso(input.expiryPreset),
          maxUses: input.maxUses,
          password: input.sharePassphrase || undefined,
        });
        const mapped = mapV2LinkToUi(res.shareLink, res.rawToken);
        setShareLinks((prev) => [mapped, ...prev]);
        toast.success("لینک اشتراک‌گذاری ایجاد شد.");
        return mapped;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "ایجاد لینک اشتراک ناموفق بود.");
        return null;
      } finally {
        setIsBusy(false);
      }
    },
    []
  );

  const revokeShareLink = useCallback(async (linkId: string) => {
    setIsBusy(true);
    try {
      await v2Client.revokeShareLink(linkId);
      setShareLinks((prev) =>
        prev.map((l) => (l.id === linkId ? { ...l, status: "revoked" as const } : l))
      );
      toast.info("لینک اشتراک‌گذاری باطل شد.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "ابطال لینک ناموفق بود.");
    } finally {
      setIsBusy(false);
    }
  }, []);

  const respondToIncomingGrant = useCallback(
    async (grantId: string, decision: "accept" | "decline") => {
      setIsBusy(true);
      try {
        const res = await v2Client.respondIncomingGrant(grantId, decision);
        const mapped = mapV2GrantToUi(res.grant);
        setIncomingGrants((prev) => prev.map((g) => (g.id === grantId ? mapped : g)));
        toast.success(decision === "accept" ? "دعوت همکاری پذیرفته شد." : "دعوت همکاری رد شد.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "ثبت پاسخ به دعوت ناموفق بود.");
      } finally {
        setIsBusy(false);
      }
    },
    []
  );

  const openSharedGrant = useCallback(async (grant: AccessGrant) => {
    setIsBusy(true);
    try {
      const docsRes =
        grant.containerType === "workspace"
          ? await v2Client.listDocuments(grant.containerId)
          : { documents: [] };
      const wsList = await v2Client.listWorkspaces();
      const ws = wsList.workspaces.find((w) => w.id === grant.containerId);
      const effRole = grant.role === "deny" ? "none" : grant.role;
      setActiveSharedSession({
        grantId: grant.id,
        ownerId: grant.ownerId,
        ownerName: grant.ownerName,
        containerType: grant.containerType,
        containerId: grant.containerId,
        containerName: ws?.name || grant.containerName,
        resourceType: grant.resourceType,
        resourceId: grant.resourceId,
        resourceLabel: grant.resourceLabel,
        effectiveRole: effRole,
        capabilities: getCapabilitiesForRole(effRole),
        folders: ws?.folders || [],
        documents: docsRes.documents || [],
        isVaultEncrypted: false,
        isUnlocked: true,
        isPreviewDemo: false,
      });
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "بازگشایی فضای اشتراکی ناموفق بود.");
    } finally {
      setIsBusy(false);
    }
  }, []);

  const redeemShareLinkInput = useCallback(
    async (rawInput: string) => {
      const parsed = parseShareInput(rawInput);
      const token = parsed?.token || rawInput.trim();
      if (!token) {
        toast.error("کد یا لینک اشتراک معتبر نیست.");
        return null;
      }
      setIsBusy(true);
      try {
        const res = await v2Client.redeemShareLink(token);
        const mapped = mapV2GrantToUi(res.grant);
        setIncomingGrants((prev) => [mapped, ...prev.filter((g) => g.id !== mapped.id)]);
        setPendingHashShare(null);
        toast.success("لینک اشتراک‌گذاری فعال شد و به فهرست فضاهای اشتراکی افزوده شد.");
        return mapped;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "فعال‌سازی لینک اشتراک ناموفق بود.");
        return null;
      } finally {
        setIsBusy(false);
      }
    },
    []
  );

  const refreshSharedSession = useCallback(async () => {
    if (!activeSharedSession) return;
    const docsRes = await v2Client.listDocuments(activeSharedSession.containerId).catch(() => null);
    if (docsRes) {
      setActiveSharedSession((prev) => (prev ? { ...prev, documents: docsRes.documents } : null));
    }
  }, [activeSharedSession]);

  const addNoteInSharedSession = useCallback(
    async (title: string, content: string, folderId: string | null) => {
      if (!activeSharedSession) return;
      const res = await v2Client.uploadNoteJson({
        workspaceId: activeSharedSession.containerId,
        folderId,
        title,
        rawText: content,
        format: "note",
      });
      if (res.document) {
        setActiveSharedSession((prev) =>
          prev ? { ...prev, documents: [res.document!, ...prev.documents] } : null
        );
        toast.success("یادداشت در فضای اشتراکی ثبت شد.");
      }
    },
    [activeSharedSession]
  );

  const uploadFilesInSharedSession = useCallback(
    async (files: FileList | File[], folderId: string | null) => {
      if (!activeSharedSession) return;
      for (const file of Array.from(files)) {
        const fd = new FormData();
        fd.append("file", file);
        fd.append("workspaceId", activeSharedSession.containerId);
        if (folderId) fd.append("folderId", folderId);
        const res = await v2Client.uploadDocumentForm(fd);
        if (res.document) {
          setActiveSharedSession((prev) =>
            prev ? { ...prev, documents: [res.document!, ...prev.documents] } : null
          );
        }
      }
      toast.success("فایل‌ها در فضای اشتراکی بارگذاری شدند.");
    },
    [activeSharedSession]
  );

  const editNoteInSharedSession = useCallback(
    async (docId: string, title: string, content: string): Promise<boolean> => {
      if (!activeSharedSession) return false;
      try {
        const res = await v2Client.patchDocument(activeSharedSession.containerId, docId, {
          title,
          rawText: content,
        });
        setActiveSharedSession((prev) =>
          prev
            ? { ...prev, documents: prev.documents.map((d) => (d.id === docId ? res.document : d)) }
            : null
        );
        return true;
      } catch {
        return false;
      }
    },
    [activeSharedSession]
  );

  const renameDocumentInSharedSession = useCallback(
    async (docId: string, title: string): Promise<boolean> => {
      if (!activeSharedSession) return false;
      try {
        const res = await v2Client.patchDocument(activeSharedSession.containerId, docId, { title });
        setActiveSharedSession((prev) =>
          prev
            ? { ...prev, documents: prev.documents.map((d) => (d.id === docId ? res.document : d)) }
            : null
        );
        return true;
      } catch {
        return false;
      }
    },
    [activeSharedSession]
  );

  const moveDocumentInSharedSession = useCallback(
    async (docId: string, folderId: string | null): Promise<boolean> => {
      if (!activeSharedSession) return false;
      try {
        const res = await v2Client.patchDocument(activeSharedSession.containerId, docId, { folderId });
        setActiveSharedSession((prev) =>
          prev
            ? { ...prev, documents: prev.documents.map((d) => (d.id === docId ? res.document : d)) }
            : null
        );
        return true;
      } catch {
        return false;
      }
    },
    [activeSharedSession]
  );

  const createFolderInSharedSession = useCallback(
    async (name: string, parentId: string | null): Promise<boolean> => {
      if (!activeSharedSession) return false;
      try {
        const res = await v2Client.directoryAction({
          action: "create",
          workspaceId: activeSharedSession.containerId,
          name,
          parentId,
        });
        if (res.folders) {
          setActiveSharedSession((prev) => (prev ? { ...prev, folders: res.folders! } : null));
        }
        return true;
      } catch {
        return false;
      }
    },
    [activeSharedSession]
  );

  const deleteDocInSharedSession = useCallback(
    async (docId: string) => {
      if (!activeSharedSession) return;
      await v2Client.trashDocument(activeSharedSession.containerId, docId);
      setActiveSharedSession((prev) =>
        prev ? { ...prev, documents: prev.documents.filter((d) => d.id !== docId) } : null
      );
      toast.info("سند از فضای اشتراکی حذف شد.");
    },
    [activeSharedSession]
  );

  const unlockSharedSessionWithPassphrase = useCallback(async () => true, []);
  const exitSharedSession = useCallback(() => setActiveSharedSession(null), []);
  const dismissDekRotationPrompt = useCallback(() => setPendingDekRotationPrompt(null), []);
  const dismissPendingHashShare = useCallback(() => setPendingHashShare(null), []);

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
    exitSharedSession,
  };
}
