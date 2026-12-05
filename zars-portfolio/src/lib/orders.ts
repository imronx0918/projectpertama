import { randomBytes, timingSafeEqual } from "node:crypto";
import { getStatus, mapMidtransStatus, midtransServerKey, verifySignature, type StatusResponse } from "./midtrans";
import { formatRupiah } from "./i18n";
import { adminUrl, notifyAdmin } from "./telegram";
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

  return pullStatus(order, deps.getStatus);
}

/** Tarik status dari Midtrans untuk pesanan (tombol "Cek status"); tanpa signature karena sumbernya API resmi. */
export async function syncOrderStatus(code: string, deps: Pick<Deps, "getStatus"> = defaultDeps): Promise<"ok" | "ignored"> {
  const order = await prisma.order.findUnique({ where: { code } });
  if (!order) return "ignored";
  if (order.status === "PAID") return "ok";
  return pullStatus(order, deps.getStatus);
}

async function pullStatus(order: { id: string; code: string; total: number; paymentType: string | null }, get: Deps["getStatus"]) {
  const st = await get(order.code);
  if (st.order_id !== order.code || !st.transaction_status) return "ignored";
  if (Math.round(Number(st.gross_amount)) !== order.total) return "ignored";
  const status = mapMidtransStatus({ transaction_status: st.transaction_status, fraud_status: st.fraud_status });

  // where status != PAID: dua notifikasi bersamaan tak bisa menimpa paidAt.
  const { count } = await prisma.order.updateMany({
    where: { id: order.id, status: { not: "PAID" } },
    data: { status, paymentType: st.payment_type ?? order.paymentType, ...(status === "PAID" ? { paidAt: new Date() } : {}) },
  });
  if (count && status === "PAID") void notifyAdmin(`✅ Lunas via Midtrans: ${order.code} (${formatRupiah(order.total)}, ${st.payment_type ?? "-"})\n${adminUrl("/orders")}`);
  return "ok" as const;
}

/**
 * Admin menandai lunas pesanan transfer manual. Hanya PENDING (atomik: dua klik tak menimpa paidAt);
 * selain itu "not_pending".
 */
export async function markOrderPaidManual(orderId: string, note: string): Promise<"ok" | "not_pending"> {
  const order = await prisma.order.findUnique({ where: { id: orderId }, select: { adminNote: true } });
  const line = `Lunas manual ${new Date().toISOString().slice(0, 10)}${note.trim() ? `: ${note.trim().slice(0, 500)}` : ""}`;
  const { count } = await prisma.order.updateMany({
    where: { id: orderId, status: "PENDING" },
    data: { status: "PAID", paidAt: new Date(), paymentType: "manual", adminNote: [order?.adminNote, line].filter(Boolean).join("\n") },
  });
  return count ? "ok" : "not_pending";
}

/** Pesanan bila token akses cocok (pembanding waktu-konstan), selain itu null. */
export async function verifyOrderAccess(code: string, token: string) {
  if (!code || !token || code.length > 40 || token.length > 128) return null;
  const order = await prisma.order.findUnique({ where: { code }, include: { items: true } });
  if (!order) return null;
  const a = Buffer.from(order.accessToken);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b) ? order : null;
}
