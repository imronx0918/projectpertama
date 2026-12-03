import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Toaster } from "sonner";
import { TapDiag } from "@/components/TapDiag";
import { getLang } from "@/lib/locale";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zars.my.id";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "ZARS — Developer, Desainer Grafis & Video Editor", template: "%s · zars.my.id" },
  description:
    "Portofolio & toko kreatif Zars: website, desain grafis, editing video, dan Office — plus produk digital dan jasa kreatif.",
  openGraph: { type: "website", url: siteUrl, siteName: "zars.my.id" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#120E0F", colorScheme: "dark" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang={await getLang()} className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        {children}
        <TapDiag />
        <Toaster position="bottom-right" theme="dark" richColors closeButton />
      </body>
    </html>
  );
}
