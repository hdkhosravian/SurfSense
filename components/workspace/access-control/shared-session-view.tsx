"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Calculator,
  Check,
  FileText,
  Folder,
  FolderPlus,
  KeyRound,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Table2,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { v2Client, type ResearchApiResponse } from "@/lib/v2-client";
import {
  RESOURCE_TYPE_LABELS_FA,
  ROLE_LABELS_FA,
} from "@/lib/access-control/permission-resolver";
import {
  canCollaboratorDeleteDocument,
  canCollaboratorEditDocument,
  canCollaboratorWriteIntoFolder,
  filterSharedSessionDocumentsByFolder,
  getWritableFoldersForSession,
} from "@/lib/access-control/shared-document-helpers";
import type { ActiveSharedSession } from "@/lib/access-control/types";
import { toPersianDigits } from "@/lib/research-engine";
import type { PersianRagConfig } from "@/lib/types";

interface SharedSessionViewProps {
  session: ActiveSharedSession;
  ragConfig: PersianRagConfig;
  airGapped: boolean;
  isBusy: boolean;
  onExit: () => void;
  onRefresh: () => Promise<void>;
  onUnlockWithPassphrase: (passphrase: string) => Promise<boolean>;
  onAddNote: (title: string, body: string, folderId: string | null) => Promise<void>;
  onUploadFiles: (files: FileList | File[], folderId: string | null) => Promise<void>;
  onEditNote: (docId: string, title: string, body: string) => Promise<boolean>;
  onRenameDocument: (docId: string, newTitle: string) => Promise<boolean>;
  onMoveDocument: (docId: string, targetFolderId: string | null) => Promise<boolean>;
  onCreateFolder: (name: string, parentId: string | null) => Promise<boolean>;
  onDeleteDocument: (docId: string) => Promise<void>;
}

const ACCEPTED_UPLOAD_EXTENSIONS =
  ".pdf,.docx,.xlsx,.xls,.pptx,.csv,.md,.txt,.png,.jpg,.jpeg,.webp";

