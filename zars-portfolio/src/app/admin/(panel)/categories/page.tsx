import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { deleteCategory } from "@/app/admin/_actions/categories";
import { ActionButton } from "@/components/admin/ActionButton";
import { CategoryForm } from "@/components/admin/CategoryForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata = { title: "Kategori" };

const KINDS = [
  { kind: "PROJECT", title: "Kategori Portofolio" },
  { kind: "SKILL", title: "Kategori Keahlian" },
] as const;

export default async function AdminCategoriesPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const categories = await prisma.category.findMany({
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    include: { _count: { select: { projects: true, skills: true } } },
  });
  const editing = edit ? categories.find((c) => c.id === edit) : undefined;

  return (
    <>
      <PageHeader title="Kategori" description="Bidang karya & keahlian (mis. Desain Grafis, Editing Video, Office). Tampil sebagai filter dan judul kelompok." />
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="lg:sticky lg:top-6">
          <CategoryForm key={editing?.id ?? "new"} category={editing} />
        </div>
        <div className="space-y-6 lg:col-span-2">
          {KINDS.map(({ kind, title }) => {
            const items = categories.filter((c) => c.kind === kind);
            return (
              <section key={kind} className="admin-card">
                <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
                  <h2 className="font-semibold">{title}</h2>
                  <span className="font-mono text-xs text-slate-400">{items.length} kategori</span>
                </header>
                {items.length ? (
                  <ul className="divide-y divide-slate-100">
                    {items.map((c) => {
                      const used = c._count.projects + c._count.skills;
                      return (
                        <li key={c.id} className={cn("flex items-center gap-3 px-5 py-2.5", editing?.id === c.id && "bg-red-50")}>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium">{c.name}</p>
                            <p className="truncate text-xs text-slate-400">{c.nameEn || "— (EN kosong)"} · /{c.slug}</p>
                          </div>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{used} item</span>
                          <span className="w-8 text-right font-mono text-xs text-slate-400">#{c.sortOrder}</span>
                          <Link href={`/admin/categories?edit=${c.id}`} title="Edit" className="admin-btn px-2 py-1.5 text-slate-500 hover:bg-slate-100">
                            <Pencil size={15} />
                          </Link>
                          <ActionButton action={deleteCategory.bind(null, c.id)} confirm={`Hapus kategori "${c.name}"?`} title="Hapus" className="admin-btn px-2 py-1.5 text-red-500 hover:bg-red-50">
                            <Trash2 size={15} />
                          </ActionButton>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="px-5 py-6 text-center text-sm text-slate-500">Belum ada kategori.</p>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
