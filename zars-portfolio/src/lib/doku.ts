import { createHash, createHmac, randomUUID } from "node:crypto";
import type { OrderStatus, PayUrls } from "./ipaymu";

// Acuan: koleksi Postman & plugin WooCommerce resmi (github.com/PTNUSASATUINTIARTHA-DOKU): Checkout + Check Status, tanda tangan non-SNAP.
export const dokuProduction = () => process.env.DOKU_PRODUCTION === "true";
export const dokuEnabled = () => Boolean(process.env.DOKU_CLIENT_ID && process.env.DOKU_SECRET_KEY);
const base = () => (dokuProduction() ? "https://api.doku.com" : "https://api-sandbox.doku.com");

type SignParts = { clientId: string; requestId: string; timestamp: string; target: string; body?: string };

/** "HMACSHA256=" + base64(HMAC-SHA256(secret, komponen per baris)). Baris Digest hanya bila ada isi. */
export function dokuSignature({ clientId, requestId, timestamp, target, body }: SignParts, secret: string) {
  const lines = [`Client-Id:${clientId}`, `Request-Id:${requestId}`, `Request-Timestamp:${timestamp}`, `Request-Target:${target}`];
  if (body !== undefined) lines.push(`Digest:${createHash("sha256").update(body).digest("base64")}`);
  return `HMACSHA256=${createHmac("sha256", secret).update(lines.join("\n")).digest("base64")}`;
}

async function call(target: string, payload?: unknown): Promise<{ status: number; json: Record<string, unknown> }> {
  const clientId = process.env.DOKU_CLIENT_ID;
  const secret = process.env.DOKU_SECRET_KEY;
  if (!clientId || !secret) throw new Error("DOKU_CLIENT_ID / DOKU_SECRET_KEY belum di-set.");
  const body = payload === undefined ? undefined : JSON.stringify(payload); // string yang sama untuk digest & dikirim
  const requestId = randomUUID();
  const timestamp = `${new Date().toISOString().slice(0, 19)}Z`;
  const res = await fetch(base() + target, {
    method: body === undefined ? "GET" : "POST",
    headers: {
      ...(body !== undefined && { "Content-Type": "application/json" }),
      "Client-Id": clientId,
      "Request-Id": requestId,
      "Request-Timestamp": timestamp,
      Signature: dokuSignature({ clientId, requestId, timestamp, target, body }, secret),
    },
    body,
    signal: AbortSignal.timeout(15000),
    cache: "no-store",
  });
  return { status: res.status, json: (await res.json().catch(() => ({}))) as Record<string, unknown> };
}

const failure = (target: string, r: Awaited<ReturnType<typeof call>>) => new Error(`DOKU ${target} ${r.status}: ${JSON.stringify(r.json.error ?? r.json.message ?? "tanpa pesan").slice(0, 300)}`);

type PayOrder = { code: string; buyerName: string; buyerEmail: string; buyerWhatsapp: string };
type PayItem = { title: string; price: number };
/** DOKU menolak sebagian simbol (mis. "&", "(", "—") di teks bebas. */
const plain = (s: string, max: number) => s.replace(/&/g, " dan ").replace(/[^A-Za-z0-9 .,\-/+=_:'@%]/g, " ").replace(/\s+/g, " ").trim().slice(0, max);

/** Body Checkout; dipisah agar bisa diuji tanpa jaringan. */
export function checkoutBody(order: PayOrder, items: PayItem[], urls: Omit<PayUrls, "notifyUrl">) {
  const digits = order.buyerWhatsapp.replace(/\D/g, "");
  return {
    order: {
      amount: items.reduce((n, i) => n + i.price, 0),
      invoice_number: order.code,
      currency: "IDR",
      callback_url: urls.returnUrl,
      callback_url_cancel: urls.cancelUrl,
      auto_redirect: true,
      line_items: items.map((i) => ({ name: plain(i.title, 100) || "Produk", price: i.price, quantity: 1 })),
    },
    payment: { payment_due_date: 24 * 60 }, // menit
    customer: { name: plain(order.buyerName, 80) || "Pembeli", email: order.buyerEmail, phone: digits.replace(/^0/, "62"), country: "ID" },
  };
}

/** Buat halaman bayar; pembeli diarahkan ke `url`. */
export async function createCheckout(order: PayOrder, items: PayItem[], urls: Omit<PayUrls, "notifyUrl">): Promise<{ sessionId: string; url: string }> {
  const target = "/checkout/v1/payment";
  const r = await call(target, checkoutBody(order, items, urls));
  const pay = (r.json.response as { payment?: { url?: string; token_id?: string } } | undefined)?.payment;
  if (r.status !== 200 || !pay?.url?.startsWith("https://")) throw failure(target, r);
  return { sessionId: pay.token_id ?? order.code, url: pay.url };
}

export type DokuStatus = { order?: { invoice_number?: string; amount?: number | string; status?: string }; transaction?: { status?: string }; channel?: { id?: string } };

/** Status langsung dari DOKU (sumber kebenaran). null = belum ada transaksi untuk pesanan ini. */
export async function checkDoku(code: string): Promise<DokuStatus | null> {
  const target = `/orders/v1/status/${encodeURIComponent(code)}`;
  const r = await call(target);
  if (r.status === 404) return null;
  if (r.status !== 200) throw failure(target, r);
  return r.json as DokuStatus;
}

/** FAILED tetap PENDING: pembeli masih boleh mencoba cara bayar lain di halaman yang sama sampai kedaluwarsa. */
export function mapDokuStatus(d: DokuStatus): OrderStatus {
  const trx = d.transaction?.status?.toUpperCase();
  if (trx === "SUCCESS") return "PAID";
  if (trx === "EXPIRED" || d.order?.status?.toUpperCase() === "ORDER_EXPIRED") return "EXPIRED";
  return "PENDING";
}
