import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import JSZip from "jszip";
import { NextRequest } from "next/server";
import { handlePreviewV2Request } from "../router";
import { resetPreviewStateForTests } from "../store";

const STATE_FILE = `/tmp/lenz-preview-runtime-${process.pid}.json`;
process.env.LENZ_PREVIEW_STATE_FILE = STATE_FILE;
test.after(() => fs.rmSync(STATE_FILE, { force: true }));

function makeReq(
  subPath: string,
  options: {
    method?: string;
    body?: unknown;
    formData?: FormData;
    token?: string;
    cookie?: string;
  } = {}
): NextRequest {
  const headers = new Headers();
  if (options.token) headers.set("authorization", `Bearer ${options.token}`);
  if (options.cookie) headers.set("cookie", options.cookie);

  if (options.formData) {
    return new NextRequest(`http://localhost:3000/api/v2${subPath}`, {
      method: options.method ?? "POST",
      headers,
      body: options.formData,
    });
  }

  let bodyStr: string | undefined;
  if (options.body !== undefined) {
    headers.set("content-type", "application/json");
    bodyStr = JSON.stringify(options.body);
  }
  return new NextRequest(`http://localhost:3000/api/v2${subPath}`, {
    method: options.method ?? "GET",
    headers,
    body: bodyStr,
  });
}

function extractCookiePair(res: Response): string {
  const raw = res.headers.get("set-cookie") ?? "";
  return raw.split(";")[0] ?? "";
}

test("V2 native auth lifecycle: bootstrap, login, rotating refresh cookie, reauth, and logout-all", async () => {
  try {
    fs.unlinkSync(STATE_FILE);
  } catch {
    // ignore
  }
  resetPreviewStateForTests();

  const status1 = await handlePreviewV2Request(
    makeReq("/auth/bootstrap-status"),
    "/auth/bootstrap-status"
  );
  assert.equal(status1.status, 200);
  const s1Body = await status1.json();
  assert.equal(s1Body.needsBootstrap, true);

  const weakRes = await handlePreviewV2Request(
    makeReq("/auth/bootstrap-admin", {
      method: "POST",
      body: { email: "admin@lenz.local", password: "short", displayName: "مدیر" },
    }),
    "/auth/bootstrap-admin"
  );
  assert.equal(weakRes.status, 400);

  const bootRes = await handlePreviewV2Request(
    makeReq("/auth/bootstrap-admin", {
      method: "POST",
      body: {
        email: "admin@lenz.local",
        password: "StrongPassword#2026!",
        displayName: "مدیر سامانه",
      },
    }),
    "/auth/bootstrap-admin"
  );
  assert.equal(bootRes.status, 201);
  const bootBody = await bootRes.json();
  assert.ok(bootBody.accessToken);
  assert.equal(bootBody.user.systemRole, "admin");
  const cookie1 = extractCookiePair(bootRes);
  assert.ok(cookie1.includes("="));

  const bootAgain = await handlePreviewV2Request(
    makeReq("/auth/bootstrap-admin", {
      method: "POST",
      body: {
        email: "evil@lenz.local",
        password: "StrongPassword#2026!",
        displayName: "مهاجم",
      },
    }),
    "/auth/bootstrap-admin"
  );
  assert.equal(bootAgain.status, 409);

  const refreshRes = await handlePreviewV2Request(
    makeReq("/auth/refresh", { method: "POST", cookie: cookie1 }),
    "/auth/refresh"
  );
  assert.equal(refreshRes.status, 200);
  const refreshBody = await refreshRes.json();
  assert.ok(refreshBody.accessToken);
  const cookie2 = extractCookiePair(refreshRes);
  assert.ok(cookie2.includes("="));
  assert.notEqual(cookie2, cookie1);

  const replayRes = await handlePreviewV2Request(
    makeReq("/auth/refresh", { method: "POST", cookie: cookie1 }),
    "/auth/refresh"
  );
  assert.equal(replayRes.status, 401);

  const badReauth = await handlePreviewV2Request(
    makeReq("/auth/reauth", {
      method: "POST",
      token: refreshBody.accessToken,
      body: { password: "WrongPassword#2026!" },
    }),
    "/auth/reauth"
  );
  assert.equal(badReauth.status, 403);

  const okReauth = await handlePreviewV2Request(
    makeReq("/auth/reauth", {
      method: "POST",
      token: refreshBody.accessToken,
      body: { password: "StrongPassword#2026!" },
    }),
    "/auth/reauth"
  );
  assert.equal(okReauth.status, 200);
  const okReauthBody = await okReauth.json();
  assert.ok(okReauthBody.accessToken);

  const logoutAll = await handlePreviewV2Request(
    makeReq("/auth/logout-all", { method: "POST", token: okReauthBody.accessToken }),
    "/auth/logout-all"
  );
  assert.equal(logoutAll.status, 200);

  const afterLogoutRefresh = await handlePreviewV2Request(
    makeReq("/auth/refresh", { method: "POST", cookie: cookie2 }),
    "/auth/refresh"
  );
  assert.equal(afterLogoutRefresh.status, 401);
});

