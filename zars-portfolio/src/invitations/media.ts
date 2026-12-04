import { readdirSync, statSync, unlinkSync } from "node:fs";
import path from "node:path";
import type { InvitationState } from "./state";

export const MAX_PHOTOS = 19; // galeri 15 + sampul + pria + wanita + 1 cadangan
export const MAX_PHOTO_BYTES = 5 * 1024 * 1024;
export const MAX_MUSIC_BYTES = 8 * 1024 * 1024;

/** Boleh unggah? `replace` = berkas sejenis yang lama dihapus dulu (sampul draf, musik). */
export function mediaPlan(state: InvitationState, existing: { photos: number; music: number }, kind: "photo" | "music"): { error: string } | { replace: boolean } {
  if (state === "DRAFT") return kind === "photo" ? { replace: true } : { error: "Musik bisa diunggah setelah undangan dibayar." };
  if (state !== "ACTIVE") return { error: "Undangan tidak aktif." };
  if (kind === "music") return { replace: true };
  return existing.photos >= MAX_PHOTOS ? { error: `Maksimal ${MAX_PHOTOS} foto. Hapus foto yang tidak dipakai dulu.` } : { replace: false };
}

/**
 * Hapus berkas yang tak dirujuk konten. Hanya yang > 1 jam: unggahan baru belum tentu sudah
 * tersimpan otomatis ke konten.
 */
export function pruneOrphans(dir: string, contentJson: string, now: Date) {
  let files: string[];
  try {
    files = readdirSync(dir);
  } catch {
    return;
  }
  for (const f of files) {
    const p = path.join(dir, f);
    if (contentJson.includes(`/${f}"`)) continue;
    if (now.getTime() - statSync(p).mtimeMs > 3600 * 1000) unlinkSync(p);
  }
}

export function countMedia(dir: string) {
  let files: string[] = [];
  try {
    files = readdirSync(dir);
  } catch {}
  return { photos: files.filter((f) => /\.(jpg|png|webp)$/.test(f)).length, music: files.filter((f) => f.endsWith(".mp3")).length, files };
}
