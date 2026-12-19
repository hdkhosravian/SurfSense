"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import {
  AlertTriangle,
  ArrowUpLeft,
  AtSign,
  BookOpen,
  Brain,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronUp,
  Compass,
  Copy,
  EyeOff,
  Folder,
  FolderLock,
  Globe,
  Image as ImageIcon,
  MessageSquarePlus,
  Mic,
  MicOff,
  Pencil,
  RotateCcw,
  Send,
  ShieldAlert,
  Sparkles,
  Square,
  Trash2,
  Wand2,
  X,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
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
import { FilenameLabel } from "@/components/workspace/filename-label";
import { FormatIcon } from "@/components/workspace/format-icon";
import {
  buildFolderTree,
  filterMentionableFolders,
  getFolderPath,
  type FolderTreeNode,
} from "@/lib/directory-tree";
import { createDefaultWorkspaceGlobalPolicy } from "@/lib/global-library/corpus-resolver";
import { isGlobalFolderSharedToWorkspaces } from "@/lib/global-library/policy-engine";
import {
  filterMentionableDocuments,
  formatFilenameParts,
  getFolderScopeState,
  isDocumentInScope,
  toPersianDigits,
} from "@/lib/research-engine";
import type {
  AgentStepStatus,
  CitationHit,
  DomainProfileConfig,
  FolderItem,
  GlobalLibraryWorkspacePolicy,
  RagProfile,
  ResearchMode,
  ResearchThread,
  SourceDocument,
  SourceScope,
} from "@/lib/types";

interface SendMessageOptions {
  mode: ResearchMode;
  thinkingEnabled: boolean;
  attachedImageName?: string;
  attachedImageDataUrl?: string;
  mentionedDocIds?: string[];
  mentionedDocTitles?: string[];
  mentionedFolderIds?: string[];
  mentionedFolderPaths?: string[];
}

interface ResearchDeskProps {
  threads: ResearchThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onCreateThread: () => void;
  onRenameThread: (threadId: string, newTitle: string) => void;
  onDeleteThread: (threadId: string) => void;
  documents: SourceDocument[];
  folders: FolderItem[];
  scope: SourceScope;
  scopedReadyCount: number;
  onToggleDocumentScope: (docId: string) => void;
  onToggleFolderScope: (folderId: string) => void;
  onToggleAllScope: () => void;
  onSendMessage: (query: string, options: SendMessageOptions) => Promise<void>;
  onStopGenerating: () => void;
  onRetryLastMessage: () => Promise<void>;
  onDecideAgentStep: (
    messageId: string,
    stepId: string,
    decision: AgentStepStatus
  ) => void;
  isSending: boolean;
  onInspectDocumentInVault: (docId: string) => void;
  ragProfile?: RagProfile;
  onChangeRagProfile?: (profile: RagProfile) => void;
  globalDocuments?: SourceDocument[];
  globalFolders?: FolderItem[];
  globalLibraryPolicy?: GlobalLibraryWorkspacePolicy;
  globalEnabledInWorkspace?: boolean;
  globalEnabledInThread?: boolean;
  globalReadyCount?: number;
  excludedStagingCount?: number;
  onToggleWorkspaceGlobalLibrary?: (enabled: boolean) => void;
  onToggleWorkspaceGlobalScopeAll?: () => void;
  onToggleWorkspaceGlobalFolderScope?: (folderId: string) => void;
  onToggleWorkspaceGlobalDocScope?: (docId: string) => void;
  onToggleThreadGlobalLibrary?: (threadId: string, includeGlobal: boolean) => void;
  onInspectGlobalDocument?: (docId: string) => void;
  onOpenGlobalLibrary?: () => void;
  domainProfile?: DomainProfileConfig;
}

const STARTER_PROMPTS = [
  "شرایط فسخ قرارداد و جریمه تأخیر چیست؟",
  "صرفه‌جویی مالی استقرار محلی در افق ۳۶ ماهه چقدر است؟",
  "سیاست خروج شبکه و رمزنگاری کلیدها در گزارش ممیزی چیست؟",
];

