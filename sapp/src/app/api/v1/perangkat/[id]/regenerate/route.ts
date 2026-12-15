import { regenerateBagian } from "@/lib/generator/regenerate";
import { RegenerateSchema } from "@/lib/validators";
import { handler, ok, type IdParams } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 180;

/** POST /api/v1/perangkat/:id/regenerate {jenis, babNo?} — regenerate satu bagian saja. */
export const POST = handler(async (req, { params }: IdParams) => {
  const { id } = await params;
  const { jenis, babNo } = RegenerateSchema.parse(await req.json());
  const { perangkat, sumber } = await regenerateBagian(id, jenis, babNo);
  return ok({ perangkat, sumber });
});
