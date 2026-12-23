"use client";

import React, { useEffect, useState } from "react";
import {
  Cpu,
  Download,
  FolderSync,
  GlobeLock,
  HardDrive,
  KeyRound,
  Layers,
  Loader2,
  Plug,
  RefreshCw,
  ShieldCheck,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DomainPromptStudio } from "@/components/workspace/domain-prompt-studio";
import type { SettingsSlice } from "@/components/workspace/hooks/use-settings-slice";
import { PersianRagSettings } from "@/components/workspace/persian-rag-settings";
import { SecurityCenterPanel } from "@/components/workspace/security-center-panel";
import { JobPackSettings } from "@/components/workspace/settings/job-pack-settings";
import { McpSettings } from "@/components/workspace/settings/mcp-settings";
import { ModelSettings } from "@/components/workspace/settings/model-settings";
import { NetworkSettings } from "@/components/workspace/settings/network-settings";
import { toPersianDigits } from "@/lib/research-engine";

interface PrivacySettingsProps {
  settings: SettingsSlice;
  activeWorkspaceId: string;
  activeWorkspaceName: string;
  /** The stored switch of the open workspace. */
  airGapped: boolean;
  onSetAirGapped: (enabled: boolean) => Promise<void>;
  /** The owner or an admin of the open workspace. Others see the switch without using it. */
  canManageWorkspace: boolean;
  isWorkspaceOwner: boolean;
  documentCount: number;
  totalDocumentBytes: number;
  workspaceCount: number;
  onImportMarkdownArchive: () => void;
  onRotateActiveWorkspaceDek: () => Promise<boolean>;
  onRotateGlobalLibraryDek?: () => Promise<boolean>;
  initialTab?: string;
  domain: Omit<
    React.ComponentProps<typeof DomainPromptStudio>,
    | "activeWorkspaceId"
    | "activeWorkspaceName"
    | "canManageWorkspace"
    | "domainProfiles"
    | "onCreateCustomDomainProfile"
    | "onDeleteCustomDomainProfile"
  >;
}

const TABS = [
  { id: "domains", label: "دامنه و پرامپت‌ها", icon: Layers },
  { id: "security_center", label: "مرکز امنیت", icon: KeyRound },
  { id: "persian_rag", label: "موتور فارسی", icon: Sparkles },
  { id: "models", label: "مدل‌ها و اتصال‌ها", icon: Cpu },
  { id: "network", label: "امنیت و شبکه", icon: GlobeLock },
  { id: "plugins", label: "افزونه‌ها (MCP)", icon: Plug },
  { id: "general", label: "عمومی و منابع", icon: SlidersHorizontal },
];

const MOTION_OPTIONS = [
  { id: "system", label: "مطابق سیستم" },
  { id: "on", label: "روشن" },
  { id: "off", label: "خاموش" },
] as const;

function fileSize(bytes: number): string {
  return bytes >= 1024 * 1024
    ? `${toPersianDigits((bytes / (1024 * 1024)).toFixed(1))} مگابایت`
    : `${toPersianDigits(Math.round(bytes / 1024))} کیلوبایت`;
}

function OfflineSwitch({
  title,
  text,
  checked,
  onChange,
  disabled = false,
}: {
  title: string;
  text: string;
  checked: boolean;
  onChange: (enabled: boolean) => Promise<void>;
  disabled?: boolean;
}) {
  const [saving, setSaving] = useState(false);
  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-border bg-background/70 px-3.5 py-3">
      <div className="space-y-0.5 min-w-0">
        <p className="text-xs font-semibold text-foreground truncate">{title}</p>
        <p className="text-[11px] text-muted-foreground leading-relaxed">{text}</p>
      </div>
      <Switch
        checked={checked}
        disabled={disabled || saving}
        onCheckedChange={async (enabled) => {
          setSaving(true);
          await onChange(enabled);
          setSaving(false);
        }}
        aria-label={`حالت آفلاین ${title}`}
      />
    </div>
  );
}

