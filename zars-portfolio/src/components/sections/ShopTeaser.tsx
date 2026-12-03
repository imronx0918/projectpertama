import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { ProductCard } from "@/components/shop/ProductCard";
import { Reveal } from "@/components/ui/Reveal";
import { dict, type Lang } from "@/lib/i18n";
import type { ProductDTO } from "@/lib/types";

export function ShopTeaser({ products, lang }: { products: ProductDTO[]; lang: Lang }) {
  if (!products.length) return null; // shortcut: toko tanpa produk aktif tidak ditampilkan di beranda
  const t = dict[lang].shopTeaser;
  return (
    <section id="shop" className="relative overflow-hidden py-24 sm:py-32">
      <div aria-hidden className="absolute -right-32 top-20 -z-10 h-[380px] w-[380px] rounded-full bg-accent2/10 blur-[120px]" />
      <div className="container">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Reveal className="max-w-2xl">
            <span className="section-label">
              <span className="h-px w-6 bg-accent" /> {t.kicker}
            </span>
            <h2 className="section-title mt-4">{t.title}</h2>
            <p className="mt-4 text-slate-400">{t.subtitle}</p>
          </Reveal>
          <Link href="/shop" className="btn-ghost">
            {t.cta} <ArrowRight size={16} />
          </Link>
        </div>
        <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {products.slice(0, 3).map((p) => (
            <li key={p.id}>
              <ProductCard product={p} lang={lang} />
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
