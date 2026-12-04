import { findEditable } from "@/invitations/service";
import { listWishes, wishesCsv } from "@/invitations/wishes";

export const runtime = "nodejs";

/** GET ?id=&k= → CSV buku tamu; hanya pemegang token edit. */
export async function GET(req: Request) {
  const u = new URL(req.url);
  const inv = await findEditable(u.searchParams.get("id") ?? "", u.searchParams.get("k") ?? "");
  if (!inv) return new Response("Tautan edit tidak valid", { status: 403 });
  const rows = await listWishes(inv.id, { includeHidden: true });
  return new Response("﻿" + wishesCsv(rows), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="buku-tamu-${inv.slug}.csv"`, "Cache-Control": "no-store", "Referrer-Policy": "no-referrer" },
  });
}
