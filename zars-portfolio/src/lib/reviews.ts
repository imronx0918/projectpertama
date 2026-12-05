import { z } from "zod";
import { verifyOrderAccess } from "@/lib/orders";
import { prisma } from "@/lib/prisma";

export const REVIEW_STATUSES = ["PENDING", "APPROVED", "REJECTED"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

export const reviewSchema = z.object({
  rating: z.coerce.number().int().min(1).max(5),
  name: z.string().trim().min(2).max(60),
  comment: z.string().trim().max(1000).default(""),
});

type ItemLike = { productId: string | null; type: string; invitationId: string | null; workStatus: string | null; downloadCount: number };

/** Item boleh diulas bila pesanan lunas & item "selesai": undangan aktif, jasa DONE, produk digital sudah diunduh. */
export function canReview(orderStatus: string, item: ItemLike) {
  if (orderStatus !== "PAID" || !item.productId) return false;
  if (item.type === "INVITATION") return !!item.invitationId;
  if (item.type === "DIGITAL") return item.downloadCount > 0;
  return item.workStatus === "DONE";
}

export type SubmitResult = { ok: true; productTitle: string; rating: number } | { ok: false; error: "access" | "not_allowed" | "invalid" | "exists" };

export async function submitReview(code: string, token: string, itemId: string, input: unknown): Promise<SubmitResult> {
  const order = await verifyOrderAccess(code, token);
  if (!order) return { ok: false, error: "access" };
  const item = order.items.find((i) => i.id === itemId);
  if (!item || !canReview(order.status, item)) return { ok: false, error: "not_allowed" };
  const parsed = reviewSchema.safeParse(input);
  if (!parsed.success) return { ok: false, error: "invalid" };
  try {
    await prisma.review.create({ data: { ...parsed.data, productId: item.productId!, orderItemId: item.id } });
  } catch {
    return { ok: false, error: "exists" }; // orderItemId unik: satu ulasan per item
  }
  return { ok: true, productTitle: item.title, rating: parsed.data.rating };
}

export type RatingSummary = { avg: number; count: number };

/** Rata-rata bintang ulasan APPROVED per produk. */
export async function ratingSummaries(productIds: string[]): Promise<Map<string, RatingSummary>> {
  if (!productIds.length) return new Map();
  const rows = await prisma.review.groupBy({ by: ["productId"], where: { productId: { in: productIds }, status: "APPROVED" }, _avg: { rating: true }, _count: true });
  return new Map(rows.map((r) => [r.productId, { avg: Math.round((r._avg.rating ?? 0) * 10) / 10, count: r._count }]));
}

export function approvedReviews(productId: string, take = 20) {
  return prisma.review.findMany({ where: { productId, status: "APPROVED" }, orderBy: { createdAt: "desc" }, take, select: { id: true, name: true, rating: true, comment: true, createdAt: true } });
}
