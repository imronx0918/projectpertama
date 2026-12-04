"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { activeUntil } from "@/invitations/state";
import { paidAtOf } from "@/invitations/service";
import { isTemplateKey } from "@/invitations/template-keys";
import type { ActionState } from "@/lib/validators";

const done = async (id: string, message: string): Promise<ActionState> => {
  const inv = await prisma.invitation.findUnique({ where: { id }, select: { slug: true } });
  revalidatePath("/admin/invitations");
  if (inv) revalidatePath(`/u/${inv.slug}`);
  return { ok: true, message, ts: Date.now() };
};

export async function setInvitationDisabled(id: string, disabled: boolean): Promise<ActionState> {
  await requireAdmin();
  await prisma.invitation.update({ where: { id }, data: { disabled } });
  return done(id, disabled ? "Undangan dinonaktifkan." : "Undangan diaktifkan lagi.");
}

/** Perpanjang dari tanggal berakhir saat ini (atau dari hari ini bila sudah lewat). */
export async function extendInvitation(id: string, months: number): Promise<ActionState> {
  await requireAdmin();
  if (![1, 3, 6, 12].includes(months)) return { ok: false, message: "Pilihan perpanjangan tidak valid.", ts: Date.now() };
  const inv = await prisma.invitation.findUniqueOrThrow({ where: { id } });
  const paidAt = await paidAtOf(id);
  if (!paidAt) return { ok: false, message: "Draf belum dibayar, tidak bisa diperpanjang.", ts: Date.now() };
  const from = new Date(Math.max(activeUntil(paidAt, inv.activeUntilOverride)!.getTime(), Date.now()));
  from.setMonth(from.getMonth() + months);
  await prisma.invitation.update({ where: { id }, data: { activeUntilOverride: from, mediaPurgedAt: null } });
  return done(id, `Diperpanjang sampai ${from.toLocaleDateString("id-ID", { dateStyle: "long" })}.`);
}

/** Pasang template lain (mis. template custom yang dibuat untuk pesanan Custom). */
export async function setInvitationTemplate(id: string, key: string): Promise<ActionState> {
  await requireAdmin();
  if (!isTemplateKey(key)) return { ok: false, message: "Template tidak dikenal.", ts: Date.now() };
  await prisma.invitation.update({ where: { id }, data: { templateKey: key } });
  return done(id, "Template diganti.");
}
