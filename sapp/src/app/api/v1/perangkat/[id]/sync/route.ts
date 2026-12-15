import { getExternalSyncPayload } from "@/lib/integration/adapter";
import { fail, handler, ok, type IdParams } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/v1/perangkat/:id/sync — payload JSON terstandar (schema sapp.perangkat.v1) untuk aplikasi lain. */
export const GET = handler(async (_req, { params }: IdParams) => {
  const { id } = await params;
  const payload = await getExternalSyncPayload(id);
  return payload ? ok(payload) : fail("Perangkat tidak ditemukan", 404);
});
