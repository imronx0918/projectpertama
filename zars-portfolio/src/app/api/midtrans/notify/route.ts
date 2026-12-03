import { NextResponse } from "next/server";
import { applyNotification, NotifyError } from "@/lib/orders";

export const runtime = "nodejs";

/** Payment Notification URL Midtrans. Selalu balas cepat; status dicek ulang ke Status API. */
export async function POST(req: Request) {
  let payload: Record<string, unknown>;
  try {
    payload = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "JSON tidak valid" }, { status: 400 });
  }
  try {
    const result = await applyNotification(payload);
    return NextResponse.json({ result });
  } catch (error) {
    if (error instanceof NotifyError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("[midtrans/notify]", error);
    return NextResponse.json({ error: "Gagal memproses" }, { status: 500 }); // Midtrans akan mencoba ulang
  }
}
