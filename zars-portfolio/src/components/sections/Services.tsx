import { ArrowRight, FileText, GraduationCap, Heart, MessagesSquare, Package, PenTool, Rocket, Sparkles } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { dict, formatRupiah, type Lang } from "@/lib/i18n";
import type { SchoolTemplateDTO } from "@/lib/school-templates";
import type { ProductDTO } from "@/lib/types";

const ICONS = [Heart, GraduationCap, FileText, Package];
const STEP_ICONS = [MessagesSquare, PenTool, Rocket];

/** Layanan di beranda, selaras dengan kategori toko. Harga "mulai" dari data; kategori kosong diarahkan ke Pesan Custom / "Segera hadir". */
export function Services({ lang, products, schoolTemplates }: { lang: Lang; products: ProductDTO[]; schoolTemplates: SchoolTemplateDTO[] }) {
  const t = dict[lang].services;
  const inCat = (...cats: string[]) => products.filter((p) => cats.includes(p.category));
  const minPrice = (list: ProductDTO[]) => (list.length ? Math.min(...list.map((p) => (p.type === "INVITATION" && p.priceHemat != null ? Math.min(p.price, p.priceHemat) : p.price))) : null);

  const invitations = inCat("undangan");
  const websites = inCat("website");
  const office = inCat("office");
  const digital = inCat("editing", "digital");
  const schoolFrom = schoolTemplates.length ? Math.min(...schoolTemplates.map((s) => s.annualPrice)) : null;
  const websiteFrom = minPrice(websites);

  const cards: { href: string | null; price: string | null }[] = [
    { href: invitations.length ? "/shop?k=undangan" : "/shop/custom?jenis=undangan", price: minPrice(invitations) != null ? formatRupiah(minPrice(invitations)!) : null },
    {
      href: websites.length || schoolTemplates.length ? "/shop?k=website" : "/shop/custom?jenis=website",
      price: websiteFrom != null ? formatRupiah(websiteFrom) : schoolFrom != null ? `${formatRupiah(schoolFrom)}${t.perYear}` : null,
    },
    { href: office.length ? "/shop?k=office" : "/shop/custom?jenis=office", price: minPrice(office) != null ? formatRupiah(minPrice(office)!) : null },
    { href: digital.length ? `/shop?k=${inCat("editing").length ? "editing" : "digital"}` : null, price: minPrice(digital) != null ? formatRupiah(minPrice(digital)!) : null },
  ];

  // Kategori tanpa produk & tanpa jalur pesan ("Segera hadir") tidak ditampilkan: etalase hanya berisi yang bisa dibeli.
  const shown = t.items.map((_, i) => i).filter((i) => cards[i].href);

  return (
    <section id="layanan" className="relative py-24 sm:py-28">
      <div className="container">
        <Reveal className="max-w-2xl">
          <span className="section-label">
            <span className="h-px w-6 bg-accent" /> {t.kicker}
          </span>
          <h2 className="section-title mt-4">{t.title}</h2>
          <p className="mt-4 text-slate-400">{t.subtitle}</p>
        </Reveal>

        <ul className={`mt-12 grid gap-6 md:grid-cols-2 ${shown.length === 4 ? "xl:grid-cols-4" : "xl:grid-cols-3"}`}>
          {shown.map((i) => {
            const item = t.items[i];
            const Icon = ICONS[i];
            const { href, price } = cards[i];
            return (
              <Reveal as="li" key={item.title} delay={i * 0.05}>
                <article className="glass flex h-full flex-col rounded-2xl p-6 transition hover:border-accent/50">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-accent/25 to-accent2/20 text-accent2">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-crisp">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{item.desc}</p>
                  <ul className="mt-4 space-y-1.5 text-sm text-slate-300">
                    {item.points.map((p) => (
                      <li key={p} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent2" /> {p}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-6">
                    <p className="text-sm text-slate-400">
                      {price ? (
                        <>
                          {t.from} <span className="text-lg font-bold text-crisp">{price}</span>
                        </>
                      ) : (
                        t.byQuote
                      )}
                    </p>
                    {href && (
                      <Link href={href} className="btn-primary min-h-10 shrink-0 px-4 py-2 text-xs">
                        {item.cta} <ArrowRight size={14} />
                      </Link>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ul>

        <p className="mt-8 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-slate-400">
          {t.customLine}
          <Link href="/shop/custom" className="inline-flex items-center gap-1.5 font-medium text-accent2 hover:underline">
            <Sparkles size={14} /> {dict[lang].shop.customCta}
          </Link>
        </p>

        <ol className="mt-10 grid gap-4 sm:grid-cols-3">
          {t.steps.map((s, i) => {
            const Icon = STEP_ICONS[i];
            return (
              <li key={s.title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-accent/40 text-accent">
                  <Icon size={16} />
                </span>
                <div>
                  <p className="text-sm font-semibold text-crisp">
                    {i + 1}. {s.title}
                  </p>
                  <p className="mt-1 text-xs leading-relaxed text-slate-400">{s.desc}</p>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
