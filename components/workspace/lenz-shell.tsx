"use client";

import React, { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { AnimatePresence, motion, MotionConfig } from "motion/react";
import {
  Compass,
  Lock,
  LogIn,
  LogOut,
  Menu,
  MessageSquarePlus,
  Plus,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";
import { useFirebaseAuth } from "@/components/providers/firebase-provider";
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
import { toPersianDigits } from "@/lib/research-engine";
import { INITIAL_MODELS } from "@/lib/seed-data";
import type { NavSection } from "@/lib/types";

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

export function LenzShell() {
  const store = useWorkspaceStore();
  const { user, authReady, authBusy, signIn, signOutUser } = useFirebaseAuth();
  const vault = useVault();

  const [activeNav, setActiveNav] = useState<NavSection>("research");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [wsDialogMode, setWsDialogMode] = useState<"create" | "rename" | null>(
    null
  );
  const [wsNameInput, setWsNameInput] = useState("");
  const [wsDescInput, setWsDescInput] = useState("");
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
      store.createWorkspace(wsNameInput, wsDescInput);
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
    store.addNote(
      "یادداشت درون‌ریزی‌شده از آرشیو Markdown",
      "این یادداشت به‌صورت خودکار از بسته Markdown پیشین به فضای کاری فعلی وارد و در نمایه محلی ثبت شد.",
      null
    );
    toast.success("بسته Markdown با موفقیت وارد کتابخانه شد.");
  }, [store]);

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

  return (
    <MotionConfig reducedMotion={hasMounted ? reducedMotionSetting : "never"}>
      <TooltipProvider>
        <div className="flex min-h-dvh lg:h-screen w-full lg:overflow-hidden bg-background text-foreground">
          {/* Desktop Right-Edge Architectural Rail (RTL Start) */}
          <aside className="hidden lg:block lg:w-[236px] xl:w-[264px] shrink-0 border-l border-border bg-card">
            <NavigationRail
              activeNav={activeNav}
              onSelectNav={setActiveNav}
              workspaces={store.workspaces}
              activeWorkspace={store.activeWorkspace}
              onSelectWorkspace={store.selectWorkspace}
              onOpenCreateWorkspace={handleOpenCreateWorkspace}
              onOpenRenameWorkspace={handleOpenRenameWorkspace}
              onDeleteWorkspace={store.deleteWorkspace}
              darkMode={store.darkMode}
              onToggleTheme={store.toggleTheme}
              airGapped={store.airGapped}
              globalDocCount={store.globalLibrary.documents.length}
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
                    onSelectNav={setActiveNav}
                    workspaces={store.workspaces}
                    activeWorkspace={store.activeWorkspace}
                    onSelectWorkspace={store.selectWorkspace}
                    onOpenCreateWorkspace={handleOpenCreateWorkspace}
                    onOpenRenameWorkspace={handleOpenRenameWorkspace}
                    onDeleteWorkspace={store.deleteWorkspace}
                    darkMode={store.darkMode}
                    onToggleTheme={store.toggleTheme}
                    airGapped={store.airGapped}
                    globalDocCount={store.globalLibrary.documents.length}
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
                    {currentNavMeta.label}
                  </span>
                  <span
                    aria-hidden="true"
                    className="hidden sm:inline text-muted-foreground/60"
                  >
                    /
                  </span>
                  <span className="text-[11px] sm:text-xs text-muted-foreground leading-tight truncate max-w-[140px] sm:max-w-[240px]">
                    {activeNav === "global-library"
                      ? "سراسری در تمام فضاهای کاری"
                      : store.activeWorkspace.name}
                  </span>
                </div>
              </div>

              <div className="hidden md:flex items-center gap-2 text-xs text-muted-foreground persian-nums whitespace-nowrap shrink-0">
                <span
                  title={`${toPersianDigits(store.resolvedScope.workspaceReadyDocs.length)} سند فضای کاری + ${toPersianDigits(store.resolvedScope.globalReadyDocs.length)} سند مخزن سراسری`}
                >
                  {toPersianDigits(store.resolvedScope.counts.ready)} منبع فعال
                </span>
                <span aria-hidden="true">·</span>
                <span>
                  {store.airGapped ? "حالت کاملاً آفلاین" : "اتصال کنترل‌شده"}
                </span>
                {authReady && (
                  <>
                    <span aria-hidden="true">·</span>
                    {user ? (
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        disabled={authBusy}
                        onClick={() => {
                          void signOutUser()
                            .then(() => toast.info("از حساب کاربری خارج شدید."))
                            .catch(() => toast.error("خروج از حساب ناموفق بود."));
                        }}
                        className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
                        title={user.email ?? user.displayName ?? "حساب کاربری"}
                      >
                        <LogOut className="h-3.5 w-3.5" />
                        <span className="max-w-[110px] truncate">
                          {user.displayName || "حساب فعال"}
                        </span>
                      </Button>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={authBusy}
                        onClick={() => {
                          void signIn()
                            .then(() =>
                              toast.success(
                                "ورود انجام شد؛ فضاهای کاری شما ذخیره و همگام می‌شوند."
                              )
                            )
                            .catch(() =>
                              toast.error("ورود با حساب گوگل تکمیل نشد.")
                            );
                        }}
                        className="h-7 px-2.5 text-xs"
                      >
                        <LogIn className="h-3.5 w-3.5" />
                        <span>ورود برای ذخیره ابری</span>
                      </Button>
                    )}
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
                key={`${store.activeWorkspace.id}-${activeNav}`}
                initial={hasMounted ? { opacity: 0, y: 4 } : false}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                className="lg:h-full lg:min-h-0"
              >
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
                  />
                )}

                {activeNav === "redline" && (
                  <RedlineStudio
                    clauses={store.activeWorkspace.redlines}
                    onDecideClause={store.decideClause}
                    onResetAll={store.resetRedlines}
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
                    onToggleEgressHost={store.toggleEgressHost}
                    searxUrl={store.searxUrl}
                    onChangeSearxUrl={store.setSearxUrl}
                    officeSupportEnabled={store.officeSupportEnabled}
                    onToggleOfficeSupport={store.setOfficeSupportEnabled}
                    plugins={store.plugins}
                    onTogglePlugin={store.togglePlugin}
                    onAddCustomPlugin={store.addCustomPlugin}
                    reduceMotion={store.reduceMotion}
                    onChangeReduceMotion={store.setReduceMotion}
                    documentCount={store.activeWorkspace.documents.length}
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
                    activeWorkspaceName={store.activeWorkspace.name}
                    onRotateActiveWorkspaceDek={
                      store.rotateActiveWorkspaceEncryptionKey
                    }
                    onRotateGlobalLibraryDek={
                      store.rotateGlobalLibraryEncryptionKey
                    }
                    onWipeEncryptedLocalCache={store.wipeEncryptedLocalCache}
                  />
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
                      setActiveNav(item.id);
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

          {/* Zero-Knowledge Vault Lock Overlay, Guided Setup & Step-Up Re-Auth */}
          <VaultDialogs
            workspaceIds={store.workspaces.map((ws) => ws.id)}
          />
        </div>
      </TooltipProvider>
    </MotionConfig>
  );
}
