import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { existsSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

// DB & folder unggahan sementara khusus tes ini.
const dir = mkdtempSync(path.join(tmpdir(), "zars-inv-"));
process.env.DATABASE_URL = `file:${path.join(dir, "t.db")}`;
process.env.INV_UPLOAD_ROOT = path.join(dir, "inv");
execSync("npx prisma migrate deploy", { stdio: "ignore", env: process.env });

type Svc = typeof import("../src/invitations/service");
let prisma: typeof import("../src/lib/prisma")["prisma"];
let svc: Svc;
let productId = "";

const DAY = 24 * 3600 * 1000;
async function pay(invitationId: string, paidAt = new Date()) {
  await prisma.order.create({
    data: {
      code: `ZRS-T-${Math.random().toString(36).slice(2, 8)}`, total: 99000, buyerName: "U", buyerEmail: "u@x.id", buyerWhatsapp: "0812", accessToken: "c".repeat(64),
      status: "PAID", paidAt, items: { create: [{ type: "INVITATION", title: "Undangan", price: 99000, invitationId }] },
    },
  });
}

before(async () => {
  ({ prisma } = await import("../src/lib/prisma"));
  svc = await import("../src/invitations/service");
  productId = (await prisma.product.create({ data: { type: "INVITATION", slug: "undangan-klasik", title: "Undangan Klasik", summary: "s", description: "d", price: 99000, templateKey: "klasik", category: "undangan" } })).id;
  await prisma.product.create({ data: { type: "SERVICE", slug: "jasa", title: "Jasa", summary: "s", description: "d", price: 99000 } });
});
after(async () => {
  await prisma.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

test("slugError: aturan slug", () => {
  for (const s of ["ab", "Budi-Ani", "demo-klasik", "admin", "-ab", "ab-", "a b c"]) assert.ok(svc.slugError(s), s);
  assert.equal(svc.slugError("budi-ani"), null);
});

test("createDraft: slug ganda & produk bukan undangan ditolak", async () => {
  const r = await svc.createDraft({ productId, slug: "budi-ani" });
  assert.ok("id" in r && r.token.length === 64);
  assert.ok("error" in (await svc.createDraft({ productId, slug: "budi-ani" })));
  const jasa = await prisma.product.findUniqueOrThrow({ where: { slug: "jasa" } });
  assert.ok("error" in (await svc.createDraft({ productId: jasa.id, slug: "rudi-sari" })));
  const row = await prisma.invitation.findUniqueOrThrow({ where: { slug: "budi-ani" } });
  assert.notEqual(row.editTokenHash, (r as { token: string }).token, "token disimpan sebagai hash");
});

test("findEditable: token salah → null; benar → DRAFT", async () => {
  const r = (await svc.createDraft({ productId, slug: "tono-tini" })) as { id: string; token: string };
  assert.equal(await svc.findEditable(r.id, "salah"), null);
  assert.equal(await svc.findEditable(r.id, "0".repeat(64)), null);
  assert.equal((await svc.findEditable(r.id, r.token))?.state, "DRAFT");
});

test("saveContent: draf hanya menyimpan isian draf; setelah bayar semua", async () => {
  const r = (await svc.createDraft({ productId, slug: "andi-rina" })) as { id: string; token: string };
  const inv = (await svc.findEditable(r.id, r.token))!;
  const input = { ...inv.content, pria: { ...inv.content.pria, panggilan: "Andi" }, kisah: { ...inv.content.kisah, judul: "Diubah" } };
  assert.equal(await svc.saveContent(r.id, r.token, input), "ok");
  let c = (await svc.findEditable(r.id, r.token))!.content;
  assert.equal(c.pria.panggilan, "Andi");
  assert.notEqual(c.kisah.judul, "Diubah");
  assert.equal(await svc.saveContent(r.id, r.token, { pria: 1 }), "invalid");
  assert.equal(await svc.saveContent(r.id, "salah", input), "forbidden");

  await pay(r.id);
  assert.equal(await svc.saveContent(r.id, r.token, input), "ok");
  c = (await svc.findEditable(r.id, r.token))!.content;
  assert.equal(c.kisah.judul, "Diubah");
});

test("saveContent: undangan kedaluwarsa → forbidden", async () => {
  const r = (await svc.createDraft({ productId, slug: "lama-sekali" })) as { id: string; token: string };
  await pay(r.id, new Date(Date.now() - 400 * DAY));
  const inv = (await svc.findEditable(r.id, r.token))!;
  assert.equal(inv.state, "EXPIRED");
  assert.equal(await svc.saveContent(r.id, r.token, inv.content), "forbidden");
});

test("rotateToken: token lama tak berlaku", async () => {
  const r = (await svc.createDraft({ productId, slug: "putar-token" })) as { id: string; token: string };
  const baru = await svc.rotateToken(r.id);
  assert.equal(await svc.findEditable(r.id, r.token), null);
  assert.ok(await svc.findEditable(r.id, baru));
});

test("sweepInvitations: hapus draf > 14 hari + medianya; yang dibayar tetap; media kedaluwarsa > 30 hari dibersihkan", async () => {
  const lama = (await svc.createDraft({ productId, slug: "draf-lama" })) as { id: string };
  const dibayar = (await svc.createDraft({ productId, slug: "draf-dibayar" })) as { id: string };
  const habis = (await svc.createDraft({ productId, slug: "sudah-habis" })) as { id: string };
  await pay(dibayar.id);
  await pay(habis.id, new Date(Date.now() - 400 * DAY));
  for (const id of [lama.id, habis.id]) {
    mkdirSync(path.join(process.env.INV_UPLOAD_ROOT!, id), { recursive: true });
    writeFileSync(path.join(process.env.INV_UPLOAD_ROOT!, id, "x.jpg"), "x");
  }
  const r = await svc.sweepInvitations(new Date(Date.now() + 15 * DAY));
  assert.ok(r.drafts >= 1);
  assert.equal(await prisma.invitation.findUnique({ where: { id: lama.id } }), null);
  assert.ok(await prisma.invitation.findUnique({ where: { id: dibayar.id } }));
  assert.equal(existsSync(path.join(process.env.INV_UPLOAD_ROOT!, lama.id)), false);
  assert.equal(existsSync(path.join(process.env.INV_UPLOAD_ROOT!, habis.id)), false);
  assert.ok((await prisma.invitation.findUniqueOrThrow({ where: { id: habis.id } })).mediaPurgedAt);
});

test("sweepInvitations: draf yang pesanannya masih menunggu transfer tidak dihapus", async () => {
  const d = (await svc.createDraft({ productId, slug: "tunggu-transfer" })) as { id: string };
  await prisma.order.create({
    data: { code: "ZRS-T-PENDING", total: 99000, buyerName: "U", buyerEmail: "u@x.id", buyerWhatsapp: "0812", accessToken: "d".repeat(64), items: { create: [{ type: "INVITATION", title: "Undangan", price: 99000, invitationId: d.id }] } },
  });
  await svc.sweepInvitations(new Date(Date.now() + 15 * DAY));
  assert.ok(await prisma.invitation.findUnique({ where: { id: d.id } }));
});

test("draf template Zamrud memakai warna khas Zamrud, Klasik tetap merah", async () => {
  const z = await prisma.product.create({ data: { type: "INVITATION", slug: "undangan-zamrud", title: "Undangan Zamrud", summary: "s", description: "d", price: 99000, templateKey: "zamrud", category: "undangan" } });
  const dz = (await svc.createDraft({ productId: z.id, slug: "draf-zamrud" })) as { id: string; token: string };
  const dk = (await svc.createDraft({ productId, slug: "draf-klasik" })) as { id: string; token: string };
  assert.equal((await svc.findEditable(dz.id, dz.token))!.content.tema.utama, "#0f5b4a");
  assert.equal((await svc.findEditable(dk.id, dk.token))!.content.tema.utama, "#a8131c");
});
