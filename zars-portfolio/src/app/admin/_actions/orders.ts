"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionState } from "@/lib/validators";

const WORK = ["IN_PROGRESS", "DONE"] as const;

/** Ubah status pengerjaan item jasa; catatan (mis. link hasil) tampil di halaman pesanan pembeli. */
export async function setItemWorkStatus(itemId: string, status: (typeof WORK)[number], note?: string): Promise<ActionState> {
  await requireAdmin();
  if (!WORK.includes(status)) return { ok: false, message: "Status tidak valid.", ts: Date.now() };
  const item = await prisma.orderItem.findUnique({ where: { id: itemId }, include: { order: { select: { status: true } } } });
  if (!item || item.type !== "SERVICE") return { ok: false, message: "Item jasa tidak ditemukan.", ts: Date.now() };
  if (item.order.status !== "PAID") return { ok: false, message: "Pesanan belum lunas.", ts: Date.now() };
  const deliveryNote = note === undefined ? undefined : note.trim().slice(0, 2000) || null;
  await prisma.orderItem.update({ where: { id: itemId }, data: { workStatus: status, ...(deliveryNote !== undefined ? { deliveryNote } : {}) } });
  revalidatePath(`/admin/orders/${item.orderId}`);
  return { ok: true, message: status === "DONE" ? "Ditandai selesai." : "Ditandai sedang dikerjakan.", ts: Date.now() };
}

export async function saveOrderNote(orderId: string, note: string): Promise<ActionState> {
  await requireAdmin();
  await prisma.order.update({ where: { id: orderId }, data: { adminNote: note.trim().slice(0, 2000) || null } });
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true, message: "Catatan disimpan.", ts: Date.now() };
}
