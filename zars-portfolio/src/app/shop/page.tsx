import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { ShopGrid } from "@/components/shop/ShopGrid";
import { getActiveProducts, getProfile } from "@/lib/data";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = dict[await getLang()].shop;
  return { title: t.title, description: t.subtitle };
}

export default async function ShopPage() {
  const [products, lang, profile] = await Promise.all([getActiveProducts(), getLang(), getProfile()]);
  const t = dict[lang].shop;
  return (
    <SiteShell current="shop" profile={profile}>
      <section className="container pb-24 pt-32">
        <span className="section-label">
          <span className="h-px w-6 bg-accent" /> {dict[lang].shopTeaser.kicker}
        </span>
        <h1 className="section-title mt-4">{t.title}</h1>
        <p className="mt-4 max-w-2xl text-slate-400">{t.subtitle}</p>
        <ShopGrid products={products} lang={lang} whatsapp={profile.whatsapp} />
      </section>
    </SiteShell>
  );
}
