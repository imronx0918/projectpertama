import { NextResponse } from "next/server";
import { applyDokuNotification, NotifyError } from "@/lib/orders";

export const runtime = "nodejs";

/** Pemberitahuan DOKU (JSON). Isinya hanya memicu cek ulang ke API DOKU; 200 = berhenti mengirim ulang. */
export async function POST(req: Request) {
  let payload: unknown;
  try {
    payload = await req.json();
  } catch {
    return NextResponse.json({ error: "Isi tidak valid" }, { status: 400 });
  }
  try {
    return NextResponse.json({ result: await applyDokuNotification(payload) });
  } catch (error) {
    if (error instanceof NotifyError) return NextResponse.json({ error: error.message }, { status: error.status });
    console.error("[doku/notify]", (error as Error).message);
    return NextResponse.json({ error: "Gagal memproses" }, { status: 500 }); // DOKU akan mencoba ulang
  }
}
