"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { formToObject, messageSchema, type ActionState } from "@/lib/validators";
import { z } from "zod";

export async function sendMessage(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const raw = formToObject(formData);

  // Honeypot: bot biasanya mengisi field tersembunyi ini
  if (raw.company) return { ok: true, message: "Message sent. Thank you!", ts: Date.now() };

  const ip = await getClientIp();
  const limit = rateLimit(`contact:${ip}`, 5, 10 * 60 * 1000);
  if (!limit.ok) {
    return { ok: false, message: `Too many messages. Please try again in ${Math.ceil(limit.retryAfter / 60)} min.`, ts: Date.now() };
  }

  const parsed = messageSchema.safeParse(raw);
  if (!parsed.success) {
    return { ok: false, message: "Please fix the highlighted fields.", errors: z.flattenError(parsed.error).fieldErrors, ts: Date.now() };
  }

  try {
    await prisma.message.create({ data: parsed.data });
    revalidatePath("/admin", "layout");
    return { ok: true, message: "Message sent! I'll get back to you within 24 hours.", ts: Date.now() };
  } catch (error) {
    console.error("[contact]", error);
    return { ok: false, message: "Server is busy. Please try again or email me directly.", ts: Date.now() };
  }
}
