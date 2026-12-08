import { createHash, createHmac } from "node:crypto";

// Dokumentasi: https://docs.ipaymu.com/en/docs (signature, payment/redirect-payment, callback, transaction/check-transaction).
export type OrderStatus = "PAID" | "PENDING" | "EXPIRED" | "FAILED";

export const isProduction = () => process.env.IPAYMU_PRODUCTION === "true";
export const ipaymuEnabled = () => Boolean(process.env.IPAYMU_VA && process.env.IPAYMU_API_KEY);
const base = () => (isProduction() ? "https://my.ipaymu.com/api/v2" : "https://sandbox.ipaymu.com/api/v2");

/** HMAC-SHA256(kunci API) atas "METHOD:VA:sha256(body) hex kecil:APIKEY". */
export function ipaymuSignature(method: string, va: string, body: string, apiKey: string) {
  const bodyHash = createHash("sha256").update(body).digest("hex");
  return createHmac("sha256", apiKey).update(`${method}:${va}:${bodyHash}:${apiKey}`).digest("hex");
}

/** YYYYMMDDHHmmss dalam WIB. */
export function ipaymuTimestamp(d = new Date()) {
  return new Date(d.getTime() + 7 * 3600_000).toISOString().replace(/\D/g, "").slice(0, 14);
}

/** Kode status transaksi iPaymu → status pesanan. 6 = berhasil (belum settle), 7 = escrow: dana sudah dibayar. */
export function mapIpaymuStatus(code: number): OrderStatus {
  if (code === 1 || code === 6 || code === 7) return "PAID";
  if (code === -2) return "EXPIRED";
  if (code === 2 || code === 3 || code === 4 || code === 5) return "FAILED";
  return "PENDING";
}

async function post<T>(path: string, payload: unknown): Promise<T> {
  const va = process.env.IPAYMU_VA;
  const apiKey = process.env.IPAYMU_API_KEY;
  if (!va || !apiKey) throw new Error("IPAYMU_VA / IPAYMU_API_KEY belum di-set.");
  const body = JSON.stringify(payload); // string yang sama untuk hash & dikirim
  const res = await fetch(base() + path, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json", va, signature: ipaymuSignature("POST", va, body, apiKey), timestamp: ipaymuTimestamp() },
    body,
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as { Status?: number; Message?: string; Data?: T };
  if (!res.ok || json.Status !== 200 || !json.Data) throw new Error(`iPaymu ${path} ${res.status}: ${json.Message ?? "tanpa data"}`);
  return json.Data;
}

type PayOrder = { code: string; buyerName: string; buyerEmail: string; buyerWhatsapp: string };
type PayItem = { title: string; price: number; description: string };
export type PayUrls = { returnUrl: string; cancelUrl: string; notifyUrl: string };

/** Body Redirect Payment; dipisah agar bisa diuji tanpa jaringan. */
export function paymentBody(order: PayOrder, items: PayItem[], urls: PayUrls) {
  return {
    product: items.map((i) => i.title.slice(0, 100)),
    qty: items.map(() => 1),
    price: items.map((i) => i.price),
    description: items.map((i) => i.description.slice(0, 100)),
    ...urls,
    referenceId: order.code,
    buyerName: order.buyerName.slice(0, 80),
    buyerEmail: order.buyerEmail,
    buyerPhone: order.buyerWhatsapp.replace(/[^\d+]/g, ""),
    expired: 24,
  };
}

/** Buat sesi bayar; pembeli diarahkan ke `url`. */
export async function createPayment(order: PayOrder, items: PayItem[], urls: PayUrls): Promise<{ sessionId: string; url: string }> {
  const d = await post<{ SessionID?: string; Url?: string }>("/payment", paymentBody(order, items, urls));
  if (!d.SessionID || !d.Url) throw new Error("iPaymu /payment: SessionID/Url kosong");
  return { sessionId: d.SessionID, url: d.Url };
}

export type IpaymuTransaction = { TransactionId?: number; SessionId?: string; ReferenceId?: string | null; Amount?: number | string; Status?: number | string; TypeDesc?: string };

/** Status transaksi langsung dari iPaymu (sumber kebenaran, bukan isi callback). */
export const checkTransaction = (transactionId: string) => post<IpaymuTransaction>("/transaction", { transactionId });