test("V2 settings: answer model, egress allowlist ceiling, job pack ZIP validation, and MCP SSRF guard", async () => {
  try {
    fs.unlinkSync(STATE_FILE);
  } catch {
    // ignore
  }
  resetPreviewStateForTests();

  const bootRes = await handlePreviewV2Request(
    makeReq("/auth/bootstrap-admin", {
      method: "POST",
      body: {
        email: "ops@lenz.local",
        password: "StrongPassword#2026!",
        displayName: "اپراتور",
      },
    }),
    "/auth/bootstrap-admin"
  );
  const { accessToken } = await bootRes.json();

  const putSettings = await handlePreviewV2Request(
    makeReq("/settings", {
      method: "PUT",
      token: accessToken,
      body: {
        selectedModelsBySlot: { text_gen: "gemma3-12b-local" },
        modelEndpoints: { text_gen: "conn-ollama" },
      },
    }),
    "/settings"
  );
  assert.equal(putSettings.status, 200);

  const getSettings = await handlePreviewV2Request(
    makeReq("/settings", { token: accessToken }),
    "/settings"
  );
  assert.equal(getSettings.status, 200);
  const settingsBody = await getSettings.json();
  assert.equal(settingsBody.settings.selectedModelsBySlot.text_gen, "gemma3-12b-local");
  assert.equal(settingsBody.settings.modelEndpoints.text_gen, "conn-ollama");

  const deadSlot = await handlePreviewV2Request(
    makeReq("/settings", {
      method: "PUT",
      token: accessToken,
      body: { selectedModelsBySlot: { image_gen: "flux-schnell-local" } },
    }),
    "/settings"
  );
  assert.equal(deadSlot.status, 422, "no model kind is accepted and then ignored");

  const effective = await handlePreviewV2Request(
    makeReq("/settings/effective-models", { token: accessToken }),
    "/settings/effective-models"
  );
  const { models } = await effective.json();
  assert.equal(models[0].modelId, "gemma3-12b-local");
  assert.ok(models[0].blockedReason, "the preview must not claim that it calls a model");

  const built = await handlePreviewV2Request(
    makeReq("/ingestion/indexes/activate", {
      method: "POST",
      token: accessToken,
      body: { label: "", modelId: "bge-m3", runnerKind: "openai_compatible", baseUrl: "http://127.0.0.1:11434/v1" },
    }),
    "/ingestion/indexes/activate"
  );
  assert.equal(built.status, 202);
  const builtBody = await built.json();
  assert.equal(builtBody.activeIndexId, builtBody.indexId);

  const badEgress = await handlePreviewV2Request(
    makeReq("/settings/egress-hosts", {
      method: "POST",
      token: accessToken,
      body: { host: "169.254.169.254", purpose: "blocked" },
    }),
    "/settings/egress-hosts"
  );
  assert.equal(badEgress.status, 400);

  const okEgress = await handlePreviewV2Request(
    makeReq("/settings/egress-hosts", {
      method: "POST",
      token: accessToken,
      body: { host: "api.trusted.example", purpose: "منبع مجاز", allowed: true },
    }),
    "/settings/egress-hosts"
  );
  assert.equal(okEgress.status, 201);
  const okEgressBody = await okEgress.json();
  assert.equal(okEgressBody.egressHost.host, "api.trusted.example");

  const evilZip = new JSZip();
  evilZip.file("../evil.json", JSON.stringify({ name: "Evil" }));
  const evilBuf = await evilZip.generateAsync({ type: "uint8array" });
  const evilForm = new FormData();
  evilForm.append("file", new Blob([Buffer.from(evilBuf)], { type: "application/zip" }), "evil.zip");
  const evilUpload = await handlePreviewV2Request(
    makeReq("/job-packs/install", { method: "POST", token: accessToken, formData: evilForm }),
    "/job-packs/install"
  );
  assert.equal(evilUpload.status, 400);

  const goodZip = new JSZip();
  goodZip.file(
    "manifest.json",
    JSON.stringify({
      name: "پک بررسی NDA داخلی",
      version: "1.2.0",
      scope: "redline",
      description: "قوانین بررسی محرمانگی",
      rules: ["حداکثر جریمه افشا باید مشخص باشد."],
    })
  );
  const goodBuf = await goodZip.generateAsync({ type: "uint8array" });
  const goodForm = new FormData();
  goodForm.append("file", new Blob([Buffer.from(goodBuf)], { type: "application/zip" }), "nda.zip");
  const goodUpload = await handlePreviewV2Request(
    makeReq("/job-packs/install", { method: "POST", token: accessToken, formData: goodForm }),
    "/job-packs/install"
  );
  assert.equal(goodUpload.status, 201);
  const uploadedBody = await goodUpload.json();
  assert.equal(uploadedBody.jobPack.name, "پک بررسی NDA داخلی");
  assert.deepEqual(uploadedBody.jobPack.rules, ["حداکثر جریمه افشا باید مشخص باشد."]);

  const badMcp = await handlePreviewV2Request(
    makeReq("/mcp/servers", {
      method: "POST",
      token: accessToken,
      body: { name: "Meta", url: "http://169.254.169.254/mcp" },
    }),
    "/mcp/servers"
  );
  assert.equal(badMcp.status, 400);

  await handlePreviewV2Request(
    makeReq("/settings/egress-hosts", {
      method: "POST",
      token: accessToken,
      body: { host: "mcp.trusted.example", purpose: "MCP", category: "mcp", allowed: true },
    }),
    "/settings/egress-hosts"
  );

  const addMcp = () => handlePreviewV2Request(
    makeReq("/mcp/servers", {
      method: "POST",
      token: accessToken,
      body: { name: "Legal MCP", url: "https://mcp.trusted.example/rpc" },
    }),
    "/mcp/servers"
  );
  assert.equal((await addMcp()).status, 403, "the personal library starts offline");
  await handlePreviewV2Request(
    makeReq("/settings", { method: "PUT", token: accessToken, body: { airGapped: false } }),
    "/settings"
  );
  const okMcp = await addMcp();
  assert.equal(okMcp.status, 201);
  const mcpBody = await okMcp.json();
  assert.equal(mcpBody.server.name, "Legal MCP");
});
