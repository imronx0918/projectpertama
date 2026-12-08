import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash, createHmac } from "node:crypto";
import { ipaymuSignature, ipaymuTimestamp, mapIpaymuStatus, paymentBody } from "../src/lib/ipaymu";

test("ipaymuSignature = HMAC-SHA256(apiKey, 'POST:va:sha256(body):apiKey')", () => {
  const body = JSON.stringify({ product: ["Undangan"], qty: [1], price: [75000] });
  const hash = createHash("sha256").update(body).digest("hex");
  const want = createHmac("sha256", "SANDBOX-KEY").update(`POST:0000001234567890:${hash}:SANDBOX-KEY`).digest("hex");
  assert.equal(ipaymuSignature("POST", "0000001234567890", body, "SANDBOX-KEY"), want);
  assert.match(want, /^[0-9a-f]{64}$/);
  assert.notEqual(ipaymuSignature("POST", "0000001234567890", body + " ", "SANDBOX-KEY"), want);
});

test("ipaymuTimestamp: 14 digit, waktu WIB", () => {
  assert.equal(ipaymuTimestamp(new Date("2026-12-08T17:05:09Z")), "20261209000509");
});

test("mapIpaymuStatus: semua kode resmi", () => {
  for (const c of [1, 6, 7]) assert.equal(mapIpaymuStatus(c), "PAID");
  assert.equal(mapIpaymuStatus(0), "PENDING");
  assert.equal(mapIpaymuStatus(-2), "EXPIRED");
  for (const c of [2, 3, 4, 5]) assert.equal(mapIpaymuStatus(c), "FAILED");
  assert.equal(mapIpaymuStatus(Number("aneh")), "PENDING");
});

test("paymentBody: larik sejajar, referenceId = kode pesanan, HP hanya angka", () => {
  const b = paymentBody(
    { code: "ZRS-261208-AB12", buyerName: "Budi", buyerEmail: "b@x.id", buyerWhatsapp: "0812-3456 789" },
    [{ title: "Undangan Zamrud", price: 75000, description: "Undangan Zamrud" }, { title: "Logo", price: 150000, description: "Logo (custom)" }],
    { returnUrl: "https://zars.my.id/order/x?t=1", cancelUrl: "https://zars.my.id/order/x?t=1", notifyUrl: "https://zars.my.id/api/ipaymu/notify" },
  );
  assert.deepEqual(b.product, ["Undangan Zamrud", "Logo"]);
  assert.deepEqual(b.qty, [1, 1]);
  assert.deepEqual(b.price, [75000, 150000]);
  assert.equal(b.referenceId, "ZRS-261208-AB12");
  assert.equal(b.buyerPhone, "08123456789");
  assert.equal(b.notifyUrl, "https://zars.my.id/api/ipaymu/notify");
  assert.equal(b.expired, 24);
});
