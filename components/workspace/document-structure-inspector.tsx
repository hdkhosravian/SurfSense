"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  BookMarked,
  Calendar,
  ChevronDown,
  ChevronLeft,
  Layers,
  Loader2,
  RefreshCw,
  RotateCcw,
  Search,
  ShieldAlert,
  Sparkles,
  Table2,
  Users,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RegisterPanel } from "@/components/workspace/document-register/register-panel";
import { toPersianDigits } from "@/lib/research-engine";
import type {
  DefinedTermEntry,
  DocumentSection,
  ExtractedEntity,
  SensitivityFlag,
  SourceDocument,
  TemporalDateRole,
  UniversalEntityType,
} from "@/lib/types";

interface DocumentStructureInspectorProps {
  doc: SourceDocument;
  /** The documents of the same place, among which a person finds the one that this document changes. */
  siblings: SourceDocument[];
  isReindexing?: boolean;
  onReindexDocument?: (docId: string) => Promise<void>;
  onRetryFailedSections?: (docId: string, sectionIds?: string[]) => Promise<void>;
}

const DOMAIN_LABELS: Record<string, string> = {
  finance: "مالی و حسابداری",
  financial: "مالی و حسابداری",
  corporate_governance: "حاکمیت شرکتی",
  hr: "منابع انسانی (HR)",
  management: "مدیریتی و راهبردی",
  clinical_patient: "مدیریت بیماران (پزشکی)",
  legal: "حقوقی و قراردادی",
  health: "پزشکی و سلامت",
  medical: "پزشکی و بالینی",
  narrative: "روایی و داستانی",
  technical: "فنی و مهندسی",
  academic: "علمی و پژوهشی",
  corporate: "سازمانی و مدیریتی",
  general: "عمومی",
};

const SENSITIVITY_LABELS: Record<Exclude<SensitivityFlag, "none">, string> = {
  phi: "اطلاعات سلامت محرمانه (PHI)",
  pii: "اطلاعات هویتی حساس (PII)",
  financial_confidential: "محرمانه مالی",
  financial_sensitive: "داده مالی حساس",
  privileged_legal: "محرمانه حقوقی",
  legal_privilege: "امتیاز محرمانگی حقوقی",
  hr_confidential: "محرمانه منابع انسانی (HR)",
  board_confidential: "محرمانه هیئت‌مدیره",
  tax_confidential: "محرمانه مالیاتی",
  strategic_confidential: "محرمانه راهبردی",
  clinical_critical: "هشدار بالینی حساس",
};

const ENTITY_TYPE_LABELS: Record<UniversalEntityType, string> = {
  person: "شخص",
  character: "شخصیت داستانی",
  organization: "سازمان",
  location: "مکان",
  concept: "مفهوم",
  medication: "دارو",
  biomarker: "شاخص آزمایشگاهی",
  financial_metric: "شاخص مالی",
  clause: "بند / ماده",
  event: "رویداد",
  product: "محصول",
  patient: "بیمار",
  physician: "پزشک",
  diagnosis: "تشخیص",
  lab_result: "نتیجه آزمایش",
  vital_sign: "علائم حیاتی",
  allergy: "آلرژی",
  procedure: "اقدام درمانی",
  symptom: "علامت بالینی",
  visit: "ویزیت",
  care_plan: "طرح مراقبت",
  employee: "کارمند / پرسنل",
  department: "دپارتمان / واحد",
  committee: "کمیته",
  resolution: "مصوبه",
  policy: "سیاست / آیین‌نامه",
  regulation: "مقررات / قانون",
  obligation: "تعهد",
  account: "سرفصل / حساب",
  cost_center: "مرکز هزینه",
  tax_item: "قلم مالیاتی",
  kpi: "شاخص KPI",
  objective: "هدف / OKR",
  project: "پروژه",
  milestone: "نقطه عطف",
  stakeholder: "ذی‌نفع",
  risk: "ریسک",
  party: "طرف قرارداد",
  monetary_amount: "مبلغ مالی",
  metric: "شاخص عددی",
  date: "تاریخ",
  other: "سایر",
};

