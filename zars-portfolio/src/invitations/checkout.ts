import { prisma } from "@/lib/prisma";
import { createOrderRecord, type Buyer } from "@/lib/place-order";
import { findEditable } from "./service";

export { buyerSchema } from "@/lib/place-order";

type Args = { id: string; token: string; variant: "TEMPLATE" | "CUSTOM"; buyer: Buyer; lang: string; manual: boolean };

/**
 * Pesanan untuk satu undangan. Harga dari DB sesuai varian; satu undangan hanya punya satu pesanan
 * PENDING (klik bayar berulang mengembalikan pesanan yang sama).
 */
export async function createInvitationOrder({ id, token, variant, buyer, lang, manual }: Args) {
  const inv = await findEditable(id, token);
  if (!inv) return { error: "Tautan edit tidak valid." } as const;
  if (inv.state !== "DRAFT") return { error: "Undangan ini sudah dibayar." } as const;

  const pending = await prisma.orderItem.findFirst({ where: { invitationId: inv.id, order: { status: "PENDING" } }, select: { order: true } });
  if (pending) return { order: pending.order, existing: true } as const;

  const p = inv.productId ? await prisma.product.findUnique({ where: { id: inv.productId } }) : null;
  const price = variant === "CUSTOM" ? p?.customPrice : p?.price;
  if (!p || !p.isActive || p.type !== "INVITATION" || price == null) return { error: "Produk undangan tidak tersedia." } as const;

  const item = {
    productId: p.id, type: "INVITATION", variant, price, invitationId: inv.id,
    title: variant === "CUSTOM" ? `${p.title} (Custom)` : p.title,
    workStatus: variant === "CUSTOM" ? "WAITING_BRIEF" : null,
  };
  const order = await createOrderRecord({ items: [item], buyer, lang, manual });
  return { order, existing: false as const, items: [item] };
}
