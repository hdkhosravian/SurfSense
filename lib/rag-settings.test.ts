import assert from "node:assert/strict";
import test from "node:test";
import { readRagSettings } from "./rag-settings";

test("nothing saved shows the server's own behaviour and claims no helper model", () => {
  const settings = readRagSettings(null);
  assert.equal(settings.topK, 8);
  assert.equal(settings.enableContextualChunking, false);
  assert.equal("utilityLlm" in settings, false);
});

test("saved values win, and keys of an older version are not saved again", () => {
  const old = { profile: "fast", topK: 5, embeddingIndexes: [{ id: "idx-gemini-1536" }], privacyCloudGate: "warn" };
  const settings = readRagSettings(old as Parameters<typeof readRagSettings>[0]);
  assert.equal(settings.profile, "fast");
  assert.equal(settings.topK, 5);
  assert.deepEqual(Object.keys(settings).filter((key) => key in { embeddingIndexes: 1, privacyCloudGate: 1 }), []);
});
