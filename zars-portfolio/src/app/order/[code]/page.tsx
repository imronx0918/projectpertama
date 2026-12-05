import { CheckCircle2, Clock, Download, Landmark, MessageCircle, XCircle } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { OpenEditorButton } from "@/components/invitation/OpenEditorButton";
import { BriefForm } from "@/components/shop/BriefForm";
import { OrderActions } from "@/components/shop/OrderActions";
import { ReviewForm } from "@/components/shop/ReviewForm";
import { SaveOrderButton } from "@/components/account/AccountButtons";
import { GoogleButton } from "@/components/account/GoogleButton";
import { getCustomer } from "@/lib/customer";
import { googleEnabled } from "@/lib/google-oauth";
import { canReview } from "@/lib/reviews";
import { getProfile } from "@/lib/data";
import { isTier, orderWaText } from "@/invitations/pricing";
import { dict, formatRupiah, pick } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import { snapScriptUrl } from "@/lib/midtrans";
import { verifyOrderAccess } from "@/lib/orders";
import { prisma } from "@/lib/prisma";
import { cn, formatDateID, whatsappLink } from "@/lib/utils";

export const metadata: Metadata = { title: "Order", robots: { index: false, follow: false } };

type Props = { params: Promise<{ code: string }>; searchParams: Promise<{ t?: string }> };

const STATUS_STYLE: Record<string, string> = {
  PAID: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  PENDING: "border-accent2/40 bg-accent2/10 text-accent2",
  EXPIRED: "border-slate-600 bg-slate-800/60 text-slate-300",
  FAILED: "border-accent/40 bg-accent/10 text-accent",
};

