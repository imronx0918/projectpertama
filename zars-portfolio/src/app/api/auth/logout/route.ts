import { NextResponse, type NextRequest } from "next/server";
import { clearCustomerCookie } from "@/lib/customer";

export const runtime = "nodejs";

export function POST(req: NextRequest) {
  const res = NextResponse.redirect(new URL("/", req.url), 303);
  clearCustomerCookie(res);
  return res;
}
