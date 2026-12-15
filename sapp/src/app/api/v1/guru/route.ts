import { getCurrentTeacher, saveTeacherProfile } from "@/lib/integration/adapter";
import { GuruSchema } from "@/lib/validators";
import { handler, ok } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/v1/guru — profil guru aktif (lokal / session saat di-merge). */
export const GET = handler(async (req) => ok(await getCurrentTeacher(req)));

export const PUT = handler(async (req) => {
  const data = GuruSchema.parse(await req.json());
  return ok(await saveTeacherProfile(data, req));
});
