import { ChevronRight, UserRound } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { SiteShell } from "@/components/SiteShell";
import { AccountButtons } from "@/components/account/AccountButtons";
import { AccountGuide } from "@/components/account/AccountMenu";
import { GoogleButton } from "@/components/account/GoogleButton";
import { getCustomer } from "@/lib/customer";
import { customerOrders } from "@/lib/customer-data";
import { googleEnabled } from "@/lib/google-oauth";
import { dict, formatRupiah } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import { orderUrlOf } from "@/lib/place-order";
import { cn, formatDateID } from "@/lib/utils";

export const metadata: Metadata = { title: "Akun", robots: { index: false, follow: false } };

const STATUS: Record<string, string> = { PAID: "text-emerald-300", PENDING: "text-accent2", EXPIRED: "text-slate-400", FAILED: "text-accent" };

export default async function AccountPage({ searchParams }: { searchParams: Promise<{ gagal?: string }> }) {
  const [{ gagal }, lang, customer] = await Promise.all([searchParams, getLang(), getCustomer()]);
  const t = dict[lang].account;
  const to = dict[lang].order;

  if (!customer) {
    return (
      <SiteShell>
        <div className="container max-w-md pb-24 pt-36 text-center">
          <UserRound size={40} className="mx-auto text-accent2" />
          <h1 className="mt-4 text-2xl font-bold">{t.loginTitle}</h1>
          {gagal && <p className="mt-4 rounded-xl border border-accent/40 bg-accent/10 p-3 text-sm">{gagal === "batal" ? t.canceled : t.failed}</p>}
          {googleEnabled() ? (
            <>
              <p className="mt-3 text-sm text-slate-400">{t.loginHint}</p>
              <GoogleButton next="/akun" label={t.google} className="mt-6 w-full" />
              <AccountGuide t={t} className="mt-6" />
            </>
          ) : (
            <p className="mt-3 text-sm text-slate-400">{t.notReady}</p>
          )}
        </div>
      </SiteShell>
    );
  }

  const orders = await customerOrders(customer.id);
  return (
    <SiteShell>
      <div className="container max-w-3xl pb-24 pt-32">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {customer.picture ? <img src={customer.picture} alt="" referrerPolicy="no-referrer" className="h-14 w-14 rounded-full" /> : <UserRound size={40} className="text-accent2" />}
            <div>
              <h1 className="text-2xl font-bold">{customer.name}</h1>
              <p className="text-sm text-slate-400">{customer.email}</p>
            </div>
          </div>
          <AccountButtons t={t} />
        </div>

        <h2 className="mt-10 text-lg font-semibold">{t.orders}</h2>
        {orders.length === 0 ? (
          <p className="mt-4 rounded-2xl border border-white/10 bg-white/[0.03] p-5 text-sm text-slate-400">{t.noOrders.replace("{email}", customer.email)}</p>
        ) : (
          <ul className="mt-4 space-y-3">
            {orders.map((o) => (
              <li key={o.id}>
                <Link href={orderUrlOf(o)} className="glass flex items-center gap-4 rounded-2xl p-5 transition hover:border-accent/50">
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{o.items.map((i) => i.title).join(", ")}</p>
                    <p className="mt-1 text-xs text-slate-500">
                      <span className="font-mono">{o.code}</span> · {formatDateID(o.createdAt)} · <span className={cn("font-medium", STATUS[o.status])}>{to[o.status as "PAID" | "PENDING" | "EXPIRED" | "FAILED"] ?? o.status}</span>
                    </p>
                  </div>
                  <span className="font-semibold">{formatRupiah(o.total)}</span>
                  <ChevronRight size={18} className="text-slate-500" aria-label={t.open} />
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </SiteShell>
  );
}
