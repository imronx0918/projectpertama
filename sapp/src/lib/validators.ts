import { z } from "zod";
import { JENIS_DOKUMEN } from "@/lib/types";
import { isKelasValid, tahunPelajaranBerjalan } from "@/lib/kurikulum/fase";
import { KOP_UKURAN_MAX, KOP_UKURAN_MIN } from "@/lib/kop";

const t = (max: number) => z.string().trim().max(max);

export const OpsiSchema = z
  .object({
    modelPembelajaran: t(32).optional(),
    modeKktp: z.enum(["rubrik", "deskripsi", "interval"]).optional(),
    kerangkaProfil: z.enum(["p3", "dpl"]).optional(),
    jpPerMinggu: z.coerce.number().int().min(1).max(40).optional(),
    jpPerPertemuan: z.coerce.number().int().min(1).max(12).optional(),
    jumlahPg: z.coerce.number().int().min(0).max(100).optional(),
    jumlahUraian: z.coerce.number().int().min(0).max(30).optional(),
    catatan: t(1000).optional(),
  })
  .default({});

export const PerangkatInputSchema = z
  .object({
    namaGuru: t(191).min(3, "Nama guru wajib diisi"),
    nipGuru: t(64).default(""),
    jenisNomor: z.enum(["NIP", "NIY", "NUPTK", "-"]).default("NIP"),
    jenjang: z.enum(["SD", "SMP", "SMK"]),
    kelas: z.coerce.number().int(),
    mapel: t(191).min(2, "Mata pelajaran wajib diisi"),
    konsentrasi: t(191).default(""),
    semester: z.enum(["Ganjil", "Genap"]),
    tahunPelajaran: z
      .string()
      .trim()
      .regex(/^\d{4}\/\d{4}$/, "Format tahun pelajaran: 2026/2027")
      .default(tahunPelajaranBerjalan()),
    judulBuku: t(191).default(""),
    daftarIsi: t(20000).default(""),
    opsi: OpsiSchema,
  })
  .refine((v) => isKelasValid(v.jenjang, v.kelas), { message: "Kelas tidak sesuai jenjang", path: ["kelas"] })
  .refine((v) => v.jenjang !== "SMK" || v.konsentrasi.length > 0 || !/dasar|konsentrasi|kreatif/i.test(v.mapel), {
    message: "Konsentrasi keahlian wajib diisi untuk mapel kejuruan SMK",
    path: ["konsentrasi"],
  });

export const JenisDokumenSchema = z.enum(JENIS_DOKUMEN);

export const PatchSchema = z.object({
  dokumen: z.object({ jenis: JenisDokumenSchema, konten: z.record(z.string(), z.unknown()) }).optional(),
  meta: z
    .object({ judulBuku: t(191).optional(), namaGuru: t(191).optional(), nipGuru: t(64).optional(), status: t(16).optional() })
    .optional(),
});

export const RegenerateSchema = z.object({
  jenis: JenisDokumenSchema,
  babNo: z.coerce.number().int().optional(),
});

const ukuranKop = z.coerce.number().int().min(KOP_UKURAN_MIN, `Ukuran huruf kop minimal ${KOP_UKURAN_MIN} pt`).max(KOP_UKURAN_MAX, `Ukuran huruf kop maksimal ${KOP_UKURAN_MAX} pt`).optional();

export const SekolahSchema = z.object({
  namaSekolah: t(191).optional(),
  npsn: t(32).optional(),
  jenjangUtama: t(8).optional(),
  alamat: t(500).optional(),
  kota: t(120).optional(),
  telepon: t(64).optional(),
  email: t(120).optional(),
  website: t(191).optional(),
  instansiInduk1: t(191).optional(),
  instansiInduk2: t(191).optional(),
  logoDataUrl: z.string().max(1_500_000).regex(/^data:image\/(png|jpe?g);base64,/, "Logo harus PNG/JPG").nullable().optional(),
  logoKananUrl: z.string().max(1_500_000).regex(/^data:image\/(png|jpe?g);base64,/, "Logo harus PNG/JPG").nullable().optional(),
  kepalaSekolah: t(191).optional(),
  nipKepala: t(64).optional(),
  kertasDefault: z.enum(["A4", "F4"]).optional(),
  kopUkuranInstansi: ukuranKop,
  kopUkuranSekolah: ukuranKop,
  kopUkuranAlamat: ukuranKop,
  kopUkuranKontak: ukuranKop,
});

export const GuruSchema = z.object({
  nama: t(191).min(3),
  nip: t(64).default(""),
  jenisNomor: z.enum(["NIP", "NIY", "NUPTK", "-"]).default("NIP"),
});

export function zodMessage(e: z.ZodError): string {
  return e.issues.map((i) => `${i.path.join(".") || "input"}: ${i.message}`).join("; ");
}
