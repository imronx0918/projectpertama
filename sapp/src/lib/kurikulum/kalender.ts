import type { JenisMinggu, MingguKalender, Semester } from "@/lib/types";
import { parseTahunPelajaran } from "./fase";

export const NAMA_BULAN = [
  "Januari", "Februari", "Maret", "April", "Mei", "Juni",
  "Juli", "Agustus", "September", "Oktober", "November", "Desember",
];

/** Perkiraan 1 Syawal (Idul Fitri) untuk penandaan libur semester Genap. */
const IDUL_FITRI: Record<number, string> = {
  2024: "2024-04-10",
  2025: "2025-03-31",
  2026: "2026-03-20",
  2027: "2027-03-10",
  2028: "2028-02-27",
  2029: "2029-02-14",
  2030: "2030-02-05",
  2031: "2031-01-25",
};

const DAY = 86_400_000;
const iso = (d: Date) => d.toISOString().slice(0, 10);
const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m, d));

function senin(y: number, m: number): Date[] {
  const out: Date[] = [];
  for (let d = 1; d <= 31; d++) {
    const dt = utc(y, m, d);
    if (dt.getUTCMonth() !== m) break;
    if (dt.getUTCDay() === 1) out.push(dt);
  }
  return out;
}

export const LABEL_JENIS: Record<JenisMinggu, string> = {
  efektif: "Minggu efektif",
  libur: "Libur",
  mpls: "MPLS / Awal tahun pelajaran",
  sts: "Asesmen Sumatif Tengah Semester (STS) & jeda tengah semester",
  sas: "Asesmen Sumatif Akhir Semester",
  cadangan: "Minggu cadangan",
  akhir: "Remedial / pengayaan & pembagian rapor",
};

export const KODE_JENIS: Record<JenisMinggu, string> = {
  efektif: "",
  libur: "L",
  mpls: "M",
  sts: "STS",
  sas: "SAS",
  cadangan: "C",
  akhir: "R",
};

/**
 * Menyusun kalender minggu (Senin) satu semester beserta jenis minggunya.
 * Minggu dimasukkan ke bulan tempat hari Senin-nya berada (kolom minggu ke-1 s.d. ke-5).
 */
export function susunKalender(tahunPelajaran: string, semester: Semester, kelas: number): MingguKalender[] {
  const { awal, akhir } = parseTahunPelajaran(tahunPelajaran);
  const tahun = semester === "Ganjil" ? awal : akhir;
  const bulanIdx = semester === "Ganjil" ? [6, 7, 8, 9, 10, 11] : [0, 1, 2, 3, 4, 5];
  const kelasAkhir = [6, 9, 12].includes(kelas);
  const kelasAwal = [1, 7, 10].includes(kelas);

  const weeks: { date: Date; bulan: number; ke: number }[] = [];
  for (const m of bulanIdx) senin(tahun, m).forEach((d, i) => weeks.push({ date: d, bulan: m, ke: i + 1 }));

  const mulai = semester === "Ganjil" ? utc(tahun, 6, 10) : utc(tahun, 0, 4);
  const lebaran = IDUL_FITRI[tahun] ? new Date(IDUL_FITRI[tahun] + "T00:00:00Z") : null;

  let sekolahKe = 0;
  const hasil: MingguKalender[] = weeks.map(({ date, bulan, ke }) => {
    const t = date.getTime();
    const tgl = date.getUTCDate();
    let jenis: JenisMinggu = "efektif";
    let label = "";

    if (t < mulai.getTime()) {
      jenis = "libur";
      label = semester === "Ganjil" ? "Libur akhir tahun pelajaran" : "Libur semester Ganjil";
    } else if (lebaran && t + 6 * DAY >= lebaran.getTime() - 3 * DAY && t <= lebaran.getTime() + 3 * DAY) {
      jenis = "libur";
      label = "Libur Hari Raya Idul Fitri";
    } else if (semester === "Ganjil" && bulan === 11) {
      if (tgl <= 7) jenis = "sas";
      else if (tgl <= 14) jenis = "akhir";
      else {
        jenis = "libur";
        label = "Libur semester Ganjil";
      }
    } else if (semester === "Genap" && kelasAkhir && (bulan > 3 || (bulan === 3 && tgl >= 20))) {
      jenis = bulan >= 5 && tgl > 14 ? "libur" : "akhir";
      label = jenis === "akhir" ? "Asesmen akhir jenjang, ujian sekolah & kelulusan" : "Libur kenaikan / akhir tahun pelajaran";
    } else if (semester === "Genap" && bulan === 5) {
      if (tgl <= 7) jenis = "sas";
      else if (tgl <= 14) jenis = "akhir";
      else {
        jenis = "libur";
        label = "Libur kenaikan kelas";
      }
    } else {
      sekolahKe++;
      if (semester === "Ganjil" && sekolahKe === 1 && kelasAwal) jenis = "mpls";
      if (sekolahKe === (semester === "Ganjil" ? 11 : 10)) jenis = "sts";
    }
    if (jenis === "sas" && semester === "Genap") label = "Asesmen Sumatif Akhir Tahun (SAT)";
    return {
      bulan: NAMA_BULAN[bulan],
      mingguKe: ke,
      tanggal: iso(date),
      jenis,
      label: label || LABEL_JENIS[jenis],
    };
  });

  // STS yang jatuh pada libur dipindah ke minggu efektif berikutnya (sudah otomatis karena counter).
  // Minggu efektif terakhir sebelum SAS/akhir dijadikan minggu cadangan.
  const idxAkhir = hasil.findIndex((w) => w.jenis === "sas" || w.jenis === "akhir");
  for (let i = (idxAkhir === -1 ? hasil.length : idxAkhir) - 1; i >= 0; i--) {
    if (hasil[i].jenis === "efektif") {
      hasil[i] = { ...hasil[i], jenis: "cadangan", label: LABEL_JENIS.cadangan };
      break;
    }
  }
  return hasil;
}

export function ringkasKalender(kal: MingguKalender[]) {
  const total = kal.length;
  const efektif = kal.filter((w) => w.jenis === "efektif").length;
  return { total, efektif, tidakEfektif: total - efektif };
}

export function bulanDariKalender(kal: MingguKalender[]): { nama: string; jumlahMinggu: number }[] {
  const out: { nama: string; jumlahMinggu: number }[] = [];
  for (const w of kal) {
    const last = out[out.length - 1];
    if (last && last.nama === w.bulan) last.jumlahMinggu++;
    else out.push({ nama: w.bulan, jumlahMinggu: 1 });
  }
  return out;
}