export function SharedSessionView({
  session,
  ragConfig,
  airGapped,
  isBusy,
  onExit,
  onRefresh,
  onUnlockWithPassphrase,
  onAddNote,
  onUploadFiles,
  onEditNote,
  onRenameDocument,
  onMoveDocument,
  onCreateFolder,
  onDeleteDocument,
}: SharedSessionViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFolderId, setSelectedFolderId] = useState<string | "all">("all");
  const [selectedDocId, setSelectedDocId] = useState<string | null>(
    session.documents[0]?.id ?? null
  );
  const [passphraseInput, setPassphraseInput] = useState("");
  const [showAddNote, setShowAddNote] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");

  // Inline folder creator
  const [showCreateFolder, setShowCreateFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");

  // Inline document rename & note editor
  const [isRenamingDoc, setIsRenamingDoc] = useState(false);
  const [renameTitleInput, setRenameTitleInput] = useState("");
  const [isEditingNote, setIsEditingNote] = useState(false);
  const [editTitleInput, setEditTitleInput] = useState("");
  const [editBodyInput, setEditBodyInput] = useState("");

  // Grounded Q&A state
  const [questionInput, setQuestionInput] = useState("");
  const [qaScopeFolderOnly, setQaScopeFolderOnly] = useState(false);
  const [qaResult, setQaResult] = useState<ResearchApiResponse | null>(null);
  const [isAsking, setIsAsking] = useState(false);

  useEffect(() => {
    setSelectedFolderId("all");
    setSelectedDocId(null);
    setShowAddNote(false);
    setShowCreateFolder(false);
    setIsRenamingDoc(false);
    setIsEditingNote(false);
    setQaResult(null);
    setQaScopeFolderOnly(false);
  }, [session.grantId]);

  const visibleDocuments = useMemo(
    () =>
      filterSharedSessionDocumentsByFolder(
        session.documents,
        session.folders,
        selectedFolderId
      ),
    [selectedFolderId, session.documents, session.folders]
  );

  const activeDoc = useMemo(() => {
    return (
      visibleDocuments.find((d) => d.id === selectedDocId) ??
      visibleDocuments[0] ??
      null
    );
  }, [selectedDocId, visibleDocuments]);

  useEffect(() => {
    setIsRenamingDoc(false);
    setIsEditingNote(false);
  }, [activeDoc?.id]);

  const writeFolderCheck = useMemo(() => {
    return canCollaboratorWriteIntoFolder({
      session,
      folderId: selectedFolderId === "all" ? null : selectedFolderId,
    });
  }, [selectedFolderId, session]);

  const canWriteInSelectedFolder = writeFolderCheck.allowed;

  const canCreateFolder = useMemo(() => {
    return (
      session.isUnlocked &&
      session.capabilities.canCreateFolders &&
      (session.resourceType === "workspace" ||
        session.resourceType === "global_library")
    );
  }, [session]);

  const writableFolders = useMemo(
    () => getWritableFoldersForSession(session),
    [session]
  );

  const canEditActiveDoc = useMemo(() => {
    if (!activeDoc) return false;
    return canCollaboratorEditDocument({ session, document: activeDoc }).allowed;
  }, [activeDoc, session]);

  const deleteActiveDocCheck = useMemo(() => {
    if (!activeDoc) return { allowed: false };
    return canCollaboratorDeleteDocument({ session, document: activeDoc });
  }, [activeDoc, session]);

  const canMoveActiveDoc = useMemo(() => {
    if (!activeDoc || !canEditActiveDoc) return false;
    if (
      session.resourceType === "document" ||
      session.resourceType === "global_document"
    ) {
      return false;
    }
    return writableFolders.length > 0;
  }, [activeDoc, canEditActiveDoc, session.resourceType, writableFolders.length]);

  const canEditNoteBody = useMemo(() => {
    if (!activeDoc || !canEditActiveDoc) return false;
    return activeDoc.format === "note" || activeDoc.format === "markdown";
  }, [activeDoc, canEditActiveDoc]);

  const qaTargetDocs = useMemo(() => {
    if (qaScopeFolderOnly && selectedFolderId !== "all") {
      return visibleDocuments;
    }
    return session.documents;
  }, [qaScopeFolderOnly, selectedFolderId, session.documents, visibleDocuments]);

  const folderDocCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const folder of session.folders) {
      counts.set(
        folder.id,
        filterSharedSessionDocumentsByFolder(
          session.documents,
          session.folders,
          folder.id
        ).length
      );
    }
    return counts;
  }, [session.documents, session.folders]);

  const handleUnlockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passphraseInput.trim()) return;
    const ok = await onUnlockWithPassphrase(passphraseInput);
    if (ok) {
      setPassphraseInput("");
    }
  };

  const handleSaveNote = async (e: React.FormEvent) => {
    e.preventDefault();
    await onAddNote(
      noteTitle,
      noteBody,
      selectedFolderId === "all" ? null : selectedFolderId
    );
    setNoteTitle("");
    setNoteBody("");
    setShowAddNote(false);
  };

  const handleFileInputChange = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    await onUploadFiles(files, selectedFolderId === "all" ? null : selectedFolderId);
    e.target.value = "";
  };

  const handleCreateFolderSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;
    const ok = await onCreateFolder(
      newFolderName,
      selectedFolderId === "all" ? null : selectedFolderId
    );
    if (ok) {
      setNewFolderName("");
      setShowCreateFolder(false);
    }
  };

  const handleStartRename = () => {
    if (!activeDoc) return;
    setRenameTitleInput(activeDoc.title);
    setIsRenamingDoc(true);
    setIsEditingNote(false);
  };

  const handleCommitRename = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoc || !renameTitleInput.trim()) return;
    const ok = await onRenameDocument(activeDoc.id, renameTitleInput);
    if (ok) setIsRenamingDoc(false);
  };

  const handleStartEditNote = () => {
    if (!activeDoc) return;
    setEditTitleInput(activeDoc.title);
    setEditBodyInput(activeDoc.chunks.map((c) => c.text).join("\n\n"));
    setIsEditingNote(true);
    setIsRenamingDoc(false);
  };

  const handleCommitEditNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDoc || !editTitleInput.trim() || !editBodyInput.trim()) return;
    const ok = await onEditNote(activeDoc.id, editTitleInput, editBodyInput);
    if (ok) setIsEditingNote(false);
  };

  const handleAskSharedDocs = async (e: React.FormEvent) => {
    e.preventDefault();
    const q = questionInput.trim();
    if (!q || qaTargetDocs.length === 0) return;
    setIsAsking(true);
    setQaResult(null);
    try {
      const result = await v2Client.queryResearch({
        workspaceId: session.containerId,
        query: q,
        mode: "grounded",
        includeGlobalLibrary: false,
        ragConfig,
        airGapped,
      });
      setQaResult(result);
    } catch {
      toast.error("پاسخ‌گویی روی اسناد اشتراکی ناموفق بود.");
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <div className="flex flex-col gap-4 lg:h-full lg:min-h-0">
      {/* Shared Session Context Header */}
      <section className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-primary/35 bg-card px-4 py-3 shrink-0">
        <div className="flex items-center gap-3 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary">
            <ShieldCheck className="h-4.5 w-4.5" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-x-2 text-xs">
              <span className="font-semibold text-foreground truncate">
                {session.resourceLabel}
              </span>
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
              <span className="text-muted-foreground">
                {RESOURCE_TYPE_LABELS_FA[session.resourceType]}
              </span>
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
              <span className="font-medium text-primary">
                نقش شما: {ROLE_LABELS_FA[session.effectiveRole]}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-muted-foreground">
              مالک: {session.ownerName}
              {" · "}
              {session.capabilities.canWriteContent
                ? "دسترسی خواندن، بارگذاری فایل، ویرایش و مدیریت اسناد در محدوده مجاز"
                : "دسترسی فقط خواندنی (بارگذاری، ویرایش و حذف برای مشاهده‌گر غیرفعال است)"}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {canWriteInSelectedFolder && (
            <>
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept={ACCEPTED_UPLOAD_EXTENSIONS}
                aria-label="بارگذاری فایل در منبع اشتراکی"
                onChange={(e) => void handleFileInputChange(e)}
                className="hidden"
              />
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={isBusy}
                onClick={() => fileInputRef.current?.click()}
                className="h-8 px-3 text-xs"
              >
                <Upload className="h-3.5 w-3.5" />
                <span>آپلود فایل</span>
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={isBusy}
                onClick={() => setShowAddNote((v) => !v)}
                className="h-8 px-3 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                <span>یادداشت جدید</span>
              </Button>
            </>
          )}
          {session.isUnlocked && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              disabled={isBusy}
              onClick={() => void onRefresh()}
              aria-label="بروزرسانی اسناد اشتراکی"
              className="h-8 px-2.5 text-xs"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isBusy ? "animate-spin" : ""}`} />
              <span className="hidden sm:inline">بروزرسانی</span>
            </Button>
          )}
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={onExit}
            className="h-8 px-3 text-xs"
          >
            <ArrowRight className="h-3.5 w-3.5" />
            <span>بازگشت به فضای کاری من</span>
          </Button>
        </div>
      </section>

      {/* Vault Passphrase Unlock Gate */}
      {session.isVaultEncrypted && !session.isUnlocked ? (
        <section className="flex flex-1 items-center justify-center rounded-2xl border border-border bg-card p-6">
          <form
            onSubmit={handleUnlockSubmit}
            className="w-full max-w-md space-y-4 text-center"
          >
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-muted/50 text-primary">
              <Lock className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                این منبع اشتراکی با گاوصندوق رمزنگاری شده است
              </h2>
              <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                عبارت عبور اشتراکی دریافتی از «{session.ownerName}» را وارد کنید
                تا کلید رمزنگاری صرفاً در حافظه رم مرورگر شما بازگشایی شود.
              </p>
            </div>
            <Input
              aria-label="عبارت عبور اشتراک‌گذاری گاوصندوق"
              type="password"
              dir="ltr"
              value={passphraseInput}
              onChange={(e) => setPassphraseInput(e.target.value)}
              placeholder="XXXX-XXXX-XXXX"
              className="h-10 font-mono text-center"
            />
            <Button
              type="submit"
              disabled={isBusy || !passphraseInput.trim()}
              className="w-full h-9"
            >
              <KeyRound className="h-4 w-4" />
              <span>بازگشایی اسناد اشتراکی</span>
            </Button>
          </form>
        </section>
      ) : (
        <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Folders & Documents Rail */}
          <aside className="lg:col-span-4 flex flex-col min-h-0 rounded-2xl border border-border bg-card overflow-hidden">
            {(session.folders.length > 0 || canCreateFolder) && (
              <div className="border-b border-border p-3 space-y-1.5">
                <div className="flex items-center justify-between px-1">
                  <p className="text-[11px] font-medium text-muted-foreground">
                    پوشه‌های مجاز ({toPersianDigits(session.folders.length)})
                  </p>
                  {canCreateFolder && (
                    <button
                      type="button"
                      onClick={() => setShowCreateFolder((v) => !v)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
                    >
                      <FolderPlus className="h-3 w-3" />
                      <span>پوشه جدید</span>
                    </button>
                  )}
                </div>

                {showCreateFolder && canCreateFolder && (
                  <form
                    onSubmit={handleCreateFolderSubmit}
                    className="flex items-center gap-1.5 py-1"
                  >
                    <Input
                      aria-label="نام پوشه جدید"
                      value={newFolderName}
                      onChange={(e) => setNewFolderName(e.target.value)}
                      placeholder="نام پوشه..."
                      className="h-7 flex-1 text-xs"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      disabled={isBusy || !newFolderName.trim()}
                      className="h-7 px-2 text-xs"
                    >
                      <Check className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowCreateFolder(false)}
                      className="h-7 px-1.5 text-xs"
                    >
                      <X className="h-3.5 w-3.5" />
                    </Button>
                  </form>
                )}

                <button
                  type="button"
                  onClick={() => setSelectedFolderId("all")}
                  className={`w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs cursor-pointer ${
                    selectedFolderId === "all"
                      ? "bg-primary/10 text-primary font-medium"
                      : "text-foreground hover:bg-muted/50"
                  }`}
                >
                  <span>همه اسناد مجاز</span>
                  <span className="persian-nums text-[11px]">
                    {toPersianDigits(session.documents.length)}
                  </span>
                </button>
                {session.folders.map((folder) => (
                  <button
                    key={folder.id}
                    type="button"
                    onClick={() => setSelectedFolderId(folder.id)}
                    className={`w-full flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs cursor-pointer ${
                      selectedFolderId === folder.id
                        ? "bg-primary/10 text-primary font-medium"
                        : "text-foreground hover:bg-muted/50"
                    }`}
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      <Folder className="h-3.5 w-3.5 shrink-0" />
                      <span className="truncate">{folder.name}</span>
                      {folder.allowUploads === false && (
                        <Lock
                          className="h-3 w-3 shrink-0 text-muted-foreground"
                          aria-label="بارگذاری در این پوشه محدود است"
                        />
                      )}
                    </span>
                    <span className="persian-nums text-[11px] text-muted-foreground shrink-0">
                      {toPersianDigits(folderDocCounts.get(folder.id) ?? 0)}
                    </span>
                  </button>
                ))}
              </div>
            )}

            <div className="flex-1 overflow-y-auto divide-y divide-border">
              {visibleDocuments.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-muted-foreground">
                  سندی در این محدوده اشتراکی موجود نیست.
                </div>
              ) : (
                visibleDocuments.map((doc) => {
                  const selected = activeDoc?.id === doc.id;
                  return (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => setSelectedDocId(doc.id)}
                      className={`w-full flex items-start gap-2.5 px-3.5 py-2.5 text-right transition-colors cursor-pointer ${
                        selected ? "bg-primary/8" : "hover:bg-muted/45"
                      }`}
                    >
                      <FileText className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5">
                          <p className="text-xs font-medium text-foreground truncate">
                            {doc.title}
                          </p>
                          {doc.preventDelete && (
                            <ShieldAlert
                              className="h-3.5 w-3.5 text-amber-600 shrink-0"
                              aria-label="نگهداری قانونی فعال"
                            />
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-muted-foreground truncate">
                          {doc.folderPath || "سطح ریشه"} ·{" "}
                          {toPersianDigits(doc.chunks.length)} قطعه
                          {(doc.extractedTables?.length ?? 0) > 0
                            ? ` · ${toPersianDigits(doc.extractedTables?.length ?? 0)} جدول`
                            : ""}
                        </p>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </aside>

          {/* Document Inspector & Grounded Q&A */}
          <section className="lg:col-span-8 flex flex-col min-h-0 rounded-2xl border border-border bg-card overflow-hidden">
            {showAddNote && canWriteInSelectedFolder && (
              <form
                onSubmit={handleSaveNote}
                className="border-b border-border bg-muted/30 p-4 space-y-2.5 shrink-0"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">
                    افزودن یادداشت جدید به منبع اشتراکی (تقطیع و نمایه‌سازی خودکار)
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowAddNote(false)}
                    className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    بستن
                  </button>
                </div>
                <Input
                  required
                  value={noteTitle}
                  onChange={(e) => setNoteTitle(e.target.value)}
                  placeholder="عنوان یادداشت..."
                  className="h-8 text-xs bg-background"
                />
                <textarea
                  required
                  rows={4}
                  value={noteBody}
                  onChange={(e) => setNoteBody(e.target.value)}
                  placeholder="متن یادداشت پژوهشی (سرتیترها، مواد، جداول Markdown و ارقام به‌صورت خودکار استخراج و تقطیع می‌شوند)..."
                  className="w-full rounded-md border border-input bg-background p-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                />
                <div className="flex justify-end">
                  <Button type="submit" size="sm" disabled={isBusy} className="h-8 text-xs">
                    {isBusy ? "در حال تقطیع و ذخیره..." : "ذخیره در فضای اشتراکی"}
                  </Button>
                </div>
              </form>
            )}

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {activeDoc ? (
                <>
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-border pb-3">
                    <div className="min-w-0 flex-1">
                      {isRenamingDoc ? (
                        <form
                          onSubmit={handleCommitRename}
                          className="flex items-center gap-1.5"
                        >
                          <Input
                            aria-label="عنوان جدید سند"
                            value={renameTitleInput}
                            onChange={(e) => setRenameTitleInput(e.target.value)}
                            className="h-8 max-w-sm text-xs"
                          />
                          <Button
                            type="submit"
                            size="sm"
                            disabled={isBusy || !renameTitleInput.trim()}
                            className="h-8 px-2.5 text-xs"
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>ثبت</span>
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            onClick={() => setIsRenamingDoc(false)}
                            className="h-8 px-2 text-xs"
                          >
                            انصراف
                          </Button>
                        </form>
                      ) : (
                        <h2 className="text-sm font-semibold text-foreground">
                          {activeDoc.title}
                        </h2>
                      )}
                      {activeDoc.summary && (
                        <p className="mt-1 text-xs text-muted-foreground leading-relaxed">
                          {activeDoc.summary}
                        </p>
                      )}
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-muted-foreground">
                        <span>قالب: {activeDoc.format.toUpperCase()}</span>
                        <span>·</span>
                        <span>{toPersianDigits(activeDoc.chunks.length)} قطعه</span>
                        {(activeDoc.extractedTables?.length ?? 0) > 0 && (
                          <>
                            <span>·</span>
                            <span>
                              {toPersianDigits(activeDoc.extractedTables?.length ?? 0)}{" "}
                              جدول ساختاریافته
                            </span>
                          </>
                        )}
                        {(activeDoc.extractedFacts?.length ?? 0) > 0 && (
                          <>
                            <span>·</span>
                            <span>
                              {toPersianDigits(activeDoc.extractedFacts?.length ?? 0)}{" "}
                              داده عددی
                            </span>
                          </>
                        )}
                        {activeDoc.jalaliDate && (
                          <>
                            <span>·</span>
                            <span>تاریخ: {activeDoc.jalaliDate}</span>
                          </>
                        )}
                        {activeDoc.preventDelete && (
                          <>
                            <span>·</span>
                            <span className="font-medium text-amber-600">
                              نگهداری قانونی (غیرقابل حذف)
                            </span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                      {canEditNoteBody && !isEditingNote && (
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={handleStartEditNote}
                          className="h-8 px-2.5 text-xs"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          <span>ویرایش متن</span>
                        </Button>
                      )}
                      {canEditActiveDoc && !isRenamingDoc && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={isBusy}
                          onClick={handleStartRename}
                          className="h-8 px-2.5 text-xs"
                        >
                          <span>تغییر نام</span>
                        </Button>
                      )}
                      {canMoveActiveDoc && (
                        <select
                          aria-label="انتقال سند به پوشه"
                          disabled={isBusy}
                          value={activeDoc.folderId ?? ""}
                          onChange={(e) => {
                            const val = e.target.value;
                            void onMoveDocument(activeDoc.id, val ? val : null);
                          }}
                          className="h-8 rounded-md border border-input bg-background px-2 text-xs text-foreground"
                        >
                          {activeDoc.folderId &&
                            !writableFolders.some(
                              (f) => f.id === activeDoc.folderId
                            ) && (
                              <option value={activeDoc.folderId} disabled>
                                فعلی: {activeDoc.folderPath || "پوشه فعلی"}
                              </option>
                            )}
                          {(session.resourceType === "workspace" ||
                            session.resourceType === "global_library") && (
                            <option value="">سطح ریشه</option>
                          )}
                          {writableFolders.map((f) => (
                            <option key={f.id} value={f.id}>
                              انتقال: {f.name}
                            </option>
                          ))}
                        </select>
                      )}
                      {deleteActiveDocCheck.allowed && (
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={isBusy}
                          onClick={() => void onDeleteDocument(activeDoc.id)}
                          className="h-8 px-2.5 text-xs text-destructive hover:text-destructive"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>حذف سند</span>
                        </Button>
                      )}
                    </div>
                  </div>

                  {/* Inline Note Editor */}
                  {isEditingNote && canEditNoteBody && (
                    <form
                      onSubmit={handleCommitEditNote}
                      className="rounded-xl border border-primary/30 bg-muted/25 p-3.5 space-y-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold text-foreground">
                          ویرایش متن سند (پس از ذخیره مجدداً تقطیع و نمایه‌سازی می‌شود)
                        </span>
                        <button
                          type="button"
                          onClick={() => setIsEditingNote(false)}
                          className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                        >
                          انصراف
                        </button>
                      </div>
                      <Input
                        required
                        aria-label="عنوان سند در حال ویرایش"
                        value={editTitleInput}
                        onChange={(e) => setEditTitleInput(e.target.value)}
                        className="h-8 text-xs bg-background"
                      />
                      <textarea
                        required
                        rows={6}
                        aria-label="متن سند در حال ویرایش"
                        value={editBodyInput}
                        onChange={(e) => setEditBodyInput(e.target.value)}
                        className="w-full rounded-md border border-input bg-background p-2.5 text-xs text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      />
                      <div className="flex justify-end gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          onClick={() => setIsEditingNote(false)}
                          className="h-8 text-xs"
                        >
                          لغو
                        </Button>
                        <Button
                          type="submit"
                          size="sm"
                          disabled={isBusy}
                          className="h-8 text-xs"
                        >
                          {isBusy ? "در حال بازنمایه‌سازی..." : "ذخیره و بازتقطیع"}
                        </Button>
                      </div>
                    </form>
                  )}

                  {/* Extracted Structured Tables Preview */}
                  {activeDoc.extractedTables && activeDoc.extractedTables.length > 0 && (
                    <div className="space-y-2.5">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        <Table2 className="h-3.5 w-3.5 text-primary" />
                        <span>
                          جداول استخراج‌شده ({toPersianDigits(activeDoc.extractedTables.length)})
                        </span>
                      </div>
                      {activeDoc.extractedTables.slice(0, 3).map((tbl) => (
                        <div
                          key={tbl.id}
                          className="rounded-xl border border-border bg-background/60 overflow-hidden"
                        >
                          <div className="flex items-center justify-between border-b border-border bg-muted/30 px-3 py-1.5 text-[11px] text-muted-foreground">
                            <span className="font-medium text-foreground">
                              {tbl.sheetName || "جدول استخراج‌شده"}
                            </span>
                            <span>{toPersianDigits(tbl.rowCount)} ردیف</span>
                          </div>
                          <div className="overflow-x-auto">
                            <table className="w-full text-right text-[11px]">
                              <thead>
                                <tr className="border-b border-border bg-muted/20">
                                  {tbl.headers.slice(0, 8).map((h, idx) => (
                                    <th
                                      key={idx}
                                      className="px-2.5 py-1.5 font-medium text-foreground whitespace-nowrap"
                                    >
                                      {h}
                                    </th>
                                  ))}
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-border/70">
                                {tbl.rows.slice(0, 8).map((row, rIdx) => (
                                  <tr key={rIdx}>
                                    {tbl.headers.slice(0, 8).map((h, cIdx) => (
                                      <td
                                        key={cIdx}
                                        className="px-2.5 py-1.5 text-muted-foreground whitespace-nowrap"
                                      >
                                        {row[h] ?? "—"}
                                      </td>
                                    ))}
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Extracted Numeric Facts Summary */}
                  {activeDoc.extractedFacts && activeDoc.extractedFacts.length > 0 && (
                    <div className="rounded-xl border border-border bg-background/50 p-3 space-y-2">
                      <div className="flex items-center gap-1.5 text-xs font-semibold text-foreground">
                        <Calculator className="h-3.5 w-3.5 text-primary" />
                        <span>
                          داده‌های عددی استخراج‌شده (
                          {toPersianDigits(activeDoc.extractedFacts.length)})
                        </span>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeDoc.extractedFacts.slice(0, 6).map((fact) => (
                          <div
                            key={fact.id}
                            className="flex items-center justify-between gap-2 min-w-0 overflow-hidden rounded-lg border border-border/70 bg-card px-2.5 py-1.5 text-[11px]"
                          >
                            <span
                              className="min-w-0 flex-1 text-muted-foreground truncate"
                              title={`${fact.metric}${fact.entity ? ` (${fact.entity})` : ""}`}
                            >
                              {fact.metric}
                              {fact.entity ? ` (${fact.entity})` : ""}
                            </span>
                            <span
                              className="font-medium text-foreground persian-nums truncate max-w-[50%] shrink-0"
                              title={`${fact.rawValueText || toPersianDigits(fact.numericValue)}${
                                fact.currency ? ` ${fact.currency}` : fact.unit ? ` ${fact.unit}` : ""
                              }`}
                            >
                              {fact.rawValueText || toPersianDigits(fact.numericValue)}
                              {fact.currency ? ` ${fact.currency}` : fact.unit ? ` ${fact.unit}` : ""}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Document Chunks */}
                  <div className="space-y-3">
                    {activeDoc.chunks.map((chunk) => (
                      <article
                        key={chunk.id}
                        className="rounded-xl border border-border bg-background/60 p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
                          <span className="font-medium text-foreground truncate">
                            {chunk.headingPath || chunk.section}
                          </span>
                          <span className="shrink-0">{chunk.pageLabel}</span>
                        </div>
                        <p className="text-xs leading-relaxed text-foreground whitespace-pre-wrap">
                          {chunk.text}
                        </p>
                      </article>
                    ))}
                  </div>
                </>
              ) : (
                <div className="py-12 text-center text-xs text-muted-foreground">
                  سندی برای نمایش انتخاب نشده است.
                </div>
              )}

              {/* Grounded Q&A Answer with Citations & Deterministic Math */}
              {qaResult && (
                <div
                  className={`rounded-xl border p-4 space-y-3 ${
                    qaResult.abstained
                      ? "border-amber-500/40 bg-amber-500/5"
                      : "border-primary/30 bg-primary/5"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                      {qaResult.abstained ? (
                        <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
                      ) : (
                        <Sparkles className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {qaResult.abstained
                          ? "شواهد کافی در اسناد مجاز یافت نشد"
                          : "پاسخ مستند بر پایه اسناد مجاز این اشتراک"}
                      </span>
                    </div>
                    {qaResult.engineLabel && (
                      <span className="text-[11px] text-muted-foreground">
                        {qaResult.engineLabel}
                      </span>
                    )}
                  </div>

                  <p className="text-xs leading-relaxed text-foreground whitespace-pre-wrap">
                    {qaResult.content}
                  </p>

                  {qaResult.mathComputations &&
                    qaResult.mathComputations.length > 0 && (
                      <div className="rounded-lg border border-border bg-card/80 p-2.5 space-y-1">
                        <p className="text-[11px] font-semibold text-foreground flex items-center gap-1">
                          <Calculator className="h-3 w-3 text-primary" />
                          <span>محاسبات قطعی روی جداول و ارقام:</span>
                        </p>
                        {qaResult.mathComputations.map((mc, idx) => (
                          <p
                            key={idx}
                            className="text-[11px] text-muted-foreground persian-nums"
                          >
                            {mc.metricLabel}:{" "}
                            <span className="font-medium text-foreground">
                              {mc.formattedValue}
                            </span>
                            {mc.formulaSummary ? (
                              <span className="text-[10px] text-muted-foreground mr-1.5">
                                ({mc.formulaSummary})
                              </span>
                            ) : null}
                          </p>
                        ))}
                      </div>
                    )}

                  {qaResult.citations && qaResult.citations.length > 0 && (
                    <div className="space-y-1.5 pt-1 border-t border-border/60">
                      <p className="text-[11px] font-medium text-muted-foreground">
                        منابع استنادشده ({toPersianDigits(qaResult.citations.length)}):
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {qaResult.citations.map((cit) => (
                          <button
                            key={`${cit.documentId}-${cit.chunkId}-${cit.index}`}
                            type="button"
                            onClick={() => {
                              setSelectedFolderId("all");
                              setSelectedDocId(cit.documentId);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-[11px] text-foreground hover:border-primary/50 hover:bg-primary/5 transition-colors cursor-pointer"
                          >
                            <span className="font-semibold text-primary">
                              [{toPersianDigits(cit.index)}]
                            </span>
                            <span className="truncate max-w-[180px]">
                              {cit.documentTitle}
                            </span>
                            <span className="text-muted-foreground">
                              · {cit.pageLabel}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Grounded Research Bar Scoped Strictly to Permitted Shared Documents */}
            <form
              onSubmit={handleAskSharedDocs}
              className="border-t border-border p-3 space-y-2 bg-card shrink-0"
            >
              {selectedFolderId !== "all" && (
                <div className="flex items-center justify-between text-[11px] text-muted-foreground px-0.5">
                  <span>دامنه جستجو و بازیابی:</span>
                  <div className="inline-flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setQaScopeFolderOnly(false)}
                      className={`cursor-pointer ${
                        !qaScopeFolderOnly
                          ? "font-semibold text-primary"
                          : "hover:text-foreground"
                      }`}
                    >
                      همه اسناد مجاز ({toPersianDigits(session.documents.length)})
                    </button>
                    <span>|</span>
                    <button
                      type="button"
                      onClick={() => setQaScopeFolderOnly(true)}
                      className={`cursor-pointer ${
                        qaScopeFolderOnly
                          ? "font-semibold text-primary"
                          : "hover:text-foreground"
                      }`}
                    >
                      فقط پوشه انتخاب‌شده ({toPersianDigits(visibleDocuments.length)})
                    </button>
                  </div>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Input
                  aria-label="پرسش از اسناد مجاز این منبع اشتراکی"
                  value={questionInput}
                  onChange={(e) => setQuestionInput(e.target.value)}
                  placeholder="پرسش پژوهشی صرفاً روی اسناد مجاز این اشتراک..."
                  className="h-9 flex-1 text-xs"
                />
                <Button
                  type="submit"
                  size="sm"
                  disabled={
                    isAsking || !questionInput.trim() || qaTargetDocs.length === 0
                  }
                  className="h-9 px-3.5 shrink-0"
                >
                  <Send className="h-3.5 w-3.5" />
                  <span>{isAsking ? "در حال تحلیل..." : "پرسش"}</span>
                </Button>
              </div>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
