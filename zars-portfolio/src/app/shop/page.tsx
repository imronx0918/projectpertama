import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { SchoolServiceCard } from "@/components/shop/SchoolServiceCard";
import { ShopGrid } from "@/components/shop/ShopGrid";
import { getActiveProducts, getProfile, getSchoolTemplates } from "@/lib/data";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = dict[await getLang()].shop;
  return { title: t.title, description: t.subtitle };
}

export default async function ShopPage() {
  const [products, lang, profile, schoolTemplates] = await Promise.all([getActiveProducts(), getLang(), getProfile(), getSchoolTemplates()]);
  const t = dict[lang].shop;
  return (
    <SiteShell current="shop" profile={profile}>
      <section className="container pb-24 pt-32">
        <span className="section-label">
          <span className="h-px w-6 bg-accent" /> {dict[lang].shopTeaser.kicker}
        </span>
        <h1 className="section-title mt-4">{t.title}</h1>
        <p className="mt-4 max-w-2xl text-slate-400">{t.subtitle}</p>
        <ShopGrid products={products} lang={lang} whatsapp={profile.whatsapp} schoolCard={schoolTemplates.length ? <SchoolServiceCard templates={schoolTemplates} /> : undefined} />
      </section>
    </SiteShell>
  );
}
