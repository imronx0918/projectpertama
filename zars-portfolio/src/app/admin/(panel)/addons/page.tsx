import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { deleteAddon } from "@/app/admin/_actions/addons";
import { ActionButton } from "@/components/admin/ActionButton";
import { AddonForm } from "@/components/admin/AddonForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { formatRupiah } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata = { title: "Layanan Tambahan" };

export default async function AdminAddonsPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const addons = await prisma.addon.findMany({ orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  const editing = edit ? addons.find((a) => a.id === edit) : undefined;
  return (
    <>
      <PageHeader title="Layanan Tambahan" description="Add-on undangan yang bisa dicentang pembeli saat memesan. Harga di pesanan lama tidak berubah bila di sini diedit." />
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="lg:sticky lg:top-6">
          <AddonForm key={editing?.id ?? "new"} addon={editing} />
        </div>
        <section className="admin-card lg:col-span-2">
          <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
            <h2 className="font-semibold">Daftar add-on</h2>
            <span className="font-mono text-xs text-slate-400">{addons.length} item</span>
          </header>
          {addons.length ? (
            <ul className="divide-y divide-slate-100">
              {addons.map((a) => (
                <li key={a.id} className={cn("flex items-center gap-3 px-5 py-2.5", editing?.id === a.id && "bg-red-50", !a.isActive && "opacity-60")}>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{a.name}</p>
                    <p className="truncate text-xs text-slate-400">
                      {a.nameEn || "— (EN kosong)"}
                      {a.forever && " · masa aktif selamanya"}
                      {!a.isActive && " · disembunyikan"}
                    </p>
                  </div>
                  <span className="text-sm font-semibold">+{formatRupiah(a.price)}</span>
                  <span className="w-8 text-right font-mono text-xs text-slate-400">#{a.sortOrder}</span>
                  <Link href={`/admin/addons?edit=${a.id}`} title="Edit" className="admin-btn px-2 py-1.5 text-slate-500 hover:bg-slate-100">
                    <Pencil size={15} />
                  </Link>
                  <ActionButton action={deleteAddon.bind(null, a.id)} confirm={`Hapus "${a.name}"?`} title="Hapus" className="admin-btn px-2 py-1.5 text-red-500 hover:bg-red-50">
                    <Trash2 size={15} />
                  </ActionButton>
                </li>
              ))}
            </ul>
          ) : (
            <p className="px-5 py-8 text-center text-sm text-slate-500">Belum ada layanan tambahan.</p>
          )}
        </section>
      </div>
    </>
  );
}
