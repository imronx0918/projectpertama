"use client";

import { Check, Loader2 } from "lucide-react";
import { useEffect, useState, useTransition } from "react";
import { checkSlug, startDraft } from "@/app/actions/invitation";
import type { Dict } from "@/lib/i18n";

/** Pilih alamat → buat draf gratis → diarahkan ke editor. */
export function StartInvitation({ productId, t, tier, tierName }: { productId: string; t: Dict["shop"]; tier?: string; tierName?: string }) {
  const [slug, setSlug] = useState("");
  const [state, setState] = useState<{ ok: boolean; message?: string } | null>(null);
  const [pending, start] = useTransition();
  useEffect(() => {
    if (slug.length < 3) return setState(null);
    const id = setTimeout(() => checkSlug(slug).then(setState), 400);
    return () => clearTimeout(id);
  }, [slug]);
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const r = await startDraft(productId, slug, tier);
          if (r?.error) setState({ ok: false, message: r.error });
        });
      }}
      id="mulai"
      className="glass scroll-mt-28 rounded-2xl p-5"
    >
      {tierName && (
        <p className="mb-3 text-xs font-semibold uppercase tracking-[0.15em] text-accent2">
          {t.chosen}: {tierName}
        </p>
      )}
      <label htmlFor="inv-slug" className="text-sm font-medium text-crisp">
        {t.chooseAddress}
      </label>
      <div className="mt-2 flex items-center overflow-hidden rounded-xl border border-white/15 bg-black/20 focus-within:border-accent">
        <span className="pl-3 text-sm text-slate-400">zars.my.id/u/</span>
        <input
          id="inv-slug"
          value={slug}
          onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
          maxLength={40}
          required
          placeholder="budi-ani"
          autoComplete="off"
          aria-describedby="inv-slug-msg"
          className="min-w-0 flex-1 bg-transparent px-1 py-3 text-sm text-crisp outline-none"
        />
      </div>
      <p id="inv-slug-msg" role="status" className={"mt-2 text-xs " + (state ? (state.ok ? "text-emerald-400" : "text-red-400") : "text-slate-500")}>
        {state ? (state.ok ? <><Check size={12} className="inline" /> {t.addressFree}</> : state.message) : t.addressHint}
      </p>
      <button type="submit" disabled={pending || !state?.ok} className="btn-primary mt-4 w-full px-6 py-3 disabled:opacity-50">
        {pending && <Loader2 size={16} className="animate-spin" />} {pending ? t.creating : t.tryFree}
      </button>
      <p className="mt-3 text-xs leading-relaxed text-slate-400">{t.invitationHint}</p>
    </form>
  );
}
