"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart";
import { cartKey, type Variant } from "@/lib/cart-key";
import { formatRupiah, type Dict } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** Pilihan varian (bila ada harga custom) + tombol beli. */
export function AddToCart({ id, price, customPrice, t }: { id: string; price: number; customPrice: number | null; t: Dict["shop"] }) {
  const cart = useCart();
  const router = useRouter();
  const [variant, setVariant] = useState<Variant>("TEMPLATE");
  const key = cartKey(id, variant);
  const inCart = cart.has(key);
  const options = [
    { v: "TEMPLATE" as const, label: t.variantTemplate, price },
    ...(customPrice != null ? [{ v: "CUSTOM" as const, label: t.variantCustom, price: customPrice }] : []),
  ];
  return (
    <div>
      {options.length > 1 ? (
        <fieldset>
          <legend className="sr-only">{t.variantTemplate} / {t.variantCustom}</legend>
          <div className="grid grid-cols-2 gap-3">
            {options.map((o) => (
              <label
                key={o.v}
                className={cn(
                  "cursor-pointer rounded-xl border p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-accent/40",
                  variant === o.v ? "border-accent bg-accent/10" : "border-white/10 hover:border-white/25",
                )}
              >
                <input type="radio" name="variant" value={o.v} checked={variant === o.v} onChange={() => setVariant(o.v)} className="sr-only" />
                <span className="block text-sm text-slate-300">{o.label}</span>
                <span className="mt-1 block text-xl font-bold text-crisp">{formatRupiah(o.price)}</span>
              </label>
            ))}
          </div>
          <p className="mt-3 text-xs leading-relaxed text-slate-500">{t.variantHint}</p>
        </fieldset>
      ) : (
        <p className="text-3xl font-bold">{formatRupiah(price)}</p>
      )}
      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => {
            cart.add(key);
            router.push("/cart");
          }}
          className="btn-primary px-6 py-3"
        >
          {t.buyNow}
        </button>
        <button type="button" aria-pressed={inCart} onClick={() => (inCart ? cart.remove(key) : cart.add(key))} className="btn-ghost px-5 py-3">
          {inCart ? <Check size={16} /> : <ShoppingBag size={16} />} {inCart ? t.inCart : t.addToCart}
        </button>
      </div>
    </div>
  );
}
