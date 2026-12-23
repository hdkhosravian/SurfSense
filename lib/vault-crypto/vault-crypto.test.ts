import assert from "node:assert/strict";
import test from "node:test";
import {
  AUDIT_GENESIS_HASH,
  computeAuditEntryHash,
  verifyAuditChain,
} from "./audit-chain";
import {
  createVaultKeyring,
  decryptJsonWithDek,
  encryptJsonWithDek,
  evaluatePassphraseStrength,
  LOCAL_CACHE_DEK_ID,
  PBKDF2_ITERATIONS,
  rotateVaultPassphrase,
  rotateWorkspaceDek,
  unlockVaultKeyring,
  generateRecoveryKey,
  generateWorkspaceDek,
} from "./envelope";
import type { SecurityAuditEvent } from "./types";

const FAST_TEST_ITERATIONS = 100_000;

test("PBKDF2 default iteration count enforces OWASP 2024+ 600,000 floor", () => {
  assert.equal(PBKDF2_ITERATIONS, 600_000);
});

test("evaluatePassphraseStrength rejects weak/short passphrases and accepts strong bilingual passphrases", () => {
  const shortRes = evaluatePassphraseStrength("abc123");
  assert.equal(shortRes.valid, false);
  assert.ok(shortRes.issues.length > 0);

  const singleClass = evaluatePassphraseStrength("aaaaaaaaaaaaaa");
  assert.equal(singleClass.valid, false);

  const strongLatin = evaluatePassphraseStrength("Lenz-Vault-2026!Secure");
  assert.equal(strongLatin.valid, true);
  assert.ok(strongLatin.score >= 3);

  const strongPersian = evaluatePassphraseStrength("پژوهش-امن-۱۴۰۵!لنز");
  assert.equal(strongPersian.valid, true);
  assert.ok(strongPersian.score >= 2);
});

test("createVaultKeyring + unlockVaultKeyring round-trips with both passphrase and Recovery Key", async () => {
  const uid = "user_alpha_1";
  const created = await createVaultKeyring({
    uid,
    passphrase: "Lenz-ZeroKnowledge-2026!",
    workspaceIds: ["ws-finance", "ws-legal"],
    idleTimeoutMinutes: 15,
    iterations: FAST_TEST_ITERATIONS,
  });

  assert.equal(created.keyring.kdf, "PBKDF2-SHA256");
  assert.equal(created.keyring.keyVersion, 1);
  assert.ok(created.workspaceDeks.has(LOCAL_CACHE_DEK_ID));
  assert.ok(created.workspaceDeks.has("ws-finance"));
  assert.ok(created.workspaceDeks.has("ws-legal"));
  assert.equal(created.recoveryKey.split("-").length, 8);

  const financeDek = created.workspaceDeks.get("ws-finance")!;
  const aad = `lenz:v1:${uid}:ws-finance:documents:doc-1`;
  const secretDoc = {
    title: "گزارش مالی محرمانه سه‌ماهه چهارم",
    amount: 1450000000,
  };
  const envelope = await encryptJsonWithDek(financeDek, secretDoc, aad, 1);

  // Unlock with passphrase
  const unlockedByPass = await unlockVaultKeyring({
    uid,
    keyring: created.keyring,
    secret: "Lenz-ZeroKnowledge-2026!",
    mode: "passphrase",
  });
  assert.equal(unlockedByPass.recoveryKey, created.recoveryKey);
  assert.ok(unlockedByPass.recoveryKek);
  const decryptedByPass = await decryptJsonWithDek<typeof secretDoc>(
    unlockedByPass.workspaceDeks.get("ws-finance")!,
    envelope,
    aad
  );
  assert.deepEqual(decryptedByPass, secretDoc);

  // Unlock with Recovery Key (case/hyphen insensitive normalization)
  const unlockedByRecovery = await unlockVaultKeyring({
    uid,
    keyring: created.keyring,
    secret: created.recoveryKey.toLowerCase(),
    mode: "recovery",
  });
  const decryptedByRecovery = await decryptJsonWithDek<typeof secretDoc>(
    unlockedByRecovery.workspaceDeks.get("ws-finance")!,
    envelope,
    aad
  );
  assert.deepEqual(decryptedByRecovery, secretDoc);
});

