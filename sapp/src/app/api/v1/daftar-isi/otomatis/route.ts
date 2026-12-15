import { z } from "zod";
import { ambilKatalog, ambilCapaian } from "@/lib/kurikulum/referensi";
import { faseDariKelas, isKelasValid } from "@/lib/kurikulum/fase";
import { formatDaftarIsi } from "@/lib/daftar-isi/parser";
import { babDariCP } from "@/lib/generator/template-engine";
import type { GenContext } from "@/lib/generator/context";
import { fail, handler, ok } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const Q = z.object({
  jenjang: z.enum(["SD", "SMP", "SMK"]),
  kelas: z.coerce.number().int(),
  mapel: z.string().trim().min(2),
  semester: z.enum(["Ganjil", "Genap"]),
  konsentrasi: z.string().default(""),
});

/** GET /api/v1/daftar-isi/otomatis — "Isi Otomatis dari Referensi Buku Umum": katalog bawaan → disusun dari CP. */
export const GET = handler(async (req) => {
  const q = Q.parse(Object.fromEntries(new URL(req.url).searchParams));
  if (!isKelasValid(q.jenjang, q.kelas)) return fail("Kelas tidak sesuai jenjang");
  const kat = await ambilKatalog(q.jenjang, q.kelas, q.mapel, q.semester, q.konsentrasi);
  if (kat) return ok({ sumber: "katalog", judulBuku: kat.judulBuku, daftarIsi: kat.daftarIsi });
  const fase = faseDariKelas(q.kelas);
  const cp = await ambilCapaian(fase, q.mapel, q.konsentrasi);
  const bab = babDariCP({ cp, input: { ...q, mapel: q.mapel }, fase } as unknown as GenContext);
  return ok({ sumber: "cp", judulBuku: "", daftarIsi: formatDaftarIsi(bab) });
});
