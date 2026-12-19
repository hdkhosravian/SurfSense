"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  Cpu,
  Download,
  FileSpreadsheet,
  FolderSync,
  GlobeLock,
  HardDrive,
  KeyRound,
  Layers,
  Loader2,
  Lock,
  Plug,
  Plus,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Wifi,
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DomainPromptStudio } from "@/components/workspace/domain-prompt-studio";
import { PersianRagSettings } from "@/components/workspace/persian-rag-settings";
import { SecurityCenterPanel } from "@/components/workspace/security-center-panel";
import type {
  EmbedProbeApiResponse,
  PersistedMcpServer,
  SystemStatusResponse,
} from "@/lib/v2-client";
import { toPersianDigits } from "@/lib/research-engine";
import { validateSafeHttpUrl } from "@/lib/security";
import type {
  ApiConnection,
  DomainProfileConfig,
  EgressHost,
  EmbeddingRunnerKind,
  ModelOption,
  ModelSlot,
  PersianEvalReport,
  PersianRagConfig,
  PluginServer,
  PromptStage,
  ReduceMotionMode,
  ResolvedPromptView,
} from "@/lib/types";

interface PrivacySettingsProps {
  airGapped: boolean;
  onToggleAirGapped: (enabled: boolean) => void;
  models: ModelOption[];
  selectedModelsBySlot: Record<ModelSlot, string>;
  onSelectModelForSlot: (slot: ModelSlot, modelId: string) => void;
  connections: ApiConnection[];
  onAddConnection: (conn: Omit<ApiConnection, "id" | "status">) => void;
  onTestConnection: (id: string) => Promise<void>;
  testingConnectionId: string | null;
  onToggleConnection: (id: string) => void;
  onDeleteConnection: (id: string) => void;
  egressHosts: EgressHost[];
  serverCeilingHosts?: string[];
  onAddEgressHost?: (host: string, purpose: string) => Promise<void>;
  onToggleEgressHost: (id: string) => void;
  onDeleteEgressHost?: (id: string) => Promise<void>;
  searxUrl: string;
  onChangeSearxUrl: (url: string) => void;
  officeSupportEnabled: boolean;
  onToggleOfficeSupport: (enabled: boolean) => void;
  plugins: Array<PluginServer | PersistedMcpServer>;
  syncingMcpId?: string | null;
  onTogglePlugin: (id: string) => void;
  onAddCustomPlugin: (name: string, url: string, description: string) => void;
  onDeletePlugin?: (id: string) => Promise<void>;
  onSyncPluginTools?: (id: string) => Promise<void>;
  reduceMotion: ReduceMotionMode;
  onChangeReduceMotion: (mode: ReduceMotionMode) => void;
  documentCount: number;
  totalDocumentBytes?: number;
  workspaceCount: number;
  systemStatus: SystemStatusResponse | null;
  onCheckUpdates: () => Promise<SystemStatusResponse>;
  onImportMarkdownArchive: () => void;
  ragConfig: PersianRagConfig;
  onUpdateRagConfig: (updater: (prev: PersianRagConfig) => PersianRagConfig) => void;
  onProbeEmbedding: (draft: {
    runnerKind: EmbeddingRunnerKind;
    baseUrl: string;
    modelId: string;
    dimensions: number;
    sendDimensionsParam: boolean;
    queryPrefix?: string;
    documentPrefix?: string;
  }) => Promise<EmbedProbeApiResponse>;
  onBuildAndActivateIndex: (draft: {
    label: string;
    runnerKind: EmbeddingRunnerKind;
    baseUrl: string;
    modelId: string;
    dimensions: number;
    sendDimensionsParam: boolean;
    cosineFloor: number;
    queryPrefix?: string;
    documentPrefix?: string;
    maxTokens: number;
  }) => Promise<void>;
  onActivateExistingIndex: (indexId: string) => void;
  onRunPersianEval: () => Promise<PersianEvalReport | null>;
  lastEvalReport: PersianEvalReport | null;
  isProbingEmbedding: boolean;
  isReembedding: boolean;
  isRunningEval: boolean;
  activeWorkspaceId: string;
  activeWorkspaceName: string;
  onRotateActiveWorkspaceDek: () => Promise<boolean>;
  onRotateGlobalLibraryDek?: () => Promise<boolean>;
  onWipeEncryptedLocalCache: () => Promise<void>;
  initialTab?: string;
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
    body: Partial<DomainProfileConfig> & { name: string; baseDomainKey?: string }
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

const SLOT_LABELS: Record<ModelSlot, { title: string; subtitle: string }> = {
  text_gen: {
    title: "مدل گفت‌وگو و پژوهش (Text)",
    subtitle: "پاسخ‌گویی مستند، استدلال عمیق و عامل ویرایشگر",
  },
  image_gen: {
    title: "مدل تولید تصویر و اینفوگرافیک (Image)",
    subtitle: "ساخت تصویر و نمودار در کارگاه تولید",
  },
  audio_gen: {
    title: "مدل صداگذاری پادکست (Audio / TTS)",
    subtitle: "تولید پادکست دوگوینده بدون خروج متن",
  },
  speech_to_text: {
    title: "مدل تشخیص گفتار (Speech-to-Text)",
    subtitle: "پیاده‌سازی جلسات صوتی و دیکته فارسی",
  },
  embedder: {
    title: "مدل برداری‌سازی (Embedder)",
    subtitle: "جست‌وجوی معنایی ۳-لایه در Qdrant + PostgreSQL",
  },
};

export const PrivacySettings = React.memo(function PrivacySettings({
  airGapped,
  onToggleAirGapped,
  models,
  selectedModelsBySlot,
  onSelectModelForSlot,
  connections,
  onAddConnection,
  onTestConnection,
  testingConnectionId,
  onToggleConnection,
  onDeleteConnection,
  egressHosts,
  serverCeilingHosts = [],
  onAddEgressHost,
  onToggleEgressHost,
  onDeleteEgressHost,
  searxUrl,
  onChangeSearxUrl,
  officeSupportEnabled,
  onToggleOfficeSupport,
  plugins,
  syncingMcpId = null,
  onTogglePlugin,
  onAddCustomPlugin,
  onDeletePlugin,
  onSyncPluginTools,
  reduceMotion,
  onChangeReduceMotion,
  documentCount,
  totalDocumentBytes = 0,
  workspaceCount,
  systemStatus,
  onCheckUpdates,
  onImportMarkdownArchive,
  ragConfig,
  onUpdateRagConfig,
  onProbeEmbedding,
  onBuildAndActivateIndex,
  onActivateExistingIndex,
  onRunPersianEval,
  lastEvalReport,
  isProbingEmbedding,
  isReembedding,
  isRunningEval,
  activeWorkspaceId,
  activeWorkspaceName,
  onRotateActiveWorkspaceDek,
  onRotateGlobalLibraryDek,
  onWipeEncryptedLocalCache,
  initialTab = "domains",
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
}: PrivacySettingsProps) {
  const [activeSettingsTab, setActiveSettingsTab] = useState(initialTab);
  const [connDialogOpen, setConnDialogOpen] = useState(false);
  const [connName, setConnName] = useState("");
  const [connUrl, setConnUrl] = useState("http://127.0.0.1:1234/v1");
  const [connKind, setConnKind] =
    useState<ApiConnection["kind"]>("openai-compatible");
  const [connError, setConnError] = useState<string | null>(null);

  const [pluginDialogOpen, setPluginDialogOpen] = useState(false);
  const [pluginName, setPluginName] = useState("");
  const [newEgressHost, setNewEgressHost] = useState("");
  const [newEgressPurpose, setNewEgressPurpose] = useState("");
  const [pluginUrl, setPluginUrl] = useState("");
  const [pluginDesc, setPluginDesc] = useState("");
  const [pluginError, setPluginError] = useState<string | null>(null);

  const [localSearxInput, setLocalSearxInput] = useState(searxUrl);
  const [searxError, setSearxError] = useState<string | null>(null);
  const [updateStatus, setUpdateStatus] = useState<string | null>(null);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);

  React.useEffect(() => {
    if (initialTab) setActiveSettingsTab(initialTab);
  }, [initialTab]);

  return (
    <ScrollArea className="lg:h-full lg:min-h-0">
      <div className="mx-auto max-w-4xl space-y-5 pb-6">
        {/* Air-Gapped Primary Policy Banner */}
        <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="rounded-xl bg-primary/10 p-2.5 text-primary shrink-0">
                <ShieldCheck className="h-5 w-5" />
              </div>
              <div className="space-y-1">
                <h1 className="text-base sm:text-lg font-bold text-foreground">
                  تنظیمات کامل سامانه و سیاست ایزوله{" "}
                  <span dir="ltr" className="inline-block">
                    (Air-Gapped)
                  </span>
                </h1>
                <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                  مدیریت هر ۵ جایگاه مدل محلی، اتصال‌های OpenAI-Compatible و Ollama،
                  کنترل خروج شبکه، افزونه‌های MCP، بسته آفیس و منابع سیستم.
                </p>
              </div>
            </div>
            <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 rounded-xl bg-background/70 border border-border px-3.5 py-2.5">
              <span className="text-xs font-semibold text-foreground whitespace-nowrap">
                {airGapped ? "ایزوله کامل فعال" : "اتصال کنترل‌شده"}
              </span>
              <Switch
                checked={airGapped}
                onCheckedChange={(checked) => {
                  onToggleAirGapped(checked);
                  toast.success(
                    checked
                      ? "حالت کاملاً آفلاین فعال شد؛ تمام خروجی‌های شبکه مسدود هستند."
                      : "اتصال کنترل‌شده برای مدل‌ها و میزبان‌های مجاز فعال شد."
                  );
                }}
                aria-label="تغییر وضعیت حالت کاملاً آفلاین"
              />
            </div>
          </div>
        </section>

        {/* Organized 7-Tab Settings Suite */}
        <Tabs value={activeSettingsTab} onValueChange={setActiveSettingsTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 h-auto gap-1">
            <TabsTrigger value="domains" className="min-h-11 sm:min-h-10">
              <Layers className="h-3.5 w-3.5 shrink-0" />
              <span>دامنه و پرامپت‌ها</span>
            </TabsTrigger>
            <TabsTrigger value="security_center" className="min-h-11 sm:min-h-10">
              <KeyRound className="h-3.5 w-3.5 shrink-0" />
              <span>مرکز امنیت</span>
            </TabsTrigger>
            <TabsTrigger value="persian_rag" className="min-h-11 sm:min-h-10">
              <Sparkles className="h-3.5 w-3.5 shrink-0" />
              <span>موتور فارسی</span>
            </TabsTrigger>
            <TabsTrigger value="models" className="min-h-11 sm:min-h-10">
              <Cpu className="h-3.5 w-3.5 shrink-0" />
              <span>مدل‌ها و اتصال‌ها</span>
            </TabsTrigger>
            <TabsTrigger value="network" className="min-h-11 sm:min-h-10">
              <GlobeLock className="h-3.5 w-3.5 shrink-0" />
              <span>امنیت و شبکه</span>
            </TabsTrigger>
            <TabsTrigger value="plugins" className="min-h-11 sm:min-h-10">
              <Plug className="h-3.5 w-3.5 shrink-0" />
              <span>افزونه‌ها (MCP)</span>
            </TabsTrigger>
            <TabsTrigger value="general" className="min-h-11 sm:min-h-10">
              <SlidersHorizontal className="h-3.5 w-3.5 shrink-0" />
              <span>عمومی و منابع</span>
            </TabsTrigger>
          </TabsList>

          {/* TAB: Dynamic Domain Profiles & 10-Stage Prompt Studio */}
          <TabsContent value="domains" className="mt-0">
            <DomainPromptStudio
              activeWorkspaceId={activeWorkspaceId}
              activeWorkspaceName={activeWorkspaceName}
              activeDomainProfile={activeDomainProfile}
              domainProfiles={domainProfiles}
              resolvedPrompts={resolvedPrompts}
              isLoadingPrompts={isLoadingPrompts}
              onUpdateWorkspaceDomain={onUpdateWorkspaceDomain}
              onCreateCustomDomainProfile={onCreateCustomDomainProfile}
              onDeleteCustomDomainProfile={onDeleteCustomDomainProfile}
              onSavePromptTemplate={onSavePromptTemplate}
              onResetPromptTemplate={onResetPromptTemplate}
              onPreviewPromptTemplate={onPreviewPromptTemplate}
            />
          </TabsContent>

          {/* TAB 0: Security Center, Zero-Knowledge Vault, Key Rotation & Audit Log */}
          <TabsContent value="security_center" className="mt-0">
            <SecurityCenterPanel
              activeWorkspaceId={activeWorkspaceId}
              activeWorkspaceName={activeWorkspaceName}
              onRotateActiveWorkspaceDek={onRotateActiveWorkspaceDek}
              onRotateGlobalLibraryDek={onRotateGlobalLibraryDek}
              onWipeEncryptedLocalCache={onWipeEncryptedLocalCache}
            />
          </TabsContent>

          {/* TAB 1: Persian RAG Engine, URL+Dimensions Embedder & 6-Slice Eval */}
          <TabsContent value="persian_rag" className="mt-0">
            <PersianRagSettings
              airGapped={airGapped}
              ragConfig={ragConfig}
              onUpdateRagConfig={onUpdateRagConfig}
              onProbeEmbedding={onProbeEmbedding}
              onBuildAndActivateIndex={onBuildAndActivateIndex}
              onActivateExistingIndex={onActivateExistingIndex}
              onRunPersianEval={onRunPersianEval}
              lastEvalReport={lastEvalReport}
              isProbingEmbedding={isProbingEmbedding}
              isReembedding={isReembedding}
              isRunningEval={isRunningEval}
            />
          </TabsContent>

          {/* TAB 1: Models across all 5 Slots + OpenAI-Compatible Connections */}
          <TabsContent value="models" className="space-y-5 mt-0">
            <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-5">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  انتخاب مدل در هر ۵ جایگاه پردازشی
                </h2>
                <p className="text-xs text-muted-foreground mt-1">
                  هر جایگاه به‌صورت مستقل می‌تواند از مدل محلی (GGUF / ONNX / Whisper)
                  یا درگاه تأییدشده استفاده کند.
                </p>
              </div>

              {(Object.keys(SLOT_LABELS) as ModelSlot[]).map((slot) => {
                const slotModels = models.filter((m) => m.slot === slot);
                const selectedId = selectedModelsBySlot[slot];
                return (
                  <div key={slot} className="space-y-2.5 pt-2 border-t border-border/70">
                    <div>
                      <h3 className="text-sm font-semibold text-foreground">
                        {SLOT_LABELS[slot].title}
                      </h3>
                      <p className="text-xs text-muted-foreground">
                        {SLOT_LABELS[slot].subtitle}
                      </p>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {slotModels.map((model) => {
                        const isSelected = selectedId === model.id;
                        const isBlocked = !model.isLocal && airGapped;
                        return (
                          <button
                            key={model.id}
                            type="button"
                            disabled={isBlocked}
                            onClick={() => {
                              onSelectModelForSlot(slot, model.id);
                              toast.success(`مدل «${model.name}» انتخاب شد.`);
                            }}
                            className={`flex flex-col justify-between rounded-xl border p-3.5 text-right transition-colors ${
                              isBlocked
                                ? "border-border bg-muted/40 opacity-55 cursor-not-allowed"
                                : isSelected
                                  ? "border-primary bg-primary/8 cursor-pointer"
                                  : "border-border bg-background/60 hover:bg-muted/60 cursor-pointer"
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center justify-between gap-2 text-[11px]">
                                <span className="font-medium text-primary">
                                  {model.provider}
                                </span>
                                {model.recommended && (
                                  <span className="text-saffron font-semibold">
                                    پیشنهادی
                                  </span>
                                )}
                              </div>
                              <p className="text-xs sm:text-sm font-bold text-foreground" dir="ltr">
                                {model.name}
                              </p>
                            </div>
                            <div className="mt-3 pt-2.5 border-t border-border/70 space-y-0.5 text-[11px] text-muted-foreground">
                              <p>
                                {model.quantization} · {model.ramRequirement}
                              </p>
                              <p>ظرفیت: {model.contextWindow}</p>
                              {isBlocked && (
                                <p className="pt-1 text-destructive flex items-center gap-1">
                                  <Lock className="h-3 w-3" />
                                  <span>در حالت آفلاین مسدود است</span>
                                </p>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </section>

            {/* OpenAI-Compatible, Ollama & Subscription Connections */}
            <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    اتصال‌های API (Ollama، LM Studio، vLLM و اشتراک‌ها)
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    کلیدها با رمزنگاری پوششی در کلیددان سیستم‌عامل ذخیره می‌شوند.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="min-h-10"
                  onClick={() => setConnDialogOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  <span>افزودن اتصال جدید</span>
                </Button>
              </div>

              <Separator />

              <div className="space-y-3">
                {connections.map((conn) => (
                  <div
                    key={conn.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-border bg-background/60 p-4"
                  >
                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {conn.name}
                        </span>
                        <span
                          className={`text-[11px] font-medium ${
                            conn.status === "connected"
                              ? "text-emerald-700 dark:text-emerald-400"
                              : conn.status === "error"
                                ? "text-destructive"
                                : "text-muted-foreground"
                          }`}
                        >
                          {conn.status === "connected"
                            ? "متصل و آماده"
                            : conn.status === "error"
                              ? "مسدود یا نامعتبر"
                              : "آزمایش‌نشده"}
                        </span>
                      </div>
                      <p dir="ltr" className="text-xs font-mono text-muted-foreground truncate">
                        {conn.baseUrl}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={testingConnectionId === conn.id}
                        onClick={() => void onTestConnection(conn.id)}
                      >
                        {testingConnectionId === conn.id ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <Wifi className="h-3.5 w-3.5" />
                        )}
                        <span>آزمایش</span>
                      </Button>
                      <Switch
                        checked={conn.enabled}
                        onCheckedChange={() => onToggleConnection(conn.id)}
                        aria-label={`فعال‌سازی اتصال ${conn.name}`}
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon-sm"
                        aria-label={`حذف اتصال ${conn.name}`}
                        onClick={() => {
                          onDeleteConnection(conn.id);
                          toast.info(`اتصال «${conn.name}» حذف شد.`);
                        }}
                        className="text-muted-foreground hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </TabsContent>

          {/* TAB 2: Network, SearXNG, Egress & Office Support */}
          <TabsContent value="network" className="space-y-5 mt-0">
            <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
              <div>
                <h2 className="text-base font-bold text-foreground">
                  فهرست مجاز خروج شبکه (Egress Allowlist)
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  در حالت آفلاین همه میزبان‌ها مسدود هستند؛ پس از آزادسازی کنترل‌شده،
                  تنها میزبان‌های تأییدشده مجاز خواهند بود.
                </p>
              </div>
              <Separator />
              <div className="space-y-3">
                {serverCeilingHosts.length > 0 && (
                  <div className="rounded-xl border border-primary/25 bg-primary/5 px-3.5 py-2.5 text-xs text-muted-foreground">
                    <span className="font-semibold text-foreground">سقف امنیتی سرور (ALLOWED_OUTBOUND_HOSTS): </span>
                    <span dir="ltr" className="font-mono">{serverCeilingHosts.join(", ")}</span>
                  </div>
                )}

                {onAddEgressHost && (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const h = newEgressHost.trim();
                      if (!h) return;
                      void onAddEgressHost(h, newEgressPurpose.trim() || "اتصال کنترل‌شده وب/API").then(() => {
                        setNewEgressHost("");
                        setNewEgressPurpose("");
                      });
                    }}
                    className="grid grid-cols-1 sm:grid-cols-12 gap-2 rounded-xl border border-border bg-muted/30 p-3"
                  >
                    <Input
                      dir="ltr"
                      value={newEgressHost}
                      onChange={(e) => setNewEgressHost(e.target.value)}
                      placeholder="api.example.com یا *.example.org"
                      className="sm:col-span-5 font-mono text-xs text-left"
                    />
                    <Input
                      value={newEgressPurpose}
                      onChange={(e) => setNewEgressPurpose(e.target.value)}
                      placeholder="هدف اتصال (مثلاً: وب‌هوک یا مدل سازمانی)"
                      className="sm:col-span-5 text-xs"
                    />
                    <Button type="submit" size="sm" className="sm:col-span-2 min-h-9">
                      <Plus className="h-4 w-4" />
                      <span>افزودن</span>
                    </Button>
                  </form>
                )}

                {egressHosts.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start justify-between gap-3 rounded-xl border border-border bg-background/60 p-3.5"
                  >
                    <div className="space-y-1 min-w-0">
                      <p className="text-xs font-mono font-semibold text-foreground truncate" dir="ltr">
                        {item.host}
                      </p>
                      <p className="text-xs text-muted-foreground leading-relaxed">
                        {item.purpose}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Switch
                        checked={item.allowed && !airGapped}
                        disabled={airGapped}
                        onCheckedChange={() => onToggleEgressHost(item.id)}
                        aria-label={`اجازه اتصال به ${item.host}`}
                      />
                      {onDeleteEgressHost && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => void onDeleteEgressHost(item.id)}
                          aria-label={`حذف ${item.host}`}
                          className="h-8 w-8 text-muted-foreground hover:text-destructive"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3.5">
                <h3 className="text-sm font-bold text-foreground">
                  نشانی موتور جست‌وجوی خصوصی SearXNG
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  برای جست‌وجوی وب خصوصی درون بخش «افزودن از وب» استفاده می‌شود.
                </p>
                <div className="flex gap-2">
                  <Input
                    dir="ltr"
                    value={localSearxInput}
                    onChange={(e) => {
                      setLocalSearxInput(e.target.value);
                      if (searxError) setSearxError(null);
                    }}
                    placeholder="https://search.internal.local"
                  />
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => {
                      const check = validateSafeHttpUrl(localSearxInput, {
                        allowPrivateHosts: true,
                      });
                      if (!check.valid || !check.normalized) {
                        setSearxError(
                          check.error ?? "نشانی سرور SearXNG معتبر نیست."
                        );
                        return;
                      }
                      setSearxError(null);
                      onChangeSearxUrl(check.normalized);
                      toast.success("نشانی سرور SearXNG ذخیره شد.");
                    }}
                  >
                    ذخیره
                  </Button>
                </div>
                {searxError && (
                  <p role="alert" className="text-xs text-destructive">
                    {searxError}
                  </p>
                )}
              </section>

              <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                      <FileSpreadsheet className="h-4 w-4 text-primary" />
                      <span>پشتیبانی اسناد آفیس (LibreOffice محلی)</span>
                    </h3>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      فعال‌سازی تبدیل آفلاین Word / PowerPoint به PDF و پیش‌نمایش
                      بصری اسناد اداری.
                    </p>
                  </div>
                  <Switch
                    checked={officeSupportEnabled}
                    onCheckedChange={(checked) => {
                      onToggleOfficeSupport(checked);
                      toast.success(
                        checked
                          ? "پشتیبانی LibreOffice محلی فعال شد."
                          : "موتور تبدیل آفیس غیرفعال شد."
                      );
                    }}
                    aria-label="تغییر وضعیت پشتیبانی LibreOffice"
                  />
                </div>
              </section>
            </div>
          </TabsContent>

          {/* TAB 3: MCP Plugins Registry + Custom MCP */}
          <TabsContent value="plugins" className="space-y-4 mt-0">
            <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-bold text-foreground">
                    افزونه‌ها و سرورهای MCP
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    همه افزونه‌های شخص ثالث پیش‌فرض خاموش هستند و هنگام اجرا مجوز
                    می‌گیرند.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  className="min-h-10"
                  onClick={() => setPluginDialogOpen(true)}
                >
                  <Plus className="h-4 w-4" />
                  <span>افزودن سرور MCP سفارشی</span>
                </Button>
              </div>

              <Separator />

              <div className="space-y-3">
                {plugins.map((plugin) => {
                  const mcp = plugin as PersistedMcpServer;
                  const tools = Array.isArray(mcp.discoveredTools) ? mcp.discoveredTools : [];
                  const isSyncing = syncingMcpId === plugin.id;
                  return (
                    <div
                      key={plugin.id}
                      className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 rounded-xl border border-border bg-background/60 p-4"
                    >
                      <div className="space-y-1.5 min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="text-sm font-semibold text-foreground">
                            {plugin.name}
                          </p>
                          <span className="text-[11px] font-mono text-muted-foreground" dir="ltr">
                            {mcp.url || ""}
                          </span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-relaxed">
                          {plugin.description}
                        </p>
                        <p className="text-[11px] text-primary">
                          {plugin.transport} ·{" "}
                          {tools.length > 0
                            ? `${toPersianDigits(tools.length)} ابزار کشف‌شده: ${tools.map((t) => t.name).join("، ")}`
                            : plugin.verified
                              ? "تأییدشده در فهرست رسمی"
                              : "آماده همگام‌سازی JSON-RPC 2.0"}
                        </p>
                        {mcp.lastError && (
                          <p className="text-[11px] text-destructive">
                            خطای اخیر: {mcp.lastError}
                          </p>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        {onSyncPluginTools && (
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={isSyncing}
                            onClick={() => void onSyncPluginTools(plugin.id)}
                            className="h-8 text-xs gap-1"
                          >
                            {isSyncing ? (
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                            ) : (
                              <RefreshCw className="h-3.5 w-3.5" />
                            )}
                            <span>همگام‌سازی ابزارها</span>
                          </Button>
                        )}
                        <Switch
                          checked={plugin.enabled}
                          onCheckedChange={() => onTogglePlugin(plugin.id)}
                          aria-label={`فعال‌سازی افزونه ${plugin.name}`}
                        />
                        {onDeletePlugin && (
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            onClick={() => void onDeletePlugin(plugin.id)}
                            aria-label={`حذف سرور ${plugin.name}`}
                            className="h-8 w-8 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </TabsContent>

          {/* TAB 4: General, Reduce Motion, Storage, Resources, Import & Updates */}
          <TabsContent value="general" className="space-y-5 mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3.5">
                <h2 className="text-sm font-bold text-foreground">
                  کاهش حرکت و انیمیشن (Reduce Motion)
                </h2>
                <p className="text-xs text-muted-foreground">
                  کنترل جابه‌جایی‌های رابط کاربری برای خوانش آرام‌تر یا سیستم‌های سبک.
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { id: "system", label: "مطابق سیستم" },
                      { id: "on", label: "روشن" },
                      { id: "off", label: "خاموش" },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onChangeReduceMotion(opt.id);
                        toast.success(`تنظیم کاهش حرکت روی «${opt.label}» ذخیره شد.`);
                      }}
                      className={`min-h-10 rounded-xl border px-2 py-2 text-xs font-medium cursor-pointer ${
                        reduceMotion === opt.id
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>

              <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3.5">
                <h2 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <HardDrive className="h-4 w-4 text-primary" />
                  <span>معماری ذخیره‌سازی و منابع سامانه</span>
                </h2>
                <p className="rounded-lg border border-border bg-background px-3 py-2 text-xs text-muted-foreground truncate">
                  {systemStatus?.backendConnected
                    ? `بک‌اند ابری متصل · PostgreSQL 17 · Qdrant سه‌لایه · ذخیره‌سازی ${systemStatus.backendStatus?.blobDriver === "s3" ? "S3" : "محلی"}`
                    : "حافظه رمزنگاری‌شده مرورگر (حالت پیش‌نمایش مستقل · آماده اتصال به بک‌اند)"}
                </p>
                {systemStatus?.backendConnected && (
                  <p className="text-[11px] text-muted-foreground persian-nums">
                    پایگاه‌داده:{" "}
                    <strong className="text-foreground">
                      {systemStatus.backendStatus?.postgresConnected ? "متصل" : "آفلاین"}
                    </strong>
                    {" · "}
                    موتور برداری Qdrant:{" "}
                    <strong className="text-foreground">
                      {systemStatus.backendStatus?.qdrantConnected ? "متصل" : "آفلاین"}
                    </strong>
                    {" · "}
                    صف Redis:{" "}
                    <strong className="text-foreground">
                      {systemStatus.backendStatus?.redisConnected ? "متصل" : "آفلاین"}
                    </strong>
                  </p>
                )}
                <div className="grid grid-cols-3 gap-2 text-xs persian-nums tabular-nums">
                  <div className="rounded-lg bg-background/70 border border-border p-2.5">
                    <span className="text-muted-foreground block">فضاهای کاری</span>
                    <strong className="text-sm text-foreground">
                      {toPersianDigits(workspaceCount)}
                    </strong>
                  </div>
                  <div className="rounded-lg bg-background/70 border border-border p-2.5">
                    <span className="text-muted-foreground block">اسناد فعال</span>
                    <strong className="text-sm text-foreground">
                      {toPersianDigits(documentCount)}
                    </strong>
                  </div>
                  <div className="rounded-lg bg-background/70 border border-border p-2.5">
                    <span className="text-muted-foreground block">حجم اسناد</span>
                    <strong className="text-sm text-foreground">
                      {totalDocumentBytes >= 1024 * 1024
                        ? `${toPersianDigits((totalDocumentBytes / (1024 * 1024)).toFixed(1))} مگابایت`
                        : `${toPersianDigits(Math.max(1, Math.round(totalDocumentBytes / 1024)))} کیلوبایت`}
                    </strong>
                  </div>
                </div>
              </section>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <FolderSync className="h-4 w-4 text-primary" />
                  <span>درون‌ریزی از یادداشت‌های Markdown / نسخه ابری</span>
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  آرشیو یادداشت‌ها یا خروجی پیشین خود را یکجا وارد فضای کاری فعلی کنید.
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="min-h-10"
                  onClick={onImportMarkdownArchive}
                >
                  <Download className="h-4 w-4" />
                  <span>درون‌ریزی بسته نمونه Markdown</span>
                </Button>
              </section>

              <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
                <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                  <CheckCircle2 className="h-4 w-4 text-primary" />
                  <span>به‌روزرسانی‌های امضاشده نرم‌افزار</span>
                </h3>
                <p className="text-xs text-muted-foreground leading-relaxed">
                  نسخه فعلی: {systemStatus?.appVersion ?? "۲.۴.۰"} فارسی · بررسی به‌روزرسانی تنها به درخواست شما از طریق سرور انجام می‌شود.
                </p>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="min-h-10"
                    disabled={isCheckingUpdate}
                    onClick={async () => {
                      setIsCheckingUpdate(true);
                      try {
                        const status = await onCheckUpdates();
                        setUpdateStatus(
                          `آخرین نسخه پایدار (${status.latestVersion}) نصب و ${toPersianDigits(status.serviceCount)} سرویس API متصل است.`
                        );
                        toast.success("وضعیت نسخه و سلامت سرویس‌های API تأیید شد.");
                      } catch {
                        toast.error("بررسی وضعیت سرور با خطا مواجه شد.");
                      } finally {
                        setIsCheckingUpdate(false);
                      }
                    }}
                  >
                    {isCheckingUpdate ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    <span>بررسی نسخه جدید</span>
                  </Button>
                  {updateStatus && (
                    <span className="text-xs text-primary">{updateStatus}</span>
                  )}
                </div>
              </section>
            </div>
          </TabsContent>
        </Tabs>

        {/* Add OpenAI-Compatible Connection Dialog */}
        <Dialog open={connDialogOpen} onOpenChange={setConnDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>افزودن اتصال مدل OpenAI-Compatible</DialogTitle>
              <DialogDescription>
                سرور محلی (Ollama / LM Studio / vLLM) یا درگاه سازمانی خود را معرفی کنید.
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!connName.trim()) {
                  setConnError("نام اتصال الزامی است.");
                  return;
                }
                const check = validateSafeHttpUrl(connUrl, {
                  allowPrivateHosts: true,
                });
                if (!check.valid || !check.normalized) {
                  setConnError(check.error ?? "نشانی پایه اتصال معتبر نیست.");
                  return;
                }
                setConnError(null);
                onAddConnection({
                  name: connName.trim(),
                  baseUrl: check.normalized,
                  kind: connKind,
                  enabled: true,
                  modelsCount: 1,
                });
                setConnName("");
                setConnDialogOpen(false);
                toast.success("اتصال جدید به فهرست مدل‌ها اضافه شد.");
              }}
              className="space-y-4"
            >
              <div className="space-y-1.5">
                <label htmlFor="conn-name" className="text-xs font-medium text-foreground">
                  نام اتصال
                </label>
                <Input
                  id="conn-name"
                  value={connName}
                  onChange={(e) => {
                    setConnName(e.target.value);
                    if (connError) setConnError(null);
                  }}
                  placeholder="مثلاً: سرور LM Studio داخلی"
                />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="conn-url" className="text-xs font-medium text-foreground">
                  نشانی پایه (Base URL)
                </label>
                <Input
                  id="conn-url"
                  dir="ltr"
                  value={connUrl}
                  onChange={(e) => {
                    setConnUrl(e.target.value);
                    if (connError) setConnError(null);
                  }}
                  placeholder="http://127.0.0.1:1234/v1"
                />
              </div>
              {connError && (
                <p role="alert" className="text-xs text-destructive">
                  {connError}
                </p>
              )}
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "openai-compatible", label: "OpenAI-Compatible" },
                    { id: "ollama", label: "Ollama محلی" },
                    { id: "claude-plan", label: "Claude Plan" },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setConnKind(item.id)}
                    className={`rounded-lg border px-3 py-1.5 text-xs cursor-pointer ${
                      connKind === item.id
                        ? "border-primary bg-primary/10 text-primary font-medium"
                        : "border-border text-muted-foreground"
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setConnDialogOpen(false)}>
                  انصراف
                </Button>
                <Button type="submit">افزودن اتصال</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        {/* Add Custom MCP Server Dialog */}
        <Dialog open={pluginDialogOpen} onOpenChange={setPluginDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>افزودن سرور MCP سفارشی</DialogTitle>
              <DialogDescription>
                نشانی سرور MCP درون‌سازمانی یا اختصاصی خود را برای استفاده در حالت
                عامل هوشمند وارد کنید.
              </DialogDescription>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!pluginName.trim()) {
                  setPluginError("نام سرور MCP نمی‌تواند خالی باشد.");
                  return;
                }
                const check = validateSafeHttpUrl(pluginUrl, {
                  allowPrivateHosts: true,
                });
                if (!check.valid || !check.normalized) {
                  setPluginError(check.error ?? "نشانی سرور MCP معتبر نیست.");
                  return;
                }
                setPluginError(null);
                onAddCustomPlugin(
                  pluginName.trim(),
                  check.normalized,
                  pluginDesc.trim() || "سرور MCP سفارشی اضافه‌شده توسط کاربر"
                );
                setPluginName("");
                setPluginUrl("");
                setPluginDesc("");
                setPluginDialogOpen(false);
                toast.success("سرور MCP سفارشی با موفقیت ثبت شد.");
              }}
              className="space-y-4"
            >
              <Input
                value={pluginName}
                onChange={(e) => {
                  setPluginName(e.target.value);
                  if (pluginError) setPluginError(null);
                }}
                placeholder="نام سرور MCP (مثلاً: سامانه مستندات داخلی)"
              />
              <Input
                dir="ltr"
                value={pluginUrl}
                onChange={(e) => {
                  setPluginUrl(e.target.value);
                  if (pluginError) setPluginError(null);
                }}
                placeholder="https://mcp.internal.local/stream"
              />
              <Input
                value={pluginDesc}
                onChange={(e) => setPluginDesc(e.target.value)}
                placeholder="توضیح کوتاه قابلیت‌ها"
              />
              {pluginError && (
                <p role="alert" className="text-xs text-destructive">
                  {pluginError}
                </p>
              )}
              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setPluginDialogOpen(false)}>
                  انصراف
                </Button>
                <Button type="submit">ثبت سرور MCP</Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </ScrollArea>
  );
});
