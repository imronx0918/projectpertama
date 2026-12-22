"use server";

import { syncOrderStatus, verifyOrderAccess } from "@/lib/orders";
import { onlinePayEnabled } from "@/lib/gateway";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

/** Tombol "Cek status" & kembali dari halaman bayar: tarik status terbaru (berguna bila callback terlambat). */
export async function refreshOrder(code: string, token: string, trxId?: string | null): Promise<{ status: string } | null> {
  if (!rateLimit(`refresh:${await getClientIp()}`, 20, 10 * 60 * 1000).ok) return null;
  const order = await verifyOrderAccess(code, token);
  if (!order) return null;
  if (order.status === "PENDING" && order.paymentMethod !== "MANUAL" && onlinePayEnabled()) {
    try {
      await syncOrderStatus(code, trxId);
    } catch (error) {
      console.error("[refreshOrder]", (error as Error).message);
    }
  }
  return { status: (await verifyOrderAccess(code, token))?.status ?? order.status };
}
