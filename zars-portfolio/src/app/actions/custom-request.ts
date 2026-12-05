"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { customRequestSchema, customRequestText } from "@/lib/custom-request";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { adminUrl, notifyAdmin } from "@/lib/telegram";
import { formToObject, type ActionState } from "@/lib/validators";

/** Simpan permintaan custom ke Pesan admin (subjek "[Custom] …"); penawaran dibalas manual. */
export async function sendCustomRequest(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = formToObject(formData);
  const lang = await getLang();
  const t = dict[lang].contact;
  if (raw.company) return { ok: true, message: dict[lang].custom.sent, ts: Date.now() }; // honeypot

  const limit = rateLimit(`custom:${await getClientIp()}`, 5, 10 * 60 * 1000);
  if (!limit.ok) return { ok: false, message: t.tooMany.replace("{m}", String(Math.ceil(limit.retryAfter / 60))), ts: Date.now() };

  const parsed = customRequestSchema.safeParse(raw);
  if (!parsed.success) {
    const errors = Object.fromEntries(Object.entries(z.flattenError(parsed.error).fieldErrors).map(([k, v]) => [k, v?.map((m) => (t as Record<string, string>)[m] ?? m)]));
    return { ok: false, message: t.fix, errors, ts: Date.now() };
  }

  const kindLabel = dict.id.shop.categories[parsed.data.kind];
  try {
    await prisma.message.create({
      data: { name: parsed.data.name, email: parsed.data.email, subject: `[Custom] ${kindLabel}`, body: customRequestText(parsed.data, kindLabel) },
    });
    revalidatePath("/admin", "layout");
    void notifyAdmin(`✨ Permintaan custom: ${kindLabel}\n\n${customRequestText(parsed.data, kindLabel).slice(0, 1500)}\n${adminUrl("/messages")}`);
    return { ok: true, message: dict[lang].custom.sent, ts: Date.now() };
  } catch (error) {
    console.error("[custom-request]", error);
    return { ok: false, message: t.busy, ts: Date.now() };
  }
}
