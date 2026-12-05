"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveProduct } from "@/app/admin/_actions/products";
import { slugify } from "@/lib/utils";
import { BilingualField } from "./BilingualField";
import { Field, inputError } from "./Field";
import { TEMPLATE_KEYS, TEMPLATE_NAMES } from "@/invitations/template-keys";
import { PRODUCT_CATEGORIES, type ProductCategory } from "@/lib/constants";

const CATEGORY_LABEL: Record<ProductCategory, string> = { undangan: "Undangan Digital", website: "Website", office: "Pengetikan & Office", desain: "Desain Grafis", editing: "Template Editing (video/foto)", digital: "Produk Digital", lainnya: "Lainnya" };
import { GalleryInput } from "./GalleryInput";
import { ImageUpload } from "./ImageUpload";
import { ProductFileUpload } from "./ProductFileUpload";
import { SubmitButton } from "./SubmitButton";
import { useAdminForm } from "./useAdminForm";

export type ProductFormValue = {
  id: string; type: string; slug: string; title: string; titleEn: string | null; summary: string; summaryEn: string | null;
  description: string; descriptionEn: string | null; price: number; thumbnail: string | null; gallery: string[];
  filePath: string | null; fileName: string | null; deliveryDays: number | null; briefHint: string | null; briefHintEn: string | null;
  isActive: boolean; sortOrder: number; category: string; demoUrl: string | null; customPrice: number | null; priceHemat: number | null; templateKey: string | null;
};

