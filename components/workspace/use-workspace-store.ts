"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useAuth } from "@/components/providers/auth-provider";
import { useVault } from "@/components/providers/vault-provider";
import { useGlobalLibraryActions } from "@/components/workspace/global-library/use-global-library-actions";
import { useDocumentsSlice } from "@/components/workspace/hooks/use-documents-slice";
import { useResearchSlice } from "@/components/workspace/hooks/use-research-slice";
import { useSettingsSlice } from "@/components/workspace/hooks/use-settings-slice";
import { useStudioToolsSlice } from "@/components/workspace/hooks/use-studio-tools-slice";
import { resolveEffectiveKnowledgeCorpus } from "@/lib/global-library/corpus-resolver";
import { mergeDomainProfile } from "@/lib/domain-profiles/presets";
import { resolveWorkspacePrompts } from "@/lib/domain-profiles/prompt-resolver";
import { INITIAL_WORKSPACES } from "@/lib/seed-data";
import { INITIAL_GLOBAL_LIBRARY } from "@/lib/global-library/seed";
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

function normalizeGlobalLibrary(raw: unknown): GlobalLibraryState | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const lib = (obj.globalLibrary || obj.library || obj) as Partial<GlobalLibraryState>;
  if (!lib || typeof lib !== "object") return null;
  return {
    id: lib.id || "global-library",
    name: lib.name || "کتابخانه سراسری",
    description: lib.description || "",
    updatedAt: lib.updatedAt || new Date().toISOString(),
    folders: Array.isArray(lib.folders) ? lib.folders : [],
    trashedFolders: Array.isArray(lib.trashedFolders) ? lib.trashedFolders : [],
    documents: Array.isArray(lib.documents)
      ? lib.documents
      : Array.isArray(obj.documents)
        ? (obj.documents as GlobalLibraryState["documents"])
        : [],
    trashedDocuments: Array.isArray(lib.trashedDocuments) ? lib.trashedDocuments : [],
    quotaLimitBytes:
      typeof lib.quotaLimitBytes === "number"
        ? lib.quotaLimitBytes
        : INITIAL_GLOBAL_LIBRARY.quotaLimitBytes,
  };
}

