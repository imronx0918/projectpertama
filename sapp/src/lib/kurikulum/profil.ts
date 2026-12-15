import type { KerangkaProfil } from "@/lib/types";
import { normalisasiMapel } from "./fase";

/** 6 Dimensi Profil Pelajar Pancasila (Permendikbudristek 12/2024). */
export const PROFIL_P3 = [
  "Beriman, Bertakwa kepada Tuhan YME, dan Berakhlak Mulia",
  "Berkebinekaan Global",
  "Bergotong Royong",
  "Mandiri",
  "Bernalar Kritis",
  "Kreatif",
] as const;

/** 8 Dimensi Profil Lulusan (Pembelajaran Mendalam, Kemendikdasmen 2025) — opsional. */
export const PROFIL_DPL = [
  "Keimanan dan Ketakwaan terhadap Tuhan YME",
  "Kewargaan",
  "Penalaran Kritis",
  "Kreativitas",
  "Kolaborasi",
  "Kemandirian",
  "Kesehatan",
  "Komunikasi",
] as const;

export function daftarProfil(k: KerangkaProfil): readonly string[] {
  return k === "dpl" ? PROFIL_DPL : PROFIL_P3;
}

export function labelKerangkaProfil(k: KerangkaProfil): string {
  return k === "dpl" ? "Dimensi Profil Lulusan" : "Dimensi Profil Pelajar Pancasila";
}

/** Pilih 2–3 dimensi yang paling relevan untuk mapel, diputar per bab agar bervariasi. */
export function profilUntukMapel(mapel: string, k: KerangkaProfil, babIndex = 0): string[] {
  const m = normalisasiMapel(mapel);
  const P = daftarProfil(k);
  // indeks: P3 → [iman, kebinekaan, gotong, mandiri, nalar, kreatif]; DPL → [iman, kewargaan, nalar, kreatif, kolaborasi, mandiri, sehat, komunikasi]
  const idx = (p3: number[], dpl: number[]) => (k === "dpl" ? dpl : p3).map((i) => P[i]);
  let pool: string[];
  if (/agama|budi pekerti|akidah|fikih|quran/.test(m)) pool = idx([0, 3, 2], [0, 5, 7]);
  else if (/pancasila|ppkn|sejarah|ips|sosial/.test(m)) pool = idx([1, 2, 4], [1, 4, 2]);
  else if (/matematika|informatika|koding|ipa|ipas|fisika|kimia|biologi|projek ipas/.test(m)) pool = idx([4, 3, 5], [2, 5, 3]);
  else if (/bahasa|sastra/.test(m)) pool = idx([4, 1, 5], [7, 2, 3]);
  else if (/seni|prakarya|desain|dkv|kreatif/.test(m)) pool = idx([5, 3, 2], [3, 5, 4]);
  else if (/pjok|jasmani|olahraga/.test(m)) pool = idx([2, 3, 0], [6, 4, 5]);
  else pool = idx([3, 4, 2, 5], [5, 2, 4, 3]); // kejuruan & lainnya
  const rot = babIndex % pool.length;
  const rotated = [...pool.slice(rot), ...pool.slice(0, rot)];
  return rotated.slice(0, babIndex % 2 === 0 ? 3 : 2);
}
