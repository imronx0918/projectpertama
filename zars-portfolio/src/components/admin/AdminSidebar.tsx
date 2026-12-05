"use client";

import { Briefcase, ExternalLink, FolderKanban, Inbox, LayoutDashboard, LogOut, Menu, UserRound, Wrench, X, Tags, Package, Receipt, Heart, PlusCircle, School, Star } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { logoutAction } from "@/app/admin/_actions/auth";
import { Logo } from "@/components/ui/Logo";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/profile", label: "Profil & Situs", icon: UserRound },
  { href: "/admin/projects", label: "Proyek", icon: FolderKanban },
  { href: "/admin/categories", label: "Kategori", icon: Tags },
  { href: "/admin/skills", label: "Skill & Tools", icon: Wrench },
  { href: "/admin/experiences", label: "Pengalaman", icon: Briefcase },
  { href: "/admin/products", label: "Produk & Jasa", icon: Package },
  { href: "/admin/school-templates", label: "Template Web Sekolah", icon: School },
  { href: "/admin/orders", label: "Pesanan", icon: Receipt },
  { href: "/admin/invitations", label: "Undangan", icon: Heart },
  { href: "/admin/addons", label: "Layanan Tambahan", icon: PlusCircle },
  { href: "/admin/reviews", label: "Ulasan", icon: Star },
  { href: "/admin/messages", label: "Pesan", icon: Inbox },
];

export function AdminSidebar({ unread, pendingReviews = 0, email }: { unread: number; pendingReviews?: number; email: string }) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  useEffect(() => setOpen(false), [pathname]);

  const isActive = (href: string) => (href === "/admin" ? pathname === "/admin" : pathname.startsWith(href));

  return (
    <>
      {/* top bar mobile */}
      <div className="sticky top-0 z-40 flex items-center justify-between border-b border-slate-800 bg-obsidian px-4 py-3 lg:hidden">
        <Logo href="/admin" />
        <button type="button" onClick={() => setOpen(true)} aria-label="Buka menu" className="grid h-9 w-9 place-items-center rounded-lg border border-slate-700 text-slate-300">
          <Menu size={18} />
        </button>
      </div>

      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={() => setOpen(false)} aria-hidden />}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-slate-800 bg-obsidian text-slate-300 transition-transform duration-200 lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full",
        )}
      >
        <div className="flex items-center justify-between px-5 py-5">
          <Logo href="/admin" />
          <button type="button" onClick={() => setOpen(false)} aria-label="Tutup menu" className="text-slate-500 lg:hidden">
            <X size={18} />
          </button>
        </div>
        <p className="px-5 pb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-600">Content</p>
        <nav className="flex-1 space-y-0.5 px-3">
          {NAV.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <Link
                key={href}
                href={href}
                className={cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2 text-sm transition",
                  active ? "bg-accent/10 text-crisp shadow-[inset_2px_0_0_rgb(var(--accent))]" : "hover:bg-slate-800/60 hover:text-crisp",
                )}
              >
                <Icon size={17} className={active ? "text-accent" : "text-slate-500 group-hover:text-slate-300"} />
                <span className="flex-1">{label}</span>
                {href === "/admin/reviews" && pendingReviews > 0 && (
                  <span className="rounded-full bg-accent2 px-1.5 py-px font-mono text-[10px] font-semibold text-obsidian">{pendingReviews}</span>
                )}
                {href === "/admin/messages" && unread > 0 && (
                  <span className="rounded-full bg-accent2 px-1.5 py-px font-mono text-[10px] font-semibold text-obsidian">{unread}</span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="space-y-1 border-t border-slate-800 p-3">
          <a href="/" target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-slate-800/60 hover:text-crisp">
            <ExternalLink size={17} className="text-slate-500" /> Lihat situs
          </a>
          <form action={logoutAction}>
            <button type="submit" className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-sm hover:bg-red-500/10 hover:text-red-300">
              <LogOut size={17} className="text-slate-500" /> Keluar
            </button>
          </form>
          <p className="truncate px-3 pt-2 font-mono text-[11px] text-slate-600">{email}</p>
        </div>
      </aside>
    </>
  );
}
