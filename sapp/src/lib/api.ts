import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { authorizeRequest, canAccessPerangkat } from "@/lib/integration/adapter";
import { zodMessage } from "@/lib/validators";

export function ok<T>(data: T, init?: ResponseInit) {
  return NextResponse.json({ ok: true, data }, init);
}

export function fail(message: string, status = 400) {
  return NextResponse.json({ ok: false, error: message }, { status });
}

/** Bungkus handler: otorisasi lewat adapter integrasi + penanganan error seragam. */
export function handler<A extends unknown[]>(fn: (req: Request, ...args: A) => Promise<Response>) {
  return async (req: Request, ...args: A): Promise<Response> => {
    try {
      if (!(await authorizeRequest(req))) return fail("Tidak diizinkan", 401);
      // Semua route ber-[id] adalah /perangkat/[id]/* → cek kepemilikan lewat adapter.
      const ctx = args[0] as Partial<IdParams> | undefined;
      if (ctx?.params) {
        const { id } = await ctx.params;
        if (id && !(await canAccessPerangkat(id, req))) return fail("Perangkat tidak ditemukan", 404);
      }
      return await fn(req, ...args);
    } catch (e) {
      if (e instanceof ZodError) return fail(zodMessage(e), 422);
      console.error("[SAPP API]", e);
      return fail(e instanceof Error ? e.message : "Terjadi kesalahan", 500);
    }
  };
}

export type IdParams = { params: Promise<{ id: string }> };
