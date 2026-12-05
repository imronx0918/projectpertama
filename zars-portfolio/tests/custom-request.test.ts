import { test } from "node:test";
import assert from "node:assert/strict";
import { customRequestSchema, customRequestText } from "../src/lib/custom-request";

const base = { kind: "website", name: "Budi", email: "budi@contoh.id", detail: "Website company profile 5 halaman." };

test("customRequestSchema: isian minimal lolos, opsional jadi string kosong", () => {
  const r = customRequestSchema.parse(base);
  assert.equal(r.whatsapp, "");
  assert.equal(r.budget, "");
});

test("customRequestSchema: kategori asing, WA ngawur, detail pendek ditolak", () => {
  assert.equal(customRequestSchema.safeParse({ ...base, kind: "lembaga" }).success, false);
  assert.equal(customRequestSchema.safeParse({ ...base, kind: "editing" }).success, false); // template editing tidak dipesan custom
  assert.equal(customRequestSchema.safeParse({ ...base, whatsapp: "12ab" }).success, false);
  assert.equal(customRequestSchema.safeParse({ ...base, detail: "pendek" }).success, false);
  assert.equal(customRequestSchema.safeParse({ ...base, whatsapp: "0812-3456-7890" }).success, true);
});

test("customRequestText: hanya baris yang diisi, detail di akhir", () => {
  const t = customRequestText(customRequestSchema.parse({ ...base, budget: "Rp1 jt – Rp3 jt" }), "Website");
  assert.equal(t, "Halo, saya ingin pesan custom: *Website*\n\nNama: Budi\nEmail: budi@contoh.id\nAnggaran: Rp1 jt – Rp3 jt\n\nWebsite company profile 5 halaman.");
});
