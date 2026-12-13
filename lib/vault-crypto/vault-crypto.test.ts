import assert from "node:assert/strict";
import test from "node:test";
import {
  AUDIT_GENESIS_HASH,
  computeAuditEventHash,
  verifyAuditChain,
} from "./audit-chain";
import {
  decryptLocalCachePayload,
  encryptLocalCachePayload,
  isEncryptedLocalCacheString,
} from "./encrypted-local-cache";
import {
  buildRecordAad,
  createVaultKeyring,
  decryptJsonWithDek,
  encryptJsonWithDek,
  evaluatePassphraseStrength,
  LOCAL_CACHE_DEK_ID,
  PBKDF2_ITERATIONS,
  provisionWorkspaceDek,
  rotateVaultPassphrase,
  rotateWorkspaceDek,
  unlockVaultKeyring,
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
  const aad = buildRecordAad(uid, "ws-finance", "documents", "doc-1");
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
  const aad = buildRecordAad(uid, "ws-1", "chunks", "ch-1");
  const envelope = await encryptJsonWithDek(dek, { text: "بند محرمانه قرارداد" }, aad, 1);

  // Wrong AAD (document swap attack) must fail authentication
  await assert.rejects(
    decryptJsonWithDek(dek, envelope, buildRecordAad(uid, "ws-1", "chunks", "ch-2"))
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

  const aad = buildRecordAad(uid, "ws-audit", "threads", "th-1");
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

test("rotateWorkspaceDek and provisionWorkspaceDek create independent 256-bit workspace keys", async () => {
  const uid = "user_dek_1";
  const created = await createVaultKeyring({
    uid,
    passphrase: "Workspace-Dek-Pass!2026",
    workspaceIds: ["ws-a"],
    iterations: FAST_TEST_ITERATIONS,
  });

  const provisioned = await provisionWorkspaceDek({
    uid,
    keyring: created.keyring,
    workspaceId: "ws-b",
    kek: created.kek,
    recoveryKek: created.recoveryKek,
  });
  assert.ok(provisioned.keyring.wrappedWorkspaceDeks["ws-b"]);

  const rotated = await rotateWorkspaceDek({
    uid,
    keyring: provisioned.keyring,
    workspaceId: "ws-a",
    kek: created.kek,
    recoveryKek: created.recoveryKek,
  });
  assert.equal(rotated.newDekVersion, 2);
  assert.equal(rotated.keyring.wrappedWorkspaceDeks["ws-a"].keyVersion, 2);

  // Old ciphertext encrypted under ws-a v1 DEK cannot be decrypted by new v2 DEK
  const aad = buildRecordAad(uid, "ws-a", "documents", "doc-9");
  const envV1 = await encryptJsonWithDek(
    created.workspaceDeks.get("ws-a")!,
    { title: "سند نسخه ۱" },
    aad,
    1
  );
  await assert.rejects(decryptJsonWithDek(rotated.newDek, envV1, aad));
});

test("encrypted localStorage cache binds ciphertext to owner UID and rejects cross-user or tampered payloads", async () => {
  const created = await createVaultKeyring({
    uid: "user_cache_1",
    passphrase: "Cache-Vault-Pass!2026",
    workspaceIds: ["ws-1"],
    iterations: FAST_TEST_ITERATIONS,
  });
  const cacheDek = created.workspaceDeks.get(LOCAL_CACHE_DEK_ID)!;

  const payload = { workspaces: [{ id: "ws-1", name: "فضای کاری محرمانه" }] };
  const serialized = await encryptLocalCachePayload({
    cacheDek,
    uid: "user_cache_1",
    storageKey: "lenz-research-state-v1",
    payload,
    keyVersion: 1,
  });

  assert.equal(isEncryptedLocalCacheString(serialized), true);
  assert.equal(serialized.includes("فضای کاری محرمانه"), false);

  const decrypted = await decryptLocalCachePayload<typeof payload>({
    cacheDek,
    uid: "user_cache_1",
    storageKey: "lenz-research-state-v1",
    raw: serialized,
  });
  assert.deepEqual(decrypted, payload);

  // Different UID binding must return null
  const wrongUidRes = await decryptLocalCachePayload({
    cacheDek,
    uid: "user_attacker_2",
    storageKey: "lenz-research-state-v1",
    raw: serialized,
  });
  assert.equal(wrongUidRes, null);

  // Tampered ciphertext must return null
  const parsed = JSON.parse(serialized) as { envelope: { ct: string } };
  const rawCt = Buffer.from(parsed.envelope.ct, "base64");
  rawCt[0] ^= 0xff;
  parsed.envelope.ct = rawCt.toString("base64");
  const tamperedRes = await decryptLocalCachePayload({
    cacheDek,
    uid: "user_cache_1",
    storageKey: "lenz-research-state-v1",
    raw: JSON.stringify(parsed),
  });
  assert.equal(tamperedRes, null);
});

test("SHA-256 security audit log chain verifies intact sequence and detects tampering or deletion", async () => {
  const ownerId = "user_audit_1";
  const events: SecurityAuditEvent[] = [];

  const specs = [
    {
      id: "ev_1",
      eventType: "vault_setup" as const,
      severity: "info" as const,
      summary: "راه‌اندازی گاوصندوق",
      clientTimestampIso: "2026-12-13T10:00:00.000Z",
    },
    {
      id: "ev_2",
      eventType: "vault_locked" as const,
      severity: "warning" as const,
      summary: "قفل خودکار عدم فعالیت",
      clientTimestampIso: "2026-12-13T10:15:00.000Z",
    },
    {
      id: "ev_3",
      eventType: "passphrase_rotated" as const,
      severity: "warning" as const,
      summary: "چرخش عبارت عبور",
      clientTimestampIso: "2026-12-13T10:30:00.000Z",
    },
  ];

  let prevHash = AUDIT_GENESIS_HASH;
  for (const s of specs) {
    const eventHash = await computeAuditEventHash({
      ownerId,
      prevHash,
      eventType: s.eventType,
      severity: s.severity,
      summary: s.summary,
      clientTimestampIso: s.clientTimestampIso,
    });
    events.push({
      ...s,
      ownerId,
      prevHash,
      eventHash,
    });
    prevHash = eventHash;
  }

  const intact = await verifyAuditChain(events);
  assert.equal(intact.valid, true);
  assert.equal(intact.checkedCount, 3);

  // Tamper summary on middle event
  const tamperedContent = events.map((e, idx) =>
    idx === 1 ? { ...e, summary: "تغییر غیرمجاز" } : e
  );
  const contentCheck = await verifyAuditChain(tamperedContent);
  assert.equal(contentCheck.valid, false);
  assert.equal(contentCheck.brokenAtIndex, 1);

  // Delete middle event (breaks prevHash linkage on event 3)
  const deletedMiddle = [events[0], events[2]];
  const deletionCheck = await verifyAuditChain(deletedMiddle);
  assert.equal(deletionCheck.valid, false);
  assert.equal(deletionCheck.brokenEventId, "ev_3");
});
