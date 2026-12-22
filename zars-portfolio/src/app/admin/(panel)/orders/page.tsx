import { Receipt } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/admin/PageHeader";
import { dokuProduction } from "@/lib/doku";
import { activeGateway, GATEWAY_LABEL } from "@/lib/gateway";
import { formatRupiah } from "@/lib/i18n";
import { isProduction } from "@/lib/ipaymu";
import { STATUS_CLS, STATUS_LABEL } from "@/lib/order-status";
import { prisma } from "@/lib/prisma";
import { cn, formatDateID } from "@/lib/utils";

export const metadata = { title: "Pesanan" };

const FILTERS = ["", "PAID", "PENDING", "EXPIRED", "FAILED"] as const;

export default async function AdminOrdersPage({ searchParams }: { searchParams: Promise<{ status?: string }> }) {
  const { status = "" } = await searchParams;
  const where = FILTERS.includes(status as (typeof FILTERS)[number]) && status ? { status } : {};
  const [orders, paid] = await Promise.all([
    prisma.order.findMany({ where, orderBy: { createdAt: "desc" }, take: 200, include: { items: { select: { type: true, workStatus: true, addons: true } } } }),
    prisma.order.aggregate({ where: { status: "PAID" }, _sum: { total: true }, _count: true }),
  ]);
  const gateway = activeGateway();
  const live = gateway === "DOKU" ? dokuProduction() : isProduction();
  const site = (process.env.NEXT_PUBLIC_SITE_URL ?? "https://zars.my.id").replace(/\/$/, "");

  return (
    <>
      <PageHeader title="Pesanan" description={`${paid._count} pesanan lunas · pendapatan ${formatRupiah(paid._sum.total ?? 0)}`} />

      <section className="admin-card mb-4 grid gap-3 p-4 text-sm sm:grid-cols-3">
        <div>
          <p className="text-xs text-slate-500">Mode pembayaran</p>
          <p className="font-medium">{!gateway ? "Transfer manual" : live ? "Production (uang sungguhan)" : "Sandbox (uji coba)"}</p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Penyedia</p>
          <p className={cn("font-medium", gateway ? "text-emerald-700" : "text-red-600")}>{gateway ? GATEWAY_LABEL[gateway] : "Belum diisi di .env — checkout pakai transfer manual"}</p>
        </div>
        <div className="min-w-0">
          <p className="text-xs text-slate-500">URL pemberitahuan (isi di dasbor {gateway === "IPAYMU" ? "iPaymu" : "DOKU"})</p>
          <p className="truncate font-mono text-xs">{site}/api/{gateway === "IPAYMU" ? "ipaymu" : "doku"}/notify</p>
        </div>
      </section>

      <nav className="mb-4 flex flex-wrap gap-1">
        {FILTERS.map((f) => (
          <Link key={f || "all"} href={f ? `/admin/orders?status=${f}` : "/admin/orders"} className={cn("rounded-lg px-3 py-1.5 text-sm", status === f ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100")}>
            {f ? STATUS_LABEL[f] : "Semua"}
          </Link>
        ))}
      </nav>

      {orders.length === 0 ? (
        <div className="admin-card flex flex-col items-center gap-3 p-12 text-center">
          <Receipt size={32} className="text-slate-300" />
          <p className="font-medium">Belum ada pesanan.</p>
        </div>
      ) : (
        <div className="admin-card overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-slate-200 bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Kode</th>
                <th className="px-4 py-3 font-medium">Pembeli</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Jasa / tambahan</th>
                <th className="px-4 py-3 font-medium">Tanggal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {orders.map((o) => {
                const services = o.items.filter((i) => i.type === "SERVICE");
                const open = services.filter((i) => i.workStatus !== "DONE").length;
                return (
                  <tr key={o.id} className="hover:bg-slate-50/60">
                    <td className="px-4 py-3">
                      <Link href={`/admin/orders/${o.id}`} className="font-mono text-red-700 hover:underline">
                        {o.code}
                      </Link>
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-medium">{o.buyerName}</p>
                      <p className="text-xs text-slate-500">{o.buyerEmail}</p>
                    </td>
                    <td className="px-4 py-3 font-medium">{formatRupiah(o.total)}</td>
                    <td className="px-4 py-3">
                      <span className={cn("rounded px-2 py-0.5 text-xs font-medium", STATUS_CLS[o.status])}>{STATUS_LABEL[o.status] ?? o.status}</span>
                      {o.paymentMethod === "MANUAL" && <span className="ml-1 rounded bg-slate-100 px-2 py-0.5 text-xs text-slate-600">Manual</span>}
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      {services.length ? (o.status === "PAID" && open ? `${open} belum selesai` : `${services.length} jasa`) : addonNames(o.items).length ? "" : "—"}
                      {addonNames(o.items).map((n) => (
                        <span key={n} className="mr-1 mt-1 inline-block rounded bg-amber-50 px-1.5 py-0.5 text-amber-800">
                          + {n}
                        </span>
                      ))}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-xs text-slate-500">{formatDateID(o.createdAt, true)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

/** Nama add-on dari snapshot item (JSON); add-on manual seperti Kilat & domain harus terlihat di daftar. */
function addonNames(items: { addons: string }[]): string[] {
  return items.flatMap((i) => {
    try {
      return (JSON.parse(i.addons || "[]") as { name?: string }[]).map((a) => String(a.name ?? ""));
    } catch {
      return [];
    }
  });
}