export function ProductForm({ product }: { product?: ProductFormValue }) {
  const router = useRouter();
  const { errors: e, pending, onSubmit } = useAdminForm(saveProduct, () => {
    router.push("/admin/products");
    router.refresh();
  });
  const [type, setType] = useState(product?.type ?? "DIGITAL");
  const [title, setTitle] = useState(product?.title ?? "");
  const [slug, setSlug] = useState(product?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(product));

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-3">
      {product && <input type="hidden" name="id" value={product.id} />}

      <div className="admin-card space-y-5 p-6 lg:col-span-2">
        <Field label="Jenis Produk" error={e.type}>
          <div className="grid grid-cols-3 gap-2">
            {(
              [
                ["DIGITAL", "Produk Digital", "Pembeli langsung unduh setelah bayar"],
                ["SERVICE", "Jasa", "Pembeli isi brief, Anda kerjakan"],
                ["INVITATION", "Undangan", "Pembeli isi sendiri, tayang di /u/alamat"],
              ] as const
            ).map(([v, label, hint]) => (
              <label key={v} className={"cursor-pointer rounded-lg border p-3 " + (type === v ? "border-red-500 bg-red-50" : "border-slate-200")}>
                <input type="radio" name="type" value={v} checked={type === v} onChange={() => setType(v)} className="sr-only" />
                <span className="block text-sm font-medium">{label}</span>
                <span className="text-xs text-slate-500">{hint}</span>
              </label>
            ))}
          </div>
        </Field>

        <Field label="Nama Produk (Indonesia)" htmlFor="title" error={e.title}>
          <input
            id="title"
            name="title"
            value={title}
            onChange={(ev) => {
              setTitle(ev.target.value);
              if (!slugTouched) setSlug(slugify(ev.target.value));
            }}
            className={inputError(e.title)}
          />
        </Field>
        <Field label="Nama (English, opsional)" htmlFor="titleEn" error={e.titleEn} hint="Kosong = tampil versi Indonesia.">
          <input id="titleEn" name="titleEn" defaultValue={product?.titleEn ?? ""} className={inputError(e.titleEn)} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Slug (URL)" htmlFor="slug" error={e.slug} hint={`/shop/${slug || "slug-produk"}`}>
            <input
              id="slug"
              name="slug"
              value={slug}
              onChange={(ev) => {
                setSlugTouched(true);
                setSlug(slugify(ev.target.value));
              }}
              className={inputError(e.slug) + " font-mono"}
            />
          </Field>
          {type === "INVITATION" && (
            <Field label="Harga Paket Hemat (Rp, opsional)" htmlFor="priceHemat" error={e.priceHemat} hint="Swalayan: pembeli mengisi sendiri, aktif 6 bulan. Kosongkan bila tidak dijual.">
              <input id="priceHemat" name="priceHemat" type="number" min={1000} step={1000} inputMode="numeric" defaultValue={product?.priceHemat ?? ""} className={inputError(e.priceHemat)} />
            </Field>
          )}
          <Field label={type === "INVITATION" ? "Harga Paket Terima Beres (Rp)" : "Harga (Rp)"} htmlFor="price" error={e.price} hint={type === "INVITATION" ? "Paling diminati: data diinput admin, aktif 1 tahun." : "Angka saja, mis. 49000"}>
            <input id="price" name="price" type="number" min={1000} step={1000} inputMode="numeric" defaultValue={product?.price ?? ""} className={inputError(e.price)} />
          </Field>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          {type === "INVITATION" ? (
            <Field label="Template undangan" htmlFor="templateKey" error={e.templateKey} hint="Kategori otomatis Undangan; demo otomatis /u/demo-<template> bila link demo kosong.">
              <select id="templateKey" name="templateKey" defaultValue={product?.templateKey ?? ""} className={inputError(e.templateKey)}>
                <option value="">— Pilih template —</option>
                {TEMPLATE_KEYS.map((k) => (
                  <option key={k} value={k}>
                    {TEMPLATE_NAMES[k]}
                  </option>
                ))}
              </select>
            </Field>
          ) : (
          <Field label="Kategori" htmlFor="category" error={e.category} hint="Menentukan tab di halaman toko.">
            <select id="category" name="category" defaultValue={product?.category ?? "lainnya"} className={inputError(e.category)}>
              {PRODUCT_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABEL[c]}
                </option>
              ))}
            </select>
          </Field>
          )}
          {type !== "DIGITAL" && (
            <Field
              label={type === "INVITATION" ? "Harga Paket Eksklusif (Rp, opsional)" : "Harga Custom (Rp, opsional)"}
              htmlFor="customPrice"
              error={e.customPrice}
              hint={type === "INVITATION" ? "Desain custom & prioritas. Harus lebih mahal dari Terima Beres." : "Kosongkan bila tidak ada versi custom. Harus lebih mahal dari harga template."}
            >
              <input id="customPrice" name="customPrice" type="number" min={1000} step={1000} inputMode="numeric" defaultValue={product?.customPrice ?? ""} className={inputError(e.customPrice)} />
            </Field>
          )}
        </div>
        <Field label="Link Demo (opsional)" htmlFor="demoUrl" error={e.demoUrl} hint="Contoh hasil yang bisa dibuka calon pembeli, mis. https://demo.zars.my.id/lembaga">
          <input id="demoUrl" name="demoUrl" type="url" inputMode="url" placeholder="https://" defaultValue={product?.demoUrl ?? ""} className={inputError(e.demoUrl)} />
        </Field>

        <BilingualField name="summary" label="Ringkasan" multiline rows={2} maxLength={200} defaultId={product?.summary} defaultEn={product?.summaryEn} errors={e} hint="Tampil di kartu produk." />
        <BilingualField name="description" label="Deskripsi & Isi Paket" multiline rows={7} defaultId={product?.description} defaultEn={product?.descriptionEn} errors={e} hint="Pisahkan paragraf dengan baris kosong." />

        {type === "SERVICE" && (
          <>
            <Field label="Estimasi Pengerjaan (hari)" htmlFor="deliveryDays" error={e.deliveryDays}>
              <input id="deliveryDays" name="deliveryDays" type="number" min={1} max={365} defaultValue={product?.deliveryDays ?? ""} className={inputError(e.deliveryDays)} />
            </Field>
            <BilingualField name="briefHint" label="Petunjuk Brief untuk Pembeli" multiline rows={2} maxLength={500} defaultId={product?.briefHint} defaultEn={product?.briefHintEn} errors={e} hint="Mis. nama usaha, warna favorit, contoh referensi." />
          </>
        )}
      </div>

      <div className="space-y-6">
        {type === "DIGITAL" && (
          <div className="admin-card p-6">
            <p className="admin-label">Berkas Unduhan</p>
            <ProductFileUpload defaultPath={product?.filePath} defaultName={product?.fileName} error={e.filePath} />
          </div>
        )}
        <div className="admin-card p-6">
          <p className="admin-label">Gambar Sampul</p>
          <ImageUpload name="thumbnail" folder="products" defaultValue={product?.thumbnail} aspect="aspect-[4/3]" />
          {e.thumbnail && <p className="mt-1 text-xs text-red-600">{e.thumbnail[0]}</p>}
        </div>
        <div className="admin-card p-6">
          <p className="admin-label">Galeri Pratinjau</p>
          <GalleryInput name="gallery" folder="products" defaultValue={product?.gallery} />
        </div>
        <div className="admin-card space-y-5 p-6">
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" name="isActive" defaultChecked={product?.isActive ?? true} className="mt-0.5 h-4 w-4 accent-red-600" />
            <span>
              <span className="block text-sm font-medium text-slate-800">Aktif (dijual)</span>
              <span className="text-xs text-slate-500">Nonaktif = tersembunyi dari toko, pesanan lama tetap bisa diunduh.</span>
            </span>
          </label>
          <Field label="Urutan" htmlFor="sortOrder" error={e.sortOrder} hint="Angka kecil tampil lebih dulu.">
            <input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={product?.sortOrder ?? 0} className={inputError(e.sortOrder)} />
          </Field>
        </div>
        <div className="flex gap-2">
          <Link href="/admin/products" className="admin-btn-secondary">
            <ArrowLeft size={16} /> Batal
          </Link>
          <SubmitButton pending={pending} className="admin-btn-primary flex-1">{product ? "Simpan Perubahan" : "Tambah Produk"}</SubmitButton>
        </div>
      </div>
    </form>
  );
}
