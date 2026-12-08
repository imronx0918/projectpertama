import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const LIMITS = { image: 8 * 1024 * 1024, audio: 25 * 1024 * 1024 } as const;

/** Deteksi tipe file dari magic bytes (bukan dari nama/ekstensi kiriman klien). */
function sniff(buf: Buffer): { kind: "image" | "audio"; ext: string } | null {
  const hex = buf.subarray(0, 12).toString("hex");
  const ascii = buf.subarray(0, 12).toString("latin1");
  if (hex.startsWith("ffd8ff")) return { kind: "image", ext: "jpg" };
  if (hex.startsWith("89504e470d0a1a0a")) return { kind: "image", ext: "png" };
  if (ascii.startsWith("GIF8")) return { kind: "image", ext: "gif" };
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WEBP") return { kind: "image", ext: "webp" };
  if (ascii.slice(4, 12) === "ftypavif" || ascii.slice(4, 12) === "ftypavis") return { kind: "image", ext: "avif" };
  if (ascii.startsWith("ID3")) return { kind: "audio", ext: "mp3" };
  // Frame sync MPEG audio (MP3 tanpa tag ID3)
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return { kind: "audio", ext: "mp3" };
  if (ascii.slice(4, 8) === "ftyp" && /M4A|mp42|isom|dash/.test(ascii.slice(8, 12))) return { kind: "audio", ext: "m4a" };
  if (ascii.startsWith("OggS")) return { kind: "audio", ext: "ogg" };
  if (ascii.startsWith("RIFF") && ascii.slice(8, 12) === "WAVE") return { kind: "audio", ext: "wav" };
  return null;
}

export async function POST(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  const expected = form?.get("kind") === "audio" ? "audio" : "image";
  if (!(file instanceof File)) return NextResponse.json({ error: "File tidak ditemukan" }, { status: 400 });
  if (file.size === 0) return NextResponse.json({ error: "File kosong" }, { status: 400 });
  if (file.size > LIMITS[expected]) {
    return NextResponse.json(
      { error: `Ukuran maksimal ${Math.round(LIMITS[expected] / 1024 / 1024)} MB` },
      { status: 413 },
    );
  }

  const buf = Buffer.from(await file.arrayBuffer());
  const type = sniff(buf);
  if (!type || type.kind !== expected) {
    return NextResponse.json(
      {
        error:
          expected === "audio"
            ? "Format audio tidak didukung (gunakan MP3/M4A/OGG/WAV)"
            : "Format gambar tidak didukung (gunakan JPG/PNG/WEBP/GIF/AVIF)",
      },
      { status: 415 },
    );
  }

  const folder = expected === "audio" ? "audio" : "images";
  const dir = path.join(process.cwd(), "public", "uploads", folder);
  await mkdir(dir, { recursive: true });
  const name = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${type.ext}`;
  await writeFile(path.join(dir, name), buf);
  return NextResponse.json({ url: `/uploads/${folder}/${name}` }, { status: 201 });
}
