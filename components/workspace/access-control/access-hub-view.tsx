"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  Check,
  Copy,
  ExternalLink,
  Folder,
  Globe,
  History,
  KeyRound,
  Layers,
  Link2,
  Lock,
  LogIn,
  Search,
  Share2,
  ShieldAlert,
  ShieldCheck,
  Trash2,
  UserCheck,
  UserX,
  Users,
} from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  GRANT_STATUS_LABELS_FA,
  isGrantExpired,
  RESOURCE_TYPE_LABELS_FA,
  ROLE_LABELS_FA,
} from "@/lib/access-control/permission-resolver";
import type {
  AccessGrant,
  CollaboratorSummary,
  GrantRole,
  ShareLinkRecord,
  ShareTargetContext,
} from "@/lib/access-control/types";
import type {
  PendingDekRotationPrompt,
  PendingHashShareRedemption,
} from "@/components/workspace/access-control/use-access-control";
import { toPersianDigits } from "@/lib/research-engine";
import type { SecurityAuditEvent } from "@/lib/vault-crypto/types";

interface AccessHubViewProps {
  isCloudMode: boolean;
  authBusy: boolean;
  onSignIn: () => void;
  isBusy: boolean;
  collaborators: CollaboratorSummary[];
  issuedGrants: AccessGrant[];
  shareLinks: ShareLinkRecord[];
  incomingGrants: AccessGrant[];
  auditEvents: SecurityAuditEvent[];
  activeWorkspaceTarget: ShareTargetContext;
  globalLibraryTarget: ShareTargetContext;
  pendingDekRotationPrompt: PendingDekRotationPrompt | null;
  onDismissDekRotationPrompt: () => void;
  onRotateContainerDek: (prompt: PendingDekRotationPrompt) => Promise<void>;
  pendingHashShare: PendingHashShareRedemption | null;
  onDismissPendingHashShare: () => void;
  onOpenShareModal: (target: ShareTargetContext) => void;
  onUpdateGrantRole: (grantId: string, role: GrantRole) => Promise<void>;
  onRevokeGrant: (grantId: string) => Promise<void>;
  onRevokeAllForCollaborator: (email: string) => Promise<void>;
  onRevokeShareLink: (linkId: string) => Promise<void>;
  onRespondIncomingGrant: (
    grantId: string,
    decision: "accept" | "decline"
  ) => Promise<void>;
  onOpenSharedGrant: (grant: AccessGrant) => Promise<void>;
  onRedeemShareLinkInput: (rawInput: string) => Promise<unknown>;
}

const ACCESS_AUDIT_LABELS: Record<string, string> = {
  access_granted: "اعطای دسترسی جدید",
  access_role_changed: "تغییر نقش همکار",
  access_override_set: "استثنای سطح پوشه یا سند",
  access_revoked: "لغو دسترسی همکار",
  share_link_created: "ایجاد لینک زمان‌دار",
  share_link_redeemed: "فعال‌سازی لینک اشتراک‌گذاری",
  share_link_revoked: "لغو لینک اشتراک‌گذاری",
};

const ACCESS_AUDIT_TYPES = new Set(Object.keys(ACCESS_AUDIT_LABELS));

function formatShortDate(iso?: string | null): string {
  if (!iso) return "دائمی";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "—";
  try {
    return new Intl.DateTimeFormat("fa-IR", {
      month: "short",
      day: "numeric",
    }).format(d);
  } catch {
    return iso.slice(0, 10);
  }
}

