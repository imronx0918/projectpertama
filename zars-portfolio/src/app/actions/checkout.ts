"use server";

import { z } from "zod";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import { buildOrderItems, parseCartKey } from "@/lib/order-utils";
import { getCustomer } from "@/lib/customer";
import { buyerSchema, createOrderRecord, orderUrlOf, startPayment } from "@/lib/place-order";
import { prisma } from "@/lib/prisma";
import { onlinePayEnabled } from "@/lib/gateway";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

const schema = buyerSchema.extend({ keys: z.array(z.string().max(48)).min(1).max(30) });

export type CheckoutResult =
  | { ok: true; manual?: false; paymentUrl: string; orderUrl: string }
  | { ok: true; manual: true; orderUrl: string }
  | { ok: false; message: string; errors?: Record<string, string>; dropped?: string[] };

export async function checkout(input: { keys: string[]; name: string; email: string; whatsapp: string }): Promise<CheckoutResult> {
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
  const { keys, name, email, whatsapp } = parsed.data;
  // Tanpa kunci DOKU/iPaymu: pesanan transfer manual, dikonfirmasi admin.
  const manual = !onlinePayEnabled();

  const products = await prisma.product.findMany({ where: { id: { in: keys.map((k) => parseCartKey(k).productId) } } });
  const { items, dropped } = buildOrderItems(keys, products);
  // Harga/ketersediaan berubah → jangan tagih jumlah yang belum dilihat pembeli.
  if (dropped.length || !items.length) return { ok: false, message: t.removed, dropped };

  const order = await createOrderRecord({ items, buyer: { name, email, whatsapp }, lang, manual, customerId: (await getCustomer())?.id });
  const orderUrl = orderUrlOf(order);
  if (manual) return { ok: true, manual: true, orderUrl };
  const pay = await startPayment(order, items);
  if (!pay) return { ok: false, message: dict[lang].common.error };
  return { ok: true, paymentUrl: pay.url, orderUrl };
}
