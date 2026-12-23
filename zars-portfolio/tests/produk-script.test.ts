import { test } from "node:test";
import assert from "node:assert/strict";
import { siapkan } from "../scripts/produk";

const dasar = {
  type: "DIGITAL", slug: "kas-masjid", title: "Template Kas Masjid", summary: "Catat kas masjid dengan rapi.",
  description: "Template Excel untuk kas masjid.", price: 25000, category: "digital", sampul: "sampul.png", berkas: "kas.zip",
};

test("produk.json sah → selalu draf", () => {
  const r = siapkan(dasar);
  assert.equal(r.data.isActive, false);
  assert.equal(r.data.price, 25000);
  assert.deepEqual(r.galeri, []);
});

test("produk.json ditolak: kolom asing, isActive, kategori salah, keluar folder, DIGITAL tanpa berkas", () => {
  assert.throws(() => siapkan({ ...dasar, titelEn: "x" }));
  assert.throws(() => siapkan({ ...dasar, isActive: true }));
  assert.throws(() => siapkan({ ...dasar, category: "excel" }));
  assert.throws(() => siapkan({ ...dasar, berkas: "../.env" }));
  assert.throws(() => siapkan({ ...dasar, sampul: ".." }));
  assert.throws(() => siapkan({ ...dasar, berkas: undefined }), /berkas/);
});

test("produk jasa wajib estimasi hari dan tidak boleh membawa berkas", () => {
  const jasa = { ...dasar, type: "SERVICE", category: "office", berkas: undefined };
  assert.throws(() => siapkan(jasa));
  assert.equal(siapkan({ ...jasa, deliveryDays: 3 }).data.deliveryDays, 3);
  assert.throws(() => siapkan({ ...jasa, deliveryDays: 3, berkas: "a.zip" }), /DIGITAL/);
});
