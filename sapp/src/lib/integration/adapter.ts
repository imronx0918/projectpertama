/**
 * ADAPTER INTEGRASI — satu-satunya titik sambung SAPP dengan aplikasi manajemen sekolah.
 *
 * Mode lokal (sekarang): identitas guru & sekolah diambil dari tabel sapp_teacher_profile
 * dan sapp_school_config yang diedit lewat menu Pengaturan Sekolah.
 *
 * Saat di-merge ke server: ganti isi fungsi di file ini saja (lihat INTEGRATION.md), mis.
 * `getCurrentTeacher()` membaca session login aplikasi utama, `getSchoolConfig()` membaca
 * tabel sekolah yang sudah ada. Seluruh modul lain hanya bergantung pada tipe di ./types.
 */
import { prisma } from "@/lib/prisma";
import type { JenisNomor, UkuranKertas } from "@/lib/types";
import { KOP_UKURAN_DEFAULT } from "@/lib/kop";
import type { ExternalSyncPayload, SchoolConfigData, TeacherIdentity } from "./types";

export type { ExternalSyncPayload, SchoolConfigData, TeacherIdentity };

const KOSONG: SchoolConfigData = {
  namaSekolah: "",
  npsn: "",
  jenjangUtama: "",
  alamat: "",
  kota: "",
  telepon: "",
  email: "",
  website: "",
  instansiInduk1: "",
  instansiInduk2: "",
  logoDataUrl: null,
  logoKananUrl: null,
  kepalaSekolah: "",
  nipKepala: "",
  kertasDefault: "A4",
  ...KOP_UKURAN_DEFAULT,
};

/* ───────────── Guru ───────────── */

/**
 * Guru yang sedang login. `req` disediakan agar implementasi server dapat membaca cookie/header session.
 * Lokal: profil yang terakhir diperbarui.
 */
export async function getCurrentTeacher(_req?: Request): Promise<TeacherIdentity> {
  const p = await prisma.teacherProfile.findFirst({ orderBy: { updatedAt: "desc" } });
  if (!p) return { id: "", externalId: null, nama: "", nip: "", jenisNomor: "NIP", email: "", source: "local" };
  return {
    id: p.id,
    externalId: p.externalId,
    nama: p.nama,
    nip: p.nip,
    jenisNomor: (p.jenisNomor as JenisNomor) || "NIP",
    email: p.email,
    source: "local",
  };
}

/** Simpan/perbarui profil guru lokal (dipanggil otomatis saat guru membuat perangkat). */
export async function saveTeacherProfile(data: { nama: string; nip: string; jenisNomor: JenisNomor }, req?: Request): Promise<TeacherIdentity> {
  const cur = await getCurrentTeacher(req);
  const row = cur.id
    ? await prisma.teacherProfile.update({ where: { id: cur.id }, data })
    : await prisma.teacherProfile.create({ data: { ...data, email: "" } });
  return { ...cur, id: row.id, nama: row.nama, nip: row.nip, jenisNomor: row.jenisNomor as JenisNomor };
}

/* ───────────── Sekolah ───────────── */

export async function getSchoolConfig(_req?: Request): Promise<SchoolConfigData> {
  const s = await prisma.schoolConfig.findUnique({ where: { id: "default" } });
  if (!s) return { ...KOSONG };
  return {
    namaSekolah: s.namaSekolah,
    npsn: s.npsn,
    jenjangUtama: s.jenjangUtama,
    alamat: s.alamat,
    kota: s.kota,
    telepon: s.telepon,
    email: s.email,
    website: s.website,
    instansiInduk1: s.instansiInduk1,
    instansiInduk2: s.instansiInduk2,
    logoDataUrl: s.logoDataUrl,
    logoKananUrl: s.logoKananUrl,
    kepalaSekolah: s.kepalaSekolah,
    nipKepala: s.nipKepala,
    kertasDefault: (s.kertasDefault as UkuranKertas) === "F4" ? "F4" : "A4",
    kopUkuranInstansi: s.kopUkuranInstansi,
    kopUkuranSekolah: s.kopUkuranSekolah,
    kopUkuranAlamat: s.kopUkuranAlamat,
    kopUkuranKontak: s.kopUkuranKontak,
  };
}

