import { randomInt } from "node:crypto";

type ProductLike = { id: string; price: number; isActive: boolean; type: string; title: string; customPrice: number | null };
export type Variant = "TEMPLATE" | "CUSTOM";
export type DraftItem = { productId: string; type: string; title: string; price: number; variant: Variant };

/** Kunci keranjang: `id` (Template) atau `id:custom`. */
export const cartKey = (productId: string, variant: Variant) => (variant === "CUSTOM" ? `${productId}:custom` : productId);

/** Kebalikan cartKey; id polos dari keranjang lama = Template. */
export function parseCartKey(key: string): { productId: string; variant: Variant } {
  const [productId = "", suffix] = key.split(":");
  return { productId, variant: suffix === "custom" ? "CUSTOM" : "TEMPLATE" };
}

/** Susun item pesanan dari kunci keranjang: dedupe per kunci, buang produk nonaktif/tak dikenal/varian tak tersedia, harga dari DB. */
export function buildOrderItems(keys: string[], products: readonly ProductLike[]) {
  const byId = new Map(products.map((p) => [p.id, p]));
  const items: DraftItem[] = [];
  const dropped: string[] = [];
  for (const key of new Set(keys)) {
    const { productId, variant } = parseCartKey(key);
    const p = byId.get(productId);
    const price = variant === "CUSTOM" ? p?.customPrice : p?.price;
    if (!p || !p.isActive || price == null) dropped.push(key);
    else items.push({ productId: p.id, type: p.type, title: variant === "CUSTOM" ? `${p.title} (Custom)` : p.title, price, variant });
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
