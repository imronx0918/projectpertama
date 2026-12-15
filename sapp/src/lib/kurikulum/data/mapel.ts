import type { Jenjang } from "@/lib/types";

export interface MapelSeed {
  jenjang: Jenjang;
  nama: string;
  kelompok: "Umum" | "Kejuruan" | "Pilihan" | "Muatan Lokal";
  kelasMin: number;
  kelasMax: number;
  jpPerMinggu: number;
}

const agama = (jenjang: Jenjang, min: number, max: number, jp: number): MapelSeed[] =>
  ["Islam", "Kristen", "Katolik", "Hindu", "Buddha", "Khonghucu"].map((a) => ({
    jenjang,
    nama: `Pendidikan Agama ${a} dan Budi Pekerti`,
    kelompok: "Umum",
    kelasMin: min,
    kelasMax: max,
    jpPerMinggu: jp,
  }));

const seni = (jenjang: Jenjang, min: number, max: number, jp: number): MapelSeed[] =>
  ["Seni Rupa", "Seni Musik", "Seni Tari", "Seni Teater"].map((s) => ({
    jenjang, nama: s, kelompok: "Umum", kelasMin: min, kelasMax: max, jpPerMinggu: jp,
  }));

/**
 * Struktur kurikulum (JP per minggu, asumsi 36 minggu/tahun) mengacu pada lampiran
 * Permendikbudristek No. 12 Tahun 2024. Nilai dapat diubah guru di Opsi Lanjutan.
 */
