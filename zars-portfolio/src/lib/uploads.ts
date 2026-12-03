import "server-only";
import { unlink } from "node:fs/promises";
import path from "node:path";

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

/** Deteksi tipe gambar dari magic bytes, bukan dari nama/MIME yang dikirim klien. */
export function detectImageType(buf: Uint8Array): "jpg" | "png" | "webp" | "gif" | null {
  if (buf.length < 12) return null;
  if (buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff) return "jpg";
  if (buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47) return "png";
  if (buf[0] === 0x47 && buf[1] === 0x49 && buf[2] === 0x46 && buf[3] === 0x38) return "gif";
  const riff = String.fromCharCode(...buf.slice(0, 4));
  const webp = String.fromCharCode(...buf.slice(8, 12));
  if (riff === "RIFF" && webp === "WEBP") return "webp";
  return null;
}
