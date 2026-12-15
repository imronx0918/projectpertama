import { cariReferensi, hapusReferensi } from "@/lib/daftar-isi/referensi";
import { fail, handler, ok } from "@/lib/api";
import type { Jenjang, Semester } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/v1/daftar-isi?jenjang&kelas&mapel&semester&konsentrasi — daftar isi tersimpan (paling sering dipakai). */
export const GET = handler(async (req) => {
  const u = new URL(req.url);
  const q = (k: string) => u.searchParams.get(k) ?? "";
  if (!q("mapel") || !q("kelas")) return ok([]);
  return ok(await cariReferensi(q("jenjang") as Jenjang, Number(q("kelas")), q("mapel"), q("semester") as Semester, q("konsentrasi")));
});

/** DELETE /api/v1/daftar-isi?id= */
export const DELETE = handler(async (req) => {
  const id = new URL(req.url).searchParams.get("id");
  if (!id) return fail("id wajib");
  await hapusReferensi(id);
  return ok({ id, deleted: true });
});
