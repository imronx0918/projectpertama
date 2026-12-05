import { createHash, randomBytes, timingSafeEqual } from "node:crypto";
import { rm } from "node:fs/promises";
import path from "node:path";
import { prisma } from "@/lib/prisma";
import { applyPerks, defaultContent, invitationContentSchema, mergeDraft, parseContent } from "./content";
import { ALL_PERKS, perksFor, type Perks } from "./pricing";
import { isTemplateKey, TEMPLATE_THEMES } from "./template-keys";
import { activeUntil, invitationState } from "./state";

const DAY = 24 * 3600 * 1000;
const RESERVED = new Set(["admin", "api", "edit", "new", "baru"]);
export const invDir = (id: string) => path.join(process.env.INV_UPLOAD_ROOT ?? path.join(process.cwd(), "public", "uploads", "inv"), id);

const hash = (token: string) => createHash("sha256").update(token).digest("hex");

export function slugError(slug: string): string | null {
  if (!/^[a-z0-9](?:[a-z0-9-]{1,38}[a-z0-9])$/.test(slug)) return "Alamat 3–40 karakter: huruf kecil, angka, tanda hubung (tidak di awal/akhir).";
  if (slug.startsWith("demo-") || RESERVED.has(slug)) return "Alamat ini tidak bisa dipakai.";
  return null;
}

/** Konten awal draf: bawaan + warna khas template. */
function draftContent(templateKey: string) {
  const c = defaultContent();
  if (isTemplateKey(templateKey)) c.tema = { ...TEMPLATE_THEMES[templateKey] };
  return c;
}

export async function createDraft({ productId, slug }: { productId: string; slug: string }): Promise<{ id: string; token: string } | { error: string }> {
  const err = slugError(slug);
  if (err) return { error: err };
  const p = await prisma.product.findUnique({ where: { id: productId } });
  if (!p || !p.isActive || p.type !== "INVITATION" || !p.templateKey) return { error: "Template undangan tidak tersedia." };
  const token = randomBytes(32).toString("hex");
  try {
    const inv = await prisma.invitation.create({
      data: { slug, productId: p.id, templateKey: p.templateKey, editTokenHash: hash(token), content: JSON.stringify(draftContent(p.templateKey)) },
    });
    return { id: inv.id, token };
  } catch {
    return { error: "Alamat sudah dipakai, coba yang lain." };
  }
}

/** Pembayaran lunas terbaru untuk undangan ini: waktu lunas, masa aktif & fitur paketnya (null = belum dibayar). */
export async function paidOf(invitationId: string): Promise<{ paidAt: Date; days: number; perks: Perks } | null> {
  const item = await prisma.orderItem.findFirst({
    where: { invitationId, order: { status: "PAID" } },
    orderBy: { order: { paidAt: "desc" } },
    select: { activeDays: true, variant: true, addons: true, order: { select: { paidAt: true } } },
  });
  if (!item?.order.paidAt) return null;
  return { paidAt: item.order.paidAt, days: item.activeDays ?? 365, perks: perksFor(item.variant, addonNames(item.addons)) };
}

function addonNames(json: string): string[] {
  try {
    const list = JSON.parse(json) as { name?: unknown }[];
    return Array.isArray(list) ? list.map((a) => String(a?.name ?? "")) : [];
  } catch {
    return [];
  }
}

export async function loadInvitation(where: { id: string } | { slug: string }, now = new Date()) {
  const inv = await prisma.invitation.findUnique({ where });
  if (!inv) return null;
  const paid = await paidOf(inv.id);
  const paidAt = paid?.paidAt ?? null;
  const perks = paid?.perks ?? ALL_PERKS;
  return { ...inv, content: applyPerks(parseContent(inv.content), perks), perks, paidAt, activeUntil: activeUntil(paidAt, inv.activeUntilOverride, paid?.days), state: invitationState(inv, paidAt, now, paid?.days) };
}

export async function findEditable(id: string, token: string) {
  if (!id || typeof token !== "string" || !/^[0-9a-f]{64}$/.test(token)) return null;
  const inv = await loadInvitation({ id });
  if (!inv) return null;
  const a = Buffer.from(inv.editTokenHash, "hex");
  const b = Buffer.from(hash(token), "hex");
  return a.length === b.length && timingSafeEqual(a, b) ? inv : null;
}

export async function saveContent(id: string, token: string, raw: unknown): Promise<"ok" | "forbidden" | "invalid"> {
  const inv = await findEditable(id, token);
  if (!inv || (inv.state !== "DRAFT" && inv.state !== "ACTIVE")) return "forbidden";
  const parsed = invitationContentSchema.safeParse(raw);
  if (!parsed.success) return "invalid";
  // Draf: server sendiri yang membuang isian berbayar, bukan hanya UI.
  // Aktif: bagian di luar paket (mis. galeri di Hemat) dibuang server.
  const content = inv.state === "DRAFT" ? mergeDraft(inv.content, parsed.data) : applyPerks(parsed.data, inv.perks);
  await prisma.invitation.update({ where: { id }, data: { content: JSON.stringify(content) } });
  return "ok";
}

export async function rotateToken(invitationId: string): Promise<string> {
  const token = randomBytes(32).toString("hex");
  await prisma.invitation.update({ where: { id: invitationId }, data: { editTokenHash: hash(token) } });
  return token;
}

/** Bersihkan draf > 14 hari yang tak pernah dibayar, dan media undangan yang berakhir > 30 hari. */
export async function sweepInvitations(now = new Date()): Promise<{ drafts: number; purged: number }> {
  const old = await prisma.invitation.findMany({ where: { createdAt: { lt: new Date(now.getTime() - 14 * DAY) } }, select: { id: true, activeUntilOverride: true, mediaPurgedAt: true } });
  let drafts = 0;
  let purged = 0;
  for (const inv of old) {
    const paid = await paidOf(inv.id);
    if (!paid) {
      // Draf yang masih menunggu konfirmasi transfer jangan dihapus.
      if (await prisma.orderItem.count({ where: { invitationId: inv.id, order: { status: "PENDING" } } })) continue;
      await prisma.invitation.delete({ where: { id: inv.id } });
      await rm(invDir(inv.id), { recursive: true, force: true });
      drafts++;
      continue;
    }
    const until = activeUntil(paid.paidAt, inv.activeUntilOverride, paid.days)!;
    if (!inv.mediaPurgedAt && now.getTime() > until.getTime() + 30 * DAY) {
      await rm(invDir(inv.id), { recursive: true, force: true });
      await prisma.invitation.update({ where: { id: inv.id }, data: { mediaPurgedAt: now } });
      purged++;
    }
  }
  return { drafts, purged };
}
