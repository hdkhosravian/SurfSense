"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { useVault } from "@/components/providers/vault-provider";
import { useGlobalLibraryActions } from "@/components/workspace/global-library/use-global-library-actions";
import { useDocumentsSlice } from "@/components/workspace/hooks/use-documents-slice";
import { newThread, useResearchSlice } from "@/components/workspace/hooks/use-research-slice";
import { useSettingsSlice } from "@/components/workspace/hooks/use-settings-slice";
import { useStudioToolsSlice } from "@/components/workspace/hooks/use-studio-tools-slice";
import { resolveEffectiveKnowledgeCorpus } from "@/lib/global-library/corpus-resolver";
import { mergeDomainProfile } from "@/lib/domain-profiles/presets";
import { resolveWorkspacePrompts } from "@/lib/domain-profiles/prompt-resolver";
import { applyGlobalLibrary, EMPTY_GLOBAL_LIBRARY } from "@/lib/global-library/library-state";
import { mergeDocumentList } from "@/lib/document-list";
import { v2Client } from "@/lib/v2-client";
import type {
  DomainProfileConfig,
  GlobalLibraryState,
  PromptStage,
  ResolvedPromptView,
  WorkspaceRecord,
} from "@/lib/types";

const DEFAULT_SCOPE: WorkspaceRecord["scope"] = {
  all: true,
  folderIds: [],
  excludedFolderIds: [],
  documentIds: [],
  excludedDocumentIds: [],
};

const EMPTY_WORKSPACE_FALLBACK: WorkspaceRecord = {
  id: "ws_empty_placeholder",
  name: "بدون فضای کاری",
  description: "یک فضای کاری تازه ایجاد کنید.",
  updatedAt: new Date(0).toISOString(),
  folders: [],
  documents: [],
  scope: { ...DEFAULT_SCOPE },
  globalLibraryPolicy: { enabled: true, scope: { ...DEFAULT_SCOPE } },
  threads: [],
  artifacts: [],
  redlines: [],
  questionnaireRows: [],
};

function normalizeWorkspace(raw: Partial<WorkspaceRecord> & { id: string; name?: string }): WorkspaceRecord {
  const now = new Date().toISOString();
  return {
    id: raw.id,
    name: raw.name || "فضای کاری",
    description: raw.description || "",
    updatedAt: raw.updatedAt || now,
    domainKey: raw.domainKey || "general",
    domainProfile: raw.domainProfile,
    promptConfig: raw.promptConfig,
    airGapped: raw.airGapped,
    accessRole: raw.accessRole,
    folders: Array.isArray(raw.folders) ? raw.folders : [],
    documents: Array.isArray(raw.documents) ? raw.documents : [],
    scope: raw.scope && typeof raw.scope === "object"
      ? {
          all: raw.scope.all !== false,
          folderIds: Array.isArray(raw.scope.folderIds) ? raw.scope.folderIds : [],
          excludedFolderIds: Array.isArray(raw.scope.excludedFolderIds) ? raw.scope.excludedFolderIds : [],
          documentIds: Array.isArray(raw.scope.documentIds) ? raw.scope.documentIds : [],
          excludedDocumentIds: Array.isArray(raw.scope.excludedDocumentIds) ? raw.scope.excludedDocumentIds : [],
        }
      : { ...DEFAULT_SCOPE },
    globalLibraryPolicy: raw.globalLibraryPolicy && typeof raw.globalLibraryPolicy === "object"
      ? {
          enabled: raw.globalLibraryPolicy.enabled !== false,
          scope: raw.globalLibraryPolicy.scope
            ? {
                all: raw.globalLibraryPolicy.scope.all !== false,
                folderIds: Array.isArray(raw.globalLibraryPolicy.scope.folderIds) ? raw.globalLibraryPolicy.scope.folderIds : [],
                excludedFolderIds: Array.isArray(raw.globalLibraryPolicy.scope.excludedFolderIds) ? raw.globalLibraryPolicy.scope.excludedFolderIds : [],
                documentIds: Array.isArray(raw.globalLibraryPolicy.scope.documentIds) ? raw.globalLibraryPolicy.scope.documentIds : [],
                excludedDocumentIds: Array.isArray(raw.globalLibraryPolicy.scope.excludedDocumentIds) ? raw.globalLibraryPolicy.scope.excludedDocumentIds : [],
              }
            : { ...DEFAULT_SCOPE },
        }
      : { enabled: true, scope: { ...DEFAULT_SCOPE } },
    threads: Array.isArray(raw.threads) ? raw.threads : [],
    artifacts: Array.isArray(raw.artifacts) ? raw.artifacts : [],
    redlines: Array.isArray(raw.redlines) ? raw.redlines : [],
    questionnaireRows: Array.isArray(raw.questionnaireRows) ? raw.questionnaireRows : [],
  };
}

