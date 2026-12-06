"use client";

import { ChevronRight, LogOut, UserRound } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { GoogleButton } from "@/components/account/GoogleButton";
import { Dialog } from "@/components/ui/Dialog";
import type { Dict } from "@/lib/i18n";
import { cn } from "@/lib/utils";

export type AccountOrder = { href: string; title: string; code: string; status: string; statusKey: string; total: string };
export type AccountInfo = { name: string; email: string; picture: string | null; orders: AccountOrder[]; more: boolean };

const STATUS: Record<string, string> = { PAID: "text-emerald-300", PENDING: "text-accent2", EXPIRED: "text-slate-400", FAILED: "text-accent" };
const btn = "grid h-9 min-w-9 place-items-center overflow-hidden rounded-lg border border-slate-700/70 px-2 text-xs text-slate-300 hover:text-crisp";

/** Belum masuk: tombol "Masuk" membuka pop-up login Google. Sudah masuk: foto profil membuka menu berisi pesanan terbaru. */
export function AccountMenu({ account, t, loginLabel }: { account: AccountInfo | null; t: Dict["account"]; loginLabel: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => setOpen(false), [pathname]);

  // Menu akun: tutup saat klik di luar atau Esc (pop-up login ditangani Dialog sendiri).
  useEffect(() => {
    if (!open || !account) return;
    const onDown = (e: PointerEvent) => !wrap.current?.contains(e.target as Node) && setOpen(false);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, account]);

  if (!account) {
    return (
      <>
        <button type="button" onClick={() => setOpen(true)} aria-label={loginLabel} className={btn}>
          <span className="inline-flex items-center gap-1.5">
            <UserRound size={16} />
            <span className="hidden sm:inline">{loginLabel}</span>
          </span>
        </button>
        <Dialog open={open} onClose={() => setOpen(false)} title={t.loginTitle} className="max-w-sm border border-slate-700/60 bg-ink text-crisp">
          <p className="text-sm leading-relaxed text-slate-400">{t.loginHint}</p>
          <AccountGuide t={t} />
          <GoogleButton next={pathname === "/akun" ? "/akun" : pathname} label={t.google} className="mt-5 w-full" />
        </Dialog>
      </>
    );
  }

  return (
    <div ref={wrap} className="relative">
      <button type="button" onClick={() => setOpen((v) => !v)} aria-expanded={open} aria-haspopup="true" aria-label={t.title} title={account.name} className={btn}>
        {account.picture ? <img src={account.picture} alt="" referrerPolicy="no-referrer" className="h-7 w-7 rounded-full" /> : <UserRound size={17} />}
      </button>
      {open && (
        <div className="fixed inset-x-4 top-[4.75rem] z-50 max-h-[calc(100dvh-6rem)] overflow-y-auto rounded-2xl sm:absolute sm:inset-x-auto sm:right-0 sm:top-full sm:mt-2 sm:w-[21rem] border border-slate-700/60 bg-ink p-2 text-crisp shadow-[0_16px_48px_-12px_rgba(0,0,0,0.7)]">
          <div className="flex items-center gap-3 px-3 pb-3 pt-2">
            {account.picture ? <img src={account.picture} alt="" referrerPolicy="no-referrer" className="h-10 w-10 rounded-full" /> : <UserRound size={28} className="text-accent2" />}
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold">{account.name}</p>
              <p className="truncate text-xs text-slate-400">{account.email}</p>
            </div>
          </div>
          <p className="border-t border-slate-700/60 px-3 pb-1 pt-3 text-xs font-medium uppercase tracking-wider text-slate-500">{t.orders}</p>
          {account.orders.length === 0 ? (
            <p className="px-3 py-2 text-sm text-slate-400">{t.noOrders.replace("{email}", account.email)}</p>
          ) : (
            <ul>
              {account.orders.map((o) => (
                <li key={o.code}>
                  <Link href={o.href} className="flex items-center gap-3 rounded-xl px-3 py-2.5 hover:bg-white/5">
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm">{o.title}</p>
                      <p className="mt-0.5 text-xs text-slate-500">
                        <span className="font-mono">{o.code}</span> · <span className={cn("font-medium", STATUS[o.statusKey])}>{o.status}</span>
                      </p>
                    </div>
                    <span className="shrink-0 text-sm font-semibold">{o.total}</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-1 border-t border-slate-700/60 pt-1">
            <Link href="/akun" className="flex items-center justify-between rounded-xl px-3 py-2.5 text-sm text-slate-300 hover:bg-white/5 hover:text-crisp">
              {account.more ? t.viewAll : t.title} <ChevronRight size={16} />
            </Link>
            <form action="/api/auth/logout" method="post">
              <button type="submit" className="flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-sm text-slate-300 hover:bg-white/5 hover:text-accent">
                <LogOut size={15} /> {t.logout}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

/** Penjelasan singkat di mana pembeli melihat pesanannya setelah masuk. */
export function AccountGuide({ t, className }: { t: Dict["account"]; className?: string }) {
  return (
    <div className={cn("mt-4 rounded-xl border border-slate-700/60 bg-white/[0.03] p-4 text-left text-sm", className)}>
      <p className="font-medium text-crisp">{t.whereTitle}</p>
      <ol className="mt-2 list-decimal space-y-1.5 pl-5 text-slate-400">
        {t.where.map((w) => (
          <li key={w}>{w}</li>
        ))}
      </ol>
    </div>
  );
}
