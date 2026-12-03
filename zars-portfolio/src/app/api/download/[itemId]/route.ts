import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { Readable } from "node:stream";
import { timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { storagePath } from "@/lib/storage";

export const runtime = "nodejs";
const MAX_DOWNLOADS = 10;

const sameToken = (a: string, b: string) => a.length === b.length && timingSafeEqual(Buffer.from(a), Buffer.from(b));
const fail = (status: number, error: string) => NextResponse.json({ error }, { status, headers: { "Cache-Control": "no-store" } });

/** Unduh produk digital: token pesanan wajib, pesanan PAID, maks 10 unduhan per item. */
export async function GET(req: Request, { params }: { params: Promise<{ itemId: string }> }) {
  const { itemId } = await params;
  const token = new URL(req.url).searchParams.get("t") ?? "";
  const item = await prisma.orderItem.findUnique({ where: { id: itemId }, include: { order: true, product: true } });
  if (!item || !token || !sameToken(item.order.accessToken, token) || item.type !== "DIGITAL") return fail(404, "Tidak ditemukan");
  if (item.order.status !== "PAID") return fail(403, "Pesanan belum lunas");
  if (item.downloadCount >= MAX_DOWNLOADS) return fail(403, "Batas unduhan tercapai");

  const file = item.product?.filePath ? storagePath("products", item.product.filePath) : null;
  const size = file ? await stat(file).then((s) => s.size).catch(() => null) : null;
  if (!file || size === null) return fail(404, "Berkas belum tersedia, hubungi penjual");

  // Naikkan hitungan secara atomik (dua unduhan bersamaan tidak bisa melewati batas).
  const { count } = await prisma.orderItem.updateMany({ where: { id: item.id, downloadCount: { lt: MAX_DOWNLOADS } }, data: { downloadCount: { increment: 1 } } });
  if (count === 0) return fail(403, "Batas unduhan tercapai");

  const name = (item.product!.fileName || item.product!.filePath!).replace(/[\r\n"]/g, "");
  const ascii = name.replace(/[^\x20-\x7e]/g, "_");
  return new Response(Readable.toWeb(createReadStream(file)) as ReadableStream, {
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Length": String(size),
      "Content-Disposition": `attachment; filename="${ascii}"; filename*=UTF-8''${encodeURIComponent(name)}`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
