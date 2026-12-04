import { prisma } from "@/lib/prisma";
import type { AddonDTO } from "./pricing";

/** Add-on aktif untuk ditampilkan & dihitung; nama sesuai bahasa. */
export async function activeAddons(lang: "id" | "en" = "id"): Promise<AddonDTO[]> {
  const rows = await prisma.addon.findMany({ where: { isActive: true }, orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }] });
  return rows.map((a) => ({ id: a.id, name: lang === "en" && a.nameEn ? a.nameEn : a.name, price: a.price, forever: a.forever }));
}
