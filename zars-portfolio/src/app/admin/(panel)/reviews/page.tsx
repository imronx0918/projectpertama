import { Check, EyeOff, Star, Trash2, Undo2 } from "lucide-react";
import Link from "next/link";
import { deleteReview, setReviewStatus } from "@/app/admin/_actions/reviews";
import { ActionButton } from "@/components/admin/ActionButton";
import { PageHeader } from "@/components/admin/PageHeader";
import { prisma } from "@/lib/prisma";
import { REVIEW_STATUSES, type ReviewStatus } from "@/lib/reviews";
import { cn, formatDateID } from "@/lib/utils";

export const metadata = { title: "Ulasan" };

const LABEL: Record<ReviewStatus, string> = { PENDING: "Menunggu", APPROVED: "Tampil", REJECTED: "Ditolak" };
const BADGE: Record<ReviewStatus, string> = { PENDING: "bg-orange-50 text-orange-700", APPROVED: "bg-emerald-50 text-emerald-700", REJECTED: "bg-slate-100 text-slate-500" };

export default async function AdminReviewsPage({ searchParams }: { searchParams: Promise<{ s?: string }> }) {
  const { s } = await searchParams;
  const status: ReviewStatus = (REVIEW_STATUSES as readonly string[]).includes(s ?? "") ? (s as ReviewStatus) : "PENDING";
  const [reviews, counts] = await Promise.all([
    prisma.review.findMany({ where: { status }, orderBy: { createdAt: "desc" }, include: { product: { select: { title: true, slug: true } } } }),
    prisma.review.groupBy({ by: ["status"], _count: true }),
  ]);
  const count = (k: ReviewStatus) => counts.find((c) => c.status === k)?._count ?? 0;
  const tab = (active: boolean) => cn("rounded-md px-3 py-1.5 text-sm transition", active ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100");
  const iconBtn = "admin-btn px-2 py-1.5";

  return (
    <>
      <PageHeader title="Ulasan" description="Ulasan pembeli terverifikasi. Hanya yang berstatus Tampil muncul di halaman produk & kartu toko." />
      <div className="mb-4 inline-flex gap-1 rounded-lg border border-slate-200 bg-white p-1">
        {REVIEW_STATUSES.map((k) => (
          <Link key={k} href={`/admin/reviews?s=${k}`} className={tab(k === status)}>
            {LABEL[k]} ({count(k)})
          </Link>
        ))}
      </div>

      {reviews.length === 0 ? (
        <div className="admin-card flex flex-col items-center gap-2 p-12 text-center">
          <Star size={32} className="text-slate-300" />
          <p className="font-medium">{status === "PENDING" ? "Tidak ada ulasan yang menunggu." : "Belum ada ulasan di sini."}</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {reviews.map((r) => (
            <li key={r.id} className={cn("admin-card p-5", r.status === "PENDING" && "border-l-4 border-l-orange-500")}>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                    <p className="font-semibold">{r.name}</p>
                    <span className="text-amber-500" aria-label={`${r.rating}/5`}>
                      {"★".repeat(r.rating)}
                      <span className="text-slate-300">{"★".repeat(5 - r.rating)}</span>
                    </span>
                    <span className={cn("rounded px-1.5 py-0.5 text-[11px] font-medium", BADGE[r.status as ReviewStatus])}>{LABEL[r.status as ReviewStatus]}</span>
                  </div>
                  <Link href={`/shop/${r.product.slug}`} target="_blank" className="mt-1 block text-sm text-red-700 hover:underline">
                    {r.product.title}
                  </Link>
                  {r.comment ? <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600">{r.comment}</p> : <p className="mt-2 text-sm italic text-slate-400">(tanpa komentar)</p>}
                  <time className="mt-3 block text-xs text-slate-400">{formatDateID(r.createdAt, true)} WIB</time>
                </div>
                <div className="flex shrink-0 gap-1">
                  {r.status !== "APPROVED" && (
                    <ActionButton action={setReviewStatus.bind(null, r.id, "APPROVED")} title="Tampilkan" className={cn(iconBtn, "text-emerald-600 hover:bg-emerald-50")}>
                      <Check size={15} /> Tampilkan
                    </ActionButton>
                  )}
                  {r.status !== "REJECTED" && (
                    <ActionButton action={setReviewStatus.bind(null, r.id, "REJECTED")} title="Tolak / sembunyikan" className={cn(iconBtn, "text-slate-500 hover:bg-slate-100")}>
                      <EyeOff size={15} />
                    </ActionButton>
                  )}
                  {r.status !== "PENDING" && (
                    <ActionButton action={setReviewStatus.bind(null, r.id, "PENDING")} title="Kembalikan ke antrean" className={cn(iconBtn, "text-slate-500 hover:bg-slate-100")}>
                      <Undo2 size={15} />
                    </ActionButton>
                  )}
                  <ActionButton action={deleteReview.bind(null, r.id)} confirm="Hapus ulasan ini secara permanen? Pembeli bisa mengirim ulasan baru untuk item ini." title="Hapus" className={cn(iconBtn, "text-red-500 hover:bg-red-50")}>
                    <Trash2 size={15} />
                  </ActionButton>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
