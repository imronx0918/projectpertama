import { z } from "zod";
import { prisma } from "./prisma";
import { toGuestItem, toWishItem } from "./serialize";
import { giftSchema, guestSchema, photoSchema, storySchema, wishModerationSchema } from "./validators";

export const RESOURCES = ["stories", "gifts", "photos", "guests", "wishes"] as const;
export type Resource = (typeof RESOURCES)[number];
export const ORDERABLE: readonly Resource[] = ["stories", "gifts", "photos"];

export function isResource(value: string): value is Resource {
  return (RESOURCES as readonly string[]).includes(value);
}

export class InputError extends Error {}

function parse<T extends z.ZodType>(schema: T, body: unknown): z.infer<T> {
  const result = schema.safeParse(body);
  if (!result.success) throw new InputError(result.error.issues[0]?.message ?? "Data tidak valid");
  return result.data;
}

async function nextOrder(resource: "stories" | "gifts" | "photos"): Promise<number> {
  const agg =
    resource === "stories"
      ? await prisma.story.aggregate({ _max: { order: true } })
      : resource === "gifts"
        ? await prisma.gift.aggregate({ _max: { order: true } })
        : await prisma.photo.aggregate({ _max: { order: true } });
  return (agg._max.order ?? -1) + 1;
}

export async function createItem(resource: Resource, body: unknown): Promise<unknown> {
  switch (resource) {
    case "stories":
      return prisma.story.create({ data: { ...parse(storySchema, body), order: await nextOrder("stories") } });
    case "gifts":
      return prisma.gift.create({ data: { ...parse(giftSchema, body), order: await nextOrder("gifts") } });
    case "photos":
      return prisma.photo.create({ data: { ...parse(photoSchema, body), order: await nextOrder("photos") } });
    case "guests":
      return toGuestItem(await prisma.guest.create({ data: parse(guestSchema, body) }));
    case "wishes":
      throw new InputError("Ucapan hanya dapat dibuat oleh tamu lewat form RSVP");
  }
}

export async function updateItem(resource: Resource, id: number, body: unknown): Promise<unknown> {
  switch (resource) {
    case "stories":
      return prisma.story.update({ where: { id }, data: parse(storySchema, body) });
    case "gifts":
      return prisma.gift.update({ where: { id }, data: parse(giftSchema, body) });
    case "photos":
      return prisma.photo.update({ where: { id }, data: parse(photoSchema, body) });
    case "guests":
      return toGuestItem(await prisma.guest.update({ where: { id }, data: parse(guestSchema, body) }));
    case "wishes":
      return toWishItem(await prisma.wish.update({ where: { id }, data: parse(wishModerationSchema, body) }));
  }
}

export async function deleteItem(resource: Resource, id: number): Promise<void> {
  switch (resource) {
    case "stories":
      await prisma.story.delete({ where: { id } });
      return;
    case "gifts":
      await prisma.gift.delete({ where: { id } });
      return;
    case "photos":
      await prisma.photo.delete({ where: { id } });
      return;
    case "guests":
      await prisma.guest.delete({ where: { id } });
      return;
    case "wishes":
      await prisma.wish.delete({ where: { id } });
      return;
  }
}

/** Simpan urutan baru berdasarkan daftar id. */
export async function reorderItems(resource: Resource, body: unknown): Promise<void> {
  if (!ORDERABLE.includes(resource)) throw new InputError("Data ini tidak dapat diurutkan");
  const { ids } = parse(z.object({ ids: z.array(z.number().int().positive()).max(500) }), body);
  await prisma.$transaction(
    ids.map((id, order) =>
      resource === "stories"
        ? prisma.story.update({ where: { id }, data: { order } })
        : resource === "gifts"
          ? prisma.gift.update({ where: { id }, data: { order } })
          : prisma.photo.update({ where: { id }, data: { order } }),
    ),
  );
}
