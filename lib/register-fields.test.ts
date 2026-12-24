import assert from "node:assert/strict";
import test from "node:test";
import { REGISTER_FIELDS, readField, showField } from "@/components/workspace/document-register/register-fields";
import type { DocumentRegister } from "@/lib/types";

const field = (name: string) => REGISTER_FIELDS.find((f) => f.name === name)!;
const register = { amount: "12345678901234567.80", parties: ["آلفا", "بتا"], signedOn: "2024-03-19" } as DocumentRegister;

test("an amount keeps every digit on its way to the person and back", () => {
  const shown = showField(field("amount"), register);
  assert.equal(shown, "12٬345٬678٬901٬234٬567.8");
  assert.equal(readField(field("amount"), shown), "12345678901234567.8");
  assert.equal(readField(field("amount"), "۱٬۲۰۰٫۵"), "1200.5");
  assert.equal(readField(field("amount"), ""), null);
  assert.equal(readField(field("amount"), "حدود ۵"), undefined);
});

test("parties are typed on one line", () => {
  assert.equal(showField(field("parties"), register), "آلفا؛ بتا");
  assert.deepEqual(readField(field("parties"), "آلفا؛ بتا ؛"), ["آلفا", "بتا"]);
});

test("every field of the register can be shown", () => {
  assert.equal(showField(field("signedOn"), register), "1402/12/29");
  assert.equal(new Set(REGISTER_FIELDS.map((f) => f.name)).size, REGISTER_FIELDS.length);
});
