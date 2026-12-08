import { NextResponse } from "next/server";
import { createSessionToken, SESSION_COOKIE, sessionCookieOptions } from "@/lib/auth";
import { PIN_PATTERN, verifyPin } from "@/lib/pin";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit, resetRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const key = `login:${clientIp(req.headers)}`;
  const limit = rateLimit(key, 6, 5 * 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Terlalu banyak percobaan. Tunggu ${Math.ceil(limit.retryAfter / 60)} menit.` },
      { status: 429 },
    );
  }

  const body = (await req.json().catch(() => null)) as { pin?: unknown } | null;
  const pin = typeof body?.pin === "string" ? body.pin : "";
  if (!PIN_PATTERN.test(pin)) return NextResponse.json({ error: "PIN harus berupa angka" }, { status: 400 });

  const setting = await prisma.setting.findUnique({ where: { id: 1 }, select: { pinHash: true } });
  if (!setting) {
    return NextResponse.json({ error: "Database belum di-seed. Jalankan npm run setup." }, { status: 500 });
  }
  if (!verifyPin(pin, setting.pinHash)) {
    return NextResponse.json({ error: "PIN salah" }, { status: 401 });
  }

  resetRateLimit(key);
  const { token, maxAge } = createSessionToken(setting.pinHash);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, token, sessionCookieOptions(maxAge, req));
  return res;
}
