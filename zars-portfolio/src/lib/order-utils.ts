import { randomInt } from "node:crypto";

type ProductLike = { id: string; price: number; isActive: boolean; type: string; title: string };
export type DraftItem = { productId: string; type: string; title: string; price: number };

/** Susun item pesanan dari id keranjang: dedupe, buang produk nonaktif/tak dikenal, harga dari DB. */
export function buildOrderItems(productIds: string[], products: readonly ProductLike[]) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const items: DraftItem[] = [];
  const dropped: string[] = [];
  for (const id of new Set(productIds)) {
    const p = byId.get(id);
    if (!p || !p.isActive) dropped.push(id);
    else items.push({ productId: p.id, type: p.type, title: p.title, price: p.price });
  }
  return { items, total: items.reduce((n, i) => n + i.price, 0), dropped };
}

const ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // tanpa 0/O/1/I agar mudah dibaca

/** Kode pesanan ZRS-YYMMDD-XXXX (tanggal WIB). */
export function newOrderCode(date: Date): string {
  const wib = new Date(date.getTime() + 7 * 3600_000).toISOString(); // UTC+7
  const ymd = wib.slice(2, 4) + wib.slice(5, 7) + wib.slice(8, 10);
  const rand = Array.from({ length: 4 }, () => ALPHABET[randomInt(ALPHABET.length)]).join("");
  return `ZRS-${ymd}-${rand}`;
}
