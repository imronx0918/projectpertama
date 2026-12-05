"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, UserRound, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { CartButton } from "@/components/CartButton";
import { LangToggle } from "@/components/LangToggle";
import { Logo } from "@/components/ui/Logo";
import { NAV_ITEMS } from "@/lib/constants";
import type { Dict, Lang } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/** account: objek = sudah masuk; null = belum masuk (login tersedia); undefined = login Google belum diaktifkan. */
export function Navbar({ lang, t, current, account }: { lang: Lang; t: Dict["nav"]; current?: string; account?: { name: string; picture: string | null } | null }) {
  const onHome = usePathname() === "/";
  const [active, setActive] = useState<string>(current ?? (onHome ? "home" : ""));
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    if (!onHome) return () => window.removeEventListener("scroll", onScroll);
    // Scroll-spy (hanya di beranda): section yang paling banyak terlihat menjadi aktif
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        if (visible) setActive(visible.target.id);
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0, 0.25, 0.5, 1] },
    );
    NAV_ITEMS.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) io.observe(el);
    });
    return () => {
      window.removeEventListener("scroll", onScroll);
      io.disconnect();
    };
  }, [onHome]);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => void (document.body.style.overflow = "");
  }, [open]);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 px-4 pt-4">
      <nav
        aria-label="Main"
        className={cn(
          "pointer-events-auto mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-3 py-2 transition-all duration-300 sm:px-4",
          scrolled ? "glass shadow-[0_8px_32px_-12px_rgba(0,0,0,0.6)]" : "border border-transparent",
        )}
      >
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map(({ key, id, href }) => (
            <li key={id}>
              <Link
                href={href}
                className={cn(
                  "relative rounded-lg px-3 py-1.5 text-sm transition-colors",
                  active === id ? "text-crisp" : "text-slate-400 hover:text-crisp",
                )}
              >
                {active === id && (
                  <motion.span
                    layoutId="nav-active"
                    className="absolute inset-0 -z-10 rounded-lg border border-accent/30 bg-accent/10"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
                {t[key]}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <div className="hidden sm:block">
            <LangToggle lang={lang} label={t.lang} />
          </div>
          <CartButton label={t.cart} />
          {account !== undefined && (
            <Link href="/akun" aria-label={account ? t.account : t.login} title={account ? account.name : t.login} className="grid h-9 min-w-9 place-items-center overflow-hidden rounded-lg border border-slate-700/70 px-2 text-xs text-slate-300 hover:text-crisp">
              {account?.picture ? <img src={account.picture} alt="" referrerPolicy="no-referrer" className="h-7 w-7 rounded-full" /> : account ? <UserRound size={17} /> : <span className="inline-flex items-center gap-1.5"><UserRound size={16} /><span className="hidden sm:inline">{t.login}</span></span>}
            </Link>
          )}
          <Link href="/#contact" className="btn-primary hidden px-4 py-2 xl:inline-flex">
            {t.hire}
            <ArrowUpRight size={15} />
          </Link>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={t.menu}
            className="grid h-9 w-9 place-items-center rounded-lg border border-slate-700/70 text-slate-300 lg:hidden"
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="glass pointer-events-auto mx-auto mt-2 max-w-6xl rounded-2xl p-2 lg:hidden"
          >
            <ul className="flex flex-col">
              {NAV_ITEMS.map(({ key, id, href }, i) => (
                <li key={id}>
                  <Link
                    href={href}
                    onClick={() => setOpen(false)}
                    className={cn(
                      "flex items-center justify-between rounded-xl px-4 py-3 text-sm",
                      active === id ? "bg-accent/10 text-crisp" : "text-slate-300",
                    )}
                  >
                    {t[key]}
                    <span className="font-mono text-xs text-slate-600">0{i + 1}</span>
                  </Link>
                </li>
              ))}
            </ul>
            <div className="mt-2 flex items-center justify-between gap-2 px-2 sm:hidden">
              <span className="text-xs text-slate-400">{t.lang}</span>
              <LangToggle lang={lang} label={t.lang} />
            </div>
            <Link href="/#contact" onClick={() => setOpen(false)} className="btn-primary mt-2 w-full">
              {t.hire}
              <ArrowUpRight size={15} />
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
