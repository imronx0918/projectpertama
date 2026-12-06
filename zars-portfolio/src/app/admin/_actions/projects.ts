"use server";

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteUploadedFile } from "@/lib/uploads";
import { parseJsonList } from "@/lib/json-list";
import { parseTags } from "@/lib/utils";
import { formToObject, projectSchema, type ActionState } from "@/lib/validators";
import { categoryMatches } from "@/lib/category-match";
import { revalidateContent } from "./revalidate";

/** Create (tanpa id) atau update (dengan id) proyek. */
export async function saveProject(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = (formData.get("id") as string | null) || null;

  const parsed = projectSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Periksa kembali isian form.", errors: z.flattenError(parsed.error).fieldErrors, ts: Date.now() };
  }
  const data = { ...parsed.data, techStack: parseTags(parsed.data.techStack).join(",") };
  if (!(await categoryMatches(data.categoryId, "PROJECT"))) {
    return { ok: false, message: "Kategori tidak ditemukan.", errors: { categoryId: ["Pilih kategori"] }, ts: Date.now() };
  }

  try {
    if (id) {
      const old = await prisma.project.findUnique({ where: { id }, select: { thumbnail: true, gallery: true } });
      if (!old) return { ok: false, message: "Proyek tidak ditemukan.", ts: Date.now() };
      await prisma.project.update({ where: { id }, data });
      if (old.thumbnail && old.thumbnail !== data.thumbnail) await deleteUploadedFile(old.thumbnail);
      const kept = new Set(parseJsonList(data.gallery));
      for (const img of parseJsonList(old.gallery)) if (!kept.has(img)) await deleteUploadedFile(img);
    } else {
      await prisma.project.create({ data });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, message: "Slug sudah dipakai proyek lain.", errors: { slug: ["Slug sudah dipakai"] }, ts: Date.now() };
    }
    console.error("[saveProject]", error);
    return { ok: false, message: "Gagal menyimpan proyek.", ts: Date.now() };
  }

  revalidateContent();
  return { ok: true, message: id ? "Proyek diperbarui." : "Proyek ditambahkan.", ts: Date.now() };
}

export async function deleteProject(id: string): Promise<ActionState> {
  await requireAdmin();
  try {
    const project = await prisma.project.delete({ where: { id } });
    await deleteUploadedFile(project.thumbnail);
    for (const img of parseJsonList(project.gallery)) await deleteUploadedFile(img);
  } catch {
    return { ok: false, message: "Gagal menghapus proyek.", ts: Date.now() };
  }
  revalidateContent();
  return { ok: true, message: "Proyek dihapus.", ts: Date.now() };
}

export async function toggleProjectFeatured(id: string, featured: boolean): Promise<ActionState> {
  await requireAdmin();
  await prisma.project.update({ where: { id }, data: { featured } });
  revalidateContent();
  return { ok: true, message: featured ? "Ditandai sebagai featured." : "Featured dinonaktifkan.", ts: Date.now() };
}
