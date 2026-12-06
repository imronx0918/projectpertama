import { randomBytes } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";
import { detectFileType } from "@/lib/file-type";
import { dict, isLang } from "@/lib/i18n";
import { verifyOrderAccess } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { formDataLimited } from "@/lib/form-limit";
import { getClientIp, rateLimit } from "@/lib/rate-limit";
import { adminUrl, notifyAdmin } from "@/lib/telegram";
import { STORAGE_ROOT } from "@/lib/storage";

export const runtime = "nodejs";
const MAX_FILES = 3;
const MAX_BYTES = 10 * 1024 * 1024;
const BRIEF_TYPES = new Set(["jpg", "png", "webp", "pdf"]);

/** Kirim brief untuk item jasa (pesanan PAID, sekali saja). Lewat route, bukan Server Action, karena lampiran >1 MB. */
export async function POST(req: Request) {
  // Batas laju & ukuran dicek SEBELUM body dibaca (3 lampiran @10 MB + teks brief).
  if (!rateLimit(`brief:${await getClientIp()}`, 10, 10 * 60 * 1000).ok) return NextResponse.json({ ok: false, message: dict.id.order.tooMany }, { status: 429 });
  const read = await formDataLimited(req, 3 * MAX_BYTES + 1024 * 1024);
  const form = read instanceof FormData ? read : null;
  const lang = isLang(form?.get("lang")) ? (form!.get("lang") as "id" | "en") : "id";
  const t = dict[lang].order;
  const bad = (status: number, message: string) => NextResponse.json({ ok: false, message }, { status });
  if (read === "too_large") return bad(413, t.briefFilesBad);
  if (!form) return bad(400, dict[lang].common.error);

  const order = await verifyOrderAccess(String(form.get("code") ?? ""), String(form.get("t") ?? ""));
  const item = order?.items.find((i) => i.id === form.get("itemId"));
  if (!order || !item || item.workStatus == null) return bad(404, t.notFound);
  if (order.status !== "PAID") return bad(403, t.payFirst);
  if (item.briefAt) return bad(409, t.briefDone);

  const brief = String(form.get("brief") ?? "").trim();
  if (brief.length < 10 || brief.length > 5000) return bad(400, t.briefShort);

  const files = form.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);
  if (files.length > MAX_FILES || files.some((f) => f.size > MAX_BYTES)) return bad(400, t.briefFilesBad);
  const saved: { buf: Buffer; name: string }[] = [];
  for (const f of files) {
    const buf = Buffer.from(await f.arrayBuffer());
    const type = detectFileType(buf);
    if (!type || !BRIEF_TYPES.has(type)) return bad(400, t.briefFilesBad);
    saved.push({ buf, name: `${order.code}-${randomBytes(6).toString("hex")}.${type}` });
  }

  const dir = path.join(STORAGE_ROOT, "briefs");
  await mkdir(dir, { recursive: true });
  for (const s of saved) await writeFile(path.join(dir, s.name), s.buf);

  const { count } = await prisma.orderItem.updateMany({
    where: { id: item.id, briefAt: null },
    data: { brief, briefFiles: JSON.stringify(saved.map((s) => s.name)), briefAt: new Date(), workStatus: "IN_PROGRESS" },
  });
  if (count === 0) return bad(409, t.briefDone);
  void notifyAdmin(`📝 Brief masuk: ${order.code} — ${item.title}${saved.length ? ` (${saved.length} lampiran)` : ""}\nSiap dikerjakan.\n${adminUrl("/orders")}`);
  return NextResponse.json({ ok: true, message: t.briefSent });
}
