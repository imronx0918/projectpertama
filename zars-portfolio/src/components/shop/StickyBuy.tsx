"use client";

import { useEffect, useState } from "react";

/** Bilah beli menempel di HP: muncul setelah kotak pembelian (#beli) tergulir lewat, ketuk = kembali ke kotak itu. */
export function StickyBuy({ price, prefix, cta }: { price: string; prefix?: string; cta: string }) {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const box = document.getElementById("beli");
    if (!box) return;
    // Tampil hanya bila kotak sudah di atas layar (bukan saat belum tergulir sampai sana).
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(box);
    return () => io.disconnect();
  }, []);

  const go = () => {
    const box = document.getElementById("beli");
    box?.scrollIntoView({ behavior: "smooth", block: "center" });
    box?.querySelector<HTMLElement>("input, button")?.focus({ preventScroll: true });
  };

  return (
    <div
      aria-hidden={!show}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-zbg/95 px-4 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-3 backdrop-blur transition-transform duration-300 md:hidden ${show ? "translate-y-0" : "pointer-events-none translate-y-full"}`}
    >
      <div className="flex items-center justify-between gap-3">
        <p className="min-w-0 text-sm text-slate-400">
          {prefix && <span className="mr-1">{prefix}</span>}
          <span className="text-lg font-bold text-crisp">{price}</span>
        </p>
        <button type="button" onClick={go} tabIndex={show ? 0 : -1} className="btn-primary shrink-0 px-5 py-2.5 text-sm">
          {cta}
        </button>
      </div>
    </div>
  );
}
