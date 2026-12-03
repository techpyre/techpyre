import test from "node:test";
import assert from "node:assert/strict";
import { classifyContactValue, isValidPhoneOrEmail } from "@/lib/contactValidation";

test("classifyContactValue accepts valid Italian and international phone numbers", () => {
  for (const phone of [
    "340 123 4567",
    "+39 340-123-4567",
    "(02) 1234567",
    "02.1234567",
    "0039 348 712 9034",
  ]) {
    assert.equal(classifyContactValue(phone), "phone", `Expected phone for: ${phone}`);
    assert.equal(isValidPhoneOrEmail(phone), true);
  }
});

test("classifyContactValue accepts valid email addresses", () => {
  for (const email of [
    "marco@azienda.it",
    "m.bianchi+lead@sub.azienda.co.uk",
    "  info@techpyre.eu  ",
  ]) {
    assert.equal(classifyContactValue(email), "email", `Expected email for: ${email}`);
    assert.equal(isValidPhoneOrEmail(email), true);
  }
});

test("classifyContactValue rejects invalid, too-short, too-long or mixed inputs", () => {
  for (const invalid of [
    "",
    "   ",
    "123456",
    "-------",
    "marco@localhost",
    "marco@azienda.",
    "ciao mondo",
    "3401234567abc",
    "1".repeat(16),
    `${"a".repeat(110)}@azienda.it`,
  ]) {
    assert.equal(classifyContactValue(invalid), null, `Expected null for: ${invalid}`);
    assert.equal(isValidPhoneOrEmail(invalid), false);
  }
});
