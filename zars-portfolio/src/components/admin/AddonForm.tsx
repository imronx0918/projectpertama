"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { saveAddon } from "@/app/admin/_actions/addons";
import { Field, inputError } from "./Field";
import { SubmitButton } from "./SubmitButton";
import { useAdminForm } from "./useAdminForm";

type Addon = { id: string; name: string; nameEn: string; price: number; forever: boolean; isActive: boolean; sortOrder: number };

export function AddonForm({ addon }: { addon?: Addon }) {
  const router = useRouter();
  const { errors: e, pending, onSubmit } = useAdminForm(saveAddon, (_s, form) => {
    if (addon) router.push("/admin/addons");
    else form?.reset();
  });
  return (
    <form onSubmit={onSubmit} noValidate className="admin-card space-y-4 p-6">
      <h2 className="font-semibold text-slate-900">{addon ? "Edit Layanan Tambahan" : "Tambah Layanan Tambahan"}</h2>
      {addon && <input type="hidden" name="id" value={addon.id} />}
      <Field label="Nama (Indonesia)" htmlFor="name" error={e.name}>
        <input id="name" name="name" defaultValue={addon?.name} placeholder="Layanan Kilat (< 6 jam selesai)" className={inputError(e.name)} />
      </Field>
      <Field label="Nama (English, opsional)" htmlFor="nameEn" error={e.nameEn}>
        <input id="nameEn" name="nameEn" defaultValue={addon?.nameEn ?? ""} placeholder="Express service" className={inputError(e.nameEn)} />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Harga (Rp)" htmlFor="price" error={e.price}>
          <input id="price" name="price" type="number" min={1000} step={1000} inputMode="numeric" defaultValue={addon?.price ?? ""} className={inputError(e.price)} />
        </Field>
        <Field label="Urutan" htmlFor="sortOrder" error={e.sortOrder}>
          <input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={addon?.sortOrder ?? 0} className={inputError(e.sortOrder)} />
        </Field>
      </div>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="isActive" defaultChecked={addon?.isActive ?? true} className="h-4 w-4 accent-red-600" /> Tampilkan & bisa dipesan
      </label>
      <label className="flex items-start gap-2 text-sm">
        <input type="checkbox" name="forever" defaultChecked={addon?.forever ?? false} className="mt-0.5 h-4 w-4 accent-red-600" />
        <span>
          Membuat masa aktif undangan <b>selamanya</b>
          <span className="block text-xs text-slate-500">Centang hanya untuk add-on perpanjangan masa aktif.</span>
        </span>
      </label>
      <div className="flex gap-2 pt-2">
        {addon && (
          <Link href="/admin/addons" className="admin-btn-secondary">
            Batal
          </Link>
        )}
        <SubmitButton pending={pending} className="admin-btn-primary flex-1">
          {addon ? "Simpan Perubahan" : "Tambah"}
        </SubmitButton>
      </div>
    </form>
  );
}
