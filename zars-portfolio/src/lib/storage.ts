import path from "node:path";

/** Berkas privat (produk digital & lampiran brief) — di luar public/, hanya lewat route berizin. */
export const STORAGE_ROOT = path.join(process.cwd(), "storage");
export type StorageSub = "products" | "briefs";

const SAFE_NAME = /^[a-zA-Z0-9_-]+(\.[a-zA-Z0-9]{1,8})?$/;

/** Path absolut berkas di storage/<sub>; null bila nama tidak aman (cegah path traversal). */
export function storagePath(sub: StorageSub, name: string): string | null {
  return SAFE_NAME.test(name) ? path.join(STORAGE_ROOT, sub, name) : null;
}
