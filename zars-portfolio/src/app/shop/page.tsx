import { ArrowRight, MessageCircle, Sparkles } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { SiteShell } from "@/components/SiteShell";
import { ProductCard } from "@/components/shop/ProductCard";
import { SchoolServiceCard } from "@/components/shop/SchoolServiceCard";
import { CUSTOM_KINDS, PRODUCT_CATEGORIES, type ProductCategory } from "@/lib/constants";
import { getActiveProducts, getProfile, getSchoolTemplates } from "@/lib/data";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import { ratingSummaries } from "@/lib/reviews";
import { cn, whatsappLink } from "@/lib/utils";

const PREVIEW = 6; // kartu per kategori di tab Semua

export async function generateMetadata(): Promise<Metadata> {
  const t = dict[await getLang()].shop;
  return { title: t.title, description: t.subtitle, alternates: { canonical: "/shop" } };
}

export default async function ShopPage({ searchParams }: { searchParams: Promise<{ k?: string }> }) {
  const [{ k }, products, lang, profile, schoolTemplates] = await Promise.all([searchParams, getActiveProducts(), getLang(), getProfile(), getSchoolTemplates()]);
  const t = dict[lang].shop;
  const ratings = await ratingSummaries(products.map((p) => p.id)).catch(() => new Map());

  // Kartu per kategori; template website sekolah ikut kategori Website.
  const cards = new Map<ProductCategory, { key: string; node: ReactNode }[]>();
  for (const c of PRODUCT_CATEGORIES) cards.set(c, []);
  for (const p of products) {
    const c = (PRODUCT_CATEGORIES as readonly string[]).includes(p.category) ? (p.category as ProductCategory) : "lainnya";
    cards.get(c)!.push({ key: p.id, node: <ProductCard product={p} lang={lang} rating={ratings.get(p.id)} /> });
  }
  if (schoolTemplates.length) cards.get("website")!.push({ key: "school", node: <SchoolServiceCard templates={schoolTemplates} /> });

  const filled = PRODUCT_CATEGORIES.filter((c) => cards.get(c)!.length);
  const active = filled.find((c) => c === k);
  const shown = active ? [active] : filled;

  return (
    <SiteShell current="shop" profile={profile}>
      <section className="container pb-24 pt-32">
        <span className="section-label">
          <span className="h-px w-6 bg-accent" /> {dict[lang].shopTeaser.kicker}
        </span>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <h1 className="section-title mt-4">{t.title}</h1>
            <p className="mt-4 max-w-2xl text-slate-400">{t.subtitle}</p>
          </div>
          <Link href="/shop/custom" className="btn-ghost px-5 py-3">
            <Sparkles size={16} /> {t.customCta}
          </Link>
        </div>

        {filled.length > 1 && (
          <nav aria-label={t.title} className="mt-10 flex gap-2 overflow-x-auto pb-1">
            {[{ id: undefined, label: t.all }, ...filled.map((c) => ({ id: c, label: t.categories[c] }))].map(({ id, label }) => (
              <Link
                key={label}
                href={id ? `/shop?k=${id}` : "/shop"}
                scroll={false}
                aria-current={active === id ? "page" : undefined}
                className={cn(
                  "min-h-9 shrink-0 rounded-full border px-4 py-2 text-sm font-medium transition",
                  active === id ? "border-transparent bg-gradient-to-r from-accent to-accent2 text-white" : "border-white/10 text-slate-400 hover:text-crisp",
                )}
              >
                {label}
                {id && <span className="ml-1.5 text-xs opacity-70">{cards.get(id)!.length}</span>}
              </Link>
            ))}
          </nav>
        )}

        {shown.length ? (
          shown.map((c) => {
            const list = cards.get(c)!;
            const visible = active ? list : list.slice(0, PREVIEW);
            return (
              <section key={c} aria-labelledby={`kat-${c}`} className="mt-12">
                {!active && (
                  <div className="mb-6 flex items-end justify-between gap-4 border-b border-white/10 pb-3">
                    <h2 id={`kat-${c}`} className="text-xl font-semibold text-crisp">
                      {t.categories[c]}
                    </h2>
                    {list.length > PREVIEW && (
                      <Link href={`/shop?k=${c}`} scroll={false} className="inline-flex items-center gap-1 text-sm text-accent2 hover:underline">
                        {t.seeAll} ({list.length}) <ArrowRight size={14} />
                      </Link>
                    )}
                  </div>
                )}
                <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {visible.map((x) => (
                    <li key={x.key}>{x.node}</li>
                  ))}
                </ul>
              </section>
            );
          })
        ) : (
          <p className="mt-10 rounded-2xl border border-dashed border-slate-700 p-10 text-center text-sm text-slate-500">{t.empty}</p>
        )}

        <aside className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl border border-white/10 bg-gradient-to-br from-accent/10 via-zbg to-accent2/10 p-6 sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-2xl">
            <h2 className="text-xl font-semibold text-crisp sm:text-2xl">{t.customBannerTitle}</h2>
            <p className="mt-2 text-sm text-slate-400">{t.customBannerText}</p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link href={active && (CUSTOM_KINDS as readonly string[]).includes(active) ? `/shop/custom?jenis=${active}` : "/shop/custom"} className="btn-primary px-6 py-3">
              <Sparkles size={16} /> {t.customCta}
            </Link>
            {profile.whatsapp && (
              <a href={whatsappLink(profile.whatsapp)} target="_blank" rel="noopener noreferrer" className="btn-ghost px-5 py-3">
                <MessageCircle size={16} /> WhatsApp
              </a>
            )}
          </div>
        </aside>
      </section>
    </SiteShell>
  );
}
