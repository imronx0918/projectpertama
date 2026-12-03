"use server";

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { categorySchema, formToObject, type ActionState } from "@/lib/validators";
import { revalidateContent } from "./revalidate";

export async function saveCategory(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = (formData.get("id") as string | null) || null;
  const parsed = categorySchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Periksa kembali isian form.", errors: z.flattenError(parsed.error).fieldErrors, ts: Date.now() };
  }
  try {
    if (id) {
      // Jenis (PROJECT/SKILL) tidak boleh diganti: item yang terhubung bisa salah tempat.
      const { kind, ...rest } = parsed.data;
      void kind;
      await prisma.category.update({ where: { id }, data: rest });
    } else {
      await prisma.category.create({ data: parsed.data });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { ok: false, message: "Slug sudah dipakai kategori lain.", errors: { slug: ["Slug sudah dipakai"] }, ts: Date.now() };
    }
    console.error("[saveCategory]", error);
    return { ok: false, message: "Gagal menyimpan kategori.", ts: Date.now() };
  }
  revalidateContent();
  return { ok: true, message: id ? "Kategori diperbarui." : "Kategori ditambahkan.", ts: Date.now() };
}

export async function deleteCategory(id: string): Promise<ActionState> {
  await requireAdmin();
  const [projects, skills] = await Promise.all([prisma.project.count({ where: { categoryId: id } }), prisma.skill.count({ where: { categoryId: id } })]);
  if (projects + skills > 0) return { ok: false, message: `Kategori masih dipakai ${projects + skills} item.`, ts: Date.now() };
  try {
    await prisma.category.delete({ where: { id } });
  } catch {
    return { ok: false, message: "Gagal menghapus kategori.", ts: Date.now() };
  }
  revalidateContent();
  return { ok: true, message: "Kategori dihapus.", ts: Date.now() };
}

/** Pastikan kategori ada dan jenisnya cocok (dipakai aksi proyek & skill). */
export async function categoryMatches(id: string, kind: "PROJECT" | "SKILL") {
  return (await prisma.category.count({ where: { id, kind } })) > 0;
}