export default async function OrderPage({ params, searchParams }: Props) {
  const [{ code }, { t: token = "" }, lang, profile] = await Promise.all([params, searchParams, getLang(), getProfile()]);
  const t = dict[lang].order;
  const order = await verifyOrderAccess(code, token);

  if (!order) {
    return (
      <SiteShell profile={profile}>
        <div className="container max-w-xl pb-24 pt-40 text-center">
          <XCircle size={40} className="mx-auto text-accent" />
          <p className="mt-4 text-lg">{t.notFound}</p>
          <Link href="/shop" className="btn-ghost mt-6">
            {t.backShop}
          </Link>
        </div>
      </SiteShell>
    );
  }

  const paid = order.status === "PAID";
  const customer = await getCustomer();
  const ta = dict[lang].account;
  const products = await prisma.product.findMany({ where: { id: { in: order.items.map((i) => i.productId).filter((x): x is string => !!x) } } });
  const byId = new Map(products.map((p) => [p.id, p]));
  const invIds = order.items.map((i) => i.invitationId).filter((x): x is string => !!x);
  const invSlugs = new Map((invIds.length ? await prisma.invitation.findMany({ where: { id: { in: invIds } }, select: { id: true, slug: true } }) : []).map((i) => [i.id, i.slug]));
  const reviews = new Map((await prisma.review.findMany({ where: { orderItemId: { in: order.items.map((i) => i.id) } }, select: { orderItemId: true, status: true } })).map((r) => [r.orderItemId, r.status]));
  const StatusIcon = paid ? CheckCircle2 : order.status === "PENDING" ? Clock : XCircle;
  const addonsOf = (raw: string) => {
    try {
      return JSON.parse(raw) as { name: string; price: number }[];
    } catch {
      return [];
    }
  };
  const invItem = order.items.find((i) => i.type === "INVITATION" && isTier(i.variant));
  const waText =
    invItem && isTier(invItem.variant)
      ? orderWaText({
          code: order.code,
          product: invItem.title.slice(0, invItem.title.lastIndexOf(" — ")) || invItem.title,
          tier: invItem.variant,
          slug: invItem.invitationId ? (invSlugs.get(invItem.invitationId) ?? null) : null,
          base: invItem.price - addonsOf(invItem.addons).reduce((n, a) => n + a.price, 0),
          addons: addonsOf(invItem.addons),
          total: order.total,
        })
      : `${t.confirmWa}: ${order.code} (${formatRupiah(order.total)})`;

  return (
    <SiteShell profile={profile}>
      <div className="container max-w-3xl pb-24 pt-32">
        <p className="text-sm text-slate-400">
          {t.code}: <span className="font-mono text-crisp">{order.code}</span>
        </p>
        <h1 className="mt-2 text-3xl font-bold">{t.title}</h1>
        <span className={cn("mt-4 inline-flex items-center gap-2 rounded-full border px-3 py-1 text-sm font-medium", STATUS_STYLE[order.status])}>
          <StatusIcon size={16} /> {t[order.status as "PAID" | "PENDING" | "EXPIRED" | "FAILED"] ?? order.status}
        </span>
        {customer && order.customerId === customer.id ? (
          <p className="mt-4 rounded-xl border border-emerald-500/30 bg-emerald-500/[0.06] p-3 text-sm text-emerald-300">{ta.saved}</p>
        ) : (
          <div className="mt-4 rounded-xl border border-white/10 bg-white/[0.03] p-3 text-sm text-slate-400">
            <p>{t.saveLink}</p>
            {customer && !order.customerId && (
              <div className="mt-3">
                <SaveOrderButton code={order.code} token={token} t={ta} />
              </div>
            )}
            {!customer && googleEnabled() && <GoogleButton next={`/order/${order.code}?t=${token}`} label={ta.loginToSave} className="mt-3" />}
          </div>
        )}

        {order.status === "PENDING" && order.paymentMethod === "MANUAL" && (
          <section className="mt-6 rounded-2xl border border-accent2/40 bg-accent2/[0.06] p-5">
            <h2 className="flex items-center gap-2 font-semibold">
              <Landmark size={18} className="text-accent2" /> {t.manualTitle}
            </h2>
            <p className="mt-2 text-sm text-slate-300">{t.manualHint.replace("{total}", formatRupiah(order.total))}</p>
            <p className="mt-3 whitespace-pre-line rounded-xl bg-white/[0.04] p-3 text-sm text-crisp">{pick(profile, "paymentInfo", lang) || t.noPaymentInfo}</p>
            {profile.whatsapp && (
              <a
                href={whatsappLink(profile.whatsapp, waText)}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary mt-4 px-5 py-2.5"
              >
                <MessageCircle size={16} /> {t.confirmWa}
              </a>
            )}
          </section>
        )}

        {order.status === "PENDING" && order.paymentMethod !== "MANUAL" && (
          <OrderActions code={order.code} token={token} snapToken={order.midtransToken} snapUrl={snapScriptUrl()} clientKey={process.env.MIDTRANS_CLIENT_KEY ?? ""} t={t} />
        )}

        <section className="mt-10">
          <h2 className="text-lg font-semibold">{t.items}</h2>
          <ul className="mt-4 space-y-4">
            {order.items.map((item) => {
              const product = item.productId ? byId.get(item.productId) : undefined;
              const title = item.type === "INVITATION" || !product ? item.title : `${pick(product, "title", lang)}${item.variant === "CUSTOM" ? " (Custom)" : ""}`;
              const left = Math.max(0, 10 - item.downloadCount);
              return (
                <li key={item.id} className="glass rounded-2xl p-5">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{title}</p>
                      <p className="text-xs text-slate-500">{item.type === "INVITATION" ? dict[lang].shop.invitation : item.type === "DIGITAL" ? dict[lang].shop.digital : dict[lang].shop.service}</p>
                      {addonsOf(item.addons).map((a) => (
                        <p key={a.name} className="text-xs text-slate-400">
                          + {a.name} ({formatRupiah(a.price)})
                        </p>
                      ))}
                    </div>
                    <p className="font-semibold">{formatRupiah(item.price)}</p>
                  </div>

                  {paid && item.type === "DIGITAL" && (
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {left > 0 ? (
                        <a href={`/api/download/${item.id}?t=${token}`} className="btn-primary px-5 py-2.5">
                          <Download size={16} /> {t.download}
                        </a>
                      ) : (
                        <p className="text-sm text-accent">{t.limitReached}</p>
                      )}
                      <span className="text-xs text-slate-500">
                        {left} {t.downloadsLeft}
                      </span>
                    </div>
                  )}

                  {paid && item.type === "INVITATION" && item.invitationId && (
                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      <OpenEditorButton code={order.code} token={token} itemId={item.id} label={t.openEditor} />
                      {invSlugs.get(item.invitationId) && (
                        <a href={`/u/${invSlugs.get(item.invitationId)}`} target="_blank" rel="noopener noreferrer" className="btn-ghost px-5 py-2.5">
                          zars.my.id/u/{invSlugs.get(item.invitationId)}
                        </a>
                      )}
                      <p className="w-full text-xs text-slate-500">{t.editorHint}</p>
                    </div>
                  )}

                  {paid && item.workStatus != null && (
                    <div className="mt-4 border-t border-white/10 pt-4">
                      <p className="text-sm">
                        <span className="text-slate-400">Status: </span>
                        <span className="font-medium text-accent2">{t[(item.workStatus ?? "WAITING_BRIEF") as "WAITING_BRIEF" | "IN_PROGRESS" | "DONE"]}</span>
                      </p>
                      {item.briefAt ? (
                        <p className="mt-2 text-sm text-slate-400">
                          {t.briefSent} · {formatDateID(item.briefAt, true)}
                        </p>
                      ) : (
                        <>
                          <h3 className="mt-3 font-semibold">{t.briefTitle}</h3>
                          <BriefForm code={order.code} token={token} itemId={item.id} hint={product ? pick(product, "briefHint", lang) : ""} lang={lang} t={t} />
                        </>
                      )}
                      {item.deliveryNote && (
                        <p className="mt-3 whitespace-pre-line rounded-xl bg-white/[0.04] p-3 text-sm text-slate-300">
                          <span className="font-medium text-crisp">{t.note}: </span>
                          {item.deliveryNote}
                        </p>
                      )}
                    </div>
                  )}

                  {canReview(order.status, item) && (
                    <div className="mt-4 border-t border-white/10 pt-4">
                      {reviews.has(item.id) ? (
                        <p className="text-sm text-slate-400">{t[reviews.get(item.id) === "APPROVED" ? "reviewApproved" : reviews.get(item.id) === "REJECTED" ? "reviewRejected" : "reviewPending"]}</p>
                      ) : (
                        <details>
                          <summary className="cursor-pointer font-semibold text-accent2">{t.reviewTitle}</summary>
                          <ReviewForm code={order.code} token={token} itemId={item.id} name={order.buyerName} t={t} />
                        </details>
                      )}
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
          <div className="mt-4 flex items-baseline justify-between px-1">
            <span className="text-slate-400">{t.total}</span>
            <span className="text-2xl font-bold">{formatRupiah(order.total)}</span>
          </div>
          {order.paidAt && (
            <p className="mt-1 px-1 text-right text-xs text-slate-500">
              {t.paidAt}: {formatDateID(order.paidAt, true)}
            </p>
          )}
          {!paid && order.status !== "PENDING" && <p className="mt-6 text-sm text-slate-400">{t.payFirst}</p>}
        </section>

        {profile.whatsapp && (
          <a href={whatsappLink(profile.whatsapp, `${t.code}: ${order.code}`)} target="_blank" rel="noopener noreferrer" className="mt-10 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-accent2">
            <MessageCircle size={16} /> {t.help}
          </a>
        )}
      </div>
    </SiteShell>
  );
}
