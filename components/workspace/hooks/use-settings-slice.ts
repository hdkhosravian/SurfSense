"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import {
  type NewDomainProfile,
  v2Client,
  type EmbeddingIndexDraft,
  type EmbedProbeApiResponse,
  type McpServer,
  type SystemStatusResponse,
  type UserSettingsPayload,
} from "@/lib/v2-client";
import { BUILTIN_DOMAIN_PROFILES } from "@/lib/domain-profiles/presets";
import { readRagSettings } from "@/lib/rag-settings";
import { toPersianDigits } from "@/lib/research-engine";
import { saveFile } from "@/lib/save-file";
import type {
  ApiConnection,
  DomainProfileConfig,
  EffectiveModel,
  EgressCategory,
  EgressHost,
  EmbeddingIndex,
  JobPack,
  QualityReport,
  RagProfile,
  RagSettings,
  ReduceMotionMode,
} from "@/lib/types";

const INDEX_POLL_MS = 2500;
const TOP_K: Record<RagProfile, number> = { fast: 5, balanced: 8, max_precision: 12 };

function reason(err: unknown, fallback: string): string {
  return err instanceof Error ? err.message : fallback;
}

/** Every refusal reaches the person, and null tells the caller to change nothing. */
async function attempt<T>(call: () => Promise<T>, failure: string): Promise<T | null> {
  try {
    return await call();
  } catch (err) {
    toast.error(reason(err, failure));
    return null;
  }
}

export interface SettingsWorkspace {
  id: string;
  airGapped: boolean;
}

export type SettingsSlice = ReturnType<typeof useSettingsSlice>;

