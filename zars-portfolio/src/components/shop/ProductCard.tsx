"use client";

import {
  Check,
  Download,
  ExternalLink,
  Palette,
  ShoppingBag,
  Timer,
} from "lucide-react";
import Link from "next/link";
import { useCart } from "@/lib/cart";
import { dict, formatRupiah, pick, type Lang } from "@/lib/i18n";
import type { ProductDTO } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ProductCard({
  product,
  lang,
}: {
  product: ProductDTO;
  lang: Lang;
}) {
  const t = dict[lang].shop;
  const cart = useCart();
  const inCart = cart.has(product.id);
  const title = pick(product, "title", lang);
  const digital = product.type === "DIGITAL";
  const invitation = product.type === "INVITATION";
  return (
    <article className="glass group flex h-full flex-col overflow-hidden rounded-2xl transition hover:border-accent/50">
      <Link
        href={`/shop/${product.slug}`}
        className="relative block aspect-[4/3] overflow-hidden bg-ink"
      >
        {product.thumbnail ? (
          <img
            src={product.thumbnail}
            alt={title}
            loading="lazy"
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div
            aria-hidden
            className="grid h-full w-full place-items-center bg-gradient-to-br from-accent/25 via-ink to-accent2/20"
          >
            <Palette size={36} className="text-accent2" strokeWidth={1.5} />
          </div>
        )}
        <span
          className={cn(
            "absolute left-3 top-3 rounded-md px-2 py-0.5 text-[11px] font-semibold text-white",
            digital ? "bg-accent" : "bg-accent2",
          )}
        >
          {invitation ? t.invitation : digital ? t.digital : t.service}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-5">
        <h3 className="text-base font-semibold leading-snug text-crisp">
          <Link href={`/shop/${product.slug}`} className="hover:text-accent2">
            {title}
          </Link>
        </h3>
        <p className="mt-2 line-clamp-2 text-sm text-slate-400">
          {pick(product, "summary", lang)}
        </p>
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-slate-500">
          {digital || invitation ? <Download size={13} /> : <Timer size={13} />}
          {invitation
            ? t.selfServe
            : digital
              ? t.instant
              : `${t.delivery}: ${product.deliveryDays ?? "-"} ${t.days}`}
        </p>
        {product.demoUrl && (
          <a
            href={product.demoUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex w-fit items-center gap-1.5 text-xs font-medium text-accent2 hover:underline"
          >
            <ExternalLink size={13} /> {t.viewDemo}
          </a>
        )}
        <div className="mt-auto flex items-center justify-between gap-3 pt-5">
          <p className="text-lg font-bold text-crisp">
            {product.customPrice != null && (
              <span className="mr-1 text-xs font-normal text-slate-400">
                {t.from}
              </span>
            )}
            {formatRupiah(product.price)}
          </p>
          {invitation ? (
            <Link
              href={`/shop/${product.slug}`}
              className="btn btn-primary min-h-10 px-3.5 py-2 text-xs"
            >
              {t.tryFree}
            </Link>
          ) : (
            <button
              type="button"
              onClick={() =>
                inCart ? cart.remove(product.id) : cart.add(product.id)
              }
              aria-pressed={inCart}
              className={cn(
                "btn min-h-10 px-3.5 py-2 text-xs",
                inCart
                  ? "border border-accent2/50 text-accent2"
                  : "btn-primary",
              )}
            >
              {inCart ? <Check size={14} /> : <ShoppingBag size={14} />}
              {inCart ? t.inCart : t.addToCart}
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
