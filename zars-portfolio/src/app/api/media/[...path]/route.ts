import { readFile } from "node:fs/promises";
import path from "node:path";
import { UPLOAD_FOLDERS, UPLOAD_ROOT } from "@/lib/uploads";

export const runtime = "nodejs";

const MIME: Record<string, string> = { jpg: "image/jpeg", png: "image/png", webp: "image/webp", gif: "image/gif" };

/**
 * Fallback penyaji file upload (via rewrite /uploads/* di next.config.ts) untuk file
 * yang di-upload setelah `next build`. Di produksi, Nginx menyajikan /uploads langsung.
 */
export async function GET(_req: Request, { params }: { params: Promise<{ path: string[] }> }) {
  const segments = (await params).path;
  if (segments.length !== 2) return new Response("Not found", { status: 404 });

  const [folder, file] = segments;
  const ext = file.split(".").pop()?.toLowerCase() ?? "";
  if (!(UPLOAD_FOLDERS as readonly string[]).includes(folder) || !/^[a-zA-Z0-9_-]+\.[a-z]+$/.test(file) || !MIME[ext]) {
    return new Response("Not found", { status: 404 });
  }

  try {
    const data = await readFile(path.join(UPLOAD_ROOT, folder, file));
    return new Response(new Uint8Array(data), {
      headers: {
        "Content-Type": MIME[ext],
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new Response("Not found", { status: 404 });
  }
}
