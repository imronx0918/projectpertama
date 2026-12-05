import { NextResponse } from "next/server";
import { clearCustomerCookie } from "@/lib/customer";
import { siteHref } from "@/lib/google-oauth";

export const runtime = "nodejs";

export function POST() {
  const res = NextResponse.redirect(siteHref("/"), 303);
  clearCustomerCookie(res);
  return res;
}
