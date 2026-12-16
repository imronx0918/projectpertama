/** Ukuran huruf kop surat (pt) — dipakai pratinjau web, cetak PDF, dan .docx. */
export const KOP_UKURAN_DEFAULT = {
  kopUkuranInstansi: 12,
  kopUkuranSekolah: 16,
  kopUkuranAlamat: 10,
  kopUkuranKontak: 9,
} as const;
export type KopUkuranKey = keyof typeof KOP_UKURAN_DEFAULT;
export const KOP_UKURAN_MIN = 6;
export const KOP_UKURAN_MAX = 36;
export const klemUkuranKop = (n: number) => Math.min(KOP_UKURAN_MAX, Math.max(KOP_UKURAN_MIN, Math.round(n)));
/** Pratinjau `.doc` memakai 14px untuk teks 11pt → skala yang sama agar proporsi kop identik dengan Word. */
export const ptKePx = (pt: number) => Math.round(((pt * 14) / 11) * 100) / 100;
