"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import type { ActionState } from "@/lib/validators";

const refresh = () => revalidatePath("/admin", "layout");

export async function setMessageRead(id: string, isRead: boolean): Promise<ActionState> {
  await requireAdmin();
  await prisma.message.update({ where: { id }, data: { isRead } });
  refresh();
  return { ok: true, message: isRead ? "Ditandai sudah dibaca." : "Ditandai belum dibaca.", ts: Date.now() };
}

export async function markAllMessagesRead(): Promise<ActionState> {
  await requireAdmin();
  const { count } = await prisma.message.updateMany({ where: { isRead: false }, data: { isRead: true } });
  refresh();
  return { ok: true, message: `${count} pesan ditandai sudah dibaca.`, ts: Date.now() };
}

export async function deleteMessage(id: string): Promise<ActionState> {
  await requireAdmin();
  try {
    await prisma.message.delete({ where: { id } });
  } catch {
    return { ok: false, message: "Gagal menghapus pesan.", ts: Date.now() };
  }
  refresh();
  return { ok: true, message: "Pesan dihapus.", ts: Date.now() };
}
