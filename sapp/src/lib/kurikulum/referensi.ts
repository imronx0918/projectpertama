import { prisma } from "@/lib/prisma";
import type { ElemenCP, Fase, Jenjang, Semester } from "@/lib/types";
import { normalisasiMapel, faseDariKelas } from "./fase";
import { JP_FALLBACK, MAPEL_SEED } from "./data/mapel";
import { KONSENTRASI_SEED } from "./data/konsentrasi";
import { CP_SEED } from "./data/cp";

/** Alias ketikan bebas → mapelKey CP. */
const ALIAS: [RegExp, string][] = [
  [/^(mtk|mat|matematika)( |$)/, "matematika"],
  [/\bipas\b/, "ilmu pengetahuan alam dan sosial ipas"],
  [/^projek ipas|projek ilmu/, "projek ilmu pengetahuan alam dan sosial projek ipas"],
  [/^(ipa|ilmu pengetahuan alam)( |$)/, "ilmu pengetahuan alam ipa"],
  [/^(ips|ilmu pengetahuan sosial)( |$)/, "ilmu pengetahuan sosial ips"],
  [/^(ppkn|pkn|pancasila|pendidikan pancasila)/, "pendidikan pancasila"],
  [/^(pai|pendidikan agama islam|agama islam)/, "pendidikan agama islam dan budi pekerti"],
  [/^(b ?indo|bahasa indonesia)/, "bahasa indonesia"],
  [/^(b ?ing|bahasa inggris|english)/, "bahasa inggris"],
  [/^(pjok|penjas|pendidikan jasmani)/, "pendidikan jasmani olahraga dan kesehatan pjok"],
  [/^(tik|informatika)/, "informatika"],
  [/^(kka|koding)/, "koding dan kecerdasan artifisial"],
  [/^(ddpk|dasar dasar|dasar program)/, "dasar dasar program keahlian"],
  [/^(konsentrasi|kk |produktif)/, "konsentrasi keahlian"],
];

export function resolveMapelKey(mapel: string): string {
  const n = normalisasiMapel(mapel);
  for (const [re, key] of ALIAS) if (re.test(n)) return key;
  return n;
}

export async function daftarMapel(jenjang: Jenjang, kelas?: number) {
  const rows = await prisma.refMapel.findMany({
    where: { jenjang, ...(kelas ? { kelasMin: { lte: kelas }, kelasMax: { gte: kelas } } : {}) },
    orderBy: { urutan: "asc" },
  });
  const seen = new Set<string>();
  return rows
    .filter((r) => (seen.has(r.nama) ? false : (seen.add(r.nama), true)))
    .map((r) => ({ nama: r.nama, kelompok: r.kelompok, jpPerMinggu: r.jpPerMinggu }));
}

export async function jpPerMingguDefault(jenjang: Jenjang, kelas: number, mapel: string): Promise<number> {
  const key = normalisasiMapel(mapel);
  const row = await prisma.refMapel.findFirst({
    where: { jenjang, mapelKey: key, kelasMin: { lte: kelas }, kelasMax: { gte: kelas } },
  });
  if (row) return row.jpPerMinggu;
  const alias = resolveMapelKey(mapel);
  const seed = MAPEL_SEED.find(
    (m) => m.jenjang === jenjang && kelas >= m.kelasMin && kelas <= m.kelasMax && resolveMapelKey(m.nama) === alias,
  );
  return seed?.jpPerMinggu ?? JP_FALLBACK[jenjang];
}

export async function daftarKonsentrasi() {
  const rows = await prisma.refKonsentrasi.findMany({ orderBy: { urutan: "asc" } });
  if (rows.length) return rows.map(({ kode, nama, programKeahlian, bidang }) => ({ kode, nama, programKeahlian, bidang }));
  return KONSENTRASI_SEED.map(({ kode, nama, programKeahlian, bidang }) => ({ kode, nama, programKeahlian, bidang }));
}