function toggleId(ids: string[], id: string): string[] {
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
}

/** When everything is included, a click excludes; otherwise it includes. */
function toggleDocumentIn(s: WorkspaceRecord["scope"], docId: string): WorkspaceRecord["scope"] {
  return s.all
    ? { ...s, excludedDocumentIds: toggleId(s.excludedDocumentIds, docId) }
    : { ...s, documentIds: toggleId(s.documentIds, docId) };
}

function toggleFolderIn(s: WorkspaceRecord["scope"], folderId: string): WorkspaceRecord["scope"] {
  return s.all
    ? { ...s, excludedFolderIds: toggleId(s.excludedFolderIds, folderId) }
    : { ...s, folderIds: toggleId(s.folderIds, folderId) };
}

export function useWorkspaceStore() {
  const { user, authReady } = useAuth();
  const vault = useVault();

  const uid = authReady ? user?.uid ?? null : null;

  const [workspaces, setWorkspaces] = useState<WorkspaceRecord[]>([]);
  const [workspacesState, setWorkspacesState] = useState<"loading" | "ready" | "error">("loading");
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>("");
  const [activeThreadId, setActiveThreadId] = useState<string>("");
  const [selectedVaultDocId, setSelectedVaultDocId] = useState<string | null>(null);
  const [globalLibrary, setGlobalLibrary] = useState<GlobalLibraryState>(EMPTY_GLOBAL_LIBRARY);
  const [selectedGlobalDocId, setSelectedGlobalDocId] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);

  // Sync dark mode class on <html>
  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("lenz-theme");
    const prefersDark =
      saved === "dark" ||
      (!saved && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
    setDarkMode(prefersDark);
    document.documentElement.classList.toggle("dark", prefersDark);
  }, []);

  const toggleTheme = useCallback(() => {
    setDarkMode((prev) => {
      const next = !prev;
      if (typeof document !== "undefined") {
        document.documentElement.classList.toggle("dark", next);
      }
      if (typeof window !== "undefined") {
        window.localStorage.setItem("lenz-theme", next ? "dark" : "light");
      }
      return next;
    });
  }, []);

  const uidRef = useRef(uid);
  uidRef.current = uid;
  const loadedWorkspaceIdsRef = useRef<Set<string>>(new Set());

  const loadWorkspaces = useCallback(async () => {
    setWorkspacesState("loading");
    try {
      const res = await v2Client.listWorkspaces();
      if (uidRef.current !== uid) return;
      const loaded = res.workspaces.map((w) => normalizeWorkspace(w));
      setWorkspaces(loaded);
      setActiveWorkspaceId((prev) =>
        loaded.some((w) => w.id === prev) ? prev : loaded[0]?.id ?? ""
      );
      setWorkspacesState("ready");
    } catch {
      if (uidRef.current === uid) setWorkspacesState("error");
    }
  }, [uid]);

  const loadGlobalLibrary = useCallback(async () => {
    try {
      const res = await v2Client.getGlobalLibrary();
      if (uidRef.current === uid) setGlobalLibrary((prev) => applyGlobalLibrary(prev, res.globalLibrary));
    } catch {
      if (uidRef.current !== uid) return;
      toast.error("بارگذاری کتابخانه سراسری ناموفق بود.", {
        duration: Infinity,
        action: { label: "تلاش دوباره", onClick: () => void loadGlobalLibrary() },
      });
    }
  }, [uid]);

  // Keyed on the account, not on the user object: a renewed token makes a new object, and
  // reading the bare list again would drop the documents and chats that are on screen.
  useEffect(() => {
    loadedWorkspaceIdsRef.current.clear();
    setWorkspaces([]);
    setWorkspacesState("loading");
    setGlobalLibrary(EMPTY_GLOBAL_LIBRARY);
    if (!uid) return;
    void loadWorkspaces();
    void loadGlobalLibrary();
  }, [uid, loadWorkspaces, loadGlobalLibrary]);

  /** The list of workspaces carries headers only; the content comes when a workspace opens. */
  const loadWorkspaceContent = useCallback(
    async (wsId: string) => {
      loadedWorkspaceIdsRef.current.add(wsId);
      const results = await Promise.allSettled([
        v2Client.listDocuments(wsId),
        v2Client.listThreads(wsId),
        v2Client.listStudioArtifacts(wsId),
        v2Client.listRedlines(wsId),
        v2Client.listQuestionnaireRows(wsId),
      ]);
      if (uidRef.current !== uid) return;
      const [docs, threads, artifacts, redlines, rows] = results;
      setWorkspaces((prev) =>
        prev.map((ws) => {
          if (ws.id !== wsId) return ws;
          const next = { ...ws };
          if (docs.status === "fulfilled") {
            next.documents = mergeDocumentList(ws.documents, docs.value.documents);
          }
          if (threads.status === "fulfilled") {
            const saved = threads.value.threads;
            // A conversation that started while the list was on its way is not in it yet.
            const started = ws.threads.filter(
              (t) => t.messages.length > 0 && !saved.some((s) => s.id === t.id)
            );
            next.threads = [...started, ...saved];
          }
          if (next.threads.length === 0) next.threads = [newThread()];
          if (artifacts.status === "fulfilled") next.artifacts = artifacts.value.artifacts;
          if (redlines.status === "fulfilled") next.redlines = redlines.value.clauses;
          if (rows.status === "fulfilled") next.questionnaireRows = rows.value.rows;
          return next;
        })
      );
      if (results.some((r) => r.status === "rejected")) {
        toast.error("بخشی از محتوای فضای کاری بارگذاری نشد.", {
          duration: Infinity,
          action: { label: "تلاش دوباره", onClick: () => void loadWorkspaceContent(wsId) },
        });
      }
    },
    [uid]
  );

  useEffect(() => {
    if (!uid || workspacesState !== "ready" || !activeWorkspaceId) return;
    if (!loadedWorkspaceIdsRef.current.has(activeWorkspaceId)) void loadWorkspaceContent(activeWorkspaceId);
  }, [uid, workspacesState, activeWorkspaceId, loadWorkspaceContent]);

  const activeWorkspace = useMemo(
    () => workspaces.find((w) => w.id === activeWorkspaceId) ?? workspaces[0] ?? EMPTY_WORKSPACE_FALLBACK,
    [workspaces, activeWorkspaceId]
  );

  const effectiveThreadId = useMemo(() => {
    const exists = activeWorkspace.threads.some((t) => t.id === activeThreadId);
    return exists ? activeThreadId : activeWorkspace.threads[0]?.id ?? "";
  }, [activeWorkspace.threads, activeThreadId]);

  const updateActiveWorkspaceLocal = useCallback(
    (updater: (ws: WorkspaceRecord) => WorkspaceRecord) => {
      setWorkspaces((prev) =>
        prev.map((ws) => (ws.id === activeWorkspace.id ? updater(ws) : ws))
      );
    },
    [activeWorkspace.id]
  );

  /** Show the change at once, and take it back when the server refuses it. */
  const saveWorkspace = useCallback(
    async (
      change: Partial<
        Pick<WorkspaceRecord, "name" | "description" | "scope" | "globalLibraryPolicy" | "airGapped">
      >
    ): Promise<boolean> => {
      const { name, description, scope, globalLibraryPolicy, airGapped } = activeWorkspace;
      updateActiveWorkspaceLocal((ws) => ({ ...ws, ...change }));
      try {
        await v2Client.updateWorkspace(activeWorkspace.id, change);
        return true;
      } catch (err) {
        const before = { name, description, scope, globalLibraryPolicy, airGapped };
        const changed = Object.keys(change) as (keyof typeof before)[];
        updateActiveWorkspaceLocal((ws) => ({
          ...ws,
          ...Object.fromEntries(changed.map((key) => [key, before[key]])),
        }));
        toast.error(err instanceof Error ? err.message : "ذخیره تغییر فضای کاری ناموفق بود.");
        return false;
      }
    },
    [activeWorkspace, updateActiveWorkspaceLocal]
  );

  // Settings, Models, Egress, Job Packs, MCP, Connections, Eval, Domain Profiles
  // A missing value counts as offline, the same as on the server.
  const airGapped = activeWorkspace.airGapped !== false;
  const settings = useSettingsSlice(
    uid,
    activeWorkspace.id === EMPTY_WORKSPACE_FALLBACK.id ? null : { id: activeWorkspace.id, airGapped }
  );
  const { modelsChanged } = settings;

  const setWorkspaceAirGapped = useCallback(
    async (enabled: boolean) => {
      if (!(await saveWorkspace({ airGapped: enabled }))) return;
      modelsChanged();
      toast.success(enabled ? "این فضای کاری آفلاین شد." : "این فضای کاری از حالت آفلاین خارج شد.");
    },
    [saveWorkspace, modelsChanged]
  );

  // The server also knows the owner's own domains, which a member cannot list.
  const [savedDomains, setSavedDomains] = useState<
    Record<string, { profile: DomainProfileConfig; prompts: ResolvedPromptView[] }>
  >({});
  const savedDomain = savedDomains[activeWorkspace.id];

  const activeDomainProfile = useMemo<DomainProfileConfig>(() => {
    const key = activeWorkspace.domainKey || "general";
    if (savedDomain?.profile.domainKey === key) return savedDomain.profile;
    const matched = settings.domainProfiles.find((p) => p.domainKey === key);
    return mergeDomainProfile(
      matched ? matched.domainKey : key,
      matched
        ? { ...matched, ...(activeWorkspace.domainProfile || {}) }
        : activeWorkspace.domainProfile
    );
  }, [activeWorkspace.domainKey, activeWorkspace.domainProfile, settings.domainProfiles, savedDomain]);

  const resolvedPrompts = useMemo(
    () =>
      savedDomain?.prompts ??
      resolveWorkspacePrompts({
        workspaceName: activeWorkspace.name,
        domainKey: activeDomainProfile.domainKey,
        domainProfile: activeDomainProfile,
      }),
    [savedDomain, activeWorkspace.name, activeDomainProfile]
  );
  const [isLoadingPrompts, setIsLoadingPrompts] = useState(false);

  const refreshWorkspacePrompts = useCallback(
    async (wsId: string) => {
      if (!uid || wsId === EMPTY_WORKSPACE_FALLBACK.id) return;
      setIsLoadingPrompts(true);
      try {
        const { profile, prompts } = await v2Client.listWorkspacePrompts({ workspaceId: wsId });
        setSavedDomains((prev) => ({ ...prev, [wsId]: { profile, prompts } }));
      } catch {
        toast.error("دامنه و پرامپت‌های این فضا از سرور خوانده نشد؛ متن‌های پایه نشان داده می‌شود.");
      } finally {
        setIsLoadingPrompts(false);
      }
    },
    [uid]
  );

  useEffect(() => {
    void refreshWorkspacePrompts(activeWorkspace.id);
  }, [activeWorkspace.id, activeWorkspace.name, activeWorkspace.domainKey, refreshWorkspacePrompts]);

  // Resolved document scope (workspace + global library policy)
  const resolvedScope = useMemo(() => {
    const thread = activeWorkspace.threads.find((t) => t.id === effectiveThreadId) ?? null;
    const corpus = resolveEffectiveKnowledgeCorpus({
      workspace: activeWorkspace,
      globalLibrary,
      thread,
    });
    const activeGlobalTotal = globalLibrary.documents.filter(
      (d) => !d.deletedAt && d.status === "ready"
    ).length;
    const excludedStagingCount = Math.max(
      0,
      activeGlobalTotal - corpus.allGlobalShareableDocs.length
    );
    return {
      ...corpus,
      globalEnabledInWorkspace: corpus.globalEnabledForWorkspace,
      globalEnabledInThread: corpus.globalEnabledForThread,
      excludedStagingCount,
    };
  }, [activeWorkspace, globalLibrary, effectiveThreadId]);

  // Workspaces CRUD
  const selectWorkspace = useCallback(
    (wsId: string) => {
      setActiveWorkspaceId(wsId);
      const target = workspaces.find((w) => w.id === wsId);
      setActiveThreadId(target?.threads[0]?.id ?? "");
      setSelectedVaultDocId(null);
    },
    [workspaces]
  );

  const createWorkspace = useCallback(
    (
      name: string,
      description: string,
      options?: { domainKey?: string; scaffoldDefaultFolders?: boolean }
    ) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      void v2Client
        .createWorkspace({
          name: cleanName,
          description: description.trim(),
          domainKey: options?.domainKey || "general",
          scaffoldDefaultFolders: options?.scaffoldDefaultFolders ?? true,
        })
        .then((res) => {
          const created = normalizeWorkspace(res.workspace);
          created.threads = [newThread()];
          setWorkspaces((prev) => [created, ...prev]);
          setActiveWorkspaceId(created.id);
          setActiveThreadId(created.threads[0]?.id ?? "");
          toast.success(`فضای کاری «${cleanName}» ایجاد شد.`);
        })
        .catch((err) => toast.error(err instanceof Error ? err.message : "ایجاد فضای کاری ناموفق بود."));
    },
    []
  );

  const updateWorkspaceDomain = useCallback(
    async (
      domainKey: string,
      options?: {
        domainProfile?: Partial<DomainProfileConfig>;
        scaffoldDefaultFolders?: boolean;
      }
    ) => {
      const wsId = activeWorkspace.id;
      try {
        const res = await v2Client.updateWorkspace(wsId, {
          domainKey,
          ...(options?.domainProfile ? { domainProfile: options.domainProfile } : {}),
          ...(options?.scaffoldDefaultFolders ? { scaffoldDefaultFolders: true } : {}),
        });
        const updated = normalizeWorkspace(res.workspace);
        setWorkspaces((prev) =>
          prev.map((ws) =>
            ws.id === wsId
              ? {
                  ...ws,
                  // The answer carries the header only, so nothing else may be replaced.
                  domainKey: updated.domainKey,
                  domainProfile: updated.domainProfile,
                  folders: updated.folders,
                  updatedAt: updated.updatedAt,
                }
              : ws
          )
        );
        const nextProfile = mergeDomainProfile(
          updated.domainKey || domainKey,
          updated.domainProfile || options?.domainProfile
        );
        await refreshWorkspacePrompts(wsId);
        toast.success(
          options?.scaffoldDefaultFolders
            ? `دامنه «${nextProfile.name}» و پوشه‌های پیش‌فرض آن اعمال شد.`
            : `پروفایل دامنه «${nextProfile.name}» برای این فضای کاری ذخیره شد.`
        );
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "به‌روزرسانی دامنه فضای کاری ناموفق بود.");
      }
    },
    [activeWorkspace.id, refreshWorkspacePrompts]
  );

  const saveWorkspacePrompt = useCallback(
    async (stage: PromptStage, systemPrompt: string, userTemplate: string) => {
      try {
        await v2Client.savePromptTemplate(stage, {
          workspaceId: activeWorkspace.id,
          domainKey: activeWorkspace.domainKey || "general",
          systemPrompt,
          userTemplate,
        });
        await refreshWorkspacePrompts(activeWorkspace.id);
        toast.success("پرامپت مرحله انتخابی برای این فضای کاری ذخیره و فعال شد.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "ذخیره پرامپت ناموفق بود.");
      }
    },
    [activeWorkspace.id, activeWorkspace.domainKey, refreshWorkspacePrompts]
  );

  const resetWorkspacePrompt = useCallback(
    async (stage: PromptStage) => {
      try {
        await v2Client.resetPromptTemplate(stage, {
          workspaceId: activeWorkspace.id,
          domainKey: activeWorkspace.domainKey || "general",
        });
        await refreshWorkspacePrompts(activeWorkspace.id);
        toast.info("پرامپت این مرحله به پیش‌فرض دامنه بازنشانی شد.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "بازنشانی پرامپت ناموفق بود.");
      }
    },
    [activeWorkspace.id, activeWorkspace.domainKey, refreshWorkspacePrompts]
  );

  const previewWorkspacePrompt = useCallback(
    async (stage: PromptStage, systemPrompt: string, userTemplate: string) => {
      try {
        const res = await v2Client.previewPromptTemplate({
          stage,
          workspaceId: activeWorkspace.id,
          domainKey: activeWorkspace.domainKey || "general",
          systemPrompt,
          userTemplate,
        });
        return {
          systemRendered: res.systemRendered,
          userRendered: res.userRendered,
          source: res.source,
        };
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "پیش‌نمایش پرامپت ناموفق بود.");
        return null;
      }
    },
    [activeWorkspace.id, activeWorkspace.domainKey]
  );

  const renameActiveWorkspace = useCallback(
    async (name: string, description: string) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      if (await saveWorkspace({ name: cleanName, description: description.trim() })) {
        toast.success("اطلاعات فضای کاری به‌روزرسانی شد.");
      }
    },
    [saveWorkspace]
  );

  const deleteWorkspace = useCallback(
    (wsId: string) => {
      if (workspaces.length <= 1) {
        toast.warning("حداقل یک فضای کاری باید در سامانه باقی بماند.");
        return;
      }
      void v2Client
        .deleteWorkspace(wsId)
        .then(() => {
          setWorkspaces((prev) => {
            const remaining = prev.filter((w) => w.id !== wsId);
            if (wsId === activeWorkspaceId && remaining[0]) {
              setActiveWorkspaceId(remaining[0].id);
            }
            return remaining;
          });
          toast.info("فضای کاری حذف شد.");
        })
        .catch((err) => toast.error(err instanceof Error ? err.message : "حذف فضای کاری ناموفق بود."));
    },
    [workspaces.length, activeWorkspaceId]
  );

  // Scope toggles
  const updateScope = useCallback(
    (updater: (prev: WorkspaceRecord["scope"]) => WorkspaceRecord["scope"]) =>
      saveWorkspace({ scope: updater(activeWorkspace.scope) }),
    [activeWorkspace.scope, saveWorkspace]
  );

  const toggleAllScope = useCallback(
    (all?: boolean) =>
      void updateScope((s) => {
        const nextAll = typeof all === "boolean" ? all : !s.all;
        return {
          ...s,
          all: nextAll,
          folderIds: nextAll ? [] : s.folderIds,
          excludedFolderIds: [],
          documentIds: nextAll ? [] : s.documentIds,
          excludedDocumentIds: [],
        };
      }),
    [updateScope]
  );

  const toggleDocumentScope = useCallback(
    (docId: string) => void updateScope((s) => toggleDocumentIn(s, docId)),
    [updateScope]
  );

  const toggleFolderScope = useCallback(
    (folderId: string) => void updateScope((s) => toggleFolderIn(s, folderId)),
    [updateScope]
  );

  const focusScopeOnDocument = useCallback(
    (docId: string) =>
      updateScope(() => ({
        all: false,
        folderIds: [],
        excludedFolderIds: [],
        documentIds: [docId],
        excludedDocumentIds: [],
      })),
    [updateScope]
  );

  const globalPolicy = useMemo(
    () => activeWorkspace.globalLibraryPolicy ?? { enabled: true, scope: DEFAULT_SCOPE },
    [activeWorkspace.globalLibraryPolicy]
  );

  const updateGlobalScope = useCallback(
    (updater: (prev: WorkspaceRecord["scope"]) => WorkspaceRecord["scope"]) =>
      void saveWorkspace({ globalLibraryPolicy: { ...globalPolicy, scope: updater(globalPolicy.scope) } }),
    [globalPolicy, saveWorkspace]
  );

  const toggleWorkspaceGlobalLibrary = useCallback(
    (enabled: boolean) => void saveWorkspace({ globalLibraryPolicy: { ...globalPolicy, enabled } }),
    [globalPolicy, saveWorkspace]
  );

  const toggleWorkspaceGlobalScopeAll = useCallback(
    (all?: boolean) =>
      updateGlobalScope((s) => ({
        ...s,
        all: typeof all === "boolean" ? all : !s.all,
        excludedDocumentIds: [],
        excludedFolderIds: [],
      })),
    [updateGlobalScope]
  );

  const toggleWorkspaceGlobalFolderScope = useCallback(
    (folderId: string) => updateGlobalScope((s) => toggleFolderIn(s, folderId)),
    [updateGlobalScope]
  );

  const toggleWorkspaceGlobalDocScope = useCallback(
    (docId: string) => updateGlobalScope((s) => toggleDocumentIn(s, docId)),
    [updateGlobalScope]
  );

  // Vertical-slice hooks
  const docsSlice = useDocumentsSlice({
    activeWorkspace,
    updateActiveWorkspaceLocal,
    setSelectedVaultDocId,
  });

  const researchSlice = useResearchSlice({
    activeWorkspace,
    effectiveThreadId,
    setActiveThreadId,
    globalEnabledInThread: resolvedScope.globalEnabledInThread,
    updateActiveWorkspaceLocal,
  });

  const sourceDocIds = useMemo(() => resolvedScope.readyDocs.map((d) => d.id), [resolvedScope]);
  const studioSlice = useStudioToolsSlice({
    activeWorkspace,
    sourceDocIds,
    updateActiveWorkspaceLocal,
  });

  const globalSlice = useGlobalLibraryActions({
    globalLibrary,
    setGlobalLibrary,
    setSelectedGlobalDocId,
    activeWorkspace,
    rotateGlobalLibraryDek: vault.rotateGlobalLibraryDek,
  });

  const rotateActiveWorkspaceEncryptionKey = useCallback(
    async (targetWorkspaceId?: string) => {
      const res = await vault.rotateActiveWorkspaceDek(targetWorkspaceId || activeWorkspace.id);
      if (res) {
        toast.success("کلید رمزنگاری فضای کاری با موفقیت چرخش یافت.");
        return true;
      }
      return false;
    },
    [vault, activeWorkspace.id]
  );

  return {
    workspaces,
    workspacesState,
    loadWorkspaces,
    activeWorkspace,
    selectWorkspace,
    createWorkspace,
    renameActiveWorkspace,
    deleteWorkspace,
    effectiveThreadId,
    setActiveThreadId,
    selectedVaultDocId,
    setSelectedVaultDocId,
    globalLibrary,
    selectedGlobalDocId,
    setSelectedGlobalDocId,
    resolvedScope,
    darkMode,
    toggleTheme,
    toggleAllScope,
    toggleDocumentScope,
    toggleFolderScope,
    focusScopeOnDocument,
    toggleWorkspaceGlobalLibrary,
    toggleWorkspaceGlobalScopeAll,
    toggleWorkspaceGlobalFolderScope,
    toggleWorkspaceGlobalDocScope,
    rotateActiveWorkspaceEncryptionKey,
    activeDomainProfile,
    resolvedPrompts,
    isLoadingPrompts,
    updateWorkspaceDomain,
    saveWorkspacePrompt,
    resetWorkspacePrompt,
    previewWorkspacePrompt,
    airGapped,
    setWorkspaceAirGapped,
    settings,
    ...docsSlice,
    ...researchSlice,
    ...studioSlice,
    ...globalSlice,
  };
}
