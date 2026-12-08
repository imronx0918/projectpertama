import { Prisma } from "@prisma/client";
import { NextResponse } from "next/server";
import { deleteItem, InputError, isResource, updateItem } from "@/lib/admin-resources";
import { requireAdmin } from "@/lib/auth";

export const runtime = "nodejs";

type Ctx = { params: Promise<{ resource: string; id: string }> };

async function resolve(ctx: Ctx) {
  const { resource, id } = await ctx.params;
  const num = Number(id);
  if (!isResource(resource) || !Number.isInteger(num) || num <= 0) return null;
  return { resource, id: num };
}

function handleError(err: unknown) {
  if (err instanceof InputError) return NextResponse.json({ error: err.message }, { status: 400 });
  if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2025") {
    return NextResponse.json({ error: "Data sudah tidak ada" }, { status: 404 });
  }
  console.error(err);
  return NextResponse.json({ error: "Terjadi kesalahan pada server" }, { status: 500 });
}

export async function PUT(req: Request, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const target = await resolve(ctx);
  if (!target) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  try {
    const item = await updateItem(target.resource, target.id, await req.json().catch(() => null));
    return NextResponse.json({ item });
  } catch (err) {
    return handleError(err);
  }
}

export async function DELETE(_req: Request, ctx: Ctx) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const target = await resolve(ctx);
  if (!target) return NextResponse.json({ error: "Tidak ditemukan" }, { status: 404 });
  try {
    await deleteItem(target.resource, target.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return handleError(err);
  }
}
