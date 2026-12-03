"use client";

import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { saveProject } from "@/app/admin/_actions/projects";
import type { CategoryDTO, ProjectDTO } from "@/lib/types";
import { slugify } from "@/lib/utils";
import { BilingualField } from "./BilingualField";
import { Field, inputError } from "./Field";
import { GalleryInput } from "./GalleryInput";
import { ImageUpload } from "./ImageUpload";
import { SubmitButton } from "./SubmitButton";
import { TagInput } from "./TagInput";
import { useAdminForm } from "./useAdminForm";

export function ProjectForm({ project, categories }: { project?: ProjectDTO; categories: CategoryDTO[] }) {
  const router = useRouter();
  const { errors: e, pending, onSubmit } = useAdminForm(saveProject, () => {
    router.push("/admin/projects");
    router.refresh();
  });
  const [title, setTitle] = useState(project?.title ?? "");
  const [slug, setSlug] = useState(project?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(project));

  return (
    <form onSubmit={onSubmit} noValidate className="grid gap-6 lg:grid-cols-3">
      {project && <input type="hidden" name="id" value={project.id} />}

      <div className="admin-card space-y-5 p-6 lg:col-span-2">
        <Field label="Judul Proyek (Indonesia)" htmlFor="title" error={e.title}>
          <input
            id="title"
            name="title"
            value={title}
            onChange={(ev) => {
              setTitle(ev.target.value);
              if (!slugTouched) setSlug(slugify(ev.target.value));
            }}
            className={inputError(e.title)}
            placeholder="Identitas Visual Kedai Kopi"
          />
        </Field>
        <Field label="Judul (English, opsional)" htmlFor="titleEn" error={e.titleEn} hint="Kosong = tampil versi Indonesia.">
          <input id="titleEn" name="titleEn" defaultValue={project?.titleEn ?? ""} className={inputError(e.titleEn)} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Slug (URL)" htmlFor="slug" error={e.slug} hint={`/projects/${slug || "slug-proyek"}`}>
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
          <Field label="Kategori" htmlFor="categoryId" error={e.categoryId} hint={categories.length ? undefined : "Buat kategori dulu di menu Kategori."}>
            <select id="categoryId" name="categoryId" defaultValue={project?.categoryId ?? categories[0]?.id} className={inputError(e.categoryId)}>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
        </div>

        <BilingualField name="summary" label="Ringkasan" multiline rows={2} maxLength={280} defaultId={project?.summary} defaultEn={project?.summaryEn} errors={e} hint="Tampil di kartu (maks 280 karakter)." />

        <BilingualField name="description" label="Deskripsi Lengkap" multiline rows={8} defaultId={project?.description} defaultEn={project?.descriptionEn} errors={e} hint="Pisahkan paragraf dengan baris kosong." />

        <Field label="Video YouTube (opsional)" htmlFor="videoUrl" error={e.videoUrl} hint="Untuk karya video: tampil sebagai pemutar di halaman detail.">
          <input id="videoUrl" name="videoUrl" type="url" defaultValue={project?.videoUrl ?? ""} placeholder="https://youtu.be/…" className={inputError(e.videoUrl)} />
        </Field>

        <Field label="Alat & Teknologi" error={e.techStack} hint="Mis. Photoshop, Premiere Pro, Next.js, Excel.">
          <TagInput name="techStack" defaultValue={project?.techStack} invalid={!!e.techStack} />
        </Field>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Link Demo / Live Preview" htmlFor="demoUrl" error={e.demoUrl}>
            <input id="demoUrl" name="demoUrl" type="url" defaultValue={project?.demoUrl ?? ""} placeholder="https://" className={inputError(e.demoUrl)} />
          </Field>
          <Field label="Link Repository" htmlFor="repoUrl" error={e.repoUrl}>
            <input id="repoUrl" name="repoUrl" type="url" defaultValue={project?.repoUrl ?? ""} placeholder="https://github.com/…" className={inputError(e.repoUrl)} />
          </Field>
        </div>
      </div>

      <div className="space-y-6">
        <div className="admin-card p-6">
          <p className="admin-label">Thumbnail</p>
          <ImageUpload name="thumbnail" folder="projects" defaultValue={project?.thumbnail} />
          {e.thumbnail && <p className="mt-1 text-xs text-red-600">{e.thumbnail[0]}</p>}
        </div>

        <div className="admin-card p-6">
          <p className="admin-label">Galeri</p>
          <GalleryInput name="gallery" folder="projects" defaultValue={project?.gallery} />
          {e.gallery && <p className="mt-1 text-xs text-red-600">{e.gallery[0]}</p>}
        </div>

        <div className="admin-card space-y-5 p-6">
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" name="featured" defaultChecked={project?.featured} className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-orange-600" />
            <span>
              <span className="block text-sm font-medium text-slate-800">Featured</span>
              <span className="text-xs text-slate-500">Tampil paling depan di bagian Portofolio.</span>
            </span>
          </label>
          <Field label="Urutan" htmlFor="sortOrder" error={e.sortOrder} hint="Angka kecil tampil lebih dulu.">
            <input id="sortOrder" name="sortOrder" type="number" min={0} defaultValue={project?.sortOrder ?? 0} className={inputError(e.sortOrder)} />
          </Field>
        </div>

        <div className="flex gap-2">
          <Link href="/admin/projects" className="admin-btn-secondary">
            <ArrowLeft size={16} /> Batal
          </Link>
          <SubmitButton pending={pending} className="admin-btn-primary flex-1">{project ? "Simpan Perubahan" : "Tambah Proyek"}</SubmitButton>
        </div>
      </div>
    </form>
  );
}