test("AES-256-GCM rejects tampered ciphertext, swapped AAD, and wrong passphrases", async () => {
  const uid = "user_tamper_test";
  const created = await createVaultKeyring({
    uid,
    passphrase: "Strong-Secret-Pass#99",
    workspaceIds: ["ws-1"],
    iterations: FAST_TEST_ITERATIONS,
  });

  const dek = created.workspaceDeks.get("ws-1")!;
  const aad = `lenz:v1:${uid}:ws-1:chunks:ch-1`;
  const envelope = await encryptJsonWithDek(dek, { text: "بند محرمانه قرارداد" }, aad, 1);

  // Wrong AAD (document swap attack) must fail authentication
  await assert.rejects(
    decryptJsonWithDek(dek, envelope, `lenz:v1:${uid}:ws-1:chunks:ch-2`)
  );

  // Tampered ciphertext byte must fail GCM tag verification
  const rawCt = Buffer.from(envelope.ct, "base64");
  rawCt[0] ^= 0xff;
  const tamperedEnvelope = { ...envelope, ct: rawCt.toString("base64") };
  await assert.rejects(decryptJsonWithDek(dek, tamperedEnvelope, aad));

  // Wrong passphrase must fail unlock
  await assert.rejects(
    unlockVaultKeyring({
      uid,
      keyring: created.keyring,
      secret: "Wrong-Passphrase-999!",
      mode: "passphrase",
    })
  );

  // Wrong recovery key must fail unlock
  await assert.rejects(
    unlockVaultKeyring({
      uid,
      keyring: created.keyring,
      secret: "222222-333333-444444-555555-666666-777777-888888-999999",
      mode: "recovery",
    })
  );
});

test("rotateVaultPassphrase invalidates old passphrase while preserving existing document decryption", async () => {
  const uid = "user_rotate_1";
  const created = await createVaultKeyring({
    uid,
    passphrase: "Initial-Passphrase#2026",
    workspaceIds: ["ws-audit"],
    iterations: FAST_TEST_ITERATIONS,
  });

  const aad = `lenz:v1:${uid}:ws-audit:threads:th-1`;
  const encryptedThread = await encryptJsonWithDek(
    created.workspaceDeks.get("ws-audit")!,
    { title: "بررسی حقوقی قرارداد", messages: [{ text: "محرمانه" }] },
    aad,
    1
  );

  const rotated = await rotateVaultPassphrase({
    uid,
    keyring: created.keyring,
    newPassphrase: "Rotated-New-Passphrase#2027",
    workspaceDeks: created.workspaceDeks,
    iterations: FAST_TEST_ITERATIONS,
  });

  assert.equal(rotated.keyring.keyVersion, 2);
  assert.notEqual(rotated.newRecoveryKey, created.recoveryKey);

  // Old passphrase must fail against rotated keyring
  await assert.rejects(
    unlockVaultKeyring({
      uid,
      keyring: rotated.keyring,
      secret: "Initial-Passphrase#2026",
      mode: "passphrase",
    })
  );

  // New passphrase unwraps the same workspace DEK and decrypts pre-existing ciphertext
  const unlocked = await unlockVaultKeyring({
    uid,
    keyring: rotated.keyring,
    secret: "Rotated-New-Passphrase#2027",
    mode: "passphrase",
  });
  const decrypted = await decryptJsonWithDek<{ title: string }>(
    unlocked.workspaceDeks.get("ws-audit")!,
    encryptedThread,
    aad
  );
  assert.equal(decrypted.title, "بررسی حقوقی قرارداد");
});

