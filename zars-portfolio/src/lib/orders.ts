import { randomBytes } from "node:crypto";
import { getStatus, mapMidtransStatus, midtransServerKey, verifySignature, type StatusResponse } from "./midtrans";
import { prisma } from "./prisma";

export class NotifyError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const newAccessToken = () => randomBytes(32).toString("hex");

type Deps = { serverKey: () => string; getStatus: (code: string) => Promise<StatusResponse> };
const defaultDeps: Deps = { serverKey: midtransServerKey, getStatus };

/**
 * Proses notifikasi Midtrans. Signature wajib valid (403 bila tidak); status diambil ulang dari Status API;
 * nominal harus sama dengan Order.total; pesanan yang sudah PAID tidak pernah diubah lagi.
 */
export async function applyNotification(payload: Record<string, unknown>, deps: Deps = defaultDeps): Promise<"ok" | "ignored"> {
  if (!verifySignature(payload, deps.serverKey())) throw new NotifyError(403, "Signature tidak valid");
  const code = String(payload.order_id);
  const order = await prisma.order.findUnique({ where: { code } });
  if (!order) return "ignored";
  if (order.status === "PAID") return "ok";

  const st = await deps.getStatus(code);
  if (st.order_id !== code || !st.transaction_status) return "ignored";
  if (Math.round(Number(st.gross_amount)) !== order.total) return "ignored";
  const status = mapMidtransStatus({ transaction_status: st.transaction_status, fraud_status: st.fraud_status });

  // where status != PAID: dua notifikasi bersamaan tak bisa menimpa paidAt.
  await prisma.order.updateMany({
    where: { id: order.id, status: { not: "PAID" } },
    data: { status, paymentType: st.payment_type ?? order.paymentType, ...(status === "PAID" ? { paidAt: new Date() } : {}) },
  });
  return "ok";
}
