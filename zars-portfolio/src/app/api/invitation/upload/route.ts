import { randomBytes } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { isMp3 } from "@/lib/file-type";
import { formDataLimited } from "@/lib/form-limit";
import { rateLimit } from "@/lib/rate-limit";
import { detectImageType } from "@/lib/uploads";
import { countMedia, MAX_MUSIC_BYTES, MAX_PHOTO_BYTES, mediaPlan, pruneOrphans } from "@/invitations/media";
import { findEditable, invDir } from "@/invitations/service";

export const runtime = "nodejs";

const fail = (error: string, status: number) => NextResponse.json({ error }, { status });

/** POST multipart { id, token, kind: photo|music, file } → { url }. Hanya pemegang token edit. */
export async function POST(req: Request) {
  const form = await formDataLimited(req, Math.max(MAX_MUSIC_BYTES, MAX_PHOTO_BYTES) + 1024 * 1024);
  if (form === "too_large") return fail(`Ukuran maksimal ${MAX_MUSIC_BYTES / 1024 / 1024} MB`, 413);
  if (!form) return fail("Body harus multipart/form-data", 400);
  const id = String(form.get("id") ?? "");
  const kind = form.get("kind") === "music" ? "music" : "photo";
  const file = form.get("file");
  if (!(file instanceof File)) return fail("Berkas tidak ditemukan", 400);

  const inv = await findEditable(id, String(form.get("token") ?? ""));
  if (!inv) return fail("Tautan edit tidak valid", 403);
  if (!rateLimit(`inv-upload:${inv.id}`, 30, 3600_000).ok) return fail("Terlalu banyak unggahan, coba lagi nanti.", 429);

  const max = kind === "music" ? MAX_MUSIC_BYTES : MAX_PHOTO_BYTES;
  if (file.size === 0 || file.size > max) return fail(`Ukuran maksimal ${max / 1024 / 1024} MB`, 413);
  const bytes = new Uint8Array(await file.arrayBuffer());
  const img = detectImageType(bytes);
  const ext = kind === "music" ? (isMp3(bytes) ? "mp3" : null) : img === "jpg" || img === "png" || img === "webp" ? img : null;
  if (!ext) return fail(kind === "music" ? "Musik harus MP3" : "Foto harus JPG, PNG, atau WEBP", 415);

  const dir = invDir(inv.id);
  pruneOrphans(dir, JSON.stringify(inv.content), new Date());
  const before = countMedia(dir);
  const plan = mediaPlan(inv.state, before, kind, inv.perks.gallery);
  if ("error" in plan) return fail(plan.error, 400);
  if (plan.replace) {
    const same = before.files.filter((f) => (kind === "music" ? f.endsWith(".mp3") : /\.(jpg|png|webp)$/.test(f)));
    await Promise.all(same.map((f) => unlink(path.join(dir, f)).catch(() => {})));
  }

  const name = `${Date.now().toString(36)}-${randomBytes(6).toString("hex")}.${ext}`;
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), bytes);
  return NextResponse.json({ url: `/uploads/inv/${inv.id}/${name}` }, { status: 201 });
}
