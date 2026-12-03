import { NextResponse } from "next/server";
import { getClientIp, rateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";

// shortcut: diagnosis ketukan sementara (bug HP Android) — hapus bersama components/TapDiag.tsx setelah selesai.
export async function POST(req: Request) {
  if (!rateLimit(`diag:${await getClientIp()}`, 60, 10 * 60 * 1000).ok) return new NextResponse(null, { status: 429 });
  const body = (await req.text()).slice(0, 4000);
  console.log("[diag]", (req.headers.get("user-agent") ?? "").slice(0, 160), body);
  return new NextResponse(null, { status: 204 });
}
