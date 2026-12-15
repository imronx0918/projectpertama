import { engineInfo } from "@/lib/ai/client";
import { prisma } from "@/lib/prisma";
import { handler, ok } from "@/lib/api";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** GET /api/v1/status — health check & engine AI aktif. */
export const GET = handler(async () => {
  const [perangkat, mapel] = await Promise.all([prisma.perangkat.count(), prisma.refMapel.count()]);
  return ok({ app: "SAPP", versi: "1.0.0", ai: engineInfo(), database: { perangkat, refMapel: mapel } });
});
