"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  EyeOff,
  Folder,
  FolderInput,
  FolderLock,
  FolderPlus,
  FolderUp,
  Globe,
  HardDrive,
  KeyRound,
  Link2,
  Lock,
  RotateCcw,
  Search,
  Settings2,
  Share2,
  ShieldAlert,
  ShieldCheck,
  StickyNote,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { FilenameLabel } from "@/components/workspace/filename-label";
import { FormatIcon } from "@/components/workspace/format-icon";
import { DuplicateResolutionDialog } from "@/components/workspace/global-library/duplicate-resolution-dialog";
import { FolderPolicyDialog } from "@/components/workspace/global-library/folder-policy-dialog";
import { GlobalDocumentInspector } from "@/components/workspace/global-library/global-document-inspector";
import type {
  DuplicateResolutionChoice,
  PendingDuplicateUpload,
} from "@/components/workspace/global-library/use-global-library-actions";
import {
  buildFolderTree,
  flattenFolderTree,
  getFolderBreadcrumbs,
  getSubtreeDocuments,
  type DeleteDirectoryMode,
  type FolderTreeNode,
} from "@/lib/directory-tree";
import {
  ALL_DOCUMENT_FORMATS,
  computeGlobalStorageStats,
  isGlobalFolderSharedToWorkspaces,
  resolveEffectiveFolderPolicy,
  sanitizeDirectoryPolicy,
} from "@/lib/global-library/policy-engine";
import { formatBytesPersian, toPersianDigits } from "@/lib/research-engine";
import type {
  DirectoryPolicy,
  DocumentFormat,
  FolderItem,
  GlobalLibraryState,
  SourceDocument,
  WorkspaceRecord,
} from "@/lib/types";
import type { VaultStatus } from "@/lib/vault-crypto/types";

type SidebarSelection = "__all__" | "__root__" | "__staging__" | "__trash__" | "__governance__" | string;

interface GlobalLibraryViewProps {
  globalLibrary: GlobalLibraryState;
  workspaces: WorkspaceRecord[];
  activeWorkspaceId: string;
  selectedDocId: string | null;
  vaultStatus: VaultStatus;
  pendingDuplicateUpload: PendingDuplicateUpload | null;
  onSelectDoc: (id: string | null) => void;
  onAddGlobalFolder: (input: {
    name: string;
    parentId: string | null;
    description?: string;
    allowUploads?: boolean;
    policy?: Partial<DirectoryPolicy>;
  }) => Promise<{ ok: boolean; folder?: FolderItem; error?: string }>;
  onUpdateGlobalFolder: (input: {
    folderId: string;
    name?: string;
    parentId?: string | null;
    description?: string;
    allowUploads?: boolean;
    policy?: Partial<DirectoryPolicy>;
  }) => Promise<{ ok: boolean; error?: string }>;
  onTrashGlobalFolder: (
    folderId: string,
    mode?: DeleteDirectoryMode
  ) => { ok: boolean; error?: string };
  onRestoreGlobalFolder: (folderId: string) => { ok: boolean; error?: string };
  onUploadGlobalFiles: (files: FileList | File[], targetFolderId?: string | null) => Promise<void>;
  onResolveDuplicate: (choice: DuplicateResolutionChoice) => Promise<void>;
  onCancelDuplicate: () => void;
  onAddGlobalNote: (
    title: string,
    content: string,
    folderId: string | null
  ) => Promise<{ ok: boolean; error?: string }>;
  onImportGlobalWebLink: (
    url: string,
    title: string | undefined,
    folderId: string | null
  ) => Promise<{ ok: boolean; error?: string }>;
  onRenameGlobalDocument: (
    docId: string,
    newTitle: string
  ) => { ok: boolean; error?: string };
  onMoveGlobalDocument: (
    docId: string,
    targetFolderId: string | null
  ) => { ok: boolean; error?: string };
  onBulkMoveGlobalDocuments: (
    docIds: string[],
    targetFolderId: string | null
  ) => { moved: number; failed: number };
  onToggleGlobalDocumentLegalHold: (docId: string) => Promise<boolean>;
  onTrashGlobalDocument: (docId: string) => { ok: boolean; error?: string };
  onBulkTrashGlobalDocuments: (docIds: string[]) => { trashed: number; blocked: number };
  onRestoreGlobalDocument: (docId: string) => { ok: boolean; error?: string };
  onPurgeGlobalDocument: (docId: string) => Promise<boolean>;
  onEmptyGlobalTrash: () => Promise<boolean>;
  onRotateGlobalDek: () => Promise<boolean>;
  onToggleWorkspaceGlobalLibrary?: (enabled: boolean) => void;
  onShareGlobalLibrary?: () => void;
  onShareGlobalFolder?: (folder: FolderItem) => void;
  onShareGlobalDocument?: (doc: SourceDocument) => void;
}

