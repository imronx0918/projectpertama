import { NextResponse, type NextRequest } from "next/server";
import { claimOrder } from "@/lib/customer-data";
import { cookieOpts, signIn } from "@/lib/customer";
import { exchangeCode, googleEnabled, OAUTH_COOKIE, safeNext, verifyIdToken, type OAuthState } from "@/lib/google-oauth";
import { verifyOrderAccess } from "@/lib/orders";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

function readState(raw: string | undefined): OAuthState | null {
  try {
    const s = JSON.parse(Buffer.from(raw ?? "", "base64url").toString()) as OAuthState;
    return s.state && s.verifier && s.nonce ? s : null;
  } catch {
    return null;
  }
}

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams;
  const st = readState(req.cookies.get(OAUTH_COOKIE)?.value);
  const fail = (why: string) => {
    if (why !== "batal") console.warn("[login-google]", why);
    const res = NextResponse.redirect(new URL(`/akun?gagal=${why === "batal" ? "batal" : "1"}`, req.url));
    res.cookies.set(OAUTH_COOKIE, "", { ...cookieOpts(), path: "/api/auth/google", maxAge: 0 });
    return res;
  };
  if (!googleEnabled()) return fail("nonaktif");
  if (!rateLimit(`oauth:${await getClientIp()}`, 20, 10 * 60_000).ok) return fail("terlalu sering");
  if (q.get("error")) return fail("batal");
  if (!st || !q.get("code") || q.get("state") !== st.state) return fail("state tidak cocok");

  let profile;
  try {
    profile = await verifyIdToken(await exchangeCode(q.get("code")!, st.verifier), st.nonce);
  } catch (e) {
    return fail(e instanceof Error ? e.message : "verifikasi");
  }

  const next = safeNext(st.next);
  const res = NextResponse.redirect(new URL(next, req.url));
  res.cookies.set(OAUTH_COOKIE, "", { ...cookieOpts(), path: "/api/auth/google", maxAge: 0 });
  const customer = await signIn(profile, res);

  // Masuk dari halaman pesanan (link bertoken) → pesanan itu langsung disimpan ke akun.
  const m = /^\/order\/([A-Z0-9-]{1,40})\?t=([a-f0-9]{1,128})$/.exec(next);
  const order = m ? await verifyOrderAccess(m[1], m[2]) : null;
  if (order) await claimOrder(order.id, customer.id);
  return res;
}
