import "server-only";
import { unlink } from "node:fs/promises";
import path from "node:path";
import { detectFileType } from "./file-type";

export const UPLOAD_ROOT = path.join(process.cwd(), "public", "uploads");
export const UPLOAD_FOLDERS = ["projects", "profile", "products"] as const;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

const SAFE_PATH = /^\/uploads\/(projects|profile|products)\/[a-zA-Z0-9_-]+\.(jpg|png|webp|gif)$/;

/** Hapus file upload lama (aman dari path traversal; hanya /uploads/<folder>/<file>). */
export async function deleteUploadedFile(url: string | null | undefined) {
  if (!url || !SAFE_PATH.test(url)) return;
  try {
    await unlink(path.join(process.cwd(), "public", url));
  } catch {
    // file sudah tidak ada — abaikan
  }
}

/** Hanya tipe gambar (untuk /api/upload publik). */
export function detectImageType(buf: Uint8Array) {
  const t = detectFileType(buf);
  return t === "pdf" ? null : t;
}
