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
  productId = (await prisma.product.create({ data: { type: "INVITATION", slug: "u", title: "Undangan Klasik", summary: "s", description: "d", price: 99000, customPrice: 499000, templateKey: "klasik" } })).id;
});
after(async () => {
  await prisma.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

test("checkout undangan dua kali → pesanan PENDING yang sama", async () => {
  const d = (await svc.createDraft({ productId, slug: "dua-kali" })) as { id: string; token: string };
  type R = { order: { id: string; code: string; total: number; paymentMethod: string }; existing: boolean };
  const a = (await co.createInvitationOrder({ id: d.id, token: d.token, variant: "TEMPLATE", buyer, lang: "id", manual: true })) as R;
  const b = (await co.createInvitationOrder({ id: d.id, token: d.token, variant: "TEMPLATE", buyer, lang: "id", manual: true })) as R;
  assert.ok(a.order && b.order);
  assert.equal(a.order.code, b.order.code);
  assert.equal(b.existing, true);
  const item = await prisma.orderItem.findFirstOrThrow({ where: { orderId: a.order.id } });
  assert.deepEqual([item.type, item.price, item.invitationId, item.workStatus], ["INVITATION", 99000, d.id, null]);
  assert.equal(a.order.total, 99000);
  assert.equal(a.order.paymentMethod, "MANUAL");
});

test("setelah lunas → aktif, checkout lagi ditolak", async () => {
  const d = (await svc.createDraft({ productId, slug: "sudah-lunas" })) as { id: string; token: string };
  const a = (await co.createInvitationOrder({ id: d.id, token: d.token, variant: "TEMPLATE", buyer, lang: "id", manual: true })) as { order: { id: string } };
  await prisma.order.update({ where: { id: a.order.id }, data: { status: "PAID", paidAt: new Date() } });
  assert.equal((await svc.findEditable(d.id, d.token))?.state, "ACTIVE");
  assert.ok("error" in (await co.createInvitationOrder({ id: d.id, token: d.token, variant: "TEMPLATE", buyer, lang: "id", manual: true })));
});

test("varian Custom → harga custom + menunggu brief; token salah ditolak", async () => {
  const d = (await svc.createDraft({ productId, slug: "pakai-custom" })) as { id: string; token: string };
  assert.ok("error" in (await co.createInvitationOrder({ id: d.id, token: "0".repeat(64), variant: "CUSTOM", buyer, lang: "id", manual: true })));
  const a = (await co.createInvitationOrder({ id: d.id, token: d.token, variant: "CUSTOM", buyer, lang: "id", manual: true })) as { order: { id: string; total: number } };
  const item = await prisma.orderItem.findFirstOrThrow({ where: { orderId: a.order.id } });
  assert.deepEqual([item.price, item.variant, item.workStatus, item.title], [499000, "CUSTOM", "WAITING_BRIEF", "Undangan Klasik (Custom)"]);
  assert.equal(a.order.total, 499000);
});

test("buyerSchema menolak email & WhatsApp tidak valid", () => {
  assert.equal(co.buyerSchema.safeParse({ ...buyer, email: "bukan-email" }).success, false);
  assert.equal(co.buyerSchema.safeParse({ ...buyer, whatsapp: "abc" }).success, false);
});
