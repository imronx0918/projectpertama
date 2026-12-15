import type { Fase, Jenjang, Semester } from "@/lib/types";

export const JENJANG_LIST: { value: Jenjang; label: string; kelas: number[] }[] = [
  { value: "SD", label: "SD / MI", kelas: [1, 2, 3, 4, 5, 6] },
  { value: "SMP", label: "SMP / MTs", kelas: [7, 8, 9] },
  { value: "SMK", label: "SMK / MAK", kelas: [10, 11, 12] },
];

export function kelasUntukJenjang(jenjang: Jenjang): number[] {
  return JENJANG_LIST.find((j) => j.value === jenjang)?.kelas ?? [];
}

export function isKelasValid(jenjang: Jenjang, kelas: number): boolean {
  return kelasUntukJenjang(jenjang).includes(kelas);
}

/** Fase A: 1–2, B: 3–4, C: 5–6, D: 7–9, E: 10, F: 11–12 (Permendikbudristek 12/2024). */
export function faseDariKelas(kelas: number): Fase {
  if (kelas <= 2) return "A";
  if (kelas <= 4) return "B";
  if (kelas <= 6) return "C";
  if (kelas <= 9) return "D";
  if (kelas === 10) return "E";
  return "F";
}

export function kelasDalamFase(fase: Fase): number[] {
  return { A: [1, 2], B: [3, 4], C: [5, 6], D: [7, 8, 9], E: [10], F: [11, 12] }[fase];
}

const ROMAWI = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII"];
export function romawi(n: number): string {
  return ROMAWI[n] ?? String(n);
}

/** Durasi 1 JP: SD 35 menit, SMP 40 menit, SMA/SMK 45 menit. */
export function menitPerJp(jenjang: Jenjang): number {
  return jenjang === "SD" ? 35 : jenjang === "SMP" ? 40 : 45;
}

export function jpPerPertemuanDefault(jpPerMinggu: number): number {
  if (jpPerMinggu <= 3) return Math.max(1, jpPerMinggu);
  if (jpPerMinggu >= 8) return 4;
  return 2;
}

/** Tahun pelajaran berjalan: Juli–Desember → Y/Y+1, Januari–Juni → (Y-1)/Y. */
export function tahunPelajaranBerjalan(now = new Date()): string {
  const y = now.getFullYear();
  return now.getMonth() >= 6 ? `${y}/${y + 1}` : `${y - 1}/${y}`;
}

export function semesterBerjalan(now = new Date()): Semester {
  return now.getMonth() >= 6 ? "Ganjil" : "Genap";
}

export function parseTahunPelajaran(tp: string): { awal: number; akhir: number } {
  const m = tp.match(/(\d{4})\s*\/\s*(\d{4})/);
  if (m) return { awal: Number(m[1]), akhir: Number(m[2]) };
  const y = new Date().getFullYear();
  return { awal: y, akhir: y + 1 };
}

export function normalisasiMapel(nama: string): string {
  return nama
    .toLowerCase()
    .replace(/&/g, " dan ")
    .replace(/[^a-z0-9|]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}
