import { deletePerangkat, getPerangkat, saveDokumen, updateMeta } from "@/lib/repo/perangkat";
import { PatchSchema } from "@/lib/validators";
import { fail, handler, ok, type IdParams } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/v1/perangkat/:id — perangkat lengkap (input, rancangan, 7 dokumen). */
export const GET = handler(async (_req, { params }: IdParams) => {
  const { id } = await params;
  const p = await getPerangkat(id);
  return p ? ok(p) : fail("Perangkat tidak ditemukan", 404);
});

/** PATCH /api/v1/perangkat/:id — simpan suntingan dokumen {dokumen:{jenis,konten}} dan/atau meta. */
export const PATCH = handler(async (req, { params }: IdParams) => {
  const { id } = await params;
  const body = PatchSchema.parse(await req.json());
  if (!(await getPerangkat(id))) return fail("Perangkat tidak ditemukan", 404);
  if (body.dokumen) await saveDokumen(id, body.dokumen.jenis, body.dokumen.konten);
  if (body.meta) await updateMeta(id, body.meta);
  return ok(await getPerangkat(id));
});

/** DELETE /api/v1/perangkat/:id */
export const DELETE = handler(async (_req, { params }: IdParams) => {
  const { id } = await params;
  if (!(await getPerangkat(id))) return fail("Perangkat tidak ditemukan", 404);
  await deletePerangkat(id);
  return ok({ id, deleted: true });
});
