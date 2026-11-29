import { strict as assert } from "node:assert"
import { test } from "node:test"
import { normalizeWhatsAppPhone, whatsappUrl } from "./whatsapp.js"

test("adds the country code and keeps only digits", () => {
  assert.equal(normalizeWhatsAppPhone("(11) 99999-9999"), "5511999999999")
  assert.equal(normalizeWhatsAppPhone("11 3333-4444"), "551133334444")
})

test("does not duplicate the country code", () => {
  assert.equal(normalizeWhatsAppPhone("+55 (11) 99999-9999"), "5511999999999")
  assert.equal(normalizeWhatsAppPhone("5511999999999"), "5511999999999")
})

test("rejects empty or invalid numbers", () => {
  assert.equal(normalizeWhatsAppPhone(""), "")
  assert.equal(normalizeWhatsAppPhone(null), "")
  assert.equal(normalizeWhatsAppPhone("12345"), "")
  assert.equal(whatsappUrl("abc"), "")
})

test("builds the wa.me url", () => {
  assert.equal(whatsappUrl("(11) 99999-9999"), "https://wa.me/5511999999999")
})
