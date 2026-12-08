import { NextResponse } from "next/server";
import { applyNotification, NotifyError } from "@/lib/orders";

export const runtime = "nodejs";

/** Callback iPaymu (form-urlencoded bawaan, atau JSON). 200 = berhenti mengirim ulang; status dicek ulang ke API. */
export async function POST(req: Request) {
  let payload: Record<string, unknown>;
  try {
    payload = (req.headers.get("content-type") ?? "").includes("application/json")
      ? ((await req.json()) as Record<string, unknown>)
      : Object.fromEntries(new URLSearchParams(await req.text()));
  } catch {
    return NextResponse.json({ error: "Isi tidak valid" }, { status: 400 });
  }
  try {
    const result = await applyNotification(payload);
    return NextResponse.json({ result });
  } catch (error) {
    if (error instanceof NotifyError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("[ipaymu/notify]", error);
    return NextResponse.json({ error: "Gagal memproses" }, { status: 500 }); // iPaymu akan mencoba ulang
  }
}
