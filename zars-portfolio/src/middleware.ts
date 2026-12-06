import { NextResponse, type NextRequest } from "next/server";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/session";

/**
 * Proteksi seluruh /admin/* (kecuali /admin/login) dan API upload.
 * Verifikasi JWT HS256 dari cookie HTTP-only di Edge runtime.
 * Server Actions & route handler tetap memanggil requireAdmin()/getSession() (defense-in-depth).
 */
export async function middleware(req: NextRequest) {
  const { pathname, search } = req.nextUrl;
  // Di balik Cloudflare Tunnel req.url = http://localhost:3000 → pengalihan harus memakai alamat publik.
  const base = process.env.NEXT_PUBLIC_SITE_URL || req.nextUrl.origin;
  const session = await verifySessionToken(req.cookies.get(SESSION_COOKIE)?.value);

  if (pathname.startsWith("/api/")) {
    return session ? NextResponse.next() : NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  if (pathname === "/admin/login") {
    return session ? NextResponse.redirect(new URL("/admin", base)) : NextResponse.next();
  }

  if (!session) {
    const loginUrl = new URL("/admin/login", base);
    loginUrl.searchParams.set("from", pathname + search);
    const res = NextResponse.redirect(loginUrl);
    if (req.cookies.has(SESSION_COOKIE)) res.cookies.delete(SESSION_COOKIE); // token kedaluwarsa/rusak
    return res;
  }

  const res = NextResponse.next();
  res.headers.set("X-Robots-Tag", "noindex, nofollow");
  res.headers.set("Cache-Control", "no-store");
  return res;
}

export const config = {
  // /api/admin/product-file sengaja tidak di sini (middleware memotong body >10 MB); route itu cek sesi sendiri.
  matcher: ["/admin/:path*", "/api/upload/:path*", "/api/admin/brief-file/:path*"],
};
