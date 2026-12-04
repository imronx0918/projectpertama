import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { findEditable, loadInvitation } from "./service";

export const wishSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 huruf").max(60),
  attend: z.enum(["YA", "TIDAK", "RAGU"], { error: "Pilih kehadiran" }),
  count: z.coerce.number().int().min(1).max(10).default(1),
  message: z.string().trim().max(500, "Ucapan maksimal 500 karakter").default(""),
  website: z.string().max(0).optional(), // honeypot: harus kosong
});

export type WishDTO = { id: string; name: string; attend: string; count: number; message: string; createdAt: string; hidden: boolean };

export async function createWish(slug: string, raw: unknown): Promise<"ok" | "invalid" | "not_found"> {
  const parsed = wishSchema.safeParse(raw);
  if (!parsed.success) return "invalid";
  const inv = await loadInvitation({ slug });
  if (!inv || inv.state !== "ACTIVE") return "not_found";
  const { name, attend, count, message } = parsed.data;
  await prisma.invitationWish.create({ data: { invitationId: inv.id, name, attend, count: attend === "YA" ? count : 0, message } });
  return "ok";
}

export async function listWishes(invitationId: string, { includeHidden }: { includeHidden: boolean }): Promise<WishDTO[]> {
  const rows = await prisma.invitationWish.findMany({
    where: { invitationId, ...(includeHidden ? {} : { hidden: false }) },
    orderBy: { createdAt: "desc" },
    take: 1000,
  });
  return rows.map((r) => ({ id: r.id, name: r.name, attend: r.attend, count: r.count, message: r.message, createdAt: r.createdAt.toISOString(), hidden: r.hidden }));
}

export async function setWishHidden(id: string, token: string, wishId: string, hidden: boolean): Promise<boolean> {
  if (!(await findEditable(id, token))) return false;
  const { count } = await prisma.invitationWish.updateMany({ where: { id: wishId, invitationId: id }, data: { hidden } });
  return count === 1;
}

/** CSV untuk Excel: semua sel dikutip; sel yang diawali = + - @ diberi ' agar tak dieksekusi sebagai rumus. */
export function wishesCsv(rows: { createdAt: Date | string; name: string; attend: string; count: number; message: string; hidden: boolean }[]) {
  const cell = (v: string | number) => {
    let s = String(v);
    if (/^[=+\-@\t\r]/.test(s)) s = "'" + s;
    return `"${s.replace(/"/g, '""')}"`;
  };
  const lines = rows.map((r) => [new Date(r.createdAt).toISOString(), r.name, r.attend, r.count, r.message].map(cell).join(","));
  return ["waktu,nama,kehadiran,jumlah,ucapan", ...lines].join("\n") + "\n";
}
