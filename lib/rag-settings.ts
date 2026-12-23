import type { RagSettings } from "@/lib/types";

/** What the server does for someone who never saved these settings. */
const SERVER_DEFAULTS: RagSettings = {
  profile: "balanced",
  topK: 8,
  parentMaxTokens: 1400,
  childMaxTokens: 340,
  enableContextualChunking: false,
  enableNeighborExpansion: true,
  enableSemanticBoundarySplit: true,
  enableFullSchemaExtraction: true,
};

const HELPERS = ["utilityLlm", "visionParseLlm", "reranker"] as const;

/** Keep the settings that still exist, because older versions saved a list of indexes and more beside them. */
export function readRagSettings(saved: Partial<RagSettings> | null | undefined): RagSettings {
  const known = [...Object.keys(SERVER_DEFAULTS), ...HELPERS];
  const kept = Object.entries(saved ?? {}).filter(([key, value]) => known.includes(key) && value != null);
  return { ...SERVER_DEFAULTS, ...Object.fromEntries(kept) };
}
