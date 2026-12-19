import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  isValidIranNationalId,
  isValidLuhnCard,
  redactPiiForServerIndexing,
} from "./pii-redactor";

describe("client-side Persian/English PII & PHI redactor", () => {
  it("validates Iranian National ID with Mod-11 check digit and rejects random 10-digit numbers", () => {
    assert.equal(isValidIranNationalId("0013520849"), true);
    assert.equal(isValidIranNationalId("۰۰۱۳۵۲۰۸۴۹"), true);
    assert.equal(isValidIranNationalId("1111111111"), false);
    assert.equal(isValidIranNationalId("0013520840"), false);
  });

  it("validates 16-digit payment cards via Luhn algorithm", () => {
    assert.equal(isValidLuhnCard("6037-9911-0000-0012"), false);
    assert.equal(isValidLuhnCard("4532-0151-1283-0366"), true);
  });

  it("redacts Iranian PII/PHI while preserving non-sensitive financial figures", () => {
    const sample = [
      "نام بیمار: علی رضایی",
      "کد ملی: ۰۰۱۳۵۲۰۸۴۹",
      "شماره موبایل: ۰۹۱۲۳۴۵۶۷۸۹",
      "شماره شبا: IR820540102680020817909002",
      "ایمیل: ali.rezaei@example.ir",
      "شماره پرونده: 984512",
      "مبلغ کل قرارداد: 1500000000 ریال در سال ۱۴۰۳",
    ].join("\n");

    const res = redactPiiForServerIndexing(sample);
    assert.ok(res.replacementCount >= 6);
    assert.ok(!res.redactedText.includes("علی رضایی"));
    assert.ok(!res.redactedText.includes("۰۰۱۳۵۲۰۸۴۹"));
    assert.ok(!res.redactedText.includes("۰۹۱۲۳۴۵۶۷۸۹"));
    assert.ok(!res.redactedText.includes("IR820540102680020817909002"));
    assert.ok(!res.redactedText.includes("ali.rezaei@example.ir"));
    assert.ok(res.redactedText.includes("1500000000"));
    assert.ok(res.redactedText.includes("۱۴۰۳"));
    assert.ok(res.categoriesDetected.includes("iran_national_id"));
    assert.ok(res.categoriesDetected.includes("iran_sheba"));
    assert.ok(res.categoriesDetected.includes("iran_mobile"));

    const inline = redactPiiForServerIndexing(
      "بیمار: سارا محمدی · کد ملی: ۰۰۱۳۵۲۰۸۴۹ · موبایل: ۰۹۱۲۳۴۵۶۷۸۹ · مبلغ: ۱۵۰۰۰۰۰۰ ریال"
    );
    assert.ok(inline.redactedText.includes("[نام-شخص-1]"));
    assert.ok(inline.redactedText.includes("[کد-ملی-1]"));
    assert.ok(inline.redactedText.includes("[موبایل-1]"));
    assert.ok(inline.redactedText.includes("۱۵۰۰۰۰۰۰"));
  });
});
