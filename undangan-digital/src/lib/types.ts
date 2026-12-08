import type { Setting } from "@prisma/client";

/** Pengaturan tanpa field rahasia (aman dikirim ke browser). */
export type PublicSetting = Omit<Setting, "pinHash" | "updatedAt" | "id">;

export interface StoryItem {
  id: number;
  title: string;
  dateLabel: string;
  description: string;
  order: number;
}

export interface GiftItem {
  id: number;
  type: string;
  provider: string;
  accountNumber: string;
  accountName: string;
  order: number;
}

export interface PhotoItem {
  id: number;
  url: string;
  caption: string;
  order: number;
}

export interface WishItem {
  id: number;
  name: string;
  attendance: "HADIR" | "TIDAK_HADIR";
  guestCount: number;
  message: string;
  hidden: boolean;
  createdAt: string;
  guestId: number | null;
}

export interface GuestItem {
  id: number;
  name: string;
  category: "REGULER" | "VIP" | "KELUARGA";
  whatsapp: string;
  quota: number;
  createdAt: string;
}

export interface InvitationData {
  setting: PublicSetting;
  stories: StoryItem[];
  gifts: GiftItem[];
  photos: PhotoItem[];
  wishes: WishItem[];
}

export interface AdminData extends InvitationData {
  guests: GuestItem[];
}

export const GUEST_CATEGORIES = ["REGULER", "VIP", "KELUARGA"] as const;
export const CATEGORY_LABEL: Record<GuestItem["category"], string> = {
  REGULER: "Reguler",
  VIP: "VIP",
  KELUARGA: "Keluarga",
};
