import { ExternalLink, Timer } from "lucide-react";
import Link from "next/link";
import { TemplateMockup } from "@/components/school-web/TemplateMockup";
import { formatRupiahID, type SchoolTemplateDTO } from "@/lib/school-templates";

const HREF = "/layanan/website-sekolah";

/** Kartu jasa website sekolah di grid toko; gayanya mengikuti ProductCard, pesanan tetap lewat halaman katalognya. */
export function SchoolServiceCard({ templates }: { templates: SchoolTemplateDTO[] }) {
  const from = Math.min(...templates.map((t) => t.annualPrice));
  return (
    <article className="glass group flex h-full flex-col overflow-hidden rounded-2xl transition hover:border-accent/50">
      <Link href={HREF} className="relative block aspect-[4/3] overflow-hidden bg-gradient-to-br from-ink via-zbg to-emerald-950/40">
        <TemplateMockup slug={templates[0].slug} className="absolute left-[8%] top-[12%] w-[84%] transition duration-500 group-hover:scale-[1.04]" />
        <span className="absolute left-3 top-3 rounded-md bg-accent2 px-2 py-0.5 text-[11px] font-semibold text-white">Jasa</span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-semibold leading-snug text-crisp">
          <Link href={HREF} className="hover:text-accent2">
            Website Sekolah & Yayasan (.sch.id)
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-slate-400">{templates.length} template siap pakai untuk sekolah, madrasah, dan pondok pesantren. Beli putus atau langganan tahunan.</p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500">
          <Timer size={13} /> Selesai 3–7 hari kerja
        </p>
        <Link href={HREF} className="mt-2 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-accent2 hover:underline">
          <ExternalLink size={13} /> Lihat {templates.length} demo
        </Link>
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="text-lg font-bold text-crisp">
            <span className="mr-1 text-xs font-normal text-slate-400">Mulai</span>
            {formatRupiahID(from)}
            <span className="text-xs font-normal text-slate-400">/thn</span>
          </p>
          <Link href={HREF} className="btn btn-primary min-h-10 px-3.5 py-2 text-xs">
            Lihat paket
          </Link>
        </div>
      </div>
    </article>
  );
}
