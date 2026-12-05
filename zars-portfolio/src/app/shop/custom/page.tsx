import { ArrowLeft } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { CustomRequestForm } from "@/components/shop/CustomRequestForm";
import { PRODUCT_CATEGORIES, type ProductCategory } from "@/lib/constants";
import { getProfile } from "@/lib/data";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";

export async function generateMetadata(): Promise<Metadata> {
  const t = dict[await getLang()].custom;
  return { title: t.title, description: t.subtitle, alternates: { canonical: "/shop/custom" } };
}

export default async function CustomOrderPage({ searchParams }: { searchParams: Promise<{ jenis?: string }> }) {
  const [{ jenis }, lang, profile] = await Promise.all([searchParams, getLang(), getProfile()]);
  const d = dict[lang];
  const kind = (PRODUCT_CATEGORIES as readonly string[]).includes(jenis ?? "") ? (jenis as ProductCategory) : "website";
  return (
    <SiteShell current="shop" profile={profile}>
      <section className="container max-w-4xl pb-24 pt-32">
        <Link href="/shop" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-accent2">
          <ArrowLeft size={16} /> {d.shop.back}
        </Link>
        <h1 className="section-title mt-6">{d.custom.title}</h1>
        <p className="mt-4 max-w-2xl text-slate-400">{d.custom.subtitle}</p>
        <ol className="mt-10 grid gap-4 sm:grid-cols-3">
          {d.custom.steps.map((s, i) => (
            <li key={s.title} className="rounded-2xl border border-white/10 bg-white/[0.02] p-5">
              <p className="text-sm font-semibold text-crisp">
                <span className="mr-2 text-accent">{i + 1}.</span>
                {s.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-slate-400">{s.desc}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10">
          <CustomRequestForm t={d.custom} tc={d.contact} categories={d.shop.categories} kind={kind} whatsapp={profile.whatsapp} />
        </div>
      </section>
    </SiteShell>
  );
}
