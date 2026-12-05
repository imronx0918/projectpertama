// Login Google (OpenID Connect, authorization code + PKCE). Tanpa Prisma: aman diuji terpisah.
import { createHash, randomBytes } from "node:crypto";
import { createRemoteJWKSet, jwtVerify, type JWTVerifyGetKey } from "jose";

const AUTH = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN = "https://oauth2.googleapis.com/token";
const JWKS = createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"));
export const OAUTH_COOKIE = "zars_oauth";

export const googleEnabled = () => !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);
export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL ?? "https://zars.my.id").replace(/\/$/, "");
export const redirectUri = () => `${siteUrl()}/api/auth/google/callback`;
/** URL absolut di situs publik — jangan pakai req.url: di balik tunnel isinya localhost:3000. */
export const siteHref = (path: string) => new URL(path, siteUrl() + "/");

/** Hanya jalur internal ("/…", bukan "//host" atau "/\host") — cegah open redirect. */
export function safeNext(next: string | null | undefined, fallback = "/akun") {
  return next && /^\/(?![/\\])/.test(next) && next.length <= 300 ? next : fallback;
}

const b64url = (b: Buffer) => b.toString("base64url");
export type OAuthState = { state: string; verifier: string; nonce: string; next: string };

export function startLogin(next: string): { url: string; cookie: OAuthState } {
  const cookie = { state: b64url(randomBytes(24)), verifier: b64url(randomBytes(48)), nonce: b64url(randomBytes(24)), next: safeNext(next) };
  const q = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID!,
    redirect_uri: redirectUri(),
    response_type: "code",
    scope: "openid email profile",
    state: cookie.state,
    nonce: cookie.nonce,
    code_challenge: b64url(createHash("sha256").update(cookie.verifier).digest()),
    code_challenge_method: "S256",
    prompt: "select_account",
  });
  return { url: `${AUTH}?${q}`, cookie };
}

export type GoogleProfile = { sub: string; email: string; name: string; picture: string | null };

/** Verifikasi id_token: tanda tangan Google, iss, aud, kedaluwarsa, nonce, email terverifikasi. */
export async function verifyIdToken(idToken: string, nonce: string, keys: JWTVerifyGetKey = JWKS, clientId = process.env.GOOGLE_CLIENT_ID!): Promise<GoogleProfile> {
  const { payload: p } = await jwtVerify(idToken, keys, { issuer: ["https://accounts.google.com", "accounts.google.com"], audience: clientId });
  if (p.nonce !== nonce) throw new Error("nonce");
  if (p.email_verified !== true || typeof p.email !== "string" || !p.sub) throw new Error("email belum terverifikasi");
  return { sub: p.sub, email: p.email.toLowerCase(), name: String(p.name ?? p.email.split("@")[0]).slice(0, 80), picture: typeof p.picture === "string" && p.picture.startsWith("https://") ? p.picture : null };
}

export async function exchangeCode(code: string, verifier: string): Promise<string> {
  const res = await fetch(TOKEN, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({ code, code_verifier: verifier, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!, redirect_uri: redirectUri(), grant_type: "authorization_code" }),
    signal: AbortSignal.timeout(10_000),
  });
  const json = (await res.json().catch(() => ({}))) as { id_token?: string; error?: string };
  if (!res.ok || !json.id_token) throw new Error(`token: ${json.error ?? res.status}`);
  return json.id_token;
}
