import type { Metadata } from "next";
import { SiteShell } from "@/components/SiteShell";
import { CartView } from "@/components/shop/CartView";
import { getActiveProducts } from "@/lib/data";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import { snapScriptUrl } from "@/lib/midtrans";

export async function generateMetadata(): Promise<Metadata> {
  return { title: dict[await getLang()].cart.title, robots: { index: false } };
}

export default async function CartPage() {
  const [products, lang] = await Promise.all([getActiveProducts(), getLang()]);
  return (
    <SiteShell>
      <section className="container max-w-5xl pb-24 pt-32">
        <h1 className="section-title">{dict[lang].cart.title}</h1>
        <CartView products={products} lang={lang} snapUrl={snapScriptUrl()} clientKey={process.env.MIDTRANS_CLIENT_KEY ?? ""} manual={!process.env.MIDTRANS_SERVER_KEY} />
      </section>
    </SiteShell>
  );
}
