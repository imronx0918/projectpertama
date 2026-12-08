import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { toPublicSetting } from "@/lib/serialize";
import { firstIssue, settingSchema } from "@/lib/validators";

export const runtime = "nodejs";

/** Perbarui sebagian pengaturan (tema, mempelai, acara, musik, lirik, teks). */
export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const body = await req.json().catch(() => null);
  const parsed = settingSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });
  const setting = await prisma.setting.update({ where: { id: 1 }, data: parsed.data });
  return NextResponse.json({ setting: toPublicSetting(setting) });
}
