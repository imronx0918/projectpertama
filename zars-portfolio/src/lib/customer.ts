import "server-only";
import { cookies } from "next/headers";
import type { NextResponse } from "next/server";
import { CUSTOMER_COOKIE, CUSTOMER_MAX_AGE, createCustomerToken, verifyCustomerToken } from "./customer-session";
import { claimByEmail, upsertCustomer } from "./customer-data";
import type { GoogleProfile } from "./google-oauth";
import { prisma } from "./prisma";

export const cookieOpts = () => ({ httpOnly: true, secure: process.env.NODE_ENV === "production" && process.env.AUTH_COOKIE_SECURE !== "false", sameSite: "lax" as const, path: "/" });

/** Akun yang sedang masuk (dicek ke DB: akun terhapus = keluar). */
export async function getCustomer() {
  const id = await verifyCustomerToken((await cookies()).get(CUSTOMER_COOKIE)?.value);
  return id ? prisma.customer.findUnique({ where: { id } }).catch(() => null) : null;
}

/** Simpan akun, tarik pesanan tamu ber-email sama, pasang cookie sesi di respons. */
export async function signIn(profile: GoogleProfile, res: NextResponse) {
  const c = await upsertCustomer(profile);
  await claimByEmail(c.id, c.email);
  res.cookies.set(CUSTOMER_COOKIE, await createCustomerToken(c.id), { ...cookieOpts(), maxAge: CUSTOMER_MAX_AGE });
  return c;
}

export const clearCustomerCookie = (res: NextResponse) => res.cookies.set(CUSTOMER_COOKIE, "", { ...cookieOpts(), maxAge: 0 });
