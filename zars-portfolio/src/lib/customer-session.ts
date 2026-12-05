// Sesi pembeli: JWT HS256 terpisah dari admin (audience beda → token admin tak berlaku di sini & sebaliknya).
import { SignJWT } from "jose/jwt/sign";
import { jwtVerify } from "jose/jwt/verify";

export const CUSTOMER_COOKIE = "zars_customer";
export const CUSTOMER_MAX_AGE = 60 * 60 * 24 * 30; // 30 hari
const AUD = "zars-customer";

const secret = () => {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 32) throw new Error("AUTH_SECRET belum di-set atau kurang dari 32 karakter.");
  return new TextEncoder().encode(s);
};

export const createCustomerToken = (id: string) =>
  new SignJWT({}).setProtectedHeader({ alg: "HS256" }).setSubject(id).setIssuedAt().setExpirationTime(`${CUSTOMER_MAX_AGE}s`).setIssuer("zars.my.id").setAudience(AUD).sign(secret());

export async function verifyCustomerToken(token: string | undefined): Promise<string | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret(), { algorithms: ["HS256"], issuer: "zars.my.id", audience: AUD });
    return payload.sub ?? null;
  } catch {
    return null;
  }
}