export async function saveSchoolConfig(data: Partial<SchoolConfigData>): Promise<SchoolConfigData> {
  const clean = Object.fromEntries(Object.entries(data).filter(([k]) => k in KOSONG));
  await prisma.schoolConfig.upsert({
    where: { id: "default" },
    update: clean,
    create: { id: "default", ...clean },
  });
  return getSchoolConfig();
}

/* ───────────── Otorisasi API ───────────── */

/**
 * Lokal: tanpa login. Jika SAPP_API_TOKEN diisi, klien eksternal wajib mengirim
 * `Authorization: Bearer <token>`; permintaan dari UI SAPP sendiri (same-origin) tetap diizinkan.
 * Saat di-merge: ganti dengan validasi session aplikasi utama.
 */
export async function authorizeRequest(req: Request): Promise<boolean> {
  const token = (process.env.SAPP_API_TOKEN ?? "").trim();
  if (!token) return true;
  if (req.headers.get("authorization") === `Bearer ${token}`) return true;
  return req.headers.get("sec-fetch-site") === "same-origin";
}

/** Filter kepemilikan data: lokal → semua perangkat terlihat. Server → batasi per guru/sekolah. */
export async function scopeFilter(_req?: Request): Promise<{ teacherId?: string; sekolahRef?: string }> {
  return {};
}

/**
 * Cek kepemilikan satu perangkat (dipanggil otomatis untuk semua route /api/v1/perangkat/[id]/*).
 * Lokal: selalu boleh. Server: bandingkan perangkat.teacherId / sekolahRef dengan user session.
 */
export async function canAccessPerangkat(_id: string, _req?: Request): Promise<boolean> {
  return true;
}

/* ───────────── Sinkronisasi eksternal ───────────── */

export async function getExternalSyncPayload(perangkatId: string): Promise<ExternalSyncPayload | null> {
  const { getPerangkat } = await import("@/lib/repo/perangkat");
  const p = await getPerangkat(perangkatId);
  if (!p) return null;
  const sekolah = await getSchoolConfig();
  const teacher = p.input && (await prisma.perangkat.findUnique({ where: { id: perangkatId }, select: { teacher: true } }))?.teacher;
  const { logoDataUrl, logoKananUrl, ...sekolahTanpaLogo } = sekolah;
  const tp = p.rancangan?.bab.flatMap((b) => b.tp) ?? [];
  return {
    schema: "sapp.perangkat.v1",
    generatedAt: new Date().toISOString(),
    sekolah: { ...sekolahTanpaLogo, punyaLogo: !!(logoDataUrl || logoKananUrl) },
    guru: { id: teacher?.id ?? null, externalId: teacher?.externalId ?? null, nama: p.input.namaGuru, nip: p.input.nipGuru },
    perangkat: {
      id: p.id,
      jenjang: p.input.jenjang,
      kelas: p.input.kelas,
      fase: p.fase,
      mapel: p.input.mapel,
      konsentrasi: p.input.konsentrasi,
      semester: p.input.semester,
      tahunPelajaran: p.input.tahunPelajaran,
      judulBuku: p.input.judulBuku,
      engine: p.engine,
      status: p.status,
      createdAt: p.createdAt,
      updatedAt: p.updatedAt,
    },
    ringkasan: {
      jumlahBab: p.rancangan?.bab.length ?? 0,
      jumlahTP: tp.length,
      totalJP: p.rancangan?.totalJp ?? 0,
      tp: tp.map((t) => ({ kode: t.kode, rumusan: t.rumusan, jp: t.jp })),
    },
    dokumen: p.dokumen as Record<string, unknown>,
  };
}
