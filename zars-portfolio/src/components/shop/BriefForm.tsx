"use client";

import { Loader2, Send } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import type { Dict, Lang } from "@/lib/i18n";

export function BriefForm({ code, token, itemId, hint, lang, t }: { code: string; token: string; itemId: string; hint: string; lang: Lang; t: Dict["order"] }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const files = form.getAll("files").filter((f) => f instanceof File && f.size > 0) as File[];
    if (files.length > 3 || files.some((f) => f.size > 10 * 1024 * 1024)) return void toast.error(t.briefFilesBad);
    if (String(form.get("brief") ?? "").trim().length < 10) return void toast.error(t.briefShort);
    form.set("code", code);
    form.set("t", token);
    form.set("itemId", itemId);
    form.set("lang", lang);
    setBusy(true);
    try {
      const res = await fetch("/api/brief", { method: "POST", body: form });
      const json = (await res.json().catch(() => ({}))) as { ok?: boolean; message?: string };
      if (json.ok) {
        toast.success(json.message);
        router.refresh();
      } else toast.error(json.message ?? `Error ${res.status}`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-4 space-y-3">
      <label htmlFor={`brief-${itemId}`} className="block text-sm text-slate-300">
        {t.briefHint}
      </label>
      <textarea id={`brief-${itemId}`} name="brief" required minLength={10} maxLength={5000} rows={6} placeholder={hint} className="w-full rounded-xl border border-white/10 bg-obsidian/70 px-4 py-3 text-sm text-crisp placeholder:text-slate-600 focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/20" />
      <label className="block text-sm text-slate-400">
        {t.briefFiles}
        <input name="files" type="file" multiple accept="image/jpeg,image/png,image/webp,application/pdf" className="mt-2 block w-full text-sm text-slate-400 file:mr-3 file:rounded-lg file:border-0 file:bg-white/10 file:px-3 file:py-2 file:text-slate-200" />
      </label>
      <button type="submit" disabled={busy} className="btn-primary px-5 py-2.5">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />} {t.sendBrief}
      </button>
    </form>
  );
}
