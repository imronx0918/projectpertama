import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { parseJsonList } from "@/lib/json-list";
import { prisma } from "@/lib/prisma";
import { storagePath } from "@/lib/storage";

export const runtime = "nodejs";

/** Admin mengunduh lampiran brief ke-n dari sebuah item pesanan. */
export async function GET(_req: Request, { params }: { params: Promise<{ itemId: string; n: string }> }) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { itemId, n } = await params;
  const item = await prisma.orderItem.findUnique({ where: { id: itemId }, select: { briefFiles: true } });
  const name = item ? parseJsonList(item.briefFiles)[Number(n)] : undefined;
  const abs = name ? storagePath("briefs", name) : null;
  const size = abs ? await stat(abs).then((s) => s.size).catch(() => null) : null;
  if (!abs || size === null) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  return new Response(Readable.toWeb(createReadStream(abs)) as ReadableStream, {
    headers: { "Content-Type": "application/octet-stream", "Content-Length": String(size), "Content-Disposition": `attachment; filename="${name}"`, "Cache-Control": "no-store" },
  });
}
