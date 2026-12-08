import type { Guest, Setting, Wish } from "@prisma/client";
import type { GuestItem, PublicSetting, WishItem } from "./types";

export function toPublicSetting(s: Setting): PublicSetting {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { pinHash, updatedAt, id, ...rest } = s;
  return rest;
}

export function toWishItem(w: Wish): WishItem {
  return {
    id: w.id,
    name: w.name,
    attendance: w.attendance === "TIDAK_HADIR" ? "TIDAK_HADIR" : "HADIR",
    guestCount: w.guestCount,
    message: w.message,
    hidden: w.hidden,
    createdAt: w.createdAt.toISOString(),
    guestId: w.guestId,
  };
}

export function toGuestItem(g: Guest): GuestItem {
  const category = g.category === "VIP" || g.category === "KELUARGA" ? g.category : "REGULER";
  return {
    id: g.id,
    name: g.name,
    category,
    whatsapp: g.whatsapp,
    quota: g.quota,
    createdAt: g.createdAt.toISOString(),
  };
}

/** Kunci pencocokan nama tamu (tidak peka huruf besar/kecil & spasi ganda). */
export function nameKey(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLowerCase();
}