/** Dedicated Global Library & Enterprise Safe Directory Management Console ("مخزن سراسری"). */
export function GlobalLibraryView({
  globalLibrary,
  workspaces,
  activeWorkspaceId,
  selectedDocId,
  vaultStatus,
  pendingDuplicateUpload,
  onSelectDoc,
  onAddGlobalFolder,
  onUpdateGlobalFolder,
  onTrashGlobalFolder,
  onRestoreGlobalFolder,
  onUploadGlobalFiles,
  onResolveDuplicate,
  onCancelDuplicate,
  onAddGlobalNote,
  onImportGlobalWebLink,
  onRenameGlobalDocument,
  onMoveGlobalDocument,
  onBulkMoveGlobalDocuments,
  onToggleGlobalDocumentLegalHold,
  onTrashGlobalDocument,
  onBulkTrashGlobalDocuments,
  onRestoreGlobalDocument,
  onPurgeGlobalDocument,
  onEmptyGlobalTrash,
  onRotateGlobalDek,
  onShareGlobalLibrary,
  onShareGlobalFolder,
  onShareGlobalDocument,
}: GlobalLibraryViewProps) {
  const [selection, setSelection] = useState<SidebarSelection>("__all__");
  const [mobilePane, setMobilePane] = useState<"files" | "folders" | "inspector">("files");
  const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({
    "gfolder-policies": true,
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [formatFilter, setFormatFilter] = useState<DocumentFormat | "all">("all");
  const [checkedDocIds, setCheckedDocIds] = useState<string[]>([]);
  const [bulkMoveTarget, setBulkMoveTarget] = useState<string>("__root__");
  const [isDragging, setIsDragging] = useState(false);
  const [isRotatingDek, setIsRotatingDek] = useState(false);

  // Dialog states
  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [folderDialogMode, setFolderDialogMode] = useState<"create" | "edit">("create");
  const [folderDialogParentId, setFolderDialogParentId] = useState<string | null>(null);
  const [editingFolder, setEditingFolder] = useState<FolderItem | null>(null);

  const [quickAddOpen, setQuickAddOpen] = useState(false);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [webUrl, setWebUrl] = useState("");
  const [webTitle, setWebTitle] = useState("");
  const [quickAddBusy, setQuickAddBusy] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const dirInputRef = useRef<HTMLInputElement | null>(null);

  const folderTree = useMemo(
    () => buildFolderTree(globalLibrary.folders, globalLibrary.documents),
    [globalLibrary.folders, globalLibrary.documents]
  );

  const flatFolders = useMemo(
    () => flattenFolderTree(folderTree),
    [folderTree]
  );

  const storageStats = useMemo(
    () =>
      computeGlobalStorageStats(
        globalLibrary.documents,
        globalLibrary.trashedDocuments,
        globalLibrary.folders,
        globalLibrary.quotaLimitBytes
      ),
    [globalLibrary]
  );

  const isSpecialView = selection === "__trash__" || selection === "__governance__";
  const activeFolderId =
    selection === "__all__" ||
    selection === "__root__" ||
    selection === "__staging__" ||
    isSpecialView
      ? null
      : selection;

  const activeFolder = useMemo(
    () =>
      activeFolderId
        ? globalLibrary.folders.find((f) => f.id === activeFolderId) ?? null
        : null,
    [activeFolderId, globalLibrary.folders]
  );

  const effectiveActivePolicy = useMemo(
    () => resolveEffectiveFolderPolicy(activeFolderId, globalLibrary.folders),
    [activeFolderId, globalLibrary.folders]
  );

  const breadcrumbs = useMemo(
    () =>
      activeFolderId
        ? getFolderBreadcrumbs(activeFolderId, globalLibrary.folders)
        : [],
    [activeFolderId, globalLibrary.folders]
  );

  const sharedCount = useMemo(
    () =>
      globalLibrary.documents.filter((d) =>
        isGlobalFolderSharedToWorkspaces(d.folderId ?? null, globalLibrary.folders)
      ).length,
    [globalLibrary.documents, globalLibrary.folders]
  );

  const stagingCount = globalLibrary.documents.length - sharedCount;

  const visibleDocuments = useMemo(() => {
    let base = globalLibrary.documents;
    if (selection === "__root__") {
      base = base.filter((d) => !d.folderId);
    } else if (selection === "__staging__") {
      base = base.filter(
        (d) =>
          !isGlobalFolderSharedToWorkspaces(
            d.folderId ?? null,
            globalLibrary.folders
          )
      );
    } else if (activeFolderId) {
      base = getSubtreeDocuments(
        activeFolderId,
        globalLibrary.documents,
        globalLibrary.folders
      );
    }

    if (formatFilter !== "all") {
      base = base.filter((d) => d.format === formatFilter);
    }

    const q = searchQuery.trim().toLowerCase();
    if (q) {
      base = base.filter(
        (d) =>
          d.title.toLowerCase().includes(q) ||
          (d.folderPath ?? "").toLowerCase().includes(q) ||
          (d.summary ?? "").toLowerCase().includes(q) ||
          (d.contentSha256 ?? "").toLowerCase().includes(q)
      );
    }
    return base;
  }, [
    selection,
    activeFolderId,
    globalLibrary.documents,
    globalLibrary.folders,
    formatFilter,
    searchQuery,
  ]);

  const selectedDoc = useMemo(
    () => globalLibrary.documents.find((d) => d.id === selectedDocId) ?? null,
    [globalLibrary.documents, selectedDocId]
  );

  const uploadAllowedInActiveFolder =
    !isSpecialView &&
    selection !== "__staging__" &&
    effectiveActivePolicy.allowUploads &&
    !effectiveActivePolicy.readOnly;

  const activeUploadTargetFolderId =
    activeFolderId ??
    (selection === "__staging__"
      ? globalLibrary.folders.find(
          (f) => !isGlobalFolderSharedToWorkspaces(f.id, globalLibrary.folders)
        )?.id ?? null
      : null);

  const openCreateFolderDialog = (parentId: string | null = activeFolderId) => {
    setFolderDialogMode("create");
    setFolderDialogParentId(parentId);
    setEditingFolder(null);
    setFolderDialogOpen(true);
  };

  const openEditFolderDialog = (folder: FolderItem) => {
    setFolderDialogMode("edit");
    setEditingFolder(folder);
    setFolderDialogParentId(folder.parentId ?? null);
    setFolderDialogOpen(true);
  };

  const handleFolderDialogSubmit = async (payload: {
    name: string;
    parentId: string | null;
    description: string;
    policy: DirectoryPolicy;
  }) => {
    if (folderDialogMode === "create") {
      const res = await onAddGlobalFolder({
        name: payload.name,
        parentId: payload.parentId,
        description: payload.description,
        allowUploads: payload.policy.allowUploads,
        policy: payload.policy,
      });
      if (res.ok && res.folder) {
        setSelection(res.folder.id);
        if (payload.parentId) {
          setExpandedIds((prev) => ({ ...prev, [payload.parentId!]: true }));
        }
      }
      return res;
    }
    if (!editingFolder) return { ok: false, error: "پوشه یافت نشد." };
    return onUpdateGlobalFolder({
      folderId: editingFolder.id,
      name: payload.name,
      parentId: payload.parentId,
      description: payload.description,
      allowUploads: payload.policy.allowUploads,
      policy: payload.policy,
    });
  };

  const handleDropFiles = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isSpecialView) return;
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      void onUploadGlobalFiles(e.dataTransfer.files, activeUploadTargetFolderId);
    }
  };

  const toggleCheckDoc = (docId: string) => {
    setCheckedDocIds((prev) =>
      prev.includes(docId) ? prev.filter((id) => id !== docId) : [...prev, docId]
    );
  };

  const toggleCheckAllVisible = () => {
    if (checkedDocIds.length === visibleDocuments.length && visibleDocuments.length > 0) {
      setCheckedDocIds([]);
    } else {
      setCheckedDocIds(visibleDocuments.map((d) => d.id));
    }
  };

  const handleQuickAddNote = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteContent.trim()) return;
    setQuickAddBusy(true);
    try {
      const res = await onAddGlobalNote(
        noteTitle.trim(),
        noteContent.trim(),
        activeUploadTargetFolderId
      );
      if (res.ok) {
        setNoteTitle("");
        setNoteContent("");
        setQuickAddOpen(false);
      }
    } finally {
      setQuickAddBusy(false);
    }
  };

  const handleQuickImportWeb = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!webUrl.trim()) return;
    setQuickAddBusy(true);
    try {
      const res = await onImportGlobalWebLink(
        webUrl.trim(),
        webTitle.trim() || undefined,
        activeUploadTargetFolderId
      );
      if (res.ok) {
        setWebUrl("");
        setWebTitle("");
        setQuickAddOpen(false);
      }
    } finally {
      setQuickAddBusy(false);
    }
  };

  const renderTreeNode = (node: FolderTreeNode) => {
    const { folder } = node;
    const isSelected = selection === folder.id;
    const isExpanded = expandedIds[folder.id] ?? node.depth <= 1;
    const hasChildren = node.children.length > 0;
    const eff = resolveEffectiveFolderPolicy(folder.id, globalLibrary.folders);
    const ownPolicy = sanitizeDirectoryPolicy(folder.policy, folder.allowUploads);
    const count = getSubtreeDocuments(
      folder.id,
      globalLibrary.documents,
      globalLibrary.folders
    ).length;

    return (
      <div key={folder.id}>
        <div
          className={`group flex items-center gap-1 rounded-md px-2 py-1.5 text-xs transition-colors ${
            isSelected
              ? "bg-primary/10 font-medium text-foreground"
              : "text-foreground/80 hover:bg-muted/60"
          }`}
          style={{ paddingInlineStart: `${8 + Math.max(0, node.depth - 1) * 14}px` }}
        >
          <button
            type="button"
            onClick={() =>
              setExpandedIds((prev) => ({ ...prev, [folder.id]: !isExpanded }))
            }
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded text-muted-foreground hover:text-foreground ${
              hasChildren ? "" : "invisible"
            }`}
            aria-label={isExpanded ? `بستن پوشه ${folder.name}` : `باز کردن پوشه ${folder.name}`}
          >
            {isExpanded ? (
              <ChevronDown className="h-3.5 w-3.5" />
            ) : (
              <ChevronLeft className="h-3.5 w-3.5" />
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setSelection(folder.id);
              setCheckedDocIds([]);
              setMobilePane("files");
            }}
            className="flex min-w-0 flex-1 items-center gap-1.5 text-start"
          >
            {eff.readOnly || !eff.allowUploads ? (
              <FolderLock className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
            ) : (
              <Folder className="h-3.5 w-3.5 shrink-0 text-muted-foreground" />
            )}
            <span className="truncate">{folder.name}</span>
          </button>

          {/* Compact unboxed policy indicators */}
          <div className="flex shrink-0 items-center gap-1 text-muted-foreground">
            {!eff.defaultSharedToWorkspaces && (
              <span title="پوشه پیش‌نویس (غیرمنتشر در چت‌ها)">
                <EyeOff className="h-3 w-3 text-amber-600 dark:text-amber-400" />
              </span>
            )}
            {eff.preventDelete && (
              <span title="نگهداری قانونی (Legal Hold)">
                <ShieldCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400" />
              </span>
            )}
            {eff.readOnly && (
              <span title="فقط‌خواندنی (Read-Only)">
                <ShieldAlert className="h-3 w-3 text-amber-600 dark:text-amber-400" />
              </span>
            )}
            <span className="text-[11px] persian-nums tabular-nums group-hover:hidden">
              {toPersianDigits(count)}
            </span>
          </div>

          <div className="hidden shrink-0 items-center gap-0.5 group-hover:flex">
            <button
              type="button"
              onClick={() => openCreateFolderDialog(folder.id)}
              className="rounded p-1 text-muted-foreground hover:bg-background hover:text-foreground"
              aria-label={`ایجاد زیرپوشه در ${folder.name}`}
              title="زیرپوشه جدید"
            >
              <FolderPlus className="h-3 w-3" />
            </button>
            {onShareGlobalFolder && (
              <button
                type="button"
                onClick={() => onShareGlobalFolder(folder)}
                className="rounded p-1 text-muted-foreground hover:bg-background hover:text-primary"
                aria-label={`اشتراک‌گذاری پوشه سراسری ${folder.name}`}
                title="اشتراک‌گذاری و مدیریت دسترسی پوشه"
              >
                <Share2 className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={() => openEditFolderDialog(folder)}
              className="rounded p-1 text-muted-foreground hover:bg-background hover:text-foreground"
              aria-label={`تنظیمات و سیاست پوشه ${folder.name}`}
              title="تنظیمات و سیاست‌ها"
            >
              <Settings2 className="h-3 w-3" />
            </button>
            {!ownPolicy.preventDelete && !ownPolicy.readOnly && (
              <button
                type="button"
                onClick={() => {
                  const res = onTrashGlobalFolder(folder.id, "move_up");
                  if (res.ok && selection === folder.id) setSelection("__all__");
                }}
                className="rounded p-1 text-muted-foreground hover:bg-background hover:text-destructive"
                aria-label={`انتقال پوشه ${folder.name} به سطل بازیافت`}
                title="انتقال به سطل بازیافت"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>

        {hasChildren && isExpanded && (
          <div>{node.children.map((child) => renderTreeNode(child))}</div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col bg-background" dir="rtl">
      {/* Hidden File & Directory Upload Inputs */}
      <input
        ref={fileInputRef}
        type="file"
        multiple
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            void onUploadGlobalFiles(e.target.files, activeUploadTargetFolderId);
            e.target.value = "";
          }
        }}
      />
      <input
        ref={dirInputRef}
        type="file"
        multiple
        webkitdirectory=""
        className="hidden"
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            void onUploadGlobalFiles(e.target.files, activeUploadTargetFolderId);
            e.target.value = "";
          }
        }}
      />

      {/* Top Header & Governance Telemetry Strip */}
      <header className="shrink-0 border-b border-border bg-card px-3.5 py-2.5 sm:px-6 sm:py-3.5">
        <div className="flex flex-wrap items-center justify-between gap-2.5 sm:gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <Globe className="h-4 w-4 text-primary shrink-0" />
              <h1 className="text-sm sm:text-base font-semibold text-foreground truncate">
                مخزن سراسری
              </h1>
            </div>
            <p className="mt-0.5 hidden text-xs text-muted-foreground sm:block">
              اسناد و پوشه‌های مشترک سیستم — به‌طور خودکار در همه فضاهای کاری و چت‌ها در دسترس (قابل غیرفعال‌سازی در هر فضا)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {onShareGlobalLibrary && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={onShareGlobalLibrary}
                className="h-8 gap-1.5 px-2.5 text-xs whitespace-nowrap sm:h-9 sm:px-3"
              >
                <Share2 className="h-3.5 w-3.5 sm:h-4 sm:w-4 text-primary" />
                اشتراک‌گذاری مخزن
              </Button>
            )}
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => openCreateFolderDialog(activeFolderId)}
              className="h-8 gap-1.5 px-2.5 text-xs whitespace-nowrap sm:h-9 sm:px-3"
            >
              <FolderPlus className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              پوشه جدید
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setQuickAddOpen(true)}
              disabled={Boolean(activeFolder && !uploadAllowedInActiveFolder)}
              className="h-8 gap-1.5 px-2.5 text-xs whitespace-nowrap sm:h-9 sm:px-3"
            >
              <StickyNote className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              یادداشت / لینک
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => dirInputRef.current?.click()}
              disabled={Boolean(activeFolder && !uploadAllowedInActiveFolder)}
              className="h-8 gap-1.5 px-2.5 text-xs whitespace-nowrap sm:h-9 sm:px-3"
            >
              <FolderUp className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              بارگذاری پوشه
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              disabled={Boolean(activeFolder && !uploadAllowedInActiveFolder)}
              className="h-8 gap-1.5 px-2.5 text-xs whitespace-nowrap sm:h-9 sm:px-3"
            >
              <Upload className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              بارگذاری فایل
            </Button>
          </div>
        </div>

        {/* Unboxed inline governance metrics row */}
        <div className="mt-2.5 flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border/70 pt-2 text-[11px] text-muted-foreground sm:mt-3 sm:gap-x-4 sm:pt-2.5 sm:text-xs">
          <span className="persian-nums tabular-nums">
            <strong className="font-semibold text-foreground">
              {toPersianDigits(globalLibrary.documents.length)}
            </strong>{" "}
            سند فعال ({toPersianDigits(sharedCount)} مشترک ·{" "}
            {toPersianDigits(stagingCount)} پیش‌نویس)
          </span>
          <span aria-hidden="true">·</span>
          <span className="persian-nums tabular-nums">
            <strong className="font-semibold text-foreground">
              {toPersianDigits(globalLibrary.folders.length)}
            </strong>{" "}
            پوشه حاکمیتی
          </span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <div className="flex items-center gap-2">
            <span className="persian-nums tabular-nums">
              فضا: {formatBytesPersian(storageStats.totalBytes)} از{" "}
              {formatBytesPersian(storageStats.quotaLimitBytes)} (
              {toPersianDigits(storageStats.usagePercent)}٪)
            </span>
            <div className="h-1.5 w-16 overflow-hidden rounded-full bg-muted sm:w-20">
              <div
                className={`h-full transition-all ${
                  storageStats.usagePercent >= 85
                    ? "bg-destructive"
                    : "bg-primary"
                }`}
                style={{ width: `${Math.min(100, storageStats.usagePercent)}%` }}
              />
            </div>
          </div>
          <span aria-hidden="true" className="hidden md:inline">·</span>
          <span className="hidden items-center gap-1 md:inline-flex">
            <KeyRound className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            {vaultStatus === "unlocked"
              ? "کلید اختصاصی Global DEK فعال (E2E)"
              : "آماده رمزنگاری با کلید Global DEK"}
          </span>
        </div>
      </header>

      {/* Mobile Pane Switcher (< lg) */}
      <div
        role="tablist"
        aria-label="بخش‌های مخزن سراسری در نمایش همراه"
        className="grid shrink-0 grid-cols-3 border-b border-border bg-card/70 text-xs lg:hidden"
      >
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "files"}
          onClick={() => setMobilePane("files")}
          className={`min-h-[40px] border-b-2 px-2 py-2 font-medium transition-colors whitespace-nowrap ${
            mobilePane === "files"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          اسناد ({toPersianDigits(visibleDocuments.length)})
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "folders"}
          onClick={() => setMobilePane("folders")}
          className={`min-h-[40px] border-b-2 px-2 py-2 font-medium transition-colors whitespace-nowrap ${
            mobilePane === "folders"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          پوشه‌ها و حاکمیت
        </button>
        <button
          type="button"
          role="tab"
          aria-selected={mobilePane === "inspector"}
          onClick={() => setMobilePane("inspector")}
          className={`min-h-[40px] border-b-2 px-2 py-2 font-medium transition-colors whitespace-nowrap ${
            mobilePane === "inspector"
              ? "border-primary text-primary"
              : "border-transparent text-muted-foreground hover:text-foreground"
          }`}
        >
          جزئیات سند
        </button>
      </div>

      {/* Main 3-Zone Workspace */}
      <div className="grid min-h-0 flex-1 grid-cols-1 lg:grid-cols-[260px_minmax(0,1fr)_320px]">
        {/* Left/Start Directory Governance Sidebar */}
        <aside
          className={`min-h-0 flex-col border-border bg-card/50 lg:flex lg:border-e ${
            mobilePane === "folders" ? "flex" : "hidden"
          }`}
        >
          <div className="flex items-center justify-between border-b border-border px-3 py-2.5">
            <span className="text-[11px] font-semibold text-muted-foreground">
              ساختار پوشه‌های سراسری
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="h-7 w-7"
              onClick={() => openCreateFolderDialog(null)}
              aria-label="ایجاد پوشه ریشه در مخزن سراسری"
            >
              <FolderPlus className="h-3.5 w-3.5" />
            </Button>
          </div>

          <ScrollArea className="flex-1 px-2 py-2">
            <div className="space-y-0.5">
              <button
                type="button"
                onClick={() => {
                  setSelection("__all__");
                  setCheckedDocIds([]);
                  setMobilePane("files");
                }}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-xs transition-colors ${
                  selection === "__all__"
                    ? "bg-primary/10 font-medium text-foreground"
                    : "text-foreground/80 hover:bg-muted/60"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Globe className="h-3.5 w-3.5 text-muted-foreground" />
                  همه اسناد سراسری
                </span>
                <span className="text-[11px] text-muted-foreground persian-nums tabular-nums">
                  {toPersianDigits(globalLibrary.documents.length)}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelection("__root__");
                  setCheckedDocIds([]);
                  setMobilePane("files");
                }}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                  selection === "__root__"
                    ? "bg-primary/10 font-medium text-foreground"
                    : "text-foreground/80 hover:bg-muted/60"
                }`}
              >
                <span className="flex items-center gap-2">
                  <Folder className="h-3.5 w-3.5 text-muted-foreground" />
                  اسناد بدون پوشه (ریشه)
                </span>
                <span className="text-[11px] text-muted-foreground persian-nums tabular-nums">
                  {toPersianDigits(
                    globalLibrary.documents.filter((d) => !d.folderId).length
                  )}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSelection("__staging__");
                  setCheckedDocIds([]);
                  setMobilePane("files");
                }}
                className={`flex w-full items-center justify-between rounded-md px-2.5 py-1.5 text-xs transition-colors ${
                  selection === "__staging__"
                    ? "bg-primary/10 font-medium text-foreground"
                    : "text-foreground/80 hover:bg-muted/60"
                }`}
              >
                <span className="flex items-center gap-2">
                  <EyeOff className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400" />
                  قرنطینه و پیش‌نویس
                </span>
                <span className="text-[11px] text-muted-foreground persian-nums tabular-nums">
                  {toPersianDigits(stagingCount)}
                </span>
              </button>
            </div>

            <div className="my-2.5 border-t border-border" />

            <div className="space-y-0.5">
              {folderTree.map((node) => renderTreeNode(node))}
            </div>
          </ScrollArea>

          {/* System Governance & Recycle Bin Views */}
          <div className="shrink-0 space-y-0.5 border-t border-border p-2">
            <button
              type="button"
              onClick={() => {
                setSelection("__trash__");
                setCheckedDocIds([]);
                setMobilePane("files");
              }}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-xs transition-colors ${
                selection === "__trash__"
                  ? "bg-primary/10 font-medium text-foreground"
                  : "text-foreground/80 hover:bg-muted/60"
              }`}
            >
              <span className="flex items-center gap-2">
                <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                سطل بازیافت
              </span>
              <span className="text-[11px] text-muted-foreground persian-nums tabular-nums">
                {toPersianDigits(
                  globalLibrary.trashedDocuments.length +
                    globalLibrary.trashedFolders.length
                )}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                setSelection("__governance__");
                setCheckedDocIds([]);
                setMobilePane("files");
              }}
              className={`flex w-full items-center justify-between rounded-md px-2.5 py-2 text-xs transition-colors ${
                selection === "__governance__"
                  ? "bg-primary/10 font-medium text-foreground"
                  : "text-foreground/80 hover:bg-muted/60"
              }`}
            >
              <span className="flex items-center gap-2">
                <HardDrive className="h-3.5 w-3.5 text-muted-foreground" />
                حاکمیت، فضا و امنیت
              </span>
            </button>
          </div>
        </aside>

        {/* Center Viewport */}
        <section
          className={`min-h-0 flex-col border-border lg:flex lg:border-e ${
            mobilePane === "files" ? "flex" : "hidden"
          }`}
          onDragOver={(e) => {
            if (isSpecialView) return;
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={handleDropFiles}
        >
          {selection === "__trash__" ? (
            <div className="flex h-full min-h-0 flex-col">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-4 py-3">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    سطل بازیافت مخزن سراسری
                  </h2>
                  <p className="text-xs text-muted-foreground">
                    اسناد و پوشه‌های این بخش فوراً از دسترسی همه چت‌ها و فضاهای کاری خارج شده‌اند.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="destructive"
                  disabled={
                    globalLibrary.trashedDocuments.length === 0 &&
                    globalLibrary.trashedFolders.length === 0
                  }
                  onClick={() => void onEmptyGlobalTrash()}
                  className="h-8 gap-1.5 whitespace-nowrap"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  تخلیه کامل سطل بازیافت
                </Button>
              </div>

              <ScrollArea className="flex-1 p-4">
                {globalLibrary.trashedFolders.length === 0 &&
                globalLibrary.trashedDocuments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-16 text-center text-xs text-muted-foreground">
                    <Trash2 className="mb-2.5 h-6 w-6 opacity-40" />
                    <p className="font-medium text-foreground">
                      سطل بازیافت خالی است
                    </p>
                    <p className="mt-1">
                      اسناد حذف‌شده پیش از پاک‌سازی دائمی در این بخش نگهداری می‌شوند.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-5">
                    {globalLibrary.trashedFolders.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="text-xs font-semibold text-muted-foreground">
                          پوشه‌های حذف‌شده ({toPersianDigits(globalLibrary.trashedFolders.length)})
                        </h3>
                        <div className="divide-y divide-border rounded-lg border border-border">
                          {globalLibrary.trashedFolders.map((tf) => (
                            <div
                              key={tf.id}
                              className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                            >
                              <div className="min-w-0">
                                <p className="font-medium text-foreground truncate">
                                  {tf.name}
                                </p>
                                <p className="text-[11px] text-muted-foreground truncate">
                                  مسیر اصلی: {tf.originalPath ?? "ریشه مخزن سراسری"}
                                </p>
                              </div>
                              <Button
                                type="button"
                                size="sm"
                                variant="outline"
                                onClick={() => onRestoreGlobalFolder(tf.id)}
                                className="h-7 gap-1.5 text-xs whitespace-nowrap"
                              >
                                <RotateCcw className="h-3.5 w-3.5" />
                                بازیابی پوشه
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {globalLibrary.trashedDocuments.length > 0 && (
                      <div className="space-y-2">
                        <h3 className="text-xs font-semibold text-muted-foreground">
                          اسناد حذف‌شده ({toPersianDigits(globalLibrary.trashedDocuments.length)})
                        </h3>
                        <div className="divide-y divide-border rounded-lg border border-border">
                          {globalLibrary.trashedDocuments.map((td) => (
                            <div
                              key={td.id}
                              className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                            >
                              <div className="flex min-w-0 flex-1 items-center gap-2.5">
                                <FormatIcon format={td.format} className="h-4 w-4 shrink-0" />
                                <div className="min-w-0">
                                  <FilenameLabel
                                    title={td.title}
                                    className="font-medium text-foreground truncate"
                                  />
                                  <p className="text-[11px] text-muted-foreground truncate">
                                    مسیر اصلی: {td.originalFolderPath ?? "ریشه مخزن سراسری"} ·{" "}
                                    <span className="persian-nums tabular-nums">
                                      {formatBytesPersian(td.sizeBytes)}
                                    </span>
                                  </p>
                                </div>
                              </div>
                              <div className="flex items-center gap-1.5">
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="outline"
                                  onClick={() => onRestoreGlobalDocument(td.id)}
                                  className="h-7 gap-1 text-xs whitespace-nowrap"
                                >
                                  <RotateCcw className="h-3 w-3" />
                                  بازیابی
                                </Button>
                                <Button
                                  type="button"
                                  size="sm"
                                  variant="ghost"
                                  onClick={() => void onPurgeGlobalDocument(td.id)}
                                  className="h-7 gap-1 text-xs text-destructive hover:text-destructive whitespace-nowrap"
                                >
                                  <Trash2 className="h-3 w-3" />
                                  حذف دائمی
                                </Button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </ScrollArea>
            </div>
          ) : selection === "__governance__" ? (
            <ScrollArea className="flex-1 p-4 sm:p-5">
              <div className="space-y-6">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">
                    حاکمیت، سهمیه فضا و رمزنگاری مخزن سراسری
                  </h2>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    مدیریت کلید اختصاصی Global DEK، توزیع فضای ذخیره‌سازی پوشه‌ها و وضعیت اتصال فضاهای کاری.
                  </p>
                </div>

                {/* Global DEK Security Block */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                      <KeyRound className="h-4 w-4 text-primary" />
                      کلید رمزنگاری اختصاصی مخزن سراسری (Global DEK)
                    </div>
                    <p className="text-xs text-muted-foreground">
                      تمام اسناد، قطعات متنی و پوشه‌های مخزن سراسری با کلید AES-256-GCM مستقل از فضاهای کاری در پایگاه داده بومی رمزنگاری می‌شوند.
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isRotatingDek || vaultStatus !== "unlocked"}
                    onClick={async () => {
                      setIsRotatingDek(true);
                      try {
                        await onRotateGlobalDek();
                      } finally {
                        setIsRotatingDek(false);
                      }
                    }}
                    className="h-8 gap-1.5 whitespace-nowrap"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    {isRotatingDek
                      ? "در حال چرخش کلید…"
                      : "چرخش کلید Global DEK"}
                  </Button>
                </div>

                {/* Folder Storage Breakdown */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <h3 className="font-semibold text-foreground">
                      مصرف فضا به تفکیک پوشه
                    </h3>
                    <span className="text-muted-foreground persian-nums tabular-nums">
                      کل مصرف: {formatBytesPersian(storageStats.totalBytes)} (فعال:{" "}
                      {formatBytesPersian(storageStats.activeBytes)} · سطل بازیافت:{" "}
                      {formatBytesPersian(storageStats.trashedBytes)})
                    </span>
                  </div>
                  <div className="divide-y divide-border rounded-lg border border-border">
                    {storageStats.byTopFolder.length === 0 ? (
                      <p className="px-3.5 py-4 text-xs text-muted-foreground">
                        هنوز فایلی در مخزن سراسری ثبت نشده است.
                      </p>
                    ) : (
                      storageStats.byTopFolder.map((row) => (
                        <div
                          key={row.folderId ?? "__root__"}
                          className="flex items-center justify-between gap-3 px-3.5 py-2 text-xs"
                        >
                          <span className="truncate font-medium text-foreground">
                            {row.name}
                          </span>
                          <span className="shrink-0 text-muted-foreground persian-nums tabular-nums">
                            {toPersianDigits(row.docCount)} سند ·{" "}
                            {formatBytesPersian(row.bytes)}
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Cross-Workspace Access Summary */}
                <div className="space-y-2">
                  <h3 className="text-xs font-semibold text-foreground">
                    وضعیت دسترسی فضاهای کاری به مخزن سراسری
                  </h3>
                  <div className="divide-y divide-border rounded-lg border border-border">
                    {workspaces.map((ws) => {
                      const enabled = ws.globalLibraryPolicy?.enabled ?? true;
                      return (
                        <div
                          key={ws.id}
                          className="flex items-center justify-between gap-3 px-3.5 py-2.5 text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-foreground truncate">
                              {ws.name}
                              {ws.id === activeWorkspaceId && (
                                <>
                                  {" "}
                                  <span className="ms-1 text-[11px] font-normal text-muted-foreground">
                                    (فضای فعال)
                                  </span>
                                </>
                              )}
                            </p>
                            <p className="text-[11px] text-muted-foreground truncate">
                              {ws.description}
                            </p>
                          </div>
                          <span
                            className={
                              enabled
                                ? "shrink-0 font-medium text-emerald-700 dark:text-emerald-400"
                                : "shrink-0 text-muted-foreground"
                            }
                          >
                            {enabled ? "متصل و فعال" : "غیرفعال در این فضا"}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </ScrollArea>
          ) : (
            <>
              {/* Active Folder Breadcrumb & Effective Governance Policy Strip */}
              <div className="shrink-0 space-y-2 border-b border-border px-4 py-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <nav
                    aria-label="مسیر پوشه سراسری"
                    className="flex flex-wrap items-center gap-1 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => setSelection("__all__")}
                      className="font-medium text-muted-foreground hover:text-foreground"
                    >
                      مخزن سراسری
                    </button>
                    {selection === "__root__" && (
                      <>
                        <span className="text-muted-foreground">/</span>
                        <span className="font-semibold text-foreground">ریشه</span>
                      </>
                    )}
                    {selection === "__staging__" && (
                      <>
                        <span className="text-muted-foreground">/</span>
                        <span className="font-semibold text-foreground">
                          قرنطینه و پیش‌نویس
                        </span>
                      </>
                    )}
                    {breadcrumbs.map((bc, idx) => (
                      <React.Fragment key={bc.id}>
                        <span className="text-muted-foreground">/</span>
                        <button
                          type="button"
                          onClick={() => setSelection(bc.id)}
                          className={
                            idx === breadcrumbs.length - 1
                              ? "font-semibold text-foreground"
                              : "text-muted-foreground hover:text-foreground"
                          }
                        >
                          {bc.name}
                        </button>
                      </React.Fragment>
                    ))}
                  </nav>

                  {activeFolder && (
                    <div className="flex items-center gap-1.5">
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openCreateFolderDialog(activeFolder.id)}
                        disabled={effectiveActivePolicy.readOnly}
                        className="h-7 gap-1 text-xs whitespace-nowrap"
                      >
                        <FolderPlus className="h-3.5 w-3.5" />
                        زیرپوشه
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => openEditFolderDialog(activeFolder)}
                        className="h-7 gap-1 text-xs whitespace-nowrap"
                      >
                        <Settings2 className="h-3.5 w-3.5" />
                        سیاست پوشه
                      </Button>
                    </div>
                  )}
                </div>

                {/* Effective Policy Unboxed Metadata Line */}
                {activeFolder && (
                  <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] text-muted-foreground">
                    <span>
                      {effectiveActivePolicy.readOnly
                        ? "وضعیت: فقط‌خواندنی (منجمد)"
                        : effectiveActivePolicy.allowUploads
                          ? "بارگذاری: مجاز"
                          : "بارگذاری مستقیم: قفل‌شده"}
                    </span>
                    <span>·</span>
                    <span>
                      {effectiveActivePolicy.defaultSharedToWorkspaces
                        ? "اشتراک‌گذاری: فعال در فضاهای کاری"
                        : "اشتراک‌گذاری: پیش‌نویس (خارج از چت‌ها)"}
                    </span>
                    {effectiveActivePolicy.preventDelete && (
                      <>
                        <span>·</span>
                        <span className="font-medium text-emerald-700 dark:text-emerald-400">
                          نگهداری قانونی (Legal Hold)
                        </span>
                      </>
                    )}
                    {effectiveActivePolicy.allowedFormats &&
                      effectiveActivePolicy.allowedFormats.length > 0 && (
                        <>
                          <span>·</span>
                          <span>
                            قالب‌های مجاز:{" "}
                            {effectiveActivePolicy.allowedFormats
                              .map((f) => f.toUpperCase())
                              .join("، ")}
                          </span>
                        </>
                      )}
                    {effectiveActivePolicy.maxFileSizeMb && (
                      <>
                        <span>·</span>
                        <span className="persian-nums tabular-nums">
                          حداکثر هر فایل:{" "}
                          {toPersianDigits(effectiveActivePolicy.maxFileSizeMb)} MB
                        </span>
                      </>
                    )}
                  </div>
                )}

                {/* Search & Filter Row */}
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <div className="relative flex-1 min-w-[180px]">
                    <Search className="pointer-events-none absolute start-2.5 top-2.5 h-3.5 w-3.5 text-muted-foreground" />
                    <Input
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="جستجو در نام فایل، مسیر یا اثرانگشت SHA-256…"
                      className="h-8 ps-8 text-xs"
                    />
                  </div>
                  <select
                    aria-label="فیلتر قالب سند"
                    value={formatFilter}
                    onChange={(e) =>
                      setFormatFilter(e.target.value as DocumentFormat | "all")
                    }
                    className="h-8 rounded-md border border-border bg-background px-2.5 text-xs text-foreground outline-none"
                  >
                    <option value="all">همه قالب‌ها</option>
                    {ALL_DOCUMENT_FORMATS.map((fmt) => (
                      <option key={fmt} value={fmt}>
                        {fmt.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Contextual Bulk Action Bar */}
                {checkedDocIds.length > 0 && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-primary/30 bg-primary/5 px-3 py-2 text-xs">
                    <span className="font-medium text-foreground persian-nums tabular-nums">
                      {toPersianDigits(checkedDocIds.length)} سند انتخاب‌شده
                    </span>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        aria-label="پوشه مقصد انتقال گروهی"
                        value={bulkMoveTarget}
                        onChange={(e) => setBulkMoveTarget(e.target.value)}
                        className="h-7 rounded border border-border bg-background px-2 text-xs"
                      >
                        <option value="__root__">ریشه مخزن سراسری</option>
                        {flatFolders.map((n) => (
                          <option key={n.folder.id} value={n.folder.id}>
                            {"— ".repeat(Math.max(0, n.depth - 1))}
                            {n.folder.name}
                          </option>
                        ))}
                      </select>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 gap-1 text-xs whitespace-nowrap"
                        onClick={() => {
                          onBulkMoveGlobalDocuments(
                            checkedDocIds,
                            bulkMoveTarget === "__root__" ? null : bulkMoveTarget
                          );
                          setCheckedDocIds([]);
                        }}
                      >
                        <FolderInput className="h-3.5 w-3.5" />
                        انتقال گروهی
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 gap-1 text-xs text-destructive hover:text-destructive whitespace-nowrap"
                        onClick={() => {
                          onBulkTrashGlobalDocuments(checkedDocIds);
                          setCheckedDocIds([]);
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        سطل بازیافت
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs"
                        onClick={() => setCheckedDocIds([])}
                      >
                        لغو
                      </Button>
                    </div>
                  </div>
                )}
              </div>

              {/* Policy-Aware Drag-and-Drop Banner */}
              {isDragging && (
                <div
                  className={`mx-4 mt-3 rounded-lg border-2 border-dashed px-4 py-5 text-center text-xs font-medium ${
                    activeFolder && !uploadAllowedInActiveFolder
                      ? "border-destructive bg-destructive/5 text-destructive"
                      : "border-primary bg-primary/5 text-primary"
                  }`}
                >
                  {activeFolder && !uploadAllowedInActiveFolder
                    ? `بارگذاری در پوشه «${activeFolder.name}» طبق سیاست پوشه مسدود است.`
                    : `فایل‌ها را اینجا رها کنید تا با بررسی SHA-256 و قوانین پوشه بارگذاری شوند.`}
                </div>
              )}

              {/* File List Header & Rows */}
              <div className="flex items-center justify-between border-b border-border/60 bg-muted/20 px-4 py-1.5 text-[11px] text-muted-foreground">
                <label className="flex cursor-pointer items-center gap-2">
                  <Checkbox
                    checked={
                      visibleDocuments.length > 0 &&
                      checkedDocIds.length === visibleDocuments.length
                    }
                    onCheckedChange={toggleCheckAllVisible}
                  />
                  <span>
                    نام سند ({toPersianDigits(visibleDocuments.length)})
                  </span>
                </label>
                <span>اندازه · وضعیت</span>
              </div>

              <ScrollArea className="flex-1">
                {visibleDocuments.length === 0 ? (
                  <div className="flex flex-col items-center justify-center px-6 py-16 text-center text-xs text-muted-foreground">
                    {activeFolder && !uploadAllowedInActiveFolder ? (
                      <>
                        <Lock className="mb-2.5 h-6 w-6 text-amber-600 dark:text-amber-400" />
                        <p className="font-medium text-foreground">
                          بارگذاری مستقیم در «{activeFolder.name}» غیرفعال است
                        </p>
                        <p className="mt-1 max-w-sm leading-relaxed">
                          این پوشه به‌عنوان دسته‌بندی محافظت‌شده پیکربندی شده است. برای افزودن سند، یک زیرپوشه مجاز انتخاب کنید یا سیاست پوشه را ویرایش نمایید.
                        </p>
                      </>
                    ) : (
                      <>
                        <Upload className="mb-2.5 h-6 w-6 opacity-40" />
                        <p className="font-medium text-foreground">
                          سندی در این نما وجود ندارد
                        </p>
                        <p className="mt-1">
                          فایل یا پوشه‌ای را بکشید و رها کنید یا از دکمه «بارگذاری فایل» استفاده نمایید.
                        </p>
                      </>
                    )}
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {visibleDocuments.map((doc) => {
                      const isSelected = doc.id === selectedDocId;
                      const isChecked = checkedDocIds.includes(doc.id);
                      const docEffPolicy = resolveEffectiveFolderPolicy(
                        doc.folderId ?? null,
                        globalLibrary.folders
                      );
                      const docStaging = !docEffPolicy.defaultSharedToWorkspaces;
                      const docHold =
                        doc.preventDelete === true || docEffPolicy.preventDelete;

                      return (
                        <div
                          key={doc.id}
                          className={`group flex items-center gap-3 px-4 py-2.5 text-xs transition-colors ${
                            isSelected ? "bg-primary/8" : "hover:bg-muted/40"
                          }`}
                        >
                          <Checkbox
                            aria-label={`انتخاب ${doc.title}`}
                            checked={isChecked}
                            onCheckedChange={() => toggleCheckDoc(doc.id)}
                          />

                          <button
                            type="button"
                            onClick={() => onSelectDoc(doc.id)}
                            className="flex min-w-0 flex-1 items-center gap-2.5 text-start"
                          >
                            <FormatIcon
                              format={doc.format}
                              className="h-4 w-4 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-1.5">
                                <FilenameLabel
                                  title={doc.title}
                                  className="truncate font-medium text-foreground"
                                />
                                {docHold && (
                                  <span title="نگهداری قانونی (Legal Hold)">
                                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                  </span>
                                )}
                                {docStaging && (
                                  <span title="پیش‌نویس (غیرمنتشر در چت‌ها)">
                                    <EyeOff className="h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                                  </span>
                                )}
                              </div>
                              <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground">
                                <span className="truncate">
                                  {doc.folderPath ?? "ریشه مخزن سراسری"}
                                </span>
                                {doc.contentSha256 && (
                                  <>
                                    <span>·</span>
                                    <code className="font-mono text-[10px]" dir="ltr">
                                      {doc.contentSha256.slice(0, 8)}
                                    </code>
                                  </>
                                )}
                                {doc.supersedesDocId && (
                                  <>
                                    <span>·</span>
                                    <span>نسخه جدید</span>
                                  </>
                                )}
                              </div>
                            </div>
                          </button>

                          <div className="flex shrink-0 items-center gap-2 text-[11px] text-muted-foreground">
                            <span className="persian-nums tabular-nums">
                              {formatBytesPersian(doc.sizeBytes)}
                            </span>
                            {!docHold && !docEffPolicy.readOnly && (
                              <button
                                type="button"
                                onClick={() => onTrashGlobalDocument(doc.id)}
                                className="rounded p-1 text-muted-foreground opacity-0 transition-opacity hover:bg-muted hover:text-destructive group-hover:opacity-100 focus:opacity-100"
                                aria-label={`انتقال ${doc.title} به سطل بازیافت`}
                                title="انتقال به سطل بازیافت"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </>
          )}
        </section>

        {/* Right/End Document Inspector */}
        <aside
          className={`min-h-0 lg:block ${
            mobilePane === "inspector" ? "flex flex-col" : "hidden"
          }`}
        >
          <GlobalDocumentInspector
            doc={selectedDoc}
            globalLibrary={globalLibrary}
            workspaces={workspaces}
            onRenameDocument={onRenameGlobalDocument}
            onMoveDocument={onMoveGlobalDocument}
            onToggleLegalHold={onToggleGlobalDocumentLegalHold}
            onTrashDocument={onTrashGlobalDocument}
            onShareDocument={onShareGlobalDocument}
          />
        </aside>
      </div>

      {/* Create / Edit Directory Policy Dialog */}
      <FolderPolicyDialog
        open={folderDialogOpen}
        onOpenChange={setFolderDialogOpen}
        mode={folderDialogMode}
        folders={globalLibrary.folders}
        initialParentId={folderDialogParentId}
        editingFolder={editingFolder}
        onSubmit={handleFolderDialogSubmit}
      />

      {/* SHA-256 Duplicate File Resolution Dialog */}
      <DuplicateResolutionDialog
        pending={pendingDuplicateUpload}
        onResolve={(choice) => void onResolveDuplicate(choice)}
        onCancel={onCancelDuplicate}
      />

      {/* Quick Add Global Note / Web Link Dialog */}
      <Dialog open={quickAddOpen} onOpenChange={setQuickAddOpen}>
        <DialogContent className="max-w-lg" dir="rtl">
          <DialogHeader>
            <DialogTitle className="text-base">
              افزودن یادداشت یا لینک وب به مخزن سراسری
            </DialogTitle>
            <DialogDescription>
              مقصد:{" "}
              {activeFolder ? activeFolder.name : "ریشه مخزن سراسری"}
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="note" dir="rtl">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="note" className="gap-1.5 text-xs">
                <StickyNote className="h-3.5 w-3.5" />
                یادداشت سراسری
              </TabsTrigger>
              <TabsTrigger value="web" className="gap-1.5 text-xs">
                <Link2 className="h-3.5 w-3.5" />
                لینک وب
              </TabsTrigger>
            </TabsList>

            <TabsContent value="note" className="mt-3">
              <form onSubmit={handleQuickAddNote} className="space-y-3">
                <div className="space-y-1">
                  <label htmlFor="global-note-title" className="text-xs font-medium">
                    عنوان یادداشت
                  </label>
                  <Input
                    id="global-note-title"
                    value={noteTitle}
                    onChange={(e) => setNoteTitle(e.target.value)}
                    placeholder="مثلاً: چک‌لیست استاندارد پاسخ به حوادث"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="global-note-content" className="text-xs font-medium">
                    متن سند
                  </label>
                  <Textarea
                    id="global-note-content"
                    value={noteContent}
                    onChange={(e) => setNoteContent(e.target.value)}
                    rows={5}
                    placeholder="محتوای مرجع برای دسترسی در تمام فضاهای کاری…"
                    required
                  />
                </div>
                <DialogFooter className="gap-2 sm:justify-start">
                  <Button type="submit" disabled={quickAddBusy}>
                    {quickAddBusy ? "در حال ذخیره…" : "ثبت در مخزن سراسری"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setQuickAddOpen(false)}
                  >
                    انصراف
                  </Button>
                </DialogFooter>
              </form>
            </TabsContent>

            <TabsContent value="web" className="mt-3">
              <form onSubmit={handleQuickImportWeb} className="space-y-3">
                <div className="space-y-1">
                  <label htmlFor="global-web-url" className="text-xs font-medium">
                    نشانی وب (HTTPS)
                  </label>
                  <Input
                    id="global-web-url"
                    type="url"
                    dir="ltr"
                    value={webUrl}
                    onChange={(e) => setWebUrl(e.target.value)}
                    placeholder="https://example.org/policy"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label htmlFor="global-web-title" className="text-xs font-medium">
                    عنوان دلخواه (اختیاری)
                  </label>
                  <Input
                    id="global-web-title"
                    value={webTitle}
                    onChange={(e) => setWebTitle(e.target.value)}
                    placeholder="عنوان صفحه مرجع"
                  />
                </div>
                <DialogFooter className="gap-2 sm:justify-start">
                  <Button type="submit" disabled={quickAddBusy}>
                    {quickAddBusy ? "در حال وارد کردن…" : "وارد کردن لینک"}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setQuickAddOpen(false)}
                  >
                    انصراف
                  </Button>
                </DialogFooter>
              </form>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>
    </div>
  );
}
