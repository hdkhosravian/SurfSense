"use client";

import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import {
  INITIAL_CONNECTIONS,
  INITIAL_EGRESS_HOSTS,
  INITIAL_JOB_PACKS,
  INITIAL_PERSIAN_RAG_CONFIG,
  INITIAL_PLUGINS,
  INITIAL_SELECTED_MODELS,
} from "@/lib/seed-data";
import {
  v2Client,
  type EmbedProbeApiResponse,
  type PersistedJobPack,
  type PersistedMcpServer,
  type SystemStatusResponse,
} from "@/lib/v2-client";
import { BUILTIN_DOMAIN_PROFILES } from "@/lib/domain-profiles/presets";
import type {
  ApiConnection,
  DomainProfileConfig,
  EgressHost,
  EmbeddingRunnerKind,
  ModelSlot,
  PersianEvalReport,
  PersianRagConfig,
  ReduceMotionMode,
} from "@/lib/types";

export function useSettingsSlice(userUid: string | null) {
  const [airGapped, setAirGapped] = useState(true);
  const [selectedModelsBySlot, setSelectedModelsBySlot] = useState<Record<ModelSlot, string>>({
    ...INITIAL_SELECTED_MODELS,
  });
  const [searxUrl, setSearxUrlState] = useState("http://127.0.0.1:8080");
  const [officeSupportEnabled, setOfficeSupportState] = useState(true);
  const [reduceMotion, setReduceMotionState] = useState<ReduceMotionMode>("system");
  const [ragConfig, setRagConfig] = useState<PersianRagConfig>(() =>
    JSON.parse(JSON.stringify(INITIAL_PERSIAN_RAG_CONFIG))
  );
  const [egressHosts, setEgressHosts] = useState<EgressHost[]>(INITIAL_EGRESS_HOSTS);
  const [serverCeilingHosts, setServerCeilingHosts] = useState<string[]>([]);
  const [connections, setConnections] = useState<ApiConnection[]>(INITIAL_CONNECTIONS);
  const [testingConnectionId, setTestingConnectionId] = useState<string | null>(null);
  const [jobPacks, setJobPacks] = useState<PersistedJobPack[]>(
    INITIAL_JOB_PACKS.map((p) => ({ ...p, enabled: true }))
  );
  const [mcpServers, setMcpServers] = useState<PersistedMcpServer[]>(
    INITIAL_PLUGINS.map((p) => ({
      ...p,
      url: p.url || "http://127.0.0.1:8787/mcp",
      status: p.verified ? "connected" : "untested",
      discoveredTools: [],
      lastSyncedAt: null,
      lastError: null,
    }))
  );
  const [syncingMcpId, setSyncingMcpId] = useState<string | null>(null);
  const [systemStatus, setSystemStatus] = useState<SystemStatusResponse | null>(null);
  const [lastEvalReport, setLastEvalReport] = useState<PersianEvalReport | null>(null);
  const [isProbingEmbedding, setIsProbingEmbedding] = useState(false);
  const [isReembedding, setIsReembedding] = useState(false);
  const [isRunningEval, setIsRunningEval] = useState(false);
  const [domainProfiles, setDomainProfiles] = useState<DomainProfileConfig[]>(() =>
    Object.values(BUILTIN_DOMAIN_PROFILES)
  );

  useEffect(() => {
    if (!userUid) return;
    let cancelled = false;
    const hydrate = async () => {
      const [settingsRes, packsRes, mcpRes, connRes, sysRes, domainsRes] =
        await Promise.allSettled([
          v2Client.getSettings(),
          v2Client.listJobPacks(),
          v2Client.listMcpServers(),
          v2Client.listConnections(),
          v2Client.getSystemStatus(),
          v2Client.listDomainProfiles(),
        ]);
      if (cancelled) return;
      if (settingsRes.status === "fulfilled" && settingsRes.value) {
        const s = settingsRes.value.settings;
        if (s) {
          if (typeof s.airGapped === "boolean") setAirGapped(s.airGapped);
          if (s.selectedModelsBySlot) setSelectedModelsBySlot(s.selectedModelsBySlot);
          if (typeof s.searxUrl === "string") setSearxUrlState(s.searxUrl);
          if (typeof s.officeSupportEnabled === "boolean") setOfficeSupportState(s.officeSupportEnabled);
          if (s.reduceMotion) setReduceMotionState(s.reduceMotion);
          if (s.ragConfig) setRagConfig(s.ragConfig);
        }
        if (Array.isArray(settingsRes.value.egressHosts)) setEgressHosts(settingsRes.value.egressHosts);
        if (Array.isArray(settingsRes.value.serverCeilingHosts)) {
          setServerCeilingHosts(settingsRes.value.serverCeilingHosts);
        }
      }
      if (packsRes.status === "fulfilled" && Array.isArray(packsRes.value.jobPacks)) {
        setJobPacks(packsRes.value.jobPacks);
      }
      if (mcpRes.status === "fulfilled" && Array.isArray(mcpRes.value.servers)) {
        setMcpServers(mcpRes.value.servers);
      }
      if (connRes.status === "fulfilled" && Array.isArray(connRes.value.connections)) {
        setConnections(connRes.value.connections);
      }
      if (sysRes.status === "fulfilled" && sysRes.value) {
        setSystemStatus(sysRes.value);
      }
      if (domainsRes.status === "fulfilled" && Array.isArray(domainsRes.value.profiles)) {
        setDomainProfiles(domainsRes.value.profiles);
      }
    };
    void hydrate();
    return () => {
      cancelled = true;
    };
  }, [userUid]);

  const toggleAirGapped = useCallback((enabled: boolean) => {
    setAirGapped(enabled);
    void v2Client.updateSettings({ airGapped: enabled }).catch(() => {
      toast.error("ذخیره وضعیت حالت ایزوله ناموفق بود.");
    });
  }, []);

  const selectModelForSlot = useCallback((slot: ModelSlot, modelId: string) => {
    setSelectedModelsBySlot((prev) => {
      const next = { ...prev, [slot]: modelId };
      void v2Client.updateSettings({ selectedModelsBySlot: next }).catch(() => {
        toast.error("ذخیره انتخاب مدل ناموفق بود.");
      });
      return next;
    });
  }, []);

  const setSearxUrl = useCallback((url: string) => {
    setSearxUrlState(url);
    void v2Client.updateSettings({ searxUrl: url }).catch(() => {});
  }, []);

  const setOfficeSupportEnabled = useCallback((enabled: boolean) => {
    setOfficeSupportState(enabled);
    void v2Client.updateSettings({ officeSupportEnabled: enabled }).catch(() => {});
  }, []);

  const setReduceMotion = useCallback((mode: ReduceMotionMode) => {
    setReduceMotionState(mode);
    void v2Client.updateSettings({ reduceMotion: mode }).catch(() => {});
  }, []);

  const updateRagConfig = useCallback((updater: (prev: PersianRagConfig) => PersianRagConfig) => {
    setRagConfig((prev) => {
      const next = updater(prev);
      void v2Client.updateSettings({ ragConfig: next }).catch(() => {});
      return next;
    });
  }, []);

  const setRagProfile = useCallback(
    (profile: PersianRagConfig["profile"]) => {
      updateRagConfig((prev) => ({ ...prev, profile }));
    },
    [updateRagConfig]
  );

  // Egress Allowlist CRUD
  const addEgressHost = useCallback(async (host: string, purpose: string) => {
    try {
      const res = await v2Client.addEgressHost({ host, purpose, allowed: true });
      setEgressHosts(res.egressHosts);
      toast.success(`میزبان «${host}» به فهرست خروج شبکه مجاز اضافه شد.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "افزودن میزبان ناموفق بود.");
    }
  }, []);

  const toggleEgressHost = useCallback(
    (id: string) => {
      const target = egressHosts.find((h) => h.id === id);
      if (!target) return;
      const nextAllowed = !target.allowed;
      setEgressHosts((prev) => prev.map((h) => (h.id === id ? { ...h, allowed: nextAllowed } : h)));
      void v2Client
        .updateEgressHost(id, { allowed: nextAllowed })
        .then((res) => setEgressHosts(res.egressHosts))
        .catch(() => toast.error("به‌روزرسانی فهرست خروج شبکه ناموفق بود."));
    },
    [egressHosts]
  );

  const deleteEgressHost = useCallback(async (id: string) => {
    try {
      const res = await v2Client.deleteEgressHost(id);
      setEgressHosts(res.egressHosts);
      toast.info("قانون خروج شبکه حذف شد.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "حذف قانون ناموفق بود.");
    }
  }, []);

  // Connections CRUD
  const addConnection = useCallback((conn: Omit<ApiConnection, "id" | "status">) => {
    void v2Client
      .addConnection(conn)
      .then((res) => {
        setConnections(res.connections);
        toast.success(`اتصال «${conn.name}» ثبت شد.`);
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : "ثبت اتصال ناموفق بود."));
  }, []);

  const testConnection = useCallback(
    async (id: string) => {
      const target = connections.find((c) => c.id === id);
      if (!target) return;
      setTestingConnectionId(id);
      try {
        const res = await v2Client.testConnection({
          baseUrl: target.baseUrl,
          kind: target.kind,
          airGapped,
        });
        const updated = await v2Client.updateConnection(id, {
          status: res.ok ? "connected" : "error",
          modelsCount: res.modelsCount ?? target.modelsCount,
        });
        setConnections(updated.connections);
        if (res.ok) {
          toast.success(
            `اتصال «${target.name}» برقرار شد (${res.modelsCount ?? 0} مدل، ${res.latencyMs ?? 0}ms).`
          );
        } else {
          toast.error(res.error || `اتصال به «${target.name}» ناموفق بود.`);
        }
      } catch (err) {
        await v2Client.updateConnection(id, { status: "error" }).catch(() => {});
        setConnections((prev) => prev.map((c) => (c.id === id ? { ...c, status: "error" } : c)));
        toast.error(err instanceof Error ? err.message : "آزمون اتصال ناموفق بود.");
      } finally {
        setTestingConnectionId(null);
      }
    },
    [connections, airGapped]
  );

  const toggleConnection = useCallback(
    (id: string) => {
      const target = connections.find((c) => c.id === id);
      if (!target) return;
      const next = !target.enabled;
      setConnections((prev) => prev.map((c) => (c.id === id ? { ...c, enabled: next } : c)));
      void v2Client.updateConnection(id, { enabled: next }).catch(() => {});
    },
    [connections]
  );

  const deleteConnection = useCallback((id: string) => {
    void v2Client
      .deleteConnection(id)
      .then((res) => {
        setConnections(res.connections);
        toast.info("اتصال API حذف شد.");
      })
      .catch(() => toast.error("حذف اتصال ناموفق بود."));
  }, []);

  // Job Packs CRUD + ZIP upload + export
  const importJobPack = useCallback(
    async (file: File): Promise<{ ok: boolean; message: string }> => {
      try {
        const res = await v2Client.installJobPackZip(file);
        setJobPacks(res.jobPacks);
        const message = `بسته کاری «${res.jobPack.name}» نصب و فعال شد.`;
        toast.success(message);
        return { ok: true, message };
      } catch (err) {
        const message = err instanceof Error ? err.message : "نصب بسته کاری ناموفق بود.";
        toast.error(message);
        return { ok: false, message };
      }
    },
    []
  );

  const toggleJobPack = useCallback(
    async (id: string) => {
      const target = jobPacks.find((p) => p.id === id);
      if (!target) return;
      try {
        const res = await v2Client.toggleJobPack(id, !target.enabled);
        setJobPacks(res.jobPacks);
      } catch {
        toast.error("تغییر وضعیت بسته کاری ناموفق بود.");
      }
    },
    [jobPacks]
  );

  const deleteJobPack = useCallback(async (id: string) => {
    try {
      const res = await v2Client.deleteJobPack(id);
      setJobPacks(res.jobPacks);
      toast.info("بسته کاری حذف شد.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "حذف بسته کاری ناموفق بود.");
    }
  }, []);

  // MCP Servers CRUD + sync-tools + invoke
  const addCustomPlugin = useCallback((name: string, url: string, description: string) => {
    void v2Client
      .addMcpServer({ name, url, description })
      .then((res) => {
        setMcpServers(res.servers);
        toast.success(`سرور MCP «${name}» ثبت شد.`);
      })
      .catch((err) => toast.error(err instanceof Error ? err.message : "افزودن سرور MCP ناموفق بود."));
  }, []);

  const togglePlugin = useCallback(
    (id: string) => {
      const target = mcpServers.find((p) => p.id === id);
      if (!target) return;
      const next = !target.enabled;
      setMcpServers((prev) => prev.map((p) => (p.id === id ? { ...p, enabled: next } : p)));
      void v2Client.toggleMcpServer(id, next).catch(() => {});
    },
    [mcpServers]
  );

  const deletePlugin = useCallback(async (id: string) => {
    try {
      const res = await v2Client.deleteMcpServer(id);
      setMcpServers(res.servers);
      toast.info("سرور MCP حذف شد.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "حذف سرور MCP ناموفق بود.");
    }
  }, []);

  const syncPluginTools = useCallback(async (id: string) => {
    setSyncingMcpId(id);
    try {
      const res = await v2Client.syncMcpServerTools(id);
      setMcpServers((prev) => prev.map((p) => (p.id === id ? res.server : p)));
      toast.success(`${res.tools.length} ابزار از سرور MCP همگام‌سازی شد.`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "همگام‌سازی ابزارهای MCP ناموفق بود.");
    } finally {
      setSyncingMcpId(null);
    }
  }, []);

  const checkSystemUpdates = useCallback(async (): Promise<SystemStatusResponse> => {
    const res = await v2Client.getSystemStatus();
    setSystemStatus(res);
    return res;
  }, []);

  const probeEmbeddingEndpointAction = useCallback(
    async (draft: {
      runnerKind: EmbeddingRunnerKind;
      baseUrl: string;
      modelId: string;
      dimensions: number;
      sendDimensionsParam: boolean;
      queryPrefix?: string;
      documentPrefix?: string;
    }): Promise<EmbedProbeApiResponse> => {
      setIsProbingEmbedding(true);
      try {
        return await v2Client.probeEmbedding({ ...draft, airGapped });
      } finally {
        setIsProbingEmbedding(false);
      }
    },
    [airGapped]
  );

  const buildAndActivateEmbeddingIndex = useCallback(
    async (draft: {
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
    }) => {
      setIsReembedding(true);
      try {
        const newIdxId = `idx_${Date.now().toString(36)}`;
        const activated = await v2Client.activateEmbeddingIndex({
          indexId: newIdxId,
          label: draft.label,
          runnerKind: draft.runnerKind,
          baseUrl: draft.baseUrl,
          modelId: draft.modelId,
          dimensions: draft.dimensions,
          sendDimensionsParam: draft.sendDimensionsParam,
          cosineFloor: draft.cosineFloor,
          queryPrefix: draft.queryPrefix,
          documentPrefix: draft.documentPrefix,
          maxTokens: draft.maxTokens,
        });
        updateRagConfig((prev) => ({
          ...prev,
          activeIndexId: activated.activeIndexId || newIdxId,
          embeddingIndexes:
            Array.isArray(activated.indexes) && activated.indexes.length > 0
              ? activated.indexes
              : [
                  ...prev.embeddingIndexes.map((idx) => ({ ...idx, state: "retired" as const })),
                  {
                    ...draft,
                    id: newIdxId,
                    semanticWeight: 0.65,
                    state: "active" as const,
                    chunkCount: 0,
                    createdAt: new Date().toISOString(),
                  },
                ],
        }));
        toast.success(`نمایه برداری «${draft.label}» فعال شد.`);
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "ساخت یا فعال‌سازی نمایه برداری ناموفق بود.");
      } finally {
        setIsReembedding(false);
      }
    },
    [updateRagConfig]
  );

  const activateExistingEmbeddingIndex = useCallback(
    (indexId: string) => {
      const target = ragConfig.embeddingIndexes.find((idx) => idx.id === indexId);
      setIsReembedding(true);
      void v2Client
        .activateEmbeddingIndex({
          indexId,
          label: target?.label,
          runnerKind: target?.runnerKind,
          baseUrl: target?.baseUrl,
          modelId: target?.modelId,
          dimensions: target?.dimensions,
          cosineFloor: target?.cosineFloor,
          queryPrefix: target?.queryPrefix,
          documentPrefix: target?.documentPrefix,
          maxTokens: target?.maxTokens,
        })
        .then((activated) => {
          updateRagConfig((prev) => ({
            ...prev,
            activeIndexId: activated.activeIndexId || indexId,
            embeddingIndexes:
              Array.isArray(activated.indexes) && activated.indexes.length > 0
                ? activated.indexes
                : prev.embeddingIndexes.map((idx) => ({
                    ...idx,
                    state: idx.id === indexId ? "active" : "retired",
                  })),
          }));
          toast.success("نمایه برداری فعال تغییر یافت.");
        })
        .catch((err) => {
          toast.error(err instanceof Error ? err.message : "تغییر نمایه برداری فعال ناموفق بود.");
        })
        .finally(() => {
          setIsReembedding(false);
        });
    },
    [ragConfig.embeddingIndexes, updateRagConfig]
  );

  const runPersianEvalAction = useCallback(async (): Promise<PersianEvalReport | null> => {
    setIsRunningEval(true);
    try {
      const res = await v2Client.runEval(ragConfig.profile);
      setLastEvalReport(res.report);
      toast.success(`ارزیابی فارسی با امتیاز ${res.report.overallScore} از ۱۰۰ تکمیل شد.`);
      return res.report;
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "اجرای ارزیابی فارسی ناموفق بود.");
      return null;
    } finally {
      setIsRunningEval(false);
    }
  }, [ragConfig.profile]);

  const createCustomDomainProfile = useCallback(
    async (
      body: Partial<DomainProfileConfig> & { name: string; baseDomainKey?: string }
    ): Promise<DomainProfileConfig | null> => {
      try {
        const res = await v2Client.createDomainProfile(body);
        setDomainProfiles((prev) => [...prev, res.profile]);
        toast.success(`پروفایل دامنه «${res.profile.name}» ایجاد شد.`);
        return res.profile;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "ایجاد پروفایل دامنه ناموفق بود.");
        return null;
      }
    },
    []
  );

  const deleteCustomDomainProfile = useCallback(async (profileId: string) => {
    try {
      await v2Client.deleteDomainProfile(profileId);
      setDomainProfiles((prev) => prev.filter((p) => p.id !== profileId));
      toast.info("پروفایل دامنه سفارشی حذف شد.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "حذف پروفایل دامنه ناموفق بود.");
    }
  }, []);

  return {
    airGapped,
    toggleAirGapped,
    selectedModelsBySlot,
    selectModelForSlot,
    searxUrl,
    setSearxUrl,
    officeSupportEnabled,
    setOfficeSupportEnabled,
    reduceMotion,
    setReduceMotion,
    ragConfig,
    updateRagConfig,
    setRagProfile,
    egressHosts,
    serverCeilingHosts,
    addEgressHost,
    toggleEgressHost,
    deleteEgressHost,
    connections,
    addConnection,
    testConnection,
    testingConnectionId,
    toggleConnection,
    deleteConnection,
    jobPacks,
    importJobPack,
    toggleJobPack,
    deleteJobPack,
    plugins: mcpServers,
    syncingMcpId,
    togglePlugin,
    addCustomPlugin,
    deletePlugin,
    syncPluginTools,
    systemStatus,
    checkSystemUpdates,
    probeEmbeddingEndpointAction,
    buildAndActivateEmbeddingIndex,
    activateExistingEmbeddingIndex,
    runPersianEvalAction,
    lastEvalReport,
    isProbingEmbedding,
    isReembedding,
    isRunningEval,
    domainProfiles,
    createCustomDomainProfile,
    deleteCustomDomainProfile,
  };
}
