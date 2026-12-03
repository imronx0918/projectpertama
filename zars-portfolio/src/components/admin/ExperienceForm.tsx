"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveExperience } from "@/app/admin/_actions/experiences";
import { EXPERIENCE_TYPES } from "@/lib/constants";
import type { ExperienceDTO } from "@/lib/types";
import { Field, inputError } from "./Field";
import { SubmitButton } from "./SubmitButton";
import { useAdminForm } from "./useAdminForm";

const TYPE_LABEL: Record<string, string> = { WORK: "Pekerjaan / Karier", EDUCATION: "Pendidikan", CERTIFICATION: "Sertifikasi" };
const toMonth = (d?: Date | null) => (d ? new Date(d).toISOString().slice(0, 7) : "");

export function ExperienceForm({ experience }: { experience?: ExperienceDTO }) {
  const router = useRouter();
  const [current, setCurrent] = useState(experience ? !experience.endDate : false);
  const { errors: e, pending, onSubmit } = useAdminForm(saveExperience, (_s, form) => {
    if (experience) router.push("/admin/experiences");
    else {
      form?.reset();
      setCurrent(false);
    }
  });

  return (
    <form onSubmit={onSubmit} noValidate className="admin-card space-y-4 p-6">
      <h2 className="font-semibold text-slate-900">{experience ? "Edit Riwayat" : "Tambah Riwayat"}</h2>
      {experience && <input type="hidden" name="id" value={experience.id} />}
      <Field label="Jenis" htmlFor="type" error={e.type}>
        <select id="type" name="type" defaultValue={experience?.type ?? "WORK"} className={inputError(e.type)}>
          {Object.keys(EXPERIENCE_TYPES).map((k) => (
            <option key={k} value={k}>
              {TYPE_LABEL[k]}
            </option>
          ))}
        </select>
      </Field>
      <Field label="Peran / Posisi / Gelar" htmlFor="role" error={e.role}>
        <input id="role" name="role" defaultValue={experience?.role} placeholder="Desainer Grafis" className={inputError(e.role)} />
      </Field>
      <Field label="Peran (English, opsional)" htmlFor="roleEn" error={e.roleEn}>
        <input id="roleEn" name="roleEn" defaultValue={experience?.roleEn ?? ""} placeholder="Graphic Designer" className={inputError(e.roleEn)} />
      </Field>
      <Field label="Instansi" htmlFor="organization" error={e.organization}>
        <input id="organization" name="organization" defaultValue={experience?.organization} placeholder="PT …, Universitas …" className={inputError(e.organization)} />
      </Field>
      <Field label="Lokasi (opsional)" htmlFor="location" error={e.location}>
        <input id="location" name="location" defaultValue={experience?.location ?? ""} placeholder="Jakarta / Remote" className={inputError(e.location)} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Mulai" htmlFor="startDate" error={e.startDate}>
          <input id="startDate" name="startDate" type="month" defaultValue={toMonth(experience?.startDate)} className={inputError(e.startDate)} />
        </Field>
        <Field label="Selesai" htmlFor="endDate" error={e.endDate}>
          {current ? (
            <>
              <input type="hidden" name="endDate" value="" />
              <input disabled value="Sekarang" className="admin-input bg-slate-100 text-slate-500" />
            </>
          ) : (
            <input id="endDate" name="endDate" type="month" defaultValue={toMonth(experience?.endDate)} className={inputError(e.endDate)} />
          )}
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm text-slate-700">
        <input type="checkbox" checked={current} onChange={(ev) => setCurrent(ev.target.checked)} className="h-4 w-4 accent-orange-600" />
        Masih berlangsung / tanpa tanggal selesai (sertifikasi)
      </label>
      <Field label="Deskripsi" htmlFor="description" error={e.description}>
        <textarea id="description" name="description" rows={4} defaultValue={experience?.description} className={inputError(e.description)} />
      </Field>
      <Field label="Deskripsi (English, opsional)" htmlFor="descriptionEn" error={e.descriptionEn} hint="Kosong = tampil versi Indonesia.">
        <textarea id="descriptionEn" name="descriptionEn" rows={4} defaultValue={experience?.descriptionEn ?? ""} className={inputError(e.descriptionEn)} />
      </Field>
      <Field label="Urutan" htmlFor="sortOrder" error={e.sortOrder} hint="Angka kecil tampil lebih dulu di timeline.">
        <input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={experience?.sortOrder ?? 0} className={inputError(e.sortOrder)} />
      </Field>
      <div className="flex gap-2 pt-2">
        {experience && (
          <Link href="/admin/experiences" className="admin-btn-secondary">
            Batal
          </Link>
        )}
        <SubmitButton pending={pending} className="admin-btn-primary flex-1">
          {experience ? "Simpan Perubahan" : "Tambah Riwayat"}
        </SubmitButton>
      </div>
    </form>
  );
}
