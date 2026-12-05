import { NextResponse, type NextRequest } from "next/server";
import { cookieOpts } from "@/lib/customer";
import { googleEnabled, OAUTH_COOKIE, startLogin } from "@/lib/google-oauth";

export const runtime = "nodejs";

/** Mulai masuk dengan Google: simpan state/PKCE/nonce di cookie singkat, lalu ke Google. */
export function GET(req: NextRequest) {
  if (!googleEnabled()) return NextResponse.redirect(new URL("/akun", req.url));
  const { url, cookie } = startLogin(req.nextUrl.searchParams.get("next") ?? "/akun");
  const res = NextResponse.redirect(url);
  res.cookies.set(OAUTH_COOKIE, Buffer.from(JSON.stringify(cookie)).toString("base64url"), { ...cookieOpts(), path: "/api/auth/google", maxAge: 600 });
  return res;
}
