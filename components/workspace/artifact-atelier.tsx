"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { motion } from "motion/react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  FileCode2,
  FileOutput,
  FileText,
  Globe,
  GraduationCap,
  Headphones,
  Image as ImageIcon,
  Layers,
  Loader2,
  Network,
  Pause,
  Pencil,
  Play,
  Plus,
  Presentation,
  RefreshCw,
  RotateCcw,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { FilenameLabel } from "@/components/workspace/filename-label";
import { formatPersianTimestamp } from "@/components/workspace/security-center-panel";
import { buildDocxBlob } from "@/lib/export-builders";
import { toPersianDigits } from "@/lib/research-engine";
import { escapeHtml } from "@/lib/security";
import type { ArtifactKind, DomainProfileConfig, StudioArtifact } from "@/lib/types";

interface ArtifactAtelierProps {
  artifacts: StudioArtifact[];
  scopedReadyCount: number;
  onGenerateArtifact: (kind: ArtifactKind, title: string) => Promise<StudioArtifact | null>;
  onRegenerateArtifact: (artifact: StudioArtifact) => Promise<StudioArtifact | null>;
  isGenerating: boolean;
  onRenameArtifact: (artifactId: string, newTitle: string) => void;
  onDeleteArtifact: (artifactId: string) => void;
  openGenerateSignal: number;
  workspaceReadyCount?: number;
  globalReadyCount?: number;
  globalLibraryEnabled?: boolean;
  onToggleWorkspaceGlobalLibrary?: (enabled: boolean) => void;
  domainProfile?: DomainProfileConfig;
}

const ARTIFACT_META: Record<
  ArtifactKind,
  {
    label: string;
    description: string;
    icon: React.ComponentType<{ className?: string }>;
  }
> = {
  mindmap: {
    label: "نقشه ذهنی",
    description: "ساختار درختی پیوند مفاهیم اسناد",
    icon: Network,
  },
  podcast: {
    label: "پادکست دوگوینده",
    description: "متن گفت‌وگوی دو نفره با پخش گفتار مرورگر",
    icon: Headphones,
  },
  webpage: {
    label: "صفحه وب تعاملی",
    description: "گزارش صفحه‌ای با دریافت فایل HTML",
    icon: Globe,
  },
  infographic: {
    label: "اینفوگرافیک",
    description: "کارت‌بندی تصویری و داده‌محور نکات کلیدی",
    icon: ImageIcon,
  },
  document: {
    label: "سند اداری (DOCX)",
    description: "گزارش ساختاریافته با دریافت فایل Word",
    icon: FileOutput,
  },
  flashcards: {
    label: "فلش‌کارت مرور",
    description: "کارت‌های پرسش‌وپاسخ برای تثبیت نکات کلیدی",
    icon: Layers,
  },
  quiz: {
    label: "آزمون ارزیابی",
    description: "پرسش‌های چهارگزینه‌ای با پاسخنامه مستند",
    icon: GraduationCap,
  },
  slides: {
    label: "ارائه اسلایدی",
    description: "اسلایدهای ساختاریافته آماده جلسه",
    icon: Presentation,
  },
  summary: {
    label: "خلاصه مدیریتی",
    description: "گزارش چکیده و مستند برای تصمیم‌گیری",
    icon: FileText,
  },
};

