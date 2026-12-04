"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { addonSchema, formToObject, type ActionState } from "@/lib/validators";

const refresh = () => {
  revalidatePath("/admin/addons");
  revalidatePath("/shop", "layout");
};

export async function saveAddon(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = (formData.get("id") as string | null) || null;
  const parsed = addonSchema.safeParse(formToObject(formData));
  if (!parsed.success) return { ok: false, message: "Periksa kembali isian form.", errors: z.flattenError(parsed.error).fieldErrors, ts: Date.now() };
  const data = { ...parsed.data, nameEn: parsed.data.nameEn ?? "" };
  try {
    if (id) await prisma.addon.update({ where: { id }, data });
    else await prisma.addon.create({ data });
  } catch (error) {
    console.error("[saveAddon]", error);
    return { ok: false, message: "Gagal menyimpan layanan tambahan.", ts: Date.now() };
  }
  refresh();
  return { ok: true, message: id ? "Layanan tambahan diperbarui." : "Layanan tambahan ditambahkan.", ts: Date.now() };
}

/** Pesanan lama menyimpan salinan nama & harga add-on, jadi menghapus aman. */
export async function deleteAddon(id: string): Promise<ActionState> {
  await requireAdmin();
  try {
    await prisma.addon.delete({ where: { id } });
  } catch {
    return { ok: false, message: "Gagal menghapus layanan tambahan.", ts: Date.now() };
  }
  refresh();
  return { ok: true, message: "Layanan tambahan dihapus.", ts: Date.now() };
}