export function cariKonsentrasi(teks: string) {
  if (!teks) return null;
  const t = teks.toLowerCase();
  return (
    KONSENTRASI_SEED.find((k) => t === k.kode.toLowerCase() || t.includes(`(${k.kode.toLowerCase()})`) || t === k.nama.toLowerCase()) ??
    // Nama Program Keahlian Kurikulum Merdeka (mis. "TJKT", "PPLG", "TO") → konsentrasi pertama di program tsb.
    KONSENTRASI_SEED.find((k) => k.programKeahlian.toLowerCase().includes(`(${t})`)) ??
    KONSENTRASI_SEED.find((k) => t.includes(k.kode.toLowerCase()) || k.nama.toLowerCase().includes(t)) ??
    null
  );
}

export interface CapaianResult {
  mapelKey: string;
  capaianUmum: string;
  elemen: ElemenCP[];
  sumber: "database" | "generik";
}

function kunciCP(mapel: string, konsentrasi: string): string[] {
  const base = resolveMapelKey(mapel);
  const kons = cariKonsentrasi(konsentrasi);
  const keys = [];
  if (kons && /^(dasar dasar program keahlian|konsentrasi keahlian)$/.test(base)) keys.push(`${base}|${kons.kode.toLowerCase()}`);
  keys.push(base);
  return keys;
}

export async function ambilCapaian(fase: Fase, mapel: string, konsentrasi: string): Promise<CapaianResult> {
  for (const key of kunciCP(mapel, konsentrasi)) {
    const rows = await prisma.refCapaian.findMany({ where: { fase, mapelKey: key }, orderBy: { urutan: "asc" } });
    if (rows.length) {
      const umum = rows.find((r) => r.elemen === "__UMUM__");
      return {
        mapelKey: key,
        capaianUmum: umum?.deskripsi ?? "",
        elemen: rows.filter((r) => r.elemen !== "__UMUM__").map((r) => ({ nama: r.elemen, deskripsi: r.deskripsi })),
        sumber: "database",
      };
    }
    const seed = CP_SEED.find((c) => c.fase === fase && c.mapelKey === key);
    if (seed) return { mapelKey: key, capaianUmum: seed.capaianUmum, elemen: seed.elemen, sumber: "database" };
  }
  // CP generik untuk mapel muatan lokal / khusus sekolah
  const m = mapel.trim();
  return {
    mapelKey: normalisasiMapel(mapel),
    capaianUmum: `Pada akhir Fase ${fase}, peserta didik mampu memahami konsep, menerapkan keterampilan, dan menunjukkan sikap yang relevan pada mata pelajaran ${m} sesuai karakteristik satuan pendidikan dan kearifan lokal.`,
    elemen: [
      { nama: "Pemahaman Konsep", deskripsi: `Memahami fakta, konsep, dan prinsip pokok ${m} sesuai tingkat perkembangan Fase ${fase}.` },
      { nama: "Keterampilan Proses", deskripsi: `Menerapkan keterampilan dan prosedur ${m} untuk menyelesaikan tugas dan masalah kontekstual.` },
      { nama: "Penerapan dan Kreativitas", deskripsi: `Menggunakan pengetahuan dan keterampilan ${m} untuk menghasilkan karya atau solusi sederhana yang bermanfaat.` },
      { nama: "Sikap dan Nilai", deskripsi: `Menunjukkan sikap, nilai, dan karakter yang terkait dengan pembelajaran ${m} dalam kehidupan sehari-hari.` },
    ],
    sumber: "generik",
  };
}

export async function ambilKatalog(jenjang: Jenjang, kelas: number, mapel: string, semester: Semester, konsentrasi = "") {
  for (const key of kunciCP(mapel, konsentrasi)) {
    const row = await prisma.katalogDaftarIsi.findUnique({
      where: { jenjang_kelas_mapelKey_semester: { jenjang, kelas, mapelKey: key, semester } },
    });
    if (row) return { judulBuku: row.judulBuku, daftarIsi: row.daftarIsi };
  }
  return null;
}

export { faseDariKelas };
