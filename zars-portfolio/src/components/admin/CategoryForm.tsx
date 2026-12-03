"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveCategory } from "@/app/admin/_actions/categories";
import type { CategoryDTO } from "@/lib/types";
import { Field, inputError } from "./Field";
import { SubmitButton } from "./SubmitButton";
import { useAdminForm } from "./useAdminForm";

export function CategoryForm({ category }: { category?: CategoryDTO }) {
  const router = useRouter();
  const { errors: e, pending, onSubmit } = useAdminForm(saveCategory, (_s, form) => {
    if (category) router.push("/admin/categories");
    else form?.reset();
  });

  return (
    <form onSubmit={onSubmit} noValidate className="admin-card space-y-4 p-6">
      <h2 className="font-semibold text-slate-900">{category ? "Edit Kategori" : "Tambah Kategori"}</h2>
      {category && <input type="hidden" name="id" value={category.id} />}
      <Field label="Dipakai untuk" htmlFor="kind" error={e.kind} hint={category ? "Jenis tidak bisa diubah setelah dibuat." : undefined}>
        <select id="kind" name="kind" defaultValue={category?.kind ?? "PROJECT"} disabled={!!category} className={inputError(e.kind)}>
          <option value="PROJECT">Portofolio (proyek)</option>
          <option value="SKILL">Keahlian (skill)</option>
        </select>
        {category && <input type="hidden" name="kind" value={category.kind} />}
      </Field>
      <Field label="Nama (Indonesia)" htmlFor="name" error={e.name}>
        <input id="name" name="name" defaultValue={category?.name} placeholder="Editing Video" className={inputError(e.name)} />
      </Field>
      <Field label="Nama (English, opsional)" htmlFor="nameEn" error={e.nameEn}>
        <input id="nameEn" name="nameEn" defaultValue={category?.nameEn ?? ""} placeholder="Video Editing" className={inputError(e.nameEn)} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Slug" htmlFor="slug" error={e.slug} hint="Kosong = otomatis dari nama.">
          <input id="slug" name="slug" defaultValue={category?.slug ?? ""} className={inputError(e.slug) + " font-mono"} />
        </Field>
        <Field label="Urutan" htmlFor="sortOrder" error={e.sortOrder}>
          <input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={category?.sortOrder ?? 0} className={inputError(e.sortOrder)} />
        </Field>
      </div>
      <div className="flex gap-2 pt-2">
        {category && (
          <Link href="/admin/categories" className="admin-btn-secondary">
            Batal
          </Link>
        )}
        <SubmitButton pending={pending} className="admin-btn-primary flex-1">
          {category ? "Simpan Perubahan" : "Tambah Kategori"}
        </SubmitButton>
      </div>
    </form>
  );
}
