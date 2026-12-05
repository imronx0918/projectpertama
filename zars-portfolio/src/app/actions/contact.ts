"use server";

import { revalidatePath } from "next/cache";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { formToObject, messageSchema, type ActionState } from "@/lib/validators";
import { adminUrl, notifyAdmin } from "@/lib/telegram";
import { z } from "zod";

export async function sendMessage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = formToObject(formData);
  const t = dict[await getLang()].contact;

  // Honeypot: bot biasanya mengisi field tersembunyi ini
  if (raw.company) return { ok: true, message: t.sent, ts: Date.now() };

  const ip = await getClientIp();
  const limit = rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.ok) {
    return { ok: false, message: t.tooMany.replace("{m}", String(Math.ceil(limit.retryAfter / 60))), ts: Date.now() };
  }

  const parsed = messageSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: t.fix, errors: translate(z.flattenError(parsed.error).fieldErrors, t), ts: Date.now() };
  }

  try {
    await prisma.message.create({ data: parsed.data });
    void notifyAdmin(`✉️ Pesan kontak dari ${parsed.data.name} (${parsed.data.email})${parsed.data.subject ? `\n${parsed.data.subject}` : ""}\n\n${parsed.data.body.slice(0, 500)}\n${adminUrl("/messages")}`);
    revalidatePath("/admin", "layout");
    return { ok: true, message: t.sent, ts: Date.now() };
  } catch (error) {
    console.error("[contact]", error);
    return { ok: false, message: t.busy, ts: Date.now() };
  }
}

/** Pesan zod berupa kunci kamus (mis. "nameMin") → teks bahasa aktif; pesan lain apa adanya. */
function translate(errors: Record<string, string[] | undefined>, t: Record<string, string>) {
  return Object.fromEntries(Object.entries(errors).map(([k, v]) => [k, v?.map((m) => t[m] ?? m)]));
}
