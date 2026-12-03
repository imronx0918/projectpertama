"use server";

import bcrypt from "bcryptjs";
import { redirect } from "next/navigation";
import { z } from "zod";
import { clearSessionCookie, setSessionCookie } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { getClientIp, rateLimit, resetRateLimit } from "@/lib/rate-limit";
import { createSessionToken } from "@/lib/session";
import type { ActionState } from "@/lib/validators";

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().pipe(z.email("Email tidak valid")),
  password: z.string().min(1, "Password wajib diisi").max(200),
});

// Hash dummy agar waktu respons sama walau email tidak terdaftar (mencegah user enumeration).
const DUMMY_HASH = "$2b$12$ZscXVy6GpQeTkp/D7oygy.zBa/CuoE9bEPoACJlGs7N5pd4hY0gzG";

function safeRedirect(from: string | null) {
  return from && from.startsWith("/admin") && !from.startsWith("//") && !from.startsWith("/admin/login") ? from : "/admin";
}

export async function loginAction(_prev: ActionState, formData: FormData): Promise<ActionState> {
  const ip = await getClientIp();
  const limitKey = `login:${ip}`;
  const limit = rateLimit(limitKey, 8, 15 * 60 * 1000);
  if (!limit.ok) {
    return { ok: false, message: `Terlalu banyak percobaan. Coba lagi dalam ${Math.ceil(limit.retryAfter / 60)} menit.`, ts: Date.now() };
  }

  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) {
    return { ok: false, message: "Periksa email dan password.", errors: z.flattenError(parsed.error).fieldErrors, ts: Date.now() };
  }

  let token: string;
  try {
    const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
    const valid = await bcrypt.compare(parsed.data.password, user?.passwordHash ?? DUMMY_HASH);
    if (!user || !valid) return { ok: false, message: "Email atau password salah.", ts: Date.now() };
    token = await createSessionToken({ sub: user.id, email: user.email, name: user.name });
  } catch (error) {
    console.error("[login]", error);
    return { ok: false, message: "Login gagal: periksa koneksi database & AUTH_SECRET.", ts: Date.now() };
  }

  resetRateLimit(limitKey); // hanya percobaan gagal yang dihitung
  await setSessionCookie(token);
  redirect(safeRedirect(formData.get("from") as string | null));
}

export async function logoutAction() {
  await clearSessionCookie();
  redirect("/admin/login");
}
