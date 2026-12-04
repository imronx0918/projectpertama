import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// DB SQLite sementara khusus tes ini (bukan DB dev/produksi).
const dir = mkdtempSync(path.join(tmpdir(), "zars-notify-"));
process.env.DATABASE_URL = `file:${path.join(dir, "t.db")}`;
execSync("npx prisma migrate deploy", { stdio: "ignore", env: process.env });

import { midtransSignature } from "../src/lib/midtrans";
type Orders = typeof import("../src/lib/orders");
let prisma: typeof import("../src/lib/prisma")["prisma"];
let applyNotification: Orders["applyNotification"];
let NotifyError: Orders["NotifyError"];
let verifyOrderAccess: Orders["verifyOrderAccess"];
let syncOrderStatus: Orders["syncOrderStatus"];
let markOrderPaidManual: Orders["markOrderPaidManual"];

const KEY = "SB-Mid-server-uji";
const signed = (code: string, gross = "150000.00", status = "200") => ({
  order_id: code, status_code: status, gross_amount: gross, transaction_status: "settlement",
  signature_key: midtransSignature(code, status, gross, KEY),
});
const deps = (st: Record<string, string>) => ({ serverKey: () => KEY, getStatus: async () => st });

before(async () => {
  // impor setelah DATABASE_URL di-set agar PrismaClient memakai DB sementara
  ({ prisma } = await import("../src/lib/prisma"));
  ({ applyNotification, NotifyError, verifyOrderAccess, syncOrderStatus, markOrderPaidManual } = await import("../src/lib/orders"));
  await prisma.order.create({ data: { code: "ZRS-261203-AAAA", total: 150000, buyerName: "Uji", buyerEmail: "u@x.id", buyerWhatsapp: "0812", accessToken: "a".repeat(64) } });
  await prisma.order.create({ data: { code: "ZRS-261203-BBBB", total: 35000, buyerName: "Uji", buyerEmail: "u@x.id", buyerWhatsapp: "0812", accessToken: "b".repeat(64) } });
});
after(async () => {
  await prisma.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

test("signature salah → NotifyError 403, pesanan tak berubah", async () => {
  await assert.rejects(applyNotification({ ...signed("ZRS-261203-AAAA"), signature_key: "x" }, deps({})), (e) => e instanceof NotifyError && e.status === 403);
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-261203-AAAA" } })).status, "PENDING");
});

test("status diambil dari getStatus, bukan isi payload", async () => {
  const r = await applyNotification(signed("ZRS-261203-AAAA"), deps({ order_id: "ZRS-261203-AAAA", transaction_status: "pending", gross_amount: "150000.00" }));
  assert.equal(r, "ok");
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-261203-AAAA" } })).status, "PENDING");
});

test("nominal berbeda dari Order.total → ignored", async () => {
  const r = await applyNotification(signed("ZRS-261203-AAAA", "1000.00"), deps({ order_id: "ZRS-261203-AAAA", transaction_status: "settlement", gross_amount: "1000.00" }));
  assert.equal(r, "ignored");
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-261203-AAAA" } })).status, "PENDING");
});

test("settlement → PAID sekali; notifikasi ulang tak mengubah paidAt; tak turun status", async () => {
  const st = { order_id: "ZRS-261203-AAAA", transaction_status: "settlement", gross_amount: "150000.00", payment_type: "qris" };
  assert.equal(await applyNotification(signed("ZRS-261203-AAAA"), deps(st)), "ok");
  const first = await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-261203-AAAA" } });
  assert.equal(first.status, "PAID");
  assert.equal(first.paymentType, "qris");
  assert.ok(first.paidAt);
  await applyNotification(signed("ZRS-261203-AAAA"), deps(st));
  await applyNotification(signed("ZRS-261203-AAAA"), deps({ ...st, transaction_status: "expire" }));
  const again = await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-261203-AAAA" } });
  assert.equal(again.status, "PAID");
  assert.equal(again.paidAt!.getTime(), first.paidAt!.getTime());
});

test("kode pesanan tak dikenal → ignored", async () => {
  assert.equal(await applyNotification(signed("ZRS-000000-ZZZZ"), deps({})), "ignored");
});

test("verifyOrderAccess: token benar → pesanan; salah/panjang beda/kode salah → null", async () => {
  assert.equal((await verifyOrderAccess("ZRS-261203-BBBB", "b".repeat(64)))?.code, "ZRS-261203-BBBB");
  assert.equal(await verifyOrderAccess("ZRS-261203-BBBB", "a".repeat(64)), null);
  assert.equal(await verifyOrderAccess("ZRS-261203-BBBB", "b"), null);
  assert.equal(await verifyOrderAccess("ZRS-261203-BBBB", ""), null);
  assert.equal(await verifyOrderAccess("ZRS-TIDAK-ADA", "b".repeat(64)), null);
});

test("syncOrderStatus: tarik status dari Midtrans tanpa signature, aturan nominal tetap berlaku", async () => {
  const get = async () => ({ order_id: "ZRS-261203-BBBB", transaction_status: "settlement", gross_amount: "1.00" });
  assert.equal(await syncOrderStatus("ZRS-261203-BBBB", { getStatus: get }), "ignored");
  const ok = async () => ({ order_id: "ZRS-261203-BBBB", transaction_status: "settlement", gross_amount: "35000.00" });
  assert.equal(await syncOrderStatus("ZRS-261203-BBBB", { getStatus: ok }), "ok");
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-261203-BBBB" } })).status, "PAID");
});

test("markOrderPaidManual: PENDING → PAID sekali; kedua kali ditolak, paidAt tetap", async () => {
  const o = await prisma.order.create({ data: { code: "ZRS-261204-MANU", total: 50000, buyerName: "Uji", buyerEmail: "u@x.id", buyerWhatsapp: "0812", accessToken: "m".repeat(64), paymentMethod: "MANUAL" } });
  assert.equal(await markOrderPaidManual(o.id, "BCA 4/12"), "ok");
  const first = await prisma.order.findUniqueOrThrow({ where: { id: o.id } });
  assert.equal(first.status, "PAID");
  assert.equal(first.paymentType, "manual");
  assert.match(first.adminNote ?? "", /BCA 4\/12/);
  assert.equal(await markOrderPaidManual(o.id, "lagi"), "not_pending");
  assert.deepEqual((await prisma.order.findUniqueOrThrow({ where: { id: o.id } })).paidAt, first.paidAt);
});

test("markOrderPaidManual: pesanan EXPIRED tidak bisa ditandai lunas", async () => {
  const o = await prisma.order.create({ data: { code: "ZRS-261204-EXPD", total: 1, buyerName: "U", buyerEmail: "u@x.id", buyerWhatsapp: "0812", accessToken: "e".repeat(64), status: "EXPIRED" } });
  assert.equal(await markOrderPaidManual(o.id, ""), "not_pending");
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { id: o.id } })).status, "EXPIRED");
});
