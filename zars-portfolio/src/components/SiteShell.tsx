import type { CSSProperties, ReactNode } from "react";
import { Footer } from "@/components/Footer";
import { Navbar } from "@/components/Navbar";
import { getProfile } from "@/lib/data";
import { dict } from "@/lib/i18n";
import { getLang } from "@/lib/locale";
import type { ProfileDTO } from "@/lib/types";
import { hexToRgbChannels } from "@/lib/utils";

/** Kerangka halaman publik: warna aksen profil + navbar + footer. */
export async function SiteShell({ children, current, profile }: { children: ReactNode; current?: string; profile?: ProfileDTO }) {
  const [p, lang] = await Promise.all([profile ?? getProfile(), getLang()]);
  const t = dict[lang];
  const accentVars = {
    "--accent": hexToRgbChannels(p.accentPrimary, "230 33 41"),
    "--accent-2": hexToRgbChannels(p.accentSecondary, "240 133 25"),
  } as CSSProperties;
  return (
    <div style={accentVars} className="relative flex min-h-screen flex-col">
      <Navbar lang={lang} t={t.nav} current={current} />
      <main className="flex-1">{children}</main>
      <Footer profile={p} t={t} />
    </div>
  );
}
