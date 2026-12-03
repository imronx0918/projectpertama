import { ArrowRight, Briefcase, FolderKanban, Inbox, NotebookPen, Plus, Receipt, UserRound, Wallet, Wrench, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { formatRupiah } from "@/lib/i18n";
import { prisma } from "@/lib/prisma";
import { cn, formatDateID } from "@/lib/utils";

export const metadata = { title: "Dashboard" };

function Stat({ label, value, icon: Icon, href, highlight }: { label: string; value: number | string; icon: LucideIcon; href: string; highlight?: boolean }) {
  return (
    <Link href={href} className="admin-card group p-5 transition hover:border-slate-300 hover:shadow-sm">
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-500">{label}</p>
        <span className={cn("grid h-9 w-9 place-items-center rounded-lg", highlight ? "bg-orange-50 text-orange-600" : "bg-red-50 text-red-600")}>
          <Icon size={18} />
        </span>
      </div>
      <p className="mt-4 text-3xl font-semibold tabular-nums tracking-tight">{value}</p>
      <p className="mt-1 inline-flex items-center gap-1 text-xs text-slate-400 group-hover:text-slate-600">
        Kelola <ArrowRight size={12} />
      </p>
    </Link>
  );
}

export default async function AdminDashboard() {
  const [projects, skills, experiences, unread, recentMessages, recentProjects, paid, openServices] = await Promise.all([
    prisma.project.count(),
    prisma.skill.count(),
    prisma.experience.count(),
    prisma.message.count({ where: { isRead: false } }),
    prisma.message.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.project.findMany({ orderBy: { updatedAt: "desc" }, take: 5, include: { category: true } }),
    prisma.order.aggregate({ where: { status: "PAID" }, _sum: { total: true }, _count: true }),
    prisma.orderItem.count({ where: { type: "SERVICE", order: { status: "PAID" }, NOT: { workStatus: "DONE" } } }),
  ]);

  const shortcuts = [
    { href: "/admin/projects/new", label: "Tambah Proyek", icon: Plus },
    { href: "/admin/profile", label: "Edit Profil & Hero", icon: UserRound },
    { href: "/admin/skills", label: "Kelola Skill", icon: Wrench },
    { href: "/admin/messages", label: "Baca Pesan", icon: Inbox },
  ];

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Ringkasan konten zars.my.id"
        actions={
          <Link href="/admin/projects/new" className="admin-btn-primary">
            <Plus size={16} /> Proyek Baru
          </Link>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Total Proyek" value={projects} icon={FolderKanban} href="/admin/projects" />
        <Stat label="Total Skill" value={skills} icon={Wrench} href="/admin/skills" />
        <Stat label="Total Pengalaman" value={experiences} icon={Briefcase} href="/admin/experiences" />
        <Stat label="Pesan Belum Dibaca" value={unread} icon={Inbox} href="/admin/messages" highlight />
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-3">
        <Stat label="Pesanan Lunas" value={paid._count} icon={Receipt} href="/admin/orders?status=PAID" />
        <Stat label="Pendapatan Lunas" value={formatRupiah(paid._sum.total ?? 0)} icon={Wallet} href="/admin/orders?status=PAID" />
        <Stat label="Jasa Belum Selesai" value={openServices} icon={NotebookPen} href="/admin/orders?status=PAID" highlight />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <section className="admin-card p-5">
          <h2 className="font-semibold">Pintasan Cepat</h2>
          <ul className="mt-4 space-y-2">
            {shortcuts.map(({ href, label, icon: Icon }) => (
              <li key={href}>
                <Link href={href} className="flex items-center gap-3 rounded-lg border border-slate-200 px-3 py-2.5 text-sm transition hover:border-slate-300 hover:bg-slate-50">
                  <Icon size={16} className="text-red-600" />
                  <span className="flex-1">{label}</span>
                  <ArrowRight size={14} className="text-slate-400" />
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className="admin-card p-5 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">Pesan Terbaru</h2>
            <Link href="/admin/messages" className="text-xs text-red-700 hover:underline">
              Lihat semua
            </Link>
          </div>
          {recentMessages.length ? (
            <ul className="mt-3 divide-y divide-slate-100">
              {recentMessages.map((m) => (
                <li key={m.id} className="flex items-start gap-3 py-3">
                  <span className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", m.isRead ? "bg-slate-300" : "bg-orange-500")} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm">
                      <span className="font-medium">{m.name}</span> <span className="text-slate-400">· {m.subject ?? "(tanpa subjek)"}</span>
                    </p>
                    <p className="truncate text-sm text-slate-500">{m.body}</p>
                  </div>
                  <time className="shrink-0 text-xs text-slate-400">{formatDateID(m.createdAt)}</time>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-6 rounded-lg border border-dashed border-slate-200 p-6 text-center text-sm text-slate-500">Belum ada pesan masuk.</p>
          )}
        </section>
      </div>

      <section className="admin-card mt-6 p-5">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">Proyek Terakhir Diubah</h2>
          <Link href="/admin/projects" className="text-xs text-red-700 hover:underline">
            Kelola proyek
          </Link>
        </div>
        <ul className="mt-3 divide-y divide-slate-100">
          {recentProjects.map((p) => (
            <li key={p.id} className="flex items-center gap-3 py-2.5 text-sm">
              <span className="min-w-0 flex-1 truncate font-medium">{p.title}</span>
              <span className="hidden text-xs text-slate-500 sm:inline">{p.category.name}</span>
              <Link href={`/admin/projects/${p.id}/edit`} className="text-xs text-red-700 hover:underline">
                Edit
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
