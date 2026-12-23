"use client";

import { ArrowLeft, ChevronDown, ShoppingCart } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { OrderDialog, type OrderRequest } from "@/components/school-web/OrderDialog";
import { formatRupiahShort, type SchoolTemplateDTO } from "@/lib/school-templates";
import { cn } from "@/lib/utils";

/** Bar tipis di atas halaman demo: kembali ke katalog, pindah demo, harga ringkas, dan tombol pesan. */
export function DemoBar({ templates, current, whatsapp }: { templates: SchoolTemplateDTO[]; current: SchoolTemplateDTO; whatsapp: string | null }) {
  const router = useRouter();
  const [order, setOrder] = useState<OrderRequest | null>(null);

  return (
    <div className="sticky top-0 z-50 border-b border-white/10 bg-[#120E0F]/95 text-white backdrop-blur [color-scheme:dark]">
      <div className="mx-auto flex h-11 max-w-7xl items-center gap-2 px-2 sm:gap-3 sm:px-4">
        <Link
          href="/layanan/website-sekolah"
          className="flex shrink-0 items-center gap-2 rounded-md px-1.5 py-1 text-xs text-slate-300 transition hover:bg-white/5 hover:text-white"
          aria-label="Kembali ke katalog website sekolah zars.my.id"
        >
          <ArrowLeft size={14} />
          <Image src="/brand/logo-putih.png" alt="" width={758} height={259} className="h-[18px] w-auto" />
          <span className="hidden lg:inline">Katalog</span>
        </Link>
        <span className="hidden shrink-0 rounded bg-white/10 px-1.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-slate-300 sm:inline">Live demo</span>

        {/* Layar lebar: tombol cepat */}
        <nav aria-label="Pilih demo template" className="mx-auto hidden items-center gap-1 rounded-lg bg-white/5 p-0.5 xl:flex">
          {templates.map((t) => (
            <Link
              key={t.slug}
              href={`/demo/sekolah/${t.slug}`}
              aria-current={t.slug === current.slug ? "page" : undefined}
              className={cn(
                "flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs transition",
                t.slug === current.slug ? "bg-white text-gray-900 shadow-sm" : "text-slate-300 hover:bg-white/10 hover:text-white",
              )}
            >
              <span className="h-2 w-2 rounded-full" style={{ background: t.themeColor }} />
              {t.name}
            </Link>
          ))}
        </nav>

        {/* HP & tablet: dropdown */}
        <label className="relative min-w-0 flex-1 xl:hidden">
          <span className="sr-only">Pilih demo template</span>
          <select
            value={current.slug}
            onChange={(e) => router.push(`/demo/sekolah/${e.target.value}`)}
            className="h-8 w-full appearance-none truncate rounded-md border border-white/15 bg-white/5 pl-2.5 pr-7 text-xs font-medium text-white focus:outline-none focus:ring-2 focus:ring-emerald-400/50"
          >
            {templates.map((t) => (
              <option key={t.slug} value={t.slug} className="bg-[#1D1819]">
                {t.name} · {formatRupiahShort(t.oneTimePrice)}
              </option>
            ))}
          </select>
          <ChevronDown size={14} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 text-slate-400" />
        </label>

        <p className="hidden shrink-0 text-right text-[11px] leading-tight text-slate-400 lg:block">
          <span className="font-semibold text-white">{formatRupiahShort(current.oneTimePrice)}</span> beli putus
          <br />
          <span className="font-semibold text-white">{formatRupiahShort(current.annualPrice)}</span>/tahun langganan
        </p>
        <button
          type="button"
          onClick={() => setOrder({ slug: current.slug, scheme: "ONE_TIME" })}
          className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-md bg-emerald-400 px-3 text-xs font-bold text-emerald-950 transition hover:bg-emerald-300 active:scale-[0.98]"
        >
          <ShoppingCart size={14} />
          <span className="sm:hidden">Pesan</span>
          <span className="hidden sm:inline">Pesan Template Ini</span>
        </button>
      </div>
      <OrderDialog request={order} onClose={() => setOrder(null)} templates={templates} whatsapp={whatsapp} />
    </div>
  );
}
