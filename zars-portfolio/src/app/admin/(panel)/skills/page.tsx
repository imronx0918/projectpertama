import { Pencil, Trash2 } from "lucide-react";
import Link from "next/link";
import { deleteSkill } from "@/app/admin/_actions/skills";
import { ActionButton } from "@/components/admin/ActionButton";
import { PageHeader } from "@/components/admin/PageHeader";
import { SkillForm } from "@/components/admin/SkillForm";
import { getSkillIcon } from "@/lib/icons";
import { prisma } from "@/lib/prisma";
import { cn } from "@/lib/utils";

export const metadata = { title: "Skill & Tools" };

export default async function AdminSkillsPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const [skills, categories] = await Promise.all([
    prisma.skill.findMany({ orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
    prisma.category.findMany({ where: { kind: "SKILL" }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
  ]);
  const editing = edit ? skills.find((s) => s.id === edit) : undefined;

  return (
    <>
      <PageHeader title="Skill & Tools" description="Dikelompokkan per kategori di bagian Keahlian. Kelola kategori di menu Kategori." />
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="lg:sticky lg:top-6">
          <SkillForm key={editing?.id ?? "new"} skill={editing} categories={categories} />
        </div>

        <div className="space-y-6 lg:col-span-2">
          {categories.map((cat) => {
            const items = skills.filter((s) => s.categoryId === cat.id);
            return (
              <section key={cat.id} className="admin-card">
                <header className="flex items-center justify-between border-b border-slate-100 px-5 py-3">
                  <h2 className="font-semibold">{cat.name}</h2>
                  <span className="font-mono text-xs text-slate-400">{items.length} item</span>
                </header>
                {items.length ? (
                  <ul className="divide-y divide-slate-100">
                    {items.map((s) => {
                      const Icon = getSkillIcon(s.icon);
                      return (
                        <li key={s.id} className={cn("flex items-center gap-3 px-5 py-2.5", editing?.id === s.id && "bg-red-50")}>
                          <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-100 text-slate-600">
                            <Icon size={16} />
                          </span>
                          <span className="flex-1 text-sm font-medium">{s.name}</span>
                          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">{s.level}</span>
                          <span className="w-8 text-right font-mono text-xs text-slate-400">#{s.sortOrder}</span>
                          <Link href={`/admin/skills?edit=${s.id}`} title="Edit" className="admin-btn px-2 py-1.5 text-slate-500 hover:bg-slate-100">
                            <Pencil size={15} />
                          </Link>
                          <ActionButton action={deleteSkill.bind(null, s.id)} confirm={`Hapus skill "${s.name}"?`} title="Hapus" className="admin-btn px-2 py-1.5 text-red-500 hover:bg-red-50">
                            <Trash2 size={15} />
                          </ActionButton>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <p className="px-5 py-6 text-center text-sm text-slate-500">Belum ada skill di kategori ini.</p>
                )}
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
