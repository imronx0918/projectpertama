"use server";

import { revalidatePath } from "next/cache";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { createWish } from "@/invitations/wishes";

export async function sendWish(slug: string, input: Record<string, string>): Promise<{ ok: boolean; message: string }> {
  if (!/^[a-z0-9-]{3,40}$/.test(slug) || slug.startsWith("demo-")) return { ok: false, message: "Ini undangan contoh — ucapan tidak disimpan." };
  const ip = await getClientIp();
  if (!rateLimit(`wish:${ip}:${slug}`, 5, 10 * 60_000).ok) return { ok: false, message: "Terlalu sering. Coba lagi beberapa menit lagi." };
  const r = await createWish(slug, input);
  if (r === "invalid") return { ok: false, message: "Periksa nama, kehadiran, dan ucapan Anda." };
  if (r === "not_found") return { ok: false, message: "Undangan tidak aktif." };
  revalidatePath(`/u/${slug}`);
  return { ok: true, message: "Terima kasih, ucapan Anda terkirim." };
}
