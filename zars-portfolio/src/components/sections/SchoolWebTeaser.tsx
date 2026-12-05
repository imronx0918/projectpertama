import { ArrowRight, GraduationCap } from "lucide-react";
import Link from "next/link";
import { TemplateMockup } from "@/components/school-web/TemplateMockup";
import { Reveal } from "@/components/ui/Reveal";
import { formatRupiahShort, type SchoolTemplateDTO } from "@/lib/school-templates";

/** Cuplikan layanan website sekolah di beranda (teks Indonesia: layanan khusus sekolah di Indonesia). */
export function SchoolWebTeaser({ templates }: { templates: SchoolTemplateDTO[] }) {
  if (!templates.length) return null;
  const from = Math.min(...templates.map((t) => t.annualPrice));
  return (
    <section id="website-sekolah" className="relative py-20 sm:py-24">
      <div className="container">
        <div className="relative grid items-center gap-10 overflow-hidden rounded-3xl border border-white/10 bg-gradient-to-br from-ink via-zbg to-emerald-950/40 p-6 sm:p-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-6">
            <span className="section-label">
              <GraduationCap size={14} /> Layanan khusus sekolah
            </span>
            <h2 className="section-title mt-4">Jasa Website Sekolah dengan domain .sch.id</h2>
            <p className="mt-4 text-slate-400">
              Tiga template siap pakai untuk SD/SMP, SMK/SMA, hingga yayasan & pondok pesantren — lengkap dengan Live Demo yang bisa dicoba. Mulai{" "}
              <span className="font-semibold text-crisp">{formatRupiahShort(from)}/tahun</span>.
            </p>
            <ul className="mt-5 flex flex-wrap gap-2">
              {templates.map((t) => (
                <li key={t.slug} className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-slate-300">
                  <span className="h-2 w-2 rounded-full" style={{ background: t.themeColor }} /> {t.name}
                </li>
              ))}
            </ul>
            <Link href="/layanan/website-sekolah" className="btn-primary mt-7 px-6 py-3">
              Lihat Paket & Live Demo <ArrowRight size={16} />
            </Link>
          </Reveal>
          <Reveal delay={0.1} className="relative hidden aspect-[16/10] sm:block lg:col-span-6">
            <TemplateMockup slug="cendekia-modern" className="absolute left-0 top-0 w-[72%] -rotate-2" />
            <TemplateMockup slug="al-mizan-terpadu" className="absolute bottom-0 right-0 w-[72%] rotate-2" />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
