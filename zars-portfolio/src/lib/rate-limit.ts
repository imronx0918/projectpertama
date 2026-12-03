import "server-only";
import { headers } from "next/headers";

const buckets = new Map<string, { count: number; resetAt: number }>();

/** Rate limiter sederhana in-memory (per proses PM2). */
export function rateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now();
  const bucket = buckets.get(key);
  if (!bucket || bucket.resetAt < now) {
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    if (buckets.size > 5000) {
      for (const [k, v] of buckets) if (v.resetAt < now) buckets.delete(k);
    }
    return { ok: true, retryAfter: 0 };
  }
  bucket.count += 1;
  return { ok: bucket.count <= limit, retryAfter: Math.ceil((bucket.resetAt - now) / 1000) };
}

export async function getClientIp() {
  const h = await headers();
  // Di balik Cloudflare Tunnel hanya CF-Connecting-IP yang tak bisa dipalsukan klien; X-Real-IP bisa diisi bebas.
  return h.get("cf-connecting-ip") ?? h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
}

export function resetRateLimit(key: string) {
  buckets.delete(key);
}
