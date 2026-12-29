import assert from "node:assert/strict";
import { test } from "node:test";
import { validateField } from "../src/lib/contactForm.js";

const accepted = [
  "+221 77 123 45 67", "221771234567", "77 123 45 67", "33 821 00 00", "338210000",
  "+33 6 12 34 56 78", "+33 (0)6 12 34 56 78", "0033612345678", "+1 (206) 555-0123", "+44 7911 123456",
  "+212 6-12-34-56-78", "+225 07 12 34 56 78", "+49 1512 3456789", "+86 138 0013 8000", "+971.50.123.4567",
];
const refused = ["abc", "123", "+", "+0612345678", "06 12 34 56 78", "+33 6 12", "+1234567890123456", "77 123 45 6", "+33 6 12 34 56 7a"];

test("the phone field accepts every country, with its code", () => {
  for (const number of accepted) assert.equal(validateField("phone", number), "", number);
});

test("the phone field refuses what cannot be called back", () => {
  for (const number of refused) assert.equal(validateField("phone", number), "phone", number);
});
