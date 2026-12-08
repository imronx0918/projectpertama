import { NextResponse } from "next/server";
import { createItem, InputError, isResource, reorderItems } from "@/lib/admin-resources";
import { requireAdmin } from "@/lib/auth";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ resource: string }> };

function handleError(err: unknown) {
  if (err instanceof InputError) return NextResponse.json({ error: err.message }, { status: 400 });
  console.error(err);
  return NextResponse.json({ error: "Terjadi kesalahan pada server" }, { status: 500 });
}

/** Tambah data baru: stories | gifts | photos | guests */
export async function POST(req: Request, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { resource } = await ctx.params;
  if (!isResource(resource)) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  try {
    const item = await createItem(resource, await req.json().catch(() => null));
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    return handleError(err);
  }
}

/** Ubah urutan: body { ids: number[] } */
export async function PATCH(req: Request, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const { resource } = await ctx.params;
  if (!isResource(resource)) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  try {
    await reorderItems(resource, await req.json().catch(() => null));
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
