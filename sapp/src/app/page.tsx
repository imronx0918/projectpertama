import { PerangkatForm } from "@/components/form/PerangkatForm";
import { getCurrentTeacher, getSchoolConfig, scopeFilter } from "@/lib/integration/adapter";
import { listPerangkat } from "@/lib/repo/perangkat";
import { semesterBerjalan, tahunPelajaranBerjalan } from "@/lib/kurikulum/fase";
import { engineInfo } from "@/lib/ai/client";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [guru, sekolah, recent] = await Promise.all([getCurrentTeacher(), getSchoolConfig(), scopeFilter().then((scope) => listPerangkat({ ...scope, take: 5 }))]);
  return (
    <PerangkatForm
      initial={{
        namaGuru: guru.nama,
        nipGuru: guru.nip,
        jenisNomor: guru.jenisNomor,
        jenjang: (["SD", "SMP", "SMK"].includes(sekolah.jenjangUtama) ? sekolah.jenjangUtama : "SD") as "SD" | "SMP" | "SMK",
        tahunPelajaran: tahunPelajaranBerjalan(),
        semester: semesterBerjalan(),
      }}
      namaSekolah={sekolah.namaSekolah}
      engine={engineInfo().engine}
      recent={recent.items.map((r) => ({
        id: r.id,
        judul: `${r.mapel} · Kelas ${r.kelas}`,
        sub: `${r.jenjang} · ${r.semester} ${r.tahunPelajaran}`,
        status: r.status,
        updatedAt: r.updatedAt.toISOString(),
      }))}
    />
  );
}
