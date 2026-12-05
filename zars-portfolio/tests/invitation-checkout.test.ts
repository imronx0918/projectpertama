import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

const dir = mkdtempSync(path.join(tmpdir(), "zars-invco-"));
process.env.DATABASE_URL = `file:${path.join(dir, "t.db")}`;
process.env.INV_UPLOAD_ROOT = path.join(dir, "inv");
execSync("npx prisma migrate deploy", { stdio: "ignore", env: process.env });

let prisma: typeof import("../src/lib/prisma")["prisma"];
let svc: typeof import("../src/invitations/service");
let co: typeof import("../src/invitations/checkout");
let productId = "";
const buyer = { name: "Budi", email: "b@x.id", whatsapp: "081234567890" };

before(async () => {
  ({ prisma } = await import("../src/lib/prisma"));
  svc = await import("../src/invitations/service");
  co = await import("../src/invitations/checkout");
  productId = (await prisma.product.create({ data: { type: "INVITATION", slug: "u", title: "Undangan Klasik", summary: "s", description: "d", price: 99000, priceHemat: 50000, customPrice: 499000, templateKey: "klasik" } })).id;
  await prisma.addon.createMany({ data: [{ id: "kilat", name: "Kilat", price: 35000 }, { id: "abadi", name: "Selamanya", price: 50000, forever: true }, { id: "mati", name: "Nonaktif", price: 1000, isActive: false }] });
});
after(async () => {
  await prisma.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

test("checkout undangan dua kali → pesanan PENDING yang sama", async () => {
  const d = (await svc.createDraft({ productId, slug: "dua-kali" })) as { id: string; token: string };
  type R = { order: { id: string; code: string; total: number; paymentMethod: string }; existing: boolean };
  const a = (await co.createInvitationOrder({ id: d.id, token: d.token, tier: "HEMAT", addonIds: [], buyer, lang: "id", manual: true })) as R;
  const b = (await co.createInvitationOrder({ id: d.id, token: d.token, tier: "HEMAT", addonIds: [], buyer, lang: "id", manual: true })) as R;
  assert.ok(a.order && b.order);
  assert.equal(a.order.code, b.order.code);
  assert.equal(b.existing, true);
  const item = await prisma.orderItem.findFirstOrThrow({ where: { orderId: a.order.id } });
  assert.deepEqual([item.type, item.price, item.invitationId, item.workStatus, item.variant, item.activeDays, item.title], ["INVITATION", 50000, d.id, null, "HEMAT", 183, "Undangan Klasik — Paket Hemat"]);
  assert.equal(a.order.total, 50000);
  assert.equal(a.order.paymentMethod, "MANUAL");
});

test("setelah lunas → aktif, checkout lagi ditolak", async () => {
  const d = (await svc.createDraft({ productId, slug: "sudah-lunas" })) as { id: string; token: string };
  const a = (await co.createInvitationOrder({ id: d.id, token: d.token, tier: "HEMAT", addonIds: [], buyer, lang: "id", manual: true })) as { order: { id: string } };
  await prisma.order.update({ where: { id: a.order.id }, data: { status: "PAID", paidAt: new Date() } });
  assert.equal((await svc.findEditable(d.id, d.token))?.state, "ACTIVE");
  assert.ok("error" in (await co.createInvitationOrder({ id: d.id, token: d.token, tier: "HEMAT", addonIds: [], buyer, lang: "id", manual: true })));
});

test("paket Eksklusif → harga custom + menunggu brief; token salah ditolak", async () => {
  const d = (await svc.createDraft({ productId, slug: "pakai-custom" })) as { id: string; token: string };
  assert.ok("error" in (await co.createInvitationOrder({ id: d.id, token: "0".repeat(64), tier: "CUSTOM", addonIds: [], buyer, lang: "id", manual: true })));
  const a = (await co.createInvitationOrder({ id: d.id, token: d.token, tier: "CUSTOM", addonIds: [], buyer, lang: "id", manual: true })) as { order: { id: string; total: number } };
  const item = await prisma.orderItem.findFirstOrThrow({ where: { orderId: a.order.id } });
  assert.deepEqual([item.price, item.variant, item.workStatus, item.title], [499000, "CUSTOM", "WAITING_BRIEF", "Undangan Klasik — Paket Eksklusif"]);
  assert.equal(a.order.total, 499000);
});

test("paket Terima Beres + add-on → total termasuk add-on, add-on nonaktif diabaikan, selamanya tersimpan", async () => {
  const d = (await svc.createDraft({ productId, slug: "terima-beres" })) as { id: string; token: string };
  const a = (await co.createInvitationOrder({ id: d.id, token: d.token, tier: "STANDAR", addonIds: ["kilat", "abadi", "mati"], buyer, lang: "id", manual: true })) as { order: { id: string; total: number } };
  const item = await prisma.orderItem.findFirstOrThrow({ where: { orderId: a.order.id } });
  assert.equal(a.order.total, 99000 + 35000 + 50000);
  assert.deepEqual([item.workStatus, item.activeDays], ["WAITING_BRIEF", 36500]);
  assert.deepEqual(JSON.parse(item.addons).map((x: { id: string }) => x.id), ["kilat", "abadi"]);
  await prisma.order.update({ where: { id: a.order.id }, data: { status: "PAID", paidAt: new Date() } });
  const inv = await svc.loadInvitation({ id: d.id });
  assert.ok(inv!.activeUntil!.getFullYear() > new Date().getFullYear() + 50);
});

test("buyerSchema menolak email & WhatsApp tidak valid", () => {
  assert.equal(co.buyerSchema.safeParse({ ...buyer, email: "bukan-email" }).success, false);
  assert.equal(co.buyerSchema.safeParse({ ...buyer, whatsapp: "abc" }).success, false);
});

test("paket Hemat lunas → galeri, Love Story, video, live & alamat kado dibuang server; Terima Beres tetap utuh", async () => {
  const photo = (id: string) => `/uploads/inv/${id}/foto-galeri1.jpg`;
  const tryFull = async (slug: string, tier: "HEMAT" | "STANDAR", addonIds: string[] = [], photos = 1) => {
    const d = (await svc.createDraft({ productId, slug })) as { id: string; token: string };
    const a = (await co.createInvitationOrder({ id: d.id, token: d.token, tier, addonIds, buyer, lang: "id", manual: true })) as { order: { id: string } };
    await prisma.order.update({ where: { id: a.order.id }, data: { status: "PAID", paidAt: new Date() } });
    const inv = (await svc.findEditable(d.id, d.token))!;
    const c = structuredClone(inv.content);
    c.foto.galeri = Array(photos).fill(photo(d.id));
    c.kisah = { aktif: true, judul: "Kisah", bab: [{ tahun: "2020", judul: "Bertemu", isi: "Di kampus." }] };
    c.video = { url: "https://youtu.be/abcdefghijk" };
    c.live = { aktif: true, url: "https://youtube.com/live/x", teks: "" };
    c.hadiah.kado = { penerima: "Ani", telepon: "0812", alamat: "Jl. Mawar" };
    assert.equal(await svc.saveContent(d.id, d.token, c), "ok");
    return (await svc.findEditable(d.id, d.token))!.content;
  };

  const hemat = await tryFull("hemat-dibatasi", "HEMAT");
  assert.deepEqual([hemat.foto.galeri.length, hemat.kisah.aktif, hemat.kisah.bab.length, hemat.video.url, hemat.live.aktif, hemat.hadiah.kado.alamat], [0, false, 0, "", false, ""]);

  const standar = await tryFull("standar-utuh", "STANDAR");
  assert.deepEqual([standar.foto.galeri.length, standar.kisah.aktif, standar.video.url !== "", standar.live.aktif, standar.hadiah.kado.alamat], [1, true, true, true, "Jl. Mawar"]);

  // Galeri melebihi batas paket dipotong; add-on galeri menaikkan batas ke 30.
  assert.equal((await tryFull("standar-25", "STANDAR", [], 25)).foto.galeri.length, 15);
  await prisma.addon.create({ data: { id: "galeri", name: "Tambah Galeri Foto (>15 foto) / Video", price: 20000 } });
  assert.equal((await tryFull("standar-galeri", "STANDAR", ["galeri"], 25)).foto.galeri.length, 25);
  const hematGaleri = await tryFull("hemat-galeri", "HEMAT", ["galeri"], 25);
  assert.deepEqual([hematGaleri.foto.galeri.length, hematGaleri.video.url !== "", hematGaleri.kisah.aktif], [25, true, false]);
});
