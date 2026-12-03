"use client";

import { Check, ShoppingBag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart";
import type { Dict } from "@/lib/i18n";

export function AddToCart({ id, t }: { id: string; t: Dict["shop"] }) {
  const cart = useCart();
  const router = useRouter();
  const inCart = cart.has(id);
  return (
    <div className="flex flex-wrap gap-3">
      <button
        type="button"
        onClick={() => {
          cart.add(id);
          router.push("/cart");
        }}
        className="btn-primary px-6 py-3"
      >
        {t.buyNow}
      </button>
      <button type="button" aria-pressed={inCart} onClick={() => (inCart ? cart.remove(id) : cart.add(id))} className="btn-ghost px-5 py-3">
        {inCart ? <Check size={16} /> : <ShoppingBag size={16} />} {inCart ? t.inCart : t.addToCart}
      </button>
    </div>
  );
}
