import { test } from "node:test";
import assert from "node:assert/strict";
import { parseJsonList } from "../src/lib/json-list";

test("parseJsonList: array string valid", () => {
  assert.deepEqual(parseJsonList('["/uploads/projects/a.jpg","/uploads/projects/b.png"]'), ["/uploads/projects/a.jpg", "/uploads/projects/b.png"]);
});

test("parseJsonList: rusak / bukan array / null → kosong", () => {
  assert.deepEqual(parseJsonList("bukan json"), []);
  assert.deepEqual(parseJsonList('{"a":1}'), []);
  assert.deepEqual(parseJsonList(null), []);
});

test("parseJsonList: buang elemen bukan string & string kosong", () => {
  assert.deepEqual(parseJsonList('["a", 3, "", null, "b"]'), ["a", "b"]);
});

import { formatPeriod, whatsappLink } from "../src/lib/utils";

test("whatsappLink: normalisasi 08xx / +62 / spasi → wa.me/62…", () => {
  assert.equal(whatsappLink("0812-3456 7890"), "https://wa.me/6281234567890");
  assert.equal(whatsappLink("+62 812 3456 7890"), "https://wa.me/6281234567890");
  assert.equal(whatsappLink("6281234567890", "Halo & tanya"), "https://wa.me/6281234567890?text=Halo%20%26%20tanya");
});

test("formatPeriod: ID & EN, sekarang & sertifikasi", () => {
  const s = new Date("2021-01-15T00:00:00Z");
  assert.equal(formatPeriod(s, null, "WORK", "id"), "Jan 2021 — Sekarang");
  assert.equal(formatPeriod(s, null, "WORK", "en"), "Jan 2021 — Present");
  assert.equal(formatPeriod(s, null, "CERTIFICATION", "id"), "Terbit Jan 2021");
});
