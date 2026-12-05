import { ArrowRight, Building2, GraduationCap, Heart, MessageCircle, MessagesSquare, PenTool, Rocket } from "lucide-react";
import Link from "next/link";
import { Reveal } from "@/components/ui/Reveal";
import { dict, formatRupiah, type Lang } from "@/lib/i18n";
import type { ProductDTO } from "@/lib/types";
import type { SchoolTemplateDTO } from "@/lib/school-templates";
import { whatsappLink } from "@/lib/utils";

const ICONS = [Heart, GraduationCap, Building2];
const STEP_ICONS = [MessagesSquare, PenTool, Rocket];

/** Layanan utama di beranda: harga "mulai" diambil dari data toko & template sekolah, kartu ketiga = konsultasi. */
export function Services({ lang, products, schoolTemplates, whatsapp }: { lang: Lang; products: ProductDTO[]; schoolTemplates: SchoolTemplateDTO[]; whatsapp: string | null }) {
  const t = dict[lang].services;
  const invitation = products.find((p) => p.type === "INVITATION");
  const invitationFrom = invitation ? Math.min(invitation.price, invitation.priceHemat ?? invitation.price) : null;
  const schoolFrom = schoolTemplates.length ? Math.min(...schoolTemplates.map((s) => s.annualPrice)) : null;
  const consult = whatsapp ? whatsappLink(whatsapp, t.consultMessage) : "/#contact";

  const cards = [
    { ...t.items[0], href: invitation ? `/shop/${invitation.slug}` : "/shop", price: invitationFrom != null ? `${formatRupiah(invitationFrom)}` : null, external: false },
    { ...t.items[1], href: "/layanan/website-sekolah", price: schoolFrom != null ? `${formatRupiah(schoolFrom)}${t.perYear}` : null, external: false },
    { ...t.items[2], href: consult, price: null, external: !!whatsapp },
  ];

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

        <ul className="mt-12 grid gap-6 md:grid-cols-3">
          {cards.map((c, i) => {
            const Icon = ICONS[i];
            return (
              <Reveal as="li" key={c.title} delay={i * 0.05}>
                <article className="glass flex h-full flex-col rounded-2xl p-6 transition hover:border-accent/50">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-gradient-to-br from-accent/25 to-accent2/20 text-accent2">
                    <Icon size={20} />
                  </span>
                  <h3 className="mt-5 text-lg font-semibold text-crisp">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">{c.desc}</p>
                  <ul className="mt-4 space-y-1.5 text-sm text-slate-300">
                    {c.points.map((p) => (
                      <li key={p} className="flex gap-2">
                        <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-accent2" /> {p}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-auto flex items-end justify-between gap-3 pt-6">
                    <p className="text-sm text-slate-400">
                      {c.price ? (
                        <>
                          {t.from} <span className="text-lg font-bold text-crisp">{c.price}</span>
                        </>
                      ) : (
                        t.byQuote
                      )}
                    </p>
                    {c.external ? (
                      <a href={c.href} target="_blank" rel="noopener noreferrer" className="btn-primary min-h-10 px-4 py-2 text-xs">
                        <MessageCircle size={14} /> {c.cta}
                      </a>
                    ) : (
                      <Link href={c.href} className="btn-primary min-h-10 px-4 py-2 text-xs">
                        {c.cta} <ArrowRight size={14} />
                      </Link>
                    )}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ul>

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
