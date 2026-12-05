"use client";

import { Loader2, Send, Star } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { sendReview } from "@/app/actions/review";
import type { Dict } from "@/lib/i18n";
import { cn } from "@/lib/utils";

const field = "w-full rounded-xl border border-white/10 bg-obsidian/70 px-4 py-3 text-sm text-crisp placeholder:text-slate-600 focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/20";

export function ReviewForm({ code, token, itemId, name, t }: { code: string; token: string; itemId: string; name: string; t: Dict["order"] }) {
  const router = useRouter();
  const [rating, setRating] = useState(0);
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!rating) return void toast.error(t.reviewPickStars);
    const f = new FormData(e.currentTarget);
    setBusy(true);
    try {
      const r = await sendReview(code, token, itemId, { rating, name: String(f.get("name") ?? ""), comment: String(f.get("comment") ?? "") });
      if (r.ok) {
        toast.success(r.message);
        router.refresh();
      } else toast.error(r.message);
    } catch {
      toast.error(t.reviewInvalid);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-3 space-y-3">
      <fieldset>
        <legend className="text-sm text-slate-300">{t.reviewStars}</legend>
        <div className="mt-1 flex gap-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${n}/5`} aria-pressed={rating === n} className="rounded p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent2">
              <Star size={26} className={cn(n <= rating ? "fill-amber-400 text-amber-400" : "text-slate-600")} />
            </button>
          ))}
        </div>
      </fieldset>
      <label className="block text-sm text-slate-300">
        {t.reviewName}
        <input name="name" required minLength={2} maxLength={60} defaultValue={name} className={cn(field, "mt-1")} />
      </label>
      <label className="block text-sm text-slate-300">
        {t.reviewComment}
        <textarea name="comment" maxLength={1000} rows={4} className={cn(field, "mt-1")} />
      </label>
      <button type="submit" disabled={busy} className="btn-primary px-5 py-2.5">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} {t.reviewSend}
      </button>
    </form>
  );
}
