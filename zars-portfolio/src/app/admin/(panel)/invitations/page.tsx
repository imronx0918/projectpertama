import { isTier, TIER_INFO } from "@/invitations/pricing";
import { ExternalLink } from "lucide-react";
import { InvitationRowActions } from "@/components/admin/InvitationRowActions";
import { PageHeader } from "@/components/admin/PageHeader";
import { activeUntil, invitationState } from "@/invitations/state";
import { prisma } from "@/lib/prisma";
import { cn, formatDateID } from "@/lib/utils";

export const metadata = { title: "Undangan" };

const STATE: Record<string, [string, string]> = {
  DRAFT: ["Draf", "bg-slate-100 text-slate-600"],
  ACTIVE: ["Tayang", "bg-emerald-50 text-emerald-700"],
  EXPIRED: ["Berakhir", "bg-amber-50 text-amber-700"],
  DISABLED: ["Nonaktif", "bg-red-50 text-red-700"],
};

export default async function AdminInvitationsPage() {
  const invs = await prisma.invitation.findMany({ orderBy: { createdAt: "desc" }, take: 300, include: { _count: { select: { wishes: true } } } });
  const items = await prisma.orderItem.findMany({
    where: { invitationId: { in: invs.map((i) => i.id) } },
    select: { invitationId: true, variant: true, activeDays: true, order: { select: { status: true, paidAt: true, buyerName: true, code: true } } },
  });
  const now = new Date();
  const rows = invs.map((inv) => {
    const mine = items.filter((i) => i.invitationId === inv.id);
    const paid = mine.filter((i) => i.order.status === "PAID").sort((a, b) => +(b.order.paidAt ?? 0) - +(a.order.paidAt ?? 0))[0];
    const paidAt = paid?.order.paidAt ?? null;
    return { inv, paid, buyer: (paid ?? mine[0])?.order, state: invitationState(inv, paidAt, now, paid?.activeDays ?? 365), until: activeUntil(paidAt, inv.activeUntilOverride, paid?.activeDays ?? 365) };
  });

  return (
    <>
      <PageHeader title="Undangan" description={`${rows.filter((r) => r.state === "ACTIVE").length} tayang · ${rows.filter((r) => r.state === "DRAFT").length} draf (draf tak dibayar terhapus otomatis setelah 14 hari)`} />
      <div className="admin-card overflow-x-auto">
        <table className="w-full text-sm">
          <thead className="border-b border-slate-100 text-left text-xs text-slate-500">
            <tr>
              <th className="p-3">Alamat</th>
              <th className="p-3">Status</th>
              <th className="p-3">Aktif sampai</th>
              <th className="p-3">Pembeli</th>
              <th className="p-3">Ucapan</th>
              <th className="p-3">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={6} className="p-6 text-center text-slate-500">
                  Belum ada undangan.
                </td>
              </tr>
            )}
            {rows.map(({ inv, paid, buyer, state, until }) => (
              <tr key={inv.id} className="border-b border-slate-50 align-top">
                <td className="p-3">
                  <a href={`/u/${inv.slug}`} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-red-700 hover:underline">
                    /u/{inv.slug} <ExternalLink size={12} />
                  </a>
                  <p className="text-xs text-slate-500">
                    {inv.templateKey}
                    {paid && isTier(paid.variant) && ` · ${TIER_INFO[paid.variant].name.id}`} · dibuat {formatDateID(inv.createdAt)}
                  </p>
                </td>
                <td className="p-3">
                  <span className={cn("rounded px-2 py-0.5 text-xs font-medium", STATE[state][1])}>{STATE[state][0]}</span>
                </td>
                <td className="p-3">{until ? formatDateID(until) : "—"}</td>
                <td className="p-3">
                  {buyer ? (
                    <>
                      {buyer.buyerName}
                      <p className="text-xs text-slate-500">{buyer.code}</p>
                    </>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="p-3">{inv._count.wishes}</td>
                <td className="p-3">
                  <InvitationRowActions id={inv.id} disabled={inv.disabled} paid={!!paid} templateKey={inv.templateKey} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}
