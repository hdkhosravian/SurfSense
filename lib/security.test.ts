import test from "node:test";
import assert from "node:assert/strict";
import {
  escapeCsvCell,
  escapeHtml,
  isPrivateOrLoopbackHost,
  sanitizeBoundedText,
  validateSafeHttpUrl,
} from "./security";

test("escapeHtml neutralizes script tags and attribute quotes", () => {
  const malicious = `<script>alert("xss")</script> & 'test'`;
  const escaped = escapeHtml(malicious);
  assert.equal(
    escaped,
    "&lt;script&gt;alert(&quot;xss&quot;)&lt;/script&gt; &amp; &#39;test&#39;"
  );
  assert.ok(!escaped.includes("<script>"));
});

test("escapeCsvCell neutralizes spreadsheet formula injection and escapes quotes", () => {
  assert.equal(escapeCsvCell('=CMD("calc")'), `"'=CMD(""calc"")"`);
  assert.equal(escapeCsvCell("+1+2"), `"'` + `+1+2"`);
  assert.equal(escapeCsvCell("-SUM(A1:A2)"), `"'-SUM(A1:A2)"`);
  assert.equal(escapeCsvCell("@HYPERLINK"), `"'@HYPERLINK"`);
  assert.equal(escapeCsvCell('متن "عادی" فارسی'), '"متن ""عادی"" فارسی"');
});

test("isPrivateOrLoopbackHost detects localhost, metadata, and RFC1918 ranges", () => {
  assert.equal(isPrivateOrLoopbackHost("localhost"), true);
  assert.equal(isPrivateOrLoopbackHost("127.0.0.1"), true);
  assert.equal(isPrivateOrLoopbackHost("169.254.169.254"), true);
  assert.equal(isPrivateOrLoopbackHost("10.0.0.5"), true);
  assert.equal(isPrivateOrLoopbackHost("192.168.1.10"), true);
  assert.equal(isPrivateOrLoopbackHost("172.16.4.2"), true);
  assert.equal(isPrivateOrLoopbackHost("search.internal.local"), true);
  assert.equal(isPrivateOrLoopbackHost("example.org"), false);
  assert.equal(isPrivateOrLoopbackHost("youtube.com"), false);
});

test("validateSafeHttpUrl rejects dangerous schemes, credentials, and metadata IPs", () => {
  assert.equal(validateSafeHttpUrl("javascript:alert(1)").valid, false);
  assert.equal(validateSafeHttpUrl("data:text/html,<h1>x</h1>").valid, false);
  assert.equal(validateSafeHttpUrl("https://user:pass@example.org").valid, false);
  assert.equal(validateSafeHttpUrl("http://169.254.169.254/latest/meta-data", { allowPrivateHosts: true }).valid, false);
  assert.equal(validateSafeHttpUrl("http://127.0.0.1:11434/v1", { allowPrivateHosts: false }).valid, false);

  const localAllowed = validateSafeHttpUrl("http://127.0.0.1:11434/v1", { allowPrivateHosts: true });
  assert.equal(localAllowed.valid, true);
  assert.equal(localAllowed.isInternal, true);

  const publicUrl = validateSafeHttpUrl("https://example.org/docs/guide", { allowPrivateHosts: false });
  assert.equal(publicUrl.valid, true);
  assert.equal(publicUrl.hostname, "example.org");
});

test("sanitizeBoundedText strips control chars and clamps length", () => {
  assert.equal(sanitizeBoundedText("  سلام\u0000 دنیا  ", 5), "سلام");
  assert.equal(sanitizeBoundedText(12345, 10), "");
});
