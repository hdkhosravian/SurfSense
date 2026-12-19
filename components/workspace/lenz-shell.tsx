"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import {
  Compass,
  Lock,
  LogOut,
  Menu,
  MessageSquarePlus,
  Plus,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { AuthScreen } from "@/components/auth/auth-screen";
import { useAuth } from "@/components/providers/auth-provider";
import { useVault } from "@/components/providers/vault-provider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { TooltipProvider } from "@/components/ui/tooltip";
import {
  MOBILE_BOTTOM_NAV_ITEMS,
  NAV_ITEMS,
} from "@/components/workspace/nav-config";
import { NavigationRail } from "@/components/workspace/navigation-rail";
import { ResearchDesk } from "@/components/workspace/research-desk";
import { useWorkspaceStore } from "@/components/workspace/use-workspace-store";
import { VaultDialogs } from "@/components/workspace/vault-dialogs";
import { ContextualShareDialog } from "@/components/workspace/access-control/contextual-share-dialog";
import {
  useAccessControl,
  type PendingDekRotationPrompt,
} from "@/components/workspace/access-control/use-access-control";
import { toPersianDigits } from "@/lib/research-engine";
import { INITIAL_MODELS } from "@/lib/seed-data";
import type {
  FolderItem,
  NavSection,
  SourceDocument,
  WorkspaceRecord,
} from "@/lib/types";

function ViewLoadingSkeleton() {
  return (
    <div
      role="status"
      aria-label="در حال بارگذاری بخش"
      className="flex flex-col gap-4 lg:h-full animate-pulse"
    >
      <div className="h-24 rounded-2xl border border-border bg-card/80" />
      <div className="grid flex-1 grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 min-h-[340px] rounded-2xl border border-border bg-card/70" />
        <div className="hidden lg:block lg:col-span-4 rounded-2xl border border-border bg-card/70" />
      </div>
    </div>
  );
}

const DocumentVault = dynamic(
  () =>
    import("@/components/workspace/document-vault").then(
      (mod) => mod.DocumentVault
    ),
  { loading: ViewLoadingSkeleton }
);

const ArtifactAtelier = dynamic(
  () =>
    import("@/components/workspace/artifact-atelier").then(
      (mod) => mod.ArtifactAtelier
    ),
  { loading: ViewLoadingSkeleton }
);

const RedlineStudio = dynamic(
  () =>
    import("@/components/workspace/redline-studio").then(
      (mod) => mod.RedlineStudio
    ),
  { loading: ViewLoadingSkeleton }
);

const PrivacySettings = dynamic(
  () =>
    import("@/components/workspace/privacy-settings").then(
      (mod) => mod.PrivacySettings
    ),
  { loading: ViewLoadingSkeleton }
);

const GlobalLibraryView = dynamic(
  () =>
    import("@/components/workspace/global-library/global-library-view").then(
      (mod) => mod.GlobalLibraryView
    ),
  { loading: ViewLoadingSkeleton }
);

const AccessHubView = dynamic(
  () =>
    import("@/components/workspace/access-control/access-hub-view").then(
      (mod) => mod.AccessHubView
    ),
  { loading: ViewLoadingSkeleton }
);

const SharedSessionView = dynamic(
  () =>
    import("@/components/workspace/access-control/shared-session-view").then(
      (mod) => mod.SharedSessionView
    ),
  { loading: ViewLoadingSkeleton }
);

