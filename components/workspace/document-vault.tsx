"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  ChevronLeft,
  Folder,
  FolderInput,
  FolderLock,
  FolderPlus,
  FolderTree,
  FolderUp,
  Globe,
  Layers,
  Loader2,
  Lock,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  Share2,
  StickyNote,
  Trash2,
  Unlock,
  Upload,
  Wand2,
  X,
} from "lucide-react";
import { toast } from "sonner";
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
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  DirectoryDeleteDialog,
  DirectoryFormDialog,
} from "@/components/workspace/directory-dialogs";
import { DirectoryTreeSidebar } from "@/components/workspace/directory-tree-sidebar";
import { DocumentStructureInspector } from "@/components/workspace/document-structure-inspector";
import { FilenameLabel } from "@/components/workspace/filename-label";
import { FormatIcon } from "@/components/workspace/format-icon";
import {
  buildFolderTree,
  canUploadToFolder,
  flattenFolderTree,
  getDescendantFolderIds,
  getFolderBreadcrumbs,
  getFolderPath,
  getSubtreeDocuments,
  MAX_FOLDER_DEPTH,
  type DeleteDirectoryMode,
} from "@/lib/directory-tree";
import { reconstructDocumentFullText } from "@/lib/persian-rag/document-id-rebinder";
import {
  filterVaultDocuments,
  formatBytesPersian,
  isDocumentInScope,
  toPersianDigits,
} from "@/lib/research-engine";
import { validateSafeHttpUrl } from "@/lib/security";
import type {
  DocumentFormat,
  FolderItem,
  SourceDocument,
  SourceScope,
  TransformOperation,
} from "@/lib/types";

