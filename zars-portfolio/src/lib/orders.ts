import { randomBytes, timingSafeEqual } from "node:crypto";
import { checkDoku, mapDokuStatus, type DokuStatus } from "./doku";
import { checkTransaction, mapIpaymuStatus, type IpaymuTransaction, type OrderStatus } from "./ipaymu";
import { formatRupiah } from "./i18n";
import { adminUrl, notifyAdmin } from "./telegram";
import { prisma } from "./prisma";

export class NotifyError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

export const newAccessToken = () => randomBytes(32).toString("hex");

type Deps = { check: (transactionId: string) => Promise<IpaymuTransaction>; checkDoku?: (code: string) => Promise<DokuStatus | null> };
const defaultDeps: Deps = { check: checkTransaction, checkDoku };
const trxIdOf = (v: unknown) => (typeof v === "string" || typeof v === "number") && /^\d{1,20}$/.test(String(v)) ? String(v) : null;

/**
 * Callback iPaymu. Isinya tidak dipercaya (tanpa cek X-Signature): hanya trx_id & reference_id yang dipakai,
 * status diambil ulang dari Check Transaction dan harus cocok SessionId + nominal pesanan. PAID tak pernah berubah.
 */
export async function applyNotification(payload: Record<string, unknown>, deps: Deps = defaultDeps): Promise<"ok" | "ignored"> {
  const trxId = trxIdOf(payload.trx_id);
  const code = typeof payload.reference_id === "string" ? payload.reference_id : null;
  if (!trxId || !code) throw new NotifyError(400, "trx_id / reference_id tidak ada");
  const order = await prisma.order.findUnique({ where: { code } });
  if (!order) return "ignored";
  if (order.status === "PAID") return "ok";
  return pullStatus(order, trxId, deps.check);
}

/** Pemberitahuan DOKU: hanya nomor pesanan yang dipakai, sisanya diambil ulang dari Check Status. */
export async function applyDokuNotification(payload: unknown, deps: Deps = defaultDeps): Promise<"ok" | "ignored"> {
  const code = (payload as { order?: { invoice_number?: unknown } } | null)?.order?.invoice_number;
  if (typeof code !== "string" || !code) throw new NotifyError(400, "order.invoice_number tidak ada");
  const order = await prisma.order.findUnique({ where: { code } });
  if (!order || order.paymentMethod !== "DOKU") return "ignored";
  if (order.status === "PAID") return "ok";
  return pullDoku(order, deps.checkDoku ?? checkDoku);
}

/** Tombol "Cek status" / kembali dari halaman bayar. `trxId` dari URL kembali hanya dipakai bila belum ada; tetap diverifikasi. */
export async function syncOrderStatus(code: string, trxId?: string | null, deps: Deps = defaultDeps): Promise<"ok" | "ignored"> {
  const order = await prisma.order.findUnique({ where: { code } });
  if (!order) return "ignored";
  if (order.status === "PAID") return "ok";
  if (order.paymentMethod === "DOKU") return pullDoku(order, deps.checkDoku ?? checkDoku);
  const id = order.gatewayTrxId ?? trxIdOf(trxId);
  if (!id) return "ignored";
  return pullStatus(order, id, deps.check);
}

type PullOrder = { id: string; code: string; total: number; paymentType: string | null; paymentSession: string | null };

async function pullDoku(order: PullOrder, check: NonNullable<Deps["checkDoku"]>) {
  const d = await check(order.code);
  if (!d || d.order?.invoice_number !== order.code) return "ignored";
  return settle(order, "DOKU", mapDokuStatus(d), Number(d.order.amount), d.channel?.id);
}

async function pullStatus(order: PullOrder, trxId: string, check: Deps["check"]) {
  const d = await check(trxId);
  // Transaksi lain (milik pesanan lain / pihak lain) tidak boleh melunasi pesanan ini.
  if (!order.paymentSession || String(d.SessionId ?? "").toLowerCase() !== order.paymentSession.toLowerCase()) return "ignored";
  return settle(order, "iPaymu", mapIpaymuStatus(Number(d.Status)), Number(d.Amount), d.TypeDesc, trxId);
}

/** Terapkan status yang sudah diverifikasi ke gerbang; nominal harus sama persis. */
async function settle(order: PullOrder, via: string, status: OrderStatus, amount: number, type?: string, trxId?: string) {
  if (Math.round(amount) !== order.total) {
    if (status === "PAID") void notifyAdmin(`⚠️ ${via} ${order.code}: nominal ${amount} ≠ ${formatRupiah(order.total)}, tidak ditandai lunas — cek manual.\n${adminUrl("/orders")}`);
    return "ignored";
  }

  // where status != PAID: dua callback bersamaan tak bisa menimpa paidAt.
  const { count } = await prisma.order.updateMany({
    where: { id: order.id, status: { not: "PAID" } },
    data: { status, ...(trxId ? { gatewayTrxId: trxId } : {}), paymentType: type ?? order.paymentType, ...(status === "PAID" ? { paidAt: new Date() } : {}) },
  });
  if (count && status === "PAID") void notifyAdmin(`✅ Lunas via ${via}: ${order.code} (${formatRupiah(order.total)}, ${type ?? "-"})\n${adminUrl("/orders")}`);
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
