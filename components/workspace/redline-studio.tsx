"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  Check,
  CheckCheck,
  ClipboardCheck,
  Copy,
  Download,
  FileDiff,
  Globe,
  Loader2,
  PackagePlus,
  Play,
  RotateCcw,
  Settings2,
  ShieldAlert,
  X,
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
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { FilenameLabel } from "@/components/workspace/filename-label";
import { buildDocxBlob, buildXlsxBlob } from "@/lib/export-builders";
import {
  compileCleanDocument,
  toPersianDigits,
} from "@/lib/research-engine";
import { escapeCsvCell } from "@/lib/security";
import type {
  DomainProfileConfig,
  JobPack,
  QuestionnaireRow,
  RedlineClause,
  RedlineDecision,
  SourceDocument,
} from "@/lib/types";

interface RedlineStudioProps {
  clauses: RedlineClause[];
  onDecideClause: (clauseId: string, decision: RedlineDecision) => void;
  onResetAll: () => void;
  documents?: SourceDocument[];
  onAnalyzeRedline?: (docId: string, playbook: string) => Promise<void>;
  isAnalyzingRedline?: boolean;
  questionnaireRows: QuestionnaireRow[];
  onRunQuestionnaire: () => Promise<void>;
  isRunningQuestionnaire: boolean;
  onToggleConfirmRow: (rowId: string) => void;
  onConfirmAllSuggestions: () => void;
  jobPacks: JobPack[];
  onImportJobPack: (file: File) => Promise<{ ok: boolean; message: string }>;
  scopedReadyCount?: number;
  globalReadyCount?: number;
  globalLibraryEnabled?: boolean;
  onToggleWorkspaceGlobalLibrary?: (enabled: boolean) => void;
  domainProfile?: DomainProfileConfig;
}

const DECISION_LABELS: Record<RedlineDecision, string> = {
  pending: "در انتظار بررسی",
  accepted: "تأیید شده",
  rejected: "رد شده (متن اصلی)",
};

