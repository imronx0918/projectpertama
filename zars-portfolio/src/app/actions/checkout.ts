"use server";

import { z } from "zod";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import { createSnap } from "@/lib/midtrans";
import { buildOrderItems, newOrderCode } from "@/lib/order-utils";
import { newAccessToken } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

const schema = z.object({
  ids: z.array(z.string().max(40)).min(1).max(30),
  name: z.string().trim().min(2, "nameMin").max(80),
  email: z.email("emailInvalid").max(120),
  whatsapp: z.string().trim().regex(/^\+?[0-9][0-9\s-]{7,18}$/, "waInvalid"),
});

export type CheckoutResult =
  | { ok: true; token: string; redirectUrl: string; orderUrl: string }
  | { ok: false; message: string; errors?: Record<string, string>; dropped?: string[] };

const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "https://zars.my.id").replace(/\/$/, "");

export async function checkout(input: { ids: string[]; name: string; email: string; whatsapp: string }): Promise<CheckoutResult> {
  const lang = await getLang();
  const t = dict[lang].cart;

  const limit = rateLimit(`checkout:${await getClientIp()}`, 10, 10 * 60 * 1000);
  if (!limit.ok) return { ok: false, message: t.tooMany.replace("{m}", String(Math.ceil(limit.retryAfter / 60))) };

  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const errors: Record<string, string> = {};
    for (const i of parsed.error.issues) errors[String(i.path[0])] ??= (t as Record<string, string>)[i.message] ?? i.message;
    return { ok: false, message: t.invalid, errors };
  }
  const { ids, name, email, whatsapp } = parsed.data;
  if (!process.env.MIDTRANS_SERVER_KEY) return { ok: false, message: t.unavailable };

  const products = await prisma.product.findMany({ where: { id: { in: ids } } });
  const { items, total, dropped } = buildOrderItems(ids, products);
  // Harga/ketersediaan berubah → jangan tagih jumlah yang belum dilihat pembeli.
  if (dropped.length || !items.length) return { ok: false, message: t.removed, dropped };

  const accessToken = newAccessToken();
  let order;
  for (let attempt = 0; ; attempt++) {
    try {
      order = await prisma.order.create({
        data: {
          code: newOrderCode(new Date()), total, buyerName: name, buyerEmail: email, buyerWhatsapp: whatsapp, lang, accessToken,
          items: { create: items.map((i) => ({ ...i, workStatus: i.type === "SERVICE" ? "WAITING_BRIEF" : null })) },
        },
      });
      break;
    } catch (error) {
      if (attempt >= 3) throw error; // kode bentrok (unik) — coba kode lain
    }
  }

  const orderUrl = `/order/${order.code}?t=${accessToken}`;
  try {
    const snap = await createSnap(order, items.map((i) => ({ id: i.productId, price: i.price, title: i.title })), siteUrl() + orderUrl);
    await prisma.order.update({ where: { id: order.id }, data: { midtransToken: snap.token } });
    return { ok: true, token: snap.token, redirectUrl: snap.redirect_url, orderUrl };
  } catch (error) {
    console.error("[checkout] Snap gagal:", (error as Error).message);
    await prisma.order.update({ where: { id: order.id }, data: { status: "FAILED", adminNote: "Gagal membuat transaksi Midtrans" } });
    return { ok: false, message: dict[lang].common.error };
  }
}
