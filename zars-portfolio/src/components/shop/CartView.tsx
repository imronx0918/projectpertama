"use client";

import { Loader2, Lock, ShoppingBag, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Script from "next/script";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { checkout } from "@/app/actions/checkout";
import { useCart } from "@/lib/cart";
import { parseCartKey, type Variant } from "@/lib/cart-key";
import { dict, formatRupiah, pick, type Lang } from "@/lib/i18n";
import type { ProductDTO } from "@/lib/types";
import { cn } from "@/lib/utils";

type Snap = { pay: (token: string, opts: { onSuccess?: () => void; onPending?: () => void; onError?: () => void; onClose?: () => void }) => void };
declare global {
  interface Window {
    snap?: Snap;
  }
}

const inputCls = "w-full rounded-xl border border-white/10 bg-obsidian/70 px-4 py-3 text-sm text-crisp placeholder:text-slate-600 focus:border-accent/60 focus:outline-none focus:ring-2 focus:ring-accent/20";

type Line = { key: string; product: ProductDTO; variant: Variant; price: number };

export function CartView({ products, lang, snapUrl, clientKey, manual }: { products: ProductDTO[]; lang: Lang; snapUrl: string; clientKey: string; manual: boolean }) {
  const t = dict[lang].cart;
  const cart = useCart();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const byId = new Map(products.map((p) => [p.id, p]));
  const items: Line[] = cart.ids.flatMap((key) => {
    const { productId, variant } = parseCartKey(key);
    const product = byId.get(productId);
    const price = variant === "CUSTOM" ? product?.customPrice : product?.price;
    return product && price != null ? [{ key, product, variant, price }] : [];
  });
  const total = items.reduce((n, i) => n + i.price, 0);
  const stale = cart.ids.length !== items.length;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setPending(true);
    setErrors({});
    try {
      const r = await checkout({ keys: items.map((i) => i.key), name: String(f.get("name") ?? ""), email: String(f.get("email") ?? ""), whatsapp: String(f.get("whatsapp") ?? "") });
      if (!r.ok) {
        if (r.dropped?.length) cart.set(cart.ids.filter((id) => !r.dropped!.includes(id)));
        setErrors(r.errors ?? {});
        toast.error(r.message);
        return;
      }
      cart.clear();
      const go = () => router.push(r.orderUrl);
      if (r.manual) return go();
      if (window.snap) window.snap.pay(r.token, { onSuccess: go, onPending: go, onError: go, onClose: go });
      else window.location.href = r.redirectUrl; // Snap.js gagal dimuat → halaman pembayaran Midtrans
    } catch {
      toast.error(dict[lang].common.error);
    } finally {
      setPending(false);
    }
  }

  if (!items.length) {
    return (
      <div className="mt-10 rounded-2xl border border-dashed border-slate-700 p-12 text-center">
        <ShoppingBag size={32} className="mx-auto text-slate-600" />
        <p className="mt-4 text-slate-400">{stale ? t.removed : t.empty}</p>
        <Link href="/shop" className="btn-primary mt-6" onClick={() => stale && cart.clear()}>
          {t.browse}
        </Link>
      </div>
    );
  }

  return (
    <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_400px]">
      {clientKey && <Script src={snapUrl} data-client-key={clientKey} strategy="afterInteractive" />}
      <div>
        {stale && <p className="mb-4 rounded-xl border border-accent2/40 bg-accent2/10 p-3 text-sm text-accent2">{t.removed}</p>}
        <ul className="divide-y divide-white/10 rounded-2xl border border-white/10">
          {items.map(({ key, product: p, variant, price }) => (
            <li key={key} className="flex items-center gap-4 p-4">
              <div className="h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-gradient-to-br from-accent/30 to-accent2/25">
                {p.thumbnail && <img src={p.thumbnail} alt="" className="h-full w-full object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <Link href={`/shop/${p.slug}`} className="line-clamp-2 font-medium hover:text-accent2">
                  {pick(p, "title", lang)}
                </Link>
                <p className="text-xs text-slate-500">
                  {p.type === "DIGITAL" ? dict[lang].shop.digital : dict[lang].shop.service}
                  {p.customPrice != null && ` · ${variant === "CUSTOM" ? dict[lang].shop.variantCustom : dict[lang].shop.variantTemplate}`}
                </p>
                <p className="mt-1 font-semibold sm:hidden">{formatRupiah(price)}</p>
              </div>
              <p className="hidden font-semibold sm:block">{formatRupiah(price)}</p>
              <button type="button" onClick={() => cart.remove(key)} aria-label={`${t.remove} ${pick(p, "title", lang)}`} className="grid h-10 w-10 place-items-center rounded-lg text-slate-500 hover:bg-white/5 hover:text-accent">
                <Trash2 size={16} />
              </button>
            </li>
          ))}
        </ul>
      </div>

      <form onSubmit={onSubmit} noValidate className="glass h-fit space-y-4 rounded-2xl p-6">
        <div className="flex items-baseline justify-between">
          <span className="text-slate-400">
            {t.total} ({items.length} {t.items})
          </span>
          <span className="text-2xl font-bold">{formatRupiah(total)}</span>
        </div>
        <hr className="border-white/10" />
        <p className="font-semibold">{t.buyer}</p>
        {(
          [
            ["name", t.name, "text", "name"],
            ["email", t.email, "email", "email"],
            ["whatsapp", t.whatsapp, "tel", "tel"],
          ] as const
        ).map(([n, label, type, ac]) => (
          <div key={n}>
            <label htmlFor={`co-${n}`} className="mb-1.5 block text-sm text-slate-300">
              {label}
            </label>
            <input id={`co-${n}`} name={n} type={type} autoComplete={ac} required aria-invalid={!!errors[n]} className={cn(inputCls, errors[n] && "border-rose-500/60")} />
            {errors[n] ? <p className="mt-1 text-xs text-rose-400">{errors[n]}</p> : n === "email" && !manual && <p className="mt-1 text-xs text-slate-500">{t.emailHint}</p>}
          </div>
        ))}
        <button type="submit" disabled={pending} className="btn-primary w-full py-3">
          {pending ? <Loader2 size={16} className="animate-spin" /> : <Lock size={16} />}
          {pending ? t.processing : manual ? t.placeOrder : t.pay}
        </button>
        <p className="text-xs leading-relaxed text-slate-500">{manual ? t.manualSecure : t.secure}</p>
        <p className="text-xs leading-relaxed text-slate-500">
          {t.agree}{" "}
          <Link href="/syarat-ketentuan" target="_blank" className="text-accent2 hover:underline">
            {t.terms}
          </Link>
        </p>
      </form>
    </div>
  );
}
