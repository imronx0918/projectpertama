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

type Orders = typeof import("../src/lib/orders");
let prisma: typeof import("../src/lib/prisma")["prisma"];
let applyNotification: Orders["applyNotification"];
let NotifyError: Orders["NotifyError"];
let verifyOrderAccess: Orders["verifyOrderAccess"];
let syncOrderStatus: Orders["syncOrderStatus"];
let markOrderPaidManual: Orders["markOrderPaidManual"];

const SID_A = "50B97F0F-E4B7-49EF-900C-7DC22DB8297D";
const SID_B = "11111111-2222-3333-4444-555555555555";
const cb = (code: string, trx = "4719") => ({ trx_id: trx, reference_id: code, status: "berhasil", status_code: "1" });
const deps = (d: Record<string, unknown>) => ({ check: async () => d });

before(async () => {
  // impor setelah DATABASE_URL di-set agar PrismaClient memakai DB sementara
  ({ prisma } = await import("../src/lib/prisma"));
  ({ applyNotification, NotifyError, verifyOrderAccess, syncOrderStatus, markOrderPaidManual } = await import("../src/lib/orders"));
  await prisma.order.create({ data: { code: "ZRS-261203-AAAA", total: 150000, buyerName: "Uji", buyerEmail: "u@x.id", buyerWhatsapp: "0812", accessToken: "a".repeat(64), paymentSession: SID_A.toLowerCase() } });
  await prisma.order.create({ data: { code: "ZRS-261203-BBBB", total: 35000, buyerName: "Uji", buyerEmail: "u@x.id", buyerWhatsapp: "0812", accessToken: "b".repeat(64), paymentSession: SID_B } });
});
after(async () => {
  await prisma.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

test("callback tanpa trx_id / reference_id → NotifyError 400", async () => {
  await assert.rejects(applyNotification({ reference_id: "ZRS-261203-AAAA" }, deps({})), (e) => e instanceof NotifyError && e.status === 400);
  await assert.rejects(applyNotification({ trx_id: "12; drop", reference_id: "ZRS-261203-AAAA" }, deps({})), (e) => e instanceof NotifyError && e.status === 400);
});

test("status diambil dari Check Transaction, bukan isi callback", async () => {
  const r = await applyNotification(cb("ZRS-261203-AAAA"), deps({ SessionId: SID_A, Amount: 150000, Status: 0 }));
  assert.equal(r, "ok");
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-261203-AAAA" } })).status, "PENDING");
});

test("SessionId lain (transaksi pesanan lain) → ignored", async () => {
  const r = await applyNotification(cb("ZRS-261203-AAAA"), deps({ SessionId: SID_B, Amount: 150000, Status: 1 }));
  assert.equal(r, "ignored");
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-261203-AAAA" } })).status, "PENDING");
});

test("nominal berbeda dari Order.total → ignored", async () => {
  const r = await applyNotification(cb("ZRS-261203-AAAA"), deps({ SessionId: SID_A, Amount: 1000, Status: 1 }));
  assert.equal(r, "ignored");
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-261203-AAAA" } })).status, "PENDING");
});

test("berhasil → PAID sekali (SessionId beda huruf besar tetap cocok); callback ulang tak mengubah paidAt; tak turun status", async () => {
  const d = { SessionId: SID_A, Amount: 150000, Status: 1, TypeDesc: "QRIS" };
  assert.equal(await applyNotification(cb("ZRS-261203-AAAA"), deps(d)), "ok");
  const first = await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-261203-AAAA" } });
  assert.equal(first.status, "PAID");
  assert.equal(first.paymentType, "QRIS");
  assert.equal(first.gatewayTrxId, "4719");
  assert.ok(first.paidAt);
  await applyNotification(cb("ZRS-261203-AAAA"), deps(d));
  await applyNotification(cb("ZRS-261203-AAAA"), deps({ ...d, Status: -2 }));
  const again = await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-261203-AAAA" } });
  assert.equal(again.status, "PAID");
  assert.equal(again.paidAt!.getTime(), first.paidAt!.getTime());
});

test("kode pesanan tak dikenal → ignored", async () => {
  assert.equal(await applyNotification(cb("ZRS-000000-ZZZZ"), deps({})), "ignored");
});

test("verifyOrderAccess: token benar → pesanan; salah/panjang beda/kode salah → null", async () => {
  assert.equal((await verifyOrderAccess("ZRS-261203-BBBB", "b".repeat(64)))?.code, "ZRS-261203-BBBB");
  assert.equal(await verifyOrderAccess("ZRS-261203-BBBB", "a".repeat(64)), null);
  assert.equal(await verifyOrderAccess("ZRS-261203-BBBB", "b"), null);
  assert.equal(await verifyOrderAccess("ZRS-261203-BBBB", ""), null);
  assert.equal(await verifyOrderAccess("ZRS-TIDAK-ADA", "b".repeat(64)), null);
});

test("syncOrderStatus: tanpa trx_id → ignored; trx_id dari URL kembali tetap diverifikasi sesi & nominal", async () => {
  assert.equal(await syncOrderStatus("ZRS-261203-BBBB", null, deps({})), "ignored");
  assert.equal(await syncOrderStatus("ZRS-261203-BBBB", "88", deps({ SessionId: SID_B, Amount: 1, Status: 1 })), "ignored");
  assert.equal(await syncOrderStatus("ZRS-261203-BBBB", "88", deps({ SessionId: SID_B, Amount: 35000, Status: 1 })), "ok");
  const o = await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-261203-BBBB" } });
  assert.equal(o.status, "PAID");
  assert.equal(o.gatewayTrxId, "88");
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