export function LenzShell() {
  const store = useWorkspaceStore();
  const { user, authReady, authBusy, logout } = useAuth();
  const vault = useVault();
  const access = useAccessControl({
    workspaces: store.workspaces,
    globalLibrary: store.globalLibrary,
    ragConfig: store.ragConfig,
    airGapped: store.airGapped,
  });

  const [activeNav, setActiveNav] = useState<NavSection>("research");
  const [settingsTabRequest, setSettingsTabRequest] = useState<string>("domains");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [wsDialogMode, setWsDialogMode] = useState<"create" | "rename" | null>(
    null
  );
  const [wsNameInput, setWsNameInput] = useState("");
  const [wsDescInput, setWsDescInput] = useState("");
  const [wsDomainInput, setWsDomainInput] = useState<string>("corporate_governance");
  const [wsScaffoldFolders, setWsScaffoldFolders] = useState<boolean>(true);
  const [newNoteSignal, setNewNoteSignal] = useState(0);
  const [generateArtifactSignal, setGenerateArtifactSignal] = useState(0);
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  // Lock page scroll and allow Escape dismissal while the mobile drawer is open
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [mobileMenuOpen]);

  const handleOpenCreateWorkspace = useCallback(() => {
    setWsNameInput("");
    setWsDescInput("");
    setWsDomainInput("corporate_governance");
    setWsScaffoldFolders(true);
    setWsDialogMode("create");
  }, []);

  const handleOpenRenameWorkspace = useCallback(() => {
    setWsNameInput(store.activeWorkspace.name);
    setWsDescInput(store.activeWorkspace.description);
    setWsDialogMode("rename");
  }, [store.activeWorkspace.name, store.activeWorkspace.description]);

  const handleSaveWorkspaceDialog = (e: React.FormEvent) => {
    e.preventDefault();
    if (!wsNameInput.trim()) return;
    if (wsDialogMode === "create") {
      store.createWorkspace(wsNameInput, wsDescInput, {
        domainKey: wsDomainInput,
        scaffoldDefaultFolders: wsScaffoldFolders,
      });
    } else if (wsDialogMode === "rename") {
      store.renameActiveWorkspace(wsNameInput, wsDescInput);
    }
    setWsDialogMode(null);
    setWsNameInput("");
    setWsDescInput("");
  };

  const handleInspectDocumentInVault = useCallback(
    (docId: string) => {
      store.setSelectedVaultDocId(docId);
      setActiveNav("vault");
    },
    [store]
  );

  const handleInspectGlobalDocument = useCallback(
    (docId: string) => {
      store.setSelectedGlobalDocId(docId);
      setActiveNav("global-library");
    },
    [store]
  );

  const handleAskAboutDocument = useCallback(
    (doc: { id: string }) => {
      store.focusScopeOnDocument(doc.id);
      setActiveNav("research");
      toast.success("دامنه پژوهش روی این سند متمرکز شد.");
    },
    [store]
  );

  const handleImportMarkdownArchive = useCallback(() => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".md,.markdown,.txt,.zip";
    input.multiple = true;
    input.onchange = async () => {
      const files = Array.from(input.files ?? []);
      if (files.length === 0) return;
      let importedCount = 0;
      for (const file of files) {
        try {
          if (file.name.toLowerCase().endsWith(".zip")) {
            const JSZip = (await import("jszip")).default;
            const zip = await JSZip.loadAsync(await file.arrayBuffer());
            const mdEntries = Object.values(zip.files).filter(
              (entry) =>
                !entry.dir &&
                /\.(md|markdown|txt)$/i.test(entry.name) &&
                !entry.name.startsWith("__MACOSX/")
            );
            for (const entry of mdEntries.slice(0, 30)) {
              const text = (await entry.async("string")).trim();
              if (!text) continue;
              const baseName =
                entry.name.split("/").pop()?.replace(/\.(md|markdown|txt)$/i, "") ||
                entry.name;
              const res = store.addNote(baseName, text, null);
              if (res.ok) importedCount += 1;
            }
          } else {
            const text = (await file.text()).trim();
            if (!text) continue;
            const baseName = file.name.replace(/\.(md|markdown|txt)$/i, "") || file.name;
            const res = store.addNote(baseName, text, null);
            if (res.ok) importedCount += 1;
          }
        } catch {
          toast.error(`خواندن فایل «${file.name}» ناموفق بود.`);
        }
      }
      if (importedCount > 0) {
        toast.success(
          `${toPersianDigits(importedCount)} سند Markdown با موفقیت وارد کتابخانه شد.`
        );
      } else {
        toast.warning("هیچ فایل متنی یا Markdown معتبری در انتخاب شما یافت نشد.");
      }
    };
    input.click();
  }, [store]);

  useEffect(() => {
    if (access.pendingHashShare) {
      setActiveNav("access");
    }
  }, [access.pendingHashShare]);

  const handleSelectNav = useCallback(
    (nav: NavSection) => {
      if (access.activeSharedSession) {
        access.exitSharedSession();
      }
      setActiveNav(nav);
    },
    [access]
  );

  const isVaultEnabledForAccount = vault.status !== "uninitialized";

  const handleShareWorkspace = useCallback(
    (ws: WorkspaceRecord) => {
      access.setShareTarget({
        containerType: "workspace",
        containerId: ws.id,
        containerName: ws.name,
        resourceType: "workspace",
        resourceId: ws.id,
        resourceLabel: ws.name,
        isVaultEncrypted: isVaultEnabledForAccount,
      });
    },
    [access, isVaultEnabledForAccount]
  );

  const handleShareFolder = useCallback(
    (folder: FolderItem) => {
      access.setShareTarget({
        containerType: "workspace",
        containerId: store.activeWorkspace.id,
        containerName: store.activeWorkspace.name,
        resourceType: "folder",
        resourceId: folder.id,
        resourceLabel: folder.name,
        isVaultEncrypted: isVaultEnabledForAccount,
      });
    },
    [access, store.activeWorkspace.id, store.activeWorkspace.name, isVaultEnabledForAccount]
  );

  const handleShareDocument = useCallback(
    (doc: SourceDocument) => {
      access.setShareTarget({
        containerType: "workspace",
        containerId: store.activeWorkspace.id,
        containerName: store.activeWorkspace.name,
        resourceType: "document",
        resourceId: doc.id,
        resourceLabel: doc.title,
        folderId: doc.folderId ?? null,
        isVaultEncrypted: isVaultEnabledForAccount,
      });
    },
    [access, store.activeWorkspace.id, store.activeWorkspace.name, isVaultEnabledForAccount]
  );

  const handleShareGlobalLibrary = useCallback(() => {
    access.setShareTarget({
      containerType: "global_library",
      containerId: "main",
      containerName: store.globalLibrary.name,
      resourceType: "global_library",
      resourceId: "main",
      resourceLabel: store.globalLibrary.name,
      isVaultEncrypted: isVaultEnabledForAccount,
    });
  }, [access, store.globalLibrary.name, isVaultEnabledForAccount]);

  const handleShareGlobalFolder = useCallback(
    (folder: FolderItem) => {
      access.setShareTarget({
        containerType: "global_library",
        containerId: "main",
        containerName: store.globalLibrary.name,
        resourceType: "global_folder",
        resourceId: folder.id,
        resourceLabel: folder.name,
        isVaultEncrypted: isVaultEnabledForAccount,
      });
    },
    [access, store.globalLibrary.name, isVaultEnabledForAccount]
  );

  const handleShareGlobalDocument = useCallback(
    (doc: SourceDocument) => {
      access.setShareTarget({
        containerType: "global_library",
        containerId: "main",
        containerName: store.globalLibrary.name,
        resourceType: "global_document",
        resourceId: doc.id,
        resourceLabel: doc.title,
        folderId: doc.folderId ?? null,
        isVaultEncrypted: isVaultEnabledForAccount,
      });
    },
    [access, store.globalLibrary.name, isVaultEnabledForAccount]
  );

  const handleRotatePromptedDek = useCallback(
    async (prompt: PendingDekRotationPrompt) => {
      if (prompt.containerType === "global_library") {
        const ok = await store.rotateGlobalLibraryEncryptionKey();
        if (ok) access.dismissDekRotationPrompt();
      } else {
        store.selectWorkspace(prompt.containerId);
        const ok = await store.rotateActiveWorkspaceEncryptionKey(prompt.containerId);
        if (ok) access.dismissDekRotationPrompt();
      }
    },
    [access, store]
  );

  const currentNavMeta =
    NAV_ITEMS.find((n) => n.id === activeNav) ?? NAV_ITEMS[0];

  const reducedMotionSetting =
    store.reduceMotion === "on"
      ? "always"
      : store.reduceMotion === "off"
        ? "never"
        : "user";

  const renderPrimaryHeaderAction = () => {
    if (activeNav === "research") {
      return (
        <Button
          type="button"
          size="sm"
          onClick={() => {
            store.createThread();
            setActiveNav("research");
          }}
          className="h-9 sm:h-9 px-3 whitespace-nowrap shrink-0"
        >
          <MessageSquarePlus className="h-4 w-4" />
          <span>پژوهش تازه</span>
        </Button>
      );
    }
    if (activeNav === "vault") {
      return (
        <Button
          type="button"
          size="sm"
          className="h-9 sm:h-9 px-3 whitespace-nowrap shrink-0"
          onClick={() => setNewNoteSignal((n) => n + 1)}
        >
          <Plus className="h-4 w-4" />
          <span>یادداشت جدید</span>
        </Button>
      );
    }
    if (activeNav === "atelier") {
      return (
        <Button
          type="button"
          size="sm"
          className="h-9 sm:h-9 px-3 whitespace-nowrap shrink-0"
          onClick={() => setGenerateArtifactSignal((n) => n + 1)}
        >
          <Sparkles className="h-4 w-4" />
          <span>تولید خروجی</span>
        </Button>
      );
    }
    return (
      <Button
        type="button"
        size="sm"
        className="h-9 sm:h-9 px-3 whitespace-nowrap shrink-0"
        onClick={() => setActiveNav("research")}
      >
        <Compass className="h-4 w-4" />
        <span>میز پژوهش</span>
      </Button>
    );
  };

  if (!authReady) {
    return (
      <div
        dir="rtl"
        className="min-h-dvh bg-background text-foreground flex items-center justify-center p-6"
      >
        <div className="flex flex-col items-center gap-3 text-sm text-muted-foreground">
          <Compass className="h-7 w-7 text-primary animate-spin" />
          <span>در حال بررسی نشست امن سامانه لنز…</span>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <MotionConfig reducedMotion={hasMounted ? reducedMotionSetting : "never"}>
      <TooltipProvider>
        <div className="flex min-h-dvh lg:h-screen w-full lg:overflow-hidden bg-background text-foreground">
          {/* Desktop Right-Edge Architectural Rail (RTL Start) */}
          <aside className="hidden lg:block lg:w-[236px] xl:w-[264px] shrink-0 border-l border-border bg-card">
            <NavigationRail
              activeNav={activeNav}
              onSelectNav={handleSelectNav}
              workspaces={store.workspaces}
              activeWorkspace={store.activeWorkspace}
              activeDomainProfile={store.activeDomainProfile}
              onSelectWorkspace={store.selectWorkspace}
              onShareWorkspace={handleShareWorkspace}
              onOpenCreateWorkspace={handleOpenCreateWorkspace}
              onOpenRenameWorkspace={handleOpenRenameWorkspace}
              onDeleteWorkspace={store.deleteWorkspace}
              darkMode={store.darkMode}
              onToggleTheme={store.toggleTheme}
              airGapped={store.airGapped}
              globalDocCount={store.globalLibrary.documents.length}
              pendingInviteCount={access.pendingIncomingCount}
            />
          </aside>

          {/* Mobile/Tablet Animated Slide-Over Navigation & Workspace Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <div
                role="dialog"
                aria-modal="true"
                aria-label="فهرست فضاهای کاری و ناوبری"
                className="fixed inset-0 z-50 flex lg:hidden"
              >
                <motion.div
                  initial={{ x: "100%" }}
                  animate={{ x: 0 }}
                  exit={{ x: "100%" }}
                  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                  className="relative z-10 w-[292px] max-w-[86vw] h-full bg-card border-l border-border shadow-2xl pb-safe"
                >
                  <NavigationRail
                    activeNav={activeNav}
                    onSelectNav={handleSelectNav}
                    workspaces={store.workspaces}
                    activeWorkspace={store.activeWorkspace}
                    activeDomainProfile={store.activeDomainProfile}
                    onSelectWorkspace={store.selectWorkspace}
                    onShareWorkspace={(ws) => {
                      setMobileMenuOpen(false);
                      handleShareWorkspace(ws);
                    }}
                    onOpenCreateWorkspace={handleOpenCreateWorkspace}
                    onOpenRenameWorkspace={handleOpenRenameWorkspace}
                    onDeleteWorkspace={store.deleteWorkspace}
                    darkMode={store.darkMode}
                    onToggleTheme={store.toggleTheme}
                    airGapped={store.airGapped}
                    globalDocCount={store.globalLibrary.documents.length}
                    pendingInviteCount={access.pendingIncomingCount}
                    onCloseMobileMenu={() => setMobileMenuOpen(false)}
                  />
                </motion.div>
                <motion.button
                  type="button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.18 }}
                  aria-label="بستن پس‌زمینه فهرست"
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex-1 bg-black/45 backdrop-blur-[2px] cursor-pointer"
                />
              </div>
            )}
          </AnimatePresence>

          {/* Main Viewport Area */}
          <div className="flex min-w-0 flex-1 flex-col lg:overflow-hidden">
            {/* Compact Mobile Top Bar (48px mobile / 56px desktop — keeps sticky chrome <= 14%) */}
            <header className="sticky top-0 z-30 flex h-12 lg:h-14 shrink-0 items-center justify-between gap-2 sm:gap-4 border-b border-border bg-card/92 px-2.5 sm:px-6 backdrop-blur-md">
              <div className="flex items-center gap-1.5 sm:gap-3 min-w-0">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => setMobileMenuOpen(true)}
                  aria-label="باز کردن فهرست فضاهای کاری و تنظیمات ظاهری"
                  className="lg:hidden h-11 w-11 shrink-0 rounded-xl"
                >
                  <Menu className="h-5 w-5" />
                </Button>

                <div className="flex flex-col sm:flex-row sm:items-center sm:gap-2 min-w-0">
                  <span className="text-sm font-semibold text-foreground leading-tight whitespace-nowrap truncate">
                    {activeNav === "redline"
                      ? store.activeDomainProfile.uiLabels.reviewNavTitle
                      : currentNavMeta.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden sm:inline text-muted-foreground/60"
                  >
                    /
                  </span>
                  <span className="text-[11px] sm:text-xs text-muted-foreground leading-tight truncate max-w-[140px] sm:max-w-[240px]">
                    {access.activeSharedSession
                      ? `اشتراکی · ${access.activeSharedSession.ownerName}`
                      : activeNav === "global-library"
                        ? "سراسری در تمام فضاهای کاری"
                        : activeNav === "access"
                          ? "مدیریت کاربران، نقش‌ها و فایل‌های اشتراکی"
                          : store.activeWorkspace.name}
                  </span>
                </div>
              </div>

              <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground persian-nums whitespace-nowrap shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    setSettingsTabRequest("domains");
                    setActiveNav("privacy");
                  }}
                  title="مدیریت دامنه تخصصی و استودیوی پرامپت‌ها"
                  className="text-primary font-medium hover:underline cursor-pointer"
                >
                  {store.activeDomainProfile.uiLabels.workspaceBadge}
                </button>
                <span aria-hidden="true">·</span>
                <span
                  title={`${toPersianDigits(store.resolvedScope.workspaceReadyDocs.length)} سند فضای کاری + ${toPersianDigits(store.resolvedScope.globalReadyDocs.length)} سند مخزن سراسری`}
                >
                  {toPersianDigits(store.resolvedScope.workspaceReadyDocs.length)} سند فضای کاری
                  {store.resolvedScope.globalReadyDocs.length > 0
                    ? ` + ${toPersianDigits(store.resolvedScope.globalReadyDocs.length)} سراسری`
                    : ""}
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {store.airGapped ? "حالت کاملاً آفلاین" : "اتصال کنترل‌شده"}
                </span>
                {authReady && user && (
                  <>
                    <span aria-hidden="true">·</span>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={authBusy}
                      onClick={() => {
                        void logout()
                          .then(() => toast.info("از حساب کاربری خارج شدید."))
                          .catch(() => toast.error("خروج از حساب ناموفق بود."));
                      }}
                      className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                      title={user.email || user.displayName || "حساب کاربری"}
                    >
                      <LogOut className="h-3.5 w-3.5" />
                      <span className="max-w-[120px] truncate">
                        {user.displayName || user.email}
                      </span>
                    </Button>
                  </>
                )}
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {vault.status === "unlocked" && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      vault.lockVault("manual");
                      toast.info("گاوصندوق رمزنگاری قفل شد.");
                    }}
                    aria-label="قفل گاوصندوق"
                    className="h-9 px-2.5 whitespace-nowrap shrink-0"
                  >
                    <Lock className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">قفل گاوصندوق</span>
                  </Button>
                )}
                {renderPrimaryHeaderAction()}
              </div>
            </header>

            {/* Workspace Viewport */}
            <main className="flex-1 lg:min-h-0 lg:overflow-hidden px-2.5 pt-2.5 pb-[calc(4.5rem+env(safe-area-inset-bottom,0px))] sm:p-5 sm:pb-[calc(5rem+env(safe-area-inset-bottom,0px))] lg:pb-5">
              <motion.div
                key={`${store.activeWorkspace.id}-${activeNav}-${access.activeSharedSession?.grantId ?? "own"}`}
                initial={hasMounted ? { opacity: 0, y: 4 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="lg:h-full lg:min-h-0"
              >
                {access.activeSharedSession ? (
                  <SharedSessionView
                    session={access.activeSharedSession}
                    ragConfig={store.ragConfig}
                    airGapped={store.airGapped}
                    isBusy={access.isBusy}
                    onExit={access.exitSharedSession}
                    onRefresh={access.refreshSharedSession}
                    onUnlockWithPassphrase={
                      access.unlockSharedSessionWithPassphrase
                    }
                    onAddNote={access.addNoteInSharedSession}
                    onUploadFiles={access.uploadFilesInSharedSession}
                    onEditNote={access.editNoteInSharedSession}
                    onRenameDocument={access.renameDocumentInSharedSession}
                    onMoveDocument={access.moveDocumentInSharedSession}
                    onCreateFolder={access.createFolderInSharedSession}
                    onDeleteDocument={access.deleteDocInSharedSession}
                  />
                ) : (
                  <>
                {activeNav === "research" && (
                  <ResearchDesk
                    threads={store.activeWorkspace.threads}
                    activeThreadId={store.effectiveThreadId}
                    onSelectThread={store.setActiveThreadId}
                    onCreateThread={store.createThread}
                    onRenameThread={store.renameThread}
                    onDeleteThread={store.deleteThread}
                    documents={store.activeWorkspace.documents}
                    folders={store.activeWorkspace.folders}
                    scope={store.activeWorkspace.scope}
                    scopedReadyCount={store.resolvedScope.counts.ready}
                    onToggleDocumentScope={store.toggleDocumentScope}
                    onToggleFolderScope={store.toggleFolderScope}
                    onToggleAllScope={store.toggleAllScope}
                    onSendMessage={store.sendMessage}
                    onStopGenerating={store.stopGenerating}
                    onRetryLastMessage={store.retryLastMessage}
                    onDecideAgentStep={store.decideAgentStep}
                    isSending={store.isSending}
                    onInspectDocumentInVault={handleInspectDocumentInVault}
                    ragProfile={store.ragConfig.profile}
                    onChangeRagProfile={store.setRagProfile}
                    globalDocuments={store.globalLibrary.documents}
                    globalFolders={store.globalLibrary.folders}
                    globalLibraryPolicy={store.activeWorkspace.globalLibraryPolicy}
                    globalEnabledInWorkspace={
                      store.resolvedScope.globalEnabledInWorkspace
                    }
                    globalEnabledInThread={
                      store.resolvedScope.globalEnabledInThread
                    }
                    globalReadyCount={store.resolvedScope.globalReadyDocs.length}
                    excludedStagingCount={
                      store.resolvedScope.excludedStagingCount
                    }
                    onToggleWorkspaceGlobalLibrary={
                      store.toggleWorkspaceGlobalLibrary
                    }
                    onToggleWorkspaceGlobalScopeAll={
                      store.toggleWorkspaceGlobalScopeAll
                    }
                    onToggleWorkspaceGlobalFolderScope={
                      store.toggleWorkspaceGlobalFolderScope
                    }
                    onToggleWorkspaceGlobalDocScope={
                      store.toggleWorkspaceGlobalDocScope
                    }
                    onToggleThreadGlobalLibrary={store.toggleThreadGlobalLibrary}
                    onInspectGlobalDocument={handleInspectGlobalDocument}
                    onOpenGlobalLibrary={() => setActiveNav("global-library")}
                    domainProfile={store.activeDomainProfile}
                  />
                )}

                {activeNav === "vault" && (
                  <DocumentVault
                    documents={store.activeWorkspace.documents}
                    folders={store.activeWorkspace.folders}
                    scope={store.activeWorkspace.scope}
                    selectedDocId={store.selectedVaultDocId}
                    onSelectDoc={store.setSelectedVaultDocId}
                    onToggleDocumentScope={store.toggleDocumentScope}
                    onAddNote={store.addNote}
                    onEditNote={store.editNote}
                    onRenameDocument={store.renameDocument}
                    onMoveDocumentToFolder={store.moveDocumentToFolder}
                    onRetryOrCompleteDocument={store.retryOrCompleteDocument}
                    onImportWebLink={store.importWebLinkViaApi}
                    onSearchSearx={store.searchSearxViaApi}
                    onAddFolder={store.addFolder}
                    onUpdateFolder={store.updateFolder}
                    onToggleFolderUploadPolicy={store.toggleFolderUploadPolicy}
                    onDeleteFolder={store.deleteFolder}
                    onUploadFiles={store.uploadFiles}
                    onRunTransform={store.runTransform}
                    isTransforming={store.isTransformingDoc}
                    onDeleteDocument={store.deleteDocument}
                    onAskAboutDocument={handleAskAboutDocument}
                    openNewNoteSignal={newNoteSignal}
                    globalLibraryEnabled={
                      store.resolvedScope.globalEnabledInWorkspace
                    }
                    globalReadyCount={store.resolvedScope.globalReadyDocs.length}
                    globalFolders={store.globalLibrary.folders}
                    onToggleWorkspaceGlobalLibrary={
                      store.toggleWorkspaceGlobalLibrary
                    }
                    onOpenGlobalLibrary={() => setActiveNav("global-library")}
                    onPromoteDocToGlobal={store.promoteWorkspaceDocToGlobal}
                    onShareWorkspace={() =>
                      handleShareWorkspace(store.activeWorkspace)
                    }
                    onShareFolder={handleShareFolder}
                    onShareDocument={handleShareDocument}
                    reindexingDocId={store.reindexingDocId}
                    onReindexDocument={store.reindexDocumentAction}
                    onRetryFailedSections={store.retryFailedSectionsAction}
                  />
                )}

                {activeNav === "atelier" && (
                  <ArtifactAtelier
                    artifacts={store.activeWorkspace.artifacts}
                    scopedReadyCount={store.resolvedScope.counts.ready}
                    workspaceReadyCount={
                      store.resolvedScope.workspaceReadyDocs.length
                    }
                    globalReadyCount={store.resolvedScope.globalReadyDocs.length}
                    globalLibraryEnabled={
                      store.resolvedScope.globalEnabledInWorkspace
                    }
                    onToggleWorkspaceGlobalLibrary={
                      store.toggleWorkspaceGlobalLibrary
                    }
                    onGenerateArtifact={store.generateArtifact}
                    onRegenerateArtifact={store.regenerateArtifact}
                    isGenerating={store.isGeneratingArtifact}
                    onRenameArtifact={store.renameArtifact}
                    onDeleteArtifact={store.deleteArtifact}
                    openGenerateSignal={generateArtifactSignal}
                    domainProfile={store.activeDomainProfile}
                  />
                )}

                {activeNav === "redline" && (
                  <RedlineStudio
                    clauses={store.activeWorkspace.redlines}
                    onDecideClause={store.decideClause}
                    onResetAll={store.resetRedlines}
                    documents={store.resolvedScope.readyDocs}
                    onAnalyzeRedline={store.analyzeRedline}
                    isAnalyzingRedline={store.isAnalyzingRedline}
                    questionnaireRows={store.activeWorkspace.questionnaireRows}
                    onRunQuestionnaire={store.runQuestionnaire}
                    isRunningQuestionnaire={store.isRunningQuestionnaire}
                    onToggleConfirmRow={store.toggleConfirmRow}
                    onConfirmAllSuggestions={store.confirmAllSuggestions}
                    jobPacks={store.jobPacks}
                    onImportJobPack={store.importJobPack}
                    scopedReadyCount={store.resolvedScope.counts.ready}
                    globalReadyCount={store.resolvedScope.globalReadyDocs.length}
                    globalLibraryEnabled={
                      store.resolvedScope.globalEnabledInWorkspace
                    }
                    onToggleWorkspaceGlobalLibrary={
                      store.toggleWorkspaceGlobalLibrary
                    }
                    domainProfile={store.activeDomainProfile}
                  />
                )}

                {activeNav === "global-library" && (
                  <GlobalLibraryView
                    globalLibrary={store.globalLibrary}
                    workspaces={store.workspaces}
                    activeWorkspaceId={store.activeWorkspace.id}
                    selectedDocId={store.selectedGlobalDocId}
                    vaultStatus={vault.status}
                    pendingDuplicateUpload={store.pendingDuplicateUpload}
                    onSelectDoc={store.setSelectedGlobalDocId}
                    onAddGlobalFolder={store.addGlobalFolder}
                    onUpdateGlobalFolder={store.updateGlobalFolder}
                    onTrashGlobalFolder={store.trashGlobalFolder}
                    onRestoreGlobalFolder={store.restoreGlobalFolder}
                    onUploadGlobalFiles={store.uploadGlobalFiles}
                    onResolveDuplicate={store.resolvePendingDuplicateUpload}
                    onCancelDuplicate={store.cancelPendingDuplicateUpload}
                    onAddGlobalNote={store.addGlobalNote}
                    onImportGlobalWebLink={store.importGlobalWebLink}
                    onRenameGlobalDocument={store.renameGlobalDocument}
                    onMoveGlobalDocument={store.moveGlobalDocument}
                    onBulkMoveGlobalDocuments={store.bulkMoveGlobalDocuments}
                    onToggleGlobalDocumentLegalHold={
                      store.toggleGlobalDocumentLegalHold
                    }
                    onTrashGlobalDocument={store.trashGlobalDocument}
                    onBulkTrashGlobalDocuments={store.bulkTrashGlobalDocuments}
                    onRestoreGlobalDocument={store.restoreGlobalDocument}
                    onPurgeGlobalDocument={store.purgeGlobalDocument}
                    onEmptyGlobalTrash={store.emptyGlobalTrash}
                    onRotateGlobalDek={store.rotateGlobalLibraryEncryptionKey}
                    onToggleWorkspaceGlobalLibrary={
                      store.toggleWorkspaceGlobalLibrary
                    }
                    onShareGlobalLibrary={handleShareGlobalLibrary}
                    onShareGlobalFolder={handleShareGlobalFolder}
                    onShareGlobalDocument={handleShareGlobalDocument}
                  />
                )}

                {activeNav === "access" && (
                  <AccessHubView
                    isCloudMode={access.isCloudMode}
                    authBusy={authBusy}
                    onSignIn={() => {}}
                    isBusy={access.isBusy}
                    collaborators={access.collaboratorDirectory}
                    issuedGrants={access.issuedGrants}
                    shareLinks={access.shareLinks}
                    incomingGrants={access.incomingGrants}
                    auditEvents={vault.auditEvents}
                    activeWorkspaceTarget={{
                      containerType: "workspace",
                      containerId: store.activeWorkspace.id,
                      containerName: store.activeWorkspace.name,
                      resourceType: "workspace",
                      resourceId: store.activeWorkspace.id,
                      resourceLabel: store.activeWorkspace.name,
                      isVaultEncrypted: isVaultEnabledForAccount,
                    }}
                    globalLibraryTarget={{
                      containerType: "global_library",
                      containerId: "main",
                      containerName: store.globalLibrary.name,
                      resourceType: "global_library",
                      resourceId: "main",
                      resourceLabel: store.globalLibrary.name,
                      isVaultEncrypted: isVaultEnabledForAccount,
                    }}
                    pendingDekRotationPrompt={access.pendingDekRotationPrompt}
                    onDismissDekRotationPrompt={access.dismissDekRotationPrompt}
                    onRotateContainerDek={handleRotatePromptedDek}
                    pendingHashShare={access.pendingHashShare}
                    onDismissPendingHashShare={access.dismissPendingHashShare}
                    onOpenShareModal={access.setShareTarget}
                    onUpdateGrantRole={access.updateGrantRole}
                    onRevokeGrant={access.revokeGrant}
                    onRevokeAllForCollaborator={
                      access.revokeAllGrantsForCollaborator
                    }
                    onRevokeShareLink={access.revokeShareLink}
                    onRespondIncomingGrant={access.respondToIncomingGrant}
                    onOpenSharedGrant={access.openSharedGrant}
                    onRedeemShareLinkInput={access.redeemShareLinkInput}
                  />
                )}

                {activeNav === "privacy" && (
                  <PrivacySettings
                    airGapped={store.airGapped}
                    onToggleAirGapped={store.toggleAirGapped}
                    models={INITIAL_MODELS}
                    selectedModelsBySlot={store.selectedModelsBySlot}
                    onSelectModelForSlot={store.selectModelForSlot}
                    connections={store.connections}
                    onAddConnection={store.addConnection}
                    onTestConnection={store.testConnection}
                    testingConnectionId={store.testingConnectionId}
                    onToggleConnection={store.toggleConnection}
                    onDeleteConnection={store.deleteConnection}
                    egressHosts={store.egressHosts}
                    serverCeilingHosts={store.serverCeilingHosts}
                    onAddEgressHost={store.addEgressHost}
                    onToggleEgressHost={store.toggleEgressHost}
                    onDeleteEgressHost={store.deleteEgressHost}
                    searxUrl={store.searxUrl}
                    onChangeSearxUrl={store.setSearxUrl}
                    officeSupportEnabled={store.officeSupportEnabled}
                    onToggleOfficeSupport={store.setOfficeSupportEnabled}
                    plugins={store.plugins}
                    syncingMcpId={store.syncingMcpId}
                    onTogglePlugin={store.togglePlugin}
                    onAddCustomPlugin={store.addCustomPlugin}
                    onDeletePlugin={store.deletePlugin}
                    onSyncPluginTools={store.syncPluginTools}
                    reduceMotion={store.reduceMotion}
                    onChangeReduceMotion={store.setReduceMotion}
                    documentCount={store.activeWorkspace.documents.length}
                    totalDocumentBytes={store.workspaces.reduce(
                      (acc, ws) =>
                        acc +
                        ws.documents.reduce(
                          (docSum, d) => docSum + (Number.isFinite(d.sizeBytes) ? d.sizeBytes : 0),
                          0
                        ),
                      0
                    )}
                    workspaceCount={store.workspaces.length}
                    systemStatus={store.systemStatus}
                    onCheckUpdates={store.checkSystemUpdates}
                    onImportMarkdownArchive={handleImportMarkdownArchive}
                    ragConfig={store.ragConfig}
                    onUpdateRagConfig={store.updateRagConfig}
                    onProbeEmbedding={store.probeEmbeddingEndpointAction}
                    onBuildAndActivateIndex={store.buildAndActivateEmbeddingIndex}
                    onActivateExistingIndex={store.activateExistingEmbeddingIndex}
                    onRunPersianEval={store.runPersianEvalAction}
                    lastEvalReport={store.lastEvalReport}
                    isProbingEmbedding={store.isProbingEmbedding}
                    isReembedding={store.isReembedding}
                    isRunningEval={store.isRunningEval}
                    activeWorkspaceId={store.activeWorkspace.id}
                    activeWorkspaceName={store.activeWorkspace.name}
                    onRotateActiveWorkspaceDek={
                      store.rotateActiveWorkspaceEncryptionKey
                    }
                    onRotateGlobalLibraryDek={
                      store.rotateGlobalLibraryEncryptionKey
                    }
                    onWipeEncryptedLocalCache={store.wipeEncryptedLocalCache}
                    initialTab={settingsTabRequest}
                    activeDomainProfile={store.activeDomainProfile}
                    domainProfiles={store.domainProfiles}
                    resolvedPrompts={store.resolvedPrompts}
                    isLoadingPrompts={store.isLoadingPrompts}
                    onUpdateWorkspaceDomain={store.updateWorkspaceDomain}
                    onCreateCustomDomainProfile={store.createCustomDomainProfile}
                    onDeleteCustomDomainProfile={store.deleteCustomDomainProfile}
                    onSavePromptTemplate={store.saveWorkspacePrompt}
                    onResetPromptTemplate={store.resetWorkspacePrompt}
                    onPreviewPromptTemplate={store.previewWorkspacePrompt}
                  />
                )}
                  </>
                )}
              </motion.div>
            </main>
          </div>

          {/* Mobile & Tablet Thumb-Zone Bottom Navigation Bar (< lg) */}
          <nav
            aria-label="ناوبری پایین صفحه"
            className="lg:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-card/95 backdrop-blur-md pb-safe"
          >
            <div className="grid h-14 grid-cols-5 px-1">
              {MOBILE_BOTTOM_NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-current={active ? "page" : undefined}
                    onClick={() => {
                      handleSelectNav(item.id);
                      if (typeof window !== "undefined") {
                        window.scrollTo({ top: 0, behavior: "instant" });
                      }
                    }}
                    className={`relative flex flex-col items-center justify-center gap-1 min-h-12 rounded-xl transition-all duration-150 active:scale-95 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
                      active
                        ? "text-primary font-semibold"
                        : "text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {active && (
                      <span
                        aria-hidden="true"
                        className="absolute top-0 h-0.5 w-7 rounded-full bg-primary"
                      />
                    )}
                    <Icon
                      className={`h-5 w-5 shrink-0 transition-transform ${
                        active ? "scale-105" : ""
                      }`}
                    />
                    <span className="text-[10.5px] leading-none whitespace-nowrap">
                      {item.shortLabel}
                    </span>
                  </button>
                );
              })}
            </div>
          </nav>

          {/* Create / Rename Workspace Dialog */}
          <Dialog
            open={wsDialogMode !== null}
            onOpenChange={(open) => !open && setWsDialogMode(null)}
          >
            <DialogContent>
              <DialogHeader>
                <DialogTitle>
                  {wsDialogMode === "create"
                    ? "ایجاد فضای کاری مستقل جدید"
                    : "تغییر نام فضای کاری"}
                </DialogTitle>
                <DialogDescription>
                  هر فضای کاری دارای کتابخانه اسناد، گفت‌وگوها، کارگاه تولید و
                  وظایف جداگانه است.
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleSaveWorkspaceDialog} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="ws-name"
                    className="text-xs font-medium text-foreground"
                  >
                    نام فضای کاری
                  </label>
                  <Input
                    id="ws-name"
                    value={wsNameInput}
                    onChange={(e) => setWsNameInput(e.target.value)}
                    placeholder="مثلاً: پرونده مناقصه زیرساخت ۱۴۰۶"
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="ws-desc"
                    className="text-xs font-medium text-foreground"
                  >
                    توضیح کوتاه (اختیاری)
                  </label>
                  <Input
                    id="ws-desc"
                    value={wsDescInput}
                    onChange={(e) => setWsDescInput(e.target.value)}
                    placeholder="توضیح مختصر درباره هدف این فضای کاری"
                  />
                </div>
                {wsDialogMode === "create" && (
                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="ws-domain-select"
                        className="text-xs font-medium text-foreground"
                      >
                        دامنه تخصصی و پروفایل پرامپت‌ها
                      </label>
                      <select
                        id="ws-domain-select"
                        value={wsDomainInput}
                        onChange={(e) => setWsDomainInput(e.target.value)}
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-xs text-foreground"
                      >
                        {store.domainProfiles.map((prof) => (
                          <option key={prof.id} value={prof.domainKey}>
                            {prof.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <label className="flex items-center gap-2 text-xs text-muted-foreground cursor-pointer">
                      <input
                        type="checkbox"
                        checked={wsScaffoldFolders}
                        onChange={(e) => setWsScaffoldFolders(e.target.checked)}
                        className="h-4 w-4 rounded border-border accent-primary"
                      />
                      <span>ایجاد خودکار پوشه‌های پیشنهادی این دامنه</span>
                    </label>
                  </div>
                )}
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setWsDialogMode(null)}
                  >
                    انصراف
                  </Button>
                  <Button type="submit">
                    {wsDialogMode === "create"
                      ? "ایجاد فضای کاری"
                      : "ذخیره تغییرات"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>

          {/* Contextual Multi-User Share & Folder Override Modal */}
          <ContextualShareDialog
            target={access.shareTarget}
            onClose={() => access.setShareTarget(null)}
            ownerName={access.currentName}
            ownerEmail={access.currentEmail}
            vaultStatus={vault.status}
            isBusy={access.isBusy}
            accessEntries={
              access.shareTarget
                ? access.getResourceAccessEntries(access.shareTarget)
                : []
            }
            resourceLinks={
              access.shareTarget
                ? access.shareLinks.filter(
                    (l) =>
                      l.containerType === access.shareTarget!.containerType &&
                      l.containerId === access.shareTarget!.containerId &&
                      l.resourceType === access.shareTarget!.resourceType &&
                      l.resourceId === access.shareTarget!.resourceId
                  )
                : []
            }
            onUpsertUserAccess={access.upsertUserAccess}
            onUpdateGrantRole={access.updateGrantRole}
            onRevokeGrant={access.revokeGrant}
            onCreateShareLink={access.createShareLink}
            onRevokeShareLink={access.revokeShareLink}
          />

          {/* Zero-Knowledge Vault Lock Overlay, Guided Setup & Step-Up Re-Auth */}
          <VaultDialogs
            workspaceIds={store.workspaces.map((ws) => ws.id)}
          />
        </div>
      </TooltipProvider>
    </MotionConfig>
  );
}