function ServiceStatus({ settings, counts }: { settings: SettingsSlice; counts: Array<[string, string]> }) {
  const { systemStatus, refreshSystemStatus } = settings;
  const [checking, setChecking] = useState(false);
  const services = systemStatus?.backendStatus;
  const word = (up?: boolean) => (up ? "در دسترس" : "خارج از دسترس");
  return (
    <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3.5">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-sm font-bold text-foreground flex items-center gap-1.5">
          <HardDrive className="h-4 w-4 text-primary" />
          <span>سرویس‌ها</span>
        </h2>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={checking}
          onClick={async () => {
            setChecking(true);
            await refreshSystemStatus();
            setChecking(false);
          }}
        >
          {checking ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
          <span>بررسی دوباره</span>
        </Button>
      </div>
      {systemStatus?.backendConnected ? (
        <dl className="grid grid-cols-2 gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <dt>پایگاه داده</dt>
          <dd className="text-foreground">{word(services?.postgresConnected)}</dd>
          <dt>موتور جست‌وجو (Qdrant)</dt>
          <dd className="text-foreground">{word(services?.qdrantConnected)}</dd>
          <dt>صف کارها (Redis)</dt>
          <dd className="text-foreground">{word(services?.redisConnected)}</dd>
          <dt>نگهداری فایل</dt>
          <dd className="text-foreground">{services?.blobDriver === "s3" ? "S3" : "دیسک سرور"}</dd>
          <dt>نسخه سرور</dt>
          <dd className="text-foreground persian-nums">{toPersianDigits(systemStatus.appVersion)}</dd>
        </dl>
      ) : (
        <p className="text-xs text-muted-foreground">
          {systemStatus
            ? "سرور اصلی متصل نیست. در حالت پیش‌نمایش، داده‌ها نمونه‌اند و سرویس‌های واقعی به کار نمی‌روند."
            : "وضعیت سرور هنوز خوانده نشده است."}
        </p>
      )}
      <div className="grid grid-cols-3 gap-2 text-xs persian-nums tabular-nums">
        {counts.map(([label, value]) => (
          <div key={label} className="rounded-lg bg-background/70 border border-border p-2.5">
            <span className="text-muted-foreground block">{label}</span>
            <strong className="text-sm text-foreground">{value}</strong>
          </div>
        ))}
      </div>
    </section>
  );
}

export function PrivacySettings({
  settings,
  activeWorkspaceId,
  activeWorkspaceName,
  airGapped,
  onSetAirGapped,
  canManageWorkspace,
  isWorkspaceOwner,
  documentCount,
  totalDocumentBytes,
  workspaceCount,
  onImportMarkdownArchive,
  onRotateActiveWorkspaceDek,
  onRotateGlobalLibraryDek,
  initialTab = "domains",
  domain,
}: PrivacySettingsProps) {
  const [activeTab, setActiveTab] = useState(initialTab);
  useEffect(() => setActiveTab(initialTab), [initialTab]);

  return (
    <ScrollArea className="lg:h-full lg:min-h-0">
      <div className="mx-auto max-w-4xl space-y-5 pb-6">
        <section className="rounded-2xl border border-border bg-card p-4 sm:p-6 space-y-4">
          <div className="flex items-start gap-3">
            <div className="rounded-xl bg-primary/10 p-2.5 text-primary shrink-0">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div className="space-y-1">
              <h1 className="text-base sm:text-lg font-bold text-foreground">حالت آفلاین</h1>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed max-w-2xl">
                در حالت آفلاین، سرور هیچ میزبان بیرونی را فراخوانی نمی‌کند: نه مدل، نه وب و نه MCP. مدل‌های روی همین
                شبکه کار می‌کنند.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <OfflineSwitch
              title={`فضای «${activeWorkspaceName}»`}
              text={
                canManageWorkspace
                  ? "برای همه اعضای این فضا یکی است."
                  : "فقط مالک یا مدیر این فضا می‌تواند آن را عوض کند."
              }
              checked={airGapped}
              disabled={!canManageWorkspace}
              onChange={onSetAirGapped}
            />
            <OfflineSwitch
              title="کتابخانه سراسری من"
              text="برای سندهای کتابخانه شما، بیرون از فضاهای کاری."
              checked={settings.libraryAirGapped}
              onChange={settings.setLibraryAirGapped}
            />
          </div>
        </section>

        {settings.settingsLoadState === "failed" && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-destructive/40 bg-card p-4 text-xs text-destructive"
          >
            <span>بخشی از تنظیمات از سرور خوانده نشد؛ آنچه می‌بینید شاید کامل نباشد.</span>
            <Button type="button" size="sm" variant="outline" onClick={() => void settings.reloadSettings()}>
              <RefreshCw className="h-4 w-4" />
              <span>تلاش دوباره</span>
            </Button>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 h-auto gap-1">
            {TABS.map(({ id, label, icon: Icon }) => (
              <TabsTrigger key={id} value={id} className="min-h-11 sm:min-h-10">
                <Icon className="h-3.5 w-3.5 shrink-0" />
                <span>{label}</span>
              </TabsTrigger>
            ))}
          </TabsList>

          <TabsContent value="domains" className="space-y-5 mt-0">
            <DomainPromptStudio
              {...domain}
              activeWorkspaceId={activeWorkspaceId}
              activeWorkspaceName={activeWorkspaceName}
              canManageWorkspace={canManageWorkspace}
              domainProfiles={settings.domainProfiles}
              onCreateCustomDomainProfile={settings.createCustomDomainProfile}
              onDeleteCustomDomainProfile={settings.deleteCustomDomainProfile}
            />
            <JobPackSettings settings={settings} />
          </TabsContent>

          <TabsContent value="security_center" className="mt-0">
            <SecurityCenterPanel
              activeWorkspaceId={activeWorkspaceId}
              activeWorkspaceName={activeWorkspaceName}
              onRotateActiveWorkspaceDek={onRotateActiveWorkspaceDek}
              onRotateGlobalLibraryDek={onRotateGlobalLibraryDek}
            />
          </TabsContent>

          <TabsContent value="persian_rag" className="mt-0">
            <PersianRagSettings settings={settings} />
          </TabsContent>

          <TabsContent value="models" className="space-y-5 mt-0">
            <ModelSettings settings={settings} workspaceName={activeWorkspaceName} isOwner={isWorkspaceOwner} />
          </TabsContent>

          <TabsContent value="network" className="space-y-5 mt-0">
            <NetworkSettings settings={settings} airGapped={airGapped} />
          </TabsContent>

          <TabsContent value="plugins" className="mt-0">
            <McpSettings settings={settings} />
          </TabsContent>

          <TabsContent value="general" className="space-y-5 mt-0">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3.5">
                <h2 className="text-sm font-bold text-foreground">کاهش حرکت</h2>
                <p className="text-xs text-muted-foreground">
                  جابه‌جایی‌ها و پویانمایی رابط کاربری را کم می‌کند.
                </p>
                <div className="grid grid-cols-3 gap-2" role="radiogroup" aria-label="کاهش حرکت">
                  {MOTION_OPTIONS.map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={settings.reduceMotion === opt.id}
                      onClick={() => void settings.setReduceMotion(opt.id)}
                      className={`min-h-10 rounded-xl border px-2 py-2 text-xs font-medium cursor-pointer ${
                        settings.reduceMotion === opt.id
                          ? "border-primary bg-primary/10 text-primary"
                          : "border-border bg-background text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </section>

              <ServiceStatus
                settings={settings}
                counts={[
                  ["فضاهای کاری", toPersianDigits(workspaceCount)],
                  ["اسناد این فضا", toPersianDigits(documentCount)],
                  ["حجم اسناد بازشده", fileSize(totalDocumentBytes)],
                ]}
              />
            </div>

            <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
              <h3 className="text-sm font-bold text-foreground flex items-center gap-1.5">
                <FolderSync className="h-4 w-4 text-primary" />
                <span>درون‌ریزی یادداشت‌های Markdown</span>
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed">
                فایل‌های Markdown یا متنی، یا یک ZIP از آن‌ها را به فضای کاری فعلی بیفزایید.
              </p>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="min-h-10"
                onClick={onImportMarkdownArchive}
              >
                <Download className="h-4 w-4" />
                <span>انتخاب فایل</span>
              </Button>
            </section>
          </TabsContent>
        </Tabs>
      </div>
    </ScrollArea>
  );
}
