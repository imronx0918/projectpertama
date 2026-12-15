/** Penyimpanan otomatis daftar isi guru per kombinasi Jenjang + Kelas + Mapel + Semester. */
import { prisma } from "@/lib/prisma";
import type { Jenjang, Semester } from "@/lib/types";
import { isMapelKejuruan } from "@/lib/kurikulum/model-pembelajaran";
import { cariKonsentrasi, resolveMapelKey } from "@/lib/kurikulum/referensi";
import { hashDaftarIsi } from "./parser";

export function kunciReferensi(jenjang: Jenjang, kelas: number, mapel: string, semester: Semester, konsentrasi = ""): string {
  const kons = jenjang === "SMK" && isMapelKejuruan(mapel) ? cariKonsentrasi(konsentrasi)?.kode ?? konsentrasi.trim().toLowerCase() : "";
  return [jenjang, kelas, resolveMapelKey(mapel), semester, kons].join("|").slice(0, 450);
}

export async function simpanReferensi(p: {
  jenjang: Jenjang; kelas: number; mapel: string; semester: Semester; konsentrasi?: string;
  judulBuku: string; daftarIsi: string; dibuatOleh: string;
}) {
  const teks = p.daftarIsi.trim();
  if (!teks) return null;
  const kunci = kunciReferensi(p.jenjang, p.kelas, p.mapel, p.semester, p.konsentrasi);
  const hash = hashDaftarIsi(teks);
  return prisma.referensiDaftarIsi.upsert({
    where: { kunci_hash: { kunci, hash } },
    update: { dipakai: { increment: 1 }, ...(p.judulBuku ? { judulBuku: p.judulBuku } : {}) },
    create: {
      kunci, hash, jenjang: p.jenjang, kelas: p.kelas, mapel: p.mapel.trim(), semester: p.semester,
      judulBuku: p.judulBuku.trim(), daftarIsi: teks, dibuatOleh: p.dibuatOleh,
    },
  });
}

export async function cariReferensi(jenjang: Jenjang, kelas: number, mapel: string, semester: Semester, konsentrasi = "", take = 5) {
  const kunci = kunciReferensi(jenjang, kelas, mapel, semester, konsentrasi);
  return prisma.referensiDaftarIsi.findMany({
    where: { kunci },
    orderBy: [{ dipakai: "desc" }, { updatedAt: "desc" }],
    take,
    select: { id: true, judulBuku: true, daftarIsi: true, dipakai: true, dibuatOleh: true, updatedAt: true },
  });
}

export async function hapusReferensi(id: string) {
  await prisma.referensiDaftarIsi.delete({ where: { id } });
}
