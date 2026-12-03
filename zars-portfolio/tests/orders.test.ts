import { test } from "node:test";
import assert from "node:assert/strict";
import { buildOrderItems, newOrderCode } from "../src/lib/order-utils";

const prod = (id: string, price: number, isActive = true, type = "DIGITAL") =>
  ({ id, price, isActive, type, title: `P ${id}`, titleEn: null }) as const;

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
