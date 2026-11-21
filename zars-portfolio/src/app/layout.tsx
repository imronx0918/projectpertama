import type { Metadata, Viewport } from "next";
import { GeistMono } from "geist/font/mono";
import { GeistSans } from "geist/font/sans";
import { Toaster } from "sonner";
import "./globals.css";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "https://zars.my.id";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: "zars.my.id — Full-Stack Developer & System Architect", template: "%s · zars.my.id" },
  description:
    "Portfolio of Zars: web platforms, Linux infrastructure, and IoT systems engineered to be fast, secure, and observable.",
  openGraph: { type: "website", url: siteUrl, siteName: "zars.my.id" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = { themeColor: "#090D16", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${GeistSans.variable} ${GeistMono.variable}`}>
      <body>
        {children}
        <Toaster position="bottom-right" theme="dark" richColors closeButton />
      </body>
    </html>
  );
}
