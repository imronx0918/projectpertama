"use server";

import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { createDraft, saveContent, slugError, sweepInvitations } from "@/invitations/service";

let lastSweep = 0;

export async function checkSlug(slug: string): Promise<{ ok: boolean; message?: string }> {
  const err = slugError(slug);
  if (err) return { ok: false, message: err };
  const taken = await prisma.invitation.findUnique({ where: { slug }, select: { id: true } });
  return taken ? { ok: false, message: "Alamat sudah dipakai, coba yang lain." } : { ok: true };
}

export async function startDraft(productId: string, slug: string): Promise<{ error: string }> {
  const ip = await getClientIp();
  if (!rateLimit(`inv-draft:${ip}`, 5, 3600_000).ok) return { error: "Terlalu banyak draf dari jaringan ini. Coba lagi dalam satu jam." };
  // Bersih-bersih draf basi paling sering sekali per jam, menumpang pembuatan draf baru.
  if (Date.now() - lastSweep > 3600_000) {
    lastSweep = Date.now();
    await sweepInvitations().catch((e) => console.error("[sweepInvitations]", e));
  }
  const r = await createDraft({ productId, slug: String(slug).trim().toLowerCase() });
  if ("error" in r) return r;
  redirect(`/undangan/edit/${r.id}?k=${r.token}`);
}

export async function saveInvitation(id: string, token: string, content: unknown) {
  return saveContent(id, token, content);
}
