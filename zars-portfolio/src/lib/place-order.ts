import { z } from "zod";
import { createCheckout } from "./doku";
import { activeGateway, GATEWAY_LABEL } from "./gateway";
import { createPayment } from "./ipaymu";
import { newOrderCode, type DraftItem } from "./order-utils";
import { newAccessToken } from "./orders";
import { newOrderText, notifyAdmin } from "./telegram";
import { prisma } from "./prisma";

/** Data pembeli; pesan galat = kunci dict[lang].cart. */
export const buyerSchema = z.object({
  name: z.string().trim().min(2, "nameMin").max(80),
  email: z.email("emailInvalid").max(120),
  whatsapp: z.string().trim().regex(/^\+?[0-9][0-9\s-]{7,18}$/, "waInvalid"),
});
export type Buyer = z.infer<typeof buyerSchema>;

export type OrderItemInput = Omit<DraftItem, "variant"> & { variant: string; invitationId?: string | null; workStatus?: string | null; addons?: string; activeDays?: number | null };

/** Buat Order + item (harga snapshot). Kode pesanan acak; ulangi bila bentrok. */
export async function createOrderRecord({ items, buyer, lang, manual, customerId = null }: { items: OrderItemInput[]; buyer: Buyer; lang: string; manual: boolean; customerId?: string | null }) {
  const total = items.reduce((n, i) => n + i.price, 0);
  const accessToken = newAccessToken();
  let last: unknown;
  for (let attempt = 0; attempt < 4; attempt++) {
    try {
      const order = await prisma.order.create({
        data: {
          code: newOrderCode(new Date()), total, buyerName: buyer.name, buyerEmail: buyer.email, buyerWhatsapp: buyer.whatsapp, lang, accessToken, customerId,
          paymentMethod: (!manual && activeGateway()) || "MANUAL",
          items: { create: items.map((i) => ({ ...i, workStatus: i.workStatus !== undefined ? i.workStatus : i.type === "SERVICE" ? "WAITING_BRIEF" : null })) },
        },
      });
      void notifyAdmin(newOrderText(order, items));
      return order;
    } catch (error) {
      last = error; // kode bentrok (unik) — coba kode lain
    }
  }
  throw last;
}

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "https://zars.my.id").replace(/\/$/, "");
export const orderUrlOf = (o: { code: string; accessToken: string }) => `/order/${o.code}?t=${o.accessToken}`;

/** Buat halaman bayar di gerbang pesanan ini; bila gagal pesanan ditandai FAILED dan null dikembalikan. */
export async function startPayment(order: { id: string; code: string; paymentMethod: string; buyerName: string; buyerEmail: string; buyerWhatsapp: string; accessToken: string }, items: OrderItemInput[]) {
  const back = siteUrl() + orderUrlOf(order);
  try {
    const lines = items.map((i) => ({ title: i.title, price: i.price, description: i.variant === "TEMPLATE" ? i.title : `${i.title} (${i.variant.toLowerCase()})` }));
    const urls = { returnUrl: back, cancelUrl: back };
    const pay = order.paymentMethod === "DOKU" ? await createCheckout(order, lines, urls) : await createPayment(order, lines, { ...urls, notifyUrl: `${siteUrl()}/api/ipaymu/notify` });
    await prisma.order.update({ where: { id: order.id }, data: { paymentUrl: pay.url, paymentSession: pay.sessionId } });
    return pay;
  } catch (error) {
    console.error(`[checkout] ${order.paymentMethod} gagal:`, (error as Error).message);
    await prisma.order.update({ where: { id: order.id }, data: { status: "FAILED", adminNote: `Gagal membuat transaksi ${GATEWAY_LABEL[order.paymentMethod]}` } });
    return null;
  }
}