interface DocumentVaultProps {
  documents: SourceDocument[];
  folders: FolderItem[];
  scope: SourceScope;
  selectedDocId: string | null;
  onSelectDoc: (id: string | null) => void;
  onToggleDocumentScope: (docId: string) => void;
  onAddNote: (
    title: string,
    content: string,
    folderId: string | null
  ) => { ok: boolean; error?: string };
  onEditNote: (docId: string, title: string, content: string) => void;
  onRenameDocument: (docId: string, newTitle: string) => void;
  onMoveDocumentToFolder: (
    docId: string,
    folderId: string | null
  ) => { ok: boolean; error?: string };
  onRetryOrCompleteDocument: (docId: string) => void;
  onImportWebLink: (
    url: string,
    customTitle?: string,
    folderId?: string | null
  ) => Promise<{ ok: boolean; error?: string }>;
  onSearchSearx: (query: string) => Promise<{
    results: { title: string; url: string; snippet: string }[];
    sourceNode: string;
  }>;
  onAddFolder: (input: {
    name: string;
    parentId?: string | null;
    description?: string;
    allowUploads?: boolean;
  }) => Promise<{ ok: boolean; error?: string; folder?: FolderItem }>;
  onUpdateFolder: (input: {
    folderId: string;
    name?: string;
    description?: string;
    parentId?: string | null;
    allowUploads?: boolean;
  }) => Promise<{ ok: boolean; error?: string; folder?: FolderItem }>;
  onToggleFolderUploadPolicy: (
    folderId: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onDeleteFolder: (
    folderId: string,
    mode: DeleteDirectoryMode
  ) => Promise<{
    ok: boolean;
    error?: string;
    removedFolderIds?: string[];
    removedDocumentIds?: string[];
  }>;
  onUploadFiles: (files: FileList, targetFolderId?: string | null) => void;
  onRunTransform: (
    operation: TransformOperation,
    docIds: string[],
    customTitle?: string
  ) => Promise<boolean>;
  isTransforming: boolean;
  onDeleteDocument: (docId: string) => void;
  onAskAboutDocument: (doc: SourceDocument) => void;
  openNewNoteSignal: number;
  globalLibraryEnabled?: boolean;
  globalReadyCount?: number;
  globalFolders?: FolderItem[];
  onToggleWorkspaceGlobalLibrary?: (enabled: boolean) => void;
  onOpenGlobalLibrary?: () => void;
  onPromoteDocToGlobal?: (
    docId: string,
    targetGlobalFolderId: string | null
  ) => Promise<{ ok: boolean; error?: string }>;
  onShareWorkspace?: () => void;
  onShareFolder?: (folder: FolderItem) => void;
  onShareDocument?: (doc: SourceDocument) => void;
  reindexingDocId?: string | null;
  onReindexDocument?: (docId: string) => Promise<void>;
  onRetryFailedSections?: (docId: string, sectionIds?: string[]) => Promise<void>;
}

const FORMAT_FILTERS: { id: DocumentFormat | "all"; label: string }[] = [
  { id: "all", label: "همه" },
  { id: "pdf", label: "PDF" },
  { id: "docx", label: "ورد" },
  { id: "xlsx", label: "اکسل" },
  { id: "pptx", label: "پاورپوینت" },
  { id: "audio", label: "صوت" },
  { id: "image", label: "تصویر OCR" },
  { id: "note", label: "یادداشت" },
  { id: "web", label: "وب" },
];

const FORMAT_LABELS: Record<DocumentFormat, string> = {
  pdf: "سند PDF",
  docx: "سند Word",
  xlsx: "کاربرگ Excel",
  pptx: "ارائه PowerPoint",
  csv: "داده CSV",
  image: "تصویر (OCR)",
  epub: "کتاب الکترونیکی",
  note: "یادداشت داخلی",
  audio: "فایل صوتی",
  web: "صفحه وب / ویدیو",
  markdown: "متن Markdown",
};

const TRANSFORM_TOOLS: {
  id: TransformOperation;
  title: string;
  description: string;
}[] = [
  {
    id: "pdf-merge",
    title: "ادغام اسناد در یک PDF واحد",
    description: "ترکیب اسناد منتخب به یک نسخه جدید بدون تغییر در فایل‌های اصلی",
  },
  {
    id: "pdf-split",
    title: "تفکیک صفحات کلیدی PDF",
    description: "استخراج فصل یا صفحات برگزیده به یک فایل جداگانه",
  },
  {
    id: "pdf-watermark",
    title: "افزودن مهر محرمانگی (Watermark)",
    description: "درج عبارت «محرمانه — استفاده داخلی» روی صفحات نسخه کپی",
  },
  {
    id: "pdf-page-numbers",
    title: "شماره‌گذاری فارسی صفحات",
    description: "افزودن شماره صفحه خوانا به پاورقی تمام صفحات",
  },
  {
    id: "office-to-pdf",
    title: "تبدیل Word / PowerPoint به PDF",
    description: "تبدیل کاملاً آفلاین از طریق موتور LibreOffice داخلی",
  },
  {
    id: "spreadsheet-analysis",
    title: "تحلیل داده‌های Excel / CSV و جدول خلاصه",
    description: "تولید کاربرگ تحلیلی جدید با شاخص‌های کلیدی و درصد رشد",
  },
];

const SEARX_SAMPLE_RESULTS = [
  {
    title: "استاندارد امنیت اطلاعات ISO/IEC 27001 در محیط‌های آفلاین",
    url: "https://standards.local-privacy.org/iso-27001-airgap",
    snippet:
      "الزامات کنترل دسترسی، جداسازی شبکه و نگهداری لاگ‌های ممیزی بدون خروج داده.",
  },
  {
    title: "راهنمای نگارش بندهای محرمانگی و مالکیت فکری در قراردادهای هوش مصنوعی",
    url: "https://legal-tech.local/ai-nda-playbook",
    snippet:
      "نمونه بندهای پیشنهادی برای پردازش درون‌سازمانی و تفکیک کد متن‌باز از مالکیت اختصاصی.",
  },
];

export const DocumentVault = React.memo(function DocumentVault({
  documents,
  folders,
  scope,
  selectedDocId,
  onSelectDoc,
  onToggleDocumentScope,
  onAddNote,
  onEditNote,
  onRenameDocument,
  onMoveDocumentToFolder,
  onRetryOrCompleteDocument,
  onImportWebLink,
  onSearchSearx,
  onAddFolder,
  onUpdateFolder,
  onToggleFolderUploadPolicy,
  onDeleteFolder,
  onUploadFiles,
  onRunTransform,
  isTransforming,
  onDeleteDocument,
  onAskAboutDocument,
  openNewNoteSignal,
  globalLibraryEnabled = true,
  globalReadyCount = 0,
  globalFolders = [],
  onToggleWorkspaceGlobalLibrary,
  onOpenGlobalLibrary,
  onPromoteDocToGlobal,
  onShareWorkspace,
  onShareFolder,
  onShareDocument,
  reindexingDocId,
  onReindexDocument,
  onRetryFailedSections,
}: DocumentVaultProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [formatFilter, setFormatFilter] = useState<DocumentFormat | "all">("all");
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [includeSubfolders, setIncludeSubfolders] = useState(true);
  const [isDragging, setIsDragging] = useState(false);

  // Mobile/Tablet drawers (< lg only — prevents Radix DialogOverlay from locking desktop viewport)
  const [isDesktopLg, setIsDesktopLg] = useState(true);
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);
  const [mobileTreeOpen, setMobileTreeOpen] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(min-width: 1024px)");
    const sync = () => {
      setIsDesktopLg(mq.matches);
      if (mq.matches) {
        setMobileInspectorOpen(false);
        setMobileTreeOpen(false);
      }
    };
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Note create/edit dialog
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [editingNoteDocId, setEditingNoteDocId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [noteTargetFolderId, setNoteTargetFolderId] = useState<string>("");
  const [noteError, setNoteError] = useState<string | null>(null);

  // Web & SearXNG dialog
  const [webDialogOpen, setWebDialogOpen] = useState(false);
  const [webUrl, setWebUrl] = useState("");
  const [webTitle, setWebTitle] = useState("");
  const [webTargetFolderId, setWebTargetFolderId] = useState<string>("");
  const [webError, setWebError] = useState<string | null>(null);
  const [isImportingWeb, setIsImportingWeb] = useState(false);
  const [searxQuery, setSearxQuery] = useState("");
  const [searxResults, setSearxResults] = useState(SEARX_SAMPLE_RESULTS);
  const [searxSourceNode, setSearxSourceNode] = useState<string | null>(null);
  const [isSearchingSearx, setIsSearchingSearx] = useState(false);

  // Directory create / edit / delete dialogs
  const [dirFormOpen, setDirFormOpen] = useState(false);
  const [dirFormMode, setDirFormMode] = useState<"create" | "edit">("create");
  const [editingFolder, setEditingFolder] = useState<FolderItem | null>(null);
  const [defaultParentId, setDefaultParentId] = useState<string | null>(null);
  const [deleteTargetFolder, setDeleteTargetFolder] =
    useState<FolderItem | null>(null);

  // Rename, Move & Promote-to-Global dialogs
  const [renameDoc, setRenameDoc] = useState<SourceDocument | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [moveDoc, setMoveDoc] = useState<SourceDocument | null>(null);
  const [promoteDoc, setPromoteDoc] = useState<SourceDocument | null>(null);
  const [isPromoting, setIsPromoting] = useState(false);

  // PDF / Office Transform Studio dialog
  const [transformDialogOpen, setTransformDialogOpen] = useState(false);
  const [selectedTransform, setSelectedTransform] =
    useState<TransformOperation>("pdf-merge");
  const [transformTitle, setTransformTitle] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const uploadOverrideFolderRef = useRef<string | null | undefined>(undefined);
  const lastSignalRef = useRef(openNewNoteSignal);

  // If the currently selected folder was deleted, fall back to null cleanly
  const effectiveActiveFolderId = useMemo(() => {
    if (activeFolderId === null || activeFolderId === "__root__") {
      return activeFolderId;
    }
    return folders.some((f) => f.id === activeFolderId) ? activeFolderId : null;
  }, [activeFolderId, folders]);

  const activeFolder = useMemo(
    () =>
      effectiveActiveFolderId && effectiveActiveFolderId !== "__root__"
        ? folders.find((f) => f.id === effectiveActiveFolderId) ?? null
        : null,
    [effectiveActiveFolderId, folders]
  );

  const flatFolders = useMemo(
    () => flattenFolderTree(buildFolderTree(folders, documents)),
    [folders, documents]
  );

  const flatGlobalFolders = useMemo(
    () => flattenFolderTree(buildFolderTree(globalFolders, [])),
    [globalFolders]
  );

  const breadcrumbs = useMemo(
    () =>
      activeFolder ? getFolderBreadcrumbs(activeFolder.id, folders) : [],
    [activeFolder, folders]
  );

  const childFolders = useMemo(() => {
    if (effectiveActiveFolderId === "__root__") return [];
    const parentTarget = activeFolder ? activeFolder.id : null;
    return folders.filter((f) => (f.parentId ?? null) === parentTarget);
  }, [effectiveActiveFolderId, activeFolder, folders]);

  // Direct upload target (null = Root)
  const activeUploadTargetId = activeFolder ? activeFolder.id : null;
  const activeUploadPolicy = useMemo(
    () => canUploadToFolder(activeUploadTargetId, folders),
    [activeUploadTargetId, folders]
  );
  const isActiveLocked = !activeUploadPolicy.allowed;

  const getDefaultUploadableFolderId = () => {
    if (activeFolder && activeFolder.allowUploads !== false) {
      return activeFolder.id;
    }
    return "";
  };

  useEffect(() => {
    if (openNewNoteSignal !== lastSignalRef.current) {
      lastSignalRef.current = openNewNoteSignal;
      setEditingNoteDocId(null);
      setNoteTitle("");
      setNoteBody("");
      setNoteTargetFolderId(
        activeFolder && activeFolder.allowUploads !== false ? activeFolder.id : ""
      );
      setNoteError(null);
      setNoteDialogOpen(true);
    }
  }, [openNewNoteSignal, activeFolder]);

  const filteredDocs = useMemo(
    () =>
      filterVaultDocuments(
        documents,
        searchQuery,
        formatFilter,
        effectiveActiveFolderId,
        folders,
        includeSubfolders
      ),
    [
      documents,
      searchQuery,
      formatFilter,
      effectiveActiveFolderId,
      folders,
      includeSubfolders,
    ]
  );

  const inspectedDoc = useMemo(
    () =>
      documents.find((d) => d.id === selectedDocId) ?? filteredDocs[0] ?? null,
    [documents, selectedDocId, filteredDocs]
  );

  const openCreateFolderModal = (parentId: string | null) => {
    setDirFormMode("create");
    setEditingFolder(null);
    setDefaultParentId(parentId && parentId !== "__root__" ? parentId : null);
    setDirFormOpen(true);
  };

  const openEditFolderModal = (folder: FolderItem) => {
    setDirFormMode("edit");
    setEditingFolder(folder);
    setDefaultParentId(folder.parentId ?? null);
    setDirFormOpen(true);
  };

  const handleRequestDeleteFolder = (folder: FolderItem) => {
    const descendants = getDescendantFolderIds(folder.id, folders);
    const docs = getSubtreeDocuments(folder.id, documents, folders);
    if (descendants.length === 0 && docs.length === 0) {
      void onDeleteFolder(folder.id, "move_up").then((res) => {
        if (res.ok) {
          if (effectiveActiveFolderId === folder.id) {
            setActiveFolderId(folder.parentId ?? null);
          }
          toast.success(`پوشه خالی «${folder.name}» حذف شد.`);
        } else if (res.error) {
          toast.error(res.error);
        }
      });
      return;
    }
    setDeleteTargetFolder(folder);
  };

  const handleSaveDirectoryForm = async (payload: {
    folderId?: string;
    name: string;
    description: string;
    parentId: string | null;
    allowUploads: boolean;
  }) => {
    if (dirFormMode === "edit" && payload.folderId) {
      const res = await onUpdateFolder({
        folderId: payload.folderId,
        name: payload.name,
        description: payload.description,
        parentId: payload.parentId,
        allowUploads: payload.allowUploads,
      });
      if (res.ok) {
        toast.success(`تنظیمات پوشه «${payload.name}» ذخیره شد.`);
      }
      return res;
    }

    const res = await onAddFolder({
      name: payload.name,
      parentId: payload.parentId,
      description: payload.description || "پوشه اسناد پژوهشی",
      allowUploads: payload.allowUploads,
    });
    if (res.ok && res.folder) {
      setActiveFolderId(res.folder.id);
      toast.success(
        payload.allowUploads
          ? `پوشه «${res.folder.name}» با مجوز بارگذاری ساخته شد.`
          : `پوشه «${res.folder.name}» با قفل بارگذاری ساخته شد.`
      );
    }
    return res;
  };

  const handleSaveNote = (e: React.FormEvent) => {
    e.preventDefault();
    if (!noteTitle.trim() || !noteBody.trim()) {
      setNoteError("عنوان و متن یادداشت هر دو الزامی هستند.");
      return;
    }
    if (editingNoteDocId) {
      onEditNote(editingNoteDocId, noteTitle.trim(), noteBody.trim());
      toast.success("یادداشت ویرایش و مجدداً نمایه‌سازی شد.");
    } else {
      const targetId = noteTargetFolderId || null;
      const res = onAddNote(noteTitle.trim(), noteBody.trim(), targetId);
      if (!res.ok) {
        setNoteError(
          res.error ?? "ثبت یادداشت در این پوشه مجاز نیست."
        );
        return;
      }
      toast.success("یادداشت جدید در کتابخانه ذخیره و نمایه‌سازی شد.");
    }
    setEditingNoteDocId(null);
    setNoteTitle("");
    setNoteBody("");
    setNoteError(null);
    setNoteDialogOpen(false);
  };

  const handleSaveWeb = async (e: React.FormEvent) => {
    e.preventDefault();
    const check = validateSafeHttpUrl(webUrl, { allowPrivateHosts: false });
    if (!check.valid || !check.normalized) {
      setWebError(
        check.error ??
          "لطفاً یک نشانی معتبر وب یا یوتیوب با پیشوند https:// وارد کنید."
      );
      return;
    }
    setWebError(null);
    setIsImportingWeb(true);
    try {
      const result = await onImportWebLink(
        check.normalized,
        webTitle.trim() || undefined,
        webTargetFolderId || null
      );
      if (!result.ok) {
        setWebError(result.error ?? "افزودن نشانی با خطا مواجه شد.");
        return;
      }
      setWebUrl("");
      setWebTitle("");
      setWebDialogOpen(false);
      toast.success("منبع وب/ویدیو پس از بررسی امنیتی به مخزن محلی اضافه شد.");
    } finally {
      setIsImportingWeb(false);
    }
  };

  const handleRunSearxSearch = async () => {
    const q = searxQuery.trim();
    if (!q) return;
    setIsSearchingSearx(true);
    try {
      const res = await onSearchSearx(q);
      setSearxResults(res.results);
      setSearxSourceNode(res.sourceNode);
    } catch {
      toast.error("جست‌وجو در SearXNG با خطا مواجه شد.");
    } finally {
      setIsSearchingSearx(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (isActiveLocked) {
      toast.error(
        activeUploadPolicy.reason ??
          "بارگذاری مستقیم در این پوشه غیرفعال است؛ زیرپوشه‌ای مجاز انتخاب کنید."
      );
      return;
    }
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUploadFiles(e.dataTransfer.files, activeUploadTargetId);
    }
  };

  const triggerFilePicker = (overrideFolderId?: string | null) => {
    if (overrideFolderId === undefined && isActiveLocked) {
      toast.error(
        activeUploadPolicy.reason ??
          "بارگذاری در این پوشه غیرفعال است؛ زیرپوشه مجاز بسازید یا بارگذاری را فعال کنید."
      );
      return;
    }
    uploadOverrideFolderRef.current = overrideFolderId;
    fileInputRef.current?.click();
  };

  const renderInspectorBody = (doc: SourceDocument) => {
    const docPath =
      doc.folderPath ||
      (doc.folderId ? getFolderPath(doc.folderId, folders) : "") ||
      "ریشه کتابخانه";

    return (
      <div className="p-4 sm:p-5 space-y-5">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2 text-xs">
            <span className="font-medium text-primary">
              پیش‌نمایش ساختار و قطعات نمایه
            </span>
          </div>
          <h2 className="text-base font-bold text-foreground leading-snug">
            <FilenameLabel title={doc.title} />
          </h2>
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground persian-nums">
            <span className="inline-flex items-center gap-1 text-foreground/80">
              <Folder className="h-3.5 w-3.5 text-primary/80 shrink-0" />
              <span>{docPath}</span>
            </span>
            <span aria-hidden="true">·</span>
            <span>{FORMAT_LABELS[doc.format]}</span>
            <span aria-hidden="true">·</span>
            <span>{formatBytesPersian(doc.sizeBytes)}</span>
            <span aria-hidden="true">·</span>
            <span>{toPersianDigits(doc.chunks.length)} قطعه استنادپذیر</span>
          </div>
          {doc.durationLabel && (
            <p className="text-xs text-primary">{doc.durationLabel}</p>
          )}
        </div>

        {doc.status === "transcribing" || doc.status === "indexing" ? (
          <div className="rounded-xl border border-saffron/30 bg-accent/60 p-3.5 space-y-2">
            <div className="flex items-center justify-between text-xs font-medium text-foreground persian-nums">
              <span>
                {doc.status === "transcribing"
                  ? "در حال استخراج متن (OCR / Whisper)…"
                  : "در حال نمایه‌سازی…"}
              </span>
              <span>{toPersianDigits(doc.progressPercent ?? 65)}٪</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-border overflow-hidden">
              <div
                className="h-full bg-primary transition-all"
                style={{ width: `${doc.progressPercent ?? 65}%` }}
              />
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                onRetryOrCompleteDocument(doc.id);
                toast.success("پردازش سند تکمیل و آماده استناد شد.");
              }}
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>تکمیل فوری نمایه‌سازی</span>
            </Button>
          </div>
        ) : null}

        <p className="text-sm leading-7 text-foreground/90">{doc.summary}</p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          <Button
            type="button"
            onClick={() => {
              setMobileInspectorOpen(false);
              onAskAboutDocument(doc);
            }}
            className="w-full min-h-10"
          >
            <BookOpen className="h-4 w-4" />
            <span>پژوهش روی این سند</span>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="w-full min-h-10"
            onClick={() => {
              setTransformTitle("");
              setTransformDialogOpen(true);
            }}
          >
            <Wand2 className="h-4 w-4" />
            <span>تبدیل / ابزار PDF</span>
          </Button>
        </div>

        {/* Document Management Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              setRenameDoc(doc);
              setRenameTitle(doc.title);
            }}
          >
            <Pencil className="h-3.5 w-3.5" />
            <span>تغییر نام</span>
          </Button>
          {doc.format === "note" && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => {
                setEditingNoteDocId(doc.id);
                setNoteTitle(doc.title);
                setNoteBody(reconstructDocumentFullText(doc));
                setNoteTargetFolderId(doc.folderId ?? "");
                setNoteDialogOpen(true);
              }}
            >
              <StickyNote className="h-3.5 w-3.5" />
              <span>ویرایش متن یادداشت</span>
            </Button>
          )}
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setMoveDoc(doc)}
          >
            <FolderInput className="h-3.5 w-3.5" />
            <span>انتقال به پوشه</span>
          </Button>
          {onShareDocument && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onShareDocument(doc)}
            >
              <Share2 className="h-3.5 w-3.5 text-primary" />
              <span>اشتراک‌گذاری سند</span>
            </Button>
          )}
          {onPromoteDocToGlobal && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setPromoteDoc(doc)}
            >
              <Globe className="h-3.5 w-3.5 text-primary" />
              <span>کپی به مخزن سراسری</span>
            </Button>
          )}
        </div>

        <Separator />

        <DocumentStructureInspector
          doc={doc}
          isReindexing={reindexingDocId === doc.id}
          onReindexDocument={onReindexDocument}
          onRetryFailedSections={onRetryFailedSections}
        />
      </div>
    );
  };

  const activeBreadcrumbLabel =
    effectiveActiveFolderId === null
      ? "همه اسناد کتابخانه"
      : effectiveActiveFolderId === "__root__"
        ? "بدون پوشه (ریشه)"
        : activeFolder?.name ?? "همه اسناد";

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!isDragging) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className="flex flex-col lg:h-full lg:min-h-0 gap-4 relative"
    >
      {/* Drag-and-Drop Overlay (Policy-Aware) */}
      {isDragging && (
        <div
          className={`pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-2xl border-2 border-dashed backdrop-blur-xs ${
            isActiveLocked
              ? "border-saffron bg-saffron/10"
              : "border-primary bg-primary/10"
          }`}
        >
          <div className="rounded-xl border border-border bg-card px-6 py-4 text-center shadow-lg max-w-sm">
            {isActiveLocked ? (
              <>
                <FolderLock className="h-6 w-6 text-saffron mx-auto mb-2" />
                <p className="text-sm font-bold text-foreground">
                  بارگذاری مستقیم در پوشه «{activeFolder?.name}» قفل است
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  برای بارگذاری، یک زیرپوشه مجاز انتخاب کنید یا قفل این پوشه را
                  باز نمایید.
                </p>
              </>
            ) : (
              <>
                <Upload className="h-6 w-6 text-primary mx-auto mb-2" />
                <p className="text-sm font-bold text-foreground">
                  فایل‌ها را رها کنید تا در «
                  {activeFolder ? activeFolder.name : "ریشه کتابخانه"}» نمایه
                  شوند
                </p>
              </>
            )}
          </div>
        </div>
      )}

      {/* Top Action Header */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-bold text-foreground">
              کتابخانه اسناد محرمانه
            </h1>
            <p className="text-xs text-muted-foreground mt-1 persian-nums leading-relaxed">
              {toPersianDigits(documents.length)} سند در{" "}
              {toPersianDigits(folders.length)} پوشه و زیرپوشه · مدیریت مجوز
              بارگذاری در سطح هر پوشه
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap sm:overflow-visible">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              accept=".pdf,.docx,.xlsx,.pptx,.txt,.md,.csv,.tsv,.json,.png,.jpg,.jpeg,.webp,.epub,.html,.htm"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  const dest =
                    uploadOverrideFolderRef.current !== undefined
                      ? uploadOverrideFolderRef.current
                      : activeUploadTargetId;
                  uploadOverrideFolderRef.current = undefined;
                  onUploadFiles(e.target.files, dest);
                  e.target.value = "";
                }
              }}
            />
            <input
              ref={folderInputRef}
              type="file"
              multiple
              webkitdirectory=""
              className="hidden"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  onUploadFiles(e.target.files, activeUploadTargetId);
                  e.target.value = "";
                }
              }}
            />
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="lg:hidden min-h-11 sm:min-h-10 shrink-0"
              onClick={() => setMobileTreeOpen(true)}
            >
              <FolderTree className="h-4 w-4" />
              <span className="max-w-[110px] truncate">
                {activeBreadcrumbLabel}
              </span>
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isActiveLocked}
              title={
                isActiveLocked
                  ? "بارگذاری مستقیم در این پوشه غیرفعال است"
                  : "بارگذاری فایل در پوشه فعال"
              }
              className="min-h-11 sm:min-h-10 shrink-0"
              onClick={() => triggerFilePicker()}
            >
              {isActiveLocked ? (
                <Lock className="h-4 w-4" />
              ) : (
                <Upload className="h-4 w-4" />
              )}
              <span>بارگذاری فایل</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="min-h-11 sm:min-h-10 shrink-0"
              onClick={() => folderInputRef.current?.click()}
              title="ساختار پوشه محلی به‌صورت خودکار به‌عنوان زیرپوشه آینه می‌شود"
            >
              <FolderUp className="h-4 w-4" />
              <span className="hidden sm:inline">بارگذاری پوشه محلی</span>
              <span className="sm:hidden">پوشه محلی</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="min-h-11 sm:min-h-10 shrink-0"
              onClick={() => {
                setEditingNoteDocId(null);
                setNoteTitle("");
                setNoteBody("");
                setNoteTargetFolderId(getDefaultUploadableFolderId());
                setNoteError(null);
                setNoteDialogOpen(true);
              }}
            >
              <Plus className="h-4 w-4" />
              <span>یادداشت</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="min-h-11 sm:min-h-10 shrink-0"
              onClick={() => {
                setWebTargetFolderId(getDefaultUploadableFolderId());
                setWebError(null);
                setWebDialogOpen(true);
              }}
            >
              <Globe className="h-4 w-4" />
              <span>وب / یوتیوب</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="min-h-11 sm:min-h-10 shrink-0"
              onClick={() => setTransformDialogOpen(true)}
            >
              <Wand2 className="h-4 w-4" />
              <span>ابزار PDF</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="min-h-11 sm:min-h-10 shrink-0"
              onClick={() => openCreateFolderModal(activeFolder?.id ?? null)}
            >
              <FolderPlus className="h-4 w-4" />
              <span>{activeFolder ? "زیرپوشه جدید" : "پوشه جدید"}</span>
            </Button>
            {(activeFolder ? onShareFolder : onShareWorkspace) && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="min-h-11 sm:min-h-10 shrink-0"
                onClick={() => {
                  if (activeFolder && onShareFolder) {
                    onShareFolder(activeFolder);
                  } else if (onShareWorkspace) {
                    onShareWorkspace();
                  }
                }}
              >
                <Share2 className="h-4 w-4 text-primary" />
                <span>
                  {activeFolder ? "اشتراک‌گذاری پوشه" : "اشتراک‌گذاری فضا"}
                </span>
              </Button>
            )}
          </div>
        </div>

        {/* Workspace-level Global Library Status & Master Switch */}
        {onToggleWorkspaceGlobalLibrary && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/80 pt-3 text-xs">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <Globe className="h-4 w-4 text-primary shrink-0" />
              <span className="font-semibold text-foreground">
                مخزن سراسری در این فضای کاری
              </span>
              <span aria-hidden="true" className="text-muted-foreground">
                ·
              </span>
              <span className="text-muted-foreground persian-nums">
                {globalLibraryEnabled
                  ? `${toPersianDigits(globalReadyCount)} سند مشترک فعال در تمام گفت‌وگوها و ابزارها`
                  : "غیرفعال — این فضا فقط از اسناد اختصاصی خود استفاده می‌کند"}
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              {onOpenGlobalLibrary && (
                <button
                  type="button"
                  onClick={onOpenGlobalLibrary}
                  className="text-xs font-medium text-primary hover:underline cursor-pointer whitespace-nowrap"
                >
                  مدیریت مخزن سراسری
                </button>
              )}
              <Switch
                checked={globalLibraryEnabled}
                onCheckedChange={(checked) =>
                  onToggleWorkspaceGlobalLibrary(checked)
                }
                aria-label="استفاده از مخزن سراسری در کتابخانه این فضای کاری"
              />
            </div>
          </div>
        )}
      </div>

      {/* Main 3-Pane Split: Directory Tree + Active Directory & Docs + Document Inspector */}
      <div className="grid flex-1 lg:min-h-0 grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Desktop Collapsible Directory Tree Sidebar */}
        <aside
          aria-label="ناوبری درختی پوشه‌ها"
          className="hidden lg:flex lg:col-span-3 min-h-0 flex-col"
        >
          <DirectoryTreeSidebar
            folders={folders}
            documents={documents}
            activeFolderId={effectiveActiveFolderId}
            onSelectFolder={setActiveFolderId}
            onCreateFolder={openCreateFolderModal}
            onEditFolder={openEditFolderModal}
            onShareFolder={onShareFolder}
            onToggleUploadPolicy={(id) => void onToggleFolderUploadPolicy(id)}
            onRequestDeleteFolder={handleRequestDeleteFolder}
          />
        </aside>

        {/* Central Pane: Breadcrumbs + Policy Notice + Subdirectories + Documents */}
        <section className="lg:col-span-5 flex lg:min-h-0 flex-col rounded-2xl border border-border bg-card overflow-hidden">
          {/* Interactive Breadcrumb & Active Directory Toolbar */}
          <div className="shrink-0 border-b border-border px-3.5 sm:px-4 py-3 space-y-2.5 bg-background/40">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <nav
                aria-label="مسیر پوشه فعال"
                className="flex flex-wrap items-center gap-1 text-xs min-w-0"
              >
                <button
                  type="button"
                  onClick={() => setActiveFolderId(null)}
                  className={`inline-flex items-center gap-1 rounded-md px-1.5 py-1 transition-colors cursor-pointer ${
                    effectiveActiveFolderId === null
                      ? "font-semibold text-primary"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Layers className="h-3.5 w-3.5" />
                  <span>همه اسناد</span>
                </button>

                {effectiveActiveFolderId === "__root__" && (
                  <>
                    <ChevronLeft className="h-3.5 w-3.5 text-muted-foreground/70" />
                    <span className="font-semibold text-foreground px-1">
                      بدون پوشه (ریشه)
                    </span>
                  </>
                )}

                {breadcrumbs.map((crumb, idx) => {
                  const isLast = idx === breadcrumbs.length - 1;
                  return (
                    <React.Fragment key={crumb.id}>
                      <ChevronLeft className="h-3.5 w-3.5 text-muted-foreground/70 shrink-0" />
                      <button
                        type="button"
                        onClick={() => setActiveFolderId(crumb.id)}
                        className={`rounded-md px-1.5 py-1 transition-colors cursor-pointer truncate max-w-[160px] ${
                          isLast
                            ? "font-semibold text-foreground"
                            : "text-muted-foreground hover:text-foreground"
                        }`}
                      >
                        {crumb.name}
                      </button>
                    </React.Fragment>
                  );
                })}
              </nav>

              {activeFolder && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setIncludeSubfolders((v) => !v)}
                    aria-pressed={includeSubfolders}
                    className={`rounded-lg border px-2 py-1 text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                      includeSubfolders
                        ? "border-primary/35 bg-primary/8 text-primary"
                        : "border-border bg-card text-muted-foreground hover:text-foreground"
                    }`}
                  >
                    {includeSubfolders ? "شامل زیرپوشه‌ها" : "فقط همین پوشه"}
                  </button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-2 text-xs"
                    onClick={() => openEditFolderModal(activeFolder)}
                  >
                    <Pencil className="h-3 w-3" />
                    <span>تنظیمات</span>
                  </Button>
                </div>
              )}
            </div>

            {/* Active Directory Status & Policy Line */}
            {activeFolder && (
              <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-muted-foreground min-w-0">
                  {activeFolder.description && (
                    <>
                      <span className="truncate max-w-[260px]">
                        {activeFolder.description}
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span
                    className={`inline-flex items-center gap-1 font-medium whitespace-nowrap ${
                      isActiveLocked ? "text-saffron" : "text-primary"
                    }`}
                  >
                    {isActiveLocked ? (
                      <Lock className="h-3 w-3" />
                    ) : (
                      <Unlock className="h-3 w-3" />
                    )}
                    <span>
                      {isActiveLocked ? "بارگذاری مستقیم قفل است" : "بارگذاری مجاز"}
                    </span>
                  </span>
                </div>

                {!isActiveLocked && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-7 px-2.5 text-[11px] shrink-0"
                    onClick={() => void onToggleFolderUploadPolicy(activeFolder.id)}
                  >
                    <Lock className="h-3 w-3" />
                    <span>قفل کردن بارگذاری</span>
                  </Button>
                )}
              </div>
            )}

            {/* Policy-Aware Upload-Restricted Notice Banner */}
            {activeFolder && isActiveLocked && (
              <div
                role="status"
                className="rounded-xl border border-saffron/45 bg-saffron/10 px-3.5 py-3 space-y-2.5"
              >
                <div className="flex items-start gap-2.5">
                  <FolderLock className="h-4 w-4 text-saffron shrink-0 mt-0.5" />
                  <div className="space-y-0.5 min-w-0">
                    <p className="text-xs font-semibold text-foreground">
                      بارگذاری مستقیم در این پوشه غیرفعال است
                    </p>
                    <p className="text-[11px] leading-relaxed text-muted-foreground">
                      فایل‌ها را نمی‌توان مستقیماً در «{activeFolder.name}» بارگذاری
                      یا منتقل کرد، اما ایجاد زیرپوشه با مجوز بارگذاری یا مطالعه
                      اسناد زیرمجموعه آزاد است.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {breadcrumbs.length < MAX_FOLDER_DEPTH && (
                    <Button
                      type="button"
                      size="sm"
                      className="h-8 text-xs"
                      onClick={() => openCreateFolderModal(activeFolder.id)}
                    >
                      <FolderPlus className="h-3.5 w-3.5" />
                      <span>ساخت زیرپوشه مجاز</span>
                    </Button>
                  )}
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 text-xs"
                    onClick={() => void onToggleFolderUploadPolicy(activeFolder.id)}
                  >
                    <Unlock className="h-3.5 w-3.5" />
                    <span>فعال‌سازی بارگذاری</span>
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-8 text-xs"
                    onClick={() => triggerFilePicker(null)}
                  >
                    <Upload className="h-3.5 w-3.5" />
                    <span>بارگذاری در ریشه</span>
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Search & Format Filter Bar */}
          <div className="shrink-0 flex flex-col gap-2 border-b border-border px-3.5 sm:px-4 py-2.5">
            <div className="relative w-full">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جست‌وجو در عنوان، پوشه یا متن اسناد…"
                aria-label="جست‌وجو در کتابخانه اسناد"
                className="pr-9 bg-background h-9 text-xs w-full"
              />
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-secondary/75 p-1 overflow-x-auto no-scrollbar max-w-full">
              {FORMAT_FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFormatFilter(item.id)}
                  className={`min-h-8 rounded-lg px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    formatFilter === item.id
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <ScrollArea className="flex-1 lg:min-h-0">
            {/* Immediate Child Subdirectories Strip */}
            {childFolders.length > 0 && (
              <div className="border-b border-border px-3.5 sm:px-4 py-3 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-medium text-muted-foreground">
                  <span>
                    {activeFolder ? "زیرپوشه‌های مستقیم" : "پوشه‌های سطح اول"}
                  </span>
                  <span className="persian-nums">
                    {toPersianDigits(childFolders.length)} مورد
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {childFolders.map((sub) => {
                    const subLocked = sub.allowUploads === false;
                    const subDocsCount = getSubtreeDocuments(
                      sub.id,
                      documents,
                      folders
                    ).length;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setActiveFolderId(sub.id)}
                        className="flex items-center gap-2.5 rounded-xl border border-border bg-background/60 px-3 py-2.5 text-right transition-colors hover:border-primary/40 hover:bg-muted/50 cursor-pointer"
                      >
                        {subLocked ? (
                          <FolderLock className="h-4 w-4 text-saffron shrink-0" />
                        ) : (
                          <Folder className="h-4 w-4 text-primary shrink-0" />
                        )}
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {sub.name}
                          </p>
                          <p className="text-[11px] text-muted-foreground persian-nums truncate">
                            {toPersianDigits(subDocsCount)} سند
                            {subLocked ? " · بارگذاری قفل" : " · بارگذاری مجاز"}
                          </p>
                        </div>
                        <ChevronLeft className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Document Rows */}
            {filteredDocs.length === 0 ? (
              <div className="p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-foreground">
                  سندی در این نما یافت نشد
                </p>
                <p className="text-xs text-muted-foreground">
                  {isActiveLocked
                    ? "این پوشه برای دسته‌بندی است؛ زیرپوشه‌ای را انتخاب کنید یا زیرپوشه مجاز بسازید."
                    : "فیلترها را پاک کنید یا فایل، پوشه یا یادداشت جدید اضافه نمایید."}
                </p>
                <div className="flex flex-wrap items-center justify-center gap-2">
                  {(searchQuery || formatFilter !== "all" || activeFolder) && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setSearchQuery("");
                        setFormatFilter("all");
                        setActiveFolderId(null);
                      }}
                    >
                      نمایش همه اسناد
                    </Button>
                  )}
                  {activeFolder && isActiveLocked && (
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => openCreateFolderModal(activeFolder.id)}
                    >
                      <FolderPlus className="h-3.5 w-3.5" />
                      <span>ساخت زیرپوشه مجاز</span>
                    </Button>
                  )}
                </div>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredDocs.map((doc) => {
                  const selected = inspectedDoc?.id === doc.id;
                  const checked = isDocumentInScope(doc, folders, scope);
                  const docPath =
                    doc.folderPath ||
                    (doc.folderId ? getFolderPath(doc.folderId, folders) : "");
                  return (
                    <div
                      key={doc.id}
                      className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-3 transition-colors ${
                        selected ? "bg-primary/6" : "hover:bg-muted/45"
                      }`}
                    >
                      <Checkbox
                        checked={checked}
                        onCheckedChange={() => onToggleDocumentScope(doc.id)}
                        aria-label={`افزودن ${doc.title} به دامنه پژوهش`}
                      />
                      <button
                        type="button"
                        onClick={() => {
                          onSelectDoc(doc.id);
                          if (!isDesktopLg) {
                            setMobileInspectorOpen(true);
                          }
                        }}
                        className="flex min-w-0 flex-1 items-start gap-2.5 text-right cursor-pointer"
                      >
                        <div className="mt-0.5">
                          <FormatIcon format={doc.format} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-foreground">
                            <FilenameLabel title={doc.title} />
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground persian-nums">
                            {docPath && (
                              <>
                                <span className="text-foreground/75 truncate max-w-[200px]">
                                  {docPath}
                                </span>
                                <span aria-hidden="true">·</span>
                              </>
                            )}
                            <span>{FORMAT_LABELS[doc.format]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatBytesPersian(doc.sizeBytes)}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                doc.status === "ready"
                                  ? "text-primary font-medium"
                                  : "text-saffron font-medium"
                              }
                            >
                              {doc.status === "ready"
                                ? "آماده استناد"
                                : doc.status === "transcribing"
                                  ? `پیاده‌سازی · ${toPersianDigits(doc.progressPercent ?? 65)}٪`
                                  : doc.status === "indexing"
                                    ? "در حال نمایه‌سازی"
                                    : "خطا در پردازش"}
                            </span>
                          </div>
                        </div>
                      </button>

                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`حذف سند ${doc.title}`}
                        onClick={() => onDeleteDocument(doc.id)}
                        className="h-9 w-9 text-muted-foreground hover:text-destructive shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </ScrollArea>
        </section>

        {/* Desktop Document Reader & Inspector (lg+ side-by-side) */}
        <aside className="hidden lg:flex lg:col-span-4 min-h-0 flex-col rounded-2xl border border-border bg-card overflow-hidden">
          {inspectedDoc ? (
            <ScrollArea className="h-full">
              {renderInspectorBody(inspectedDoc)}
            </ScrollArea>
          ) : (
            <div className="flex h-full items-center justify-center p-8 text-center text-sm text-muted-foreground">
              یک سند را از فهرست انتخاب کنید تا ساختار و قطعات نمایه‌شده آن
              نمایش داده شود.
            </div>
          )}
        </aside>
      </div>

      {/* Mobile Directory Tree Dialog (< lg) */}
      <Dialog open={!isDesktopLg && mobileTreeOpen} onOpenChange={setMobileTreeOpen}>
        <DialogContent className="lg:hidden max-w-md p-0 overflow-hidden">
          <div className="h-[75dvh] flex flex-col">
            <DirectoryTreeSidebar
              folders={folders}
              documents={documents}
              activeFolderId={effectiveActiveFolderId}
              onSelectFolder={(id) => {
                setActiveFolderId(id);
                setMobileTreeOpen(false);
              }}
              onCreateFolder={(parentId) => {
                setMobileTreeOpen(false);
                openCreateFolderModal(parentId);
              }}
              onEditFolder={(folder) => {
                setMobileTreeOpen(false);
                openEditFolderModal(folder);
              }}
              onShareFolder={
                onShareFolder
                  ? (folder) => {
                      setMobileTreeOpen(false);
                      onShareFolder(folder);
                    }
                  : undefined
              }
              onToggleUploadPolicy={(id) => void onToggleFolderUploadPolicy(id)}
              onRequestDeleteFolder={(folder) => {
                setMobileTreeOpen(false);
                handleRequestDeleteFolder(folder);
              }}
            />
          </div>
        </DialogContent>
      </Dialog>

      {/* Mobile/Tablet Document Inspector Sheet (< lg) */}
      <Dialog
        open={!isDesktopLg && mobileInspectorOpen && inspectedDoc !== null}
        onOpenChange={setMobileInspectorOpen}
      >
        <DialogContent className="lg:hidden max-w-xl p-0 overflow-hidden">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <span className="text-xs font-semibold text-primary">
              بازبین و جزئیات سند
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon-sm"
              onClick={() => setMobileInspectorOpen(false)}
              aria-label="بستن پیش‌نمایش سند"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <div className="max-h-[78dvh] overflow-y-auto">
            {inspectedDoc && renderInspectorBody(inspectedDoc)}
          </div>
        </DialogContent>
      </Dialog>

      {/* Directory Create / Edit / Move Dialog */}
      <DirectoryFormDialog
        open={dirFormOpen}
        onOpenChange={setDirFormOpen}
        mode={dirFormMode}
        editingFolder={editingFolder}
        defaultParentId={defaultParentId}
        folders={folders}
        onSubmit={handleSaveDirectoryForm}
      />

      {/* Safe Non-Empty Directory Delete Dialog */}
      <DirectoryDeleteDialog
        folder={deleteTargetFolder}
        folders={folders}
        documents={documents}
        onClose={() => setDeleteTargetFolder(null)}
        onConfirmDelete={async (folderId, mode) => {
          const targetName = deleteTargetFolder?.name ?? "";
          const parentFallback = deleteTargetFolder?.parentId ?? null;
          const res = await onDeleteFolder(folderId, mode);
          if (res.ok) {
            if (
              effectiveActiveFolderId &&
              res.removedFolderIds?.includes(effectiveActiveFolderId)
            ) {
              setActiveFolderId(parentFallback);
            }
            toast.success(
              mode === "cascade"
                ? `پوشه «${targetName}» به‌همراه زیرپوشه‌ها و اسناد داخلی حذف شد.`
                : `پوشه «${targetName}» حذف شد و محتویات آن به پوشه والد منتقل گردید.`
            );
          }
          return res;
        }}
      />

      {/* New / Edit Note Dialog */}
      <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingNoteDocId
                ? "ویرایش یادداشت پژوهشی"
                : "ایجاد یادداشت پژوهشی جدید"}
            </DialogTitle>
            <DialogDescription>
              یادداشت شما به‌صورت مستقیم در مخزن محلی ذخیره و بلافاصله برای
              استناد در میز پژوهش آماده می‌شود.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveNote} className="space-y-4">
            {!editingNoteDocId && (
              <div className="space-y-1.5">
                <label
                  htmlFor="note-folder-select"
                  className="text-xs font-medium text-foreground"
                >
                  پوشه مقصد
                </label>
                <select
                  id="note-folder-select"
                  value={noteTargetFolderId}
                  onChange={(e) => {
                    setNoteTargetFolderId(e.target.value);
                    if (noteError) setNoteError(null);
                  }}
                  className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <option value="">بدون پوشه (ریشه کتابخانه)</option>
                  {flatFolders.map((item) => {
                    const locked = item.folder.allowUploads === false;
                    return (
                      <option
                        key={item.folder.id}
                        value={item.folder.id}
                        disabled={locked}
                      >
                        {item.path}
                        {locked ? " (بارگذاری غیرفعال)" : ""}
                      </option>
                    );
                  })}
                </select>
              </div>
            )}
            <div className="space-y-1.5">
              <label
                htmlFor="note-title-input"
                className="text-xs font-medium text-foreground"
              >
                عنوان یادداشت
              </label>
              <Input
                id="note-title-input"
                value={noteTitle}
                onChange={(e) => {
                  setNoteTitle(e.target.value);
                  if (noteError) setNoteError(null);
                }}
                placeholder="مثلاً: جمع‌بندی جلسه کمیته امنیت"
              />
            </div>
            <div className="space-y-1.5">
              <label
                htmlFor="note-body-input"
                className="text-xs font-medium text-foreground"
              >
                متن یادداشت
              </label>
              <Textarea
                id="note-body-input"
                value={noteBody}
                onChange={(e) => {
                  setNoteBody(e.target.value);
                  if (noteError) setNoteError(null);
                }}
                placeholder="نکات کلیدی، تصمیم‌ها یا بندهای مهم را اینجا بنویسید…"
                className="min-h-[140px]"
              />
            </div>
            {noteError && (
              <p role="alert" className="text-xs text-destructive">
                {noteError}
              </p>
            )}
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setNoteDialogOpen(false)}
              >
                انصراف
              </Button>
              <Button type="submit">ذخیره و نمایه‌سازی</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Web Link & SearXNG Search Dialog */}
      <Dialog open={webDialogOpen} onOpenChange={setWebDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>افزودن از وب، یوتیوب یا جست‌وجوی SearXNG</DialogTitle>
            <DialogDescription>
              نشانی مقاله یا ویدیو را وارد کنید یا از طریق سرور SearXNG خصوصی خود
              جست‌وجو کرده و نتیجه را به پوشه منتخب بیفزایید.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-1.5">
            <label
              htmlFor="web-folder-select"
              className="text-xs font-medium text-foreground"
            >
              پوشه مقصد
            </label>
            <select
              id="web-folder-select"
              value={webTargetFolderId}
              onChange={(e) => {
                setWebTargetFolderId(e.target.value);
                if (webError) setWebError(null);
              }}
              className="flex h-10 w-full rounded-xl border border-input bg-background px-3 py-2 text-sm text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <option value="">بدون پوشه (ریشه کتابخانه)</option>
              {flatFolders.map((item) => {
                const locked = item.folder.allowUploads === false;
                return (
                  <option
                    key={item.folder.id}
                    value={item.folder.id}
                    disabled={locked}
                  >
                    {item.path}
                    {locked ? " (بارگذاری غیرفعال)" : ""}
                  </option>
                );
              })}
            </select>
          </div>

          <Tabs defaultValue="url" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="url">نشانی مستقیم / یوتیوب</TabsTrigger>
              <TabsTrigger value="searx">جست‌وجوی وب (SearXNG)</TabsTrigger>
            </TabsList>

            <TabsContent value="url">
              <form onSubmit={handleSaveWeb} className="space-y-4">
                <div className="space-y-1.5">
                  <label
                    htmlFor="web-url-input"
                    className="text-xs font-medium text-foreground"
                  >
                    نشانی صفحه یا ویدیو (URL)
                  </label>
                  <Input
                    id="web-url-input"
                    dir="ltr"
                    value={webUrl}
                    onChange={(e) => {
                      setWebUrl(e.target.value);
                      if (webError) setWebError(null);
                    }}
                    placeholder="https://example.org/article یا https://youtube.com/watch?v=..."
                  />
                </div>
                <div className="space-y-1.5">
                  <label
                    htmlFor="web-title-input"
                    className="text-xs font-medium text-foreground"
                  >
                    عنوان نمایشی (اختیاری)
                  </label>
                  <Input
                    id="web-title-input"
                    value={webTitle}
                    onChange={(e) => setWebTitle(e.target.value)}
                    placeholder="مثلاً: استاندارد رمزنگاری داده‌های سازمانی"
                  />
                </div>
                {webError && (
                  <p role="alert" className="text-xs text-destructive">
                    {webError}
                  </p>
                )}
                <DialogFooter>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setWebDialogOpen(false)}
                  >
                    انصراف
                  </Button>
                  <Button type="submit" disabled={isImportingWeb}>
                    {isImportingWeb && (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    )}
                    <span>افزودن به کتابخانه</span>
                  </Button>
                </DialogFooter>
              </form>
            </TabsContent>

            <TabsContent value="searx" className="space-y-4">
              <div className="flex gap-2">
                <Input
                  value={searxQuery}
                  onChange={(e) => setSearxQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      void handleRunSearxSearch();
                    }
                  }}
                  placeholder="عبارت جست‌وجو در SearXNG خصوصی…"
                />
                <Button
                  type="button"
                  disabled={isSearchingSearx}
                  onClick={() => void handleRunSearxSearch()}
                  className="shrink-0"
                >
                  {isSearchingSearx ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <span>جست‌وجو</span>
                  )}
                </Button>
              </div>
              <div className="space-y-2.5">
                {searxResults.map((res) => (
                  <div
                    key={res.url}
                    className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2"
                  >
                    <p className="text-sm font-semibold text-foreground">
                      {res.title}
                    </p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {res.snippet}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span
                        dir="ltr"
                        className="text-[11px] font-mono text-muted-foreground truncate"
                      >
                        {res.url}
                      </span>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isImportingWeb}
                        onClick={async () => {
                          setIsImportingWeb(true);
                          try {
                            const imported = await onImportWebLink(
                              res.url,
                              res.title,
                              webTargetFolderId || null
                            );
                            if (imported.ok) {
                              setWebDialogOpen(false);
                              toast.success(
                                `صفحه «${res.title}» ذخیره و نمایه شد.`
                              );
                            } else {
                              toast.error(
                                imported.error ?? "ذخیره صفحه انجام نشد."
                              );
                            }
                          } finally {
                            setIsImportingWeb(false);
                          }
                        }}
                      >
                        ذخیره در کتابخانه
                      </Button>
                    </div>
                  </div>
                ))}
                {searxSourceNode && searxQuery.trim() && (
                  <p className="text-[11px] text-muted-foreground">
                    نتایج خصوصی برای «{searxQuery.trim()}» از گره{" "}
                    {searxSourceNode} بازیابی شد.
                  </p>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </DialogContent>
      </Dialog>

      {/* PDF & Format Transformation Studio Dialog */}
      <Dialog open={transformDialogOpen} onOpenChange={setTransformDialogOpen}>
        <DialogContent className="max-w-xl">
          <DialogHeader>
            <DialogTitle>ابزارهای تبدیل قالب و پردازش PDF محلی</DialogTitle>
            <DialogDescription>
              تمامی عملیات تبدیل روی یک نسخه کپی تازه ذخیره می‌شوند و فایل‌های
              اصلی شما دست‌نخورده باقی می‌مانند.
            </DialogDescription>
          </DialogHeader>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const ids = inspectedDoc
                ? [inspectedDoc.id, ...documents.slice(0, 1).map((d) => d.id)]
                : documents.slice(0, 2).map((d) => d.id);
              const ok = await onRunTransform(
                selectedTransform,
                Array.from(new Set(ids)),
                transformTitle
              );
              if (ok) {
                setTransformTitle("");
                setTransformDialogOpen(false);
                toast.success(
                  "نسخه تبدیل‌شده جدید با حفظ اسناد اصلی ساخته شد."
                );
              }
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {TRANSFORM_TOOLS.map((tool) => {
                const active = selectedTransform === tool.id;
                return (
                  <button
                    key={tool.id}
                    type="button"
                    onClick={() => setSelectedTransform(tool.id)}
                    className={`rounded-xl border p-3 text-right transition-colors cursor-pointer ${
                      active
                        ? "border-primary bg-primary/8"
                        : "border-border bg-background hover:bg-muted/60"
                    }`}
                  >
                    <p className="text-xs font-semibold text-foreground">
                      {tool.title}
                    </p>
                    <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                      {tool.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="transform-title"
                className="text-xs font-medium text-foreground"
              >
                نام فایل خروجی (اختیاری)
              </label>
              <Input
                id="transform-title"
                value={transformTitle}
                onChange={(e) => setTransformTitle(e.target.value)}
                placeholder="مثلاً: بسته جامع قرارداد و ممیزی ۱۴۰۵.pdf"
              />
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setTransformDialogOpen(false)}
              >
                انصراف
              </Button>
              <Button type="submit" disabled={isTransforming}>
                {isTransforming && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>اجرای تبدیل و ساخت نسخه جدید</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Rename Document Dialog */}
      <Dialog
        open={renameDoc !== null}
        onOpenChange={(open) => !open && setRenameDoc(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تغییر نام سند</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (renameDoc && renameTitle.trim()) {
                onRenameDocument(renameDoc.id, renameTitle.trim());
                setRenameDoc(null);
                toast.success("نام سند با موفقیت تغییر یافت.");
              }
            }}
            className="space-y-4"
          >
            <Input
              value={renameTitle}
              onChange={(e) => setRenameTitle(e.target.value)}
              placeholder="نام جدید سند…"
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenameDoc(null)}
              >
                انصراف
              </Button>
              <Button type="submit">ذخیره نام جدید</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Move Document To Folder Dialog (Hierarchical & Policy-Aware) */}
      <Dialog
        open={moveDoc !== null}
        onOpenChange={(open) => !open && setMoveDoc(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>انتقال سند به پوشه</DialogTitle>
            <DialogDescription>
              پوشه مقصد را انتخاب کنید. پوشه‌هایی که بارگذاری در آن‌ها قفل است
              قابل انتخاب نیستند.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[340px]">
            <div className="space-y-1.5 pl-2">
              <button
                type="button"
                onClick={() => {
                  if (moveDoc) {
                    const res = onMoveDocumentToFolder(moveDoc.id, null);
                    if (res.ok) {
                      setMoveDoc(null);
                      toast.success("سند به ریشه کتابخانه منتقل شد.");
                    }
                  }
                }}
                className="flex w-full items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-right text-sm hover:bg-secondary/60 cursor-pointer"
              >
                <Folder className="h-4 w-4 text-muted-foreground shrink-0" />
                <span>بدون پوشه (ریشه کتابخانه)</span>
              </button>

              {flatFolders.map((item) => {
                const locked = item.folder.allowUploads === false;
                const isCurrent = moveDoc?.folderId === item.folder.id;
                return (
                  <button
                    key={item.folder.id}
                    type="button"
                    disabled={locked}
                    onClick={() => {
                      if (moveDoc && !locked) {
                        const res = onMoveDocumentToFolder(
                          moveDoc.id,
                          item.folder.id
                        );
                        if (res.ok) {
                          setMoveDoc(null);
                          toast.success(
                            `سند به پوشه «${item.path}» منتقل شد.`
                          );
                        }
                      }
                    }}
                    style={{ paddingRight: `${Math.max(0, item.depth - 1) * 14 + 14}px` }}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-right text-xs transition-colors ${
                      locked
                        ? "border-border/60 bg-muted/40 text-muted-foreground cursor-not-allowed opacity-70"
                        : isCurrent
                          ? "border-primary bg-primary/8 text-foreground cursor-pointer"
                          : "border-border hover:bg-secondary/60 text-foreground cursor-pointer"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {locked ? (
                        <FolderLock className="h-4 w-4 text-saffron shrink-0" />
                      ) : (
                        <Folder className="h-4 w-4 text-primary shrink-0" />
                      )}
                      <span className="truncate font-medium">
                        {item.folder.name}
                      </span>
                    </span>
                    {locked ? (
                      <span className="shrink-0 text-[11px] text-saffron whitespace-nowrap">
                        بارگذاری غیرفعال
                      </span>
                    ) : isCurrent ? (
                      <span className="shrink-0 text-[11px] text-primary whitespace-nowrap">
                        پوشه فعلی
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>

      {/* Promote Workspace Document to Global Library Dialog */}
      <Dialog
        open={promoteDoc !== null}
        onOpenChange={(open) => !open && !isPromoting && setPromoteDoc(null)}
      >
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>کپی سند به مخزن سراسری</DialogTitle>
            <DialogDescription>
              یک نسخه مستقل از این سند در مخزن سراسری ذخیره می‌شود تا در تمام
              فضاهای کاری و گفت‌وگوها در دسترس باشد.
            </DialogDescription>
          </DialogHeader>
          <ScrollArea className="max-h-[340px]">
            <div className="space-y-1.5 pl-2">
              <button
                type="button"
                disabled={isPromoting}
                onClick={async () => {
                  if (!promoteDoc || !onPromoteDocToGlobal) return;
                  setIsPromoting(true);
                  try {
                    const res = await onPromoteDocToGlobal(promoteDoc.id, null);
                    if (res.ok) setPromoteDoc(null);
                  } finally {
                    setIsPromoting(false);
                  }
                }}
                className="flex w-full items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-right text-sm hover:bg-secondary/60 cursor-pointer"
              >
                <Globe className="h-4 w-4 text-primary shrink-0" />
                <span>ریشه مخزن سراسری</span>
              </button>

              {flatGlobalFolders.map((item) => {
                const locked =
                  item.folder.allowUploads === false ||
                  Boolean(item.folder.policy?.readOnly);
                return (
                  <button
                    key={item.folder.id}
                    type="button"
                    disabled={locked || isPromoting}
                    onClick={async () => {
                      if (!promoteDoc || !onPromoteDocToGlobal || locked) return;
                      setIsPromoting(true);
                      try {
                        const res = await onPromoteDocToGlobal(
                          promoteDoc.id,
                          item.folder.id
                        );
                        if (res.ok) setPromoteDoc(null);
                      } finally {
                        setIsPromoting(false);
                      }
                    }}
                    style={{
                      paddingRight: `${Math.max(0, item.depth - 1) * 14 + 14}px`,
                    }}
                    className={`flex w-full items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-right text-xs transition-colors ${
                      locked
                        ? "border-border/60 bg-muted/40 text-muted-foreground cursor-not-allowed opacity-70"
                        : "border-border hover:bg-secondary/60 text-foreground cursor-pointer"
                    }`}
                  >
                    <span className="flex items-center gap-2 min-w-0">
                      {locked ? (
                        <FolderLock className="h-4 w-4 text-saffron shrink-0" />
                      ) : (
                        <Folder className="h-4 w-4 text-primary shrink-0" />
                      )}
                      <span className="truncate font-medium">
                        {item.folder.name}
                      </span>
                    </span>
                    {locked && (
                      <span className="shrink-0 text-[11px] text-saffron whitespace-nowrap">
                        بارگذاری قفل
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </DialogContent>
      </Dialog>
    </div>
  );
});
