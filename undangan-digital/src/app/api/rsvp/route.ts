import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { clientIp, rateLimit } from "@/lib/rate-limit";
import { nameKey, toWishItem } from "@/lib/serialize";
import { firstIssue, rsvpSchema } from "@/lib/validators";

export const dynamic = "force-dynamic";

/** Dinding ucapan publik (tanpa ucapan yang disembunyikan admin). */
export async function GET(req: Request) {
  const after = Number(new URL(req.url).searchParams.get("after") ?? 0);
  const wishes = await prisma.wish.findMany({
    where: { hidden: false, ...(after > 0 ? { id: { gt: after } } : {}) },
    orderBy: { createdAt: "desc" },
    take: 100,
  });
  return NextResponse.json({ wishes: wishes.map(toWishItem) }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(req: Request) {
  const limit = rateLimit(`rsvp:${clientIp(req.headers)}`, 6, 60_000);
  if (!limit.ok) {
    return NextResponse.json(
      { error: `Terlalu banyak kiriman. Coba lagi dalam ${limit.retryAfter} detik.` },
      { status: 429 },
    );
  }
  const body = await req.json().catch(() => null);
  const parsed = rsvpSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: firstIssue(parsed.error) }, { status: 400 });
  const { name, attendance, guestCount, message } = parsed.data;

  // Hubungkan ke daftar tamu bila namanya cocok, sekaligus batasi jumlah sesuai kuota.
  const key = nameKey(name);
  const guests = await prisma.guest.findMany({ select: { id: true, name: true, quota: true } });
  const guest = guests.find((g) => nameKey(g.name) === key);
  const count = guest && attendance === "HADIR" ? Math.min(guestCount, guest.quota) : guestCount;

  const wish = await prisma.wish.create({
    data: { name, attendance, guestCount: count, message, guestId: guest?.id ?? null },
  });
  return NextResponse.json({ wish: toWishItem(wish) }, { status: 201 });
}
