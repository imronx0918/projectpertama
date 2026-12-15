import type { Metadata, Viewport } from "next";
import "./globals.css";
import { AppShell } from "@/components/AppShell";
import { engineInfo } from "@/lib/ai/client";

export const metadata: Metadata = {
  title: { default: "SAPP — Sistem Automasi Perangkat Pembelajaran", template: "%s · SAPP" },
  description: "Susun CP-TP-ATP, Prota, Promes, Modul Ajar, KKTP, LKPD, dan Asesmen Kurikulum Merdeka dari daftar isi buku pegangan.",
};

export const viewport: Viewport = { themeColor: "#0e634a", width: "device-width", initialScale: 1 };

export const dynamic = "force-dynamic";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  const ai = engineInfo();
  return (
    <html lang="id">
      <body>
        <AppShell engine={ai.engine} model={ai.model}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