export const MAPEL_SEED: MapelSeed[] = [
  // ── SD ──
  ...agama("SD", 1, 6, 3),
  { jenjang: "SD", nama: "Pendidikan Pancasila", kelompok: "Umum", kelasMin: 1, kelasMax: 6, jpPerMinggu: 4 },
  { jenjang: "SD", nama: "Bahasa Indonesia", kelompok: "Umum", kelasMin: 1, kelasMax: 1, jpPerMinggu: 6 },
  { jenjang: "SD", nama: "Bahasa Indonesia", kelompok: "Umum", kelasMin: 2, kelasMax: 2, jpPerMinggu: 7 },
  { jenjang: "SD", nama: "Bahasa Indonesia", kelompok: "Umum", kelasMin: 3, kelasMax: 6, jpPerMinggu: 6 },
  { jenjang: "SD", nama: "Matematika", kelompok: "Umum", kelasMin: 1, kelasMax: 1, jpPerMinggu: 4 },
  { jenjang: "SD", nama: "Matematika", kelompok: "Umum", kelasMin: 2, kelasMax: 6, jpPerMinggu: 5 },
  { jenjang: "SD", nama: "Ilmu Pengetahuan Alam dan Sosial (IPAS)", kelompok: "Umum", kelasMin: 3, kelasMax: 6, jpPerMinggu: 5 },
  { jenjang: "SD", nama: "Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)", kelompok: "Umum", kelasMin: 1, kelasMax: 6, jpPerMinggu: 3 },
  ...seni("SD", 1, 6, 3),
  { jenjang: "SD", nama: "Bahasa Inggris", kelompok: "Pilihan", kelasMin: 1, kelasMax: 6, jpPerMinggu: 2 },
  { jenjang: "SD", nama: "Koding dan Kecerdasan Artifisial", kelompok: "Pilihan", kelasMin: 5, kelasMax: 6, jpPerMinggu: 2 },
  { jenjang: "SD", nama: "Bahasa Daerah", kelompok: "Muatan Lokal", kelasMin: 1, kelasMax: 6, jpPerMinggu: 2 },

  // ── SMP ──
  ...agama("SMP", 7, 9, 3),
  { jenjang: "SMP", nama: "Pendidikan Pancasila", kelompok: "Umum", kelasMin: 7, kelasMax: 9, jpPerMinggu: 3 },
  { jenjang: "SMP", nama: "Bahasa Indonesia", kelompok: "Umum", kelasMin: 7, kelasMax: 9, jpPerMinggu: 6 },
  { jenjang: "SMP", nama: "Matematika", kelompok: "Umum", kelasMin: 7, kelasMax: 9, jpPerMinggu: 5 },
  { jenjang: "SMP", nama: "Ilmu Pengetahuan Alam (IPA)", kelompok: "Umum", kelasMin: 7, kelasMax: 9, jpPerMinggu: 5 },
  { jenjang: "SMP", nama: "Ilmu Pengetahuan Sosial (IPS)", kelompok: "Umum", kelasMin: 7, kelasMax: 9, jpPerMinggu: 4 },
  { jenjang: "SMP", nama: "Bahasa Inggris", kelompok: "Umum", kelasMin: 7, kelasMax: 9, jpPerMinggu: 4 },
  { jenjang: "SMP", nama: "Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)", kelompok: "Umum", kelasMin: 7, kelasMax: 9, jpPerMinggu: 3 },
  { jenjang: "SMP", nama: "Informatika", kelompok: "Umum", kelasMin: 7, kelasMax: 9, jpPerMinggu: 3 },
  ...seni("SMP", 7, 9, 3),
  { jenjang: "SMP", nama: "Prakarya (Budi Daya)", kelompok: "Pilihan", kelasMin: 7, kelasMax: 9, jpPerMinggu: 3 },
  { jenjang: "SMP", nama: "Prakarya (Kerajinan)", kelompok: "Pilihan", kelasMin: 7, kelasMax: 9, jpPerMinggu: 3 },
  { jenjang: "SMP", nama: "Prakarya (Rekayasa)", kelompok: "Pilihan", kelasMin: 7, kelasMax: 9, jpPerMinggu: 3 },
  { jenjang: "SMP", nama: "Prakarya (Pengolahan)", kelompok: "Pilihan", kelasMin: 7, kelasMax: 9, jpPerMinggu: 3 },
  { jenjang: "SMP", nama: "Koding dan Kecerdasan Artifisial", kelompok: "Pilihan", kelasMin: 7, kelasMax: 9, jpPerMinggu: 2 },
  { jenjang: "SMP", nama: "Bahasa Daerah", kelompok: "Muatan Lokal", kelasMin: 7, kelasMax: 9, jpPerMinggu: 2 },

  // ── SMK ── Kelompok Umum
  ...agama("SMK", 10, 12, 3),
  { jenjang: "SMK", nama: "Pendidikan Pancasila", kelompok: "Umum", kelasMin: 10, kelasMax: 12, jpPerMinggu: 2 },
  { jenjang: "SMK", nama: "Bahasa Indonesia", kelompok: "Umum", kelasMin: 10, kelasMax: 10, jpPerMinggu: 4 },
  { jenjang: "SMK", nama: "Bahasa Indonesia", kelompok: "Umum", kelasMin: 11, kelasMax: 12, jpPerMinggu: 3 },
  { jenjang: "SMK", nama: "Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)", kelompok: "Umum", kelasMin: 10, kelasMax: 10, jpPerMinggu: 3 },
  { jenjang: "SMK", nama: "Pendidikan Jasmani, Olahraga, dan Kesehatan (PJOK)", kelompok: "Umum", kelasMin: 11, kelasMax: 11, jpPerMinggu: 2 },
  { jenjang: "SMK", nama: "Sejarah", kelompok: "Umum", kelasMin: 10, kelasMax: 11, jpPerMinggu: 2 },
  { jenjang: "SMK", nama: "Seni Budaya", kelompok: "Umum", kelasMin: 10, kelasMax: 10, jpPerMinggu: 2 },
  { jenjang: "SMK", nama: "Bahasa Daerah", kelompok: "Muatan Lokal", kelasMin: 10, kelasMax: 12, jpPerMinggu: 2 },
  // ── SMK ── Kelompok Kejuruan
  { jenjang: "SMK", nama: "Matematika", kelompok: "Kejuruan", kelasMin: 10, kelasMax: 10, jpPerMinggu: 4 },
  { jenjang: "SMK", nama: "Matematika", kelompok: "Kejuruan", kelasMin: 11, kelasMax: 12, jpPerMinggu: 3 },
  { jenjang: "SMK", nama: "Bahasa Inggris", kelompok: "Kejuruan", kelasMin: 10, kelasMax: 10, jpPerMinggu: 4 },
  { jenjang: "SMK", nama: "Bahasa Inggris", kelompok: "Kejuruan", kelasMin: 11, kelasMax: 12, jpPerMinggu: 3 },
  { jenjang: "SMK", nama: "Informatika", kelompok: "Kejuruan", kelasMin: 10, kelasMax: 10, jpPerMinggu: 4 },
  { jenjang: "SMK", nama: "Projek Ilmu Pengetahuan Alam dan Sosial (Projek IPAS)", kelompok: "Kejuruan", kelasMin: 10, kelasMax: 10, jpPerMinggu: 6 },
  { jenjang: "SMK", nama: "Dasar-Dasar Program Keahlian", kelompok: "Kejuruan", kelasMin: 10, kelasMax: 10, jpPerMinggu: 12 },
  { jenjang: "SMK", nama: "Konsentrasi Keahlian", kelompok: "Kejuruan", kelasMin: 11, kelasMax: 12, jpPerMinggu: 18 },
  { jenjang: "SMK", nama: "Projek Kreatif dan Kewirausahaan", kelompok: "Kejuruan", kelasMin: 11, kelasMax: 12, jpPerMinggu: 5 },
  { jenjang: "SMK", nama: "Mata Pelajaran Pilihan", kelompok: "Pilihan", kelasMin: 11, kelasMax: 12, jpPerMinggu: 4 },
  { jenjang: "SMK", nama: "Koding dan Kecerdasan Artifisial", kelompok: "Pilihan", kelasMin: 10, kelasMax: 12, jpPerMinggu: 2 },
];

/** Fallback JP/minggu jika mapel diketik bebas (muatan lokal/khusus sekolah). */
export const JP_FALLBACK: Record<Jenjang, number> = { SD: 2, SMP: 2, SMK: 2 };
