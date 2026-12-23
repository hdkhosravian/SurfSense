"use client";

import type { NewDomainProfile } from "@/lib/v2-client";
import React, { useEffect, useMemo, useState } from "react";
import {
  Briefcase,
  Check,
  ChevronDown,
  ChevronUp,
  Eye,
  FolderPlus,
  Landmark,
  Loader2,
  Plus,
  RotateCcw,
  Save,
  Scale,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Stethoscope,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { Textarea } from "@/components/ui/textarea";
import { toPersianDigits } from "@/lib/research-engine";
import type {
  DomainProfileConfig,
  PromptStage,
  ResolvedPromptView,
} from "@/lib/types";

interface DomainPromptStudioProps {
  activeWorkspaceId: string;
  activeWorkspaceName: string;
  /** False for viewers and editors: the domain and prompts steer the answers of every member. */
  canManageWorkspace: boolean;
  activeDomainProfile: DomainProfileConfig;
  domainProfiles: DomainProfileConfig[];
  resolvedPrompts: ResolvedPromptView[];
  isLoadingPrompts: boolean;
  onUpdateWorkspaceDomain: (
    domainKey: string,
    options?: {
      domainProfile?: Partial<DomainProfileConfig>;
      scaffoldDefaultFolders?: boolean;
    }
  ) => Promise<void>;
  onCreateCustomDomainProfile: (
    body: NewDomainProfile
  ) => Promise<DomainProfileConfig | null>;
  onDeleteCustomDomainProfile: (profileId: string) => Promise<void>;
  onSavePromptTemplate: (
    stage: PromptStage,
    systemPrompt: string,
    userTemplate: string
  ) => Promise<void>;
  onResetPromptTemplate: (stage: PromptStage) => Promise<void>;
  onPreviewPromptTemplate: (
    stage: PromptStage,
    systemPrompt: string,
    userTemplate: string
  ) => Promise<{
    systemRendered: string;
    userRendered: string;
    source: string;
  } | null>;
}

const SOURCE_LABELS: Record<string, string> = {
  system_default: "پیش‌فرض پایه سامانه",
  domain_preset: "پروفایل دامنه",
  tenant_template: "قالب سازمانی",
  workspace_template: "سفارشی فضای کاری",
  workspace_override: "سفارشی فضای کاری",
  request_override: "پیش‌نمایش لحظه‌ای",
};

export function renderDomainIcon(icon: string, className = "h-4 w-4") {
  switch (icon) {
    case "landmark":
      return <Landmark className={className} />;
    case "briefcase":
      return <Briefcase className={className} />;
    case "scale":
      return <Scale className={className} />;
    case "stethoscope":
      return <Stethoscope className={className} />;
    default:
      return <Sparkles className={className} />;
  }
}

function splitListInput(raw: string): string[] {
  return raw
    .split(/[،,\n]+/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export const DomainPromptStudio = React.memo(function DomainPromptStudio({
  activeWorkspaceName,
  canManageWorkspace,
  activeDomainProfile,
  domainProfiles,
  resolvedPrompts,
  isLoadingPrompts,
  onUpdateWorkspaceDomain,
  onCreateCustomDomainProfile,
  onDeleteCustomDomainProfile,
  onSavePromptTemplate,
  onResetPromptTemplate,
  onPreviewPromptTemplate,
}: DomainPromptStudioProps) {
  const [selectedStage, setSelectedStage] = useState<PromptStage>("research_system");
  const [systemDraft, setSystemDraft] = useState("");
  const [userDraft, setUserDraft] = useState("");
  const [activeField, setActiveField] = useState<"system" | "user">("system");
  const [isSavingPrompt, setIsSavingPrompt] = useState(false);
  const [isResettingPrompt, setIsResettingPrompt] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [previewResult, setPreviewResult] = useState<{
    systemRendered: string;
    userRendered: string;
    source: string;
  } | null>(null);

  const [isUpdatingDomain, setIsUpdatingDomain] = useState(false);
  const [customizeOpen, setCustomizeOpen] = useState(false);
  const [personaDraft, setPersonaDraft] = useState(activeDomainProfile.persona);
  const [terminologyDraft, setTerminologyDraft] = useState(
    activeDomainProfile.terminology.join("، ")
  );
  const [criteriaDraft, setCriteriaDraft] = useState(
    activeDomainProfile.reviewCriteria.join("\n")
  );
  const [safetyDraft, setSafetyDraft] = useState(activeDomainProfile.safetyNotice || "");

  const [createFormOpen, setCreateFormOpen] = useState(false);
  const [newProfileName, setNewProfileName] = useState("");
  const [newProfileBase, setNewProfileBase] = useState("general");
  const [newProfilePersona, setNewProfilePersona] = useState("");
  const [newProfileTerms, setNewProfileTerms] = useState("");
  const [newProfileSafety, setNewProfileSafety] = useState("");
  const [isCreatingProfile, setIsCreatingProfile] = useState(false);

  const activeStageView = useMemo(
    () =>
      resolvedPrompts.find((p) => p.stage === selectedStage) ??
      resolvedPrompts[0] ??
      null,
    [resolvedPrompts, selectedStage]
  );

  // Sync prompt editor fields when selected stage or resolved prompts change
  useEffect(() => {
    if (!activeStageView) return;
    setSystemDraft(activeStageView.systemPrompt);
    setUserDraft(activeStageView.userTemplate);
    setPreviewResult({
      systemRendered: activeStageView.systemRendered,
      userRendered: activeStageView.userRendered,
      source: activeStageView.source,
    });
  }, [activeStageView]);

  // Sync workspace domain customization fields when active workspace domain changes
  useEffect(() => {
    setPersonaDraft(activeDomainProfile.persona);
    setTerminologyDraft(activeDomainProfile.terminology.join("، "));
    setCriteriaDraft(activeDomainProfile.reviewCriteria.join("\n"));
    setSafetyDraft(activeDomainProfile.safetyNotice || "");
  }, [
    activeDomainProfile.domainKey,
    activeDomainProfile.persona,
    activeDomainProfile.terminology,
    activeDomainProfile.reviewCriteria,
    activeDomainProfile.safetyNotice,
  ]);

  const handleSelectDomain = async (domainKey: string, scaffold = false) => {
    setIsUpdatingDomain(true);
    try {
      await onUpdateWorkspaceDomain(domainKey, { scaffoldDefaultFolders: scaffold });
    } finally {
      setIsUpdatingDomain(false);
    }
  };

  const handleSaveCustomOverrides = async () => {
    setIsUpdatingDomain(true);
    try {
      await onUpdateWorkspaceDomain(activeDomainProfile.domainKey, {
        domainProfile: {
          persona: personaDraft.trim() || activeDomainProfile.persona,
          terminology: splitListInput(terminologyDraft),
          reviewCriteria: criteriaDraft
            .split("\n")
            .map((l) => l.trim())
            .filter(Boolean),
          safetyNotice: safetyDraft.trim(),
        },
      });
      setCustomizeOpen(false);
    } finally {
      setIsUpdatingDomain(false);
    }
  };

  const handleCreateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newProfileName.trim();
    if (!cleanName) {
      toast.warning("نام پروفایل دامنه اختصاصی را وارد کنید.");
      return;
    }
    setIsCreatingProfile(true);
    try {
      const created = await onCreateCustomDomainProfile({
        name: cleanName,
        baseDomainKey: newProfileBase,
        persona: newProfilePersona.trim() || undefined,
        terminology: newProfileTerms.trim() ? splitListInput(newProfileTerms) : undefined,
        safetyNotice: newProfileSafety.trim() || undefined,
      });
      if (created) {
        setNewProfileName("");
        setNewProfilePersona("");
        setNewProfileTerms("");
        setNewProfileSafety("");
        setCreateFormOpen(false);
      }
    } finally {
      setIsCreatingProfile(false);
    }
  };

  const handleInsertVariable = (varName: string) => {
    const token = `{{${varName}}}`;
    if (activeField === "system") {
      setSystemDraft((prev) => (prev ? `${prev} ${token}` : token));
    } else {
      setUserDraft((prev) => (prev ? `${prev} ${token}` : token));
    }
  };

  const handlePreview = async () => {
    if (!activeStageView) return;
    setIsPreviewing(true);
    try {
      const res = await onPreviewPromptTemplate(
        activeStageView.stage,
        systemDraft,
        userDraft
      );
      if (res) setPreviewResult(res);
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleSavePrompt = async () => {
    if (!activeStageView) return;
    setIsSavingPrompt(true);
    try {
      await onSavePromptTemplate(activeStageView.stage, systemDraft, userDraft);
    } finally {
      setIsSavingPrompt(false);
    }
  };

  const handleResetPrompt = async () => {
    if (!activeStageView) return;
    setIsResettingPrompt(true);
    try {
      await onResetPromptTemplate(activeStageView.stage);
    } finally {
      setIsResettingPrompt(false);
    }
  };

  const isDirty =
    activeStageView !== null &&
    (systemDraft !== activeStageView.systemPrompt ||
      userDraft !== activeStageView.userTemplate);

  return (
    <div className="space-y-5">
      {/* Section 1: Active Workspace Domain Profile Selector */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-1">
            <p className="text-xs font-medium text-primary">
              پیکربندی داینامیک دامنه · {activeWorkspaceName}
            </p>
            <h2 className="text-sm sm:text-base font-bold text-foreground">
              پروفایل تخصصی فضای کاری فعال
            </h2>
            <p className="text-xs text-muted-foreground leading-relaxed">
              تغییر دامنه به‌صورت آنی پرسونا، موجودیت‌های استخراجی، معیارهای بازبینی،
              چک‌لیست پیش‌فرض و هر ۱۰ مرحله پرامپت پایپ‌لاین را منطبق می‌کند.
              {!canManageWorkspace && " دامنه و پرامپت‌های این فضا را فقط مالک یا مدیر آن تغییر می‌دهد."}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              type="button"
              size="sm"
              variant="outline"
              disabled={isUpdatingDomain || !canManageWorkspace}
              onClick={() =>
                void handleSelectDomain(activeDomainProfile.domainKey, true)
              }
              className="min-h-9"
            >
              <FolderPlus className="h-3.5 w-3.5" />
              <span>ساخت پوشه‌های پیش‌فرض دامنه</span>
            </Button>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setCreateFormOpen((v) => !v)}
              className="min-h-9"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>دامنه اختصاصی جدید</span>
            </Button>
          </div>
        </div>

        {/* Built-in + Custom Domain Profile Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {domainProfiles.map((prof) => {
            const isSelected = prof.domainKey === activeDomainProfile.domainKey;
            return (
              <div
                key={prof.id}
                className={`rounded-xl border p-3.5 transition-colors flex flex-col justify-between gap-2.5 ${
                  isSelected
                    ? "border-primary bg-primary/8"
                    : "border-border bg-background/70 hover:border-primary/35"
                }`}
              >
                <button
                  type="button"
                  disabled={isUpdatingDomain || !canManageWorkspace}
                  onClick={() => void handleSelectDomain(prof.domainKey, false)}
                  className="text-right space-y-1.5 cursor-pointer w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-bold text-foreground">
                      <span className="text-primary">
                        {renderDomainIcon(prof.icon, "h-4 w-4")}
                      </span>
                      <span>{prof.name}</span>
                    </span>
                    {isSelected && (
                      <Check className="h-4 w-4 text-primary shrink-0" />
                    )}
                  </div>
                  <p className="text-[11.5px] text-muted-foreground leading-relaxed line-clamp-2">
                    {prof.description}
                  </p>
                </button>
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-border/60 text-[11px] text-muted-foreground">
                  <span className="truncate">
                    {prof.isBuiltin ? "پروفایل استاندارد" : "سفارشی"} ·{" "}
                    {toPersianDigits(prof.entityTypes.length)} موجودیت
                  </span>
                  {!prof.isBuiltin && (
                    <button
                      type="button"
                      onClick={() => void onDeleteCustomDomainProfile(prof.id)}
                      aria-label={`حذف دامنه ${prof.name}`}
                      className="text-muted-foreground hover:text-destructive p-1 rounded cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Active Domain Safety Notice Preview (e.g. Clinical Patient PHI / non-diagnostic) */}
        {activeDomainProfile.safetyNotice && (
          <div className="flex items-start gap-2.5 rounded-xl border border-saffron/35 bg-accent/55 px-3.5 py-2.5 text-xs text-foreground">
            <ShieldAlert className="h-4 w-4 text-primary shrink-0 mt-0.5" />
            <p className="leading-relaxed">{activeDomainProfile.safetyNotice}</p>
          </div>
        )}

        {/* Collapsible Custom Domain Profile Creator */}
        {createFormOpen && (
          <form
            onSubmit={handleCreateProfile}
            className="rounded-xl border border-border bg-background/80 p-4 space-y-3"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-foreground">
                تعریف پروفایل دامنه اختصاصی جدید
              </p>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setCreateFormOpen(false)}
                className="h-7 px-2 text-xs"
              >
                بستن
              </Button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="custom-domain-name" className="text-xs font-medium text-foreground">
                  نام دامنه اختصاصی
                </label>
                <Input
                  id="custom-domain-name"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  placeholder="مثلاً: کلینیک دندان‌پزشکی یا حسابرسی پروژه عمرانی"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="custom-domain-base" className="text-xs font-medium text-foreground">
                  الگوی پایه برای ارث‌بری
                </label>
                <select
                  id="custom-domain-base"
                  value={newProfileBase}
                  onChange={(e) => setNewProfileBase(e.target.value)}
                  className="h-9 w-full rounded-lg border border-border bg-card px-2.5 text-xs text-foreground"
                >
                  <option value="general">پژوهش عمومی</option>
                  <option value="financial">مالی و حسابداری</option>
                  <option value="management">مدیریتی و OKR</option>
                  <option value="corporate_governance">حاکمیت شرکتی و HR</option>
                  <option value="clinical_patient">مدیریت بیماران (پزشک)</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <label htmlFor="custom-domain-persona" className="text-xs font-medium text-foreground">
                پرسونا و نقش تحلیلگر (اختیاری)
              </label>
              <Textarea
                id="custom-domain-persona"
                value={newProfilePersona}
                onChange={(e) => setNewProfilePersona(e.target.value)}
                rows={2}
                placeholder="نقش و تخصص تحلیلگر هوش مصنوعی در این دامنه…"
                className="text-xs"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label htmlFor="custom-domain-terms" className="text-xs font-medium text-foreground">
                  واژگان کلیدی (جداشده با ویرگول)
                </label>
                <Input
                  id="custom-domain-terms"
                  value={newProfileTerms}
                  onChange={(e) => setNewProfileTerms(e.target.value)}
                  placeholder="صورت وضعیت، تعدیل، پیمانکار، KPI"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="custom-domain-safety" className="text-xs font-medium text-foreground">
                  یادداشت ایمنی یا انطباق (اختیاری)
                </label>
                <Input
                  id="custom-domain-safety"
                  value={newProfileSafety}
                  onChange={(e) => setNewProfileSafety(e.target.value)}
                  placeholder="هشدار انطباقی یا حرفه‌ای برای نمایش در پاسخ‌ها"
                />
              </div>
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm" disabled={isCreatingProfile}>
                {isCreatingProfile ? (
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                ) : (
                  <Plus className="h-3.5 w-3.5" />
                )}
                <span>ایجاد پروفایل دامنه</span>
              </Button>
            </div>
          </form>
        )}

        {/* Inline Active Workspace Domain Parameter Fine-Tuning */}
        <div className="border-t border-border pt-3">
          <button
            type="button"
            onClick={() => setCustomizeOpen((v) => !v)}
            className="flex w-full items-center justify-between text-xs font-semibold text-foreground hover:text-primary cursor-pointer py-1"
          >
            <span className="inline-flex items-center gap-2">
              <SlidersHorizontal className="h-3.5 w-3.5 text-primary" />
              <span>سفارشی‌سازی پرسونا، واژگان و معیارهای بازبینی این فضای کاری</span>
            </span>
            {customizeOpen ? (
              <ChevronUp className="h-4 w-4 text-muted-foreground" />
            ) : (
              <ChevronDown className="h-4 w-4 text-muted-foreground" />
            )}
          </button>

          {customizeOpen && (
            <div className="mt-3 space-y-3 rounded-xl border border-border bg-background/70 p-3.5">
              <div className="space-y-1">
                <label htmlFor="ws-domain-persona" className="text-xs font-medium text-foreground">
                  پرسونای تخصصی (<span dir="ltr" className="font-mono text-[11px]">{"{{persona}}"}</span>)
                </label>
                <Textarea
                  id="ws-domain-persona"
                  value={personaDraft}
                  onChange={(e) => setPersonaDraft(e.target.value)}
                  rows={2}
                  className="text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="ws-domain-terms" className="text-xs font-medium text-foreground">
                  واژگان تخصصی دامنه (<span dir="ltr" className="font-mono text-[11px]">{"{{terminology}}"}</span>)
                </label>
                <Input
                  id="ws-domain-terms"
                  value={terminologyDraft}
                  onChange={(e) => setTerminologyDraft(e.target.value)}
                  className="text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="ws-domain-criteria" className="text-xs font-medium text-foreground">
                  معیارهای بازبینی اسناد (هر سطر یک معیار · <span dir="ltr" className="font-mono text-[11px]">{"{{review_criteria}}"}</span>)
                </label>
                <Textarea
                  id="ws-domain-criteria"
                  value={criteriaDraft}
                  onChange={(e) => setCriteriaDraft(e.target.value)}
                  rows={3}
                  className="text-xs"
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="ws-domain-safety" className="text-xs font-medium text-foreground">
                  یادداشت ایمنی / انطباق (<span dir="ltr" className="font-mono text-[11px]">{"{{safety_notice}}"}</span>)
                </label>
                <Input
                  id="ws-domain-safety"
                  value={safetyDraft}
                  onChange={(e) => setSafetyDraft(e.target.value)}
                  className="text-xs"
                  placeholder="خالی بگذارید اگر هشدار خاصی لازم نیست"
                />
              </div>
              <div className="flex justify-end">
                <Button
                  type="button"
                  size="sm"
                  disabled={isUpdatingDomain || !canManageWorkspace}
                  onClick={() => void handleSaveCustomOverrides()}
                >
                  {isUpdatingDomain ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Save className="h-3.5 w-3.5" />
                  )}
                  <span>ذخیره پارامترهای دامنه</span>
                </Button>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Section 2: 10-Stage Dynamic Prompt Studio */}
      <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="text-sm sm:text-base font-bold text-foreground">
              استودیوی داینامیک پرامپت‌ها (۱۰ مرحله پایپ‌لاین)
            </h2>
            <p className="text-xs text-muted-foreground">
              تمام پرامپت‌های جست‌وجو، استخراج موجودیت، تحلیل جدول، تولید خروجی، بازبینی
              سند و چک‌لیست به‌صورت لایه‌ای و با متغیرهای پویا قابل ویرایش هستند.
            </p>
          </div>
          {isLoadingPrompts && (
            <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>در حال بارگذاری…</span>
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Stage Selector Rail */}
          <div className="lg:col-span-4 space-y-1.5">
            {resolvedPrompts.map((item) => {
              const active = activeStageView?.stage === item.stage;
              const isCustom =
                item.source === "workspace_template" ||
                item.source === "workspace_override" ||
                item.source === "tenant_template";
              return (
                <button
                  key={item.stage}
                  type="button"
                  onClick={() => setSelectedStage(item.stage)}
                  className={`w-full rounded-xl border px-3 py-2.5 text-right transition-colors cursor-pointer ${
                    active
                      ? "border-primary bg-primary/10"
                      : "border-border bg-background/60 hover:bg-secondary/60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-foreground truncate">
                      {item.label}
                    </span>
                    <span
                      dir="ltr"
                      className="text-[10.5px] font-mono text-muted-foreground tabular-nums shrink-0"
                    >
                      v{item.version}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-muted-foreground truncate">
                    <span className={isCustom ? "text-primary font-medium" : ""}>
                      {SOURCE_LABELS[item.source] ?? item.source}
                    </span>
                    {" · "}
                    <span dir="ltr" className="font-mono text-[10px]">
                      {item.stage}
                    </span>
                  </p>
                </button>
              );
            })}
          </div>

          {/* Prompt Editor & Live Preview */}
          <div className="lg:col-span-8 space-y-4">
            {activeStageView ? (
              <>
                <div className="rounded-xl border border-border bg-background/60 p-3.5 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="text-xs sm:text-sm font-bold text-foreground">
                        {activeStageView.label}
                      </h3>
                      <p className="text-[11.5px] text-muted-foreground mt-0.5">
                        {activeStageView.description}
                      </p>
                    </div>
                    <span className="text-[11px] text-muted-foreground persian-nums">
                      منبع فعال:{" "}
                      <strong className="text-foreground font-semibold">
                        {SOURCE_LABELS[activeStageView.source] ?? activeStageView.source}
                      </strong>
                    </span>
                  </div>

                  {/* Interactive Variable Insertion Actions */}
                  {activeStageView.variables.length > 0 && (
                    <div className="pt-1.5 border-t border-border/60 space-y-1.5">
                      <p className="text-[11px] text-muted-foreground">
                        درج متغیر پویا در{" "}
                        {activeField === "system" ? "پرامپت سیستمی" : "الگوی پیام کاربر"}:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {activeStageView.variables.map((v) => (
                          <button
                            key={v}
                            type="button"
                            dir="ltr"
                            onClick={() => handleInsertVariable(v)}
                            className="rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[11px] text-primary hover:border-primary hover:bg-primary/8 cursor-pointer transition-colors"
                          >
                            {`{{${v}}}`}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>

                <div className="space-y-3">
                  <div className="space-y-1.5">
                    <label
                      htmlFor="prompt-system-editor"
                      className="text-xs font-semibold text-foreground"
                    >
                      پرامپت سیستمی (System Prompt)
                    </label>
                    <Textarea
                      id="prompt-system-editor"
                      value={systemDraft}
                      onFocus={() => setActiveField("system")}
                      onChange={(e) => setSystemDraft(e.target.value)}
                      rows={6}
                      className="text-xs leading-6 bg-background font-sans"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="prompt-user-editor"
                      className="text-xs font-semibold text-foreground"
                    >
                      الگوی ورودی کاربر (User Template)
                    </label>
                    <Textarea
                      id="prompt-user-editor"
                      value={userDraft}
                      onFocus={() => setActiveField("user")}
                      onChange={(e) => setUserDraft(e.target.value)}
                      rows={4}
                      className="text-xs leading-6 bg-background font-sans"
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        type="button"
                        size="sm"
                        disabled={isSavingPrompt || !canManageWorkspace}
                        onClick={() => void handleSavePrompt()}
                        className="min-h-9"
                      >
                        {isSavingPrompt ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Save className="h-3.5 w-3.5" />
                        )}
                        <span>ذخیره پرامپت برای فضای کاری</span>
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isPreviewing}
                        onClick={() => void handlePreview()}
                        className="min-h-9"
                      >
                        {isPreviewing ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                        <span>پیش‌نمایش زنده</span>
                      </Button>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      disabled={isResettingPrompt || !canManageWorkspace}
                      onClick={() => void handleResetPrompt()}
                      className="min-h-9 text-muted-foreground hover:text-foreground"
                    >
                      {isResettingPrompt ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <RotateCcw className="h-3.5 w-3.5" />
                      )}
                      <span>بازنشانی به پیش‌فرض دامنه</span>
                    </Button>
                  </div>

                  {isDirty && (
                    <p className="text-[11px] text-primary">
                      تغییرات ذخیره‌نشده دارید — برای اعمال در پایپ‌لاین دکمه «ذخیره پرامپت» را بزنید.
                    </p>
                  )}
                </div>

                {/* Live Rendered Prompt Preview */}
                {previewResult && (
                  <>
                    <Separator />
                    <div className="rounded-xl border border-border bg-background/50 p-3.5 space-y-2.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-foreground">
                          خروجی نهایی پس از جایگذاری متغیرها (پیش‌نمایش واقعی ارسال به مدل)
                        </span>
                        <span className="text-[11px] text-muted-foreground">
                          {SOURCE_LABELS[previewResult.source] ?? previewResult.source}
                        </span>
                      </div>
                      {previewResult.systemRendered && (
                        <div className="space-y-1">
                          <p className="text-[11px] font-medium text-muted-foreground">
                            System:
                          </p>
                          <pre className="whitespace-pre-wrap rounded-lg border border-border/70 bg-card p-2.5 text-[11.5px] leading-6 text-foreground/90 font-sans max-h-48 overflow-y-auto">
                            {previewResult.systemRendered}
                          </pre>
                        </div>
                      )}
                      {previewResult.userRendered && (
                        <div className="space-y-1">
                          <p className="text-[11px] font-medium text-muted-foreground">
                            User:
                          </p>
                          <pre className="whitespace-pre-wrap rounded-lg border border-border/70 bg-card p-2.5 text-[11.5px] leading-6 text-foreground/90 font-sans max-h-40 overflow-y-auto">
                            {previewResult.userRendered}
                          </pre>
                        </div>
                      )}
                    </div>
                  </>
                )}
              </>
            ) : (
              <div className="rounded-xl border border-border bg-background/60 p-6 text-center text-xs text-muted-foreground">
                در حال بارگذاری مراحل پرامپت فضای کاری…
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
});
