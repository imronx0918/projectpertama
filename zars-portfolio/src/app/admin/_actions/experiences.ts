"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { experienceSchema, formToObject, type ActionState } from "@/lib/validators";
import { revalidateContent } from "./revalidate";

export async function saveExperience(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = (formData.get("id") as string | null) || null;
  const parsed = experienceSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Periksa kembali isian form.", errors: z.flattenError(parsed.error).fieldErrors, ts: Date.now() };
  }
  try {
    if (id) await prisma.experience.update({ where: { id }, data: parsed.data });
    else await prisma.experience.create({ data: parsed.data });
  } catch (error) {
    console.error("[saveExperience]", error);
    return { ok: false, message: "Gagal menyimpan pengalaman.", ts: Date.now() };
  }
  revalidateContent();
  return { ok: true, message: id ? "Pengalaman diperbarui." : "Pengalaman ditambahkan.", ts: Date.now() };
}

export async function deleteExperience(id: string): Promise<ActionState> {
  await requireAdmin();
  try {
    await prisma.experience.delete({ where: { id } });
  } catch {
    return { ok: false, message: "Gagal menghapus pengalaman.", ts: Date.now() };
  }
  revalidateContent();
  return { ok: true, message: "Pengalaman dihapus.", ts: Date.now() };
}
