"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, Heart, Images, LogOut, Music, Palette, ShieldAlert, Users } from "lucide-react";
import { useCallback, useState } from "react";
import { themeCssVars, type ThemeKey } from "@/config/themes";
import { SPRING } from "@/components/ui/motion";
import { isThemeKey } from "@/config/themes";
import type { AdminData, PublicSetting } from "@/lib/types";
import { ContentTab } from "./tabs/ContentTab";
import { GalleryTab } from "./tabs/GalleryTab";
import { GuestTab } from "./tabs/GuestTab";
import { MusicTab } from "./tabs/MusicTab";
import { ToastProvider } from "./Toast";

const TABS = [
  { key: "content", label: "Konten & Tema", Icon: Palette },
  { key: "gallery", label: "Galeri Foto", Icon: Images },
  { key: "music", label: "Musik & Lirik", Icon: Music },
  { key: "guests", label: "Tamu & RSVP", Icon: Users },
] as const;
type TabKey = (typeof TABS)[number]["key"];

export function AdminDashboard({ initial, defaultPin }: { initial: AdminData; defaultPin: boolean }) {
  const [data, setAll] = useState(initial);
  const [tab, setTab] = useState<TabKey>("content");
  const [previewTheme, setPreviewTheme] = useState<ThemeKey>(isThemeKey(initial.setting.theme) ? initial.setting.theme : "blue");
  const [pinWarning, setPinWarning] = useState(defaultPin);

  const setData = useCallback(<K extends keyof AdminData>(key: K, value: AdminData[K]) => {
    setAll((d) => ({ ...d, [key]: value }));
  }, []);
  const setSetting = useCallback((s: PublicSetting) => {
    setAll((d) => ({ ...d, setting: s }));
    if (isThemeKey(s.theme)) setPreviewTheme(s.theme);
  }, []);

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    window.location.reload();
  };

  return (
    <ToastProvider>
      <div className="theme-bg min-h-[100svh] transition-colors duration-700" style={themeCssVars(previewTheme) as React.CSSProperties}>
        <header className="sticky top-0 z-30 px-3 pt-3 sm:px-6">
          <div className="glass-strong mx-auto max-w-6xl rounded-[1.8rem] px-3 py-3 sm:px-4">
          <div className="flex items-center gap-3 px-1">
            <span className="blob flex h-10 w-10 shrink-0 items-center justify-center bg-gradient-to-br from-accent2 to-accent text-onaccent">
              <Heart className="h-5 w-5 fill-current" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-muted">Panel Admin</p>
              <p className="truncate font-script text-2xl leading-tight text-ink">
                {data.setting.groomNickname} &amp; {data.setting.brideNickname}
              </p>
            </div>
            <a href="/" target="_blank" rel="noopener" className="btn-soft rounded-2xl px-3 py-2 text-sm">
              <ExternalLink className="h-4 w-4" />
              <span className="hidden sm:inline">Lihat Undangan</span>
            </a>
            <button type="button" onClick={logout} className="btn-soft rounded-2xl px-3 py-2 text-sm !text-rose-600">
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>

          <nav className="no-scrollbar mt-3 flex gap-1.5 overflow-x-auto" aria-label="Tab admin">
            {TABS.map(({ key, label, Icon }) => {
              const active = tab === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setTab(key)}
                  className={`relative flex shrink-0 items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-semibold transition-colors ${
                    active ? "text-onaccent" : "bg-ink/5 text-muted hover:text-ink"
                  }`}
                  aria-current={active ? "page" : undefined}
                >
                  {active && <motion.span layoutId="admin-tab" transition={SPRING} className="btn-tactile absolute inset-0 rounded-2xl" />}
                  <Icon className="relative h-4 w-4" />
                  <span className="relative">{label}</span>
                </button>
              );
            })}
          </nav>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-3 pb-24 pt-5 sm:px-6">
          <AnimatePresence>
            {pinWarning && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, height: 0, marginBottom: 0 }}
                transition={SPRING}
                className="mb-5 flex items-center gap-3 rounded-3xl border border-amber-500/40 bg-amber-400/15 px-4 py-3 text-sm text-ink"
              >
                <ShieldAlert className="h-5 w-5 shrink-0 text-amber-500" />
                <span className="flex-1">PIN admin masih bawaan (123456). Segera ganti di bagian <b>Keamanan</b> paling bawah tab Konten & Tema.</span>
                <button type="button" onClick={() => setPinWarning(false)} className="text-xs font-bold underline">
                  Tutup
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <AnimatePresence mode="wait">
            <motion.div
              key={tab}
              initial={{ opacity: 0, y: 24, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -16, scale: 0.98 }}
              transition={SPRING}
            >
              {tab === "content" && (
                <ContentTab data={data} setSetting={setSetting} setData={setData} previewTheme={previewTheme} setPreviewTheme={setPreviewTheme} />
              )}
              {tab === "gallery" && <GalleryTab photos={data.photos} onChange={(p) => setData("photos", p)} />}
              {tab === "music" && <MusicTab setting={data.setting} setSetting={setSetting} />}
              {tab === "guests" && <GuestTab data={data} setData={setData} />}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </ToastProvider>
  );
}