// The model may return a type that is not in the list.
function entityTypeLabel(type: UniversalEntityType): string {
  return ENTITY_TYPE_LABELS[type] ?? ENTITY_TYPE_LABELS.other;
}

const DATE_ROLE_LABELS: Record<TemporalDateRole, string> = {
  effective: "تاریخ اجرا",
  expiry: "انقضا",
  reporting_period: "دوره گزارش",
  lab_date: "تاریخ آزمایش",
  amendment_date: "تاریخ الحاقیه",
  narrative_time: "زمان روایت",
  event_date: "تاریخ رویداد",
  other: "تاریخ",
};

function formatDomain(domain: string): string {
  return DOMAIN_LABELS[domain.toLowerCase()] ?? domain;
}

function formatExtractionStatus(
  status?: SourceDocument["extractionStatus"],
  hasSections?: boolean
): { label: string; toneClass: string } {
  if (!hasSections) {
    return {
      label: "نمایه‌سازی قدیمی (بدون بخش والد)",
      toneClass: "text-muted-foreground",
    };
  }
  if (status === "complete") {
    return { label: "استخراج کامل LLM", toneClass: "text-emerald-700 dark:text-emerald-400" };
  }
  if (status === "partial") {
    return { label: "استخراج جزئی (قابل تکمیل)", toneClass: "text-amber-700 dark:text-amber-400" };
  }
  return { label: "استخراج پشتیبان قطعی", toneClass: "text-muted-foreground" };
}

function formatSectionLocation(sec: DocumentSection): string {
  const parts: string[] = [];
  if (sec.pageStart !== undefined) {
    if (sec.pageEnd !== undefined && sec.pageEnd !== sec.pageStart) {
      parts.push(`ص ${toPersianDigits(sec.pageStart)}–${toPersianDigits(sec.pageEnd)}`);
    } else {
      parts.push(`ص ${toPersianDigits(sec.pageStart)}`);
    }
  }
  parts.push(`خط ${toPersianDigits(sec.startLine)}–${toPersianDigits(sec.endLine)}`);
  return parts.join(" · ");
}

