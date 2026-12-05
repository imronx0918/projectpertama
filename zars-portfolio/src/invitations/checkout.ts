import { prisma } from "@/lib/prisma";
import { createOrderRecord, type Buyer } from "@/lib/place-order";
import { quote, TIER_INFO, type Tier } from "./pricing";
import { findEditable } from "./service";

export { buyerSchema } from "@/lib/place-order";

type Args = { id: string; token: string; tier: Tier; addonIds: string[]; buyer: Buyer; lang: string; manual: boolean; customerId?: string | null };

/**
 * Pesanan untuk satu undangan. Harga paket & add-on dari DB (bukan dari klien); satu undangan hanya
 * punya satu pesanan PENDING (klik bayar berulang mengembalikan pesanan yang sama).
 * Terima Beres & Eksklusif menunggu brief (data diinput admin).
 */
export async function createInvitationOrder({ id, token, tier, addonIds, buyer, lang, manual, customerId }: Args) {
  const inv = await findEditable(id, token);
  if (!inv) return { error: "Tautan edit tidak valid." } as const;
  if (inv.state !== "DRAFT") return { error: "Undangan ini sudah dibayar." } as const;

  const pending = await prisma.orderItem.findFirst({ where: { invitationId: inv.id, order: { status: "PENDING" } }, select: { order: true } });
  if (pending) return { order: pending.order, existing: true } as const;

  const p = inv.productId ? await prisma.product.findUnique({ where: { id: inv.productId } }) : null;
  const addons = await prisma.addon.findMany({ where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true, price: true, forever: true } });
  const q = p ? quote(p, tier, addons, addonIds) : null;
  if (!p || !p.isActive || p.type !== "INVITATION" || !q) return { error: "Produk undangan tidak tersedia." } as const;

  const item = {
    productId: p.id, type: "INVITATION", variant: tier, price: q.price, invitationId: inv.id,
    title: `${p.title} — ${TIER_INFO[tier].name.id}`,
    workStatus: tier === "HEMAT" ? null : "WAITING_BRIEF",
    addons: JSON.stringify(q.addons),
    activeDays: q.days,
  };
  const order = await createOrderRecord({ items: [item], buyer, lang, manual, customerId });
  return { order, existing: false as const, items: [item] };
}