export function useWorkspaceStore() {
  const { user, authReady } = useAuth();
  const vault = useVault();

  const [workspaces, setWorkspaces] = useState<WorkspaceRecord[]>(INITIAL_WORKSPACES);
  const [activeWorkspaceId, setActiveWorkspaceId] = useState<string>(INITIAL_WORKSPACES[0].id);
  const [activeThreadId, setActiveThreadId] = useState<string>(
    INITIAL_WORKSPACES[0].threads[0]?.id ?? ""
  );
  const [selectedVaultDocId, setSelectedVaultDocId] = useState<string | null>(null);
  const [globalLibrary, setGlobalLibrary] = useState<GlobalLibraryState>(INITIAL_GLOBAL_LIBRARY);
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

  const hydratedWorkspaceIdsRef = useRef<Set<string>>(new Set());
  const [hasHydratedBackend, setHasHydratedBackend] = useState(false);

  // Hydrate workspaces & global library from /api/v2/* when authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;
    hydratedWorkspaceIdsRef.current.clear();
    const hydrate = async () => {
      const [wsRes, glRes] = await Promise.allSettled([
        v2Client.listWorkspaces(),
        v2Client.getGlobalLibrary(),
      ]);
      if (cancelled) return;
      if (wsRes.status === "fulfilled" && Array.isArray(wsRes.value.workspaces)) {
        const normalized = wsRes.value.workspaces.map((w) => normalizeWorkspace(w));
        setWorkspaces(normalized);
        setHasHydratedBackend(true);
        setActiveWorkspaceId((prev) =>
          normalized.some((w) => w.id === prev) ? prev : normalized[0]?.id ?? ""
        );
      }
      if (glRes.status === "fulfilled") {
        const normalizedLib = normalizeGlobalLibrary(glRes.value);
        if (normalizedLib) {
          setGlobalLibrary(normalizedLib);
        }
      }
    };
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Lazy per-workspace hydration (loads documents, threads, artifacts, redlines, questionnaires when backend returns headers)
  useEffect(() => {
    if (!authReady || !user || !activeWorkspaceId) return;
    if (hydratedWorkspaceIdsRef.current.has(activeWorkspaceId)) return;
    const isSeedId = INITIAL_WORKSPACES.some((w) => w.id === activeWorkspaceId);
    const currentWs = workspaces.find((w) => w.id === activeWorkspaceId);
    if (!currentWs) return;
    if (isSeedId && currentWs.documents.length > 0 && currentWs.threads.length > 0) return;

    hydratedWorkspaceIdsRef.current.add(activeWorkspaceId);
    let cancelled = false;

    const hydrateWorkspaceDetail = async () => {
      const [docsRes, threadsRes, artRes, redlinesRes, qRes] = await Promise.allSettled([
        v2Client.listDocuments(activeWorkspaceId),
        v2Client.listThreads(activeWorkspaceId),
        v2Client.listStudioArtifacts(activeWorkspaceId),
        v2Client.listRedlines(activeWorkspaceId),
        v2Client.listQuestionnaireRows(activeWorkspaceId),
      ]);
      if (cancelled) return;
      setWorkspaces((prev) =>
        prev.map((ws) => {
          if (ws.id !== activeWorkspaceId) return ws;
          const nextThreads =
            threadsRes.status === "fulfilled" && Array.isArray(threadsRes.value.threads)
              ? threadsRes.value.threads
              : ws.threads;
          return {
            ...ws,
            documents:
              docsRes.status === "fulfilled" && Array.isArray(docsRes.value.documents)
                ? docsRes.value.documents
                : ws.documents,
            threads:
              nextThreads.length > 0
                ? nextThreads
                : [
                    {
                      id: `thr_${activeWorkspaceId}_init`,
                      title: "پژوهش جدید",
                      updatedAt: new Date().toISOString(),
                      mode: "grounded" as const,
                      messages: [],
                    },
                  ],
            artifacts:
              artRes.status === "fulfilled" && Array.isArray(artRes.value.artifacts)
                ? artRes.value.artifacts
                : ws.artifacts,
            redlines:
              redlinesRes.status === "fulfilled" && Array.isArray(redlinesRes.value.clauses)
                ? redlinesRes.value.clauses
                : ws.redlines,
            questionnaireRows:
              qRes.status === "fulfilled" && Array.isArray(qRes.value.rows)
                ? qRes.value.rows
                : ws.questionnaireRows,
          };
        })
      );
    };

    void hydrateWorkspaceDetail();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, activeWorkspaceId, workspaces]);

  const activeWorkspace = useMemo(
    () =>
      workspaces.find((w) => w.id === activeWorkspaceId) ??
      workspaces[0] ??
      (hasHydratedBackend ? EMPTY_WORKSPACE_FALLBACK : INITIAL_WORKSPACES[0]),
    [workspaces, activeWorkspaceId, hasHydratedBackend]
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

  const persistWorkspacePatch = useCallback(
    (wsId: string, patch: Record<string, unknown>) => {
      if (!user) return;
      void v2Client.updateWorkspace(wsId, patch).catch(() => {});
    },
    [user]
  );

  // Settings, Models, Egress, Job Packs, MCP, Connections, Eval, Domain Profiles
  const settings = useSettingsSlice(user?.uid ?? null);

  const activeDomainProfile = useMemo<DomainProfileConfig>(() => {
    const key = activeWorkspace.domainKey || "general";
    const matched = settings.domainProfiles.find((p) => p.domainKey === key);
    return mergeDomainProfile(
      matched ? matched.domainKey : key,
      matched
        ? { ...matched, ...(activeWorkspace.domainProfile || {}) }
        : activeWorkspace.domainProfile
    );
  }, [activeWorkspace.domainKey, activeWorkspace.domainProfile, settings.domainProfiles]);

  const [resolvedPrompts, setResolvedPrompts] = useState<ResolvedPromptView[]>(() =>
    resolveWorkspacePrompts({
      workspaceName: INITIAL_WORKSPACES[0].name,
      domainKey: INITIAL_WORKSPACES[0].domainKey || "corporate_governance",
    })
  );
  const [isLoadingPrompts, setIsLoadingPrompts] = useState(false);

  const refreshWorkspacePrompts = useCallback(
    async (wsId: string, fallbackProfile: DomainProfileConfig, wsName: string) => {
      if (!user || !hasHydratedBackend || !wsId || wsId === "ws_empty_placeholder") {
        setResolvedPrompts(
          resolveWorkspacePrompts({
            workspaceName: wsName,
            domainKey: fallbackProfile.domainKey,
            domainProfile: fallbackProfile,
          })
        );
        return;
      }
      setIsLoadingPrompts(true);
      try {
        const res = await v2Client.listWorkspacePrompts({ workspaceId: wsId });
        if (Array.isArray(res.prompts) && res.prompts.length > 0) {
          setResolvedPrompts(res.prompts);
        }
      } catch {
        setResolvedPrompts(
          resolveWorkspacePrompts({
            workspaceName: wsName,
            domainKey: fallbackProfile.domainKey,
            domainProfile: fallbackProfile,
          })
        );
      } finally {
        setIsLoadingPrompts(false);
      }
    },
    [user, hasHydratedBackend]
  );

  useEffect(() => {
    void refreshWorkspacePrompts(
      activeWorkspace.id,
      activeDomainProfile,
      activeWorkspace.name
    );
  }, [
    activeWorkspace.id,
    activeWorkspace.name,
    activeWorkspace.domainKey,
    activeDomainProfile,
    refreshWorkspacePrompts,
  ]);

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
          if (created.threads.length === 0) {
            created.threads = [
              {
                id: `thr_${created.id}_init`,
                title: "پژوهش جدید",
                updatedAt: created.updatedAt,
                mode: "grounded",
                messages: [],
              },
            ];
          }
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
          prev.map((ws) => (ws.id === wsId ? { ...ws, ...updated } : ws))
        );
        const nextProfile = mergeDomainProfile(
          updated.domainKey || domainKey,
          updated.domainProfile || options?.domainProfile
        );
        await refreshWorkspacePrompts(wsId, nextProfile, updated.name);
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
        await refreshWorkspacePrompts(
          activeWorkspace.id,
          activeDomainProfile,
          activeWorkspace.name
        );
        toast.success("پرامپت مرحله انتخابی برای این فضای کاری ذخیره و فعال شد.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "ذخیره پرامپت ناموفق بود.");
      }
    },
    [activeWorkspace.id, activeWorkspace.domainKey, activeWorkspace.name, activeDomainProfile, refreshWorkspacePrompts]
  );

  const resetWorkspacePrompt = useCallback(
    async (stage: PromptStage) => {
      try {
        await v2Client.resetPromptTemplate(stage, {
          workspaceId: activeWorkspace.id,
          domainKey: activeWorkspace.domainKey || "general",
        });
        await refreshWorkspacePrompts(
          activeWorkspace.id,
          activeDomainProfile,
          activeWorkspace.name
        );
        toast.info("پرامپت این مرحله به پیش‌فرض دامنه بازنشانی شد.");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "بازنشانی پرامپت ناموفق بود.");
      }
    },
    [activeWorkspace.id, activeWorkspace.domainKey, activeWorkspace.name, activeDomainProfile, refreshWorkspacePrompts]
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
    (name: string, description: string) => {
      const cleanName = name.trim();
      if (!cleanName) return;
      updateActiveWorkspaceLocal((ws) => ({
        ...ws,
        name: cleanName,
        description: description.trim(),
        updatedAt: new Date().toISOString(),
      }));
      persistWorkspacePatch(activeWorkspace.id, { name: cleanName, description: description.trim() });
      toast.success("اطلاعات فضای کاری به‌روزرسانی شد.");
    },
    [activeWorkspace.id, updateActiveWorkspaceLocal, persistWorkspacePatch]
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
    (updater: (prev: WorkspaceRecord["scope"]) => WorkspaceRecord["scope"]) => {
      updateActiveWorkspaceLocal((ws) => {
        const nextScope = updater(ws.scope);
        persistWorkspacePatch(ws.id, { scope: nextScope });
        return { ...ws, scope: nextScope };
      });
    },
    [updateActiveWorkspaceLocal, persistWorkspacePatch]
  );

  const toggleAllScope = useCallback(
    (all?: boolean) =>
      updateScope((s) => {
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
    (docId: string) =>
      updateScope((s) => {
        if (s.all) {
          const excluded = s.excludedDocumentIds.includes(docId)
            ? s.excludedDocumentIds.filter((id) => id !== docId)
            : [...s.excludedDocumentIds, docId];
          return { ...s, excludedDocumentIds: excluded };
        }
        const included = s.documentIds.includes(docId)
          ? s.documentIds.filter((id) => id !== docId)
          : [...s.documentIds, docId];
        return { ...s, documentIds: included };
      }),
    [updateScope]
  );

  const toggleFolderScope = useCallback(
    (folderId: string) =>
      updateScope((s) => {
        if (s.all) {
          const excluded = s.excludedFolderIds.includes(folderId)
            ? s.excludedFolderIds.filter((id) => id !== folderId)
            : [...s.excludedFolderIds, folderId];
          return { ...s, excludedFolderIds: excluded };
        }
        const included = s.folderIds.includes(folderId)
          ? s.folderIds.filter((id) => id !== folderId)
          : [...s.folderIds, folderId];
        return { ...s, folderIds: included };
      }),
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

  const toggleWorkspaceGlobalLibrary = useCallback(
    (enabled: boolean) => {
      updateActiveWorkspaceLocal((ws) => {
        const nextPolicy = {
          enabled,
          scope: ws.globalLibraryPolicy?.scope ?? {
            all: true,
            folderIds: [],
            excludedFolderIds: [],
            documentIds: [],
            excludedDocumentIds: [],
          },
        };
        persistWorkspacePatch(ws.id, { globalLibraryPolicy: nextPolicy });
        return { ...ws, globalLibraryPolicy: nextPolicy };
      });
    },
    [updateActiveWorkspaceLocal, persistWorkspacePatch]
  );

  const toggleWorkspaceGlobalScopeAll = useCallback(
    (all?: boolean) => {
      updateActiveWorkspaceLocal((ws) => {
        const current = ws.globalLibraryPolicy ?? {
          enabled: true,
          scope: { all: true, folderIds: [], excludedFolderIds: [], documentIds: [], excludedDocumentIds: [] },
        };
        const nextAll = typeof all === "boolean" ? all : !current.scope.all;
        const nextPolicy = {
          ...current,
          scope: {
            ...current.scope,
            all: nextAll,
            excludedDocumentIds: [],
            excludedFolderIds: [],
          },
        };
        persistWorkspacePatch(ws.id, { globalLibraryPolicy: nextPolicy });
        return { ...ws, globalLibraryPolicy: nextPolicy };
      });
    },
    [updateActiveWorkspaceLocal, persistWorkspacePatch]
  );

  const toggleWorkspaceGlobalFolderScope = useCallback(
    (folderId: string) => {
      updateActiveWorkspaceLocal((ws) => {
        const current = ws.globalLibraryPolicy ?? {
          enabled: true,
          scope: { all: true, folderIds: [], excludedFolderIds: [], documentIds: [], excludedDocumentIds: [] },
        };
        const s = current.scope;
        const nextScope = s.all
          ? {
              ...s,
              excludedFolderIds: s.excludedFolderIds.includes(folderId)
                ? s.excludedFolderIds.filter((x) => x !== folderId)
                : [...s.excludedFolderIds, folderId],
            }
          : {
              ...s,
              folderIds: s.folderIds.includes(folderId)
                ? s.folderIds.filter((x) => x !== folderId)
                : [...s.folderIds, folderId],
            };
        const nextPolicy = { ...current, scope: nextScope };
        persistWorkspacePatch(ws.id, { globalLibraryPolicy: nextPolicy });
        return { ...ws, globalLibraryPolicy: nextPolicy };
      });
    },
    [updateActiveWorkspaceLocal, persistWorkspacePatch]
  );

  const toggleWorkspaceGlobalDocScope = useCallback(
    (docId: string) => {
      updateActiveWorkspaceLocal((ws) => {
        const current = ws.globalLibraryPolicy ?? {
          enabled: true,
          scope: { all: true, folderIds: [], excludedFolderIds: [], documentIds: [], excludedDocumentIds: [] },
        };
        const s = current.scope;
        const nextScope = s.all
          ? {
              ...s,
              excludedDocumentIds: s.excludedDocumentIds.includes(docId)
                ? s.excludedDocumentIds.filter((x) => x !== docId)
                : [...s.excludedDocumentIds, docId],
            }
          : {
              ...s,
              documentIds: s.documentIds.includes(docId)
                ? s.documentIds.filter((x) => x !== docId)
                : [...s.documentIds, docId],
            };
        const nextPolicy = { ...current, scope: nextScope };
        persistWorkspacePatch(ws.id, { globalLibraryPolicy: nextPolicy });
        return { ...ws, globalLibraryPolicy: nextPolicy };
      });
    },
    [updateActiveWorkspaceLocal, persistWorkspacePatch]
  );

  // Vertical-slice hooks
  const docsSlice = useDocumentsSlice({
    activeWorkspace,
    airGapped: settings.airGapped,
    updateActiveWorkspaceLocal,
    setSelectedVaultDocId,
  });

  const researchSlice = useResearchSlice({
    activeWorkspace,
    effectiveThreadId,
    setActiveThreadId,
    airGapped: settings.airGapped,
    ragConfig: settings.ragConfig,
    globalEnabledInThread: resolvedScope.globalEnabledInThread,
    updateActiveWorkspaceLocal,
  });

  const studioSlice = useStudioToolsSlice({
    activeWorkspace,
    airGapped: settings.airGapped,
    updateActiveWorkspaceLocal,
  });

  const globalSlice = useGlobalLibraryActions({
    globalLibrary,
    setGlobalLibrary,
    setSelectedGlobalDocId,
    activeWorkspace,
    airGapped: settings.airGapped,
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

  const wipeEncryptedLocalCache = useCallback(async () => {
    if (typeof window !== "undefined") {
      window.localStorage.removeItem("lenz-workspace-state-v1");
    }
    toast.success("حافظه نهان محلی پاک‌سازی شد.");
  }, []);

  return {
    workspaces,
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
    wipeEncryptedLocalCache,
    activeDomainProfile,
    resolvedPrompts,
    isLoadingPrompts,
    updateWorkspaceDomain,
    saveWorkspacePrompt,
    resetWorkspacePrompt,
    previewWorkspacePrompt,
    ...settings,
    ...docsSlice,
    ...researchSlice,
    ...studioSlice,
    ...globalSlice,
  };
}
