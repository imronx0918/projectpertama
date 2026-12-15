import { generatePerangkat } from "@/lib/generator/pipeline";
import { listPerangkat, getPerangkat } from "@/lib/repo/perangkat";
import { PerangkatInputSchema } from "@/lib/validators";
import { scopeFilter } from "@/lib/integration/adapter";
import { handler, ok } from "@/lib/api";
import type { PerangkatInput, ProgressEvent } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 300;

/** GET /api/v1/perangkat?q=&take=&skip= — daftar perangkat. */
export const GET = handler(async (req) => {
  const url = new URL(req.url);
  const scope = await scopeFilter(req);
  const data = await listPerangkat({
    ...scope,
    q: url.searchParams.get("q") ?? undefined,
    take: Number(url.searchParams.get("take") ?? 50),
    skip: Number(url.searchParams.get("skip") ?? 0),
  });
  return ok(data);
});

/**
 * POST /api/v1/perangkat — membuat perangkat (one-click cascade).
 * Header `Accept: application/x-ndjson` atau `?stream=1` → progres real-time (NDJSON per baris).
 * Tanpa itu → menunggu selesai lalu mengembalikan perangkat lengkap.
 */
export const POST = handler(async (req) => {
  const body = await req.json();
  const input = PerangkatInputSchema.parse(body) as PerangkatInput;
  const stream = new URL(req.url).searchParams.get("stream") === "1" || (req.headers.get("accept") ?? "").includes("ndjson");

  if (!stream) {
    const events: ProgressEvent[] = [];
    const id = await generatePerangkat(input, (e) => events.push(e), req);
    return ok({ perangkat: await getPerangkat(id), events: events.filter((e) => e.type !== "step" || e.status !== "running") }, { status: 201 });
  }

  const enc = new TextEncoder();
  const body$ = new ReadableStream({
    async start(controller) {
      const send = (e: ProgressEvent) => {
        try {
          controller.enqueue(enc.encode(JSON.stringify(e) + "\n"));
        } catch {
          /* klien terputus — proses tetap dilanjutkan & disimpan */
        }
      };
      const ping = setInterval(() => send({ type: "log", message: "ping" }), 10_000);
      try {
        await generatePerangkat(input, send, req);
      } finally {
        clearInterval(ping);
        try {
          controller.close();
        } catch {
          /* sudah ditutup */
        }
      }
    },
  });
  return new Response(body$, {
    headers: { "content-type": "application/x-ndjson; charset=utf-8", "cache-control": "no-cache, no-transform", "x-accel-buffering": "no" },
  });
});
