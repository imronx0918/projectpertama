import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const dir = mkdtempSync(path.join(tmpdir(), "zars-rev-"));
process.env.DATABASE_URL = `file:${path.join(dir, "t.db")}`;
execSync("npx prisma migrate deploy", { stdio: "ignore", env: process.env });

let prisma: typeof import("../src/lib/prisma")["prisma"];
let rv: typeof import("../src/lib/reviews");
const TOKEN = "d".repeat(64);
let productId = "";

async function order(status: string, item: Record<string, unknown>) {
  return prisma.order.create({
    data: { code: `ZRS-R-${Math.random().toString(36).slice(2, 8)}`, total: 1, buyerName: "B", buyerEmail: "b@x.id", buyerWhatsapp: "0812", accessToken: TOKEN, status, items: { create: [{ title: "Produk", price: 1, productId, ...item } as never] } },
    include: { items: true },
  });
}

before(async () => {
  ({ prisma } = await import("../src/lib/prisma"));
  rv = await import("../src/lib/reviews");
  productId = (await prisma.product.create({ data: { type: "DIGITAL", slug: "p", title: "P", summary: "s", description: "d", price: 1 } })).id;
});
after(async () => {
  await prisma.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

test("canReview: hanya pesanan lunas & item selesai", () => {
  const base = { productId: "x", invitationId: null, workStatus: null, downloadCount: 0 };
  assert.equal(rv.canReview("PENDING", { ...base, type: "DIGITAL", downloadCount: 3 }), false);
  assert.equal(rv.canReview("PAID", { ...base, type: "DIGITAL" }), false);
  assert.equal(rv.canReview("PAID", { ...base, type: "DIGITAL", downloadCount: 1 }), true);
  assert.equal(rv.canReview("PAID", { ...base, type: "SERVICE", workStatus: "IN_PROGRESS" }), false);
  assert.equal(rv.canReview("PAID", { ...base, type: "SERVICE", workStatus: "DONE" }), true);
  assert.equal(rv.canReview("PAID", { ...base, type: "INVITATION" }), false);
  assert.equal(rv.canReview("PAID", { ...base, type: "INVITATION", invitationId: "i" }), true);
  assert.equal(rv.canReview("PAID", { ...base, productId: null, type: "DIGITAL", downloadCount: 1 }), false);
});

test("submitReview: token salah, belum selesai, data buruk, ganda", async () => {
  const done = await order("PAID", { type: "DIGITAL", downloadCount: 1 });
  const item = done.items[0].id;
  const ok = { rating: 5, name: "Budi", comment: "Mantap" };
  assert.deepEqual(await rv.submitReview(done.code, "x".repeat(64), item, ok), { ok: false, error: "access" });
  const fresh = await order("PAID", { type: "DIGITAL" });
  assert.deepEqual(await rv.submitReview(fresh.code, TOKEN, fresh.items[0].id, ok), { ok: false, error: "not_allowed" });
  assert.deepEqual(await rv.submitReview(done.code, TOKEN, fresh.items[0].id, ok), { ok: false, error: "not_allowed" }); // item pesanan lain
  assert.deepEqual(await rv.submitReview(done.code, TOKEN, item, { ...ok, rating: 6 }), { ok: false, error: "invalid" });
  assert.deepEqual(await rv.submitReview(done.code, TOKEN, item, { ...ok, comment: "a".repeat(1001) }), { ok: false, error: "invalid" });
  assert.equal((await rv.submitReview(done.code, TOKEN, item, ok)).ok, true);
  assert.deepEqual(await rv.submitReview(done.code, TOKEN, item, ok), { ok: false, error: "exists" });
  assert.equal((await prisma.review.findFirst({ where: { orderItemId: item } }))!.status, "PENDING");
});

test("ratingSummaries & approvedReviews: hanya yang APPROVED", async () => {
  assert.equal((await rv.ratingSummaries([productId])).get(productId), undefined);
  const a = await order("PAID", { type: "DIGITAL", downloadCount: 1 });
  await rv.submitReview(a.code, TOKEN, a.items[0].id, { rating: 4, name: "Ani", comment: "" });
  await prisma.review.updateMany({ where: { productId }, data: { status: "APPROVED" } });
  assert.deepEqual((await rv.ratingSummaries([productId])).get(productId), { avg: 4.5, count: 2 });
  await prisma.review.updateMany({ where: { name: "Ani" }, data: { status: "REJECTED" } });
  assert.deepEqual((await rv.approvedReviews(productId)).map((r) => r.name), ["Budi"]);
});
