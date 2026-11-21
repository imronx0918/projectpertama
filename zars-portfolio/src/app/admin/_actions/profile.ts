"use server";

import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { deleteUploadedFile } from "@/lib/uploads";
import { formToObject, profileSchema, type ActionState } from "@/lib/validators";
import { revalidateContent } from "./revalidate";

export async function updateProfile(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = profileSchema.safeParse(formToObject(formData));
  if (!parsed.success) {
    return { ok: false, message: "Periksa kembali isian form.", errors: z.flattenError(parsed.error).fieldErrors, ts: Date.now() };
  }
  try {
    const old = await prisma.profile.findUnique({ where: { id: 1 }, select: { avatarUrl: true } });
    await prisma.profile.upsert({ where: { id: 1 }, update: parsed.data, create: { id: 1, ...parsed.data } });
    if (old?.avatarUrl && old.avatarUrl !== parsed.data.avatarUrl) await deleteUploadedFile(old.avatarUrl);
  } catch (error) {
    console.error("[updateProfile]", error);
    return { ok: false, message: "Gagal menyimpan profil.", ts: Date.now() };
  }
  revalidateContent();
  return { ok: true, message: "Profil disimpan.", ts: Date.now() };
}