/** `workspace` is the open one, or null. Its stored offline switch decides what a test may reach. */
export function useSettingsSlice(userUid: string | null, workspace: SettingsWorkspace | null) {
  const workspaceId = workspace?.id;
  const [loadState, setLoadState] = useState<"loading" | "ready" | "failed">("loading");
  const [libraryAirGapped, setLibraryAirGappedState] = useState(true);
  const [answerModel, setAnswerModel] = useState({ endpoint: "", modelId: "" });
  const [searxUrl, setSearxUrlState] = useState("");
  const [reduceMotion, setReduceMotionState] = useState<ReduceMotionMode>("system");
  const [ragSettings, setRagSettings] = useState<RagSettings>(() => readRagSettings(null));
  // Two quick changes must build on each other, not on the same older render.
  const ragRef = useRef(ragSettings);
  const [effectiveModels, setEffectiveModels] = useState<EffectiveModel[] | null>(null);
  const [modelRevision, setModelRevision] = useState(0);
  const [indexes, setIndexes] = useState<EmbeddingIndex[]>([]);
  const [egressHosts, setEgressHosts] = useState<EgressHost[]>([]);
  const [serverCeilingHosts, setServerCeilingHosts] = useState<string[]>([]);
  const [connections, setConnections] = useState<ApiConnection[]>([]);
  const [connectionModels, setConnectionModels] = useState<Record<string, string[]>>({});
  const [testingConnectionId, setTestingConnectionId] = useState<string | null>(null);
  const [jobPacks, setJobPacks] = useState<JobPack[]>([]);
  const [mcpServers, setMcpServers] = useState<McpServer[]>([]);
  const [syncingMcpId, setSyncingMcpId] = useState<string | null>(null);
  const [systemStatus, setSystemStatus] = useState<SystemStatusResponse | null>(null);
  const [lastQualityReport, setLastQualityReport] = useState<QualityReport | null>(null);
  const [isProbingEmbedding, setIsProbingEmbedding] = useState(false);
  const [isStartingIndex, setIsStartingIndex] = useState(false);
  const [isRunningQuality, setIsRunningQuality] = useState(false);
  const [domainProfiles, setDomainProfiles] = useState<DomainProfileConfig[]>(() =>
    Object.values(BUILTIN_DOMAIN_PROFILES)
  );

  const applyRag = useCallback((next: RagSettings) => {
    ragRef.current = next;
    setRagSettings(next);
  }, []);

  const applySettings = useCallback(
    (settings: UserSettingsPayload["settings"]) => {
      setLibraryAirGappedState(settings.airGapped);
      setAnswerModel({
        endpoint: settings.modelEndpoints.text_gen,
        modelId: settings.selectedModelsBySlot.text_gen,
      });
      setSearxUrlState(settings.searxUrl);
      setReduceMotionState(settings.reduceMotion);
      applyRag(readRagSettings(settings.ragConfig));
    },
    [applyRag]
  );

  const loadSettings = useCallback(async () => {
    setLoadState("loading");
    const [settingsRes, packsRes, mcpRes, connRes, sysRes, domainsRes, indexRes] = await Promise.allSettled([
      v2Client.getSettings(),
      v2Client.listJobPacks(),
      v2Client.listMcpServers(),
      v2Client.listConnections(),
      v2Client.getSystemStatus(),
      v2Client.listDomainProfiles(),
      v2Client.listEmbeddingIndexes(),
    ]);
    if (settingsRes.status === "fulfilled") {
      applySettings(settingsRes.value.settings);
      setEgressHosts(settingsRes.value.egressHosts);
      setServerCeilingHosts(settingsRes.value.serverCeilingHosts);
    }
    if (packsRes.status === "fulfilled") setJobPacks(packsRes.value.jobPacks);
    if (mcpRes.status === "fulfilled") setMcpServers(mcpRes.value.servers);
    if (connRes.status === "fulfilled") setConnections(connRes.value.connections);
    if (sysRes.status === "fulfilled") setSystemStatus(sysRes.value);
    if (domainsRes.status === "fulfilled") setDomainProfiles(domainsRes.value.profiles);
    if (indexRes.status === "fulfilled") setIndexes(indexRes.value.indexes);
    const all = [settingsRes, packsRes, mcpRes, connRes, sysRes, domainsRes, indexRes];
    setLoadState(all.every((res) => res.status === "fulfilled") ? "ready" : "failed");
  }, [applySettings]);

  useEffect(() => {
    if (userUid) void loadSettings();
  }, [userUid, loadSettings]);

  // The server knows which model serves a workspace: it also reads the owner's settings and its own defaults.
  useEffect(() => {
    if (!userUid) return;
    let current = true;
    v2Client
      .getEffectiveModels(workspaceId)
      .then((res) => current && setEffectiveModels(res.models))
      .catch(() => current && setEffectiveModels(null));
    return () => {
      current = false;
    };
  }, [userUid, workspaceId, workspace?.airGapped, modelRevision]);
  const modelsChanged = useCallback(() => setModelRevision((n) => n + 1), []);

  const buildingId = indexes.find((index) => index.status === "building")?.id;
  useEffect(() => {
    if (!buildingId) return;
    const timer = setInterval(async () => {
      const res = await v2Client.listEmbeddingIndexes().catch(() => null);
      if (!res) return;
      setIndexes(res.indexes);
      const built = res.indexes.find((index) => index.id === buildingId);
      if (built?.status === "active") {
        modelsChanged();
        toast.success("نمایه تازه کامل شد و جست‌وجو از آن استفاده می‌کند.");
      } else if (built?.status === "failed") {
        toast.error(built.error || "ساخت نمایه ناموفق بود. جست‌وجو با نمایه پیشین ادامه دارد.");
      }
    }, INDEX_POLL_MS);
    return () => clearInterval(timer);
  }, [buildingId, modelsChanged]);

  /** Save, then show what the server kept. */
  const saveSettings = useCallback(
    async (change: Partial<UserSettingsPayload["settings"]>, failure: string): Promise<boolean> => {
      const res = await attempt(() => v2Client.updateSettings(change), failure);
      if (!res) return false;
      applySettings(res.settings);
      modelsChanged();
      return true;
    },
    [applySettings, modelsChanged]
  );

  const setLibraryAirGapped = useCallback(
    async (enabled: boolean) => {
      if (await saveSettings({ airGapped: enabled }, "ذخیره حالت آفلاین کتابخانه ناموفق بود.")) {
        toast.success(enabled ? "کتابخانه سراسری آفلاین شد." : "کتابخانه سراسری از حالت آفلاین خارج شد.");
      }
    },
    [saveSettings]
  );

  const saveAnswerModel = useCallback(
    async (endpoint: string, modelId: string) => {
      const saved = await saveSettings(
        { selectedModelsBySlot: { text_gen: modelId }, modelEndpoints: { text_gen: endpoint } },
        "ذخیره مدل پاسخ ناموفق بود."
      );
      if (saved) toast.success("مدل پاسخ ذخیره شد.");
    },
    [saveSettings]
  );

  const setSearxUrl = useCallback(
    async (url: string) => {
      if (await saveSettings({ searxUrl: url }, "ذخیره نشانی جست‌وجوی وب ناموفق بود.")) {
        toast.success(url ? "نشانی سرور SearXNG ذخیره شد." : "نشانی سرور SearXNG پاک شد.");
      }
    },
    [saveSettings]
  );

  const setReduceMotion = useCallback(
    async (mode: ReduceMotionMode) => {
      await saveSettings({ reduceMotion: mode }, "ذخیره تنظیم حرکت ناموفق بود.");
    },
    [saveSettings]
  );

  const updateRagSettings = useCallback(
    async (change: Partial<RagSettings>) => {
      const before = ragRef.current;
      const next = { ...before, ...change };
      applyRag(next);
      const res = await attempt(
        () => v2Client.updateSettings({ ragConfig: next }),
        "ذخیره تنظیمات جست‌وجو ناموفق بود."
      );
      if (res) modelsChanged();
      else applyRag(before);
      return res !== null;
    },
    [applyRag, modelsChanged]
  );

  const setRagProfile = useCallback(
    (profile: RagProfile) => void updateRagSettings({ profile, topK: TOP_K[profile] }),
    [updateRagSettings]
  );

  // Network rules
  const addEgressHost = useCallback(
    async (host: string, purpose: string, category: EgressCategory) => {
      const res = await attempt(
        () => v2Client.addEgressHost({ host, purpose, category, allowed: true }),
        "افزودن میزبان ناموفق بود."
      );
      if (!res) return false;
      setEgressHosts(res.egressHosts);
      modelsChanged();
      toast.success(`میزبان «${host}» مجاز شد.`);
      return true;
    },
    [modelsChanged]
  );

  const toggleEgressHost = useCallback(
    async (rule: EgressHost) => {
      const res = await attempt(
        () => v2Client.updateEgressHost(rule.id, { allowed: !rule.allowed }),
        "تغییر قانون شبکه ناموفق بود."
      );
      if (!res) return;
      setEgressHosts(res.egressHosts);
      modelsChanged();
    },
    [modelsChanged]
  );

  const deleteEgressHost = useCallback(
    async (id: string) => {
      const res = await attempt(() => v2Client.deleteEgressHost(id), "حذف قانون ناموفق بود.");
      if (!res) return;
      setEgressHosts(res.egressHosts);
      modelsChanged();
      toast.info("قانون شبکه حذف شد.");
    },
    [modelsChanged]
  );

  // Connections
  const addConnection = useCallback(
    async (conn: Pick<ApiConnection, "name" | "kind" | "baseUrl">) => {
      const res = await attempt(() => v2Client.addConnection({ ...conn, workspaceId }), "ثبت اتصال ناموفق بود.");
      if (!res) return false;
      setConnections(res.connections);
      toast.success(`اتصال «${conn.name}» ثبت شد. اکنون آن را بیازمایید.`);
      return true;
    },
    [workspaceId]
  );

  const testConnection = useCallback(
    async (target: ApiConnection) => {
      setTestingConnectionId(target.id);
      let error: string | null = null;
      let models: string[] = [];
      let latencyMs = 0;
      try {
        const res = await v2Client.testConnection({ baseUrl: target.baseUrl, kind: target.kind, workspaceId });
        ({ models, latencyMs } = res);
        if (!res.ok) error = res.error || `اتصال به «${target.name}» ناموفق بود.`;
      } catch (err) {
        error = reason(err, "آزمون اتصال ناموفق بود.");
      }
      const saved = await attempt(
        () =>
          v2Client.updateConnection(target.id, {
            status: error ? "error" : "connected",
            ...(error ? {} : { modelsCount: models.length }),
          }),
        "نتیجه آزمون ذخیره نشد."
      );
      if (saved) setConnections(saved.connections);
      if (error) toast.error(error);
      else {
        setConnectionModels((prev) => ({ ...prev, [target.id]: models }));
        toast.success(
          `اتصال «${target.name}» برقرار است: ${toPersianDigits(models.length)} مدل در ${toPersianDigits(latencyMs)} میلی‌ثانیه.`
        );
      }
      setTestingConnectionId(null);
    },
    [workspaceId]
  );

  const toggleConnection = useCallback(
    async (target: ApiConnection) => {
      const res = await attempt(
        () => v2Client.updateConnection(target.id, { enabled: !target.enabled }),
        "تغییر وضعیت اتصال ناموفق بود."
      );
      if (!res) return;
      setConnections(res.connections);
      modelsChanged();
    },
    [modelsChanged]
  );

  const deleteConnection = useCallback(
    async (id: string) => {
      const res = await attempt(() => v2Client.deleteConnection(id), "حذف اتصال ناموفق بود.");
      if (!res) return;
      setConnections(res.connections);
      modelsChanged();
      toast.info("اتصال حذف شد.");
    },
    [modelsChanged]
  );

  // Job packs
  const importJobPack = useCallback(async (file: File): Promise<{ ok: boolean; message: string }> => {
    try {
      const res = await v2Client.installJobPackZip(file);
      setJobPacks(res.jobPacks);
      const message = `بسته کاری «${res.jobPack.name}» نصب و فعال شد.`;
      toast.success(message);
      return { ok: true, message };
    } catch (err) {
      const message = reason(err, "نصب بسته کاری ناموفق بود.");
      toast.error(message);
      return { ok: false, message };
    }
  }, []);

  const toggleJobPack = useCallback(async (pack: JobPack) => {
    const res = await attempt(
      () => v2Client.toggleJobPack(pack.id, !pack.enabled),
      "تغییر وضعیت بسته کاری ناموفق بود."
    );
    if (res) setJobPacks(res.jobPacks);
  }, []);

  const deleteJobPack = useCallback(async (id: string) => {
    const res = await attempt(() => v2Client.deleteJobPack(id), "حذف بسته کاری ناموفق بود.");
    if (!res) return;
    setJobPacks(res.jobPacks);
    toast.info("بسته کاری حذف شد.");
  }, []);

  const exportJobPack = useCallback(async (pack: JobPack) => {
    const file = await attempt(() => v2Client.exportJobPack(pack.id), "دریافت فایل بسته کاری ناموفق بود.");
    if (file) saveFile(new File([file], `${pack.name}.zip`, { type: "application/zip" }));
  }, []);

  // MCP servers
  const addMcpServer = useCallback(
    async (draft: { name: string; url: string; description: string; authHeader?: string }) => {
      const res = await attempt(
        () => v2Client.addMcpServer({ ...draft, workspaceId }),
        "افزودن سرور MCP ناموفق بود."
      );
      if (!res) return false;
      setMcpServers(res.servers);
      toast.success(`سرور MCP «${draft.name}» ثبت شد. اکنون ابزارهای آن را دریافت کنید.`);
      return true;
    },
    [workspaceId]
  );

  const updateMcpServer = useCallback(
    async (id: string, change: { enabled?: boolean; allowedToolNames?: string[] }) => {
      const res = await attempt(() => v2Client.updateMcpServer(id, change), "تغییر سرور MCP ناموفق بود.");
      if (res) setMcpServers(res.servers);
    },
    []
  );

  const deleteMcpServer = useCallback(async (id: string) => {
    const res = await attempt(() => v2Client.deleteMcpServer(id), "حذف سرور MCP ناموفق بود.");
    if (!res) return;
    setMcpServers(res.servers);
    toast.info("سرور MCP حذف شد.");
  }, []);

  const syncMcpServer = useCallback(
    async (id: string) => {
      setSyncingMcpId(id);
      const res = await attempt(
        () => v2Client.syncMcpServerTools(id, workspaceId),
        "دریافت ابزارهای MCP ناموفق بود."
      );
      setSyncingMcpId(null);
      if (!res) return;
      setMcpServers(res.servers);
      if (res.ok) toast.success(`${toPersianDigits(res.server.discoveredTools.length)} ابزار دریافت شد.`);
      else toast.error(res.error || "سرور MCP پاسخ نداد.");
    },
    [workspaceId]
  );

  const runMcpTool = useCallback(
    (id: string, toolName: string, args: Record<string, unknown>) =>
      attempt(
        () => v2Client.invokeMcpTool(id, { toolName, arguments: args, workspaceId }),
        "اجرای ابزار MCP ناموفق بود."
      ),
    [workspaceId]
  );

  const refreshSystemStatus = useCallback(async () => {
    const res = await attempt(() => v2Client.getSystemStatus(), "بررسی وضعیت سرور ناموفق بود.");
    if (!res) return;
    setSystemStatus(res);
    toast.success("وضعیت سرویس‌ها به‌روز شد.");
  }, []);

  const probeEmbedding = useCallback(
    async (draft: Omit<EmbeddingIndexDraft, "label" | "cosineFloor">): Promise<EmbedProbeApiResponse> => {
      setIsProbingEmbedding(true);
      try {
        return await v2Client.probeEmbedding({ ...draft, workspaceId });
      } finally {
        setIsProbingEmbedding(false);
      }
    },
    [workspaceId]
  );

  /** The server fills the index in the background, and search stays on the old one until that is done. */
  const buildIndex = useCallback(async (request: { indexId: string } | EmbeddingIndexDraft) => {
    setIsStartingIndex(true);
    const res = await attempt(() => v2Client.activateEmbeddingIndex(request), "ساخت نمایه ناموفق بود.");
    setIsStartingIndex(false);
    if (!res) return false;
    setIndexes(res.indexes);
    toast.info("ساخت نمایه آغاز شد. تا پایان کار، جست‌وجو با نمایه پیشین ادامه دارد.");
    return true;
  }, []);

  const runQualityChecks = useCallback(async () => {
    setIsRunningQuality(true);
    const res = await attempt(() => v2Client.runEval(), "اجرای آزمون‌های فارسی ناموفق بود.");
    setIsRunningQuality(false);
    if (res) setLastQualityReport(res.report);
  }, []);

  const createCustomDomainProfile = useCallback(
    async (
      body: NewDomainProfile
    ): Promise<DomainProfileConfig | null> => {
      const res = await attempt(() => v2Client.createDomainProfile(body), "ایجاد پروفایل دامنه ناموفق بود.");
      if (!res) return null;
      setDomainProfiles((prev) => [...prev, res.profile]);
      toast.success(`پروفایل دامنه «${res.profile.name}» ایجاد شد.`);
      return res.profile;
    },
    []
  );

  const deleteCustomDomainProfile = useCallback(async (profileId: string) => {
    const res = await attempt(() => v2Client.deleteDomainProfile(profileId), "حذف پروفایل دامنه ناموفق بود.");
    if (!res) return;
    setDomainProfiles((prev) => prev.filter((p) => p.id !== profileId));
    toast.info("پروفایل دامنه سفارشی حذف شد.");
  }, []);

  return {
    settingsLoadState: loadState,
    reloadSettings: loadSettings,
    libraryAirGapped,
    setLibraryAirGapped,
    answerModel,
    saveAnswerModel,
    effectiveModels,
    modelsChanged,
    searxUrl,
    setSearxUrl,
    reduceMotion,
    setReduceMotion,
    ragSettings,
    updateRagSettings,
    setRagProfile,
    egressHosts,
    serverCeilingHosts,
    addEgressHost,
    toggleEgressHost,
    deleteEgressHost,
    connections,
    connectionModels,
    addConnection,
    testConnection,
    testingConnectionId,
    toggleConnection,
    deleteConnection,
    jobPacks,
    importJobPack,
    toggleJobPack,
    deleteJobPack,
    exportJobPack,
    mcpServers,
    syncingMcpId,
    addMcpServer,
    updateMcpServer,
    deleteMcpServer,
    syncMcpServer,
    runMcpTool,
    systemStatus,
    refreshSystemStatus,
    indexes,
    probeEmbedding,
    buildIndex,
    isStartingIndex,
    isProbingEmbedding,
    runQualityChecks,
    lastQualityReport,
    isRunningQuality,
    domainProfiles,
    createCustomDomainProfile,
    deleteCustomDomainProfile,
  };
}
