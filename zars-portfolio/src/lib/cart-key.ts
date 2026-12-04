// Tanpa impor Node: dipakai juga di komponen klien (keranjang).
export type Variant = "TEMPLATE" | "CUSTOM";

/** Kunci keranjang: `id` (Template) atau `id:custom`. */
export const cartKey = (productId: string, variant: Variant) => (variant === "CUSTOM" ? `${productId}:custom` : productId);

/** Kebalikan cartKey; id polos dari keranjang lama = Template. */
export function parseCartKey(key: string): { productId: string; variant: Variant } {
  const [productId = "", suffix] = key.split(":");
  return { productId, variant: suffix === "custom" ? "CUSTOM" : "TEMPLATE" };
}