export const RedlineStudio = React.memo(function RedlineStudio({
  clauses,
  onDecideClause,
  onResetAll,
  documents = [],
  onAnalyzeRedline,
  isAnalyzingRedline = false,
  questionnaireRows,
  onRunQuestionnaire,
  isRunningQuestionnaire,
  onToggleConfirmRow,
  onConfirmAllSuggestions,
  jobPacks,
  onImportJobPack,
  scopedReadyCount,
  globalReadyCount = 0,
  globalLibraryEnabled = true,
  onToggleWorkspaceGlobalLibrary,
  domainProfile,
}: RedlineStudioProps) {
  const reviewTabTitle = domainProfile?.uiLabels.reviewTabTitle || "بازبینی تخصصی سند";
  const checklistTabTitle = domainProfile?.uiLabels.checklistTabTitle || "چک‌لیست انطباق و ممیزی";
  const reviewButtonLabel = domainProfile?.uiLabels.reviewButtonLabel || "تحلیل و بازبینی سند";
  const checklistExportBase =
    domainProfile?.uiLabels.checklistExportFilename || "domain-checklist-filled";
  const reviewDocLabel = domainProfile?.uiLabels.reviewDocumentLabel || "سند منتخب برای بازبینی";
  const [activeTab, setActiveTab] = useState("redline");
  const [showCleanPreview, setShowCleanPreview] = useState(false);
  const [qFilter, setQFilter] = useState<"all" | "confirmed" | "review">("all");
  const [jobSettingsOpen, setJobSettingsOpen] = useState(false);
  const [checkerModel, setCheckerModel] = useState("Qwen3 8B (بازبین محلی)");
  const readyDocs = useMemo(
    () => documents.filter((d) => d.status === "ready" && !d.deletedAt),
    [documents]
  );
  const [selectedDocId, setSelectedDocId] = useState<string>(readyDocs[0]?.id ?? "");
  const [playbookHint, setPlaybookHint] = useState("");
  const packInputRef = useRef<HTMLInputElement | null>(null);

  const activeDocForRedline = useMemo(
    () => readyDocs.find((d) => d.id === selectedDocId) ?? readyDocs[0] ?? null,
    [readyDocs, selectedDocId]
  );

  const redlineStats = useMemo(() => {
    const pending = clauses.filter((c) => c.decision === "pending").length;
    const accepted = clauses.filter((c) => c.decision === "accepted").length;
    const rejected = clauses.filter((c) => c.decision === "rejected").length;
    return { total: clauses.length, pending, accepted, rejected };
  }, [clauses]);

  const qStats = useMemo(() => {
    const total = questionnaireRows.length;
    const confirmed = questionnaireRows.filter((r) => r.confirmed).length;
    const review = questionnaireRows.filter((r) => r.needsReview).length;
    const suggestions = questionnaireRows.filter(
      (r) => !r.confirmed && !r.needsReview
    ).length;
    return { total, confirmed, review, suggestions };
  }, [questionnaireRows]);

  const filteredQRows = useMemo(() => {
    if (qFilter === "confirmed") return questionnaireRows.filter((r) => r.confirmed);
    if (qFilter === "review") return questionnaireRows.filter((r) => r.needsReview);
    return questionnaireRows;
  }, [questionnaireRows, qFilter]);

  const compiledText = useMemo(() => compileCleanDocument(clauses), [clauses]);

  const handleDownloadCopy = async () => {
    try {
      const docTitle = activeDocForRedline?.title
        ? `${activeDocForRedline.title.replace(/\.[^.]+$/, "")} (نسخه اصلاحی)`
        : "نسخه اصلاح‌شده قرارداد";
      const blob = await buildDocxBlob(docTitle, compiledText.split(/\n{2,}/));
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${docTitle.replace(/[\\/:*?"<>|]+/g, "-")}.docx`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success("نسخه Word (DOCX) اصلاح‌شده با حفظ فایل اصلی ذخیره شد.");
    } catch {
      toast.error("تولید فایل Word اصلاح‌شده ناموفق بود.");
    }
  };

  const handleExportQuestionnaireXlsx = async () => {
    try {
      const headers = ["ردیف", "حوزه", "پرسش", "پاسخ", "توضیح", "منبع", "وضعیت"];
      const rows = questionnaireRows.map((r) => [
        r.rowNumber,
        r.category,
        r.question,
        r.answer,
        r.detail,
        r.sourceTitle,
        r.confirmed ? "تأییدشده" : "پیشنهادی",
      ]);
      const blob = await buildXlsxBlob(checklistTabTitle, headers, rows);
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `${checklistExportBase}.xlsx`;
      link.click();
      URL.revokeObjectURL(url);
      toast.success(`فایل استاندارد Excel (XLSX) «${checklistTabTitle}» ذخیره شد.`);
    } catch {
      toast.error("ساخت فایل Excel ناموفق بود.");
    }
  };

  const handleExportQuestionnaireCsv = () => {
    const header = "ردیف,حوزه,پرسش,پاسخ,توضیح,منبع,وضعیت\n";
    const body = questionnaireRows
      .map((r) =>
        [
          escapeCsvCell(r.rowNumber),
          escapeCsvCell(r.category),
          escapeCsvCell(r.question),
          escapeCsvCell(r.answer),
          escapeCsvCell(r.detail),
          escapeCsvCell(r.sourceTitle),
          escapeCsvCell(r.confirmed ? "تأییدشده" : "پیشنهادی"),
        ].join(",")
      )
      .join("\n");
    const blob = new Blob(["\uFEFF" + header + body], {
      type: "text/csv;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${checklistExportBase}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    toast.success(`فایل CSV «${checklistTabTitle}» ذخیره شد.`);
  };

  return (
    <div className="flex flex-col lg:h-full lg:min-h-0 gap-4 lg:gap-5">
      {/* Top Jobs Header & Pack Management */}
      <div className="flex flex-col gap-3.5 rounded-2xl border border-border bg-card p-4 sm:p-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5">
          <div>
            <p className="text-xs font-medium text-primary">
              بسته‌های وظایف خودکار · {domainProfile?.name || "پردازش غیرمخرب روی نسخه کپی"}
            </p>
            <h1 className="text-base sm:text-lg font-bold text-foreground mt-0.5">
              {domainProfile?.uiLabels.reviewNavTitle || "وظایف خودکار و اتاق بازبینی اسناد"}
            </h1>
            <p className="text-xs text-muted-foreground mt-1 leading-relaxed persian-nums">
              اجرای {reviewTabTitle} و تکمیل {checklistTabTitle} مستقیماً بر پایه{" "}
              {scopedReadyCount !== undefined
                ? `${toPersianDigits(scopedReadyCount)} منبع فعال (${
                    globalLibraryEnabled
                      ? `شامل ${toPersianDigits(globalReadyCount)} سند مخزن سراسری`
                      : "مخزن سراسری غیرفعال"
                  })`
                : "اسناد مخزن محلی شما"}
              .
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {onToggleWorkspaceGlobalLibrary && (
              <label className="inline-flex items-center gap-2 text-xs text-muted-foreground cursor-pointer whitespace-nowrap pl-1">
                <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
                <span>مخزن سراسری</span>
                <Switch
                  checked={globalLibraryEnabled}
                  onCheckedChange={(checked) =>
                    onToggleWorkspaceGlobalLibrary(checked)
                  }
                  aria-label="استفاده از مخزن سراسری در وظایف و پرسش‌نامه"
                />
              </label>
            )}
            <input
              ref={packInputRef}
              type="file"
              accept=".zip"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const res = await onImportJobPack(file);
                  if (res.ok) {
                    toast.success(res.message);
                  } else {
                    toast.error(res.message);
                  }
                  e.target.value = "";
                }
              }}
            />
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10"
              onClick={() => packInputRef.current?.click()}
            >
              <PackagePlus className="h-4 w-4" />
              <span>نصب بسته (ZIP)</span>
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="min-h-10"
              onClick={() => setJobSettingsOpen(true)}
            >
              <Settings2 className="h-4 w-4" />
              <span>تنظیمات بسته‌ها</span>
            </Button>
          </div>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full sm:w-auto sm:inline-grid grid-cols-2">
            <TabsTrigger value="redline" className="min-h-10 px-2 sm:px-3">
              <FileDiff className="h-3.5 w-3.5 shrink-0" />
              <span>{reviewTabTitle}</span>
            </TabsTrigger>
            <TabsTrigger value="questionnaire" className="min-h-10 px-2 sm:px-3">
              <ClipboardCheck className="h-3.5 w-3.5 shrink-0" />
              <span>{checklistTabTitle}</span>
            </TabsTrigger>
          </TabsList>
        </Tabs>

        {domainProfile?.safetyNotice && (
          <div className="flex items-start gap-2 rounded-xl border border-saffron/35 bg-accent/50 px-3 py-2 text-[11.5px] text-foreground">
            <ShieldAlert className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <p className="leading-relaxed">{domainProfile.safetyNotice}</p>
          </div>
        )}
      </div>

      {/* Tab 1: Domain Document Review (word-clauses/1) */}
      {activeTab === "redline" && (
        <div className="flex flex-col flex-1 lg:min-h-0 gap-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="min-w-0 flex-1 space-y-2">
                <FilenameLabel
                  title={activeDocForRedline?.title ?? reviewDocLabel}
                  className="text-sm font-bold text-foreground"
                />
                {readyDocs.length > 0 && onAnalyzeRedline && (
                  <div className="flex flex-wrap items-center gap-2">
                    <select
                      aria-label={reviewDocLabel}
                      value={activeDocForRedline?.id ?? ""}
                      onChange={(e) => setSelectedDocId(e.target.value)}
                      className="h-9 max-w-[260px] rounded-lg border border-border bg-background px-2.5 text-xs text-foreground"
                    >
                      {readyDocs.map((doc) => (
                        <option key={doc.id} value={doc.id}>
                          {doc.title}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={playbookHint}
                      onChange={(e) => setPlaybookHint(e.target.value)}
                      placeholder={`معیارهای ${reviewTabTitle} (اختیاری)…`}
                      className="h-9 min-w-[180px] flex-1 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground"
                    />
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      className="min-h-9"
                      disabled={isAnalyzingRedline || !activeDocForRedline}
                      onClick={() => {
                        if (activeDocForRedline) {
                          void onAnalyzeRedline(activeDocForRedline.id, playbookHint);
                        }
                      }}
                    >
                      {isAnalyzingRedline ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Play className="h-3.5 w-3.5" />
                      )}
                      <span>{reviewButtonLabel}</span>
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-9"
                  onClick={() => setShowCleanPreview((v) => !v)}
                >
                  <FileDiff className="h-4 w-4" />
                  <span>
                    {showCleanPreview ? "نمای ردیابی" : "پیش‌نمایش نسخه پاک"}
                  </span>
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-9"
                  onClick={() => {
                    onResetAll();
                    toast.info("وضعیت تمام بندها بازنشانی شد.");
                  }}
                >
                  <RotateCcw className="h-4 w-4" />
                  <span>بازنشانی</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="min-h-9"
                  onClick={() => void handleDownloadCopy()}
                >
                  <Download className="h-4 w-4" />
                  <span>دریافت Word (DOCX)</span>
                </Button>
              </div>
            </div>

            <Separator />

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-sm persian-nums">
              <div>
                <p className="text-xs text-muted-foreground">کل بندهای پیشنهادی</p>
                <p className="mt-0.5 text-lg font-bold text-foreground">
                  {toPersianDigits(redlineStats.total)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">در انتظار تصمیم</p>
                <p className="mt-0.5 text-lg font-bold text-saffron">
                  {toPersianDigits(redlineStats.pending)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">تأییدشده</p>
                <p className="mt-0.5 text-lg font-bold text-emerald-700 dark:text-emerald-400">
                  {toPersianDigits(redlineStats.accepted)}
                </p>
              </div>
              <div>
                <p className="text-xs text-muted-foreground">حفظ‌شده (اصلی)</p>
                <p className="mt-0.5 text-lg font-bold text-muted-foreground">
                  {toPersianDigits(redlineStats.rejected)}
                </p>
              </div>
            </div>
          </div>

          <ScrollArea className="flex-1 lg:min-h-0 rounded-2xl border border-border bg-card">
            <div className="p-4 sm:p-6">
              {clauses.length === 0 ? (
                <div className="py-12 text-center text-sm text-muted-foreground">
                  در این فضای کاری بند قراردادی برای بازبینی ثبت نشده است.
                </div>
              ) : showCleanPreview ? (
                <div className="mx-auto max-w-3xl space-y-4">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-sm sm:text-base font-bold text-foreground">
                      پیش‌نمایش متن نهایی ترکیب‌شده
                    </h2>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        void navigator.clipboard?.writeText(compiledText);
                        toast.success("متن نسخه پاک کپی شد.");
                      }}
                    >
                      <Copy className="h-3.5 w-3.5" />
                      <span>کپی متن</span>
                    </Button>
                  </div>
                  <pre className="whitespace-pre-wrap rounded-xl border border-border bg-background/70 p-4 sm:p-6 font-sans text-sm leading-8 text-foreground">
                    {compiledText}
                  </pre>
                </div>
              ) : (
                <div className="mx-auto max-w-4xl space-y-4 sm:space-y-5">
                  {clauses.map((clause) => (
                    <article
                      key={clause.id}
                      className="rounded-xl border border-border bg-background/60 p-4 sm:p-5 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                            <span className="font-semibold text-primary">
                              ماده {clause.clauseNumber}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span>ریسک: {clause.riskLevel}</span>
                            <span aria-hidden="true">·</span>
                            <span>{clause.playbookRef}</span>
                            <span aria-hidden="true">·</span>
                            <span
                              className={
                                clause.decision === "accepted"
                                  ? "font-semibold text-emerald-700 dark:text-emerald-400"
                                  : clause.decision === "rejected"
                                    ? "font-semibold text-muted-foreground"
                                    : "font-semibold text-saffron"
                              }
                            >
                              {DECISION_LABELS[clause.decision]}
                            </span>
                          </div>
                          <h2 className="mt-1 text-sm sm:text-base font-bold text-foreground">
                            {clause.heading}
                          </h2>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <Button
                            type="button"
                            size="sm"
                            className="min-h-9"
                            variant={
                              clause.decision === "accepted" ? "default" : "outline"
                            }
                            onClick={() => {
                              onDecideClause(clause.id, "accepted");
                              toast.success(`اصلاح ماده ${clause.clauseNumber} تأیید شد.`);
                            }}
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>تأیید اصلاح</span>
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            className="min-h-9"
                            variant={
                              clause.decision === "rejected" ? "secondary" : "outline"
                            }
                            onClick={() => {
                              onDecideClause(clause.id, "rejected");
                              toast.info(`متن اصلی ماده ${clause.clauseNumber} حفظ شد.`);
                            }}
                          >
                            <X className="h-3.5 w-3.5" />
                            <span>حفظ اصلی</span>
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        <div className="rounded-lg border border-destructive/25 bg-destructive/5 p-3.5 space-y-1.5">
                          <p className="text-xs font-semibold text-destructive">
                            متن فعلی سند
                          </p>
                          <p
                            className={`text-sm leading-7 text-foreground/85 ${
                              clause.decision === "accepted"
                                ? "line-through opacity-65"
                                : ""
                            }`}
                          >
                            {clause.originalText}
                          </p>
                        </div>

                        <div className="rounded-lg border border-primary/30 bg-primary/6 p-3.5 space-y-1.5">
                          <p className="text-xs font-semibold text-primary">
                            پیشنهاد اصلاحی مستند
                          </p>
                          <p className="text-sm leading-7 text-foreground">
                            {clause.proposedText}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-1 text-xs">
                        <div className="rounded-lg bg-card border border-border/70 p-3 text-muted-foreground leading-relaxed">
                          <strong className="text-foreground">حاشیه طرف مقابل: </strong>
                          {clause.comment}
                        </div>
                        <div className="rounded-lg bg-accent/55 border border-saffron/25 p-3 text-foreground/90 leading-relaxed">
                          <strong className="text-saffron">یادداشت داخلی (محرمانه): </strong>
                          {clause.internalNote}
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>
        </div>
      )}

      {/* Tab 2: Security Questionnaire (workbook-rows/1) */}
      {activeTab === "questionnaire" && (
        <div className="flex flex-col flex-1 lg:min-h-0 gap-4">
          <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="text-sm sm:text-base font-bold text-foreground">
                  پرسش‌نامه ارزیابی امنیت و حریم خصوصی تأمین‌کنندگان (Excel)
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5 persian-nums">
                  {toPersianDigits(qStats.confirmed)} تأییدشده ·{" "}
                  {toPersianDigits(qStats.suggestions)} پیشنهادی آماده تأیید ·{" "}
                  {toPersianDigits(qStats.review)} نیازمند بررسی انسانی
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="min-h-10 sm:min-h-9"
                  disabled={isRunningQuestionnaire}
                  onClick={async () => {
                    await onRunQuestionnaire();
                    toast.success("پرسش‌نامه بر پایه اسناد فعال مجدداً استخراج شد.");
                  }}
                >
                  {isRunningQuestionnaire ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Play className="h-3.5 w-3.5" />
                  )}
                  <span>اجرای مجدد روی اسناد</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  className="min-h-10 sm:min-h-9"
                  onClick={() => {
                    onConfirmAllSuggestions();
                    toast.success("تمام پاسخ‌های پیشنهادی معتبر یکجا تأیید شدند.");
                  }}
                >
                  <CheckCheck className="h-4 w-4" />
                  <span>تأیید یکجای پیشنهادها</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  className="min-h-10 sm:min-h-9"
                  onClick={() => void handleExportQuestionnaireXlsx()}
                >
                  <Download className="h-4 w-4" />
                  <span>خروجی Excel (XLSX)</span>
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant="ghost"
                  className="min-h-10 sm:min-h-9"
                  onClick={handleExportQuestionnaireCsv}
                >
                  <span>CSV</span>
                </Button>
              </div>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {(
                [
                  { id: "all", label: `همه (${toPersianDigits(qStats.total)})` },
                  { id: "confirmed", label: `تأییدشده (${toPersianDigits(qStats.confirmed)})` },
                  { id: "review", label: `نیاز به بررسی (${toPersianDigits(qStats.review)})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setQFilter(f.id)}
                  className={`min-h-11 sm:min-h-9 rounded-xl px-3.5 py-2 text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer persian-nums active:scale-[0.98] transition-colors ${
                    qFilter === f.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-secondary/75 text-foreground/80 hover:bg-secondary"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          <ScrollArea className="flex-1 lg:min-h-0 rounded-2xl border border-border bg-card">
            <div className="p-4 sm:p-6 space-y-4">
              {filteredQRows.length === 0 ? (
                <div className="py-12 text-center text-sm text-muted-foreground">
                  ردیفی با این فیلتر در پرسش‌نامه وجود ندارد.
                </div>
              ) : (
                filteredQRows.map((row) => (
                  <article
                    key={row.id}
                    className="rounded-xl border border-border bg-background/60 p-4 sm:p-5 space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground persian-nums">
                          <span className="font-semibold text-primary">
                            ردیف {toPersianDigits(row.rowNumber)}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{row.category}</span>
                          <span aria-hidden="true">·</span>
                          <span>اطمینان: {row.confidence}</span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              row.confirmed
                                ? "font-semibold text-emerald-700 dark:text-emerald-400"
                                : row.needsReview
                                  ? "font-semibold text-destructive"
                                  : "font-semibold text-saffron"
                            }
                          >
                            {row.confirmed
                              ? "تأییدشده"
                              : row.needsReview
                                ? "نیاز به بررسی"
                                : "پیشنهادی"}
                          </span>
                        </div>
                        <h3 className="text-sm sm:text-base font-bold text-foreground">
                          {row.question}
                        </h3>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <span className="rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-bold text-foreground">
                          پاسخ: {row.answer}
                        </span>
                        <Button
                          type="button"
                          size="sm"
                          variant={row.confirmed ? "secondary" : "default"}
                          className="min-h-9"
                          onClick={() => onToggleConfirmRow(row.id)}
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>{row.confirmed ? "لغو تأیید" : "تأیید پاسخ"}</span>
                        </Button>
                      </div>
                    </div>

                    <p className="text-sm leading-7 text-foreground/90">{row.detail}</p>

                    <blockquote className="rounded-lg border border-saffron/25 bg-accent/55 p-3 text-xs leading-6 text-foreground/90">
                      <span className="block font-semibold text-primary mb-1">
                        نقل‌قول مستقیم از:{" "}
                        <FilenameLabel title={row.sourceTitle} showExtension={false} />
                      </span>
                      «{row.quote}»
                    </blockquote>
                  </article>
                ))
              )}
            </div>
          </ScrollArea>
        </div>
      )}

      {/* Job Packs & Checker Settings Dialog */}
      <Dialog open={jobSettingsOpen} onOpenChange={setJobSettingsOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>بسته‌های وظیفه نصب‌شده و مدل بازبین</DialogTitle>
            <DialogDescription>
              مدیریت بسته‌های {reviewTabTitle} و {checklistTabTitle} و انتخاب مدل
              راستی‌آزمایی پیش از ذخیره خروجی.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <p className="text-xs font-semibold text-muted-foreground">
                بسته‌های فعال ({toPersianDigits(jobPacks.length)})
              </p>
              {jobPacks.map((pack) => (
                <div
                  key={pack.id}
                  className="rounded-xl border border-border bg-background/60 p-3.5 space-y-1"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-bold text-foreground">{pack.name}</span>
                    <span className="text-primary persian-nums">نسخه {pack.version}</span>
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    {pack.description}
                  </p>
                  <p dir="ltr" className="text-[11px] font-mono text-muted-foreground">
                    {pack.kind} · {pack.installedAt}
                  </p>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-2">
              <p className="text-xs font-semibold text-foreground">
                مدل بازبین خودکار (Checker Model)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {["Qwen3 8B (بازبین محلی)", "Gemma 3 12B (دقت بالاتر)"].map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setCheckerModel(opt)}
                    className={`rounded-xl border p-3 text-right text-xs font-medium cursor-pointer ${
                      checkerModel === opt
                        ? "border-primary bg-primary/8 text-foreground"
                        : "border-border bg-background text-muted-foreground"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              onClick={() => {
                setJobSettingsOpen(false);
                toast.success(`تنظیمات بسته‌ها با مدل «${checkerModel}» ذخیره شد.`);
              }}
            >
              ذخیره تنظیمات
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
});
