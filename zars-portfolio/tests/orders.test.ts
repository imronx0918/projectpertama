import { test } from "node:test";
import assert from "node:assert/strict";
import { buildOrderItems, cartKey, newOrderCode, parseCartKey } from "../src/lib/order-utils";

const prod = (id: string, price: number, isActive = true, type = "DIGITAL", customPrice: number | null = null) =>
  ({ id, price, isActive, type, title: `P ${id}`, titleEn: null, customPrice }) as const;

test("buildOrderItems: buang duplikat, nonaktif, dan id tak dikenal; total dari harga DB", () => {
  const r = buildOrderItems(["a", "b", "a", "x", "c"], [prod("a", 49000), prod("b", 250000, true, "SERVICE"), prod("c", 10000, false)]);
  assert.deepEqual(r.items.map((i) => i.productId), ["a", "b"]);
  assert.equal(r.total, 299000);
  assert.deepEqual(r.dropped.sort(), ["c", "x"]);
  assert.equal(r.items[1]!.type, "SERVICE");
  assert.equal(r.items[0]!.title, "P a");
});

test("buildOrderItems: keranjang kosong → total 0", () => {
  assert.equal(buildOrderItems([], []).total, 0);
});

test("newOrderCode: pola ZRS-YYMMDD-XXXX zona WIB", () => {
  const c = newOrderCode(new Date("2026-12-03T18:30:00Z")); // 4 Des 01:30 WIB
  assert.match(c, /^ZRS-\d{6}-[A-Z0-9]{4}$/);
  assert.equal(c.slice(4, 10), "261204");
  assert.notEqual(newOrderCode(new Date()), newOrderCode(new Date()));
});

test("buildOrderItems: varian custom memakai customPrice dan judul bertanda", () => {
  const r = buildOrderItems(["a", "a:custom"], [prod("a", 150000, true, "SERVICE", 750000)]);
  assert.deepEqual(r.items.map((i) => [i.variant, i.price, i.title]), [["TEMPLATE", 150000, "P a"], ["CUSTOM", 750000, "P a (Custom)"]]);
  assert.equal(r.total, 900000);
});

test("buildOrderItems: custom tanpa customPrice dibuang, bukan ditagih harga template", () => {
  const r = buildOrderItems(["a:custom"], [prod("a", 150000)]);
  assert.deepEqual(r.items, []);
  assert.deepEqual(r.dropped, ["a:custom"]);
});

test("parseCartKey/cartKey: id polos lama = TEMPLATE; bolak-balik konsisten", () => {
  assert.deepEqual(parseCartKey("abc"), { productId: "abc", variant: "TEMPLATE" });
  assert.deepEqual(parseCartKey(cartKey("abc", "CUSTOM")), { productId: "abc", variant: "CUSTOM" });
  assert.equal(cartKey("abc", "TEMPLATE"), "abc");
});

test("buildOrderItems: produk undangan tidak bisa lewat keranjang", () => {
  const r = buildOrderItems(["p1"], [prod("p1", 99000, true, "INVITATION")]);
  assert.deepEqual(r.dropped, ["p1"]);
  assert.equal(r.items.length, 0);
});
