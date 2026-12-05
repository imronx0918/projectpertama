"use server";

import { revalidatePath } from "next/cache";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { submitReview } from "@/lib/reviews";
import { adminUrl, notifyAdmin } from "@/lib/telegram";

export async function sendReview(code: string, token: string, itemId: string, input: { rating: number; name: string; comment: string }): Promise<{ ok: boolean; message: string }> {
  const t = dict[await getLang()].order;
  if (!rateLimit(`review:${await getClientIp()}`, 5, 10 * 60_000).ok) return { ok: false, message: t.tooMany };
  const r = await submitReview(code, token, itemId, input);
  if (!r.ok) return { ok: false, message: r.error === "exists" ? t.reviewExists : r.error === "invalid" ? t.reviewInvalid : t.notFound };
  revalidatePath("/admin", "layout");
  void notifyAdmin(`⭐ Ulasan baru ${"★".repeat(r.rating)} untuk ${r.productTitle}\nMenunggu persetujuan: ${adminUrl("/reviews")}`);
  return { ok: true, message: t.reviewThanks };
}
