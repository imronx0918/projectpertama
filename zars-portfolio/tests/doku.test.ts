import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { createHash, createHmac } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { checkDoku, checkoutBody, createCheckout, dokuSignature, mapDokuStatus } from "../src/lib/doku";
import { activeGateway } from "../src/lib/gateway";

const dir = mkdtempSync(path.join(tmpdir(), "zars-doku-"));
process.env.DATABASE_URL = `file:${path.join(dir, "t.db")}`;
execSync("npx prisma migrate deploy", { stdio: "ignore", env: process.env });
let prisma: typeof import("../src/lib/prisma")["prisma"];
let o: typeof import("../src/lib/orders");
let place: typeof import("../src/lib/place-order");
const realFetch = globalThis.fetch;

before(async () => {
  ({ prisma } = await import("../src/lib/prisma"));
  o = await import("../src/lib/orders");
  place = await import("../src/lib/place-order");
});
after(async () => {
  globalThis.fetch = realFetch;
  await prisma.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

const order = (code: string, extra = {}) => prisma.order.create({ data: { code, total: 85000, buyerName: "Uji", buyerEmail: "u@x.id", buyerWhatsapp: "0812", accessToken: "a".repeat(64), paymentMethod: "DOKU", ...extra } });
const status = async (code: string) => (await prisma.order.findUniqueOrThrow({ where: { code } })).status;
const answer = (code: string, trx: string, amount: number | string = 85000) => ({ check: async () => ({}), checkDoku: async () => ({ order: { invoice_number: code, amount }, transaction: { status: trx }, channel: { id: "QRIS_DOKU" } }) });
const notif = (code: unknown) => ({ order: { invoice_number: code, amount: 85000 }, transaction: { status: "SUCCESS" } });

test("dokuSignature: baris komponen sesuai koleksi Postman resmi, Digest hanya bila ada isi", () => {
  const p = { clientId: "MCH-1", requestId: "r1", timestamp: "2026-12-22T10:00:00Z", target: "/checkout/v1/payment" };
  const sign = (s: string) => `HMACSHA256=${createHmac("sha256", "SK-x").update(s).digest("base64")}`;
  const head = "Client-Id:MCH-1\nRequest-Id:r1\nRequest-Timestamp:2026-12-22T10:00:00Z\nRequest-Target:/checkout/v1/payment";
  assert.equal(dokuSignature({ ...p, body: "{}" }, "SK-x"), sign(`${head}\nDigest:${createHash("sha256").update("{}").digest("base64")}`));
  assert.equal(dokuSignature(p, "SK-x"), sign(head));
});

test("checkoutBody: jumlah = total baris, simbol terlarang dibuang, HP berawalan 62", () => {
  const b = checkoutBody({ code: "ZRS-1", buyerName: "Budi & Ani", buyerEmail: "b@x.id", buyerWhatsapp: "0812-345 678" }, [{ title: "Undangan “Zamrud” (premium) — A&B", price: 75000 }, { title: "Logo", price: 10000 }], { returnUrl: "https://a/1", cancelUrl: "https://a/2" });
  assert.equal(b.order.amount, 85000);
  assert.equal(b.order.line_items.reduce((n, i) => n + i.price * i.quantity, 0), b.order.amount);
  assert.equal(b.order.line_items[0].name, "Undangan Zamrud premium A dan B");
  assert.equal(b.customer.name, "Budi dan Ani");
  assert.equal(b.customer.phone, "62812345678");
});

test("mapDokuStatus: gagal mencoba tetap menunggu; lunas mengalahkan kedaluwarsa", () => {
  assert.equal(mapDokuStatus({ transaction: { status: "SUCCESS" }, order: { status: "ORDER_EXPIRED" } }), "PAID");
  assert.equal(mapDokuStatus({ transaction: { status: "FAILED" } }), "PENDING");
  assert.equal(mapDokuStatus({ transaction: { status: "EXPIRED" } }), "EXPIRED");
  assert.equal(mapDokuStatus({ order: { status: "ORDER_EXPIRED" } }), "EXPIRED");
  assert.equal(mapDokuStatus({ order: { status: "ORDER_GENERATED" } }), "PENDING");
  assert.equal(mapDokuStatus({}), "PENDING");
});

test("notifikasi: isi 'SUCCESS' palsu tidak melunasi; yang dipakai jawaban DOKU", async () => {
  await order("ZRS-D1");
  await assert.rejects(o.applyDokuNotification({}, answer("ZRS-D1", "SUCCESS")), o.NotifyError);
  await assert.rejects(o.applyDokuNotification(null, answer("ZRS-D1", "SUCCESS")), o.NotifyError);
  assert.equal(await o.applyDokuNotification(notif("ZRS-D1"), answer("ZRS-D1", "PENDING")), "ok");
  assert.equal(await status("ZRS-D1"), "PENDING");
  assert.equal(await o.applyDokuNotification(notif("ZRS-D1"), answer("ZRS-LAIN", "SUCCESS")), "ignored");
  assert.equal(await o.applyDokuNotification(notif("ZRS-D1"), answer("ZRS-D1", "SUCCESS", 1000)), "ignored");
  assert.equal(await o.applyDokuNotification(notif("ZRS-D1"), { ...answer("", ""), checkDoku: async () => null }), "ignored");
  assert.equal(await status("ZRS-D1"), "PENDING");
  assert.equal(await o.applyDokuNotification(notif("ZRS-D1"), answer("ZRS-D1", "SUCCESS", "85000.00")), "ok");
  const paid = await prisma.order.findUniqueOrThrow({ where: { code: "ZRS-D1" } });
  assert.deepEqual([paid.status, paid.paymentType, Boolean(paid.paidAt)], ["PAID", "QRIS_DOKU", true]);
  await o.applyDokuNotification(notif("ZRS-D1"), answer("ZRS-D1", "EXPIRED"));
  assert.equal(await status("ZRS-D1"), "PAID", "tidak turun status");
});

test("pesanan iPaymu/manual tidak bisa disentuh lewat DOKU; cek status DOKU tak butuh trx_id", async () => {
  await order("ZRS-D2", { paymentMethod: "IPAYMU" });
  assert.equal(await o.applyDokuNotification(notif("ZRS-D2"), answer("ZRS-D2", "SUCCESS")), "ignored");
  await order("ZRS-D3");
  assert.equal(await o.syncOrderStatus("ZRS-D3", null, answer("ZRS-D3", "SUCCESS")), "ok");
  assert.equal(await status("ZRS-D3"), "PAID");
});

test("alur bayar: gerbang mengikuti kunci, halaman bayar tersimpan, gagal → FAILED", async () => {
  for (const k of ["DOKU_CLIENT_ID", "DOKU_SECRET_KEY", "IPAYMU_VA", "IPAYMU_API_KEY"]) delete process.env[k];
  assert.equal(activeGateway(), null);
  process.env.IPAYMU_VA = "1"; process.env.IPAYMU_API_KEY = "x";
  assert.equal(activeGateway(), "IPAYMU");
  process.env.DOKU_CLIENT_ID = "MCH-1"; process.env.DOKU_SECRET_KEY = "SK-x"; process.env.DOKU_PRODUCTION = "true";
  assert.equal(activeGateway(), "DOKU");
  const sent: { url: string; init: RequestInit }[] = [];
  let reply = () => Response.json({ response: { payment: { url: "https://checkout.doku.com/abc", token_id: "abc" } } });
  globalThis.fetch = (async (url: string, init: RequestInit) => { sent.push({ url, init }); return reply(); }) as typeof fetch;
  const item = { productId: null, title: "Undangan", type: "DIGITAL", variant: "TEMPLATE", price: 85000 } as unknown as Parameters<typeof place.startPayment>[1][number];
  const a = await order("ZRS-D4");
  assert.equal((await place.startPayment(a, [item]))?.url, "https://checkout.doku.com/abc");
  assert.equal((await prisma.order.findUniqueOrThrow({ where: { id: a.id } })).paymentUrl, "https://checkout.doku.com/abc");
  assert.equal(sent[0].url, "https://api.doku.com/checkout/v1/payment");
  const h = sent[0].init.headers as Record<string, string>;
  assert.equal(h.Signature, dokuSignature({ clientId: "MCH-1", requestId: h["Request-Id"], timestamp: h["Request-Timestamp"], target: "/checkout/v1/payment", body: sent[0].init.body as string }, "SK-x"));
  reply = () => Response.json({ error: { message: "x" } }, { status: 400 });
  const b = await order("ZRS-D5");
  assert.equal(await place.startPayment(b, [item]), null);
  assert.equal(await status("ZRS-D5"), "FAILED");
  await assert.rejects(createCheckout(b, [{ title: "a", price: 1 }], { returnUrl: "", cancelUrl: "" }), /400/);
  await assert.rejects(checkDoku("ZRS-D5"), /400/);
  reply = () => Response.json({}, { status: 404 });
  assert.equal(await checkDoku("ZRS-D5"), null);
});
