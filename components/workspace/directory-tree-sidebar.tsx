"use client";

import React, { useMemo, useState } from "react";
import {
  ChevronDown,
  ChevronLeft,
  Folder,
  FolderLock,
  FolderOpen,
  FolderPlus,
  Inbox,
  Layers,
  Lock,
  Pencil,
  Share2,
  Trash2,
  Unlock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  buildFolderTree,
  MAX_FOLDER_DEPTH,
  type FolderTreeNode,
} from "@/lib/directory-tree";
import { toPersianDigits } from "@/lib/research-engine";
import type { FolderItem, SourceDocument } from "@/lib/types";

interface DirectoryTreeSidebarProps {
  folders: FolderItem[];
  documents: SourceDocument[];
  activeFolderId: string | null;
  onSelectFolder: (folderId: string | null) => void;
  onCreateFolder: (parentId: string | null) => void;
  onEditFolder: (folder: FolderItem) => void;
  onShareFolder?: (folder: FolderItem) => void;
  onToggleUploadPolicy: (folderId: string) => void;
  onRequestDeleteFolder: (folder: FolderItem) => void;
}

export const DirectoryTreeSidebar = React.memo(function DirectoryTreeSidebar({
  folders,
  documents,
  activeFolderId,
  onSelectFolder,
  onCreateFolder,
  onEditFolder,
  onShareFolder,
  onToggleUploadPolicy,
  onRequestDeleteFolder,
}: DirectoryTreeSidebarProps) {
  const [collapsedIds, setCollapsedIds] = useState<Record<string, boolean>>({});

  const tree = useMemo(
    () => buildFolderTree(folders, documents),
    [folders, documents]
  );

  const rootDocCount = useMemo(
    () => documents.filter((d) => d.folderId === null).length,
    [documents]
  );

  const toggleCollapse = (id: string) => {
    setCollapsedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const renderNode = (node: FolderTreeNode) => {
    const { folder, children, depth, recursiveDocCount } = node;
    const isActive = activeFolderId === folder.id;
    const isLocked = folder.allowUploads === false;
    const hasChildren = children.length > 0;
    const isCollapsed = Boolean(collapsedIds[folder.id]);
    const canAddChild = depth < MAX_FOLDER_DEPTH;
    const indentLevel = Math.max(0, depth - 1);

    return (
      <div
        key={folder.id}
        role="treeitem"
        aria-expanded={hasChildren ? !isCollapsed : undefined}
        aria-selected={isActive}
      >
        <div
          className={`group rounded-xl transition-colors ${
            isActive
              ? "bg-primary/10 text-foreground"
              : "text-foreground/85 hover:bg-muted/60"
          }`}
        >
          {/* Full-width primary row so Persian folder names always stay crisp and readable */}
          <div
            className="flex items-center gap-1 py-1.5 pl-2"
            style={{ paddingRight: `${indentLevel * 12 + 6}px` }}
          >
            {hasChildren ? (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  toggleCollapse(folder.id);
                }}
                aria-label={
                  isCollapsed
                    ? `باز کردن زیرپوشه‌های ${folder.name}`
                    : `بستن زیرپوشه‌های ${folder.name}`
                }
                className="flex h-6 w-5 shrink-0 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                {isCollapsed ? (
                  <ChevronLeft className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
              </button>
            ) : (
              <span className="h-6 w-3 shrink-0" aria-hidden="true" />
            )}

            <button
              type="button"
              onClick={() => onSelectFolder(folder.id)}
              title={
                isLocked
                  ? `${folder.name} (بارگذاری مستقیم قفل است)`
                  : folder.name
              }
              className="flex min-w-0 flex-1 items-center gap-1.5 py-0.5 text-right cursor-pointer"
            >
              {isLocked ? (
                <FolderLock className="h-4 w-4 shrink-0 text-saffron" />
              ) : isActive ? (
                <FolderOpen className="h-4 w-4 shrink-0 text-primary" />
              ) : (
                <Folder className="h-4 w-4 shrink-0 text-primary/80" />
              )}

              <span
                className={`min-w-0 flex-1 truncate text-xs ${
                  isActive ? "font-semibold text-primary" : "font-medium"
                }`}
              >
                {folder.name}
              </span>

              {isLocked && (
                <span
                  className="shrink-0 text-[10px] font-medium text-saffron whitespace-nowrap"
                  aria-label="بارگذاری قفل"
                >
                  قفل
                </span>
              )}

              <span className="shrink-0 text-[11px] text-muted-foreground persian-nums">
                {toPersianDigits(recursiveDocCount)}
              </span>
            </button>
          </div>

          {/* Dedicated secondary action bar shown cleanly on active folder or focus-within without ever squeezing the folder title */}
          <div
            className={`items-center justify-end gap-1 px-2 pb-1.5 pt-0.5 border-t border-border/40 ${
              isActive
                ? "flex"
                : "hidden group-hover:flex group-focus-within:flex"
            }`}
          >
            {canAddChild && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onCreateFolder(folder.id);
                }}
                aria-label={`افزودن زیرپوشه به ${folder.name}`}
                title="افزودن زیرپوشه"
                className="inline-flex h-6 items-center gap-1 rounded-md px-1.5 text-[10.5px] text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
              >
                <FolderPlus className="h-3 w-3" />
                <span>زیرپوشه</span>
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleUploadPolicy(folder.id);
              }}
              aria-label={
                isLocked
                  ? `فعال‌سازی بارگذاری در ${folder.name}`
                  : `قفل کردن بارگذاری در ${folder.name}`
              }
              title={isLocked ? "فعال‌سازی بارگذاری" : "قفل بارگذاری"}
              className={`inline-flex h-6 w-6 items-center justify-center rounded-md hover:bg-secondary cursor-pointer ${
                isLocked
                  ? "text-saffron hover:text-primary"
                  : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {isLocked ? (
                <Lock className="h-3 w-3" />
              ) : (
                <Unlock className="h-3 w-3" />
              )}
            </button>
            {onShareFolder && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onShareFolder(folder);
                }}
                aria-label={`اشتراک‌گذاری پوشه ${folder.name}`}
                title="اشتراک‌گذاری و مدیریت دسترسی پوشه"
                className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-primary/10 hover:text-primary cursor-pointer"
              >
                <Share2 className="h-3 w-3" />
              </button>
            )}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onEditFolder(folder);
              }}
              aria-label={`ویرایش پوشه ${folder.name}`}
              title="ویرایش و جابه‌جایی پوشه"
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground cursor-pointer"
            >
              <Pencil className="h-3 w-3" />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRequestDeleteFolder(folder);
              }}
              aria-label={`حذف پوشه ${folder.name}`}
              title="حذف پوشه"
              className="inline-flex h-6 w-6 items-center justify-center rounded-md text-muted-foreground hover:bg-destructive/10 hover:text-destructive cursor-pointer"
            >
              <Trash2 className="h-3 w-3" />
            </button>
          </div>
        </div>

        {hasChildren && !isCollapsed && (
          <div
            role="group"
            className="mt-0.5 space-y-0.5 border-r border-border/70 mr-3"
          >
            {children.map((child) => renderNode(child))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="flex h-full min-h-0 flex-col rounded-2xl border border-border bg-card overflow-hidden">
      <div className="shrink-0 flex items-center justify-between gap-2 border-b border-border px-3.5 py-3">
        <div className="min-w-0">
          <h2 className="text-xs font-semibold text-foreground truncate">
            ساختار پوشه‌ها
          </h2>
          <p className="text-[11px] text-muted-foreground persian-nums mt-0.5">
            {toPersianDigits(folders.length)} پوشه و زیرپوشه
          </p>
        </div>
        <Button
          type="button"
          size="sm"
          variant="outline"
          onClick={() => onCreateFolder(null)}
          aria-label="ایجاد پوشه ریشه جدید"
          className="h-8 px-2.5 text-xs shrink-0"
        >
          <FolderPlus className="h-3.5 w-3.5" />
          <span>جدید</span>
        </Button>
      </div>

      <ScrollArea className="flex-1 min-h-0 [&_[data-slot=scroll-area-viewport]>div]:!block">
        <div
          className="p-2.5 space-y-1 w-full"
          role="tree"
          aria-label="درخت پوشه‌های کتابخانه"
        >
          <button
            type="button"
            onClick={() => onSelectFolder(null)}
            className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-right text-xs transition-colors cursor-pointer ${
              activeFolderId === null
                ? "bg-primary/10 font-semibold text-primary"
                : "text-foreground/85 hover:bg-muted/60 font-medium"
            }`}
          >
            <Layers className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate">همه اسناد کتابخانه</span>
            <span className="text-[11px] text-muted-foreground persian-nums">
              {toPersianDigits(documents.length)}
            </span>
          </button>

          <button
            type="button"
            onClick={() => onSelectFolder("__root__")}
            className={`flex w-full items-center gap-2 rounded-xl px-2.5 py-2 text-right text-xs transition-colors cursor-pointer ${
              activeFolderId === "__root__"
                ? "bg-primary/10 font-semibold text-primary"
                : "text-foreground/85 hover:bg-muted/60 font-medium"
            }`}
          >
            <Inbox className="h-4 w-4 shrink-0" />
            <span className="flex-1 truncate">بدون پوشه (ریشه)</span>
            <span className="text-[11px] text-muted-foreground persian-nums">
              {toPersianDigits(rootDocCount)}
            </span>
          </button>

          <div className="my-2 border-t border-border/70" />

          {tree.length === 0 ? (
            <div className="px-3 py-6 text-center space-y-2">
              <p className="text-xs text-muted-foreground">
                هنوز پوشه‌ای ساخته نشده است.
              </p>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => onCreateFolder(null)}
              >
                <FolderPlus className="h-3.5 w-3.5" />
                <span>ساخت اولین پوشه</span>
              </Button>
            </div>
          ) : (
            <div className="space-y-0.5">
              {tree.map((node) => renderNode(node))}
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="shrink-0 border-t border-border px-3 py-2 text-[11px] text-muted-foreground flex items-center gap-1.5">
        <Lock className="h-3 w-3 text-saffron shrink-0" />
        <span className="truncate">
          پوشه قفل: بارگذاری مستقیم مسدود، زیرپوشه آزاد
        </span>
      </div>
    </div>
  );
});