export function DocumentStructureInspector({
  doc,
  siblings,
  isReindexing = false,
  onReindexDocument,
  onRetryFailedSections,
}: DocumentStructureInspectorProps) {
  const sections = useMemo(
    () => [...(doc.sections ?? [])].sort((a, b) => a.position - b.position),
    [doc.sections]
  );
  const tables = useMemo(() => doc.extractedTables ?? [], [doc.extractedTables]);
  const firstSectionId = sections[0]?.id ?? "";
  const [expandedSectionIds, setExpandedSectionIds] = useState<Record<string, boolean>>(() =>
    firstSectionId ? { [firstSectionId]: true } : {}
  );
  const [activeTab, setActiveTab] = useState<string>(
    sections.length > 0 ? "sections" : "chunks"
  );

  useEffect(() => {
    if (sections.length > 0 && firstSectionId) {
      setActiveTab("sections");
      setExpandedSectionIds({ [firstSectionId]: true });
    } else {
      setActiveTab("chunks");
      setExpandedSectionIds({});
    }
  }, [doc.id, sections.length, firstSectionId]);
  const [showRawTextIds, setShowRawTextIds] = useState<Record<string, boolean>>({});
  const [metaSearch, setMetaSearch] = useState("");

  const failedSections = useMemo(
    () => sections.filter((s) => s.extractionSource !== "llm"),
    [sections]
  );

  const activeSensitivityFlags = useMemo(
    () =>
      (doc.sensitivitySummary ?? []).filter(
        (flag): flag is Exclude<SensitivityFlag, "none"> => flag !== "none"
      ),
    [doc.sensitivitySummary]
  );

  const sectionTitleById = useMemo(() => {
    const map = new Map<string, string>();
    for (const s of sections) {
      map.set(s.id, s.title);
    }
    return map;
  }, [sections]);

  // Deduplicate entities and glossary terms across all parent sections
  const aggregatedMeta = useMemo(() => {
    const entityMap = new Map<string, ExtractedEntity & { sectionCount: number }>();
    const glossaryMap = new Map<string, DefinedTermEntry & { sectionTitle: string }>();

    for (const sec of sections) {
      for (const ent of sec.entities ?? []) {
        const key = `${ent.name.trim().toLowerCase()}::${ent.type}`;
        const existing = entityMap.get(key);
        if (existing) {
          existing.sectionCount += 1;
          if (!existing.role && ent.role) existing.role = ent.role;
        } else {
          entityMap.set(key, { ...ent, sectionCount: 1 });
        }
      }
      for (const def of sec.definedTerms ?? []) {
        const key = def.term.trim().toLowerCase();
        if (!glossaryMap.has(key)) {
          glossaryMap.set(key, { ...def, sectionTitle: sec.title });
        }
      }
    }

    const q = metaSearch.trim().toLowerCase();
    const entities = Array.from(entityMap.values()).filter((e) => {
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        (e.role?.toLowerCase().includes(q) ?? false) ||
        entityTypeLabel(e.type).includes(q)
      );
    });

    const glossary = Array.from(glossaryMap.values()).filter((g) => {
      if (!q) return true;
      return (
        g.term.toLowerCase().includes(q) ||
        g.definition.toLowerCase().includes(q)
      );
    });

    return {
      entities,
      glossary,
      totalEntities: entityMap.size,
      totalGlossary: glossaryMap.size,
    };
  }, [sections, metaSearch]);

  const extractionInfo =
    doc.status !== "ready"
      ? {
          label: doc.status === "failed" ? "نمایه‌سازی ناموفق" : "در حال نمایه‌سازی…",
          toneClass: "text-muted-foreground",
        }
      : formatExtractionStatus(doc.extractionStatus, sections.length > 0);

  const toggleSection = (id: string) => {
    setExpandedSectionIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  return (
    <div className="space-y-4">
      {/* Document Rollup Metadata Strip */}
      <div className="rounded-xl border border-border bg-background/60 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-xs font-semibold text-foreground inline-flex items-center gap-1.5">
            <Layers className="h-3.5 w-3.5 text-primary shrink-0" />
            <span>ساختار یکپارچه و فراداده سند</span>
          </span>
          <span className={`text-[11px] font-medium ${extractionInfo.toneClass}`}>
            {extractionInfo.label}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-x-4 gap-y-2 text-[11px] border-t border-border/60 pt-2.5">
          <div className="space-y-0.5 min-w-0">
            <span className="text-muted-foreground block">حوزه‌های محتوایی</span>
            <span className="text-foreground font-medium block truncate">
              {doc.domains && doc.domains.length > 0
                ? doc.domains.map(formatDomain).join(" · ")
                : "تشخیص‌داده‌نشده"}
            </span>
          </div>

          <div className="space-y-0.5 min-w-0">
            <span className="text-muted-foreground block">بازه زمانی</span>
            <span className="text-foreground font-medium persian-nums block truncate">
              {doc.timelineSummary?.jalaliSpan ||
                (doc.jalaliDate ? toPersianDigits(doc.jalaliDate) : null) ||
                doc.timelineSummary?.earliestIso ||
                "—"}
            </span>
          </div>

          <div className="space-y-0.5 min-w-0">
            <span className="text-muted-foreground block">ساختار سلسله‌مراتبی</span>
            <span className="text-foreground font-medium persian-nums block">
              {toPersianDigits(doc.sectionCount ?? sections.length)} بخش والد ·{" "}
              {toPersianDigits(doc.chunkCount ?? doc.chunks.length)} قطعه فرزند
            </span>
          </div>

          <div className="space-y-0.5 min-w-0">
            <span className="text-muted-foreground block">فراداده معنایی</span>
            <span className="text-foreground font-medium persian-nums block">
              {toPersianDigits(doc.entityCount ?? aggregatedMeta.totalEntities)} موجودیت ·{" "}
              {toPersianDigits(doc.glossaryCount ?? aggregatedMeta.totalGlossary)} تعریف
              {tables.length > 0 ? ` · ${toPersianDigits(tables.length)} جدول` : ""}
            </span>
          </div>
        </div>

        {activeSensitivityFlags.length > 0 && (
          <div className="flex items-start gap-2 rounded-lg border border-amber-500/35 bg-amber-500/8 px-3 py-2 text-[11px] text-amber-950 dark:text-amber-200 leading-relaxed">
            <ShieldAlert className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-semibold">حساسیت داده‌ها: </span>
              <span>
                {activeSensitivityFlags.map((f) => SENSITIVITY_LABELS[f]).join(" · ")}
              </span>
            </div>
          </div>
        )}

        {(onReindexDocument || (onRetryFailedSections && failedSections.length > 0)) && (
          <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-border/60">
            {onReindexDocument && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isReindexing}
                onClick={() => void onReindexDocument(doc.id)}
                className="h-8 text-xs whitespace-nowrap"
              >
                {isReindexing ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <RefreshCw className="h-3.5 w-3.5" />
                )}
                <span>
                  {isReindexing
                    ? "در حال بازنمایه‌سازی…"
                    : "بازنمایه‌سازی یکپارچه"}
                </span>
              </Button>
            )}

            {onRetryFailedSections && failedSections.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isReindexing}
                onClick={() =>
                  void onRetryFailedSections(
                    doc.id,
                    failedSections.map((s) => s.id)
                  )
                }
                className="h-8 text-xs text-amber-700 dark:text-amber-400 hover:text-amber-800 dark:hover:text-amber-300 whitespace-nowrap"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span className="persian-nums">
                  تلاش مجدد {toPersianDigits(failedSections.length)} بخش ناموفق
                </span>
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Inspector Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-3">
        <TabsList className="grid w-full grid-cols-5 h-9">
          <TabsTrigger value="sections" className="text-[11px] px-1.5">
            بخش‌ها ({toPersianDigits(sections.length)})
          </TabsTrigger>
          <TabsTrigger value="entities" className="text-[11px] px-1.5">
            موجودیت ({toPersianDigits(aggregatedMeta.totalEntities + aggregatedMeta.totalGlossary)})
          </TabsTrigger>
          <TabsTrigger value="tables" className="text-[11px] px-1.5">
            جداول ({toPersianDigits(tables.length)})
          </TabsTrigger>
          <TabsTrigger value="chunks" className="text-[11px] px-1.5">
            قطعات ({toPersianDigits(doc.chunkCount ?? doc.chunks.length)})
          </TabsTrigger>
          <TabsTrigger value="register" className="text-[11px] px-1.5">
            شناسنامه
          </TabsTrigger>
        </TabsList>

        <TabsContent value="register" className="mt-0">
          <RegisterPanel key={doc.id} documentId={doc.id} documents={siblings} />
        </TabsContent>

        {/* Tab 1: Parent Sections */}
        <TabsContent value="sections" className="space-y-2.5 mt-0">
          {sections.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-5 text-center space-y-2">
              <Sparkles className="h-5 w-5 mx-auto text-muted-foreground" />
              <p className="text-xs font-medium text-foreground">
                این سند هنوز با خط لوله سلسله‌مراتبی یکپارچه بخش‌بندی نشده است
              </p>
              <p className="text-[11px] text-muted-foreground leading-relaxed">
                با زدن دکمه «بازنمایه‌سازی یکپارچه»، بخش‌های والد، واژه‌نامه،
                موجودیت‌ها و بازه‌های زمانی بدون تغییر در متن اصلی استخراج می‌شوند.
              </p>
            </div>
          ) : (
            sections.map((sec, idx) => {
              const isOpen = Boolean(expandedSectionIds[sec.id]);
              const isRawOpen = Boolean(showRawTextIds[sec.id]);
              const secSensitivity = (sec.sensitivityFlags ?? []).filter(
                (f): f is Exclude<SensitivityFlag, "none"> => f !== "none"
              );

              return (
                <div
                  key={sec.id}
                  className="rounded-xl border border-border bg-background/60 overflow-hidden"
                >
                  <button
                    type="button"
                    onClick={() => toggleSection(sec.id)}
                    aria-expanded={isOpen}
                    className="w-full p-3 text-right hover:bg-muted/50 transition-colors cursor-pointer space-y-1"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-1.5 min-w-0">
                        {isOpen ? (
                          <ChevronDown className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                        ) : (
                          <ChevronLeft className="h-3.5 w-3.5 text-muted-foreground shrink-0 mt-0.5" />
                        )}
                        <span className="text-xs font-semibold text-foreground leading-snug">
                          <span className="text-muted-foreground persian-nums ml-1">
                            {toPersianDigits(idx + 1)}.
                          </span>
                          {sec.title}
                        </span>
                      </div>
                      <span
                        className={`text-[10.5px] shrink-0 font-medium ${
                          sec.extractionSource === "llm"
                            ? "text-emerald-700 dark:text-emerald-400"
                            : "text-muted-foreground"
                        }`}
                      >
                        {sec.extractionSource === "llm" ? "LLM" : "پشتیبان"}
                      </span>
                    </div>

                    <p className="text-[11px] text-muted-foreground pr-5 persian-nums truncate">
                      {formatSectionLocation(sec)} · ~{toPersianDigits(sec.tokenEstimate)} توکن ·{" "}
                      {toPersianDigits(sec.childChunkIds.length)} قطعه
                      {sec.domains.length > 0
                        ? ` · ${sec.domains.map(formatDomain).join("، ")}`
                        : ""}
                    </p>
                  </button>

                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: "auto" }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.16 }}
                        className="overflow-hidden border-t border-border/70"
                      >
                        <div className="p-3.5 space-y-3 text-xs">
                          {sec.headingPath && sec.headingPath !== sec.title && (
                            <p className="text-[11px] text-muted-foreground">
                              مسیر سرفصل: <span className="text-foreground/85">{sec.headingPath}</span>
                            </p>
                          )}

                          {sec.sectionSummary && (
                            <p className="leading-6 text-foreground/90 bg-muted/40 rounded-lg px-3 py-2">
                              {sec.sectionSummary}
                            </p>
                          )}

                          {secSensitivity.length > 0 && (
                            <p className="flex items-center gap-1.5 text-[11px] text-amber-700 dark:text-amber-400">
                              <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                              <span>
                                حساسیت: {secSensitivity.map((f) => SENSITIVITY_LABELS[f]).join(" · ")}
                              </span>
                            </p>
                          )}

                          {sec.keyClaimsOrEvents && sec.keyClaimsOrEvents.length > 0 && (
                            <div className="space-y-1">
                              <p className="text-[11px] font-semibold text-muted-foreground">
                                نکات کلیدی، تعهدات یا رویدادها
                              </p>
                              <ul className="space-y-1 pr-3 list-disc text-[11.5px] leading-5 text-foreground/90">
                                {sec.keyClaimsOrEvents.map((claim, cIdx) => (
                                  <li key={cIdx}>{claim}</li>
                                ))}
                              </ul>
                            </div>
                          )}

                          {sec.entities && sec.entities.length > 0 && (
                            <div className="space-y-1">
                              <p className="text-[11px] font-semibold text-muted-foreground">
                                موجودیت‌های استخراج‌شده
                              </p>
                              <div className="space-y-1 text-[11.5px] text-foreground/90">
                                {sec.entities.map((ent, eIdx) => (
                                  <div
                                    key={`${ent.name}-${eIdx}`}
                                    className="flex flex-wrap items-baseline gap-x-1.5"
                                  >
                                    <span className="font-medium text-foreground">{ent.name}</span>
                                    <span className="text-muted-foreground">
                                      ({entityTypeLabel(ent.type)})
                                    </span>
                                    {ent.role && (
                                      <span className="text-muted-foreground">· {ent.role}</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {sec.temporalSpans && sec.temporalSpans.length > 0 && (
                            <div className="space-y-1">
                              <p className="text-[11px] font-semibold text-muted-foreground inline-flex items-center gap-1">
                                <Calendar className="h-3 w-3" />
                                <span>بازه‌ها و تاریخ‌های زمانی</span>
                              </p>
                              <div className="space-y-1 text-[11.5px] persian-nums">
                                {sec.temporalSpans.map((ts, tIdx) => (
                                  <div
                                    key={tIdx}
                                    className="flex flex-wrap items-center gap-x-2 text-foreground/90"
                                  >
                                    <span className="font-medium">{ts.rawText}</span>
                                    <span className="text-muted-foreground">
                                      · {DATE_ROLE_LABELS[ts.dateRole]}
                                    </span>
                                    {ts.jalaliDate && (
                                      <span className="text-primary">
                                        · {toPersianDigits(ts.jalaliDate)}
                                      </span>
                                    )}
                                    {ts.isoDate && (
                                      <span className="font-mono text-[10.5px] text-muted-foreground" dir="ltr">
                                        {ts.isoDate}
                                      </span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {sec.definedTerms && sec.definedTerms.length > 0 && (
                            <div className="space-y-1">
                              <p className="text-[11px] font-semibold text-muted-foreground inline-flex items-center gap-1">
                                <BookMarked className="h-3 w-3" />
                                <span>اصطلاحات تعریف‌شده</span>
                              </p>
                              <dl className="space-y-1.5 text-[11.5px]">
                                {sec.definedTerms.map((dt, dIdx) => (
                                  <div key={dIdx} className="leading-5">
                                    <dt className="inline font-semibold text-foreground">
                                      {dt.term}:{" "}
                                    </dt>
                                    <dd className="inline text-muted-foreground">
                                      {dt.definition}
                                    </dd>
                                  </div>
                                ))}
                              </dl>
                            </div>
                          )}

                          {sec.adaptiveAttributes && sec.adaptiveAttributes.length > 0 && (
                            <div className="space-y-1">
                              <p className="text-[11px] font-semibold text-muted-foreground">
                                ویژگی‌های تطبیقی دامنه
                              </p>
                              <div className="grid grid-cols-1 gap-1 text-[11.5px]">
                                {sec.adaptiveAttributes.map((attr, aIdx) => (
                                  <div
                                    key={aIdx}
                                    className="flex items-baseline justify-between gap-2 border-b border-border/40 pb-1 last:border-b-0"
                                  >
                                    <span className="text-muted-foreground">{attr.key}</span>
                                    <span className="font-medium text-foreground text-left">
                                      {attr.value}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {sec.crossReferences && sec.crossReferences.length > 0 && (
                            <p className="text-[11px] text-muted-foreground">
                              ارجاعات متقابل:{" "}
                              <span className="text-foreground/85">
                                {sec.crossReferences.join(" · ")}
                              </span>
                            </p>
                          )}

                          {sec.extractionError && (
                            <p className="text-[11px] text-amber-700 dark:text-amber-400">
                              یادداشت استخراج: {sec.extractionError}
                            </p>
                          )}

                          <div className="pt-1">
                            <button
                              type="button"
                              onClick={() =>
                                setShowRawTextIds((prev) => ({
                                  ...prev,
                                  [sec.id]: !prev[sec.id],
                                }))
                              }
                              className="text-[11px] font-medium text-primary hover:underline cursor-pointer"
                            >
                              {isRawOpen ? "بستن متن خام بخش" : "مشاهده متن خام اصلی (بدون تغییر)"}
                            </button>
                            {isRawOpen && (
                              <pre className="mt-2 max-h-56 overflow-auto rounded-lg border border-border bg-card p-2.5 text-[11px] leading-6 text-foreground/90 whitespace-pre-wrap font-sans">
                                {sec.text}
                              </pre>
                            )}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })
          )}
        </TabsContent>

        {/* Tab 2: Aggregated Glossary & Entities */}
        <TabsContent value="entities" className="space-y-3 mt-0">
          <div className="relative">
            <Search className="h-3.5 w-3.5 text-muted-foreground absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <Input
              value={metaSearch}
              onChange={(e) => setMetaSearch(e.target.value)}
              placeholder="جست‌وجو در موجودیت‌ها و واژه‌نامه سند…"
              className="h-9 pr-9 text-xs"
            />
          </div>

          {aggregatedMeta.glossary.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-muted-foreground inline-flex items-center gap-1.5">
                <BookMarked className="h-3.5 w-3.5 text-primary" />
                <span className="persian-nums">
                  واژه‌نامه و تعاریف خودکار ({toPersianDigits(aggregatedMeta.glossary.length)})
                </span>
              </p>
              <div className="space-y-2">
                {aggregatedMeta.glossary.map((item, idx) => (
                  <div
                    key={`${item.term}-${idx}`}
                    className="rounded-xl border border-border bg-background/60 p-3 space-y-1 text-xs"
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-semibold text-foreground">{item.term}</span>
                      <span className="text-[10.5px] text-muted-foreground truncate max-w-[140px]">
                        {item.sectionTitle}
                      </span>
                    </div>
                    <p className="text-[11.5px] leading-5 text-muted-foreground">
                      {item.definition}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {aggregatedMeta.entities.length > 0 && (
            <div className="space-y-2">
              <p className="text-[11px] font-semibold text-muted-foreground inline-flex items-center gap-1.5">
                <Users className="h-3.5 w-3.5 text-primary" />
                <span className="persian-nums">
                  موجودیت‌های استخراج‌شده ({toPersianDigits(aggregatedMeta.entities.length)})
                </span>
              </p>
              <div className="divide-y divide-border/60 rounded-xl border border-border bg-background/60">
                {aggregatedMeta.entities.map((ent, idx) => (
                  <div
                    key={`${ent.name}-${ent.type}-${idx}`}
                    className="px-3 py-2 text-xs flex items-baseline justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <span className="font-medium text-foreground">{ent.name}</span>
                      {ent.role && (
                        <span className="text-[11px] text-muted-foreground mr-1.5">
                          · {ent.role}
                        </span>
                      )}
                    </div>
                    <span className="text-[10.5px] text-muted-foreground shrink-0 persian-nums">
                      {entityTypeLabel(ent.type)}
                      {ent.sectionCount > 1
                        ? ` · ${toPersianDigits(ent.sectionCount)} بخش`
                        : ""}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {aggregatedMeta.entities.length === 0 && aggregatedMeta.glossary.length === 0 && (
            <p className="py-6 text-center text-xs text-muted-foreground">
              {metaSearch.trim()
                ? "موردی مطابق با جست‌وجو یافت نشد."
                : "هنوز موجودیت یا تعریف واژه‌نامه‌ای برای این سند استخراج نشده است."}
            </p>
          )}
        </TabsContent>

        {/* Tab 3: Extracted Tables & Column Semantics */}
        <TabsContent value="tables" className="space-y-3 mt-0">
          {tables.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-5 text-center space-y-1.5">
              <Table2 className="h-5 w-5 mx-auto text-muted-foreground" />
              <p className="text-xs text-muted-foreground">
                جدول ساختاری یا صفحه‌گسترده‌ای در این سند ثبت نشده است.
              </p>
            </div>
          ) : (
            tables.map((tbl, idx) => (
              <div
                key={tbl.id}
                className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2.5 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-foreground truncate">
                      {tbl.sheetName || `جدول ${toPersianDigits(idx + 1)}`}
                    </p>
                    <p className="text-[11px] text-muted-foreground persian-nums mt-0.5">
                      {toPersianDigits(tbl.rowCount)} سطر ·{" "}
                      {toPersianDigits(tbl.headers.length)} ستون
                      {tbl.currencyUnit ? ` · واحد: ${tbl.currencyUnit}` : ""}
                      {tbl.jalaliDate ? ` · ${toPersianDigits(tbl.jalaliDate)}` : ""}
                    </p>
                  </div>
                  {tbl.extractionSource && (
                    <span
                      className={`text-[10.5px] shrink-0 font-medium ${
                        tbl.extractionSource === "llm"
                          ? "text-emerald-700 dark:text-emerald-400"
                          : "text-muted-foreground"
                      }`}
                    >
                      {tbl.extractionSource === "llm" ? "LLM" : "پشتیبان"}
                    </span>
                  )}
                </div>

                {tbl.tablePurpose && (
                  <p className="text-[11.5px] leading-5 text-foreground/90 bg-muted/40 rounded-lg px-2.5 py-1.5">
                    {tbl.tablePurpose}
                  </p>
                )}

                {tbl.columnSemantics && tbl.columnSemantics.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      معناشناسی ستون‌ها
                    </p>
                    <div className="overflow-x-auto rounded-lg border border-border/70">
                      <table className="w-full text-[11px] text-right">
                        <thead className="bg-muted/50 text-muted-foreground">
                          <tr>
                            <th className="px-2 py-1.5 font-medium">ستون</th>
                            <th className="px-2 py-1.5 font-medium">نقش</th>
                            <th className="px-2 py-1.5 font-medium">واحد / مقیاس</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-border/50">
                          {tbl.columnSemantics.map((col, cIdx) => (
                            <tr key={`${col.header}-${cIdx}`}>
                              <td className="px-2 py-1.5 font-medium text-foreground">
                                {col.header}
                              </td>
                              <td className="px-2 py-1.5 text-muted-foreground">{col.role}</td>
                              <td className="px-2 py-1.5 text-muted-foreground">
                                {[col.unit, col.currency, col.scale]
                                  .filter(Boolean)
                                  .join(" · ") || "—"}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}

                {tbl.keyTakeaways && tbl.keyTakeaways.length > 0 && (
                  <div className="space-y-1">
                    <p className="text-[11px] font-semibold text-muted-foreground">
                      برداشت‌های کلیدی جدول
                    </p>
                    <ul className="space-y-1 pr-3 list-disc text-[11.5px] text-foreground/90">
                      {tbl.keyTakeaways.map((note, nIdx) => (
                        <li key={nIdx}>{note}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {tbl.footnotes && tbl.footnotes.length > 0 && (
                  <p className="text-[11px] text-muted-foreground leading-5">
                    پاورقی‌ها: {tbl.footnotes.join(" · ")}
                  </p>
                )}
              </div>
            ))
          )}
        </TabsContent>

        {/* Tab 4: Child Chunks */}
        <TabsContent value="chunks" className="space-y-2.5 mt-0">
          {doc.chunks.map((chunk) => {
            const parentTitle = chunk.parentSectionId
              ? sectionTitleById.get(chunk.parentSectionId)
              : undefined;
            return (
              <div
                key={chunk.id}
                className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold text-foreground truncate">
                    {chunk.section}
                  </span>
                  <span className="text-muted-foreground shrink-0 persian-nums">
                    {chunk.pageLabel}
                  </span>
                </div>

                {(parentTitle ||
                  (chunk.inheritedDomains && chunk.inheritedDomains.length > 0)) && (
                  <p className="text-[10.5px] text-muted-foreground truncate">
                    {parentTitle ? `بخش والد: ${parentTitle}` : ""}
                    {parentTitle && chunk.inheritedDomains?.length ? " · " : ""}
                    {chunk.inheritedDomains?.length
                      ? chunk.inheritedDomains.map(formatDomain).join("، ")
                      : ""}
                  </p>
                )}

                {chunk.llmContext && (
                  <p className="rounded-lg bg-primary/6 border border-primary/15 px-2.5 py-1.5 text-[11px] leading-5 text-foreground/85">
                    {chunk.llmContext}
                  </p>
                )}

                {chunk.boundDefinitions && chunk.boundDefinitions.length > 0 && (
                  <p className="text-[11px] text-primary/90 leading-5">
                    تعاریف متصل: {chunk.boundDefinitions.join(" · ")}
                  </p>
                )}

                <p className="text-xs leading-6 text-muted-foreground whitespace-pre-wrap">
                  {chunk.text}
                </p>
              </div>
            );
          })}
        </TabsContent>
      </Tabs>
    </div>
  );
}