test("rotateWorkspaceDek replaces one workspace key and leaves the others alone", async () => {
  const uid = "user_dek_1";
  const created = await createVaultKeyring({
    uid,
    passphrase: "Workspace-Dek-Pass!2026",
    workspaceIds: ["ws-a", "ws-b"],
    iterations: FAST_TEST_ITERATIONS,
  });

  const rotated = await rotateWorkspaceDek({
    uid,
    keyring: created.keyring,
    workspaceId: "ws-a",
    kek: created.kek,
    recoveryKek: created.recoveryKek,
  });
  assert.equal(rotated.newDekVersion, 2);
  assert.equal(rotated.keyring.wrappedWorkspaceDeks["ws-a"].keyVersion, 2);

  // Old ciphertext encrypted under ws-a v1 DEK cannot be decrypted by new v2 DEK
  const aad = `lenz:v1:${uid}:ws-a:documents:doc-9`;
  const envV1 = await encryptJsonWithDek(
    created.workspaceDeks.get("ws-a")!,
    { title: "سند نسخه ۱" },
    aad,
    1
  );
  await assert.rejects(decryptJsonWithDek(rotated.newDek, envV1, aad));
});

/** Hashes written by `compute_audit_entry_hash` in backend/vault/router.py for the same two events. */
const SERVER_EVENTS: SecurityAuditEvent[] = [
  {
    id: "aud_2",
    seq: 2,
    ownerId: "usr_1",
    workspaceId: null,
    actorUid: "usr_1",
    action: "vault.keyring.created",
    severity: "info",
    details: { version: 1, kdfIterations: 600000 },
    prevHash: "a9634584bd59d0659f9422c6d48acbea2fa2f9fe0d6804a946543f4c27408df4",
    entryHash: "a019ea9c2b04893f17db63d464cd58617ead921d04418905296c1cc12692657b",
    createdAt: "2026-12-13T10:15:00Z",
  },
  {
    id: "aud_1",
    seq: 1,
    ownerId: "usr_1",
    workspaceId: "ws_1",
    actorUid: "usr_2",
    action: "access.grant.created",
    severity: "info",
    details: { grantId: "grt_1", nested: { b: 2, a: "پوشه «مالی»/۱" }, role: "viewer", targetType: "folder" },
    prevHash: AUDIT_GENESIS_HASH,
    entryHash: "a9634584bd59d0659f9422c6d48acbea2fa2f9fe0d6804a946543f4c27408df4",
    createdAt: "2026-12-13T10:00:00Z",
  },
];

test("the audit chain of the server verifies, newest first, also when older events are missing", async () => {
  assert.equal(await computeAuditEntryHash(SERVER_EVENTS[1]), SERVER_EVENTS[1].entryHash);
  assert.deepEqual(await verifyAuditChain(SERVER_EVENTS), { valid: true, checkedCount: 2 });
  assert.equal((await verifyAuditChain(SERVER_EVENTS.slice(0, 1))).valid, true);
});

test("a changed or removed audit event breaks the chain", async () => {
  const [second, first] = SERVER_EVENTS;
  const changed = await verifyAuditChain([second, { ...first, details: { role: "admin" } }]);
  assert.equal(changed.valid, false);
  assert.equal(changed.brokenEventId, "aud_1");

  const unlinked = await verifyAuditChain([second, { ...first, entryHash: "f".repeat(64) }]);
  assert.equal(unlinked.valid, false);
});

test("cryptographic hardening: strict 12-byte GCM IVs and unbiased recovery keys", async () => {
  const recKey = generateRecoveryKey();
  assert.equal(recKey.split("-").length, 8);
  assert.match(recKey, /^[23456789ABCDEFGHJKMNPQRSTUVWXYZ-]+$/);

  const dek = await generateWorkspaceDek();
  const aad = "lenz:v1:u1:ws1:documents:d1";
  const env = await encryptJsonWithDek(dek, { secret: "ok" }, aad, 1);

  // Non-12-byte IV must be rejected before calling Web Crypto
  const shortIvEnv = { ...env, iv: Buffer.from([1, 2, 3, 4]).toString("base64") };
  await assert.rejects(() => decryptJsonWithDek(dek, shortIvEnv, aad));
});
