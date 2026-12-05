import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { execSync } from "node:child_process";
import { createHash } from "node:crypto";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { createLocalJWKSet, exportJWK, generateKeyPair, SignJWT } from "jose";

const dir = mkdtempSync(path.join(tmpdir(), "zars-cust-"));
process.env.DATABASE_URL = `file:${path.join(dir, "t.db")}`;
process.env.AUTH_SECRET = "s".repeat(40);
process.env.GOOGLE_CLIENT_ID = "cid.apps.googleusercontent.com";
process.env.GOOGLE_CLIENT_SECRET = "sec";
process.env.NEXT_PUBLIC_SITE_URL = "https://zars.my.id";
execSync("npx prisma migrate deploy", { stdio: "ignore", env: process.env });

let prisma: typeof import("../src/lib/prisma")["prisma"];
let g: typeof import("../src/lib/google-oauth");
let data: typeof import("../src/lib/customer-data");

before(async () => {
  ({ prisma } = await import("../src/lib/prisma"));
  g = await import("../src/lib/google-oauth");
  data = await import("../src/lib/customer-data");
});
after(async () => {
  await prisma.$disconnect();
  rmSync(dir, { recursive: true, force: true });
});

test("safeNext: hanya jalur internal", () => {
  assert.equal(g.safeNext("/order/X?t=1"), "/order/X?t=1");
  for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com", "evil", "", null, undefined, "/" + "a".repeat(400)]) assert.equal(g.safeNext(bad), "/akun", String(bad));
});

test("startLogin: PKCE S256, state, nonce, redirect_uri", () => {
  const { url, cookie } = g.startLogin("//evil.com");
  const q = new URL(url).searchParams;
  assert.equal(q.get("code_challenge"), createHash("sha256").update(cookie.verifier).digest("base64url"));
  assert.equal(q.get("code_challenge_method"), "S256");
  assert.equal(q.get("state"), cookie.state);
  assert.equal(q.get("nonce"), cookie.nonce);
  assert.equal(q.get("redirect_uri"), "https://zars.my.id/api/auth/google/callback");
  assert.equal(q.get("scope"), "openid email profile");
  assert.equal(cookie.next, "/akun");
  assert.notEqual(g.startLogin("/akun").cookie.state, cookie.state);
});

test("verifyIdToken: tolak token palsu/salah", async () => {
  const { publicKey, privateKey } = await generateKeyPair("RS256");
  const other = await generateKeyPair("RS256");
  const jwk = { ...(await exportJWK(publicKey)), kid: "k1", alg: "RS256" };
  const keys = createLocalJWKSet({ keys: [jwk] });
  const claims = { email: "Budi@Gmail.com", email_verified: true, name: "Budi", nonce: "n1", picture: "https://lh3.googleusercontent.com/a" };
  const sign = (c: Record<string, unknown>, o: { key?: CryptoKey; iss?: string; aud?: string; exp?: string } = {}) =>
    new SignJWT(c).setProtectedHeader({ alg: "RS256", kid: "k1" }).setSubject("g-123").setIssuer(o.iss ?? "https://accounts.google.com").setAudience(o.aud ?? process.env.GOOGLE_CLIENT_ID!).setIssuedAt().setExpirationTime(o.exp ?? "5m").sign(o.key ?? privateKey);

  assert.deepEqual(await g.verifyIdToken(await sign(claims), "n1", keys), { sub: "g-123", email: "budi@gmail.com", name: "Budi", picture: "https://lh3.googleusercontent.com/a" });
  await assert.rejects(g.verifyIdToken(await sign(claims), "n2", keys)); // nonce
  await assert.rejects(g.verifyIdToken(await sign(claims, { aud: "lain" }), "n1", keys));
  await assert.rejects(g.verifyIdToken(await sign(claims, { iss: "https://evil.com" }), "n1", keys));
  await assert.rejects(g.verifyIdToken(await sign(claims, { key: other.privateKey }), "n1", keys)); // tanda tangan
  await assert.rejects(g.verifyIdToken(await sign(claims, { exp: "-1m" }), "n1", keys));
  await assert.rejects(g.verifyIdToken(await sign({ ...claims, email_verified: false }), "n1", keys));
});

test("sesi pembeli & admin tidak saling berlaku", async () => {
  const cs = await import("../src/lib/customer-session");
  const as = await import("../src/lib/session");
  const ct = await cs.createCustomerToken("c1");
  assert.equal(await cs.verifyCustomerToken(ct), "c1");
  assert.equal(await as.verifySessionToken(ct), null);
  assert.equal(await cs.verifyCustomerToken(await as.createSessionToken({ sub: "a", email: "a@x", name: "A" })), null);
  assert.equal(await cs.verifyCustomerToken(ct.slice(0, -2) + "xx"), null);
});

test("klaim pesanan: email sama (tanpa beda huruf), tak merebut milik akun lain, hapus akun = pesanan tetap", async () => {
  const mk = (email: string, customerId: string | null = null) =>
    prisma.order.create({ data: { code: `ZRS-C-${Math.random().toString(36).slice(2, 8)}`, total: 1, buyerName: "B", buyerEmail: email, buyerWhatsapp: "0812", accessToken: "t", customerId } });
  const a = await data.upsertCustomer({ sub: "g-a", email: "budi@gmail.com", name: "Budi", picture: null });
  const b = await data.upsertCustomer({ sub: "g-b", email: "ani@gmail.com", name: "Ani", picture: null });
  const o1 = await mk(" Budi@Gmail.com ");
  const o2 = await mk("budi@gmail.com", b.id); // sudah milik akun lain
  const o3 = await mk("orang@lain.com");
  assert.equal(await data.claimByEmail(a.id, a.email), 1);
  assert.deepEqual((await data.customerOrders(a.id)).map((o) => o.id), [o1.id]);
  assert.equal(await data.claimOrder(o2.id, a.id), false);
  assert.equal(await data.claimOrder(o3.id, a.id), true);
  assert.equal((await data.upsertCustomer({ sub: "g-a", email: "budi@gmail.com", name: "Budi Baru", picture: null })).id, a.id); // masuk lagi = akun sama
  await data.deleteCustomer(a.id);
  assert.equal((await prisma.order.findUnique({ where: { id: o1.id } }))!.customerId, null);
});

test("siteHref: pengalihan selalu ke situs publik, bukan alamat internal", () => {
  assert.equal(g.siteHref("/akun?gagal=1").href, "https://zars.my.id/akun?gagal=1");
  assert.equal(g.siteHref("/order/ZRS-1?t=ab").href, "https://zars.my.id/order/ZRS-1?t=ab");
});
