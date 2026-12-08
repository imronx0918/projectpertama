import { ArrowLeft, Download, ExternalLink, MessageCircle, NotebookPen, Sparkles, Timer } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SiteShell } from "@/components/SiteShell";
import { PricingSection } from "@/components/invitation/PricingSection";
import { StartInvitation } from "@/components/invitation/StartInvitation";
import { activeAddons } from "@/invitations/addons";
import { isTier, tierPrice, TIER_INFO, TIERS } from "@/invitations/pricing";
import { AddToCart } from "@/components/shop/AddToCart";
import { StickyBuy } from "@/components/shop/StickyBuy";
import { Stars } from "@/components/shop/Stars";
import { Gallery } from "@/components/ui/Gallery";
import { approvedReviews, ratingSummaries } from "@/lib/reviews";
import { CUSTOM_KINDS, type ProductCategory } from "@/lib/constants";
import { getProductBySlug, getProfile } from "@/lib/data";
import { dict, formatRupiah, pick } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import { formatDateID, whatsappLink } from "@/lib/utils";

type Props = { params: Promise<{ slug: string }>; searchParams: Promise<{ paket?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const [p, lang] = await Promise.all([getProductBySlug((await params).slug), getLang()]);
  if (!p) return { title: dict[lang].shop.notFound };
  const [title, description] = [pick(p, "title", lang), pick(p, "summary", lang)];
  return { title, description, openGraph: { type: "website", siteName: "zars.my.id", url: `/shop/${p.slug}`, title, description, images: p.thumbnail ? [p.thumbnail] : ["/og.jpg"] } };
}

export default async function ProductPage({ params, searchParams }: Props) {
  const [{ slug }, { paket }] = await Promise.all([params, searchParams]);
  const [product, lang, profile] = await Promise.all([getProductBySlug(slug), getLang(), getProfile()]);
  if (!product) notFound();
  const t = dict[lang].shop;
  const title = pick(product, "title", lang);
  const digital = product.type === "DIGITAL";
  const invitation = product.type === "INVITATION";
  const hint = pick(product, "briefHint", lang);
  const addons = invitation ? await activeAddons(lang) : [];
  const tier = invitation && isTier(paket) && tierPrice(product, paket) != null ? paket : undefined;
  const [reviews, summary] = await Promise.all([approvedReviews(product.id), ratingSummaries([product.id]).then((m) => m.get(product.id))]);
  const minPrice = Math.min(...TIERS.map((k) => tierPrice(product, k) ?? Infinity));

  return (
    <SiteShell current="shop" profile={profile}>
      <div className="container max-w-5xl pb-24 pt-32">
        <Link href="/shop" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-accent2">
          <ArrowLeft size={15} /> {t.back}
        </Link>
        <div className="mt-8 grid gap-10 md:grid-cols-2">
          <div className="self-start overflow-hidden rounded-2xl border border-white/10 bg-ink md:sticky md:top-24">
            {product.thumbnail ? (
              <img src={product.thumbnail} alt={title} className="aspect-[4/3] w-full object-cover" />
            ) : (
              <div aria-hidden className="aspect-[4/3] bg-gradient-to-br from-accent/30 via-ink to-accent2/25" />
            )}
          </div>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-accent2">{t.categories[product.category as ProductCategory] ?? (digital ? t.digital : t.service)}</p>
            <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">{title}</h1>
            {summary && (
              <a href="#ulasan" className="mt-2 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-accent2">
                <Stars value={summary.avg} /> {summary.avg.toFixed(1)} · {summary.count} {t.reviewsCount}
              </a>
            )}
            <p className="mt-4 text-lg text-slate-400">{pick(product, "summary", lang)}</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              <li className="flex items-center gap-2">
                {digital || invitation ? <Download size={16} className="text-accent2" /> : <Timer size={16} className="text-accent2" />}
                {invitation ? t.selfServe : digital ? t.instant : `${t.delivery}: ${product.deliveryDays ?? "-"} ${t.days}`}
              </li>
              {!digital && !invitation && (
                <li className="flex items-start gap-2">
                  <NotebookPen size={16} className="mt-0.5 shrink-0 text-accent2" /> <span>{t.brief}{hint ? `: ${hint}` : "."}</span>
                </li>
              )}
            </ul>
            <div id="beli" className="mt-6 scroll-mt-28">
              {product.type === "INVITATION" ? (
                <>
                  <p className="mb-4 text-3xl font-bold">
                    {!tier && <span className="mr-2 text-sm font-normal text-slate-400">{t.from}</span>}
                    {formatRupiah(tier ? tierPrice(product, tier)! : minPrice)}
                  </p>
                  <StartInvitation productId={product.id} t={t} tier={tier} tierName={tier && TIER_INFO[tier].name[lang]} />
                </>
              ) : (
                <AddToCart id={product.id} price={product.price} customPrice={product.customPrice} t={t} />
              )}
            </div>
            {product.demoUrl && (
              <a href={product.demoUrl} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-3 px-5 py-3">
                <ExternalLink size={16} /> {t.viewDemo}
              </a>
            )}
            {(CUSTOM_KINDS as readonly string[]).includes(product.category) && (
              <Link href={`/shop/custom?jenis=${product.category}`} className="mt-5 flex w-fit items-center gap-2 text-sm text-accent2 hover:underline">
                <Sparkles size={16} /> {t.customFromProduct}
              </Link>
            )}
            {profile.whatsapp && (
              <a href={whatsappLink(profile.whatsapp, title)} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-accent2">
                <MessageCircle size={16} /> {t.consult}
              </a>
            )}
          </div>
        </div>
        {invitation && <PricingSection product={product} addons={addons} selected={tier} lang={lang} t={t} />}
        <section className="mt-14 max-w-3xl">
          <h2 className="text-xl font-semibold">{t.includes}</h2>
          <div className="mt-4 space-y-4 leading-relaxed text-slate-300">
            {pick(product, "description", lang)
              .split(/\n{2,}/)
              .map((para, i) => (
                <p key={i} className="whitespace-pre-line">
                  {para}
                </p>
              ))}
          </div>
        </section>
        {reviews.length > 0 && (
          <section id="ulasan" className="mt-14 max-w-3xl scroll-mt-28">
            <h2 className="text-xl font-semibold">{t.reviews}</h2>
            <ul className="mt-4 space-y-4">
              {reviews.map((r) => (
                <li key={r.id} className="glass rounded-2xl p-5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium">{r.name}</p>
                    <Stars value={r.rating} />
                  </div>
                  {r.comment && <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-300">{r.comment}</p>}
                  <time className="mt-2 block text-xs text-slate-500">{formatDateID(r.createdAt)}</time>
                </li>
              ))}
            </ul>
          </section>
        )}
        {product.gallery.length > 0 && (
          <section className="mt-14">
            <Gallery images={product.gallery} title={title} closeLabel={dict[lang].common.close} />
          </section>
        )}
        {/* Ruang agar bilah beli di HP tidak menutupi akhir halaman. */}
        <div aria-hidden className="h-16 md:hidden" />
      </div>
      <StickyBuy
        price={formatRupiah(invitation ? (tier ? tierPrice(product, tier)! : minPrice) : product.price)}
        prefix={(invitation && !tier) || product.customPrice != null ? t.from : undefined}
        cta={invitation ? t.tryFree : t.addToCart}
      />
    </SiteShell>
  );
}
