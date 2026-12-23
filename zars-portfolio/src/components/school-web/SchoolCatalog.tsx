"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, BadgeCheck, CalendarClock, Check, MessageCircle, Sparkles, Wallet } from "lucide-react";
import { useState } from "react";
import { PAYMENT_SCHEMES, formatRupiahID, priceFor, type PaymentScheme, type SchoolTemplateDTO } from "@/lib/school-templates";
import { cn, whatsappLink } from "@/lib/utils";
import { OrderDialog, type OrderRequest } from "./OrderDialog";
import { TemplateMockup } from "./TemplateMockup";

const SCHEME_ICON = { ONE_TIME: Wallet, ANNUAL: CalendarClock } as const;

/** Toggle skema harga, kartu template, dan modal pemesanan. */
export function SchoolCatalog({ templates, whatsapp }: { templates: SchoolTemplateDTO[]; whatsapp: string | null }) {
  const [scheme, setScheme] = useState<PaymentScheme>("ONE_TIME");
  const [order, setOrder] = useState<OrderRequest | null>(null);
  const schemes = Object.keys(PAYMENT_SCHEMES) as PaymentScheme[];

  return (
    <section id="template" className="relative scroll-mt-24 py-20 sm:py-24">
      <div className="container">
        <div className="grid gap-10 lg:grid-cols-12 lg:items-end">
          <div className="lg:col-span-5">
            <span className="section-label">
              <span className="h-px w-6 bg-accent" /> Pilihan template
            </span>
            <h2 className="section-title mt-4">{templates.length} template, dua cara bayar.</h2>
            <p className="mt-4 text-slate-400">
              Semua template bisa dicoba langsung lewat Live Demo. Pilih skema yang paling pas dengan anggaran sekolah — harga di setiap kartu ikut berubah.
            </p>
          </div>

          <div className="lg:col-span-7">
            <div role="group" aria-label="Skema pembayaran" className="grid gap-3 sm:grid-cols-2">
              {schemes.map((s) => {
                const Icon = SCHEME_ICON[s];
                const active = scheme === s;
                return (
                  <button
                    key={s}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setScheme(s)}
                    className={cn(
                      "group relative rounded-2xl border p-4 text-left transition duration-200 sm:p-5",
                      active ? "border-accent/60 bg-gradient-to-br from-accent/15 to-accent2/5 shadow-glow" : "border-white/10 bg-white/[0.02] hover:border-white/25",
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <span className={cn("grid h-8 w-8 place-items-center rounded-lg", active ? "bg-accent text-white" : "bg-white/5 text-slate-400")}>
                        <Icon size={16} />
                      </span>
                      <span className="text-sm font-semibold text-crisp">{PAYMENT_SCHEMES[s].label}</span>
                      <span className={cn("ml-auto h-4 w-4 rounded-full border-2 transition", active ? "border-accent2 bg-accent2 shadow-[inset_0_0_0_2px_#1D1819]" : "border-slate-600")} />
                    </span>
                    <span className="mt-2 block text-sm text-slate-400">{PAYMENT_SCHEMES[s].summary}</span>
                    <ul className="mt-3 space-y-1.5">
                      {PAYMENT_SCHEMES[s].points.map((p) => (
                        <li key={p} className="flex gap-2 text-xs leading-relaxed text-slate-400">
                          <Check size={13} className={cn("mt-0.5 shrink-0", active ? "text-accent2" : "text-slate-600")} />
                          {p}
                        </li>
                      ))}
                    </ul>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {templates.length ? (
          <ul className={cn("mt-14 grid gap-6 md:grid-cols-2", templates.length !== 4 && "xl:grid-cols-3")}>
            {templates.map((t) => (
              <li key={t.slug}>
                <TemplateCard template={t} scheme={scheme} onOrder={() => setOrder({ slug: t.slug, scheme })} />
              </li>
            ))}
          </ul>
        ) : (
          <div className="mt-14 rounded-2xl border border-dashed border-slate-700 p-10 text-center">
            <p className="text-slate-300">Paket template sedang diperbarui.</p>
            {whatsapp && (
              <a href={whatsappLink(whatsapp, "Halo Admin zars.my.id, saya ingin bertanya tentang jasa website sekolah.")} target="_blank" rel="noopener noreferrer" className="btn-ghost mt-5">
                <MessageCircle size={16} /> Tanya via WhatsApp
              </a>
            )}
          </div>
        )}
      </div>

      <OrderDialog request={order} onClose={() => setOrder(null)} templates={templates} whatsapp={whatsapp} />
    </section>
  );
}

function TemplateCard({ template: t, scheme, onOrder }: { template: SchoolTemplateDTO; scheme: PaymentScheme; onOrder: () => void }) {
  const other: PaymentScheme = scheme === "ONE_TIME" ? "ANNUAL" : "ONE_TIME";
  const featured = Boolean(t.badge);
  return (
    <article
      className={cn(
        "relative flex h-full flex-col rounded-3xl border p-4 transition duration-300 sm:p-5",
        featured ? "border-accent/40 bg-gradient-to-b from-accent/[0.08] to-transparent" : "border-white/10 bg-white/[0.02] hover:border-white/20",
      )}
    >
      {t.badge && (
        <span className="absolute -top-3 left-6 z-10 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-accent to-accent2 px-3 py-1 text-xs font-semibold text-white shadow-glow-sm">
          <Sparkles size={12} /> {t.badge}
        </span>
      )}

      <a href={`/demo/sekolah/${t.slug}`} target="_blank" rel="noopener" className="group block" aria-label={`Buka live demo ${t.name}`}>
        <TemplateMockup slug={t.slug} className="transition duration-500 group-hover:-translate-y-1 group-hover:border-white/20" />
      </a>

      <div className="mt-5 flex items-center gap-2">
        <span className="h-3 w-3 rounded-full ring-2 ring-white/10" style={{ background: t.themeColor }} aria-hidden />
        <h3 className="text-xl font-semibold tracking-tight text-crisp">{t.name}</h3>
      </div>
      <p className="mt-1 text-xs font-medium uppercase tracking-wide text-accent2">{t.targetAudience}</p>
      <p className="mt-3 text-sm leading-relaxed text-slate-400">{t.tagline}</p>

      <div className="mt-5 rounded-2xl border border-white/10 bg-obsidian/60 p-4">
        <p className="text-xs text-slate-500">{PAYMENT_SCHEMES[scheme].label}</p>
        <AnimatePresence mode="wait" initial={false}>
          <motion.p
            key={scheme}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.18 }}
            className="mt-1 flex flex-wrap items-baseline gap-x-1.5"
          >
            <span className="text-3xl font-bold tabular-nums tracking-tight text-crisp">{formatRupiahID(priceFor(t, scheme))}</span>
            <span className="text-sm text-slate-400">{PAYMENT_SCHEMES[scheme].unit}</span>
          </motion.p>
        </AnimatePresence>
        <p className="mt-1 text-xs text-slate-500">
          atau {formatRupiahID(priceFor(t, other))} {PAYMENT_SCHEMES[other].unit} ({PAYMENT_SCHEMES[other].short})
        </p>
      </div>

      <ul className="mt-5 space-y-2">
        {t.features.map((f) => (
          <li key={f} className="flex gap-2.5 text-sm text-slate-300">
            <Check size={16} className="mt-0.5 shrink-0 text-accent2" />
            {f}
          </li>
        ))}
      </ul>

      {t.highlights.length > 0 && (
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {t.highlights.map((h) => (
            <li key={h} className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-300">
              <BadgeCheck size={12} className="text-accent" /> {h}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto grid grid-cols-2 gap-2 pt-6">
        <a href={`/demo/sekolah/${t.slug}`} target="_blank" rel="noopener" className="btn-ghost px-3">
          Lihat Live Demo <ArrowUpRight size={15} />
        </a>
        <button type="button" onClick={onOrder} className="btn-primary px-3">
          Pesan Paket Ini
        </button>
      </div>
    </article>
  );
}
