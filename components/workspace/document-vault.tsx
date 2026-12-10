"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookOpen,
  Folder,
  FolderInput,
  FolderPlus,
  FolderUp,
  Globe,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  StickyNote,
  Trash2,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { FilenameLabel } from "@/components/workspace/filename-label";
import { FormatIcon } from "@/components/workspace/format-icon";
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
  onAddNote: (title: string, content: string, folderId: string | null) => void;
  onEditNote: (docId: string, title: string, content: string) => void;
  onRenameDocument: (docId: string, newTitle: string) => void;
  onMoveDocumentToFolder: (docId: string, folderId: string | null) => void;
  onRetryOrCompleteDocument: (docId: string) => void;
  onImportWebLink: (
    url: string,
    customTitle?: string
  ) => Promise<{ ok: boolean; error?: string }>;
  onSearchSearx: (query: string) => Promise<{
    results: { title: string; url: string; snippet: string }[];
    sourceNode: string;
  }>;
  onAddFolder: (name: string, description: string) => void;
  onUploadFiles: (files: FileList) => void;
  onRunTransform: (
    operation: TransformOperation,
    docIds: string[],
    customTitle?: string
  ) => Promise<boolean>;
  isTransforming: boolean;
  onDeleteDocument: (docId: string) => void;
  onAskAboutDocument: (doc: SourceDocument) => void;
  openNewNoteSignal: number;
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
    snippet: "الزامات کنترل دسترسی، جداسازی شبکه و نگهداری لاگ‌های ممیزی بدون خروج داده.",
  },
  {
    title: "راهنمای نگارش بندهای محرمانگی و مالکیت فکری در قراردادهای هوش مصنوعی",
    url: "https://legal-tech.local/ai-nda-playbook",
    snippet: "نمونه بندهای پیشنهادی برای پردازش درون‌سازمانی و تفکیک کد متن‌باز از مالکیت اختصاصی.",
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
  onUploadFiles,
  onRunTransform,
  isTransforming,
  onDeleteDocument,
  onAskAboutDocument,
  openNewNoteSignal,
}: DocumentVaultProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [formatFilter, setFormatFilter] = useState<DocumentFormat | "all">("all");
  const [activeFolderId, setActiveFolderId] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Mobile/Tablet inspector dialog
  const [mobileInspectorOpen, setMobileInspectorOpen] = useState(false);

  // Note create/edit dialog
  const [noteDialogOpen, setNoteDialogOpen] = useState(false);
  const [editingNoteDocId, setEditingNoteDocId] = useState<string | null>(null);
  const [noteTitle, setNoteTitle] = useState("");
  const [noteBody, setNoteBody] = useState("");
  const [noteError, setNoteError] = useState<string | null>(null);

  // Web & SearXNG dialog
  const [webDialogOpen, setWebDialogOpen] = useState(false);
  const [webUrl, setWebUrl] = useState("");
  const [webTitle, setWebTitle] = useState("");
  const [webError, setWebError] = useState<string | null>(null);
  const [isImportingWeb, setIsImportingWeb] = useState(false);
  const [searxQuery, setSearxQuery] = useState("");
  const [searxResults, setSearxResults] = useState(SEARX_SAMPLE_RESULTS);
  const [searxSourceNode, setSearxSourceNode] = useState<string | null>(null);
  const [isSearchingSearx, setIsSearchingSearx] = useState(false);

  // Folder dialog
  const [folderDialogOpen, setFolderDialogOpen] = useState(false);
  const [folderName, setFolderName] = useState("");
  const [folderDesc, setFolderDesc] = useState("");
  const [folderError, setFolderError] = useState<string | null>(null);

  // Rename & Move dialog
  const [renameDoc, setRenameDoc] = useState<SourceDocument | null>(null);
  const [renameTitle, setRenameTitle] = useState("");
  const [moveDoc, setMoveDoc] = useState<SourceDocument | null>(null);

  // PDF / Office Transform Studio dialog
  const [transformDialogOpen, setTransformDialogOpen] = useState(false);
  const [selectedTransform, setSelectedTransform] =
    useState<TransformOperation>("pdf-merge");
  const [transformTitle, setTransformTitle] = useState("");

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const folderInputRef = useRef<HTMLInputElement | null>(null);
  const lastSignalRef = useRef(openNewNoteSignal);

  useEffect(() => {
    if (openNewNoteSignal !== lastSignalRef.current) {
      lastSignalRef.current = openNewNoteSignal;
      setEditingNoteDocId(null);
      setNoteTitle("");
      setNoteBody("");
      setNoteError(null);
      setNoteDialogOpen(true);
    }
  }, [openNewNoteSignal]);

  const filteredDocs = useMemo(
    () =>
      filterVaultDocuments(
        documents,
        searchQuery,
        formatFilter,
        activeFolderId,
        folders
      ),
    [documents, searchQuery, formatFilter, activeFolderId, folders]
  );

  const inspectedDoc = useMemo(
    () =>
      documents.find((d) => d.id === selectedDocId) ?? filteredDocs[0] ?? null,
    [documents, selectedDocId, filteredDocs]
  );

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
      onAddNote(noteTitle.trim(), noteBody.trim(), activeFolderId);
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
      const result = await onImportWebLink(check.normalized, webTitle.trim() || undefined);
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

  const handleSaveFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!folderName.trim()) {
      setFolderError("نام پوشه نمی‌تواند خالی باشد.");
      return;
    }
    onAddFolder(folderName.trim(), folderDesc.trim() || "پوشه اسناد پژوهشی");
    setFolderName("");
    setFolderDesc("");
    setFolderError(null);
    setFolderDialogOpen(false);
    toast.success("پوشه جدید ایجاد شد.");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onUploadFiles(e.dataTransfer.files);
    }
  };

  const renderInspectorBody = (doc: SourceDocument) => (
    <div className="p-4 sm:p-5 space-y-5">
      <div className="space-y-2">
        <p className="text-xs font-medium text-primary">
          پیش‌نمایش ساختار و قطعات نمایه
        </p>
        <h2 className="text-base font-bold text-foreground leading-snug">
          <FilenameLabel title={doc.title} />
        </h2>
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground persian-nums">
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
              setNoteBody(doc.chunks[0]?.text ?? doc.summary);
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
      </div>

      <Separator />

      <div className="space-y-3">
        <h3 className="text-xs font-semibold text-muted-foreground">
          بخش‌های استخراج‌شده
        </h3>
        {doc.chunks.map((chunk) => (
          <div
            key={chunk.id}
            className="rounded-xl border border-border bg-background/60 p-3.5 space-y-1.5"
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-foreground">{chunk.section}</span>
              <span className="text-muted-foreground shrink-0">
                {chunk.pageLabel}
              </span>
            </div>
            <p className="text-xs leading-6 text-muted-foreground">{chunk.text}</p>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        if (!isDragging) setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className="flex flex-col lg:h-full lg:min-h-0 gap-4 lg:gap-5 relative"
    >
      {/* Drag-and-Drop Overlay */}
      {isDragging && (
        <div className="pointer-events-none absolute inset-0 z-30 flex items-center justify-center rounded-2xl border-2 border-dashed border-primary bg-primary/10 backdrop-blur-xs">
          <div className="rounded-xl bg-card px-6 py-4 text-center shadow-lg">
            <Upload className="h-6 w-6 text-primary mx-auto mb-2" />
            <p className="text-sm font-bold text-foreground">
              فایل‌ها را اینجا رها کنید تا به‌صورت محلی نمایه شوند
            </p>
          </div>
        </div>
      )}

      {/* Top Action & Folder Strip */}
      <div className="flex flex-col gap-3.5 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-foreground">
              کتابخانه اسناد محرمانه
            </h1>
            <p className="text-xs text-muted-foreground mt-1 persian-nums leading-relaxed">
              {toPersianDigits(documents.length)} سند در{" "}
              {toPersianDigits(folders.length)} پوشه · پشتیبانی از PDF، ورد،
              اکسل، پاورپوینت، صوت (Whisper)، تصویر (OCR)، کتاب و وب
            </p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5 sm:flex-wrap sm:overflow-visible">
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              accept=".pdf,.docx,.xlsx,.pptx,.txt,.md,.csv,.json,.mp3,.wav,.flac,.ogg,.png,.jpg,.jpeg,.epub,.html"
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  onUploadFiles(e.target.files);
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
                  onUploadFiles(e.target.files);
                  e.target.value = "";
                }
              }}
            />
            <Button
              type="button"
              size="sm"
              className="min-h-11 sm:min-h-10 shrink-0"
              onClick={() => fileInputRef.current?.click()}
            >
              <Upload className="h-4 w-4" />
              <span>بارگذاری فایل</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="min-h-11 sm:min-h-10 shrink-0"
              onClick={() => folderInputRef.current?.click()}
            >
              <FolderUp className="h-4 w-4" />
              <span className="hidden sm:inline">بارگذاری پوشه</span>
              <span className="sm:hidden">پوشه</span>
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
              onClick={() => setWebDialogOpen(true)}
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
              <span>ابزار PDF و تبدیل</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="min-h-11 sm:min-h-10 shrink-0"
              onClick={() => setFolderDialogOpen(true)}
            >
              <FolderPlus className="h-4 w-4" />
              <span>پوشه جدید</span>
            </Button>
          </div>
        </div>

        {/* Folder Navigation Strip (smooth touch-scrolling on small screens) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
          <button
            type="button"
            onClick={() => setActiveFolderId(null)}
            className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-11 sm:min-h-9 active:scale-[0.98] ${
              activeFolderId === null
                ? "bg-primary text-primary-foreground"
                : "bg-secondary/70 text-foreground/80 hover:bg-secondary"
            }`}
          >
            <span>همه پوشه‌ها</span>
            <span className="persian-nums opacity-80">
              ({toPersianDigits(documents.length)})
            </span>
          </button>

          {folders.map((folder) => {
            const count = documents.filter((d) => d.folderId === folder.id).length;
            const active = activeFolderId === folder.id;
            return (
              <button
                key={folder.id}
                type="button"
                onClick={() => setActiveFolderId(folder.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer min-h-11 sm:min-h-9 active:scale-[0.98] ${
                  active
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary/70 text-foreground/80 hover:bg-secondary"
                }`}
              >
                <Folder className="h-3.5 w-3.5" />
                <span>{folder.name}</span>
                <span className="persian-nums opacity-80">
                  ({toPersianDigits(count)})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Split: Vault List + Desktop Document Inspector */}
      <div className="grid flex-1 lg:min-h-0 grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5">
        <section className="lg:col-span-7 xl:col-span-8 flex lg:min-h-0 flex-col rounded-2xl border border-border bg-card overflow-hidden">
          <div className="shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-border px-3.5 sm:px-4 py-3">
            <div className="relative flex-1 min-w-0">
              <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="جست‌وجو در عنوان، خلاصه یا متن اسناد…"
                aria-label="جست‌وجو در کتابخانه اسناد"
                className="pr-9 bg-background"
              />
            </div>

            <div className="flex items-center gap-1 rounded-xl bg-secondary/75 p-1 overflow-x-auto no-scrollbar max-w-full">
              {FORMAT_FILTERS.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setFormatFilter(item.id)}
                  className={`min-h-10 sm:min-h-8 rounded-lg px-3 sm:px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
            {filteredDocs.length === 0 ? (
              <div className="p-10 text-center space-y-3">
                <p className="text-sm font-semibold text-foreground">
                  سندی با این فیلتر یافت نشد
                </p>
                <p className="text-xs text-muted-foreground">
                  فیلترها را پاک کنید یا فایل، پوشه یا یادداشت جدید اضافه نمایید.
                </p>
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
                  پاک کردن فیلترها
                </Button>
              </div>
            ) : (
              <div className="divide-y divide-border">
                {filteredDocs.map((doc) => {
                  const selected = inspectedDoc?.id === doc.id;
                  const checked = isDocumentInScope(doc, folders, scope);
                  return (
                    <div
                      key={doc.id}
                      className={`flex items-center gap-2.5 sm:gap-3 px-3.5 sm:px-4 py-3.5 transition-colors ${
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
                          setMobileInspectorOpen(true);
                        }}
                        className="flex min-w-0 flex-1 items-start gap-2.5 sm:gap-3 text-right cursor-pointer"
                      >
                        <div className="mt-0.5">
                          <FormatIcon format={doc.format} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-sm font-medium text-foreground">
                            <FilenameLabel title={doc.title} />
                          </div>
                          <div className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-muted-foreground persian-nums">
                            <span>{FORMAT_LABELS[doc.format]}</span>
                            <span aria-hidden="true">·</span>
                            <span>{formatBytesPersian(doc.sizeBytes)}</span>
                            <span aria-hidden="true">·</span>
                            <span>{doc.updatedAt}</span>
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
        <aside className="hidden lg:flex lg:col-span-5 xl:col-span-4 min-h-0 flex-col rounded-2xl border border-border bg-card overflow-hidden">
          {inspectedDoc ? (
            <ScrollArea className="h-full">
              {renderInspectorBody(inspectedDoc)}
            </ScrollArea>
          ) : (
            <div className="flex h-full items-center justify-center p-8 text-center text-sm text-muted-foreground">
              یک سند را از فهرست انتخاب کنید تا ساختار و قطعات نمایه‌شده آن نمایش
              داده شود.
            </div>
          )}
        </aside>
      </div>

      {/* Mobile/Tablet Document Inspector Sheet (< lg) */}
      <Dialog
        open={mobileInspectorOpen && inspectedDoc !== null}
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

      {/* New / Edit Note Dialog */}
      <Dialog open={noteDialogOpen} onOpenChange={setNoteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingNoteDocId ? "ویرایش یادداشت پژوهشی" : "ایجاد یادداشت پژوهشی جدید"}
            </DialogTitle>
            <DialogDescription>
              یادداشت شما به‌صورت مستقیم در مخزن محلی ذخیره و بلافاصله برای استناد
              در میز پژوهش آماده می‌شود.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveNote} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="note-title-input" className="text-xs font-medium text-foreground">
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
              <label htmlFor="note-body-input" className="text-xs font-medium text-foreground">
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
              <Button type="button" variant="outline" onClick={() => setNoteDialogOpen(false)}>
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
              جست‌وجو کرده و نتیجه را به کتابخانه بیفزایید.
            </DialogDescription>
          </DialogHeader>

          <Tabs defaultValue="url" className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="url">نشانی مستقیم / یوتیوب</TabsTrigger>
              <TabsTrigger value="searx">جست‌وجوی وب (SearXNG)</TabsTrigger>
            </TabsList>

            <TabsContent value="url">
              <form onSubmit={handleSaveWeb} className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="web-url-input" className="text-xs font-medium text-foreground">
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
                  <label htmlFor="web-title-input" className="text-xs font-medium text-foreground">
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
                  <Button type="button" variant="outline" onClick={() => setWebDialogOpen(false)}>
                    انصراف
                  </Button>
                  <Button type="submit" disabled={isImportingWeb}>
                    {isImportingWeb && <Loader2 className="h-4 w-4 animate-spin" />}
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
                    <p className="text-sm font-semibold text-foreground">{res.title}</p>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      {res.snippet}
                    </p>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span dir="ltr" className="text-[11px] font-mono text-muted-foreground truncate">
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
                            const imported = await onImportWebLink(res.url, res.title);
                            if (imported.ok) {
                              setWebDialogOpen(false);
                              toast.success(`صفحه «${res.title}» ذخیره و نمایه شد.`);
                            } else {
                              toast.error(imported.error ?? "ذخیره صفحه انجام نشد.");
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
                    نتایج خصوصی برای «{searxQuery.trim()}» از گره {searxSourceNode} بازیابی شد.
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
              تمامی عملیات تبدیل روی یک نسخه کپی تازه ذخیره می‌شوند و فایل‌های اصلی
              شما دست‌نخورده باقی می‌مانند.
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
                toast.success("نسخه تبدیل‌شده جدید با حفظ اسناد اصلی ساخته شد.");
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
                    <p className="text-xs font-semibold text-foreground">{tool.title}</p>
                    <p className="mt-1 text-[11px] text-muted-foreground leading-relaxed">
                      {tool.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="transform-title" className="text-xs font-medium text-foreground">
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

      {/* New Folder Dialog */}
      <Dialog open={folderDialogOpen} onOpenChange={setFolderDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>ساخت پوشه جدید</DialogTitle>
            <DialogDescription>
              اسناد مرتبط را در پوشه‌های موضوعی دسته‌بندی کنید تا در دامنه پژوهش با
              یک کلیک انتخاب شوند.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSaveFolder} className="space-y-4">
            <div className="space-y-1.5">
              <label htmlFor="folder-name-input" className="text-xs font-medium text-foreground">
                نام پوشه
              </label>
              <Input
                id="folder-name-input"
                value={folderName}
                onChange={(e) => {
                  setFolderName(e.target.value);
                  if (folderError) setFolderError(null);
                }}
                placeholder="مثلاً: مستندات مناقصه بهار ۱۴۰۵"
              />
            </div>
            <div className="space-y-1.5">
              <label htmlFor="folder-desc-input" className="text-xs font-medium text-foreground">
                توضیح کوتاه
              </label>
              <Input
                id="folder-desc-input"
                value={folderDesc}
                onChange={(e) => setFolderDesc(e.target.value)}
                placeholder="توضیح مختصر درباره محتوای این پوشه"
              />
            </div>
            {folderError && (
              <p role="alert" className="text-xs text-destructive">
                {folderError}
              </p>
            )}
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setFolderDialogOpen(false)}>
                انصراف
              </Button>
              <Button type="submit">ایجاد پوشه</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Rename Document Dialog */}
      <Dialog open={renameDoc !== null} onOpenChange={(open) => !open && setRenameDoc(null)}>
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
              <Button type="button" variant="outline" onClick={() => setRenameDoc(null)}>
                انصراف
              </Button>
              <Button type="submit">ذخیره نام جدید</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Move Document To Folder Dialog */}
      <Dialog open={moveDoc !== null} onOpenChange={(open) => !open && setMoveDoc(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>انتقال سند به پوشه</DialogTitle>
            <DialogDescription>
              پوشه مقصد را برای این سند انتخاب کنید.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-2">
            <button
              type="button"
              onClick={() => {
                if (moveDoc) {
                  onMoveDocumentToFolder(moveDoc.id, null);
                  setMoveDoc(null);
                  toast.success("سند به ریشه کتابخانه منتقل شد.");
                }
              }}
              className="flex w-full items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-right text-sm hover:bg-secondary/60 cursor-pointer"
            >
              <Folder className="h-4 w-4 text-muted-foreground" />
              <span>بدون پوشه (ریشه کتابخانه)</span>
            </button>
            {folders.map((folder) => (
              <button
                key={folder.id}
                type="button"
                onClick={() => {
                  if (moveDoc) {
                    onMoveDocumentToFolder(moveDoc.id, folder.id);
                    setMoveDoc(null);
                    toast.success(`سند به پوشه «${folder.name}» منتقل شد.`);
                  }
                }}
                className="flex w-full items-center gap-2 rounded-xl border border-border px-3.5 py-2.5 text-right text-sm hover:bg-secondary/60 cursor-pointer"
              >
                <Folder className="h-4 w-4 text-primary" />
                <span>{folder.name}</span>
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
});

