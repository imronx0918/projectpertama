import { NextResponse } from "next/server";
import { createSessionToken, requireAdmin, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { hashPin, verifyPin } from "@/lib/pin";
import { prisma } from "@/lib/prisma";
import { firstIssue, pinChangeSchema } from "@/lib/validators";

export const runtime = "nodejs";

export async function PUT(req: Request) {
  const denied = await requireAdmin();
  if (denied) return denied;
  const parsed = pinChangeSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });

  const current = await prisma.setting.findUniqueOrThrow({ where: { id: 1 }, select: { pinHash: true } });
  if (!verifyPin(parsed.data.currentPin, current.pinHash)) {
    return NextResponse.json({ error: "PIN lama salah" }, { status: 400 });
  }
  const pinHash = hashPin(parsed.data.newPin);
  await prisma.setting.update({ where: { id: 1 }, data: { pinHash } });

  // Sesi lama otomatis tidak berlaku; berikan sesi baru untuk perangkat ini.
  const { token, maxAge } = createSessionToken(pinHash);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(maxAge, req));
  return res;
}
