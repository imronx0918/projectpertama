import { prisma } from "./prisma";

/** Sengaja di luar berkas "use server": ekspor di sana menjadi endpoint publik tanpa login. */
export async function categoryMatches(id: string, kind: "PROJECT" | "SKILL") {
  return (await prisma.category.count({ where: { id, kind } })) > 0;
}
