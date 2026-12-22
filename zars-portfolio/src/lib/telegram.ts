// Pemberitahuan ke pemilik lewat bot Telegram (TELEGRAM_BOT_TOKEN + TELEGRAM_CHAT_ID di .env; kosong = nonaktif).
import { formatRupiah } from "./i18n";

const base = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "https://zars.my.id").replace(/\/$/, "");

/** Kirim teks polos ke Telegram. Tidak pernah melempar galat dan tidak ditunggu pemanggil: gagal kirim tak boleh menggagalkan pesanan. */
export function notifyAdmin(text: string): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chatId) return Promise.resolve();
  return fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ chat_id: chatId, text: text.slice(0, 4000), disable_web_page_preview: true }),
    signal: AbortSignal.timeout(8000),
  })
    .then((r) => {
      if (!r.ok) console.error("[notify] Telegram", r.status);
    })
    .catch((e) => console.error("[notify]", (e as Error).message));
}

export const adminUrl = (path: string) => `${base()}/admin${path}`;

/** items: judul + snapshot add-on (JSON) tiap item; add-on ditulis agar pekerjaan manual (Kilat, domain) tak terlewat. */
export function newOrderText(o: { code: string; total: number; buyerName: string; buyerWhatsapp: string; paymentMethod: string }, items: { title: string; addons?: string }[]) {
  return [
    `🛒 Pesanan baru ${o.code}`,
    ...items.flatMap((i) => [`• ${i.title}`, ...addonList(i.addons).map((a) => `   + ${a.name} (${formatRupiah(a.price)})`)]),
    `Total: ${formatRupiah(o.total)}`,
    `Pembeli: ${o.buyerName} (${o.buyerWhatsapp})`,
    o.paymentMethod === "MANUAL" ? "Bayar: transfer manual — cek mutasi lalu tandai lunas." : `Bayar: ${o.paymentMethod === "DOKU" ? "DOKU" : "iPaymu"} (menunggu pembayaran).`,
    adminUrl("/orders"),
  ].join("\n");
}

function addonList(json?: string): { name: string; price: number }[] {
  try {
    const list = JSON.parse(json || "[]") as { name?: unknown; price?: unknown }[];
    return Array.isArray(list) ? list.map((a) => ({ name: String(a?.name ?? ""), price: Number(a?.price ?? 0) })) : [];
  } catch {
    return [];
  }
}
