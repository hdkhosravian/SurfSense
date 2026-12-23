import assert from "node:assert/strict";
import fs from "node:fs";
import test from "node:test";
import { NextRequest } from "next/server";
import { verifyAuditChain } from "@/lib/vault-crypto/audit-chain";
import { handlePreviewV2Request } from "../router";
import { resetPreviewStateForTests } from "../store";

async function call(token: string, method: string, path: string, body?: unknown) {
  const request = new NextRequest(`http://localhost:3000/api/v2${path}`, {
    method,
    headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const res = await handlePreviewV2Request(request, path);
  return { status: res.status, body: await res.json() };
}

const STATE_FILE = `/tmp/lenz-preview-sharing-${process.pid}.json`;
process.env.LENZ_PREVIEW_STATE_FILE = STATE_FILE;
test.after(() => fs.rmSync(STATE_FILE, { force: true }));

async function start() {
  fs.rmSync(STATE_FILE, { force: true });
  resetPreviewStateForTests();
  const person = { password: "Preview-pass-1", displayName: "کاربر" };
  const owner = await call("", "POST", "/auth/bootstrap-admin", { ...person, email: "owner@example.com" });
  const guest = await call("", "POST", "/auth/register", { ...person, email: "guest@example.com" });
  const created = await call(owner.body.accessToken, "POST", "/workspaces", {
    name: "پرونده",
    folders: [{ id: "f_a", name: "الف", parentId: null }],
  });
  return { owner: owner.body.accessToken, guest: guest.body.accessToken, ws: created.body.workspace.id as string };
}

test("the preview shares a folder with the same steps as the backend", async () => {
  const { owner, guest, ws } = await start();
  const invite = { workspaceId: ws, targetType: "folder", targetId: "f_a", role: "editor", effect: "allow" };
  assert.equal((await call(owner, "POST", "/access/grants", { ...invite, memberEmail: "nobody@example.com" })).status, 404);

  const { grant } = (await call(owner, "POST", "/access/grants", { ...invite, memberEmail: "guest@example.com" })).body;
  assert.deepEqual([grant.status, grant.workspaceName, grant.targetLabel, grant.expiresAt], ["pending", "پرونده", "الف", null]);
  assert.equal((await call(owner, "POST", `/access/grants/${grant.id}/accept`)).status, 404);
  assert.equal((await call(guest, "POST", `/access/grants/${grant.id}/accept`)).body.grant.status, "accepted");
  assert.equal((await call(guest, "GET", "/access/grants/incoming")).body.grants.length, 1);
  assert.equal((await call(guest, "GET", "/access/grants")).body.grants.length, 0);

  const link = (
    await call(owner, "POST", "/access/share-links", {
      workspaceId: ws, targetType: "workspace", role: "viewer", maxUses: 1, expiresInHours: 24, password: "ab1234",
    })
  ).body;
  assert.equal(link.shareLink.passwordHash, undefined);
  assert.equal((await call(guest, "POST", "/access/share-links/redeem", { token: link.token, password: "no" })).status, 403);
  const redeemed = await call(guest, "POST", "/access/share-links/redeem", { token: link.token, password: "ab1234" });
  assert.deepEqual([redeemed.status, redeemed.body.alreadyMember, redeemed.body.grant.targetType], [200, false, "workspace"]);
  assert.equal((await call(guest, "POST", "/access/share-links/redeem", { token: link.token, password: "ab1234" })).status, 410);

  const { events } = (await call(owner, "GET", "/vault/audit-events")).body;
  assert.deepEqual(events.map((e: { action: string }) => e.action), [
    "access.link.redeemed", "access.link.created", "access.grant.accepted", "access.grant.created",
  ]);
  assert.equal((await verifyAuditChain(events)).valid, true);
});

test("the preview refuses a vault save from an old copy or without a rotation", async () => {
  const { owner } = await start();
  const keyring = { iterations: 600000, keyVersion: 1 };
  const save = (body: object) => call(owner, "PUT", "/vault/keyring", body);
  assert.equal((await save({ keyring })).body.version, 1);
  assert.equal((await save({ keyring })).status, 409);
  assert.equal((await save({ keyring: { ...keyring, keyVersion: 2 }, expectedVersion: 1 })).status, 409);
  assert.equal((await save({ keyring: { ...keyring, keyVersion: 2 }, expectedVersion: 1, rotate: true })).body.version, 2);
});

test("a file made from a denied document stays closed in the preview", async () => {
  const { owner, guest, ws } = await start();
  const add = (title: string) =>
    call(owner, "POST", "/ingestion/text", { workspaceId: ws, title, rawText: "ماده ۱: مبلغ قرارداد ۱۰۰ ریال است." });
  const secret = (await add("محرمانه")).body.document.id as string;
  const rule = { workspaceId: ws, memberEmail: "guest@example.com", role: "viewer" };
  const invite = await call(owner, "POST", "/access/grants", { ...rule, targetType: "workspace", targetId: ws, effect: "allow" });
  await call(guest, "POST", `/access/grants/${invite.body.grant.id}/accept`);
  await call(owner, "POST", "/access/grants", { ...rule, targetType: "document", targetId: secret, effect: "deny" });

  const made = await call(owner, "POST", "/transforms/run", { operation: "pdf-watermark", workspaceId: ws, documentIds: [secret] });
  assert.equal(made.status, 201);
  assert.equal((await call(owner, "GET", `/workspaces/${ws}/documents/${made.body.document.id}`)).status, 200);
  assert.notEqual((await call(guest, "GET", `/workspaces/${ws}/documents/${made.body.document.id}`)).status, 200);
});
