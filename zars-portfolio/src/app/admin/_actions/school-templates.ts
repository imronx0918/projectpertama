"use server";

import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { starterSchoolTemplates } from "@/lib/school-templates";
import { formToObject, schoolTemplateSchema, type ActionState } from "@/lib/validators";
import { revalidateContent } from "./revalidate";

const err = (message: string, errors?: Record<string, string[]>): ActionState => ({ ok: false, message, errors, ts: Date.now() });

/** Hanya ubah data paket; slug & warna tema terikat ke komponen demo sehingga tidak diubah di sini. */
export async function saveSchoolTemplate(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return err("Template tidak ditemukan.");
  const parsed = schoolTemplateSchema.safeParse(formToObject(formData));
  if (!parsed.success) return err("Periksa kembali isian form.", z.flattenError(parsed.error).fieldErrors as Record<string, string[]>);
  try {
    await prisma.schoolTemplate.update({ where: { id }, data: parsed.data });
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2025") return err("Template tidak ditemukan.");
    console.error("[saveSchoolTemplate]", error);
    return err("Gagal menyimpan template.");
  }
  revalidateContent();
  return { ok: true, message: "Template diperbarui.", ts: Date.now() };
}

export async function toggleSchoolTemplateActive(id: string, isActive: boolean): Promise<ActionState> {
  await requireAdmin();
  try {
    await prisma.schoolTemplate.update({ where: { id }, data: { isActive } });
  } catch {
    return err("Template tidak ditemukan.");
  }
  revalidateContent();
  return { ok: true, message: isActive ? "Template ditampilkan di katalog." : "Template disembunyikan dari katalog.", ts: Date.now() };
}

/** Buat ulang template bawaan yang belum ada di database (yang sudah ada tidak disentuh). */
export async function restoreSchoolTemplates(): Promise<ActionState> {
  await requireAdmin();
  const existing = new Set((await prisma.schoolTemplate.findMany({ select: { slug: true } })).map((t) => t.slug));
  const missing = starterSchoolTemplates.filter((t) => !existing.has(t.slug));
  if (!missing.length) return { ok: true, message: "Semua template bawaan sudah ada.", ts: Date.now() };
  await prisma.schoolTemplate.createMany({
    data: missing.map(({ features, highlights, ...t }) => ({ ...t, features: JSON.stringify(features), highlights: JSON.stringify(highlights) })),
  });
  revalidateContent();
  return { ok: true, message: `${missing.length} template bawaan ditambahkan.`, ts: Date.now() };
}
