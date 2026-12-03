import { Award, Briefcase, GraduationCap, Pencil, Trash2, type LucideIcon } from "lucide-react";
import Link from "next/link";
import { deleteExperience } from "@/app/admin/_actions/experiences";
import { ActionButton } from "@/components/admin/ActionButton";
import { ExperienceForm } from "@/components/admin/ExperienceForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { prisma } from "@/lib/prisma";
import { cn, formatPeriod } from "@/lib/utils";

export const metadata = { title: "Pengalaman" };

const ICON: Record<string, LucideIcon> = { WORK: Briefcase, EDUCATION: GraduationCap, CERTIFICATION: Award };
const LABEL: Record<string, string> = { WORK: "Karier", EDUCATION: "Pendidikan", CERTIFICATION: "Sertifikasi" };

export default async function AdminExperiencesPage({ searchParams }: { searchParams: Promise<{ edit?: string }> }) {
  const { edit } = await searchParams;
  const experiences = await prisma.experience.findMany({ orderBy: [{ sortOrder: "asc" }, { startDate: "desc" }] });
  const editing = edit ? experiences.find((x) => x.id === edit) : undefined;

  return (
    <>
      <PageHeader title="Pengalaman & Pendidikan" description="Ditampilkan sebagai timeline vertikal bercahaya di halaman publik." />
      <div className="grid items-start gap-6 lg:grid-cols-5">
        <div className="lg:sticky lg:top-6 lg:col-span-2">
          <ExperienceForm key={editing?.id ?? "new"} experience={editing} />
        </div>

        <div className="admin-card lg:col-span-3">
          {experiences.length ? (
            <ol className="divide-y divide-slate-100">
              {experiences.map((x) => {
                const Icon = ICON[x.type] ?? Briefcase;
                return (
                  <li key={x.id} className={cn("flex gap-4 p-5", editing?.id === x.id && "bg-red-50")}>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-900 text-red-400">
                      <Icon size={18} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5">{LABEL[x.type] ?? x.type}</span>
                        <span className="font-mono">{formatPeriod(x.startDate, x.endDate, x.type)}</span>
                      </div>
                      <p className="mt-1 font-medium">{x.role}</p>
                      <p className="text-sm text-red-700">{x.organization}</p>
                      <p className="mt-1 line-clamp-2 text-sm text-slate-500">{x.description}</p>
                    </div>
                    <div className="flex shrink-0 items-start gap-1">
                      <Link href={`/admin/experiences?edit=${x.id}`} title="Edit" className="admin-btn px-2 py-1.5 text-slate-500 hover:bg-slate-100">
                        <Pencil size={15} />
                      </Link>
                      <ActionButton action={deleteExperience.bind(null, x.id)} confirm={`Hapus "${x.role}"?`} title="Hapus" className="admin-btn px-2 py-1.5 text-red-500 hover:bg-red-50">
                        <Trash2 size={15} />
                      </ActionButton>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="p-10 text-center text-sm text-slate-500">Belum ada riwayat. Tambahkan lewat form di samping.</p>
          )}
        </div>
      </div>
    </>
  );
}
