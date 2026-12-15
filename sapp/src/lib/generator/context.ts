import type { BabInput, Fase, IdentitasPerangkat, KerangkaProfil, ModeKKTP, PerangkatInput } from "@/lib/types";
import { faseDariKelas, jpPerPertemuanDefault, menitPerJp, romawi } from "@/lib/kurikulum/fase";
import { ambilCapaian, cariKonsentrasi, jpPerMingguDefault, type CapaianResult } from "@/lib/kurikulum/referensi";
import { getModel, isMapelKejuruan, pilihModelOtomatis, type ModelPembelajaran } from "@/lib/kurikulum/model-pembelajaran";
import { susunKalender, ringkasKalender } from "@/lib/kurikulum/kalender";
import type { KonsentrasiSeed } from "@/lib/kurikulum/data/konsentrasi";
import { getSchoolConfig } from "@/lib/integration/adapter";

export interface GenContext {
  input: PerangkatInput;
  fase: Fase;
  identitas: IdentitasPerangkat;
  cp: CapaianResult;
  model: ModelPembelajaran;
  kerangkaProfil: KerangkaProfil;
  modeKktp: ModeKKTP;
  jpPerMinggu: number;
  jpPerPertemuan: number;
  menitPerJp: number;
  mingguEfektif: number;
  totalJp: number;
  kejuruan: boolean;
  konsentrasi: KonsentrasiSeed | null;
  buku: string;
  /** Daftar isi hasil parse (bisa kosong → disusun AI/katalog/CP). */
  babInput: BabInput[];
}

export async function buildContext(input: PerangkatInput, babInput: BabInput[]): Promise<GenContext> {
  const fase = faseDariKelas(input.kelas);
  const school = await getSchoolConfig();
  const kons = input.jenjang === "SMK" ? cariKonsentrasi(input.konsentrasi) : null;
  const cp = await ambilCapaian(fase, input.mapel, input.konsentrasi);
  const jpPerMinggu = input.opsi.jpPerMinggu && input.opsi.jpPerMinggu > 0 ? input.opsi.jpPerMinggu : await jpPerMingguDefault(input.jenjang, input.kelas, input.mapel);
  const jpPerPertemuan =
    input.opsi.jpPerPertemuan && input.opsi.jpPerPertemuan > 0 ? Math.min(input.opsi.jpPerPertemuan, jpPerMinggu) : jpPerPertemuanDefault(jpPerMinggu);
  const modelKey =
    input.opsi.modelPembelajaran && input.opsi.modelPembelajaran !== "auto"
      ? input.opsi.modelPembelajaran
      : pilihModelOtomatis(input.jenjang, input.kelas, input.mapel);
  const kal = susunKalender(input.tahunPelajaran, input.semester, input.kelas);
  const mingguEfektif = ringkasKalender(kal).efektif;

  return {
    input,
    fase,
    identitas: {
      namaGuru: input.namaGuru,
      nipGuru: input.nipGuru,
      jenisNomor: input.jenisNomor,
      namaSekolah: school.namaSekolah,
      jenjang: input.jenjang,
      kelas: input.kelas,
      kelasRomawi: romawi(input.kelas),
      fase,
      mapel: input.mapel,
      konsentrasi: kons?.nama ?? input.konsentrasi,
      programKeahlian: kons?.programKeahlian ?? "",
      semester: input.semester,
      tahunPelajaran: input.tahunPelajaran,
      judulBuku: input.judulBuku,
    },
    cp,
    model: getModel(modelKey),
    kerangkaProfil: input.opsi.kerangkaProfil ?? "p3",
    modeKktp: input.opsi.modeKktp ?? "rubrik",
    jpPerMinggu,
    jpPerPertemuan,
    menitPerJp: menitPerJp(input.jenjang),
    mingguEfektif,
    totalJp: mingguEfektif * jpPerMinggu,
    kejuruan: input.jenjang === "SMK" && isMapelKejuruan(input.mapel),
    konsentrasi: kons,
    buku: input.judulBuku.trim() || "buku pegangan peserta didik",
    babInput,
  };
}
