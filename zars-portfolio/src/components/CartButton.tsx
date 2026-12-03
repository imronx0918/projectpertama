"use client";

import { ShoppingBag } from "lucide-react";
import Link from "next/link";
import { useCart } from "@/lib/cart";

export function CartButton({ label }: { label: string }) {
  const { count } = useCart();
  return (
    <Link href="/cart" aria-label={count ? `${label} (${count})` : label} className="relative grid h-9 w-9 place-items-center rounded-lg border border-white/15 text-slate-200 transition hover:border-accent/60 hover:text-white">
      <ShoppingBag size={17} />
      {count > 0 && (
        <span className="absolute -right-1.5 -top-1.5 grid h-5 min-w-5 place-items-center rounded-full bg-gradient-to-r from-zred to-zorange px-1 text-[10px] font-bold text-white">
          {count}
        </span>
      )}
    </Link>
  );
}
