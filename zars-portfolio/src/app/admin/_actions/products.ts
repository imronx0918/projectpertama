"use server";

import { stat, unlink } from "node:fs/promises";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { parseJsonList } from "@/lib/json-list";
import { prisma } from "@/lib/prisma";
import { storagePath } from "@/lib/storage";
import { deleteUploadedFile } from "@/lib/uploads";
import { formToObject, productSchema, type ActionState } from "@/lib/validators";
import { revalidateContent } from "./revalidate";

const err = (message: string, errors?: Record<string, string[]>): ActionState => ({ ok: false, message, errors, ts: Date.now() });

/** Berkas produk digital yang sudah diunggah (lihat /api/admin/product-file). */
async function fileFields(formData: FormData) {
  const filePath = String(formData.get("filePath") ?? "").trim();
  const fileName = String(formData.get("fileName") ?? "").trim().slice(0, 200);
  if (!filePath) return { filePath: null, fileName: null };
  const abs = storagePath("products", filePath);
  if (!abs || !(await stat(abs).catch(() => null))) return null;
  return { filePath, fileName: fileName || filePath };
}

export async function saveProduct(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const id = (formData.get("id") as string | null) || null;
  const parsed = productSchema.safeParse(formToObject(formData));
  if (!parsed.success) return err("Periksa kembali isian form.", z.flattenError(parsed.error).fieldErrors as Record<string, string[]>);

  const file = await fileFields(formData);
  if (!file) return err("Berkas produk tidak ditemukan, unggah ulang.", { filePath: ["Unggah ulang berkas"] });
  if (parsed.data.type === "DIGITAL" && parsed.data.isActive && !file.filePath) {
    return err("Produk digital aktif wajib punya berkas unduhan.", { filePath: ["Unggah berkas produk"] });
  }
  const data = { ...parsed.data, ...(parsed.data.type === "DIGITAL" ? file : { filePath: null, fileName: null }) };

  try {
    if (id) {
      const old = await prisma.product.findUnique({ where: { id } });
      if (!old) return err("Produk tidak ditemukan.");
      // Pembeli lama mengunduh lewat Product.filePath — jangan sampai hilang setelah terjual.
      if (old.type === "DIGITAL" && (data.type !== "DIGITAL" || !data.filePath) && (await prisma.orderItem.count({ where: { productId: id } })) > 0) {
        return err("Produk sudah terjual: jenis tidak bisa diubah dan berkas hanya bisa diganti, tidak dilepas.", { filePath: ["Wajib ada berkas"] });
      }
      await prisma.product.update({ where: { id }, data });
      if (old.thumbnail && old.thumbnail !== data.thumbnail) await deleteUploadedFile(old.thumbnail);
      const kept = new Set(parseJsonList(data.gallery));
      for (const img of parseJsonList(old.gallery)) if (!kept.has(img)) await deleteUploadedFile(img);
      if (old.filePath && old.filePath !== data.filePath) await removeProductFile(old.filePath);
    } else {
      await prisma.product.create({ data });
    }
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") return err("Slug sudah dipakai produk lain.", { slug: ["Slug sudah dipakai"] });
    console.error("[saveProduct]", error);
    return err("Gagal menyimpan produk.");
  }
  revalidateContent();
  return { ok: true, message: id ? "Produk diperbarui." : "Produk ditambahkan.", ts: Date.now() };
}

async function removeProductFile(name: string) {
  const abs = storagePath("products", name);
  if (abs) await unlink(abs).catch(() => undefined);
}

/** Produk yang sudah pernah dibeli tidak boleh dihapus (pembeli masih butuh berkasnya) — nonaktifkan saja. */
export async function deleteProduct(id: string): Promise<ActionState> {
  await requireAdmin();
  const sold = await prisma.orderItem.count({ where: { productId: id } });
  if (sold > 0) return err(`Produk sudah ada di ${sold} pesanan. Nonaktifkan saja agar pembeli tetap bisa mengunduh.`);
  try {
    const p = await prisma.product.delete({ where: { id } });
    await deleteUploadedFile(p.thumbnail);
    for (const img of parseJsonList(p.gallery)) await deleteUploadedFile(img);
    if (p.filePath) await removeProductFile(p.filePath);
  } catch {
    return err("Gagal menghapus produk.");
  }
  revalidateContent();
  return { ok: true, message: "Produk dihapus.", ts: Date.now() };
}

export async function toggleProductActive(id: string, isActive: boolean): Promise<ActionState> {
  await requireAdmin();
  const p = await prisma.product.findUnique({ where: { id }, select: { type: true, filePath: true } });
  if (!p) return err("Produk tidak ditemukan.");
  if (isActive && p.type === "DIGITAL" && !p.filePath) return err("Unggah berkas produk dulu sebelum mengaktifkan.");
  await prisma.product.update({ where: { id }, data: { isActive } });
  revalidateContent();
  return { ok: true, message: isActive ? "Produk diaktifkan." : "Produk dinonaktifkan.", ts: Date.now() };
}
