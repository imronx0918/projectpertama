import { createHash, timingSafeEqual } from "node:crypto";

export type OrderStatus = "PAID" | "PENDING" | "EXPIRED" | "FAILED";

export const isProduction = () => process.env.MIDTRANS_IS_PRODUCTION === "true";
const appBase = () => (isProduction() ? "https://app.midtrans.com" : "https://app.sandbox.midtrans.com");
const apiBase = () => (isProduction() ? "https://api.midtrans.com" : "https://api.sandbox.midtrans.com");
export const snapScriptUrl = () => `${appBase()}/snap/snap.js`;

function serverKey() {
  const k = process.env.MIDTRANS_SERVER_KEY;
  if (!k) throw new Error("MIDTRANS_SERVER_KEY belum di-set.");
  return k;
}

export function midtransSignature(orderId: string, statusCode: string, grossAmount: string, key: string) {
  return createHash("sha512").update(orderId + statusCode + grossAmount + key).digest("hex");
}

export function verifySignature(
  p: { order_id?: unknown; status_code?: unknown; gross_amount?: unknown; signature_key?: unknown },
  key: string,
) {
  if (typeof p.signature_key !== "string" || typeof p.order_id !== "string" || typeof p.status_code !== "string" || typeof p.gross_amount !== "string") return false;
  const want = Buffer.from(midtransSignature(p.order_id, p.status_code, p.gross_amount, key));
  const got = Buffer.from(p.signature_key);
  return got.length === want.length && timingSafeEqual(got, want);
}

export function mapMidtransStatus(s: { transaction_status: string; fraud_status?: string }): OrderStatus {
  switch (s.transaction_status) {
    case "settlement":
      return "PAID";
    case "capture":
      return s.fraud_status === "accept" ? "PAID" : "PENDING";
    case "expire":
      return "EXPIRED";
    case "cancel":
    case "deny":
    case "failure":
      return "FAILED";
    default:
      return "PENDING";
  }
}

const auth = () => "Basic " + Buffer.from(serverKey() + ":").toString("base64");

type SnapOrder = { code: string; total: number; buyerName: string; buyerEmail: string; buyerWhatsapp: string };
type SnapItem = { id: string; price: number; title: string };

/** Buat transaksi Snap; `finishUrl` = halaman pesanan (dengan token akses). */
export async function createSnap(order: SnapOrder, items: SnapItem[], finishUrl: string): Promise<{ token: string; redirect_url: string }> {
  const res = await fetch(`${appBase()}/snap/v1/transactions`, {
    method: "POST",
    headers: { Authorization: auth(), "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      transaction_details: { order_id: order.code, gross_amount: order.total },
      item_details: items.map((i) => ({ id: i.id.slice(0, 50), price: i.price, quantity: 1, name: i.title.slice(0, 50) })),
      customer_details: { first_name: order.buyerName.slice(0, 50), email: order.buyerEmail, phone: order.buyerWhatsapp },
      callbacks: { finish: finishUrl },
      expiry: { unit: "hours", duration: 24 },
    }),
    signal: AbortSignal.timeout(15000),
  });
  const json = (await res.json().catch(() => ({}))) as { token?: string; redirect_url?: string; error_messages?: string[] };
  if (!res.ok || !json.token || !json.redirect_url) throw new Error(`Midtrans Snap ${res.status}: ${json.error_messages?.join("; ") ?? "tanpa token"}`);
  return { token: json.token, redirect_url: json.redirect_url };
}

export type StatusResponse = { status_code?: string; transaction_status?: string; fraud_status?: string; gross_amount?: string; payment_type?: string; order_id?: string };

/** Status transaksi langsung dari Midtrans (sumber kebenaran, bukan isi notifikasi). */
export async function getStatus(code: string): Promise<StatusResponse> {
  const res = await fetch(`${apiBase()}/v2/${encodeURIComponent(code)}/status`, {
    headers: { Authorization: auth(), Accept: "application/json" },
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  return (await res.json().catch(() => ({}))) as StatusResponse;
}

export const midtransServerKey = serverKey;
