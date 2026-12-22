"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { setWishHidden } from "@/invitations/wishes";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { createInvitationOrder } from "@/invitations/checkout";
import { isTier } from "@/invitations/pricing";
import { createDraft, rotateToken, saveContent, slugError, sweepInvitations } from "@/invitations/service";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import { verifyOrderAccess } from "@/lib/orders";
import { getCustomer } from "@/lib/customer";
import { onlinePayEnabled } from "@/lib/gateway";
import { buyerSchema, orderUrlOf, startPayment } from "@/lib/place-order";

let lastSweep = 0;

export async function checkSlug(slug: string): Promise<{ ok: boolean; message?: string }> {
  const err = slugError(slug);
  if (err) return { ok: false, message: err };
  const taken = await prisma.invitation.findUnique({ where: { slug }, select: { id: true } });
  return taken ? { ok: false, message: "Alamat sudah dipakai, coba yang lain." } : { ok: true };
}

export async function startDraft(productId: string, slug: string, tier?: string): Promise<{ error: string }> {
  const ip = await getClientIp();
  if (!rateLimit(`inv-draft:${ip}`, 5, 3600_000).ok) return { error: "Terlalu banyak draf dari jaringan ini. Coba lagi dalam satu jam." };
  // Bersih-bersih draf basi paling sering sekali per jam, menumpang pembuatan draf baru.
  if (Date.now() - lastSweep > 3600_000) {
    lastSweep = Date.now();
    await sweepInvitations().catch((e) => console.error("[sweepInvitations]", e));
  }
  const r = await createDraft({ productId, slug: String(slug).trim().toLowerCase() });
  if ("error" in r) return r;
  redirect(`/undangan/edit/${r.id}?k=${r.token}${isTier(tier) ? `&paket=${tier}` : ""}`);
}

export async function saveInvitation(id: string, token: string, content: unknown) {
  return saveContent(id, token, content);
}

export type InvitationCheckout = { ok: true; url: string } | { ok: false; message: string; errors?: Record<string, string> };

/** Bayar & Tayangkan: buat (atau pakai ulang) pesanan untuk undangan ini, lalu arahkan ke pembayaran. */
export async function checkoutInvitation(input: { id: string; token: string; tier: string; addonIds: string[]; name: string; email: string; whatsapp: string }): Promise<InvitationCheckout> {
  const lang = await getLang();
  const t = dict[lang].cart;
  const limit = rateLimit(`checkout:${await getClientIp()}`, 10, 10 * 60_000);
  if (!limit.ok) return { ok: false, message: t.tooMany.replace("{m}", String(Math.ceil(limit.retryAfter / 60))) };
  const parsed = buyerSchema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= (t as Record<string, string>)[i.message] ?? i.message;
    return { ok: false, message: t.invalid, errors };
  }
  const manual = !onlinePayEnabled();
  if (!isTier(input.tier)) return { ok: false, message: "Pilih paket." };
  const addonIds = Array.isArray(input.addonIds) ? input.addonIds.filter((a): a is string => typeof a === "string").slice(0, 20) : [];
  const r = await createInvitationOrder({ id: input.id, token: input.token, tier: input.tier, addonIds, buyer: parsed.data, lang, manual, customerId: (await getCustomer())?.id });
  if ("error" in r) return { ok: false, message: r.error ?? dict[lang].common.error };
  const orderUrl = orderUrlOf(r.order);
  if (r.existing || manual || !r.items) return { ok: true, url: orderUrl };
  const pay = await startPayment(r.order, r.items);
  return pay ? { ok: true, url: pay.url } : { ok: false, message: dict[lang].common.error };
}

/** Dari halaman pesanan (pemegang token pesanan): buat tautan edit baru lalu buka editor. Tautan lama tak berlaku. */
export async function issueEditLink(code: string, orderToken: string, itemId: string): Promise<{ error: string }> {
  const order = await verifyOrderAccess(code, orderToken);
  const item = order?.items.find((i) => i.id === itemId);
  if (!order || order.status !== "PAID" || !item?.invitationId) return { error: "Tautan pesanan tidak valid." };
  const inv = await prisma.invitation.findUnique({ where: { id: item.invitationId }, select: { id: true } });
  if (!inv) return { error: "Undangan tidak ditemukan." };
  const token = await rotateToken(inv.id);
  redirect(`/undangan/edit/${inv.id}?k=${token}`);
}

export async function toggleWish(id: string, token: string, wishId: string, hidden: boolean) {
  const ok = await setWishHidden(id, token, wishId, hidden);
  if (ok) {
    const inv = await prisma.invitation.findUnique({ where: { id }, select: { slug: true } });
    if (inv) revalidatePath(`/u/${inv.slug}`);
  }
  return ok;
}
