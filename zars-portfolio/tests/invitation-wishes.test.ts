import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const dir = mkdtempSync(path.join(tmpdir(), "zars-wish-"));
process.env.DATABASE_URL = `file:${path.join(dir, "t.db")}`;
process.env.INV_UPLOAD_ROOT = path.join(dir, "inv");
execSync("npx prisma migrate deploy", { stdio: "ignore", env: process.env });

let prisma: typeof import("../src/lib/prisma")["prisma"];
let W: typeof import("../src/invitations/wishes");
let svc: typeof import("../src/invitations/service");
let aktif = { id: "", token: "" };
let draf = { id: "", token: "" };
const ok = { name: "Pak Joko", attend: "YA", count: "2", message: "Selamat ya!", website: "" };

before(async () => {
  ({ prisma } = await import("../src/lib/prisma"));
  W = await import("../src/invitations/wishes");
  svc = await import("../src/invitations/service");
  const p = await prisma.product.create({ data: { type: "INVITATION", slug: "u", title: "U", summary: "s", description: "d", price: 99000, templateKey: "klasik" } });
  aktif = (await svc.createDraft({ productId: p.id, slug: "aktif-satu" })) as typeof aktif;
  draf = (await svc.createDraft({ productId: p.id, slug: "masih-draf" })) as typeof draf;
  await prisma.order.create({
    data: { code: "ZRS-W-1", total: 1, buyerName: "U", buyerEmail: "u@x.id", buyerWhatsapp: "0812", accessToken: "e".repeat(64), status: "PAID", paidAt: new Date(), items: { create: [{ type: "INVITATION", title: "U", price: 1, invitationId: aktif.id }] } },
  });
});
after(async () => {
  await prisma.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

test("wishSchema: honeypot terisi & ucapan > 500 ditolak", () => {
  assert.equal(W.wishSchema.safeParse(ok).success, true);
  assert.equal(W.wishSchema.safeParse({ ...ok, website: "spam" }).success, false);
  assert.equal(W.wishSchema.safeParse({ ...ok, message: "x".repeat(501) }).success, false);
  assert.equal(W.wishSchema.safeParse({ ...ok, attend: "MUNGKIN" }).success, false);
});

test("createWish hanya untuk undangan aktif", async () => {
  assert.equal(await W.createWish("masih-draf", ok), "not_found");
  assert.equal(await W.createWish("aktif-satu", ok), "ok");
  assert.equal(await W.createWish("aktif-satu", { ...ok, website: "x" }), "invalid");
});

test("sembunyikan ucapan: hanya pemegang token; publik tak melihatnya", async () => {
  const [w] = await W.listWishes(aktif.id, { includeHidden: true });
  assert.equal(await W.setWishHidden(aktif.id, "salah", w.id, true), false);
  assert.equal(await W.setWishHidden(draf.id, draf.token, w.id, true), false, "ucapan undangan lain");
  assert.equal(await W.setWishHidden(aktif.id, aktif.token, w.id, true), true);
  assert.equal((await W.listWishes(aktif.id, { includeHidden: false })).length, 0);
  assert.equal((await W.listWishes(aktif.id, { includeHidden: true })).length, 1);
});

test("wishesCsv: escape kutip & cegah injeksi rumus", () => {
  const csv = W.wishesCsv([{ createdAt: new Date("2026-12-27T01:00:00Z"), name: "=HYPERLINK(\"x\")", attend: "YA", count: 2, message: 'kata "bagus"', hidden: false }]);
  const [head, row] = csv.trim().split("\n");
  assert.equal(head, "waktu,nama,kehadiran,jumlah,ucapan");
  assert.ok(row.includes(`"'=HYPERLINK(""x"")"`));
  assert.ok(row.includes(`"kata ""bagus"""`));
});
