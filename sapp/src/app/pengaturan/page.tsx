import { getCurrentTeacher, getSchoolConfig } from "@/lib/integration/adapter";
import { PengaturanForm } from "@/components/pengaturan/PengaturanForm";

export const dynamic = "force-dynamic";
export const metadata = { title: "Pengaturan Sekolah" };

export default async function PengaturanPage() {
  const [sekolah, guru] = await Promise.all([getSchoolConfig(), getCurrentTeacher()]);
  return <PengaturanForm sekolah={sekolah} guru={{ nama: guru.nama, nip: guru.nip, jenisNomor: guru.jenisNomor }} />;
}
