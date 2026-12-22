"use client";

import { useState } from "react";
import { updateProfile } from "@/app/admin/_actions/profile";
import type { ProfileDTO } from "@/lib/types";
import { BilingualField } from "./BilingualField";
import { Field, inputError } from "./Field";
import { ImageUpload } from "./ImageUpload";
import { SubmitButton } from "./SubmitButton";
import { useAdminForm } from "./useAdminForm";

function ColorField({ name, label, defaultValue, error }: { name: string; label: string; defaultValue: string; error?: string[] }) {
  const [value, setValue] = useState(defaultValue);
  const valid = /^#[0-9a-fA-F]{6}$/.test(value);
  return (
    <Field label={label} htmlFor={name} error={error}>
      <div className="flex gap-2">
        <input type="color" aria-label={`${label} picker`} value={valid ? value : "#000000"} onChange={(e) => setValue(e.target.value.toUpperCase())} className="h-[38px] w-12 cursor-pointer rounded-lg border border-slate-300 bg-white p-1" />
        <input id={name} name={name} value={value} onChange={(e) => setValue(e.target.value)} className={inputError(error) + " font-mono uppercase"} maxLength={7} />
      </div>
    </Field>
  );
}

export function ProfileForm({ profile }: { profile: ProfileDTO }) {
  const { errors: e, pending, onSubmit } = useAdminForm(updateProfile);

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 xl:grid-cols-3">
      <div className="space-y-6 xl:col-span-2">
        <section className="admin-card space-y-5 p-6">
          <h2 className="font-semibold text-slate-900">Identitas & Hero</h2>
          <Field label="Nama Tampilan" htmlFor="displayName" error={e.displayName}>
            <input id="displayName" name="displayName" defaultValue={profile.displayName} className={inputError(e.displayName)} />
          </Field>
          <BilingualField name="role" label="Peran / Sub-headline" defaultId={profile.role} defaultEn={profile.roleEn} errors={e} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Peran berganti di Hero (Indonesia)" htmlFor="roles" error={e.roles} hint="Pisahkan dengan koma: Web Developer, Desainer Grafis, Video Editor">
              <input id="roles" name="roles" defaultValue={profile.roles} className={inputError(e.roles)} />
            </Field>
            <Field label="Peran berganti (English, opsional)" htmlFor="rolesEn" error={e.rolesEn}>
              <input id="rolesEn" name="rolesEn" defaultValue={profile.rolesEn} className={inputError(e.rolesEn)} />
            </Field>
          </div>
          <BilingualField name="headline" label="Headline Utama" defaultId={profile.headline} defaultEn={profile.headlineEn} errors={e} hint='Teks setelah " — " diberi gradien logo.' />
          <BilingualField name="tagline" label="Tagline Hero" multiline rows={2} defaultId={profile.tagline} defaultEn={profile.taglineEn} errors={e} />
          <BilingualField name="bio" label="Bio (Tentang)" multiline rows={5} defaultId={profile.bio} defaultEn={profile.bioEn} errors={e} />
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Lokasi" htmlFor="location" error={e.location}>
              <input id="location" name="location" defaultValue={profile.location ?? ""} className={inputError(e.location)} />
            </Field>
            <Field label="Email Publik" htmlFor="email" error={e.email}>
              <input id="email" name="email" type="email" defaultValue={profile.email ?? ""} className={inputError(e.email)} />
            </Field>
          </div>
          <Field label="Alamat Lengkap" htmlFor="address" error={e.address} hint="Tampil di halaman Kontak (syarat payment gateway). Lokasi di atas tetap dipakai di hero & footer.">
            <textarea id="address" name="address" rows={2} defaultValue={profile.address ?? ""} className={inputError(e.address)} />
          </Field>
        </section>

        <section className="admin-card space-y-5 p-6">
          <h2 className="font-semibold text-slate-900">Kontak & Tautan Sosial</h2>
          <Field label="Nomor WhatsApp" htmlFor="whatsapp" error={e.whatsapp} hint="Mis. 081234567890 — dipakai tombol WhatsApp & bantuan pesanan.">
            <input id="whatsapp" name="whatsapp" inputMode="tel" defaultValue={profile.whatsapp ?? ""} className={inputError(e.whatsapp)} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            {(
              [
                ["instagramUrl", "Instagram"],
                ["youtubeUrl", "YouTube"],
                ["tiktokUrl", "TikTok"],
                ["behanceUrl", "Behance"],
                ["githubUrl", "GitHub"],
                ["linkedinUrl", "LinkedIn"],
              ] as const
            ).map(([key, label]) => (
              <Field key={key} label={label} htmlFor={key} error={e[key]}>
                <input id={key} name={key} type="url" defaultValue={profile[key] ?? ""} placeholder="https://" className={inputError(e[key])} />
              </Field>
            ))}
          </div>
        </section>
      </div>

      <div className="space-y-6">
        <section className="admin-card p-6">
          <p className="admin-label">Foto Profil</p>
          <ImageUpload name="avatarUrl" folder="profile" crop defaultValue={profile.avatarUrl} aspect="aspect-square" label="Upload foto profil" />
        </section>

        <section className="admin-card space-y-5 p-6">
          <h2 className="font-semibold text-slate-900">Status & Statistik</h2>
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" name="isAvailable" defaultChecked={profile.isAvailable} className="h-4 w-4 accent-orange-600" />
            <span className="text-sm text-slate-700">Tersedia untuk proyek (titik status berdenyut)</span>
          </label>
          <Field label="Teks Badge Status" htmlFor="statusText" error={e.statusText}>
            <input id="statusText" name="statusText" defaultValue={profile.statusText} className={inputError(e.statusText)} />
          </Field>
          <Field label="Teks Badge (English, opsional)" htmlFor="statusTextEn" error={e.statusTextEn}>
            <input id="statusTextEn" name="statusTextEn" defaultValue={profile.statusTextEn ?? ""} className={inputError(e.statusTextEn)} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Tahun Pengalaman" htmlFor="yearsExperience" error={e.yearsExperience}>
              <input id="yearsExperience" name="yearsExperience" type="number" min={0} defaultValue={profile.yearsExperience} className={inputError(e.yearsExperience)} />
            </Field>
            <Field label="Proyek Selesai" htmlFor="projectsCompleted" error={e.projectsCompleted}>
              <input id="projectsCompleted" name="projectsCompleted" type="number" min={0} defaultValue={profile.projectsCompleted} className={inputError(e.projectsCompleted)} />
            </Field>
          </div>
        </section>

        <section className="admin-card space-y-5 p-6">
          <h2 className="font-semibold text-slate-900">Pembayaran Transfer Manual</h2>
          <BilingualField
            name="paymentInfo"
            label="Instruksi transfer"
            multiline
            rows={3}
            maxLength={1000}
            defaultId={profile.paymentInfo}
            defaultEn={profile.paymentInfoEn}
            errors={e}
            hint="Bank, nomor rekening, atas nama. Tampil di halaman pesanan selama pembayaran online belum aktif."
          />
        </section>

        <section className="admin-card space-y-5 p-6">
          <div>
            <h2 className="font-semibold text-slate-900">Warna Aksen 3D & Glow</h2>
            <p className="mt-1 text-xs text-slate-500">Dipakai scene 3D hero, garis neon, tombol CTA, dan efek glow.</p>
          </div>
          <ColorField name="accentPrimary" label="Aksen Primer" defaultValue={profile.accentPrimary} error={e.accentPrimary} />
          <ColorField name="accentSecondary" label="Aksen Sekunder" defaultValue={profile.accentSecondary} error={e.accentSecondary} />
        </section>

        <SubmitButton pending={pending} className="admin-btn-primary w-full py-2.5">
          Simpan Profil
        </SubmitButton>
      </div>
    </form>
  );
}
