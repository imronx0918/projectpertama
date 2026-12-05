"use client";

import { Loader2, MessageCircle, Send } from "lucide-react";
import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { sendCustomRequest } from "@/app/actions/custom-request";
import { PRODUCT_CATEGORIES, type ProductCategory } from "@/lib/constants";
import { customRequestSchema, customRequestText } from "@/lib/custom-request";
import type { Dict } from "@/lib/i18n";
import { cn, whatsappLink } from "@/lib/utils";
import { initialActionState } from "@/lib/validators";

const inputCls = "w-full rounded-xl border border-slate-700/70 bg-obsidian/70 px-4 py-3 text-sm text-crisp placeholder:text-slate-600 transition focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/20";

type Props = { t: Dict["custom"]; tc: Dict["contact"]; categories: Dict["shop"]["categories"]; kind: ProductCategory; whatsapp: string | null };

/** Form pesanan custom: tersimpan ke Pesan admin; setelah terkirim muncul tombol lanjut ke WhatsApp berisi teks yang sama. */
export function CustomRequestForm({ t, tc, categories, kind, whatsapp }: Props) {
  const [state, action, pending] = useActionState(sendCustomRequest, initialActionState);
  const [waUrl, setWaUrl] = useState<string | null>(null);
  const last = useRef<FormData | null>(null);

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    last.current = new FormData(e.currentTarget);
    startTransition(() => action(last.current!));
  }

  useEffect(() => {
    if (!state.ts) return;
    if (!state.ok) {
      if (state.message) toast.error(state.message);
      return;
    }
    toast.success(state.message);
    const parsed = customRequestSchema.safeParse(Object.fromEntries(last.current ?? []));
    if (whatsapp && parsed.success) setWaUrl(whatsappLink(whatsapp, customRequestText(parsed.data, categories[parsed.data.kind])));
  }, [state, whatsapp, categories]);

  const err = (k: string) => state.errors?.[k]?.[0];
  const field = (name: string, label: string, el: React.ReactNode, wide = false) => (
    <div className={cn(wide && "sm:col-span-2")}>
      <label htmlFor={name} className="mb-1.5 block text-sm text-slate-300">
        {label}
      </label>
      {el}
      {err(name) && <p className="mt-1.5 text-xs text-rose-400">{err(name)}</p>}
    </div>
  );

  if (waUrl || (state.ok && state.ts)) {
    return (
      <div className="glass rounded-2xl p-8 text-center">
        <p className="text-crisp">{t.sent}</p>
        {waUrl && (
          <a href={waUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-6 px-6 py-3">
            <MessageCircle size={16} /> {t.continueWa}
          </a>
        )}
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="glass relative rounded-2xl p-6 sm:p-8">
      <div aria-hidden className="absolute -left-[9999px] h-0 w-0 overflow-hidden">
        <label>
          Company <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        {field(
          "kind",
          t.kind,
          <select id="kind" name="kind" defaultValue={kind} className={inputCls}>
            {PRODUCT_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {categories[c]}
              </option>
            ))}
          </select>,
          true,
        )}
        {field("name", t.name, <input id="name" name="name" required autoComplete="name" className={inputCls} />)}
        {field("email", t.email, <input id="email" name="email" type="email" required autoComplete="email" className={inputCls} />)}
        {field("whatsapp", t.whatsapp, <input id="whatsapp" name="whatsapp" type="tel" inputMode="tel" autoComplete="tel" placeholder="08…" className={inputCls} />)}
        {field(
          "budget",
          t.budget,
          <select id="budget" name="budget" defaultValue="" className={inputCls}>
            <option value="">—</option>
            {t.budgets.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>,
        )}
        {field("deadline", t.deadline, <input id="deadline" name="deadline" placeholder={t.deadlinePh} className={inputCls} />, true)}
        {field("detail", t.detail, <textarea id="detail" name="detail" required rows={6} placeholder={t.detailPh} className={cn(inputCls, "resize-y")} />, true)}
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p className="text-xs text-slate-500">{tc.privacy}</p>
        <button type="submit" disabled={pending} className="btn-primary px-6 py-3">
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Send size={16} />}
          {pending ? t.sending : t.send}
        </button>
      </div>
    </form>
  );
}
