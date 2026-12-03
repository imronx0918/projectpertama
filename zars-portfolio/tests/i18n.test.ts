import { test } from "node:test";
import assert from "node:assert/strict";
import { dict, formatRupiah, pick } from "../src/lib/i18n";

test("pick: EN kosong jatuh ke ID", () => {
  assert.equal(pick({ title: "Halo", titleEn: "" }, "title", "en"), "Halo");
  assert.equal(pick({ title: "Halo", titleEn: null }, "title", "en"), "Halo");
});

test("pick: EN terisi dipakai saat bahasa en", () => {
  assert.equal(pick({ title: "Halo", titleEn: "Hello" }, "title", "en"), "Hello");
});

test("pick: bahasa id selalu ID", () => {
  assert.equal(pick({ title: "Halo", titleEn: "Hello" }, "title", "id"), "Halo");
});

test("formatRupiah", () => {
  assert.equal(formatRupiah(150000), "Rp150.000");
  assert.equal(formatRupiah(0), "Rp0");
});

test("setiap kunci kamus ID ada di EN dan sebaliknya", () => {
  const flat = (o: object, p = ""): string[] =>
    Object.entries(o).flatMap(([k, v]) => (typeof v === "object" ? flat(v, p + k + ".") : [p + k]));
  assert.deepEqual(flat(dict.en).sort(), flat(dict.id).sort());
});
