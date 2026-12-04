import { test } from "node:test";
import assert from "node:assert/strict";
import { FOREVER_DAYS, quote, tierPrice, orderWaText, isTier } from "../src/invitations/pricing";
import { activeUntil } from "../src/invitations/state";

const product = { price: 120000, priceHemat: 75000, customPrice: 250000 };
const addons = [
  { id: "a1", name: "Layanan Kilat", price: 35000, forever: false },
  { id: "a2", name: "Selamanya", price: 50000, forever: true },
];

test("harga tiap paket dari kolom produk", () => {
  assert.deepEqual(["HEMAT", "STANDAR", "CUSTOM"].map((t) => tierPrice(product, t as never)), [75000, 120000, 250000]);
  assert.equal(tierPrice({ ...product, priceHemat: null }, "HEMAT"), null);
  assert.equal(isTier("STANDAR"), true);
  assert.equal(isTier("TEMPLATE"), false);
});

test("total = paket + add-on terpilih; id asing diabaikan; masa aktif per paket", () => {
  const q = quote(product, "HEMAT", addons, ["a1", "zzz", "a1"])!;
  assert.equal(q.price, 110000);
  assert.deepEqual(q.addons.map((a) => a.id), ["a1"]);
  assert.equal(q.days, 183);
  assert.equal(quote(product, "STANDAR", addons, [])!.days, 365);
  assert.equal(quote({ ...product, customPrice: null }, "CUSTOM", addons, []), null);
});

test("add-on selamanya → masa aktif selamanya", () => {
  const q = quote(product, "STANDAR", addons, ["a2"])!;
  assert.equal(q.price, 170000);
  assert.equal(q.days, FOREVER_DAYS);
  const paid = new Date("2027-01-01T00:00:00Z");
  assert.ok(activeUntil(paid, null, q.days)!.getUTCFullYear() >= 2126);
  assert.equal(activeUntil(paid, null, 183)!.toISOString(), "2027-07-03T00:00:00.000Z");
  assert.equal(activeUntil(paid, null)!.toISOString(), "2028-01-01T00:00:00.000Z");
});

test("pesan WhatsApp memuat paket, add-on, dan total", () => {
  const text = orderWaText({ code: "ZRS-1", product: "Undangan Klasik", tier: "STANDAR", slug: "budi-ani", base: 120000, addons: [{ name: "Layanan Kilat", price: 35000 }], total: 155000 });
  for (const s of ["ZRS-1", "Undangan Klasik", "Paket Terima Beres", "Rp120.000", "Layanan Kilat", "Rp35.000", "Total: Rp155.000", "zars.my.id/u/budi-ani"]) assert.ok(text.includes(s), s);
});