export function AccessHubView({
  isCloudMode,
  authBusy,
  onSignIn,
  isBusy,
  collaborators,
  issuedGrants,
  shareLinks,
  incomingGrants,
  auditEvents,
  activeWorkspaceTarget,
  globalLibraryTarget,
  pendingDekRotationPrompt,
  onDismissDekRotationPrompt,
  onRotateContainerDek,
  pendingHashShare,
  onDismissPendingHashShare,
  onOpenShareModal,
  onUpdateGrantRole,
  onRevokeGrant,
  onRevokeAllForCollaborator,
  onRevokeShareLink,
  onRespondIncomingGrant,
  onOpenSharedGrant,
  onRedeemShareLinkInput,
}: AccessHubViewProps) {
  const [activeTab, setActiveTab] = useState<"directory" | "shared" | "links">(
    pendingHashShare ? "shared" : "directory"
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const [resourceFilter, setResourceFilter] = useState<string>("all");
  const [selectedCollaboratorKey, setSelectedCollaboratorKey] = useState<
    string | null
  >(null);
  const [redeemInput, setRedeemInput] = useState(
    pendingHashShare?.rawInput ?? ""
  );
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    if (pendingHashShare) {
      setActiveTab("shared");
      setRedeemInput(pendingHashShare.rawInput);
    }
  }, [pendingHashShare]);

  const filteredCollaborators = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return collaborators.filter((c) => {
      if (roleFilter !== "all" && c.highestRole !== roleFilter) {
        const hasMatchingGrantRole = c.grants.some((g) => g.role === roleFilter);
        if (!hasMatchingGrantRole) return false;
      }
      if (resourceFilter !== "all") {
        const hasMatchingRes = c.grants.some(
          (g) => g.resourceType === resourceFilter
        );
        if (!hasMatchingRes) return false;
      }
      if (!q) return true;
      return (
        c.displayName.toLowerCase().includes(q) ||
        c.email.toLowerCase().includes(q) ||
        c.grants.some(
          (g) =>
            g.resourceLabel.toLowerCase().includes(q) ||
            g.containerName.toLowerCase().includes(q)
        )
      );
    });
  }, [collaborators, resourceFilter, roleFilter, searchQuery]);

  const selectedCollaborator = useMemo(() => {
    if (filteredCollaborators.length === 0) return null;
    return (
      filteredCollaborators.find((c) => c.key === selectedCollaboratorKey) ??
      filteredCollaborators[0]
    );
  }, [filteredCollaborators, selectedCollaboratorKey]);

  const pendingIncoming = useMemo(
    () => incomingGrants.filter((g) => g.status === "pending" && g.role !== "deny"),
    [incomingGrants]
  );

  const activeIncoming = useMemo(
    () => incomingGrants.filter((g) => g.status === "active" && g.role !== "deny"),
    [incomingGrants]
  );

  const validActiveIncomingCount = useMemo(
    () => activeIncoming.filter((g) => !isGrantExpired(g)).length,
    [activeIncoming]
  );

  const accessAuditTrail = useMemo(
    () => auditEvents.filter((ev) => ACCESS_AUDIT_TYPES.has(ev.eventType)),
    [auditEvents]
  );

  const kpis = useMemo(() => {
    const activeUsers = collaborators.filter((c) => c.status === "active").length;
    const pendingInvites = issuedGrants.filter((g) => g.status === "pending").length;
    const activeLinksCount = shareLinks.filter(
      (l) => l.status === "active" && Date.parse(l.expiresAt) > Date.now()
    ).length;
    const overrideCount = collaborators.reduce(
      (acc, c) => acc + c.overrideCount,
      0
    );
    return { activeUsers, pendingInvites, activeLinksCount, overrideCount };
  }, [collaborators, issuedGrants, shareLinks]);

  const handleCopyUrl = async (url: string, id: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
      toast.success("لینک کپی شد.");
    } catch {
      toast.error("کپی خودکار ناموفق بود.");
    }
  };

  const handleRedeemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!redeemInput.trim()) return;
    const res = await onRedeemShareLinkInput(redeemInput);
    if (res) {
      setRedeemInput("");
    }
  };

  return (
    <div className="flex flex-col gap-4 lg:h-full lg:min-h-0">
      {/* Unauthenticated Cloud Sync Notice */}
      {!isCloudMode && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-muted-foreground">
            <Users className="h-4 w-4 text-primary shrink-0" />
            <span>
              حالت پیش‌نمایش محلی فعال است. برای دعوت واقعی همکاران، اعتبارسنجی
              ایمیل گوگل و همگام‌سازی ابری دسترسی‌ها وارد شوید.
            </span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={authBusy}
            onClick={onSignIn}
            className="h-8 px-3 text-xs shrink-0"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span>ورود با حساب گوگل</span>
          </Button>
        </div>
      )}

      {/* Post-Revocation Zero-Knowledge DEK Rotation Prompt */}
      {pendingDekRotationPrompt && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-500/40 bg-amber-500/8 px-4 py-2.5 text-xs">
          <div className="flex items-center gap-2 text-foreground">
            <KeyRound className="h-4 w-4 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>
              دسترسی <strong>{pendingDekRotationPrompt.revokedGranteeLabel}</strong>{" "}
              از منبع رمزنگاری‌شده «{pendingDekRotationPrompt.containerName}» لغو
              شد. برای امنیت حداکثری، چرخش کلید رمزنگاری توصیه می‌شود.
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              size="sm"
              disabled={isBusy}
              onClick={() => void onRotateContainerDek(pendingDekRotationPrompt)}
              className="h-8 px-3 text-xs"
            >
              چرخش کلید رمزنگاری
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={onDismissDekRotationPrompt}
              className="h-8 px-2.5 text-xs"
            >
              بعداً
            </Button>
          </div>
        </div>
      )}

      {/* Top Header + Segmented Controls + Hairline KPI Strip */}
      <section className="rounded-2xl border border-border bg-card p-4 space-y-4 shrink-0">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h1 className="text-base font-semibold text-foreground">
              مدیریت کاربران، نقش‌ها و اشتراک‌گذاری
            </h1>
            <p className="mt-0.5 text-xs text-muted-foreground">
              کنترل سلسله‌مراتبی دسترسی فضاهای کاری، پوشه‌ها، اسناد و مخزن سراسری
              با ارث‌بری و استثنای سطح پوشه
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onOpenShareModal(globalLibraryTarget)}
              className="h-8 px-3 text-xs"
            >
              <Globe className="h-3.5 w-3.5" />
              <span>اشتراک‌گذاری مخزن سراسری</span>
            </Button>
            <Button
              type="button"
              size="sm"
              onClick={() => onOpenShareModal(activeWorkspaceTarget)}
              className="h-8 px-3 text-xs"
            >
              <Share2 className="h-3.5 w-3.5" />
              <span>اشتراک‌گذاری فضای کاری فعلی</span>
            </Button>
          </div>
        </div>

        {/* Hairline KPI Strip & Tab Switcher */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 pt-3 border-t border-border">
          <div
            role="tablist"
            aria-label="بخش‌های مرکز دسترسی"
            className="grid grid-cols-1 sm:grid-cols-3 gap-1 sm:gap-0 rounded-xl border border-border bg-muted/40 p-1 w-full lg:w-auto"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "directory"}
              onClick={() => setActiveTab("directory")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "directory"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <Users className="h-3.5 w-3.5 shrink-0" />
              <span>کاربران و دسترسی‌ها</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "shared"}
              onClick={() => setActiveTab("shared")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "shared"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              <span>اشتراک‌گذاری‌شده با من</span>
              {pendingIncoming.length > 0 && (
                <span className="persian-nums text-[11px] font-semibold text-primary">
                  ({toPersianDigits(pendingIncoming.length)})
                </span>
              )}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === "links"}
              onClick={() => setActiveTab("links")}
              className={`flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === "links"
                  ? "bg-card text-foreground shadow-xs"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              <History className="h-3.5 w-3.5 shrink-0" />
              <span>لینک‌ها و گزارش تغییرات</span>
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground persian-nums">
            <span>
              همکاران فعال:{" "}
              <strong className="text-foreground">
                {toPersianDigits(kpis.activeUsers)}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              دعوت‌های در انتظار:{" "}
              <strong className="text-foreground">
                {toPersianDigits(kpis.pendingInvites)}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              لینک‌های فعال:{" "}
              <strong className="text-foreground">
                {toPersianDigits(kpis.activeLinksCount)}
              </strong>
            </span>
            <span aria-hidden="true">·</span>
            <span>
              استثناهای پوشه/سند:{" "}
              <strong className="text-foreground">
                {toPersianDigits(kpis.overrideCount)}
              </strong>
            </span>
          </div>
        </div>
      </section>

      {/* TAB 1: Collaborator Directory & Effective Access Inspector */}
      {activeTab === "directory" && (
        <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Collaborators List */}
          <section className="lg:col-span-7 flex flex-col min-h-0 rounded-2xl border border-border bg-card overflow-hidden">
            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2 border-b border-border p-3">
              <div className="relative col-span-2 sm:flex-1 sm:min-w-[180px]">
                <Search className="pointer-events-none absolute right-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
                <Input
                  aria-label="جستجوی کاربر یا منبع"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="جستجو بر اساس نام، ایمیل یا پوشه..."
                  className="h-8 pr-8 text-xs"
                />
              </div>

              <select
                aria-label="فیلتر بر اساس نقش"
                value={roleFilter}
                onChange={(e) => setRoleFilter(e.target.value)}
                className="h-8 w-full sm:w-auto rounded-md border border-input bg-background px-2 text-xs text-foreground"
              >
                <option value="all">همه نقش‌ها</option>
                <option value="admin">مدیر دسترسی</option>
                <option value="editor">ویرایشگر</option>
                <option value="viewer">مشاهده‌گر</option>
                <option value="deny">محدودشده (Deny)</option>
              </select>

              <select
                aria-label="فیلتر بر اساس سطح منبع"
                value={resourceFilter}
                onChange={(e) => setResourceFilter(e.target.value)}
                className="h-8 w-full sm:w-auto rounded-md border border-input bg-background px-2 text-xs text-foreground"
              >
                <option value="all">همه سطوح</option>
                <option value="workspace">فضای کاری</option>
                <option value="folder">پوشه فضای کاری</option>
                <option value="document">سند فضای کاری</option>
                <option value="global_library">مخزن سراسری</option>
                <option value="global_folder">پوشه سراسری</option>
                <option value="global_document">سند سراسری</option>
              </select>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-border">
              {filteredCollaborators.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                  <Users className="h-8 w-8 text-muted-foreground/50 mb-2" />
                  <p className="text-sm font-medium text-foreground">
                    کاربری با این مشخصات یافت نشد
                  </p>
                  <p className="mt-1 text-xs text-muted-foreground max-w-sm">
                    برای افزودن همکار جدید روی «اشتراک‌گذاری فضای کاری فعلی» یا
                    آیکون اشتراک‌گذاری هر پوشه و سند کلیک کنید.
                  </p>
                </div>
              ) : (
                filteredCollaborators.map((collab) => {
                  const isSelected = selectedCollaborator?.key === collab.key;
                  const initial = collab.displayName.trim().slice(0, 1) || "ک";
                  return (
                    <button
                      key={collab.key}
                      type="button"
                      onClick={() => setSelectedCollaboratorKey(collab.key)}
                      className={`w-full flex items-center justify-between gap-3 px-4 py-3 text-right transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-primary/8"
                          : "hover:bg-muted/45"
                      }`}
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60 text-xs font-semibold text-foreground">
                          {initial}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {collab.displayName}
                          </p>
                          <p
                            dir="ltr"
                            className="text-[11px] font-mono text-muted-foreground truncate text-right"
                          >
                            {collab.email}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-col items-end gap-0.5 shrink-0 text-[11px]">
                        <span className="font-medium text-foreground">
                          {ROLE_LABELS_FA[collab.highestRole]}
                        </span>
                        <span className="text-muted-foreground persian-nums">
                          {toPersianDigits(collab.totalGrants)} مجوز
                          {collab.overrideCount > 0 &&
                            ` · ${toPersianDigits(collab.overrideCount)} استثنا`}
                          {" · "}
                          {collab.status === "pending"
                            ? "در انتظار پذیرش"
                            : collab.status === "expired"
                              ? "منقضی‌شده"
                              : collab.status === "restricted"
                                ? "محدودشده"
                                : "فعال"}
                        </span>
                      </div>
                    </button>
                  );
                })
              )}
            </div>
          </section>

          {/* Effective Access Inspector */}
          <section className="lg:col-span-5 flex flex-col min-h-0 rounded-2xl border border-border bg-card overflow-hidden">
            {selectedCollaborator ? (
              <>
                <div className="border-b border-border p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs text-muted-foreground">
                      جزئیات دسترسی مؤثر کاربر
                    </p>
                    <h2 className="mt-0.5 text-sm font-semibold text-foreground truncate">
                      {selectedCollaborator.displayName}
                    </h2>
                    <p
                      dir="ltr"
                      className="text-[11px] font-mono text-muted-foreground truncate text-right"
                    >
                      {selectedCollaborator.email}
                    </p>
                  </div>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isBusy}
                    onClick={() =>
                      void onRevokeAllForCollaborator(
                        selectedCollaborator.email
                      )
                    }
                    className="h-8 px-2.5 text-xs text-destructive hover:text-destructive shrink-0"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>لغو همه</span>
                  </Button>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-border">
                  {selectedCollaborator.grants.map((g) => (
                    <div
                      key={g.grantId}
                      className="flex flex-col gap-2 px-4 py-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 text-xs font-medium text-foreground">
                            {g.containerType === "global_library" ? (
                              <Globe className="h-3.5 w-3.5 text-primary shrink-0" />
                            ) : g.resourceType === "folder" ? (
                              <Folder className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                            ) : (
                              <Layers className="h-3.5 w-3.5 text-primary shrink-0" />
                            )}
                            <span className="truncate">{g.resourceLabel}</span>
                          </div>
                          <div className="mt-0.5 flex flex-wrap items-center gap-x-1.5 text-[11px] text-muted-foreground">
                            <span>{RESOURCE_TYPE_LABELS_FA[g.resourceType]}</span>
                            <span aria-hidden="true">·</span>
                            <span className="truncate max-w-[140px]">
                              {g.containerName}
                            </span>
                            {g.isOverride && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="text-amber-600 dark:text-amber-400 font-medium">
                                  استثنای سطح
                                </span>
                              </>
                            )}
                            {g.isVaultEncrypted && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-0.5 text-primary">
                                  <Lock className="h-3 w-3" />
                                  رمزنگاری‌شده
                                </span>
                              </>
                            )}
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <select
                            aria-label={`نقش در ${g.resourceLabel}`}
                            disabled={isBusy}
                            value={g.role}
                            onChange={(e) =>
                              void onUpdateGrantRole(
                                g.grantId,
                                e.target.value as GrantRole
                              )
                            }
                            className="h-7 rounded-md border border-input bg-background px-1.5 text-[11px] text-foreground"
                          >
                            <option value="viewer">مشاهده‌گر</option>
                            <option value="editor">ویرایشگر</option>
                            <option value="admin">مدیر دسترسی</option>
                            {g.resourceType !== "workspace" &&
                              g.resourceType !== "global_library" && (
                                <option value="deny">محدود / مسدود</option>
                              )}
                          </select>
                          <Button
                            type="button"
                            size="icon"
                            variant="ghost"
                            disabled={isBusy}
                            aria-label={`لغو مجوز ${g.resourceLabel}`}
                            onClick={() => void onRevokeGrant(g.grantId)}
                            className="h-7 w-7 text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 text-[11px] text-muted-foreground persian-nums">
                        <span>وضعیت: {GRANT_STATUS_LABELS_FA[g.status]}</span>
                        <span aria-hidden="true">·</span>
                        <span>اعتبار: {formatShortDate(g.expiresAt)}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <div className="flex flex-1 flex-col items-center justify-center p-6 text-center text-xs text-muted-foreground">
                <ShieldCheck className="h-8 w-8 text-muted-foreground/40 mb-2" />
                <span>یک کاربر را از فهرست انتخاب کنید تا ماتریس دسترسی او نمایش داده شود.</span>
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 2: Shared With Me */}
      {activeTab === "shared" && (
        <div className="flex-1 min-h-0 overflow-y-auto space-y-4">
          {/* Redeem Share Link Form */}
          <section className="rounded-2xl border border-border bg-card p-4 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Link2 className="h-4 w-4 text-primary" />
                <h2 className="text-xs font-semibold text-foreground">
                  باز کردن لینک اشتراک‌گذاری دریافتی
                </h2>
              </div>
              {pendingHashShare && (
                <button
                  type="button"
                  onClick={onDismissPendingHashShare}
                  className="text-[11px] text-muted-foreground hover:text-foreground cursor-pointer"
                >
                  پاک کردن لینک خودکار
                </button>
              )}
            </div>
            <form
              onSubmit={handleRedeemSubmit}
              className="flex flex-col sm:flex-row gap-2"
            >
              <Input
                aria-label="لینک یا توکن اشتراک‌گذاری"
                dir="ltr"
                value={redeemInput}
                onChange={(e) => setRedeemInput(e.target.value)}
                placeholder="https://.../#share=... یا توکن لینک اشتراک‌گذاری"
                className="h-9 flex-1 font-mono text-xs text-left"
              />
              <Button
                type="submit"
                size="sm"
                disabled={isBusy || !redeemInput.trim()}
                className="h-9 px-4 shrink-0"
              >
                فعال‌سازی و ورود
              </Button>
            </form>
          </section>

          {/* Pending Email Invitations */}
          {pendingIncoming.length > 0 && (
            <section className="rounded-2xl border border-border bg-card overflow-hidden">
              <div className="border-b border-border px-4 py-3 flex items-center justify-between">
                <h2 className="text-xs font-semibold text-foreground">
                  دعوت‌نامه‌های در انتظار پاسخ شما
                </h2>
                <span className="text-[11px] text-primary font-medium persian-nums">
                  {toPersianDigits(pendingIncoming.length)} دعوت جدید
                </span>
              </div>
              <div className="divide-y divide-border">
                {pendingIncoming.map((grant) => {
                  const expired = isGrantExpired(grant);
                  return (
                    <div
                      key={grant.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {grant.resourceLabel}
                          </p>
                          {expired && (
                            <span className="text-[11px] font-medium text-destructive">
                              منقضی‌شده
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground">
                          <span>مالک: {grant.ownerName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{RESOURCE_TYPE_LABELS_FA[grant.resourceType]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-foreground font-medium">
                            نقش: {ROLE_LABELS_FA[grant.role]}
                          </span>
                          {grant.isVaultEncrypted && (
                            <>
                              <span aria-hidden="true">·</span>
                              <span className="inline-flex items-center gap-0.5 text-primary">
                                <Lock className="h-3 w-3" />
                                گاوصندوق
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          type="button"
                          size="sm"
                          disabled={isBusy || expired}
                          onClick={() =>
                            void onRespondIncomingGrant(grant.id, "accept")
                          }
                          className="h-8 px-3 text-xs"
                        >
                          <UserCheck className="h-3.5 w-3.5" />
                          <span>{expired ? "منقضی‌شده" : "پذیرش"}</span>
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={isBusy}
                          onClick={() =>
                            void onRespondIncomingGrant(grant.id, "decline")
                          }
                          className="h-8 px-3 text-xs text-destructive hover:text-destructive"
                        >
                          <UserX className="h-3.5 w-3.5" />
                          <span>رد</span>
                        </Button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* Active Shared With Me Resources */}
          <section className="rounded-2xl border border-border bg-card overflow-hidden">
            <div className="border-b border-border px-4 py-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-foreground">
                فضاهای کاری، پوشه‌ها و اسناد اشتراک‌گذاری‌شده با شما
              </h2>
              <span className="text-[11px] text-muted-foreground persian-nums">
                {toPersianDigits(validActiveIncomingCount)} مورد فعال
              </span>
            </div>

            {activeIncoming.length === 0 ? (
              <div className="px-4 py-10 text-center text-xs text-muted-foreground">
                هنوز هیچ فضای کاری یا پوشه‌ای با شما به اشتراک گذاشته نشده است.
              </div>
            ) : (
              <div className="divide-y divide-border">
                {activeIncoming.map((grant) => {
                  const expired = isGrantExpired(grant);
                  return (
                    <div
                      key={grant.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-xs font-semibold text-foreground truncate">
                            {grant.resourceLabel}
                          </p>
                          {expired && (
                            <span className="text-[11px] font-medium text-destructive">
                              منقضی‌شده
                            </span>
                          )}
                          {grant.isVaultEncrypted && (
                            <span className="inline-flex items-center gap-1 text-[11px] text-primary">
                              <Lock className="h-3 w-3" />
                              رمزنگاری‌شده
                            </span>
                          )}
                        </div>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground persian-nums">
                          <span>مالک: {grant.ownerName}</span>
                          <span aria-hidden="true">·</span>
                          <span>{RESOURCE_TYPE_LABELS_FA[grant.resourceType]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-foreground font-medium">
                            نقش شما: {ROLE_LABELS_FA[grant.role]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>اعتبار: {formatShortDate(grant.expiresAt)}</span>
                        </div>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        disabled={isBusy || expired}
                        onClick={() => void onOpenSharedGrant(grant)}
                        className="h-8 px-3 text-xs shrink-0"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>{expired ? "منقضی‌شده" : "ورود و مشاهده"}</span>
                      </Button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* TAB 3: Expiring Share Links & Audit Trail */}
      {activeTab === "links" && (
        <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Share Links Registry */}
          <section className="lg:col-span-7 flex flex-col min-h-0 rounded-2xl border border-border bg-card overflow-hidden">
            <div className="border-b border-border px-4 py-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-foreground">
                لینک‌های اشتراک‌گذاری ایجادشده
              </h2>
              <span className="text-[11px] text-muted-foreground persian-nums">
                {toPersianDigits(shareLinks.length)} لینک
              </span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-border">
              {shareLinks.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-muted-foreground">
                  هنوز لینک اشتراک‌گذاری ساخته نشده است.
                </div>
              ) : (
                shareLinks.map((link) => {
                  const expired = Date.parse(link.expiresAt) <= Date.now();
                  const revoked = link.status === "revoked";
                  return (
                    <div
                      key={link.id}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-foreground truncate">
                          {link.resourceLabel}
                        </p>
                        <div className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[11px] text-muted-foreground persian-nums">
                          <span>{RESOURCE_TYPE_LABELS_FA[link.resourceType]}</span>
                          <span aria-hidden="true">·</span>
                          <span className="text-foreground">
                            {ROLE_LABELS_FA[link.role]}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>
                            استفاده: {toPersianDigits(link.usedCount)}
                            {link.maxUses !== null
                              ? `/${toPersianDigits(link.maxUses)}`
                              : ""}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={
                              revoked || expired ? "text-destructive" : ""
                            }
                          >
                            {revoked
                              ? "لغوشده"
                              : expired
                                ? "منقضی‌شده"
                                : `انقضا: ${formatShortDate(link.expiresAt)}`}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        {link.shareUrl && !revoked && !expired && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() =>
                              void handleCopyUrl(link.shareUrl!, link.id)
                            }
                            className="h-7 px-2.5 text-[11px]"
                          >
                            {copiedId === link.id ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                            <span>کپی</span>
                          </Button>
                        )}
                        {!revoked && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            disabled={isBusy}
                            onClick={() => void onRevokeShareLink(link.id)}
                            className="h-7 px-2.5 text-[11px] text-destructive hover:text-destructive"
                          >
                            لغو فوری
                          </Button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </section>

          {/* Access Control Audit Trail */}
          <section className="lg:col-span-5 flex flex-col min-h-0 rounded-2xl border border-border bg-card overflow-hidden">
            <div className="border-b border-border px-4 py-3 flex items-center justify-between">
              <h2 className="text-xs font-semibold text-foreground">
                گزارش ممیزی تغییرات دسترسی
              </h2>
              <span className="text-[11px] text-muted-foreground persian-nums">
                {toPersianDigits(accessAuditTrail.length)} رویداد
              </span>
            </div>

            <div className="flex-1 overflow-y-auto divide-y divide-border">
              {accessAuditTrail.length === 0 ? (
                <div className="px-4 py-10 text-center text-xs text-muted-foreground">
                  رویدادهای اعطا، تغییر نقش، استثناسازی و لغو دسترسی در این بخش
                  با زنجیره هش ثبت می‌شوند.
                </div>
              ) : (
                accessAuditTrail.map((ev) => (
                  <div key={ev.id} className="px-4 py-2.5 space-y-1">
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          ev.severity === "warning" || ev.severity === "critical"
                            ? "text-amber-600 dark:text-amber-400"
                            : "text-primary"
                        }`}
                      >
                        {ev.severity === "warning" ||
                        ev.severity === "critical" ? (
                          <ShieldAlert className="h-3 w-3" />
                        ) : (
                          <ShieldCheck className="h-3 w-3" />
                        )}
                        {ACCESS_AUDIT_LABELS[ev.eventType] ?? ev.eventType}
                      </span>
                      <span className="text-muted-foreground persian-nums">
                        {formatShortDate(ev.clientTimestampIso)}
                      </span>
                    </div>
                    <p className="text-xs text-foreground leading-relaxed">
                      {ev.summary}
                    </p>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
