import { daftarKonsentrasi, daftarMapel } from "@/lib/kurikulum/referensi";
import { JENJANG_LIST, faseDariKelas, semesterBerjalan, tahunPelajaranBerjalan } from "@/lib/kurikulum/fase";
import { MODEL_PEMBELAJARAN, pilihModelOtomatis } from "@/lib/kurikulum/model-pembelajaran";
import { handler, ok } from "@/lib/api";
import type { Jenjang } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/v1/referensi?jenjang=SMP&kelas=7&mapel= — mapel, konsentrasi, model, fase. */
export const GET = handler(async (req) => {
  const u = new URL(req.url);
  const jenjang = (u.searchParams.get("jenjang") ?? "SD") as Jenjang;
  const kelas = Number(u.searchParams.get("kelas") ?? 0) || undefined;
  const mapel = u.searchParams.get("mapel") ?? "";
  return ok({
    jenjang: JENJANG_LIST,
    fase: kelas ? faseDariKelas(kelas) : null,
    mapel: await daftarMapel(jenjang, kelas),
    konsentrasi: jenjang === "SMK" ? await daftarKonsentrasi() : [],
    model: MODEL_PEMBELAJARAN.map(({ key, nama, ringkas }) => ({ key, nama, ringkas })),
    modelOtomatis: kelas && mapel ? pilihModelOtomatis(jenjang, kelas, mapel) : null,
    tahunPelajaran: tahunPelajaranBerjalan(),
    semester: semesterBerjalan(),
  });
});
