"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpenCheck, Cpu, FilePlus2, History, School } from "lucide-react";
import { cn } from "@/lib/cn";

const NAV = [
  { href: "/", label: "Buat Perangkat", icon: FilePlus2 },
  { href: "/perangkat", label: "Riwayat", icon: History },
  { href: "/pengaturan", label: "Pengaturan Sekolah", icon: School },
];

export function AppShell({ children, engine, model }: { children: React.ReactNode; engine: string; model: string }) {
  const path = usePathname();
  const cetak = path.endsWith("/cetak");
  if (cetak) return <>{children}</>;
  return (
    <div className="min-h-dvh">
      <header className="no-print sticky top-0 z-30 border-b border-line bg-paper/90 backdrop-blur">
        <div className="mx-auto flex h-14 max-w-[1280px] items-center gap-4 px-4 sm:px-6">
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-semibold">
            <span className="grid h-8 w-8 place-items-center rounded bg-accent text-accent-ink">
              <BookOpenCheck className="h-[18px] w-[18px]" strokeWidth={2} />
            </span>
            <span>SAPP</span>
            <span className="hidden text-sm font-normal text-muted md:inline">· Perangkat Pembelajaran Kurikulum Merdeka</span>
          </Link>
          <nav className="ml-auto flex items-center gap-1">
            {NAV.map(({ href, label, icon: Icon }) => {
              const active = href === "/" ? path === "/" : path.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={cn("btn-ghost px-2.5 sm:px-3", active && "bg-sunken text-ink")}
                  title={label}
                >
                  <Icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{label}</span>
                </Link>
              );
            })}
          </nav>
          <span
            className={cn("hidden items-center gap-1.5 rounded border px-2 py-1 text-2xs font-semibold lg:inline-flex", engine === "template" ? "border-warn/40 text-warn" : "border-accent/40 text-accent")}
            title={engine === "template" ? "API key AI belum diisi — memakai generator template lokal" : `AI aktif: ${model}`}
          >
            <Cpu className="h-3.5 w-3.5" />
            {engine === "template" ? "Mode template" : `${engine} · ${model}`}
          </span>
        </div>
      </header>
      <main className="mx-auto max-w-[1280px] px-4 pb-16 pt-6 sm:px-6">{children}</main>
    </div>
  );
}
