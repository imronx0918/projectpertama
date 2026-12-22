import { ArrowLeft, Download, Mail, MessageCircle, Paperclip } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarkPaidForm } from "@/components/admin/MarkPaidForm";
import { PageHeader } from "@/components/admin/PageHeader";
import { WorkStatusForm } from "@/components/admin/WorkStatusForm";
import { GATEWAY_LABEL } from "@/lib/gateway";
import { formatRupiah } from "@/lib/i18n";
import { parseJsonList } from "@/lib/json-list";
import { STATUS_CLS, STATUS_LABEL, WORK_LABEL } from "@/lib/order-status";
import { prisma } from "@/lib/prisma";
import { cn, formatDateID, whatsappLink } from "@/lib/utils";

export const metadata = { title: "Detail Pesanan" };

export default async function AdminOrderPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) notFound();
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://zars.my.id").replace(/\/$/, "");
  const buyerLink = `${site}/order/${order.code}?t=${order.accessToken}`;

  return (
    <>
      <Link href="/admin/orders" className="mb-4 inline-flex items-center gap-1 text-sm text-slate-500 hover:text-slate-900">
        <ArrowLeft size={15} /> Semua pesanan
      </Link>
      <PageHeader title={order.code} description={`Dibuat ${formatDateID(order.createdAt, true)}${order.paidAt ? ` · lunas ${formatDateID(order.paidAt, true)}` : ""}`} />

      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          {order.items.map((item) => {
            const files = parseJsonList(item.briefFiles);
            return (
              <section key={item.id} className="admin-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <p className="font-medium">{item.title}</p>
                    <p className="text-xs text-slate-500">
                      {item.type === "DIGITAL"
                        ? `Digital · diunduh ${item.downloadCount}/10 kali`
                        : `${item.type === "INVITATION" ? "Undangan" : "Jasa"}${item.workStatus != null ? ` · ${WORK_LABEL[item.workStatus]}` : " · swalayan"}`}
                    </p>
                    {(JSON.parse(item.addons || "[]") as { name: string; price: number }[]).map((a) => (
                      <p key={a.name} className="text-xs text-slate-600">
                        + {a.name} ({formatRupiah(a.price)})
                      </p>
                    ))}
                  </div>
                  <p className="font-semibold">{formatRupiah(item.price)}</p>
                </div>
                {item.workStatus != null && order.status === "PAID" && (
                  <div className="mt-4 border-t border-slate-100 pt-4">
                    {item.briefAt ? (
                      <>
                        <p className="text-xs text-slate-500">Brief dikirim {formatDateID(item.briefAt, true)}</p>
                        <p className="mt-2 whitespace-pre-line rounded-lg bg-slate-50 p-3 text-sm">{item.brief}</p>
                        {files.length > 0 && (
                          <ul className="mt-2 flex flex-wrap gap-2">
                            {files.map((f, n) => (
                              <li key={f}>
                                <a href={`/api/admin/brief-file/${item.id}/${n}`} className="admin-btn-secondary px-3 py-1.5 text-xs">
                                  <Paperclip size={13} /> Lampiran {n + 1} ({f.split(".").pop()})
                                </a>
                              </li>
                            ))}
                          </ul>
                        )}
                      </>
                    ) : (
                      <p className="text-sm text-orange-700">Pembeli belum mengirim brief.</p>
                    )}
                    <WorkStatusForm itemId={item.id} status={item.workStatus} note={item.deliveryNote} />
                  </div>
                )}
              </section>
            );
          })}
        </div>

        <aside className="space-y-4">
          <section className="admin-card space-y-3 p-5 text-sm">
            <div className="flex items-center justify-between">
              <span className={cn("rounded px-2 py-0.5 text-xs font-medium", STATUS_CLS[order.status])}>{STATUS_LABEL[order.status] ?? order.status}</span>
              <span className="text-lg font-bold">{formatRupiah(order.total)}</span>
            </div>
            <p className="text-xs text-slate-500">
              Cara bayar: {GATEWAY_LABEL[order.paymentMethod] ?? order.paymentMethod}
              {order.paymentType && ` · ${order.paymentType}`}
            </p>
            <hr className="border-slate-100" />
            <p className="font-medium">{order.buyerName}</p>
            <a href={`mailto:${order.buyerEmail}`} className="flex items-center gap-2 text-red-700 hover:underline">
              <Mail size={14} /> {order.buyerEmail}
            </a>
            <a href={whatsappLink(order.buyerWhatsapp, `Halo ${order.buyerName}, terkait pesanan ${order.code} di zars.my.id`)} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 text-red-700 hover:underline">
              <MessageCircle size={14} /> {order.buyerWhatsapp}
            </a>
            <p className="text-xs text-slate-500">Bahasa pembeli: {order.lang === "en" ? "English" : "Indonesia"}</p>
          </section>
          {order.status === "PENDING" && order.paymentMethod === "MANUAL" && <MarkPaidForm orderId={order.id} total={formatRupiah(order.total)} />}
          <section className="admin-card space-y-2 p-5 text-sm">
            <p className="font-medium">Link halaman pesanan pembeli</p>
            <p className="break-all rounded bg-slate-50 p-2 font-mono text-[11px]">{buyerLink}</p>
            <p className="text-xs text-slate-500">Kirim ulang ke pembeli bila ia kehilangan link (untuk unduh / brief).</p>
            <a href={buyerLink} target="_blank" rel="noopener noreferrer" className="admin-btn-secondary w-full">
              <Download size={14} /> Buka sebagai pembeli
            </a>
          </section>
        </aside>
      </div>
    </>
  );
}
