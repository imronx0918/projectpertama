"use client";

import { useState } from "react";
import { updateProfile } from "@/app/admin/_actions/profile";
import type { ProfileDTO } from "@/lib/types";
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
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Nama Tampilan" htmlFor="displayName" error={e.displayName}>
              <input id="displayName" name="displayName" defaultValue={profile.displayName} className={inputError(e.displayName)} />
            </Field>
            <Field label="Peran / Sub-headline" htmlFor="role" error={e.role}>
              <input id="role" name="role" defaultValue={profile.role} className={inputError(e.role)} />
            </Field>
          </div>
          <Field label="Headline Utama" htmlFor="headline" error={e.headline} hint='Teks setelah " — " otomatis diberi gradien aksen.'>
            <input id="headline" name="headline" defaultValue={profile.headline} className={inputError(e.headline)} />
          </Field>
          <Field label="Tagline Hero" htmlFor="tagline" error={e.tagline}>
            <textarea id="tagline" name="tagline" rows={2} defaultValue={profile.tagline} className={inputError(e.tagline)} />
          </Field>
          <Field label="Bio (About)" htmlFor="bio" error={e.bio}>
            <textarea id="bio" name="bio" rows={5} defaultValue={profile.bio} className={inputError(e.bio)} />
          </Field>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field label="Lokasi" htmlFor="location" error={e.location}>
              <input id="location" name="location" defaultValue={profile.location ?? ""} className={inputError(e.location)} />
            </Field>
            <Field label="Email Publik" htmlFor="email" error={e.email}>
              <input id="email" name="email" type="email" defaultValue={profile.email ?? ""} className={inputError(e.email)} />
            </Field>
          </div>
        </section>

        <section className="admin-card space-y-5 p-6">
          <h2 className="font-semibold text-slate-900">Tautan Sosial</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {(
              [
                ["githubUrl", "GitHub"],
                ["linkedinUrl", "LinkedIn"],
                ["instagramUrl", "Instagram"],
                ["tiktokUrl", "TikTok"],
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
          <ImageUpload name="avatarUrl" folder="profile" defaultValue={profile.avatarUrl} aspect="aspect-square" label="Upload foto profil" />
        </section>

        <section className="admin-card space-y-5 p-6">
          <h2 className="font-semibold text-slate-900">Status & Statistik</h2>
          <label className="flex cursor-pointer items-center gap-3">
            <input type="checkbox" name="isAvailable" defaultChecked={profile.isAvailable} className="h-4 w-4 accent-emerald-600" />
            <span className="text-sm text-slate-700">Tersedia untuk proyek (badge hijau berdenyut)</span>
          </label>
          <Field label="Teks Badge Status" htmlFor="statusText" error={e.statusText}>
            <input id="statusText" name="statusText" defaultValue={profile.statusText} className={inputError(e.statusText)} />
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
