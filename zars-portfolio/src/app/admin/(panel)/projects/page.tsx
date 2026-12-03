import { ExternalLink, FolderKanban, Pencil, Plus, Search, Trash2 } from "lucide-react";
import Link from "next/link";
import { deleteProject } from "@/app/admin/_actions/projects";
import { ActionButton } from "@/components/admin/ActionButton";
import { FeaturedToggle } from "@/components/admin/FeaturedToggle";
import { PageHeader } from "@/components/admin/PageHeader";
import { prisma } from "@/lib/prisma";
import { cn, formatDateID, parseTags } from "@/lib/utils";

export const metadata = { title: "Proyek" };

type Props = { searchParams: Promise<{ q?: string; category?: string }> };

export default async function AdminProjectsPage({ searchParams }: Props) {
  const { q = "", category = "" } = await searchParams;
  const [projects, categories] = await Promise.all([
    prisma.project.findMany({
      where: {
        ...(q ? { OR: [{ title: { contains: q } }, { techStack: { contains: q } }, { slug: { contains: q } }] } : {}),
        ...(category ? { categoryId: category } : {}),
      },
      include: { category: true },
      orderBy: [{ featured: "desc" }, { sortOrder: "asc" }, { createdAt: "desc" }],
    }),
    prisma.category.findMany({ where: { kind: "PROJECT" }, orderBy: [{ sortOrder: "asc" }, { name: "asc" }] }),
  ]);

  return (
    <>
      <PageHeader
        title="Proyek"
        description="Kelola karya yang tampil di bagian Portofolio."
        actions={
          <Link href="/admin/projects/new" className="admin-btn-primary">
            <Plus size={16} /> Tambah Proyek
          </Link>
        }
      />

      {/* filter (GET form → searchParams) */}
      <form className="admin-card mb-4 flex flex-col gap-3 p-3 sm:flex-row">
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input name="q" defaultValue={q} placeholder="Cari judul, slug, atau teknologi…" className="admin-input pl-9" />
        </div>
        <select name="category" defaultValue={category} className="admin-input sm:w-48">
          <option value="">Semua kategori</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <button className="admin-btn-secondary">Terapkan</button>
      </form>

      {projects.length === 0 ? (
        <div className="admin-card flex flex-col items-center gap-3 p-12 text-center">
          <FolderKanban size={32} className="text-slate-300" />
          <p className="font-medium">{q || category ? "Tidak ada proyek yang cocok." : "Belum ada proyek."}</p>
          <p className="text-sm text-slate-500">Halaman publik menampilkan starter content sampai Anda menambahkan proyek.</p>
          <Link href="/admin/projects/new" className="admin-btn-primary mt-2">
            <Plus size={16} /> Tambah Proyek Pertama
          </Link>
        </div>
      ) : (
        <div className="admin-card overflow-x-auto">
          <table className="w-full min-w-[760px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Proyek</th>
                <th className="px-4 py-3 font-medium">Kategori</th>
                <th className="px-4 py-3 font-medium">Tech Stack</th>
                <th className="px-4 py-3 font-medium">Featured</th>
                <th className="px-4 py-3 font-medium">Diubah</th>
                <th className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {projects.map((p) => {
                const tags = parseTags(p.techStack);
                return (
                  <tr key={p.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="h-10 w-16 shrink-0 overflow-hidden rounded-md border border-slate-200 bg-slate-900">
                          {p.thumbnail ? (
                            <img src={p.thumbnail} alt="" className="h-full w-full object-cover" />
                          ) : (
                            <div className="grid h-full w-full place-items-center font-mono text-[10px] text-red-400">{"</>"}</div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-900">{p.title}</p>
                          <p className="truncate font-mono text-xs text-slate-400">/{p.slug}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{p.category.name}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap gap-1">
                        {tags.slice(0, 3).map((t) => (
                          <span key={t} className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] text-slate-600">
                            {t}
                          </span>
                        ))}
                        {tags.length > 3 && <span className="text-xs text-slate-400">+{tags.length - 3}</span>}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <FeaturedToggle id={p.id} featured={p.featured} />
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">{formatDateID(p.updatedAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1">
                        <a href={`/projects/${p.slug}`} target="_blank" rel="noopener noreferrer" title="Lihat" className="admin-btn px-2 py-1.5 text-slate-500 hover:bg-slate-100">
                          <ExternalLink size={15} />
                        </a>
                        <Link href={`/admin/projects/${p.id}/edit`} title="Edit" className="admin-btn px-2 py-1.5 text-slate-500 hover:bg-slate-100">
                          <Pencil size={15} />
                        </Link>
                        <ActionButton
                          action={deleteProject.bind(null, p.id)}
                          confirm={`Hapus proyek "${p.title}"? Thumbnail juga akan dihapus.`}
                          title="Hapus"
                          className={cn("admin-btn px-2 py-1.5 text-red-500 hover:bg-red-50")}
                        >
                          <Trash2 size={15} />
                        </ActionButton>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
      <p className="mt-3 text-xs text-slate-500">{projects.length} proyek ditampilkan.</p>
    </>
  );
}
