"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ReviewStatus } from "@/lib/reviews";
import type { ActionState } from "@/lib/validators";

export async function setReviewStatus(id: string, status: ReviewStatus): Promise<ActionState> {
  await requireAdmin();
  const r = await prisma.review.update({ where: { id }, data: { status } }).catch(() => null);
  if (!r) return { ok: false, message: "Ulasan tidak ditemukan.", ts: Date.now() };
  revalidatePath("/admin", "layout");
  revalidatePath("/shop", "layout");
  return { ok: true, message: status === "APPROVED" ? "Ulasan ditampilkan." : status === "REJECTED" ? "Ulasan disembunyikan." : "Ulasan dikembalikan ke antrean.", ts: Date.now() };
}

export async function deleteReview(id: string): Promise<ActionState> {
  await requireAdmin();
  const ok = await prisma.review.delete({ where: { id } }).then(() => true, () => false);
  revalidatePath("/admin", "layout");
  revalidatePath("/shop", "layout");
  return { ok, message: ok ? "Ulasan dihapus." : "Gagal menghapus ulasan.", ts: Date.now() };
}
