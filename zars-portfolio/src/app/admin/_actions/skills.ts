"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { formToObject, skillSchema, type ActionState } from "@/lib/validators";
import { categoryMatches } from "@/lib/category-match";
import { revalidateContent } from "./revalidate";

export async function saveSkill(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = (formData.get("id") as string | null) || null;
  const parsed = skillSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Periksa kembali isian form.", errors: z.flattenError(parsed.error).fieldErrors, ts: Date.now() };
  }
  if (!(await categoryMatches(parsed.data.categoryId, "SKILL"))) {
    return { ok: false, message: "Kategori tidak ditemukan.", errors: { categoryId: ["Pilih kategori"] }, ts: Date.now() };
  }
  try {
    if (id) await prisma.skill.update({ where: { id }, data: parsed.data });
    else await prisma.skill.create({ data: parsed.data });
  } catch (error) {
    console.error("[saveSkill]", error);
    return { ok: false, message: "Gagal menyimpan skill.", ts: Date.now() };
  }
  revalidateContent();
  return { ok: true, message: id ? "Skill diperbarui." : "Skill ditambahkan.", ts: Date.now() };
}

export async function deleteSkill(id: string): Promise<ActionState> {
  await requireAdmin();
  try {
    await prisma.skill.delete({ where: { id } });
  } catch {
    return { ok: false, message: "Gagal menghapus skill.", ts: Date.now() };
  }
  revalidateContent();
  return { ok: true, message: "Skill dihapus.", ts: Date.now() };
}
