import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { mapMidtransStatus, midtransSignature, verifySignature } from "../src/lib/midtrans";

test("midtransSignature = sha512(order_id+status_code+gross_amount+serverKey)", () => {
  const manual = createHash("sha512").update("ZRS-261203-AB12" + "200" + "150000.00" + "SB-Mid-server-x").digest("hex");
  assert.equal(midtransSignature("ZRS-261203-AB12", "200", "150000.00", "SB-Mid-server-x"), manual);
});

test("verifySignature: cocok → true, salah/kosong → false", () => {
  const p = { order_id: "ZRS-261203-AB12", status_code: "200", gross_amount: "150000.00" };
  const sig = midtransSignature(p.order_id, p.status_code, p.gross_amount, "k");
  assert.equal(verifySignature({ ...p, signature_key: sig }, "k"), true);
  assert.equal(verifySignature({ ...p, signature_key: sig.replace(/^./, "0") === sig ? sig.replace(/^./, "1") : sig.replace(/^./, "0") }, "k"), false);
  assert.equal(verifySignature({ ...p, signature_key: "" }, "k"), false);
  assert.equal(verifySignature({ ...p, signature_key: sig }, "kunci-lain"), false);
});

test("mapMidtransStatus: semua cabang", () => {
  assert.equal(mapMidtransStatus({ transaction_status: "settlement" }), "PAID");
  assert.equal(mapMidtransStatus({ transaction_status: "capture", fraud_status: "accept" }), "PAID");
  assert.equal(mapMidtransStatus({ transaction_status: "capture", fraud_status: "challenge" }), "PENDING");
  assert.equal(mapMidtransStatus({ transaction_status: "pending" }), "PENDING");
  assert.equal(mapMidtransStatus({ transaction_status: "expire" }), "EXPIRED");
  for (const s of ["cancel", "deny", "failure"]) assert.equal(mapMidtransStatus({ transaction_status: s }), "FAILED");
  assert.equal(mapMidtransStatus({ transaction_status: "aneh" }), "PENDING");
});
