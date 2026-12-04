import { Check, Plus } from "lucide-react";
import Link from "next/link";
import { TIER_INFO, TIERS, tierPrice, type AddonDTO, type Tier } from "@/invitations/pricing";
import { formatRupiah, type Dict } from "@/lib/i18n";
import { cn } from "@/lib/utils";

type Props = { product: { slug: string; price: number; priceHemat: number | null; customPrice: number | null }; addons: AddonDTO[]; selected?: Tier; lang: "id" | "en"; t: Dict["shop"] };

/** Kartu 3 paket + daftar add-on di halaman produk undangan. Tombol paket membawa pilihan ke formulir mulai. */
export function PricingSection({ product, addons, selected, lang, t }: Props) {
  const tiers = TIERS.flatMap((k) => {
    const price = tierPrice(product, k);
    return price == null ? [] : [{ k, price, info: TIER_INFO[k] }];
  });
  if (!tiers.length) return null;
  return (
    <section className="mt-16" aria-labelledby="paket-title">
      <h2 id="paket-title" className="text-2xl font-bold tracking-tight">
        {t.packagesTitle}
      </h2>
      <p className="mt-2 max-w-2xl text-sm text-slate-400">{t.packagesHint}</p>
      <div className="mt-8 grid gap-5 md:grid-cols-3 md:items-stretch">
        {tiers.map(({ k, price, info }) => {
          const on = selected ? selected === k : info.popular;
          return (
            <article
              key={k}
              className={cn(
                "glass relative flex flex-col rounded-2xl p-6",
                info.popular && "border-accent/60 shadow-glow md:-translate-y-2",
                selected === k && "ring-2 ring-accent2",
              )}
            >
              {info.popular && (
                <span className="absolute -top-3 left-6 rounded-full bg-accent px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white">{t.popular}</span>
              )}
              <h3 className="text-lg font-semibold text-crisp">{info.name[lang]}</h3>
              <p className="mt-1 min-h-10 text-sm text-slate-400">{info.tagline[lang]}</p>
              <p className="mt-4 text-3xl font-bold">{formatRupiah(price)}</p>
              <ul className="mt-5 flex-1 space-y-2.5 text-sm text-slate-300">
                {info.features.map((f) => (
                  <li key={f.id} className="flex gap-2">
                    <Check size={16} className="mt-0.5 shrink-0 text-accent2" />
                    <span>{f[lang]}</span>
                  </li>
                ))}
              </ul>
              <Link href={`/shop/${product.slug}?paket=${k}#mulai`} scroll={false} className={cn("mt-6 w-full px-5 py-3", on ? "btn-primary" : "btn-ghost")}>
                {selected === k ? `✓ ${t.chosen}` : t.choosePackage}
              </Link>
            </article>
          );
        })}
      </div>
      {addons.length > 0 && (
        <div className="mt-10">
          <h3 className="text-lg font-semibold">{t.addonsTitle}</h3>
          <p className="mt-1 text-sm text-slate-400">{t.addonsHint}</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {addons.map((a) => (
              <li key={a.id} className="glass flex items-center gap-3 rounded-xl px-4 py-3 text-sm">
                <Plus size={16} className="shrink-0 text-accent2" />
                <span className="flex-1 text-slate-200">{a.name}</span>
                <span className="font-semibold text-crisp">+{formatRupiah(a.price)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
