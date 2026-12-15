import Link from "next/link";
import { FilePlus2, FolderOpen } from "lucide-react";
import { listPerangkat } from "@/lib/repo/perangkat";
import { scopeFilter } from "@/lib/integration/adapter";
import { DeleteButton } from "@/components/riwayat/DeleteButton";

export const dynamic = "force-dynamic";
export const metadata = { title: "Riwayat Perangkat" };

const STATUS: Record<string, string> = { selesai: "text-ok", generating: "text-warn", gagal: "text-danger" };

export default async function RiwayatPage({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  const { q } = await searchParams;
  const { items, total } = await listPerangkat({ ...(await scopeFilter()), q, take: 100 });
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-semibold">Riwayat perangkat</h1>
          <p className="text-muted">{total.toLocaleString("id-ID")} perangkat tersimpan di database lokal.</p>
        </div>
        <form className="flex gap-2" action="/perangkat">
          <input name="q" defaultValue={q} className="input w-64" placeholder="Cari mapel, buku, atau guru…" aria-label="Cari" />
          <button className="btn-secondary">Cari</button>
        </form>
      </div>
      {items.length === 0 ? (
        <div className="card grid place-items-center gap-3 px-6 py-16 text-center">
          <FolderOpen className="h-10 w-10 text-line" />
          <p className="font-semibold">{q ? "Tidak ada hasil untuk pencarian ini." : "Belum ada perangkat."}</p>
          <Link href="/" className="btn-primary"><FilePlus2 className="h-4 w-4" /> Buat perangkat pertama</Link>
        </div>
      ) : (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-line bg-sunken/60 text-left text-xs uppercase tracking-wide text-muted">
              <tr><th className="px-4 py-2.5">Mata pelajaran</th><th className="px-4 py-2.5">Jenjang / Kelas</th><th className="px-4 py-2.5">Semester</th><th className="px-4 py-2.5">Guru</th><th className="px-4 py-2.5">Status</th><th className="px-4 py-2.5">Diperbarui</th><th className="px-4 py-2.5" /></tr>
            </thead>
            <tbody className="divide-y divide-line">
              {items.map((r) => (
                <tr key={r.id} className="transition-colors hover:bg-sunken/40">
                  <td className="px-4 py-3">
                    <Link href={`/perangkat/${r.id}`} className="font-semibold hover:text-accent">{r.mapel}</Link>
                    {r.judulBuku && <span className="block max-w-[280px] truncate text-xs text-muted">{r.judulBuku}</span>}
                  </td>
                  <td className="px-4 py-3">{r.jenjang} · Kelas {r.kelas} · Fase {r.fase}{r.konsentrasi && <span className="block text-xs text-muted">{r.konsentrasi}</span>}</td>
                  <td className="px-4 py-3">{r.semester} {r.tahunPelajaran}</td>
                  <td className="px-4 py-3">{r.namaGuru}</td>
                  <td className={`px-4 py-3 font-semibold capitalize ${STATUS[r.status] ?? ""}`}>{r.status}</td>
                  <td className="px-4 py-3 tabular-nums text-muted">{r.updatedAt.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}</td>
                  <td className="px-4 py-3 text-right"><DeleteButton id={r.id} label={`${r.mapel} Kelas ${r.kelas}`} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
