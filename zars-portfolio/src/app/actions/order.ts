"use server";

import { syncOrderStatus, verifyOrderAccess } from "@/lib/orders";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

/** Tombol "Cek status": tarik status terbaru dari Midtrans (berguna bila notifikasi terlambat). */
export async function refreshOrder(code: string, token: string): Promise<{ status: string } | null> {
  if (!rateLimit(`refresh:${await getClientIp()}`, 20, 10 * 60 * 1000).ok) return null;
  const order = await verifyOrderAccess(code, token);
  if (!order) return null;
  if (order.status === "PENDING" && order.paymentMethod !== "MANUAL" && process.env.MIDTRANS_SERVER_KEY) {
    try {
      await syncOrderStatus(code);
    } catch (error) {
      console.error("[refreshOrder]", (error as Error).message);
    }
  }
  return { status: (await verifyOrderAccess(code, token))?.status ?? order.status };
}
