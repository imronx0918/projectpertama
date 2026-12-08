import { prisma } from "./prisma";
import { toGuestItem, toPublicSetting, toWishItem } from "./serialize";
import type { AdminData, InvitationData } from "./types";

const STORY_SELECT = { id: true, title: true, dateLabel: true, description: true, order: true } as const;
const GIFT_SELECT = { id: true, type: true, provider: true, accountNumber: true, accountName: true, order: true } as const;
const PHOTO_SELECT = { id: true, url: true, caption: true, order: true } as const;

export class SetupRequiredError extends Error {
  constructor() {
    super("Database belum diisi. Jalankan `npm run setup` (prisma db push + seed).");
  }
}

export async function getInvitationData(): Promise<InvitationData> {
  const [setting, stories, gifts, photos, wishes] = await Promise.all([
    prisma.setting.findUnique({ where: { id: 1 } }),
    prisma.story.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }], select: STORY_SELECT }),
    prisma.gift.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }], select: GIFT_SELECT }),
    prisma.photo.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }], select: PHOTO_SELECT }),
    prisma.wish.findMany({ where: { hidden: false }, orderBy: { createdAt: "desc" }, take: 100 }),
  ]);
  if (!setting) throw new SetupRequiredError();
  return {
    setting: toPublicSetting(setting),
    stories,
    gifts,
    photos,
    wishes: wishes.map(toWishItem),
  };
}

export async function getAdminData(): Promise<AdminData> {
  const [setting, stories, gifts, photos, wishes, guests] = await Promise.all([
    prisma.setting.findUnique({ where: { id: 1 } }),
    prisma.story.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }], select: STORY_SELECT }),
    prisma.gift.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }], select: GIFT_SELECT }),
    prisma.photo.findMany({ orderBy: [{ order: "asc" }, { id: "asc" }], select: PHOTO_SELECT }),
    prisma.wish.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.guest.findMany({ orderBy: [{ createdAt: "desc" }, { id: "desc" }] }),
  ]);
  if (!setting) throw new SetupRequiredError();
  return {
    setting: toPublicSetting(setting),
    stories,
    gifts,
    photos,
    wishes: wishes.map(toWishItem),
    guests: guests.map(toGuestItem),
  };
}
