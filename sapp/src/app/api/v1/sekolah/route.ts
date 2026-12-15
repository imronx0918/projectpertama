import { getSchoolConfig, saveSchoolConfig } from "@/lib/integration/adapter";
import { SekolahSchema } from "@/lib/validators";
import { handler, ok } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export const GET = handler(async (req) => ok(await getSchoolConfig(req)));

export const PUT = handler(async (req) => {
  const data = SekolahSchema.parse(await req.json());
  return ok(await saveSchoolConfig(data));
});
