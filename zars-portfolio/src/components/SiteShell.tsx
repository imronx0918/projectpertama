import type { CSSProperties, ReactNode } from "react";
import type { AccountInfo } from "@/components/account/AccountMenu";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getCustomer } from "@/lib/customer";
import { customerOrders } from "@/lib/customer-data";
import { getProfile } from "@/lib/data";
import { googleEnabled } from "@/lib/google-oauth";
import { dict, formatRupiah, type Lang } from "@/lib/i18n";
import { onlinePayEnabled } from "@/lib/gateway";
import { getLang } from "@/lib/locale";
import { orderUrlOf } from "@/lib/place-order";
import type { ProfileDTO } from "@/lib/types";
import { hexToRgbChannels } from "@/lib/utils";

/** Kerangka halaman publik: warna aksen profil + navbar + footer. */
export async function SiteShell({ children, current, profile }: { children: ReactNode; current?: string; profile?: ProfileDTO }) {
  const [p, lang, customer] = await Promise.all([profile ?? getProfile(), getLang(), getCustomer()]);
  const t = dict[lang];
  const account = customer ? await accountInfo(customer, lang) : googleEnabled() ? null : undefined;
  const accentVars = {
    "--accent": hexToRgbChannels(p.accentPrimary, "230 33 41"),
    "--accent-2": hexToRgbChannels(p.accentSecondary, "240 133 25"),
  } as CSSProperties;
  return (
    <div style={accentVars} className="relative flex min-h-screen flex-col">
      <Navbar lang={lang} t={t.nav} current={current} tAccount={t.account} account={account} />
      <main className="flex-1">{children}</main>
      <Footer profile={p} t={t} onlinePay={onlinePayEnabled()} />
    </div>
  );
}

const MENU_ORDERS = 5;

/** Data menu akun di navbar: 5 pesanan terbaru, sudah dalam bentuk teks siap tampil. */
async function accountInfo(c: { id: string; name: string; email: string; picture: string | null }, lang: Lang): Promise<AccountInfo> {
  const orders = await customerOrders(c.id, MENU_ORDERS + 1);
  const to = dict[lang].order as Record<string, string>;
  return {
    name: c.name,
    email: c.email,
    picture: c.picture,
    more: orders.length > MENU_ORDERS,
    orders: orders.slice(0, MENU_ORDERS).map((o) => ({
      href: orderUrlOf(o),
      title: o.items.map((i) => i.title).join(", "),
      code: o.code,
      status: to[o.status] ?? o.status,
      statusKey: o.status,
      total: formatRupiah(o.total),
    })),
  };
}
