"use client";

import { MessageCircle } from "lucide-react";
import { useState, type ReactNode } from "react";
import { PRODUCT_CATEGORIES } from "@/lib/constants";
import { dict, type Lang } from "@/lib/i18n";
import type { ProductDTO } from "@/lib/types";
import { cn, whatsappLink } from "@/lib/utils";
import { ProductCard } from "./ProductCard";

/** schoolCard: kartu jasa website sekolah (bukan Product), tampil di tab Semua & Website Lembaga. */
export function ShopGrid({ products, lang, whatsapp, schoolCard }: { products: ProductDTO[]; lang: Lang; whatsapp: string | null; schoolCard?: ReactNode }) {
  const t = dict[lang].shop;
  const [cat, setCat] = useState<string>("ALL");
  // Tab hanya untuk kategori yang punya produk, urut sesuai PRODUCT_CATEGORIES.
  const tabs = [{ id: "ALL", label: t.all }, ...PRODUCT_CATEGORIES.filter((c) => (schoolCard && c === "lembaga") || products.some((p) => p.category === c)).map((c) => ({ id: c, label: t.categories[c] }))];
  const visible = cat === "ALL" ? products : products.filter((p) => p.category === cat);
  const showSchool = !!schoolCard && (cat === "ALL" || cat === "lembaga");

  return (
    <>
      <div className="mt-10 flex flex-wrap items-center justify-between gap-4">
        <div role="tablist" aria-label={t.title} className="glass inline-flex flex-wrap gap-1 rounded-xl p-1">
          {tabs.map(({ id, label }) => (
            <button
              key={id}
              role="tab"
              type="button"
              aria-selected={cat === id}
              onClick={() => setCat(id)}
              className={cn("min-h-9 rounded-lg px-3.5 text-sm font-medium transition", cat === id ? "bg-gradient-to-r from-accent to-accent2 text-white" : "text-slate-400 hover:text-crisp")}
            >
              {label}
            </button>
          ))}
        </div>
        {whatsapp && (
          <a href={whatsappLink(whatsapp)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-sm text-slate-300 hover:text-accent2">
            <MessageCircle size={16} /> {t.consult}
          </a>
        )}
      </div>
      {visible.length || showSchool ? (
        <ul className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {visible.map((p) => (
            <li key={p.id}>
              <ProductCard product={p} lang={lang} />
            </li>
          ))}
          {showSchool && <li>{schoolCard}</li>}
        </ul>
      ) : (
        <p className="mt-8 rounded-2xl border border-dashed border-slate-700 p-10 text-center text-sm text-slate-500">{t.empty}</p>
      )}
    </>
  );
}
