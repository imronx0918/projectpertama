"use client";

import { ArrowLeft, ExternalLink } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveSchoolTemplate } from "@/app/admin/_actions/school-templates";
import { formatRupiahID } from "@/lib/school-templates";
import { Field, inputError } from "./Field";
import { SubmitButton } from "./SubmitButton";
import { useAdminForm } from "./useAdminForm";

export type SchoolTemplateFormValue = {
  id: string; name: string; slug: string; tagline: string; targetAudience: string; themeColor: string; oneTimePrice: number; annualPrice: number;
  badge: string | null; features: string[]; highlights: string[]; isActive: boolean; sortOrder: number;
};

export function SchoolTemplateForm({ template: t }: { template: SchoolTemplateFormValue }) {
  const router = useRouter();
  const { errors: e, pending, onSubmit } = useAdminForm(saveSchoolTemplate, () => {
    router.push("/admin/school-templates");
    router.refresh();
  });
  const [oneTime, setOneTime] = useState(String(t.oneTimePrice));
  const [annual, setAnnual] = useState(String(t.annualPrice));
  const rupiah = (v: string) => (/^\d+$/.test(v) ? formatRupiahID(Number(v)) : "—");

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-3">
      <input type="hidden" name="id" value={t.id} />

      <div className="admin-card space-y-5 p-6 lg:col-span-2">
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Nama Template" htmlFor="name" error={e.name}>
            <input id="name" name="name" defaultValue={t.name} className={inputError(e.name)} />
          </Field>
          <Field label="Badge (opsional)" htmlFor="badge" error={e.badge} hint="Mis. Terlaris, Paling Diminati. Kosong = tanpa badge.">
            <input id="badge" name="badge" defaultValue={t.badge ?? ""} maxLength={40} className={inputError(e.badge)} />
          </Field>
        </div>
        <Field label="Tagline" htmlFor="tagline" error={e.tagline} hint="Satu kalimat singkat di kartu katalog.">
          <textarea id="tagline" name="tagline" rows={2} maxLength={200} defaultValue={t.tagline} className={inputError(e.tagline)} />
        </Field>
        <Field label="Target Sekolah" htmlFor="targetAudience" error={e.targetAudience}>
          <input id="targetAudience" name="targetAudience" defaultValue={t.targetAudience} className={inputError(e.targetAudience)} />
        </Field>
        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Harga Beli Putus (Rp)" htmlFor="oneTimePrice" error={e.oneTimePrice} hint={rupiah(oneTime)}>
            <input id="oneTimePrice" name="oneTimePrice" type="number" min={50000} step={50000} inputMode="numeric" value={oneTime} onChange={(ev) => setOneTime(ev.target.value)} className={inputError(e.oneTimePrice)} />
          </Field>
          <Field label="Harga Langganan per Tahun (Rp)" htmlFor="annualPrice" error={e.annualPrice} hint={rupiah(annual)}>
            <input id="annualPrice" name="annualPrice" type="number" min={50000} step={50000} inputMode="numeric" value={annual} onChange={(ev) => setAnnual(ev.target.value)} className={inputError(e.annualPrice)} />
          </Field>
        </div>
        <Field label="Fitur Utama" htmlFor="features" error={e.features} hint="Satu fitur per baris (maks 12). Tampil sebagai daftar centang di kartu.">
          <textarea id="features" name="features" rows={9} defaultValue={t.features.join("\n")} className={inputError(e.features)} />
        </Field>
        <Field label="Keunggulan (opsional)" htmlFor="highlights" error={e.highlights} hint="Satu keunggulan per baris (maks 6). Tampil sebagai label kecil.">
          <textarea id="highlights" name="highlights" rows={4} defaultValue={t.highlights.join("\n")} className={inputError(e.highlights)} />
        </Field>
      </div>

      <div className="space-y-6">
        <div className="admin-card space-y-3 p-6 text-sm">
          <p className="admin-label">Terhubung ke demo</p>
          <p className="flex items-center gap-2">
            <span className="h-4 w-4 rounded-full ring-1 ring-slate-200" style={{ background: t.themeColor }} aria-hidden />
            <span className="font-mono text-xs text-slate-600">{t.themeColor}</span>
          </p>
          <p className="font-mono text-xs text-slate-500">/demo/sekolah/{t.slug}</p>
          <a href={`/demo/sekolah/${t.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-red-700 hover:underline">
            Buka live demo <ExternalLink size={14} />
          </a>
          <p className="text-xs text-slate-500">Slug & warna tema mengikuti desain demo, jadi tidak diubah dari sini.</p>
        </div>
        <div className="admin-card space-y-5 p-6">
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" name="isActive" defaultChecked={t.isActive} className="mt-0.5 h-4 w-4 accent-red-600" />
            <span>
              <span className="block text-sm font-medium text-slate-800">Tampil di katalog</span>
              <span className="text-xs text-slate-500">Nonaktif = disembunyikan dari katalog dan live demo.</span>
            </span>
          </label>
          <Field label="Urutan" htmlFor="sortOrder" error={e.sortOrder} hint="Angka kecil tampil lebih dulu.">
            <input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={t.sortOrder} className={inputError(e.sortOrder)} />
          </Field>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/school-templates" className="admin-btn-secondary">
            <ArrowLeft size={16} /> Batal
          </Link>
          <SubmitButton pending={pending} className="admin-btn-primary flex-1">
            Simpan Perubahan
          </SubmitButton>
        </div>
      </div>
    </form>
  );
}
