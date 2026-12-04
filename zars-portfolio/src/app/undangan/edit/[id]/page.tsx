import type { Metadata } from "next";
import Link from "next/link";
import { Editor } from "@/components/invitation/Editor";
import { PayCard } from "@/components/invitation/PayCard";
import { findEditable } from "@/invitations/service";
import { orderUrlOf } from "@/lib/place-order";
import { prisma } from "@/lib/prisma";
import { isTemplateKey } from "@/invitations/template-keys";

export const dynamic = "force-dynamic";
// Token ada di URL: jangan diindeks, jangan bocor lewat Referer.
export const metadata: Metadata = { title: "Edit undangan", robots: { index: false, follow: false }, referrer: "no-referrer" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string }> };

export default async function EditInvitationPage({ params, searchParams }: Props) {
  const [{ id }, { k = "" }] = await Promise.all([params, searchParams]);
  const inv = await findEditable(id, k);
  if (!inv || !isTemplateKey(inv.templateKey) || inv.state === "DISABLED") {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 p-6 text-center text-slate-900">
        <div className="max-w-sm space-y-3">
          <h1 className="text-xl font-semibold">Tautan edit tidak valid</h1>
          <p className="text-sm text-slate-600">Tautan mungkin salah salin atau sudah diganti. Bila sudah membayar, buka halaman pesanan Anda lalu tekan &quot;Buka editor&quot;.</p>
          <Link href="/shop" className="admin-btn-secondary">
            Ke toko
          </Link>
        </div>
      </main>
    );
  }
  let aside = null;
  if (inv.state === "DRAFT") {
    const [product, pendingItem] = await Promise.all([
      inv.productId ? prisma.product.findUnique({ where: { id: inv.productId } }) : null,
      prisma.orderItem.findFirst({ where: { invitationId: inv.id, order: { status: "PENDING" } }, select: { order: { select: { code: true, accessToken: true } } } }),
    ]);
    if (product)
      aside = (
        <PayCard id={inv.id} token={k} price={product.price} customPrice={product.customPrice} pendingUrl={pendingItem ? orderUrlOf(pendingItem.order) : null} manual={!process.env.MIDTRANS_SERVER_KEY} />
      );
  }
  return (
    <Editor
      aside={aside}
      id={inv.id}
      token={k}
      slug={inv.slug}
      templateKey={inv.templateKey}
      state={inv.state}
      initial={inv.content}
      activeUntil={inv.activeUntil?.toISOString() ?? null}
    />
  );
}