export const ResearchDesk = React.memo(function ResearchDesk({
  threads,
  activeThreadId,
  onSelectThread,
  onCreateThread,
  onRenameThread,
  onDeleteThread,
  documents,
  folders,
  scope,
  scopedReadyCount,
  onToggleDocumentScope,
  onToggleFolderScope,
  onToggleAllScope,
  onSendMessage,
  onStopGenerating,
  onRetryLastMessage,
  onDecideAgentStep,
  isSending,
  onInspectDocumentInVault,
  ragProfile = "balanced",
  onChangeRagProfile,
  globalDocuments = [],
  globalFolders = [],
  globalLibraryPolicy,
  globalEnabledInWorkspace = true,
  globalEnabledInThread = true,
  globalReadyCount = 0,
  excludedStagingCount = 0,
  onToggleWorkspaceGlobalLibrary,
  onToggleWorkspaceGlobalScopeAll,
  onToggleWorkspaceGlobalFolderScope,
  onToggleWorkspaceGlobalDocScope,
  onToggleThreadGlobalLibrary,
  onInspectGlobalDocument,
  onOpenGlobalLibrary,
  domainProfile,
}: ResearchDeskProps) {
  const starterPrompts =
    domainProfile?.starterPrompts && domainProfile.starterPrompts.length > 0
      ? domainProfile.starterPrompts
      : STARTER_PROMPTS;
  const composerPlaceholder =
    domainProfile?.uiLabels.researchPlaceholder ||
    "از اسناد فعال بپرسید یا @ بزنید…";
  const activeThread = useMemo(
    () => threads.find((t) => t.id === activeThreadId) ?? threads[0],
    [threads, activeThreadId]
  );

  const allCitations = useMemo(() => {
    const list: CitationHit[] = [];
    for (const msg of activeThread?.messages ?? []) {
      if (msg.citations) {
        list.push(...msg.citations);
      }
    }
    return list;
  }, [activeThread]);

  const [selectedCitationKey, setSelectedCitationKey] = useState<string | null>(
    null
  );
  const [lensTab, setLensTab] = useState<string>("evidence");
  // Responsive mobile/tablet sub-view switcher (< lg)
  const [mobilePanel, setMobilePanel] = useState<
    "chat" | "evidence" | "scope" | "threads"
  >("chat");

  const [composerText, setComposerText] = useState("");
  const [mode, setMode] = useState<ResearchMode>(
    activeThread?.mode ?? "grounded"
  );
  const [thinkingEnabled, setThinkingEnabled] = useState(true);
  const [attachedImageName, setAttachedImageName] = useState<string | null>(null);
  const [attachedImageDataUrl, setAttachedImageDataUrl] = useState<string | null>(null);
  const [mentionedDocs, setMentionedDocs] = useState<SourceDocument[]>([]);
  const [mentionedFolders, setMentionedFolders] = useState<FolderItem[]>([]);
  const [mentionPickerOpen, setMentionPickerOpen] = useState(false);
  const [mentionQuery, setMentionQuery] = useState("");
  const [isDictating, setIsDictating] = useState(false);
  const recognitionRef = useRef<{ stop: () => void } | null>(null);
  const [collapsedScopeFolders, setCollapsedScopeFolders] = useState<
    Record<string, boolean>
  >({});

  const [expandedThinking, setExpandedThinking] = useState<Record<string, boolean>>({});
  const [formError, setFormError] = useState<string | null>(null);

  const [renameTarget, setRenameTarget] = useState<ResearchThread | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [hasMounted, setHasMounted] = useState(false);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const feedEndRef = useRef<HTMLDivElement | null>(null);
  const imageInputRef = useRef<HTMLInputElement | null>(null);
  const msgCount = activeThread?.messages.length ?? 0;

  useEffect(() => {
    if (msgCount > 2) {
      feedEndRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
    }
  }, [msgCount]);

  const effectiveGlobalPolicy = useMemo(
    () => globalLibraryPolicy ?? createDefaultWorkspaceGlobalPolicy(),
    [globalLibraryPolicy]
  );

  const shareableGlobalFolders = useMemo(
    () =>
      globalFolders.filter((f) =>
        isGlobalFolderSharedToWorkspaces(f.id, globalFolders)
      ),
    [globalFolders]
  );

  const shareableGlobalDocs = useMemo(
    () =>
      globalDocuments.filter(
        (d) =>
          !d.folderId ||
          isGlobalFolderSharedToWorkspaces(d.folderId, globalFolders)
      ),
    [globalDocuments, globalFolders]
  );

  const combinedFoldersForPaths = useMemo(
    () => [...folders, ...globalFolders],
    [folders, globalFolders]
  );

  const inScopeWorkspaceDocs = useMemo(
    () =>
      documents.filter(
        (d) => d.status === "ready" && isDocumentInScope(d, folders, scope)
      ),
    [documents, folders, scope]
  );

  const inScopeGlobalDocs = useMemo(
    () =>
      globalEnabledInThread
        ? shareableGlobalDocs.filter(
            (d) =>
              d.status === "ready" &&
              isDocumentInScope(d, globalFolders, effectiveGlobalPolicy.scope)
          )
        : [],
    [
      globalEnabledInThread,
      shareableGlobalDocs,
      globalFolders,
      effectiveGlobalPolicy.scope,
    ]
  );

  const mentionableDocs = useMemo(() => {
    const pool = [...inScopeWorkspaceDocs, ...inScopeGlobalDocs];
    return filterMentionableDocuments(pool, mentionQuery);
  }, [inScopeWorkspaceDocs, inScopeGlobalDocs, mentionQuery]);

  const mentionableFolders = useMemo(() => {
    const activeWorkspaceFolders = folders.filter(
      (f) => getFolderScopeState(f.id, documents, folders, scope) !== "unchecked"
    );
    const activeGlobalFolders = globalEnabledInThread
      ? shareableGlobalFolders.filter(
          (f) =>
            getFolderScopeState(
              f.id,
              shareableGlobalDocs,
              globalFolders,
              effectiveGlobalPolicy.scope
            ) !== "unchecked"
        )
      : [];
    const folderPool = [...activeWorkspaceFolders, ...activeGlobalFolders];
    const docPool = [...inScopeWorkspaceDocs, ...inScopeGlobalDocs];
    return filterMentionableFolders(folderPool, docPool, mentionQuery);
  }, [
    folders,
    documents,
    scope,
    globalEnabledInThread,
    shareableGlobalFolders,
    shareableGlobalDocs,
    globalFolders,
    effectiveGlobalPolicy.scope,
    inScopeWorkspaceDocs,
    inScopeGlobalDocs,
    mentionQuery,
  ]);

  const globalFolderIdSet = useMemo(
    () => new Set(globalFolders.map((f) => f.id)),
    [globalFolders]
  );

  // Auto-prune stale Global Library @mention chips if user disables Global Library for this workspace or thread
  React.useEffect(() => {
    if (!globalEnabledInThread) {
      setMentionedDocs((prev) =>
        prev.some((d) => d.origin === "global")
          ? prev.filter((d) => d.origin !== "global")
          : prev
      );
      setMentionedFolders((prev) =>
        prev.some((f) => globalFolderIdSet.has(f.id))
          ? prev.filter((f) => !globalFolderIdSet.has(f.id))
          : prev
      );
    }
  }, [globalEnabledInThread, globalFolderIdSet]);

  const scopeFolderTree = useMemo(
    () => buildFolderTree(folders, documents),
    [folders, documents]
  );

  const globalScopeFolderTree = useMemo(
    () => buildFolderTree(shareableGlobalFolders, shareableGlobalDocs),
    [shareableGlobalFolders, shareableGlobalDocs]
  );

  const activeCitation = useMemo(() => {
    if (selectedCitationKey) {
      const found = allCitations.find(
        (c) => `${c.chunkId}-${c.index}` === selectedCitationKey
      );
      if (found) return found;
    }
    const messages = activeThread?.messages ?? [];
    for (let i = messages.length - 1; i >= 0; i -= 1) {
      const cites = messages[i].citations;
      if (cites && cites.length > 0) {
        return cites[0];
      }
    }
    return allCitations[0] ?? null;
  }, [allCitations, selectedCitationKey, activeThread]);

  const handleCitationClick = (hit: CitationHit) => {
    setSelectedCitationKey(`${hit.chunkId}-${hit.index}`);
    setLensTab("evidence");
    setMobilePanel("evidence");
  };

  const handleInsertMention = (doc: SourceDocument) => {
    const cleanName = formatFilenameParts(doc.title).base;
    if (!mentionedDocs.some((d) => d.id === doc.id)) {
      setMentionedDocs((prev) => [...prev, doc]);
    }
    setComposerText((prev) => {
      const cleaned = prev.replace(/@[^\s@]*$/, "").trimEnd();
      return `${cleaned ? `${cleaned} ` : ""}@${cleanName} `;
    });
    setMentionPickerOpen(false);
    setMentionQuery("");
  };

  const handleInsertFolderMention = (folder: FolderItem) => {
    if (!mentionedFolders.some((f) => f.id === folder.id)) {
      setMentionedFolders((prev) => [...prev, folder]);
    }
    setComposerText((prev) => {
      const cleaned = prev.replace(/@[^\s@]*$/, "").trimEnd();
      return `${cleaned ? `${cleaned} ` : ""}@${folder.name} `;
    });
    setMentionPickerOpen(false);
    setMentionQuery("");
  };

  const handleComposerChange = (value: string) => {
    setComposerText(value);
    if (formError) setFormError(null);
    const match = value.match(/@([^\s@]*)$/);
    if (match) {
      setMentionPickerOpen(true);
      setMentionQuery(match[1]);
    } else if (mentionPickerOpen && !value.includes("@")) {
      setMentionPickerOpen(false);
    }
  };

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore cleanup errors
      }
    };
  }, []);

  const handleToggleDictation = () => {
    if (isDictating) {
      try {
        recognitionRef.current?.stop();
      } catch {
        // Ignore stop errors
      }
      recognitionRef.current = null;
      setIsDictating(false);
      toast.info("ضبط گفتار متوقف شد.");
      return;
    }

    type SpeechRecCtor = new () => {
      lang: string;
      continuous: boolean;
      interimResults: boolean;
      onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript?: string }>> }) => void) | null;
      onerror: ((event: { error?: string }) => void) | null;
      onend: (() => void) | null;
      start: () => void;
      stop: () => void;
    };

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecCtor;
      webkitSpeechRecognition?: SpeechRecCtor;
    };
    const SpeechRec = win.SpeechRecognition ?? win.webkitSpeechRecognition;
    if (!SpeechRec) {
      toast.error(
        "مرورگر شما از تبدیل گفتار به متن (Web Speech Recognition) پشتیبانی نمی‌کند. لطفاً از Chrome یا Edge استفاده کنید."
      );
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = "fa-IR";
      recognition.continuous = false;
      recognition.interimResults = false;
      recognition.onresult = (event) => {
        const chunks: string[] = [];
        for (let i = 0; i < event.results.length; i += 1) {
          const transcript = event.results[i]?.[0]?.transcript?.trim();
          if (transcript) chunks.push(transcript);
        }
        const spoken = chunks.join(" ").trim();
        if (spoken) {
          setComposerText((prev) => (prev.trim() ? `${prev.trim()} ${spoken}` : spoken));
          toast.success("متن گفتار شما به کادر پرسش افزوده شد.");
        }
      };
      recognition.onerror = (event) => {
        setIsDictating(false);
        recognitionRef.current = null;
        if (event.error === "not-allowed") {
          toast.error("دسترسی میکروفون توسط مرورگر مسدود شده است.");
        } else if (event.error !== "aborted") {
          toast.error("تشخیص گفتار ناموفق بود؛ دوباره تلاش کنید.");
        }
      };
      recognition.onend = () => {
        setIsDictating(false);
        recognitionRef.current = null;
      };
      recognitionRef.current = recognition;
      setIsDictating(true);
      recognition.start();
      toast.info("میکروفون فعال شد؛ پرسش فارسی خود را بیان کنید…");
    } catch {
      setIsDictating(false);
      recognitionRef.current = null;
      toast.error("امکان شروع ضبط میکروفون فراهم نشد.");
    }
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const trimmed = composerText.trim();
    if (!trimmed) {
      setFormError("لطفاً پرسش پژوهشی خود را پیش از ارسال وارد کنید.");
      return;
    }
    setFormError(null);
    const imageToSend = attachedImageName ?? undefined;
    const imageDataUrlToSend = attachedImageDataUrl ?? undefined;
    const activeMentionDocs = globalEnabledInThread
      ? mentionedDocs
      : mentionedDocs.filter((d) => d.origin !== "global");
    const activeMentionFolders = globalEnabledInThread
      ? mentionedFolders
      : mentionedFolders.filter((f) => !globalFolderIdSet.has(f.id));
    const mentionDocIds = activeMentionDocs.map((d) => d.id);
    const mentionTitles = activeMentionDocs.map(
      (d) => formatFilenameParts(d.title).base
    );
    const folderIds = activeMentionFolders.map((f) => f.id);
    const folderPaths = activeMentionFolders.map(
      (f) => getFolderPath(f.id, combinedFoldersForPaths) || f.name
    );
    setComposerText("");
    setAttachedImageName(null);
    setAttachedImageDataUrl(null);
    setMentionedDocs([]);
    setMentionedFolders([]);
    setMentionPickerOpen(false);
    await onSendMessage(trimmed, {
      mode,
      thinkingEnabled,
      attachedImageName: imageToSend,
      attachedImageDataUrl: imageDataUrlToSend,
      mentionedDocIds: mentionDocIds.length > 0 ? mentionDocIds : undefined,
      mentionedDocTitles: mentionTitles.length > 0 ? mentionTitles : undefined,
      mentionedFolderIds: folderIds.length > 0 ? folderIds : undefined,
      mentionedFolderPaths: folderPaths.length > 0 ? folderPaths : undefined,
    });
  };

  const renderInlineCitationsInNode = (
    node: React.ReactNode,
    citations?: CitationHit[]
  ): React.ReactNode => {
    if (!citations || citations.length === 0) return node;
    if (typeof node === "string") {
      const segments = node.split(/(\[[۰-۹0-9]+\])/g);
      if (segments.length === 1) return node;
      return segments.map((seg, sIdx) => {
        const citeMatch = seg.match(/^\[([۰-۹0-9]+)\]$/);
        if (citeMatch) {
          const ascii = citeMatch[1].replace(/[۰-۹]/g, (d) =>
            String("۰۱۲۳۴۵۶۷۸۹".indexOf(d))
          );
          const idx = Number(ascii);
          const matchedHit = citations.find((c) => c.index === idx);
          if (matchedHit) {
            const isFocused =
              activeCitation?.chunkId === matchedHit.chunkId &&
              activeCitation?.index === matchedHit.index;
            return (
              <button
                key={`cite-${idx}-${sIdx}`}
                type="button"
                onClick={() => handleCitationClick(matchedHit)}
                aria-label={`مشاهده استناد ${toPersianDigits(idx)}: ${matchedHit.documentTitle}`}
                className={`mx-1 inline-flex h-6 min-w-6 items-center justify-center rounded-md px-1.5 text-xs font-semibold transition-colors cursor-pointer persian-nums align-baseline ${
                  isFocused
                    ? "bg-primary text-primary-foreground"
                    : "bg-accent text-accent-foreground hover:bg-primary hover:text-primary-foreground"
                }`}
              >
                {toPersianDigits(idx)}
              </button>
            );
          }
        }
        return <React.Fragment key={`seg-${sIdx}`}>{seg}</React.Fragment>;
      });
    }
    if (Array.isArray(node)) {
      return node.map((child, idx) => (
        <React.Fragment key={`arr-${idx}`}>
          {renderInlineCitationsInNode(child, citations)}
        </React.Fragment>
      ));
    }
    if (React.isValidElement<{ children?: React.ReactNode }>(node) && node.props.children) {
      return React.cloneElement(node, {
        ...node.props,
        children: renderInlineCitationsInNode(node.props.children, citations),
      });
    }
    return node;
  };

  const renderMessageContent = (content: string, citations?: CitationHit[]) => {
    return (
      <div className="markdown-body space-y-3 text-[14px] sm:text-[15px] leading-7 sm:leading-8 text-foreground/95 break-words">
        <ReactMarkdown
          remarkPlugins={[remarkGfm, remarkMath]}
          rehypePlugins={[rehypeKatex]}
          components={{
            p: ({ children }) => (
              <p className="leading-7 sm:leading-8 break-words">
                {renderInlineCitationsInNode(children, citations)}
              </p>
            ),
            li: ({ children }) => (
              <li className="leading-7">
                {renderInlineCitationsInNode(children, citations)}
              </li>
            ),
            ul: ({ children }) => (
              <ul className="list-disc pr-5 space-y-1.5">{children}</ul>
            ),
            ol: ({ children }) => (
              <ol className="list-decimal pr-5 space-y-1.5">{children}</ol>
            ),
            h1: ({ children }) => (
              <h3 className="text-base sm:text-lg font-bold text-foreground pt-2">
                {renderInlineCitationsInNode(children, citations)}
              </h3>
            ),
            h2: ({ children }) => (
              <h4 className="text-sm sm:text-base font-bold text-foreground pt-1.5">
                {renderInlineCitationsInNode(children, citations)}
              </h4>
            ),
            h3: ({ children }) => (
              <h5 className="text-sm font-semibold text-foreground pt-1">
                {renderInlineCitationsInNode(children, citations)}
              </h5>
            ),
            strong: ({ children }) => (
              <strong className="font-semibold text-foreground">
                {renderInlineCitationsInNode(children, citations)}
              </strong>
            ),
            blockquote: ({ children }) => (
              <blockquote className="border-r-2 border-primary/40 bg-muted/40 pr-3 py-1.5 rounded-l-lg text-muted-foreground">
                {renderInlineCitationsInNode(children, citations)}
              </blockquote>
            ),
            table: ({ children }) => (
              <div className="overflow-x-auto my-2 rounded-lg border border-border">
                <table>{children}</table>
              </div>
            ),
            td: ({ children }) => (
              <td>{renderInlineCitationsInNode(children, citations)}</td>
            ),
            th: ({ children }) => (
              <th>{renderInlineCitationsInNode(children, citations)}</th>
            ),
          }}
        >
          {content}
        </ReactMarkdown>
      </div>
    );
  };

  const renderEvidenceContent = () => (
    <div className="p-4 sm:p-5 space-y-5">
      {activeCitation ? (
        <>
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
              <span className="font-semibold text-primary persian-nums">
                استناد شماره {toPersianDigits(activeCitation.index)}
              </span>
              <span>{activeCitation.pageLabel}</span>
            </div>
            <h2 className="text-sm sm:text-base font-bold text-foreground leading-snug">
              <FilenameLabel title={activeCitation.documentTitle} />
            </h2>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
              {activeCitation.sourceOrigin === "global" && (
                <span className="inline-flex items-center gap-1 font-medium text-primary">
                  <Globe className="h-3.5 w-3.5 shrink-0" />
                  <span>مخزن سراسری</span>
                </span>
              )}
              {activeCitation.sourceOrigin === "global" && activeCitation.folderPath && (
                <span aria-hidden="true">·</span>
              )}
              {activeCitation.folderPath && (
                <span className="inline-flex items-center gap-1.5 min-w-0">
                  <Folder className="h-3.5 w-3.5 text-primary/80 shrink-0" />
                  <span className="truncate">{activeCitation.folderPath}</span>
                </span>
              )}
            </div>
            {(activeCitation.jalaliDate || activeCitation.isoDate) && (
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground persian-nums">
                {activeCitation.jalaliDate && (
                  <span>تاریخ شمسی: {toPersianDigits(activeCitation.jalaliDate)}</span>
                )}
                {activeCitation.jalaliDate && activeCitation.isoDate && (
                  <span aria-hidden="true">·</span>
                )}
                {activeCitation.isoDate && (
                  <span className="font-mono text-[10.5px]" dir="ltr">
                    {activeCitation.isoDate}
                  </span>
                )}
              </div>
            )}
            <p className="text-xs text-muted-foreground">
              {activeCitation.headingPath || activeCitation.section}
              {activeCitation.parentSectionTitle &&
              activeCitation.parentSectionTitle !== activeCitation.section
                ? ` · بخش والد: ${activeCitation.parentSectionTitle}`
                : ""}
              {activeCitation.parentDomains && activeCitation.parentDomains.length > 0
                ? ` · ${activeCitation.parentDomains.join("، ")}`
                : ""}
            </p>
            {activeCitation.supersededByTitle && (
              <div className="mt-1.5 rounded-lg border border-amber-500/45 bg-amber-500/10 px-3 py-2 text-[11.5px] leading-relaxed text-amber-950 dark:text-amber-200 flex items-start gap-2">
                <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                <div>
                  <span className="font-semibold">هشدار نسخه جدیدتر / الحاقیه: </span>
                  <span>
                    این سند توسط «{activeCitation.supersededByTitle}» اصلاح یا جایگزین شده است؛ پیش از استناد نهایی، نسخه جدیدتر را نیز بررسی کنید.
                  </span>
                </div>
              </div>
            )}
            {activeCitation.llmContext && (
              <p className="mt-1.5 rounded-lg bg-primary/6 border border-primary/15 px-2.5 py-2 text-[11px] leading-relaxed text-foreground/85">
                <span className="font-semibold text-primary">بافت زمینه‌ای بازیابی: </span>
                {activeCitation.llmContext}
              </p>
            )}
            {activeCitation.boundDefinitions && activeCitation.boundDefinitions.length > 0 && (
              <div className="mt-1.5 rounded-lg border border-border bg-muted/40 px-2.5 py-2 text-[11px] leading-relaxed text-foreground/90 space-y-1">
                <span className="font-semibold text-muted-foreground block">
                  تعاریف واژه‌نامه‌ای متصل به این بند:
                </span>
                {activeCitation.boundDefinitions.slice(0, 4).map((def, idx) => (
                  <p key={`${def.term}-${idx}`}>
                    <strong className="text-foreground">{def.term}:</strong>{" "}
                    <span className="text-muted-foreground">{def.definition}</span>
                  </p>
                ))}
              </div>
            )}
          </div>

          <Separator />

          <div className="space-y-3">
            {activeCitation.contextBefore && (
              <div className="space-y-0.5">
                <span className="text-[10.5px] font-medium text-muted-foreground">
                  قطعه همسایه پیشین:
                </span>
                <p className="text-xs leading-6 text-muted-foreground/85">
                  {activeCitation.contextBefore}
                </p>
              </div>
            )}

            <blockquote className="rounded-xl border border-saffron/30 bg-accent/70 p-4 text-sm leading-7 text-foreground whitespace-pre-wrap">
              {activeCitation.excerpt}
            </blockquote>

            {activeCitation.contextAfter && (
              <div className="space-y-0.5">
                <span className="text-[10.5px] font-medium text-muted-foreground">
                  قطعه همسایه پسین:
                </span>
                <p className="text-xs leading-6 text-muted-foreground/85">
                  {activeCitation.contextAfter}
                </p>
              </div>
            )}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10"
              onClick={() => {
                if (
                  activeCitation.sourceOrigin === "global" &&
                  onInspectGlobalDocument
                ) {
                  onInspectGlobalDocument(activeCitation.documentId);
                } else {
                  onInspectDocumentInVault(activeCitation.documentId);
                }
              }}
            >
              <BookOpen className="h-3.5 w-3.5" />
              <span>
                {activeCitation.sourceOrigin === "global"
                  ? "مشاهده در مخزن سراسری"
                  : "مطالعه کامل سند"}
              </span>
            </Button>
            <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground persian-nums">
              <span>
                امتیاز: <strong className="text-foreground">{toPersianDigits(Math.round(activeCitation.score))}</strong>
              </span>
              {activeCitation.semanticScore !== undefined && (
                <span>· معنایی {toPersianDigits(activeCitation.semanticScore)}٪</span>
              )}
              {activeCitation.lexicalScore !== undefined && (
                <span>· واژگانی {toPersianDigits(activeCitation.lexicalScore)}٪</span>
              )}
              {activeCitation.rerankScore !== undefined && (
                <span>· Rerank {toPersianDigits(activeCitation.rerankScore)}٪</span>
              )}
            </div>
          </div>

          {allCitations.length > 1 && (
            <div className="pt-4 border-t border-border space-y-2.5">
              <p className="text-xs font-medium text-muted-foreground">
                سایر استنادهای این گفت‌وگو
              </p>
              <div className="space-y-1.5">
                {allCitations.map((hit) => {
                  const key = `${hit.chunkId}-${hit.index}`;
                  const selected =
                    activeCitation.chunkId === hit.chunkId &&
                    activeCitation.index === hit.index;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setSelectedCitationKey(key)}
                      className={`w-full rounded-lg border px-3 py-2.5 text-right transition-colors cursor-pointer ${
                        selected
                          ? "border-primary bg-primary/8 text-foreground"
                          : "border-transparent bg-muted/50 text-foreground/80 hover:bg-muted"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold truncate">
                          [{toPersianDigits(hit.index)}] {hit.section}
                        </span>
                        <span className="text-muted-foreground shrink-0">
                          {hit.pageLabel}
                        </span>
                      </div>
                      <p className="mt-0.5 text-xs text-muted-foreground truncate">
                        <FilenameLabel title={hit.documentTitle} showExtension={false} />
                        {hit.sourceOrigin === "global" ? " · مخزن سراسری" : ""}
                        {hit.folderPath ? ` · ${hit.folderPath}` : ""}
                        {hit.jalaliDate ? ` · ${toPersianDigits(hit.jalaliDate)}` : ""}
                        {hit.supersededByTitle ? " · (دارای الحاقیه)" : ""}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="py-10 text-center space-y-2">
          <Sparkles className="h-6 w-6 mx-auto text-primary/70" />
          <p className="text-sm font-medium text-foreground">
            هنوز استنادی انتخاب نشده است
          </p>
          <p className="text-xs text-muted-foreground leading-relaxed">
            پس از ارسال پرسش، روی شماره‌های استناد درون پاسخ کلیک کنید تا متن
            اصلی منبع اینجا نمایش داده شود.
          </p>
        </div>
      )}
    </div>
  );

  const renderScopeTreeNode = (node: FolderTreeNode): React.ReactNode => {
    const { folder, children, depth, recursiveDocCount } = node;
    const directDocs = documents.filter((d) => d.folderId === folder.id);
    if (recursiveDocCount === 0 && children.length === 0) return null;

    const folderState = getFolderScopeState(
      folder.id,
      documents,
      folders,
      scope
    );
    const isCollapsed = Boolean(collapsedScopeFolders[folder.id]);
    const hasExpandableContent = children.length > 0 || directDocs.length > 0;
    const isLocked = folder.allowUploads === false;
    const indentLevel = Math.max(0, depth - 1);

    return (
      <div key={folder.id} className="space-y-1.5">
        <div
          className="flex items-center gap-1.5 rounded-xl bg-secondary/45 px-2.5 py-2 min-h-10 text-xs font-semibold text-foreground transition-colors"
          style={{ marginRight: `${indentLevel * 12}px` }}
        >
          {hasExpandableContent ? (
            <button
              type="button"
              onClick={() =>
                setCollapsedScopeFolders((prev) => ({
                  ...prev,
                  [folder.id]: !prev[folder.id],
                }))
              }
              aria-label={
                isCollapsed
                  ? `باز کردن زیرمجموعه‌های ${folder.name}`
                  : `بستن زیرمجموعه‌های ${folder.name}`
              }
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              {isCollapsed ? (
                <ChevronLeft className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          ) : (
            <span className="h-6 w-4 shrink-0" aria-hidden="true" />
          )}

          <label className="flex min-w-0 flex-1 items-center gap-2 cursor-pointer">
            <Checkbox
              checked={
                folderState === "indeterminate"
                  ? "indeterminate"
                  : folderState === "checked"
              }
              onCheckedChange={() => onToggleFolderScope(folder.id)}
              aria-label={`انتخاب پوشه ${folder.name}`}
            />
            {isLocked ? (
              <FolderLock className="h-3.5 w-3.5 text-saffron shrink-0" />
            ) : (
              <Folder className="h-3.5 w-3.5 text-primary shrink-0" />
            )}
            <span className="truncate flex-1">{folder.name}</span>
            <span className="text-[11px] font-normal text-muted-foreground persian-nums shrink-0">
              ({toPersianDigits(recursiveDocCount)})
            </span>
          </label>
        </div>

        {!isCollapsed && (
          <div className="space-y-1">
            {directDocs.map((doc) => {
              const checked = isDocumentInScope(doc, folders, scope);
              return (
                <label
                  key={doc.id}
                  style={{ marginRight: `${(indentLevel + 1) * 12}px` }}
                  className="flex items-start gap-2.5 rounded-xl px-2.5 py-2 min-h-10 hover:bg-muted/60 active:bg-muted/80 transition-colors cursor-pointer"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() => onToggleDocumentScope(doc.id)}
                    aria-label={`انتخاب منبع ${doc.title}`}
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <FormatIcon format={doc.format} />
                      <FilenameLabel
                        title={doc.title}
                        className="text-xs font-medium text-foreground"
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                      {doc.updatedAt} · {toPersianDigits(doc.chunks.length)} قطعه نمایه
                    </p>
                  </div>
                </label>
              );
            })}
            {children.map((child) => renderScopeTreeNode(child))}
          </div>
        )}
      </div>
    );
  };

  const renderGlobalScopeTreeNode = (node: FolderTreeNode): React.ReactNode => {
    const { folder, children, depth, recursiveDocCount } = node;
    const directDocs = shareableGlobalDocs.filter((d) => d.folderId === folder.id);
    if (recursiveDocCount === 0 && children.length === 0) return null;

    const folderState = getFolderScopeState(
      folder.id,
      shareableGlobalDocs,
      shareableGlobalFolders,
      effectiveGlobalPolicy.scope
    );
    const collapseKey = `global:${folder.id}`;
    const isCollapsed = Boolean(collapsedScopeFolders[collapseKey]);
    const hasExpandableContent = children.length > 0 || directDocs.length > 0;
    const isLocked =
      folder.allowUploads === false || Boolean(folder.policy?.readOnly);
    const indentLevel = Math.max(0, depth - 1);

    return (
      <div key={folder.id} className="space-y-1.5">
        <div
          className="flex items-center gap-1.5 rounded-xl bg-secondary/45 px-2.5 py-2 min-h-10 text-xs font-semibold text-foreground transition-colors"
          style={{ marginRight: `${indentLevel * 12}px` }}
        >
          {hasExpandableContent ? (
            <button
              type="button"
              onClick={() =>
                setCollapsedScopeFolders((prev) => ({
                  ...prev,
                  [collapseKey]: !prev[collapseKey],
                }))
              }
              aria-label={
                isCollapsed
                  ? `باز کردن زیرمجموعه‌های سراسری ${folder.name}`
                  : `بستن زیرمجموعه‌های سراسری ${folder.name}`
              }
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              {isCollapsed ? (
                <ChevronLeft className="h-3.5 w-3.5" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5" />
              )}
            </button>
          ) : (
            <span className="h-6 w-4 shrink-0" aria-hidden="true" />
          )}

          <label className="flex min-w-0 flex-1 items-center gap-2 cursor-pointer">
            <Checkbox
              checked={
                folderState === "indeterminate"
                  ? "indeterminate"
                  : folderState === "checked"
              }
              onCheckedChange={() =>
                onToggleWorkspaceGlobalFolderScope?.(folder.id)
              }
              aria-label={`انتخاب پوشه سراسری ${folder.name}`}
            />
            {isLocked ? (
              <FolderLock className="h-3.5 w-3.5 text-saffron shrink-0" />
            ) : (
              <Folder className="h-3.5 w-3.5 text-primary shrink-0" />
            )}
            <span className="truncate flex-1">{folder.name}</span>
            <span className="text-[11px] font-normal text-muted-foreground persian-nums shrink-0">
              ({toPersianDigits(recursiveDocCount)})
            </span>
          </label>
        </div>

        {!isCollapsed && (
          <div className="space-y-1">
            {directDocs.map((doc) => {
              const checked = isDocumentInScope(
                doc,
                shareableGlobalFolders,
                effectiveGlobalPolicy.scope
              );
              return (
                <label
                  key={doc.id}
                  style={{ marginRight: `${(indentLevel + 1) * 12}px` }}
                  className="flex items-start gap-2.5 rounded-xl px-2.5 py-2 min-h-10 hover:bg-muted/60 active:bg-muted/80 transition-colors cursor-pointer"
                >
                  <Checkbox
                    checked={checked}
                    onCheckedChange={() => onToggleWorkspaceGlobalDocScope?.(doc.id)}
                    aria-label={`انتخاب سند سراسری ${doc.title}`}
                    className="mt-0.5"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <FormatIcon format={doc.format} />
                      <FilenameLabel
                        title={doc.title}
                        className="text-xs font-medium text-foreground"
                      />
                    </div>
                    <p className="text-[11px] text-muted-foreground mt-0.5 truncate">
                      مخزن سراسری · {toPersianDigits(doc.chunks.length)} قطعه نمایه
                    </p>
                  </div>
                </label>
              );
            })}
            {children.map((child) => renderGlobalScopeTreeNode(child))}
          </div>
        )}
      </div>
    );
  };

  const renderScopeContent = () => {
    const allGlobalSelected =
      effectiveGlobalPolicy.scope.all &&
      effectiveGlobalPolicy.scope.excludedDocumentIds.length === 0 &&
      effectiveGlobalPolicy.scope.excludedFolderIds.length === 0;

    return (
      <div className="p-4 sm:p-5 space-y-5">
        <div className="space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-foreground">
                اسناد این فضای کاری
              </h2>
              <p className="text-xs text-muted-foreground mt-0.5">
                تیک زدن هر پوشه، تمام زیرپوشه‌ها و اسناد درون آن را یکجا تغییر می‌دهد.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-9 shrink-0"
              onClick={onToggleAllScope}
            >
              {scope.all &&
              scope.excludedDocumentIds.length === 0 &&
              scope.excludedFolderIds.length === 0
                ? "لغو همه"
                : "انتخاب همه"}
            </Button>
          </div>

          <Separator />

          <div className="space-y-3">
            {scopeFolderTree.map((node) => renderScopeTreeNode(node))}

            {documents.some((d) => d.folderId === null) && (
              <div className="space-y-2 pt-1">
                <p className="text-xs font-semibold text-muted-foreground">
                  سایر اسناد کتابخانه (ریشه)
                </p>
                <div className="space-y-1 pr-1">
                  {documents
                    .filter((d) => d.folderId === null)
                    .map((doc) => (
                      <label
                        key={doc.id}
                        className="flex items-start gap-3 rounded-xl px-2.5 py-2 min-h-10 hover:bg-muted/60 active:bg-muted/80 transition-colors cursor-pointer"
                      >
                        <Checkbox
                          checked={isDocumentInScope(doc, folders, scope)}
                          onCheckedChange={() => onToggleDocumentScope(doc.id)}
                          aria-label={`انتخاب منبع ${doc.title}`}
                          className="mt-0.5"
                        />
                        <div className="min-w-0 flex-1">
                          <FilenameLabel
                            title={doc.title}
                            className="text-xs font-medium text-foreground"
                          />
                          <span className="block text-[11px] text-muted-foreground">
                            {doc.updatedAt}
                          </span>
                        </div>
                      </label>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>

        <Separator />

        {/* Workspace-level Global Library Master Switch & Granular Scope */}
        <div className="space-y-3">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <Globe className="h-4 w-4 text-primary shrink-0" />
                <h2 className="text-sm font-semibold text-foreground">
                  مخزن سراسری در این فضای کاری
                </h2>
              </div>
              <p className="text-xs text-muted-foreground mt-0.5 persian-nums">
                {globalEnabledInWorkspace
                  ? `${toPersianDigits(globalReadyCount)} سند سراسری فعال در این فضا`
                  : "در این فضای کاری غیرفعال است"}
              </p>
            </div>
            {onToggleWorkspaceGlobalLibrary && (
              <Switch
                checked={globalEnabledInWorkspace}
                onCheckedChange={(checked) =>
                  onToggleWorkspaceGlobalLibrary(checked)
                }
                aria-label="استفاده از مخزن سراسری در این فضای کاری"
              />
            )}
          </div>

          {globalEnabledInWorkspace ? (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                {onOpenGlobalLibrary ? (
                  <button
                    type="button"
                    onClick={onOpenGlobalLibrary}
                    className="text-xs font-medium text-primary hover:underline cursor-pointer"
                  >
                    مدیریت مخزن سراسری
                  </button>
                ) : (
                  <span />
                )}
                {onToggleWorkspaceGlobalScopeAll && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-8 text-xs shrink-0"
                    onClick={onToggleWorkspaceGlobalScopeAll}
                  >
                    {allGlobalSelected ? "لغو همه سراسری" : "انتخاب همه سراسری"}
                  </Button>
                )}
              </div>

              {!globalEnabledInThread && (
                <div className="rounded-xl border border-saffron/35 bg-saffron/10 px-3 py-2 text-[11px] text-foreground leading-relaxed">
                  توجه: استفاده از مخزن سراسری برای گفت‌وگوی فعلی خاموش شده است؛
                  از نوار پایین کادر پرسش می‌توانید دوباره فعالش کنید.
                </div>
              )}

              <div className="space-y-2.5">
                {globalScopeFolderTree.map((node) =>
                  renderGlobalScopeTreeNode(node)
                )}

                {shareableGlobalDocs.some((d) => d.folderId === null) && (
                  <div className="space-y-1.5 pt-1">
                    <p className="text-xs font-semibold text-muted-foreground">
                      اسناد ریشه مخزن سراسری
                    </p>
                    <div className="space-y-1 pr-1">
                      {shareableGlobalDocs
                        .filter((d) => d.folderId === null)
                        .map((doc) => (
                          <label
                            key={doc.id}
                            className="flex items-start gap-2.5 rounded-xl px-2.5 py-2 min-h-10 hover:bg-muted/60 active:bg-muted/80 transition-colors cursor-pointer"
                          >
                            <Checkbox
                              checked={isDocumentInScope(
                                doc,
                                shareableGlobalFolders,
                                effectiveGlobalPolicy.scope
                              )}
                              onCheckedChange={() =>
                                onToggleWorkspaceGlobalDocScope?.(doc.id)
                              }
                              aria-label={`انتخاب سند سراسری ${doc.title}`}
                              className="mt-0.5"
                            />
                            <div className="min-w-0 flex-1">
                              <FilenameLabel
                                title={doc.title}
                                className="text-xs font-medium text-foreground"
                              />
                              <span className="block text-[11px] text-muted-foreground">
                                مخزن سراسری · {doc.updatedAt}
                              </span>
                            </div>
                          </label>
                        ))}
                    </div>
                  </div>
                )}
              </div>

              {excludedStagingCount > 0 && (
                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground persian-nums">
                  <EyeOff className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {toPersianDigits(excludedStagingCount)} سند در پوشه‌های
                    پیش‌نویس/آزمایشی به‌صورت خودکار از اشتراک مستثنی هستند.
                  </span>
                </p>
              )}
            </div>
          ) : (
            <div className="rounded-xl border border-border bg-muted/40 p-3.5 space-y-2 text-xs text-muted-foreground">
              <p className="leading-relaxed">
                مخزن سراسری در این فضای کاری غیرفعال است. گفت‌وگوها، کارگاه
                تولید و ابزارهای این فضا فقط از اسناد اختصاصی همین فضای کاری
                استفاده می‌کنند.
              </p>
              {onOpenGlobalLibrary && (
                <button
                  type="button"
                  onClick={onOpenGlobalLibrary}
                  className="text-xs font-medium text-primary hover:underline cursor-pointer"
                >
                  مشاهده مخزن سراسری
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    );
  };

  const renderThreadsContent = () => (
    <div className="p-4 sm:p-5 space-y-4">
      <Button
        type="button"
        onClick={() => {
          onCreateThread();
          setMobilePanel("chat");
        }}
        className="w-full min-h-10"
        variant="outline"
      >
        <MessageSquarePlus className="h-4 w-4" />
        <span>شروع گفت‌وگوی پژوهشی تازه</span>
      </Button>

      <div className="space-y-2">
        {threads.map((thread) => {
          const isCurrent = thread.id === activeThread?.id;
          return (
            <div
              key={thread.id}
              className={`rounded-xl border p-3 transition-colors ${
                isCurrent
                  ? "border-primary bg-primary/8"
                  : "border-border bg-background/60 hover:bg-muted/60"
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onSelectThread(thread.id);
                    setMobilePanel("chat");
                  }}
                  className="min-w-0 flex-1 text-right cursor-pointer"
                >
                  <p className="text-sm font-medium text-foreground line-clamp-2">
                    {thread.title}
                  </p>
                  <div className="mt-1.5 flex items-center gap-2 text-xs text-muted-foreground persian-nums">
                    <span>{thread.updatedAt}</span>
                    <span aria-hidden="true">·</span>
                    <span>{toPersianDigits(thread.messages.length)} پیام</span>
                  </div>
                </button>

                <div className="flex items-center gap-1 shrink-0">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`تغییر نام گفت‌وگو ${thread.title}`}
                    onClick={() => {
                      setRenameTarget(thread);
                      setRenameValue(thread.title);
                    }}
                    className="text-muted-foreground hover:text-foreground"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  {threads.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`حذف گفت‌وگو ${thread.title}`}
                      onClick={() => onDeleteThread(thread.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );

  const lastMessage = activeThread?.messages[activeThread.messages.length - 1];

  return (
    <div className="flex flex-col lg:grid lg:h-full lg:min-h-0 lg:grid-cols-12 gap-2.5 sm:gap-4 lg:gap-5">
      {/* Mobile & Tablet (< lg) Clean Panel Switcher — 44px touch targets */}
      <div
        role="tablist"
        aria-label="بخش‌های میز پژوهش"
        className="grid grid-cols-4 gap-1 rounded-xl bg-secondary/80 p-1 lg:hidden"
      >
        {(
          [
            { id: "chat", label: "گفت‌وگو" },
            { id: "evidence", label: "شواهد" },
            { id: "scope", label: `منابع (${toPersianDigits(scopedReadyCount)})` },
            { id: "threads", label: "تاریخچه" },
          ] as const
        ).map((tab) => {
          const active = mobilePanel === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setMobilePanel(tab.id)}
              className={`min-h-11 rounded-lg px-1.5 sm:px-2 py-2 text-xs font-medium transition-colors whitespace-nowrap truncate cursor-pointer persian-nums active:scale-[0.98] ${
                active
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Primary Editorial Research Canvas (Native-style bounded scroll + docked composer on mobile) */}
      <section
        aria-label="صفحه گفت‌وگو و پژوهش مستند"
        className={`${
          mobilePanel === "chat" ? "flex" : "hidden lg:flex"
        } lg:col-span-7 xl:col-span-8 h-[calc(100dvh-11.25rem-env(safe-area-inset-bottom,0px))] sm:h-[calc(100dvh-13.25rem-env(safe-area-inset-bottom,0px))] lg:h-auto lg:min-h-0 flex-col rounded-2xl border border-border bg-card overflow-hidden`}
      >
        {/* Atmospheric Persian Ceramic Header Strip (compact on mobile for max reading area) */}
        <div className="relative h-[74px] sm:h-28 w-full shrink-0 overflow-hidden border-b border-border">
          <Image
            src="/images/persian-atelier-banner.jpg"
            alt="بافت معماری کاشی فیروزه‌ای ایرانی"
            fill
            sizes="(max-width: 1024px) 100vw, 66vw"
            priority
            referrerPolicy="no-referrer"
            className="object-cover object-[75%_45%] scale-110"
          />
          <div className="absolute inset-0 bg-gradient-to-l from-[#0A1D24]/92 via-[#0A1D24]/68 to-[#0A1D24]/78" />
          <div className="relative z-10 flex h-full items-end justify-between px-3.5 sm:px-6 py-2.5 sm:py-4 gap-3">
            <div className="space-y-0.5 sm:space-y-1 min-w-0 flex-1">
              <p className="text-[11px] sm:text-xs font-medium text-[#9EE4E2] truncate">
                میز پژوهش مستند ·{" "}
                {domainProfile?.uiLabels.workspaceBadge || "جست‌وجوی ترکیبی محلی"}
              </p>
              <h1 className="editorial-headline text-sm sm:text-lg xl:text-xl font-bold text-white line-clamp-1">
                {activeThread?.title ?? "پژوهش تازه در اسناد محرمانه"}
              </h1>
            </div>
            <div className="hidden sm:flex items-center gap-3 text-xs text-white/85 persian-nums shrink-0">
              <span>{toPersianDigits(scopedReadyCount)} منبع فعال</span>
              <span aria-hidden="true">·</span>
              <span>
                {toPersianDigits(activeThread?.messages.length ?? 0)} پیام
              </span>
            </div>
          </div>
        </div>

        {domainProfile?.safetyNotice && (
          <div className="flex items-start gap-2 border-b border-border bg-accent/45 px-4 sm:px-6 py-2 text-[11.5px] text-foreground">
            <ShieldAlert className="h-3.5 w-3.5 text-primary shrink-0 mt-0.5" />
            <p className="leading-relaxed">{domainProfile.safetyNotice}</p>
          </div>
        )}

        {/* Conversation Manuscript Feed */}
        <ScrollArea className="flex-1 min-h-0">
          <div className="mx-auto max-w-3xl px-4 sm:px-7 py-5 sm:py-6 space-y-6 sm:space-y-7">
            {(activeThread?.messages ?? []).length === 0 ? (
              <div className="py-4 sm:py-8 space-y-5">
                <div className="space-y-2">
                  <h2 className="text-base sm:text-lg font-semibold text-foreground">
                    {domainProfile
                      ? `میز پژوهش تخصصی · ${domainProfile.name}`
                      : "از اسناد محرمانه خود بپرسید"}
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-xl">
                    پاسخ‌ها به‌صورت مستقیم بر پایه پاراگراف‌های نمایه‌شده شما تولید
                    می‌شوند. با تایپ <code className="font-mono text-primary">@</code>{" "}
                    می‌توانید سند مشخصی را در پرسش نشانه بگیرید.
                  </p>
                </div>
                <div className="grid grid-cols-1 gap-2.5">
                  {starterPrompts.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => setComposerText(prompt)}
                      className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/70 px-4 py-3 text-right text-xs sm:text-sm text-foreground transition-colors hover:border-primary/40 hover:bg-secondary/60 cursor-pointer min-h-11"
                    >
                      <span>{prompt}</span>
                      <ArrowUpLeft className="h-4 w-4 text-primary shrink-0" />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              activeThread.messages.map((msg) => {
                const isUser = msg.role === "user";
                const isThinkingOpen = Boolean(expandedThinking[msg.id]);

                return (
                  <motion.article
                    key={msg.id}
                    initial={hasMounted ? { opacity: 0, y: 8 } : false}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    className={
                      isUser
                        ? "rounded-xl bg-secondary/65 px-4 sm:px-5 py-3.5 sm:py-4 space-y-2"
                        : "space-y-3"
                    }
                  >
                    <div className="flex items-center justify-between gap-3 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground/85 truncate">
                        {isUser
                          ? "پرسش پژوهشگر"
                          : msg.engineLabel ?? "دستیار پژوهش لنز"}
                      </span>
                      <div className="flex items-center gap-2 shrink-0">
                        {!isUser && (
                          <button
                            type="button"
                            onClick={() => {
                              void navigator.clipboard?.writeText(msg.content);
                              toast.success("متن پاسخ در حافظه کپی شد.");
                            }}
                            aria-label="کپی متن این پاسخ"
                            className="inline-flex min-h-9 min-w-9 sm:min-h-7 sm:min-w-0 items-center justify-center gap-1 rounded-lg px-2 py-1 text-[11px] text-muted-foreground hover:bg-secondary hover:text-foreground transition-colors cursor-pointer"
                          >
                            <Copy className="h-3.5 w-3.5 sm:h-3 sm:w-3" />
                            <span className="hidden sm:inline">کپی</span>
                          </button>
                        )}
                        <span className="persian-nums">
                          {msg.createdAt.includes("T") && !Number.isNaN(Date.parse(msg.createdAt))
                            ? new Date(msg.createdAt).toLocaleTimeString("fa-IR", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })
                            : msg.createdAt}
                        </span>
                      </div>
                    </div>

                    {isUser &&
                      (msg.attachedImageName ||
                        (msg.mentionedFolderPaths &&
                          msg.mentionedFolderPaths.length > 0) ||
                        (msg.mentionedDocTitles &&
                          msg.mentionedDocTitles.length > 0)) && (
                        <div className="flex flex-wrap items-center gap-2 text-xs text-primary">
                          {msg.attachedImageName && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-card px-2 py-0.5 border border-border">
                              <ImageIcon className="h-3 w-3" />
                              <span className="truncate max-w-[180px]">
                                {msg.attachedImageName}
                              </span>
                            </span>
                          )}
                          {msg.mentionedFolderPaths?.map((folderPath) => (
                            <span
                              key={folderPath}
                              className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5"
                            >
                              <Folder className="h-3 w-3 shrink-0" />
                              <span className="truncate max-w-[240px]">
                                {folderPath}
                              </span>
                            </span>
                          ))}
                          {msg.mentionedDocTitles?.map((title) => (
                            <span
                              key={title}
                              className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-2 py-0.5"
                            >
                              <AtSign className="h-3 w-3" />
                              <span className="truncate max-w-[200px]">{title}</span>
                            </span>
                          ))}
                        </div>
                      )}

                    {!isUser && msg.thinkingSummary && (
                      <div>
                        <button
                          type="button"
                          aria-expanded={isThinkingOpen}
                          onClick={() =>
                            setExpandedThinking((prev) => ({
                              ...prev,
                              [msg.id]: !prev[msg.id],
                            }))
                          }
                          className="inline-flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors cursor-pointer min-h-8"
                        >
                          <Compass className="h-3.5 w-3.5 text-primary" />
                          <span>مسیر بازیابی و استناد</span>
                          {isThinkingOpen ? (
                            <ChevronUp className="h-3.5 w-3.5" />
                          ) : (
                            <ChevronDown className="h-3.5 w-3.5" />
                          )}
                        </button>
                        {isThinkingOpen && (
                          <div className="mt-2 rounded-lg bg-muted/70 px-3.5 py-2.5 text-xs leading-relaxed text-muted-foreground space-y-1.5">
                            <p>{msg.thinkingSummary}</p>
                            {msg.multiHopTrace && msg.multiHopTrace.length > 0 && (
                              <ol className="space-y-1 border-t border-border/60 pt-1.5 text-[11px] text-foreground/80">
                                {msg.multiHopTrace.map((step) => (
                                  <li key={step.stepNumber}>
                                    <span className="font-semibold">
                                      گام {toPersianDigits(step.stepNumber)} ({step.label}):{" "}
                                    </span>
                                    <span>{step.detail}</span>
                                  </li>
                                ))}
                              </ol>
                            )}
                            {msg.queryPlan && msg.queryPlan.lexicalVariants.length > 0 && (
                              <p className="text-[11px] text-foreground/80">
                                <span className="font-semibold">کلیدواژه‌های برنامه‌ریز: </span>
                                {msg.queryPlan.lexicalVariants.slice(0, 6).join(" · ")}
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Abstention Gate Banner when corpus lacks reliable evidence */}
                    {!isUser && msg.abstained && (
                      <div className="rounded-xl border border-amber-500/40 bg-amber-500/10 px-4 py-3 text-xs text-foreground flex items-start gap-2.5">
                        <AlertTriangle className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
                        <div className="space-y-1">
                          <p className="font-semibold">
                            دروازه اطمینان فعال شد (پاسخ بدون سند مسدود گردید)
                          </p>
                          <p className="text-muted-foreground leading-relaxed">
                            {msg.abstentionReason}
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Deterministic Math Verification Card (immune to LLM mental-math & Top-K cutoff) */}
                    {!isUser && msg.mathComputations && msg.mathComputations.length > 0 && (
                      <div className="rounded-xl border border-primary/25 bg-primary/5 p-3.5 space-y-2.5">
                        <div className="flex items-center gap-2 text-xs font-semibold text-primary">
                          <Calculator className="h-4 w-4 shrink-0" />
                          <span>محاسبه ریاضی قطعی روی کل رکوردهای استخراج‌شده</span>
                        </div>
                        <div className="space-y-2">
                          {msg.mathComputations.map((calc, idx) => (
                            <div
                              key={`${calc.metricLabel}-${idx}`}
                              className="rounded-lg border border-border/70 bg-card px-3 py-2.5 space-y-1 text-xs"
                            >
                              <div className="flex flex-wrap items-baseline justify-between gap-2">
                                <span className="font-semibold text-foreground">
                                  {calc.metricLabel}
                                </span>
                                <span className="font-mono font-bold text-primary text-sm" dir="ltr">
                                  {calc.formattedValue}
                                </span>
                              </div>
                              <p className="text-[11px] text-muted-foreground">
                                {calc.formulaSummary} · بررسی{" "}
                                {toPersianDigits(calc.matchedCount)} رکورد منطبق از کل{" "}
                                {toPersianDigits(calc.totalScanned)} فکت
                              </p>
                              {calc.currencyWarning && (
                                <p className="text-[11px] text-amber-700 dark:text-amber-400 pt-0.5">
                                  {calc.currencyWarning}
                                </p>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {renderMessageContent(msg.content, msg.citations)}

                    {/* Knowledge Graph Paths when multi-hop KG traversal contributed */}
                    {!isUser && msg.graphPaths && msg.graphPaths.length > 0 && (
                      <div className="rounded-lg border border-border/80 bg-muted/40 px-3 py-2 text-[11px] space-y-1">
                        <span className="font-semibold text-foreground block">
                          مسیرهای گراف دانش{" "}
                          {msg.hopCount ? `(${toPersianDigits(msg.hopCount)} گام)` : ""}:
                        </span>
                        <ul className="space-y-0.5 text-muted-foreground list-disc pr-4">
                          {msg.graphPaths.slice(0, 5).map((gp, idx) => (
                            <li key={`gp-${idx}`}>{gp}</li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Explicit Numeric Warning from Grounding Enforcement */}
                    {!isUser && msg.numericWarning && (
                      <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 px-3 py-2 text-[11px] text-amber-900 dark:text-amber-300 flex items-start gap-2">
                        <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                        <span>{msg.numericWarning}</span>
                      </div>
                    )}

                    {/* Post-Generation Numeric Grounding Audit Summary */}
                    {!isUser &&
                      msg.numericAudit &&
                      msg.numericAudit.totalNumbersChecked > 0 && (
                        <div
                          className={`rounded-lg border px-3 py-2 text-[11px] flex items-start gap-2 ${
                            msg.numericAudit.passed
                              ? "border-emerald-500/30 bg-emerald-500/8 text-emerald-800 dark:text-emerald-300"
                              : "border-amber-500/40 bg-amber-500/10 text-amber-900 dark:text-amber-300"
                          }`}
                        >
                          {msg.numericAudit.passed ? (
                            <CheckCircle2 className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          ) : (
                            <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                          )}
                          <div className="space-y-0.5">
                            {msg.numericAudit.passed ? (
                              <span>
                                ممیزی عددی: هر {toPersianDigits(msg.numericAudit.groundedCount)} عدد بررسی‌شده در پاسخ با منابع بازیابی‌شده یا ماشین‌حساب دقیق تطابق کامل دارد.
                              </span>
                            ) : (
                              <>
                                <span className="font-semibold block">
                                  هشدار ممیزی عددی: {toPersianDigits(msg.numericAudit.ungroundedIssues.length)} عدد در پاسخ نیازمند بررسی دستی است (
                                  {msg.numericAudit.ungroundedIssues
                                    .map((i) => i.numberText)
                                    .join("، ")}
                                  ).
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                      )}

                    {/* Agentic Execution Steps & Tool Permission Approval */}
                    {!isUser && msg.agentSteps && msg.agentSteps.length > 0 && (
                      <div className="rounded-xl border border-border bg-background/70 p-3.5 space-y-2.5">
                        <p className="text-xs font-semibold text-foreground">
                          گام‌های اجرایی عامل هوشمند
                        </p>
                        <div className="space-y-2">
                          {msg.agentSteps.map((step) => (
                            <div
                              key={step.id}
                              className="rounded-lg border border-border/80 bg-card p-3 space-y-2"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="flex items-start gap-2 min-w-0">
                                  {step.status === "done" ? (
                                    <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                                  ) : step.status === "needs-approval" ? (
                                    <ShieldAlert className="h-4 w-4 text-saffron shrink-0 mt-0.5" />
                                  ) : (
                                    <X className="h-4 w-4 text-muted-foreground shrink-0 mt-0.5" />
                                  )}
                                  <div className="min-w-0">
                                    <p className="text-xs font-semibold text-foreground">
                                      {step.toolName}
                                    </p>
                                    <p className="text-xs text-muted-foreground mt-0.5 leading-relaxed">
                                      {step.summary}
                                    </p>
                                  </div>
                                </div>
                              </div>

                              {step.status === "needs-approval" && (
                                <div className="flex flex-wrap items-center gap-2 pt-1">
                                  <Button
                                    type="button"
                                    size="sm"
                                    className="min-h-9"
                                    onClick={() => {
                                      onDecideAgentStep(msg.id, step.id, "done");
                                      toast.success(
                                        "اجازه اجرا برای این گام تأیید و نسخه کپی آماده شد."
                                      );
                                    }}
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    <span>تأیید یک‌بار و اجرا</span>
                                  </Button>
                                  <Button
                                    type="button"
                                    size="sm"
                                    variant="outline"
                                    className="min-h-9"
                                    onClick={() => {
                                      onDecideAgentStep(msg.id, step.id, "rejected");
                                      toast.info("اجرای این ابزار توسط شما لغو شد.");
                                    }}
                                  >
                                    <X className="h-3.5 w-3.5" />
                                    <span>رد مجوز</span>
                                  </Button>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {!isUser && msg.citations && msg.citations.length > 0 && (
                      <div className="pt-2 border-t border-border/70 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs">
                        <span className="text-muted-foreground">منابع استنادشده:</span>
                        {msg.citations.map((hit) => (
                          <button
                            key={`${hit.chunkId}-${hit.index}`}
                            type="button"
                            onClick={() => handleCitationClick(hit)}
                            title={
                              hit.folderPath
                                ? `${hit.folderPath} / ${hit.documentTitle}`
                                : hit.documentTitle
                            }
                            className="inline-flex items-center gap-1.5 text-primary hover:underline cursor-pointer max-w-[280px]"
                          >
                            <span className="font-semibold persian-nums shrink-0">
                              [{toPersianDigits(hit.index)}]
                            </span>
                            {hit.sourceOrigin === "global" && (
                              <Globe className="h-3 w-3 shrink-0 text-primary/80" />
                            )}
                            <FilenameLabel title={hit.documentTitle} showExtension={false} />
                          </button>
                        ))}
                      </div>
                    )}
                  </motion.article>
                );
              })
            )}

            {isSending && (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-muted/50 px-4 py-3.5 text-xs sm:text-sm text-muted-foreground">
                <span>در حال جست‌وجوی قطعات مرتبط و تنظیم پاسخ مستند…</span>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={onStopGenerating}
                >
                  <Square className="h-3 w-3" />
                  <span>توقف</span>
                </Button>
              </div>
            )}

            {!isSending && lastMessage?.role === "assistant" && (
              <div className="flex justify-end">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => void onRetryLastMessage()}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>تولید مجدد پاسخ</span>
                </Button>
              </div>
            )}

            <div ref={feedEndRef} />
          </div>
        </ScrollArea>

        {/* Bottom Command Composer (Mobile-First Ergonomics) */}
        <form
          onSubmit={handleSubmit}
          className="relative shrink-0 border-t border-border bg-background/70 p-3 sm:p-4 space-y-2.5"
        >
          {/* @ Folder & Document Mention Autocomplete Popover */}
          {mentionPickerOpen && (
            <div className="rounded-xl border border-border bg-popover p-2 shadow-lg space-y-2 max-h-[260px] overflow-y-auto">
              <div className="flex items-center justify-between px-2 py-1 text-[11px] text-muted-foreground">
                <span>انتخاب پوشه یا سند با @ برای تمرکز مستقیم جست‌وجو</span>
                <button
                  type="button"
                  onClick={() => setMentionPickerOpen(false)}
                  className="text-muted-foreground hover:text-foreground cursor-pointer"
                  aria-label="بستن فهرست منابع"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>

              {mentionableFolders.length > 0 && (
                <div className="space-y-0.5">
                  <p className="px-2 pt-0.5 text-[10.5px] font-semibold text-muted-foreground">
                    پوشه‌ها و زیرپوشه‌ها
                  </p>
                  {mentionableFolders.map(({ folder, path, readyDocCount }) => {
                    const isGlobalFolder = globalFolders.some(
                      (gf) => gf.id === folder.id
                    );
                    return (
                      <button
                        key={folder.id}
                        type="button"
                        onClick={() => handleInsertFolderMention(folder)}
                        className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-right text-xs hover:bg-secondary/80 cursor-pointer"
                      >
                        <span className="flex items-center gap-2 min-w-0">
                          {folder.allowUploads === false ? (
                            <FolderLock className="h-3.5 w-3.5 text-saffron shrink-0" />
                          ) : isGlobalFolder ? (
                            <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
                          ) : (
                            <Folder className="h-3.5 w-3.5 text-primary shrink-0" />
                          )}
                          <span className="truncate font-medium text-foreground">
                            {path}
                          </span>
                        </span>
                        <span className="shrink-0 text-[11px] text-muted-foreground persian-nums">
                          {isGlobalFolder ? "سراسری · " : ""}
                          {toPersianDigits(readyDocCount)} سند
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {mentionableDocs.length > 0 && (
                <div className="space-y-0.5">
                  <p className="px-2 pt-0.5 text-[10.5px] font-semibold text-muted-foreground">
                    اسناد آماده
                  </p>
                  {mentionableDocs.map((doc) => (
                    <button
                      key={doc.id}
                      type="button"
                      onClick={() => handleInsertMention(doc)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-right text-xs hover:bg-secondary/80 cursor-pointer"
                    >
                      <span className="flex items-center gap-2 min-w-0">
                        <FormatIcon format={doc.format} />
                        <FilenameLabel title={doc.title} className="text-foreground" />
                      </span>
                      {doc.origin === "global" && (
                        <span className="shrink-0 text-[10.5px] text-primary">
                          مخزن سراسری
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              )}

              {mentionableFolders.length === 0 && mentionableDocs.length === 0 && (
                <p className="px-2 py-2 text-xs text-muted-foreground">
                  پوشه یا سند آماده‌ای با این نام یافت نشد.
                </p>
              )}
            </div>
          )}

          {/* Mode + Thinking + Tools Strip (all controls fit simultaneously on 360px+) */}
          <div className="flex items-center justify-between gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <div className="flex items-center gap-1 sm:gap-2 shrink-0">
              <div
                role="group"
                aria-label="حالت پاسخ‌گویی"
                className="inline-flex items-center rounded-lg bg-secondary/80 p-0.5"
              >
                <button
                  type="button"
                  onClick={() => setMode("grounded")}
                  className={`inline-flex min-h-9 sm:min-h-8 items-center gap-1 sm:gap-1.5 rounded-md px-2 sm:px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === "grounded"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <BookOpen className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden">پژوهش</span>
                  <span className="hidden sm:inline">پژوهش مستند</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMode("agentic")}
                  className={`inline-flex min-h-9 sm:min-h-8 items-center gap-1 sm:gap-1.5 rounded-md px-2 sm:px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    mode === "agentic"
                      ? "bg-card text-foreground shadow-xs"
                      : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <Wand2 className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden">عامل</span>
                  <span className="hidden sm:inline">عامل ویرایشگر</span>
                </button>
              </div>

              <button
                type="button"
                aria-pressed={thinkingEnabled}
                onClick={() => setThinkingEnabled((v) => !v)}
                className={`inline-flex min-h-9 sm:min-h-8 items-center gap-1 sm:gap-1.5 rounded-lg border px-2 sm:px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  thinkingEnabled
                    ? "border-primary/40 bg-primary/10 text-primary"
                    : "border-border bg-card text-muted-foreground hover:text-foreground"
                }`}
              >
                <Brain className="h-3.5 w-3.5 shrink-0" />
                <span className="sm:hidden">تأمل</span>
                <span className="hidden sm:inline">تأمل عمیق</span>
              </button>

              {onChangeRagProfile && (
                <div
                  role="group"
                  aria-label="پروفایل دقت و سرعت بازیابی فارسی"
                  className="hidden md:inline-flex items-center rounded-lg border border-border bg-card p-0.5"
                >
                  {(
                    [
                      { id: "fast", label: "سریع" },
                      { id: "balanced", label: "متعادل" },
                      { id: "max_precision", label: "حداکثر دقت" },
                    ] as const
                  ).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onChangeRagProfile(p.id)}
                      className={`rounded-md px-2 py-1 text-[11px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        ragProfile === p.id
                          ? "bg-primary/12 text-primary"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              )}

              {activeThread && onToggleThreadGlobalLibrary && (
                <button
                  type="button"
                  disabled={!globalEnabledInWorkspace}
                  aria-pressed={globalEnabledInThread}
                  title={
                    !globalEnabledInWorkspace
                      ? "مخزن سراسری در تنظیمات این فضای کاری غیرفعال شده است"
                      : globalEnabledInThread
                        ? "خاموش کردن اسناد مخزن سراسری فقط برای این گفت‌وگو"
                        : "روشن کردن اسناد مخزن سراسری برای این گفت‌وگو"
                  }
                  onClick={() =>
                    onToggleThreadGlobalLibrary(
                      activeThread.id,
                      !(activeThread.includeGlobalLibrary ?? true)
                    )
                  }
                  className={`inline-flex min-h-9 sm:min-h-8 items-center gap-1 sm:gap-1.5 rounded-lg border px-2 sm:px-2.5 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                    !globalEnabledInWorkspace
                      ? "border-border/60 bg-muted/40 text-muted-foreground/60 cursor-not-allowed"
                      : globalEnabledInThread
                        ? "border-primary/40 bg-primary/10 text-primary cursor-pointer"
                        : "border-border bg-card text-muted-foreground hover:text-foreground cursor-pointer"
                  }`}
                >
                  <Globe className="h-3.5 w-3.5 shrink-0" />
                  <span className="sm:hidden">سراسری</span>
                  <span className="hidden sm:inline">
                    {!globalEnabledInWorkspace
                      ? "سراسری غیرفعال"
                      : globalEnabledInThread
                        ? "مخزن سراسری"
                        : "بدون سراسری"}
                  </span>
                </button>
              )}
            </div>

            {/* Quick Composer Tools: @mention, image attach, voice dictation */}
            <div className="flex items-center gap-0.5 sm:gap-1 shrink-0">
              <input
                ref={imageInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    if (file.size > 4 * 1024 * 1024) {
                      toast.error("حجم تصویر پیوست نباید بیشتر از ۴ مگابایت باشد.");
                      e.target.value = "";
                      return;
                    }
                    const reader = new FileReader();
                    reader.onload = () => {
                      if (typeof reader.result === "string") {
                        setAttachedImageName(file.name);
                        setAttachedImageDataUrl(reader.result);
                        toast.success(`تصویر «${file.name}» برای تحلیل پیوست شد.`);
                      }
                    };
                    reader.onerror = () => {
                      toast.error("خواندن فایل تصویر ناموفق بود.");
                    };
                    reader.readAsDataURL(file);
                    e.target.value = "";
                  }
                }}
              />
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setMentionPickerOpen((v) => !v)}
                aria-label="نشانه گرفتن سند با @"
                title="نشانه گرفتن سند با @"
                className="h-10 w-10 sm:h-9 sm:w-9 text-muted-foreground hover:text-foreground"
              >
                <AtSign className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => imageInputRef.current?.click()}
                aria-label="پیوست تصویر برای مدل بینایی"
                title="پیوست تصویر"
                className="h-10 w-10 sm:h-9 sm:w-9 text-muted-foreground hover:text-foreground"
              >
                <ImageIcon className="h-4 w-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={handleToggleDictation}
                aria-label="ورود گفتاری فارسی"
                title="ورود گفتاری (Whisper محلی)"
                className={`h-10 w-10 sm:h-9 sm:w-9 ${
                  isDictating
                    ? "text-destructive bg-destructive/10"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {isDictating ? (
                  <MicOff className="h-4 w-4" />
                ) : (
                  <Mic className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>

          {/* Attached Image / Mentioned Folders & Docs Indicator */}
          {(attachedImageName ||
            mentionedFolders.length > 0 ||
            mentionedDocs.length > 0) && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              {attachedImageName && (
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-border bg-card px-2.5 py-1 text-foreground">
                  <ImageIcon className="h-3.5 w-3.5 text-primary" />
                  <span className="truncate max-w-[160px]">{attachedImageName}</span>
                  <button
                    type="button"
                    onClick={() => {
                      setAttachedImageName(null);
                      setAttachedImageDataUrl(null);
                    }}
                    aria-label="حذف تصویر پیوست"
                    className="text-muted-foreground hover:text-destructive cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              )}
              {mentionedFolders.map((folder) => {
                const pathLabel =
                  getFolderPath(folder.id, combinedFoldersForPaths) || folder.name;
                return (
                  <span
                    key={folder.id}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-primary/35 bg-primary/10 px-2.5 py-1 text-primary"
                  >
                    <Folder className="h-3 w-3 shrink-0" />
                    <span className="truncate max-w-[200px]">{pathLabel}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setMentionedFolders((prev) =>
                          prev.filter((f) => f.id !== folder.id)
                        )
                      }
                      aria-label={`حذف ارجاع پوشه ${folder.name}`}
                      className="hover:text-destructive cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                );
              })}
              {mentionedDocs.map((doc) => (
                <span
                  key={doc.id}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-primary/30 bg-primary/8 px-2.5 py-1 text-primary"
                >
                  <AtSign className="h-3 w-3" />
                  <span className="truncate max-w-[160px]">
                    {formatFilenameParts(doc.title).base}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setMentionedDocs((prev) => prev.filter((d) => d.id !== doc.id))
                    }
                    aria-label="حذف ارجاع سند"
                    className="hover:text-destructive cursor-pointer"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Input + Send Row */}
          <div className="flex items-end gap-2">
            <div className="flex-1 min-w-0">
              <label htmlFor="research-composer" className="sr-only">
                پرسش پژوهشی خود را بنویسید
              </label>
              <Textarea
                id="research-composer"
                value={composerText}
                onChange={(e) => handleComposerChange(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    void handleSubmit();
                  }
                }}
                placeholder={composerPlaceholder}
                className="min-h-[48px] sm:min-h-[52px] max-h-[128px] resize-none bg-card text-base sm:text-sm leading-6 py-2.5"
              />
            </div>
            <Button
              type="submit"
              disabled={isSending}
              className="h-[48px] sm:h-[52px] w-12 sm:w-auto sm:px-5 shrink-0"
              aria-label="ارسال پرسش پژوهشی"
            >
              <Send className="h-4 w-4" />
              <span className="hidden sm:inline">ارسال</span>
            </Button>
          </div>
          {formError && (
            <p role="alert" className="text-xs text-destructive">
              {formError}
            </p>
          )}
        </form>
      </section>

      {/* Mobile & Tablet (< lg) Dedicated Panels for Evidence / Scope / Threads */}
      {mobilePanel !== "chat" && (
        <section className="lg:hidden rounded-2xl border border-border bg-card overflow-hidden">
          {mobilePanel === "evidence" && renderEvidenceContent()}
          {mobilePanel === "scope" && renderScopeContent()}
          {mobilePanel === "threads" && renderThreadsContent()}
        </section>
      )}

      {/* Desktop Left Contextual Evidence & Scope Lens (lg+ only) */}
      <aside
        aria-label="لنز شواهد و دامنه منابع"
        className="hidden lg:flex lg:col-span-5 xl:col-span-4 min-h-0 flex-col rounded-2xl border border-border bg-card overflow-hidden"
      >
        <Tabs
          value={lensTab}
          onValueChange={setLensTab}
          className="flex h-full min-h-0 flex-col"
        >
          <div className="shrink-0 border-b border-border px-4 py-3">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="evidence">شواهد و استناد</TabsTrigger>
              <TabsTrigger value="scope">
                منابع ({toPersianDigits(scopedReadyCount)})
              </TabsTrigger>
              <TabsTrigger value="threads">گفت‌وگوها</TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="evidence" className="flex-1 min-h-0 overflow-hidden mt-0">
            <ScrollArea className="h-full">{renderEvidenceContent()}</ScrollArea>
          </TabsContent>

          <TabsContent value="scope" className="flex-1 min-h-0 overflow-hidden mt-0">
            <ScrollArea className="h-full">{renderScopeContent()}</ScrollArea>
          </TabsContent>

          <TabsContent value="threads" className="flex-1 min-h-0 overflow-hidden mt-0">
            <ScrollArea className="h-full">{renderThreadsContent()}</ScrollArea>
          </TabsContent>
        </Tabs>
      </aside>

      {/* Rename Thread Dialog */}
      <Dialog
        open={renameTarget !== null}
        onOpenChange={(open) => {
          if (!open) setRenameTarget(null);
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تغییر نام گفت‌وگوی پژوهشی</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (renameTarget && renameValue.trim()) {
                onRenameThread(renameTarget.id, renameValue.trim());
                setRenameTarget(null);
                toast.success("عنوان گفت‌وگو به‌روزرسانی شد.");
              }
            }}
            className="space-y-4"
          >
            <Input
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              placeholder="عنوان تازه برای این گفت‌وگو…"
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setRenameTarget(null)}
              >
                انصراف
              </Button>
              <Button type="submit">ذخیره عنوان</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
});