export const ArtifactAtelier = React.memo(function ArtifactAtelier({
  artifacts,
  scopedReadyCount,
  onGenerateArtifact,
  onRegenerateArtifact,
  isGenerating,
  onRenameArtifact,
  onDeleteArtifact,
  openGenerateSignal,
  workspaceReadyCount,
  globalReadyCount = 0,
  globalLibraryEnabled = true,
  onToggleWorkspaceGlobalLibrary,
  domainProfile,
}: ArtifactAtelierProps) {
  const [selectedId, setSelectedId] = useState<string>(artifacts[0]?.id ?? "");
  const [generateOpen, setGenerateOpen] = useState(false);
  const [newKind, setNewKind] = useState<ArtifactKind>("flashcards");
  const [newTitle, setNewTitle] = useState("");
  const [renameTarget, setRenameTarget] = useState<StudioArtifact | null>(null);
  const [renameValue, setRenameValue] = useState("");

  // Interactive viewer states
  const [activeBranchId, setActiveBranchId] = useState<string | null>(null);
  const [flashcardIndex, setFlashcardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [masteredIds, setMasteredIds] = useState<Record<string, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [slideIndex, setSlideIndex] = useState(0);
  const [podcastPlaying, setPodcastPlaying] = useState(false);
  const [activePodcastLine, setActivePodcastLine] = useState(0);

  const lastSignalRef = useRef(openGenerateSignal);
  useEffect(() => {
    if (openGenerateSignal !== lastSignalRef.current) {
      lastSignalRef.current = openGenerateSignal;
      setGenerateOpen(true);
    }
  }, [openGenerateSignal]);

  const activeArtifact = useMemo(
    () => artifacts.find((a) => a.id === selectedId) ?? artifacts[0] ?? null,
    [artifacts, selectedId]
  );

  const [ttsMode, setTtsMode] = useState<"speech" | "caption">("speech");

  useEffect(() => {
    if (!podcastPlaying || activeArtifact?.kind !== "podcast") {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore speech cancellation errors
        }
      }
      return;
    }

    const lines = activeArtifact.podcast?.lines ?? [];
    if (lines.length === 0) {
      setPodcastPlaying(false);
      return;
    }

    const canSpeak =
      typeof window !== "undefined" &&
      "speechSynthesis" in window &&
      typeof window.SpeechSynthesisUtterance === "function";

    if (canSpeak) {
      setTtsMode("speech");
      let cancelled = false;
      const speakLine = (idx: number) => {
        if (cancelled) return;
        if (idx >= lines.length) {
          setPodcastPlaying(false);
          setActivePodcastLine(0);
          return;
        }
        setActivePodcastLine(idx);
        const line = lines[idx];
        const utterance = new window.SpeechSynthesisUtterance(line.text);
        utterance.lang = "fa-IR";
        utterance.rate = idx % 2 === 0 ? 1.0 : 0.96;
        utterance.pitch = idx % 2 === 0 ? 1.05 : 0.92;
        utterance.onend = () => {
          if (!cancelled) speakLine(idx + 1);
        };
        utterance.onerror = () => {
          if (!cancelled) {
            setTtsMode("caption");
            setPodcastPlaying(false);
          }
        };
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(utterance);
      };

      speakLine(activePodcastLine);
      return () => {
        cancelled = true;
        try {
          window.speechSynthesis.cancel();
        } catch {
          // Ignore
        }
      };
    }

    // Honest caption-progression fallback if browser lacks Web Speech API
    setTtsMode("caption");
    const timer = window.setInterval(() => {
      setActivePodcastLine((prev) => {
        if (prev + 1 >= lines.length) {
          setPodcastPlaying(false);
          return 0;
        }
        return prev + 1;
      });
    }, 4000);
    return () => window.clearInterval(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [podcastPlaying, activeArtifact?.id]);

  const handleSelectArtifact = (artifact: StudioArtifact) => setSelectedId(artifact.id);

  // Card and question ids repeat between outputs, so their progress must not carry over.
  useEffect(() => {
    setFlashcardIndex(0);
    setIsFlipped(false);
    setMasteredIds({});
    setQuizAnswers({});
    setSlideIndex(0);
    setPodcastPlaying(false);
    setActivePodcastLine(0);
    setActiveBranchId(null);
  }, [activeArtifact?.id]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const created = await onGenerateArtifact(newKind, newTitle);
    if (!created) return;
    handleSelectArtifact(created);
    setNewTitle("");
    setGenerateOpen(false);
  };

  const renderViewer = (artifact: StudioArtifact) => {
    if (artifact.kind === "mindmap" && artifact.mindmap) {
      const branches = artifact.mindmap.branches;
      const focusedBranch =
        branches.find((b) => b.id === activeBranchId) ?? branches[0];

      return (
        <div className="space-y-6">
          <div className="flex flex-col items-center">
            <div className="rounded-xl bg-primary px-5 sm:px-6 py-3.5 text-center text-primary-foreground shadow-xs max-w-full">
              <p className="text-xs opacity-80">هسته مرکزی نقشه ذهنی</p>
              <p className="mt-0.5 text-sm sm:text-base font-bold">
                {artifact.mindmap.root}
              </p>
            </div>
            <div className="h-5 w-px bg-border" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {branches.map((branch, idx) => {
              const isFocused = focusedBranch?.id === branch.id;
              return (
                <button
                  key={branch.id}
                  type="button"
                  onClick={() => setActiveBranchId(branch.id)}
                  className={`rounded-xl border p-4 text-right transition-colors cursor-pointer ${
                    isFocused
                      ? "border-primary bg-primary/6"
                      : "border-border bg-background/60 hover:bg-muted/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-foreground">
                      {toPersianDigits(idx + 1)}. {branch.label}
                    </span>
                    <span className="text-xs text-muted-foreground persian-nums shrink-0">
                      {toPersianDigits(branch.children.length)} زیرشاخه
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {branch.detail}
                  </p>
                  <ul className="mt-3 space-y-1.5 border-t border-border/70 pt-3">
                    {branch.children.map((child) => (
                      <li
                        key={`${branch.id}-${child}`}
                        className="text-xs text-foreground/90 flex items-center gap-2"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-primary shrink-0" />
                        <span>{child}</span>
                      </li>
                    ))}
                  </ul>
                </button>
              );
            })}
          </div>
        </div>
      );
    }

    if (artifact.kind === "podcast" && artifact.podcast) {
      const lines = artifact.podcast.lines;
      const currentLine = lines[activePodcastLine] ?? lines[0];

      return (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row items-center gap-4 sm:gap-5 rounded-xl border border-border bg-background/70 p-4 sm:p-5">
            <div className="relative h-24 w-24 sm:h-28 sm:w-28 shrink-0 overflow-hidden rounded-xl border border-border">
              <Image
                src="/images/podcast-cover-art.jpg"
                alt="طرح جلد پادکست پژوهشی لنز"
                fill
                sizes="112px"
                referrerPolicy="no-referrer"
                className="object-cover"
              />
            </div>

            <div className="flex-1 min-w-0 space-y-3 text-center sm:text-right">
              <div>
                <p className="text-xs text-primary font-medium">
                  {ttsMode === "caption"
                    ? "پخش متنی (موتور گفتار مرورگر در دسترس نیست)"
                    : "پخش با گفتار مرورگر · کیفیت به صدای فارسی دستگاه شما بستگی دارد"}
                </p>
                <h3 className="text-base font-bold text-foreground mt-0.5">
                  {artifact.title}
                </h3>
                <p className="text-xs text-muted-foreground mt-1 persian-nums">
                  مدت زمان: {artifact.podcast.duration} · بخش{" "}
                  {toPersianDigits(activePodcastLine + 1)} از{" "}
                  {toPersianDigits(lines.length)}
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <Button
                  type="button"
                  size="sm"
                  className="min-h-10"
                  onClick={() => setPodcastPlaying((p) => !p)}
                >
                  {podcastPlaying ? (
                    <>
                      <Pause className="h-4 w-4" />
                      <span>توقف پخش</span>
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" />
                      <span>پخش گفت‌وگو</span>
                    </>
                  )}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-10"
                  onClick={() => {
                    setActivePodcastLine(0);
                    setPodcastPlaying(false);
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>شروع مجدد</span>
                </Button>
              </div>
            </div>
          </div>

          {currentLine && (
            <div className="space-y-2.5">
              <p className="text-xs font-semibold text-muted-foreground">
                متن زمان‌بندی‌شده گفت‌وگو (برای پرش به هر بخش کلیک کنید)
              </p>
              <div className="space-y-2">
                {lines.map((line, idx) => {
                  const active = idx === activePodcastLine;
                  return (
                    <button
                      key={line.id}
                      type="button"
                      onClick={() => setActivePodcastLine(idx)}
                      className={`w-full rounded-xl border p-3.5 sm:p-4 text-right transition-colors cursor-pointer ${
                        active
                          ? "border-primary bg-primary/8"
                          : "border-border bg-card hover:bg-muted/50"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="font-semibold text-primary">
                          {line.speaker}
                        </span>
                        <span className="font-mono text-muted-foreground persian-nums">
                          {line.timestamp}
                        </span>
                      </div>
                      <p className="mt-1.5 text-sm leading-7 text-foreground">
                        {line.text}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      );
    }

    if (artifact.kind === "webpage" && artifact.webpage) {
      const wp = artifact.webpage;
      return (
        <div className="space-y-5">
          <div className="rounded-2xl border border-border overflow-hidden bg-background">
            <div className="flex items-center justify-between gap-2 border-b border-border bg-secondary/60 px-4 py-2.5 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5 font-medium text-foreground">
                <FileCode2 className="h-3.5 w-3.5 text-primary" />
                <span>پیش‌نمایش صفحه وب</span>
              </span>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  const safeTitle = escapeHtml(wp.htmlTitle);
                  const safeTagline = escapeHtml(wp.tagline);
                  const safeKpis = wp.kpis
                    .map((k) => `<li>${escapeHtml(k.label)}: <strong>${escapeHtml(k.value)}</strong></li>`)
                    .join("");
                  const safeSections = wp.sections
                    .map(
                      (s) =>
                        `<section><h2>${escapeHtml(s.heading)}</h2><p>${escapeHtml(s.body)}</p></section>`
                    )
                    .join("");
                  const html = `<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';"><title>${safeTitle}</title><style>body{font-family:system-ui,sans-serif;max-width:780px;margin:2rem auto;padding:0 1rem;line-height:1.8;color:#121b22;background:#f7f6f2;}p{white-space:pre-line;}section{background:#fff;border:1px solid #e2ddd2;border-radius:12px;padding:1.25rem;margin-top:1rem;}</style></head><body><h1>${safeTitle}</h1><p>${safeTagline}</p>${safeKpis ? `<ul>${safeKpis}</ul>` : ""}${safeSections}</body></html>`;
                  const blob = new Blob([html], { type: "text/html;charset=utf-8" });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "lenz-research-report.html";
                  a.click();
                  URL.revokeObjectURL(url);
                  toast.success("فایل HTML امن صفحه وب دانلود شد.");
                }}
              >
                <Download className="h-3.5 w-3.5" />
                <span>دریافت HTML</span>
              </Button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="space-y-1.5">
                <h3 className="text-lg sm:text-xl font-bold text-foreground">
                  {wp.htmlTitle}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  {wp.tagline}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                {wp.kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-xl border border-border bg-card p-3.5 persian-nums"
                  >
                    <p className="text-xs text-muted-foreground">{kpi.label}</p>
                    <p className="mt-1 text-lg font-bold text-primary">{kpi.value}</p>
                  </div>
                ))}
              </div>

              <div className="space-y-3">
                {wp.sections.map((sec) => (
                  <div
                    key={`${sec.heading}-${sec.body.slice(0, 40)}`}
                    className="rounded-xl border border-border bg-card p-4 space-y-1.5"
                  >
                    <h4 className="text-sm font-bold text-foreground">{sec.heading}</h4>
                    <p className="text-xs sm:text-sm leading-7 text-muted-foreground whitespace-pre-line">
                      {sec.body}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (artifact.kind === "infographic" && artifact.infographic) {
      const info = artifact.infographic;
      return (
        <div className="rounded-2xl border border-border bg-gradient-to-bl from-lapis/10 via-card to-accent/35 p-5 sm:p-6 space-y-5">
          <div className="space-y-1">
            <p className="text-xs font-semibold text-primary">اینفوگرافیک تصویری مستند</p>
            <h3 className="text-lg sm:text-xl font-bold text-foreground">
              {info.headline}
            </h3>
            <p className="text-xs text-muted-foreground">{info.subtitle}</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {info.points.map((pt) => (
              <div
                key={`${pt.metric}-${pt.title}`}
                className="rounded-xl border border-border bg-card p-4 space-y-1.5"
              >
                <span className="text-xs font-bold text-saffron">{pt.metric}</span>
                <p className="text-sm font-bold text-foreground">{pt.title}</p>
                <p className="text-xs leading-6 text-muted-foreground">{pt.detail}</p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    if (artifact.kind === "document" && artifact.documentOutput) {
      const docOut = artifact.documentOutput;
      return (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background/70 p-4">
            <div className="space-y-1 min-w-0">
              <p className="text-xs text-primary font-medium">{docOut.version}</p>
              <FilenameLabel
                title={docOut.fileName}
                className="text-sm font-bold text-foreground"
              />
            </div>
            <Button
              type="button"
              size="sm"
              onClick={async () => {
                try {
                  const blob = await buildDocxBlob(
                    artifact.title,
                    docOut.previewText.split(/\n{2,}/)
                  );
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = docOut.fileName.endsWith(".docx")
                    ? docOut.fileName
                    : `${docOut.fileName}.docx`;
                  a.click();
                  URL.revokeObjectURL(url);
                  toast.success("فایل استاندارد Word (DOCX) ذخیره شد.");
                } catch {
                  toast.error("تولید فایل Word با خطا مواجه شد.");
                }
              }}
            >
              <Download className="h-4 w-4" />
              <span>دانلود Word (DOCX)</span>
            </Button>
          </div>
          <pre className="whitespace-pre-wrap rounded-xl border border-border bg-background/60 p-5 font-sans text-sm leading-8 text-foreground">
            {docOut.previewText}
          </pre>
        </div>
      );
    }

    if (artifact.kind === "flashcards" && artifact.flashcards) {
      const cards = artifact.flashcards;
      const card = cards[flashcardIndex] ?? cards[0];
      const masteredCount = cards.filter((c) => masteredIds[c.id]).length;
      if (!card) return null;

      return (
        <div className="space-y-5">
          <div className="flex items-center justify-between text-xs text-muted-foreground persian-nums">
            <span>
              کارت {toPersianDigits(flashcardIndex + 1)} از{" "}
              {toPersianDigits(cards.length)}
            </span>
            <span>
              مسلط‌شده: {toPersianDigits(masteredCount)} از{" "}
              {toPersianDigits(cards.length)}
            </span>
          </div>

          <motion.button
            key={`${card.id}-${isFlipped ? "back" : "front"}`}
            initial={{ opacity: 0.7, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.18 }}
            type="button"
            onClick={() => setIsFlipped((f) => !f)}
            className={`flex min-h-[200px] sm:min-h-[220px] w-full flex-col justify-between rounded-2xl border p-5 sm:p-7 text-right transition-colors cursor-pointer ${
              isFlipped
                ? "border-primary bg-primary/8"
                : "border-border bg-background/70 hover:border-primary/40"
            }`}
          >
            <span className="text-xs font-semibold text-primary">
              {isFlipped ? "پاسخ مستند" : "پرسش مرور · برای مشاهده پاسخ کلیک کنید"}
            </span>
            <p className="my-4 text-sm sm:text-lg font-medium leading-8 sm:leading-9 text-foreground">
              {isFlipped ? card.back : card.front}
            </p>
            <span className="text-xs text-muted-foreground">
              {card.sourceTitle && (
                <>
                  منبع: <FilenameLabel title={card.sourceTitle} showExtension={false} />
                </>
              )}
            </span>
          </motion.button>

          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10"
                disabled={flashcardIndex === 0}
                onClick={() => {
                  setFlashcardIndex((i) => Math.max(0, i - 1));
                  setIsFlipped(false);
                }}
              >
                <ChevronRight className="h-4 w-4" />
                <span>قبلی</span>
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10"
                disabled={flashcardIndex >= cards.length - 1}
                onClick={() => {
                  setFlashcardIndex((i) => Math.min(cards.length - 1, i + 1));
                  setIsFlipped(false);
                }}
              >
                <span>بعدی</span>
                <ChevronLeft className="h-4 w-4" />
              </Button>
            </div>

            <Button
              type="button"
              variant={masteredIds[card.id] ? "secondary" : "default"}
              size="sm"
              className="min-h-10"
              onClick={() =>
                setMasteredIds((prev) => ({
                  ...prev,
                  [card.id]: !prev[card.id],
                }))
              }
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>
                {masteredIds[card.id] ? "یادگرفته‌شده" : "یاد گرفتم"}
              </span>
            </Button>
          </div>
        </div>
      );
    }

    if (artifact.kind === "quiz" && artifact.quiz) {
      const questions = artifact.quiz;
      const answeredCount = questions.filter(
        (q) => quizAnswers[q.id] !== undefined
      ).length;
      const correctCount = questions.filter(
        (q) => quizAnswers[q.id] === q.correctIndex
      ).length;

      return (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground persian-nums">
            <span>
              پاسخ‌داده‌شده: {toPersianDigits(answeredCount)} از{" "}
              {toPersianDigits(questions.length)} · صحیح:{" "}
              {toPersianDigits(correctCount)}
            </span>
            {answeredCount > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setQuizAnswers({})}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>آزمون مجدد</span>
              </Button>
            )}
          </div>

          <div className="space-y-4">
            {questions.map((q, qIdx) => {
              const picked = quizAnswers[q.id];
              return (
                <div
                  key={q.id}
                  className="rounded-xl border border-border bg-background/60 p-4 sm:p-5 space-y-3"
                >
                  <p className="text-sm font-semibold text-foreground leading-7">
                    {toPersianDigits(qIdx + 1)}. {q.question}
                  </p>
                  <div className="space-y-2">
                    {q.options.map((opt, oIdx) => {
                      const isPicked = picked === oIdx;
                      const isCorrect = oIdx === q.correctIndex;
                      let stateClass =
                        "border-border bg-card hover:bg-muted/60 text-foreground";
                      if (picked !== undefined) {
                        if (isCorrect) {
                          stateClass =
                            "border-emerald-600/60 bg-emerald-500/10 text-foreground";
                        } else if (isPicked) {
                          stateClass =
                            "border-destructive/60 bg-destructive/10 text-foreground";
                        }
                      }
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() =>
                            setQuizAnswers((prev) => ({ ...prev, [q.id]: oIdx }))
                          }
                          className={`w-full rounded-lg border px-3.5 py-2.5 text-right text-xs leading-6 transition-colors cursor-pointer min-h-11 ${stateClass}`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  {picked !== undefined && (
                    <p className="text-xs leading-6 text-muted-foreground pt-1">
                      <strong className="text-foreground">
                        {picked === q.correctIndex ? "پاسخ صحیح: " : "توضیح مستند: "}
                      </strong>
                      {q.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      );
    }

    if (artifact.kind === "slides" && artifact.slides) {
      const slides = artifact.slides;
      const slide = slides[slideIndex] ?? slides[0];
      if (!slide) return null;

      return (
        <div className="space-y-4">
          <div className="rounded-2xl border border-border bg-gradient-to-bl from-lapis via-[#12263A] to-[#0D1C29] p-5 sm:p-8 text-white min-h-[240px] sm:min-h-[280px] flex flex-col justify-between">
            <div className="space-y-1.5">
              <p className="text-xs text-[#8BE2E0]">{slide.subtitle}</p>
              <h3 className="text-xl sm:text-2xl font-bold leading-snug">
                {slide.title}
              </h3>
            </div>
            <ul className="my-5 space-y-2 text-xs sm:text-sm leading-7 text-white/90">
              {slide.bullets.map((bullet, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <span className="mt-2.5 h-1.5 w-1.5 rounded-full bg-[#E5A93C] shrink-0" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
            {slide.takeaway && (
              <p className="border-t border-white/15 pt-3 text-xs text-white/80">
                پیام کلیدی: {slide.takeaway}
              </p>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10"
              disabled={slideIndex === 0}
              onClick={() => setSlideIndex((i) => Math.max(0, i - 1))}
            >
              <ChevronRight className="h-4 w-4" />
              <span>قبلی</span>
            </Button>
            <span className="text-xs text-muted-foreground persian-nums">
              اسلاید {toPersianDigits(slideIndex + 1)} از{" "}
              {toPersianDigits(slides.length)}
            </span>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10"
              disabled={slideIndex >= slides.length - 1}
              onClick={() =>
                setSlideIndex((i) => Math.min(slides.length - 1, i + 1))
              }
            >
              <span>بعدی</span>
              <ChevronLeft className="h-4 w-4" />
            </Button>
          </div>
        </div>
      );
    }

    if (artifact.kind === "summary" && artifact.brief) {
      const fullText = artifact.brief.sections
        .map((s) => `${s.heading}\n${s.body}`)
        .join("\n\n");
      return (
        <div className="space-y-4">
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                void navigator.clipboard?.writeText(fullText);
                toast.success("متن خلاصه مدیریتی در حافظه کپی شد.");
              }}
            >
              <Copy className="h-3.5 w-3.5" />
              <span>کپی متن گزارش</span>
            </Button>
          </div>
          <div className="space-y-4">
            {artifact.brief.sections.map((sec, i) => (
              <div
                key={i}
                className="rounded-xl border border-border bg-background/60 p-4 sm:p-5 space-y-2"
              >
                <h3 className="text-sm font-bold text-foreground">
                  {sec.heading}
                </h3>
                <p className="text-sm leading-7 text-foreground/85 whitespace-pre-line">
                  {sec.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      );
    }

    return (
      <p className="py-12 text-center text-sm text-muted-foreground">
        این خروجی محتوای قابل نمایش ندارد. آن را بازتولید کنید.
      </p>
    );
  };

  return (
    <div className="flex flex-col lg:h-full lg:min-h-0 gap-4 lg:gap-5">
      {/* Header Card */}
      <div className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div>
            <h1 className="text-base sm:text-lg font-bold text-foreground">
              کارگاه تولید خروجی‌های تعاملی (Studio)
            </h1>
            <p className="text-xs text-muted-foreground mt-1 persian-nums leading-relaxed">
              تبدیل مستقیم {toPersianDigits(scopedReadyCount)} منبع فعال
              {workspaceReadyCount !== undefined && (
                <>
                  {" "}
                  ({toPersianDigits(workspaceReadyCount)} سند فضای کاری
                  {globalLibraryEnabled
                    ? ` · ${toPersianDigits(globalReadyCount)} سند مخزن سراسری`
                    : " · مخزن سراسری غیرفعال"}
                  )
                </>
              )}{" "}
              به نقشه ذهنی، پادکست فارسی، صفحه وب، اینفوگرافیک، سند اداری،
              فلش‌کارت، آزمون و اسلاید
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {onToggleWorkspaceGlobalLibrary && (
              <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer whitespace-nowrap">
                <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>مخزن سراسری</span>
                <Switch
                  checked={globalLibraryEnabled}
                  onCheckedChange={(checked) =>
                    onToggleWorkspaceGlobalLibrary(checked)
                  }
                  aria-label="استفاده از مخزن سراسری در کارگاه تولید"
                />
              </label>
            )}
            <Button
              type="button"
              className="min-h-11 sm:min-h-10 shrink-0"
              onClick={() => setGenerateOpen(true)}
            >
              <Plus className="h-4 w-4" />
              <span>تولید خروجی جدید</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Mobile & Tablet Horizontal Compact Artifact Selector (< lg) */}
      {artifacts.length > 0 && (
        <div className="flex lg:hidden items-center gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
          {artifacts.map((art) => {
            const meta = ARTIFACT_META[art.kind];
            const Icon = meta.icon;
            const isSelected = activeArtifact?.id === art.id;
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => handleSelectArtifact(art)}
                className={`snap-start inline-flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-right transition-all active:scale-[0.98] whitespace-nowrap shrink-0 cursor-pointer min-h-11 ${
                  isSelected
                    ? "border-primary bg-primary/10 text-foreground font-semibold"
                    : "border-border bg-card text-foreground/80"
                }`}
              >
                <Icon className="h-4 w-4 text-primary shrink-0" />
                <span className="text-xs max-w-[170px] truncate">{art.title}</span>
              </button>
            );
          })}
        </div>
      )}

      {/* Gallery List (lg+) + Interactive Viewer */}
      <div className="grid flex-1 lg:min-h-0 grid-cols-1 lg:grid-cols-12 gap-4 lg:gap-5">
        <aside className="hidden lg:flex lg:col-span-4 min-h-0 flex-col rounded-2xl border border-border bg-card overflow-hidden">
          <div className="shrink-0 border-b border-border px-4 py-3 text-xs font-semibold text-muted-foreground persian-nums">
            خروجی‌های ساخته‌شده ({toPersianDigits(artifacts.length)})
          </div>
          <ScrollArea className="flex-1 min-h-0">
            <div className="p-3 space-y-2">
              {artifacts.map((art) => {
                const meta = ARTIFACT_META[art.kind];
                const Icon = meta.icon;
                const isSelected = activeArtifact?.id === art.id;
                return (
                  <button
                    key={art.id}
                    type="button"
                    onClick={() => handleSelectArtifact(art)}
                    className={`w-full rounded-xl border p-3.5 text-right transition-colors cursor-pointer ${
                      isSelected
                        ? "border-primary bg-primary/8"
                        : "border-transparent bg-background/60 hover:bg-muted/60"
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="mt-0.5 rounded-lg bg-secondary p-2 text-primary shrink-0">
                        <Icon className="h-4 w-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-foreground line-clamp-1">
                          {art.title}
                        </p>
                        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground persian-nums">
                          <span>{meta.label}</span>
                          <span aria-hidden="true">·</span>
                          <span>{toPersianDigits(art.sourceCount)} منبع</span>
                          <span aria-hidden="true">·</span>
                          <span>{formatPersianTimestamp(art.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </ScrollArea>
        </aside>

        <section className="lg:col-span-8 flex lg:min-h-0 flex-col rounded-2xl border border-border bg-card overflow-hidden">
          {activeArtifact ? (
            <ScrollArea className="h-full">
              <div className="p-4 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <p className="text-xs font-medium text-primary">
                      {ARTIFACT_META[activeArtifact.kind].label} · مستند بر{" "}
                      {toPersianDigits(activeArtifact.sourceCount)} منبع
                    </p>
                    <h2 className="text-lg sm:text-xl font-bold text-foreground">
                      {activeArtifact.title}
                    </h2>
                    <p
                      role={activeArtifact.fallbackUsed ? "alert" : undefined}
                      className={`text-xs sm:text-sm ${
                        activeArtifact.fallbackUsed ? "font-medium text-destructive" : "text-muted-foreground"
                      }`}
                    >
                      {activeArtifact.summary}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      disabled={isGenerating}
                      onClick={async () => {
                        const regenerated = await onRegenerateArtifact(activeArtifact);
                        if (regenerated) handleSelectArtifact(regenerated);
                      }}
                    >
                      {isGenerating ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RefreshCw className="h-3.5 w-3.5" />
                      )}
                      <span>بازتولید</span>
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="تغییر عنوان خروجی"
                      onClick={() => {
                        setRenameTarget(activeArtifact);
                        setRenameValue(activeArtifact.title);
                      }}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label="حذف خروجی"
                      onClick={() => onDeleteArtifact(activeArtifact.id)}
                      className="text-muted-foreground hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <Separator />

                {renderViewer(activeArtifact)}
              </div>
            </ScrollArea>
          ) : (
            <div className="flex h-full min-h-[240px] flex-col items-center justify-center gap-3 p-8 text-center">
              <p className="text-sm font-medium text-foreground">
                هنوز خروجی در این فضای کاری ساخته نشده است
              </p>
              <Button type="button" size="sm" onClick={() => setGenerateOpen(true)}>
                <Plus className="h-4 w-4" />
                <span>ساخت نخستین خروجی</span>
              </Button>
            </div>
          )}
        </section>
      </div>

      {/* Generate New Artifact Dialog */}
      <Dialog open={generateOpen} onOpenChange={setGenerateOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>تولید خروجی جدید از اسناد فعال</DialogTitle>
            <DialogDescription>
              قالب مورد نظر را انتخاب کنید تا از {toPersianDigits(scopedReadyCount)}{" "}
              سند فعال در دامنه پژوهش ساخته شود.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {(Object.keys(ARTIFACT_META) as ArtifactKind[]).map((kind) => {
                const meta = ARTIFACT_META[kind];
                const Icon = meta.icon;
                const active = newKind === kind;
                return (
                  <button
                    key={kind}
                    type="button"
                    onClick={() => setNewKind(kind)}
                    className={`rounded-xl border p-3 text-right transition-colors cursor-pointer ${
                      active
                        ? "border-primary bg-primary/8"
                        : "border-border bg-background hover:bg-muted/60"
                    }`}
                  >
                    <Icon className="h-4 w-4 text-primary" />
                    <p className="mt-2 text-xs font-semibold text-foreground">
                      {meta.label}
                    </p>
                    <p className="mt-0.5 text-[11px] text-muted-foreground line-clamp-2">
                      {meta.description}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="artifact-title-input" className="text-xs font-medium text-foreground">
                عنوان خروجی (اختیاری)
              </label>
              <Input
                id="artifact-title-input"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder={
                  domainProfile?.uiLabels.studioPlaceholder ||
                  `مثلاً: ${ARTIFACT_META[newKind].label} فضای کاری`
                }
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setGenerateOpen(false)}>
                انصراف
              </Button>
              <Button type="submit" disabled={isGenerating}>
                {isGenerating && <Loader2 className="h-4 w-4 animate-spin" />}
                <span>تولید خروجی</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Rename Artifact Dialog */}
      <Dialog
        open={renameTarget !== null}
        onOpenChange={(open) => !open && setRenameTarget(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>تغییر نام خروجی</DialogTitle>
          </DialogHeader>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (renameTarget && renameValue.trim()) {
                onRenameArtifact(renameTarget.id, renameValue.trim());
                setRenameTarget(null);
              }
            }}
            className="space-y-4"
          >
            <Input
              value={renameValue}
              onChange={(e) => setRenameValue(e.target.value)}
              placeholder="عنوان تازه خروجی…"
            />
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setRenameTarget(null)}>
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
