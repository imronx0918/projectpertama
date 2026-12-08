import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { prisma } from "./prisma";

export const SESSION_COOKIE = "undangan_admin";
const SESSION_DAYS = 7;

function sign(payload: string, pinHash: string): string {
  const key = `${process.env.SESSION_SECRET ?? ""}::${pinHash}`;
  return createHmac("sha256", key).update(payload).digest("base64url");
}

/** Token = kedaluwarsa.tanda-tangan. Mengganti PIN otomatis membatalkan semua sesi. */
export function createSessionToken(pinHash: string): { token: string; maxAge: number } {
  const maxAge = SESSION_DAYS * 24 * 60 * 60;
  const exp = String(Date.now() + maxAge * 1000);
  return { token: `${exp}.${sign(`admin.${exp}`, pinHash)}`, maxAge };
}

function verifyToken(token: string | undefined, pinHash: string): boolean {
  if (!token) return false;
  const [exp, sig] = token.split(".");
  if (!exp || !sig || Number(exp) < Date.now()) return false;
  const expected = Buffer.from(sign(`admin.${exp}`, pinHash));
  const actual = Buffer.from(sig);
  return expected.length === actual.length && timingSafeEqual(expected, actual);
}

export async function isAdmin(): Promise<boolean> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return false;
  const setting = await prisma.setting.findUnique({ where: { id: 1 }, select: { pinHash: true } });
  return !!setting && verifyToken(token, setting.pinHash);
}

/** Dipakai di Route Handler admin: kembalikan respons 401 bila belum login. */
export async function requireAdmin(): Promise<NextResponse | null> {
  if (await isAdmin()) return null;
  return NextResponse.json({ error: "Sesi admin berakhir. Silakan login ulang." }, { status: 401 });
}

/** Cookie hanya diberi flag Secure bila diakses lewat HTTPS (agar tetap bisa dites via IP LAN). */
export function sessionCookieOptions(maxAge: number, req: Request) {
  const proto = req.headers.get("x-forwarded-proto") ?? new URL(req.url).protocol.replace(":", "");
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: proto === "https",
    path: "/",
    maxAge,
  };
}
