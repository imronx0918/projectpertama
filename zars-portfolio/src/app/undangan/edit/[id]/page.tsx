import type { Metadata } from "next";
import { onlinePayEnabled } from "@/lib/gateway";
import Link from "next/link";
import { Editor } from "@/components/invitation/Editor";
import { PayCard } from "@/components/invitation/PayCard";
import { findEditable } from "@/invitations/service";
import { GuestBook } from "@/components/invitation/GuestBook";
import { ShareTools } from "@/components/invitation/ShareTools";
import { eventDate, fmtLong, pairName } from "@/invitations/format";
import { listWishes } from "@/invitations/wishes";
import { orderUrlOf, siteUrl } from "@/lib/place-order";
import { prisma } from "@/lib/prisma";
import { isTemplateKey } from "@/invitations/template-keys";
import { activeAddons } from "@/invitations/addons";
import { isTier, tierPrice, TIERS, type Tier } from "@/invitations/pricing";

export const dynamic = "force-dynamic";
// Token ada di URL: jangan diindeks, jangan bocor lewat Referer.
export const metadata: Metadata = { title: "Edit undangan", robots: { index: false, follow: false }, referrer: "no-referrer" };

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ k?: string; paket?: string }> };

export default async function EditInvitationPage({ params, searchParams }: Props) {
  const [{ id }, { k = "", paket }] = await Promise.all([params, searchParams]);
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
  let asideFirst = true;
  if (inv.state === "DRAFT") {
    const [product, pendingItem, addons] = await Promise.all([
      inv.productId ? prisma.product.findUnique({ where: { id: inv.productId } }) : null,
      prisma.orderItem.findFirst({ where: { invitationId: inv.id, order: { status: "PENDING" } }, select: { order: { select: { code: true, accessToken: true } } } }),
      activeAddons(),
    ]);
    if (product) {
      // Paket selain Hemat diinput admin setelah lunas, jadi pembeli yang memilihnya langsung diarahkan ke pembayaran.
      asideFirst = !!pendingItem || (isTier(paket) && paket !== "HEMAT");
      const prices = Object.fromEntries(TIERS.map((t) => [t, tierPrice(product, t)])) as Record<Tier, number | null>;
      aside = (
        <PayCard
          id={inv.id}
          token={k}
          prices={prices}
          addons={addons}
          defaultTier={isTier(paket) && prices[paket] != null ? paket : prices.STANDAR != null ? "STANDAR" : "HEMAT"}
          pendingUrl={pendingItem ? orderUrlOf(pendingItem.order) : null}
          manual={!onlinePayEnabled()}
        />
      );
    }
  } else if (inv.state === "ACTIVE") {
    const d = eventDate(inv.content.acara[0]);
    const wishes = await listWishes(inv.id, { includeHidden: true });
    aside = (
      <>
        <ShareTools base={siteUrl()} slug={inv.slug} mempelai={pairName(inv.content)} tanggal={d ? fmtLong(d, inv.content.acara[0].zona, { weekday: "long", day: "numeric", month: "long", year: "numeric" }) : ""} />
        <GuestBook id={inv.id} token={k} initial={wishes} />
      </>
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
      perks={inv.perks}
      asideFirst={asideFirst}
    />
  );
}
