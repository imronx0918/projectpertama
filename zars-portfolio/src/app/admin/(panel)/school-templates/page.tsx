import { ExternalLink, Pencil, RotateCcw, School } from "lucide-react";
import Link from "next/link";
import { restoreSchoolTemplates, toggleSchoolTemplateActive } from "@/app/admin/_actions/school-templates";
import { ActionButton } from "@/components/admin/ActionButton";
import { FeaturedToggle } from "@/components/admin/FeaturedToggle";
import { PageHeader } from "@/components/admin/PageHeader";
import { prisma } from "@/lib/prisma";
import { SCHOOL_DEMO_SLUGS, formatRupiahID } from "@/lib/school-templates";

export const metadata = { title: "Template Website Sekolah" };

export default async function AdminSchoolTemplatesPage() {
  const templates = await prisma.schoolTemplate.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  const missing = SCHOOL_DEMO_SLUGS.length - templates.filter((t) => (SCHOOL_DEMO_SLUGS as readonly string[]).includes(t.slug)).length;

  return (
    <>
      <PageHeader
        title="Template Website Sekolah"
        description="Paket di katalog /layanan/website-sekolah beserta live demo-nya. Atur harga, fitur, badge, urutan, dan status tampil."
        actions={
          <a href="/layanan/website-sekolah" target="_blank" rel="noopener noreferrer" className="admin-btn-secondary">
            <ExternalLink size={16} /> Lihat katalog
          </a>
        }
      />

      {missing > 0 && (
        <div className="admin-card mb-6 flex flex-col gap-3 border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-amber-900">
            {templates.length === 0
              ? "Belum ada template di database — katalog sementara memakai data bawaan."
              : `${missing} template bawaan belum ada di database.`}{" "}
            Tambahkan agar bisa diatur dari sini.
          </p>
          <ActionButton action={restoreSchoolTemplates} className="admin-btn-primary shrink-0">
            <RotateCcw size={16} /> Tambahkan template bawaan
          </ActionButton>
        </div>
      )}

      {templates.length === 0 ? (
        <div className="admin-card flex flex-col items-center gap-3 p-12 text-center">
          <School size={32} className="text-slate-300" />
          <p className="font-medium">Belum ada template tersimpan.</p>
        </div>
      ) : (
        <div className="admin-card overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Template</th>
                <th className="px-4 py-3 font-medium">Beli Putus</th>
                <th className="px-4 py-3 font-medium">Langganan / thn</th>
                <th className="px-4 py-3 font-medium">Badge</th>
                <th className="px-4 py-3 font-medium">Urutan</th>
                <th className="px-4 py-3 font-medium">Tampil</th>
                <th className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {templates.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-3">
                    <p className="flex items-center gap-2 font-medium text-slate-900">
                      <span className="h-3 w-3 rounded-full" style={{ background: t.themeColor }} aria-hidden /> {t.name}
                    </p>
                    <p className="mt-0.5 max-w-xs truncate text-xs text-slate-500">{t.targetAudience}</p>
                    <p className="font-mono text-xs text-slate-400">/demo/sekolah/{t.slug}</p>
                  </td>
                  <td className="px-4 py-3 font-medium tabular-nums">{formatRupiahID(t.oneTimePrice)}</td>
                  <td className="px-4 py-3 font-medium tabular-nums">{formatRupiahID(t.annualPrice)}</td>
                  <td className="px-4 py-3">
                    {t.badge ? <span className="rounded-full bg-orange-50 px-2 py-0.5 text-xs font-medium text-orange-700">{t.badge}</span> : <span className="text-slate-400">—</span>}
                  </td>
                  <td className="px-4 py-3 font-mono text-xs text-slate-500">#{t.sortOrder}</td>
                  <td className="px-4 py-3">
                    <FeaturedToggle id={t.id} featured={t.isActive} action={toggleSchoolTemplateActive} label={`Tampilkan ${t.name} di katalog`} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex justify-end gap-1">
                      <a href={`/demo/sekolah/${t.slug}`} target="_blank" rel="noopener noreferrer" title="Buka live demo" className="admin-btn px-2 py-1.5 text-slate-500 hover:bg-slate-100">
                        <ExternalLink size={15} />
                      </a>
                      <Link href={`/admin/school-templates/${t.id}/edit`} title="Edit" className="admin-btn px-2 py-1.5 text-slate-500 hover:bg-slate-100">
                        <Pencil size={15} />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-4 text-xs text-slate-500">Template yang dinonaktifkan hilang dari katalog dan live demo-nya hanya bisa dibuka saat Anda masuk sebagai admin.</p>
    </>
  );
}
