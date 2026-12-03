import { randomBytes } from "node:crypto";
import { createWriteStream } from "node:fs";
import { mkdir, unlink } from "node:fs/promises";
import path from "node:path";
import { Readable, Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { STORAGE_ROOT } from "@/lib/storage";

export const runtime = "nodejs";
// shortcut: 95 MB karena Cloudflare (paket gratis) menolak body >100 MB; berkas lebih besar → taruh link Drive di deskripsi.
const MAX_BYTES = 95 * 1024 * 1024;
const safeDecode = (v: string) => {
  try {
    return decodeURIComponent(v);
  } catch {
    return v;
  }
};

/**
 * Unggah berkas produk digital (admin). Body = isi berkas mentah (bukan multipart) agar di-stream ke disk;
 * nama asli dikirim di header X-File-Name (URL-encoded). Sengaja tidak lewat middleware (middleware memotong body >10 MB).
 */
export async function POST(req: Request) {
  if (!(await getSession())) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!req.body) return NextResponse.json({ error: "Berkas kosong" }, { status: 400 });
  const declared = Number(req.headers.get("content-length") ?? 0);
  if (declared > MAX_BYTES) return NextResponse.json({ error: "Maksimal 95 MB" }, { status: 413 });

  const original = safeDecode(req.headers.get("x-file-name") ?? "berkas").replace(/[\\/\r\n"]/g, "_").slice(0, 200);
  const ext = (path.extname(original).slice(1).toLowerCase().match(/^[a-z0-9]{1,8}$/)?.[0]) ?? "bin";
  const name = `${randomBytes(12).toString("hex")}.${ext}`;
  const dir = path.join(STORAGE_ROOT, "products");
  await mkdir(dir, { recursive: true });
  const dest = path.join(dir, name);

  let total = 0;
  const limit = new Transform({
    transform(chunk: Buffer, _enc, cb) {
      total += chunk.length;
      cb(total > MAX_BYTES ? new Error("TOO_LARGE") : null, chunk);
    },
  });
  try {
    await pipeline(Readable.fromWeb(req.body as import("node:stream/web").ReadableStream), limit, createWriteStream(dest));
  } catch (error) {
    await unlink(dest).catch(() => undefined);
    const big = (error as Error).message === "TOO_LARGE";
    return NextResponse.json({ error: big ? "Maksimal 95 MB" : "Unggah gagal" }, { status: big ? 413 : 500 });
  }
  if (total === 0) {
    await unlink(dest).catch(() => undefined);
    return NextResponse.json({ error: "Berkas kosong" }, { status: 400 });
  }
  return NextResponse.json({ filePath: name, fileName: original, size: total }, { status: 201 });
}
