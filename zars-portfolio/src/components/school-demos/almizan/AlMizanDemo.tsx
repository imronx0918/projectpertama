"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, BadgeCheck, CalendarRange, CheckCheck, CheckCircle2, Clock, Download, Mail, MapPin, Menu, MessageCircle, Phone, Send, Sun, Users, X,
} from "lucide-react";
import { useEffect, useState, type CSSProperties } from "react";
import { toast } from "sonner";
import { Dialog } from "@/components/ui/Dialog";
import { cn } from "@/lib/utils";
import { MapPanel, PersonAvatar } from "../shared/art";
import { useScrollSpy } from "../shared/useScrollSpy";
import { ANNUAL, BOARD, DAILY, FOUNDATION, NAV, PILLARS, PSB, STATS, UNITS, type Unit } from "./data";

const container = "mx-auto max-w-6xl px-4 sm:px-6";
const ZAMRUD = "#065F46";
const EMAS = "#B45309";

/** Pola bintang delapan (rub el hizb) sebagai latar. */
const pattern = (color: string, opacity: number): CSSProperties => ({
  backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='56' height='56' viewBox='0 0 56 56'><g fill='none' stroke='${color}' stroke-opacity='${opacity}' stroke-width='1'><path d='M16 16h24v24H16z'/><path d='M28 11l17 17-17 17-17-17z'/><circle cx='28' cy='28' r='5'/></g></svg>`,
  )}")`,
  backgroundSize: "56px 56px",
});

/** Lambang yayasan: bintang delapan emas + timbangan (al-mizan). */
function Emblem({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 48" className={className} aria-hidden>
      <rect x="10" y="10" width="28" height="28" fill={EMAS} />
      <rect x="10" y="10" width="28" height="28" fill={EMAS} transform="rotate(45 24 24)" />
      <circle cx="24" cy="24" r="12.5" fill={ZAMRUD} stroke="#FCD34D" strokeWidth="1.5" />
      <path d="M24 16v15M17.5 19.5h13M20 31h8" stroke="#FCD34D" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M17.5 19.5l-2.6 5.5h5.2zM30.5 19.5l-2.6 5.5h5.2z" fill="#FCD34D" />
    </svg>
  );
}

/** Ilustrasi masjid dalam bingkai lengkung untuk hero. */
function MosqueArch({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 360 440" className={className} role="img" aria-label="Ilustrasi masjid pondok pesantren Al-Mizan">
      <path d="M20 440V180C20 92 92 20 180 20s160 72 160 160v260z" fill="#047857" stroke="#FCD34D" strokeWidth="3" />
      <path d="M38 440V182c0-78 64-142 142-142s142 64 142 142v258z" fill="#064E3B" />
      <circle cx="248" cy="112" r="24" fill="#FDE68A" />
      <circle cx="259" cy="104" r="22" fill="#064E3B" />
      {[[110, 96], [140, 70], [200, 84], [92, 140], [286, 160]].map(([x, y]) => (
        <path key={`${x}${y}`} d={`M${x} ${y - 5}l1.5 3.5 3.5 1.5-3.5 1.5-1.5 3.5-1.5-3.5-3.5-1.5 3.5-1.5z`} fill="#FCD34D" />
      ))}
      <path d="M38 360h284v80H38z" fill="#065F46" />
      <rect x="70" y="196" width="22" height="170" fill="#FAFAF9" />
      <path d="M66 196h30l-15-30z" fill="#B45309" />
      <rect x="268" y="196" width="22" height="170" fill="#FAFAF9" />
      <path d="M264 196h30l-15-30z" fill="#B45309" />
      <path d="M110 270c0-44 32-80 70-80s70 36 70 80z" fill="#FCD34D" />
      <path d="M180 190v-22" stroke="#FCD34D" strokeWidth="3" />
      <circle cx="180" cy="164" r="5" fill="#FCD34D" />
      <rect x="100" y="268" width="160" height="98" fill="#FAFAF9" />
      {[126, 166, 206].map((x) => (
        <path key={x} d={`M${x} 366v-46c0-11 7-18 14-18s14 7 14 18v46z`} fill="#065F46" />
      ))}
      <path d="M100 280h160" stroke="#B45309" strokeWidth="4" />
      <path d="M38 392c60-14 120-14 142-6 30 10 90 10 142-6v60H38z" fill="#047857" />
    </svg>
  );
}

/** Menit sejak 00.00 WIB (null sebelum mount agar render server & client sama). */
function useJakartaMinutes() {
  const [minutes, setMinutes] = useState<number | null>(null);
  useEffect(() => {
    const read = () => {
      const parts = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "Asia/Jakarta" }).formatToParts(new Date());
      const get = (t: string) => Number(parts.find((p) => p.type === t)?.value ?? 0);
      setMinutes(get("hour") * 60 + get("minute"));
    };
    read();
    const id = setInterval(read, 60_000);
    return () => clearInterval(id);
  }, []);
  return minutes;
}

function SectionHead({ kicker, title, body, light }: { kicker: string; title: string; body?: string; light?: boolean }) {
  return (
    <div className="max-w-2xl">
      <p className={cn("flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.25em]", light ? "text-amber-300" : "text-[#B45309]")}>
        <span className={cn("h-px w-8", light ? "bg-amber-300/60" : "bg-[#B45309]/60")} /> {kicker}
      </p>
      <h2 className={cn("mt-3 font-serif text-3xl font-semibold leading-tight sm:text-[2.6rem]", light ? "text-white" : "text-[#064E3B]")}>{title}</h2>
      {body && <p className={cn("mt-3 leading-relaxed", light ? "text-emerald-50/80" : "text-stone-600")}>{body}</p>}
    </div>
  );
}

export function AlMizanDemo() {
  const active = useScrollSpy([...NAV.map((n) => n.id), "kontak"]);
  const minutes = useJakartaMinutes();
  const [menuOpen, setMenuOpen] = useState(false);
  const [unitIdx, setUnitIdx] = useState(0);
  const [psbIdx, setPsbIdx] = useState(0);
  const [agendaTab, setAgendaTab] = useState<"harian" | "tahunan">("harian");
  const [chatUnit, setChatUnit] = useState<Unit | null>(null);
  const unit = UNITS[unitIdx]!;
  const psbUnit = UNITS[psbIdx]!;
  const nowIdx = minutes === null ? -1 : DAILY.reduce((acc, d, i) => (d.start <= minutes ? i : acc), DAILY.length - 1);

  return (
    <div className="bg-[#FAFAF9] font-sans text-stone-700 [color-scheme:light] selection:bg-amber-200">
      {/* Navbar */}
      <header className="sticky top-11 z-40 border-b border-stone-200 bg-[#FAFAF9]/95 backdrop-blur">
        <div className={cn(container, "flex h-16 items-center justify-between gap-4")}>
          <a href="#beranda" className="flex min-w-0 items-center gap-2.5">
            <Emblem className="h-10 w-10 shrink-0" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-serif text-base font-semibold text-[#064E3B]">Yayasan {FOUNDATION.short}</span>
              <span className="block truncate text-[11px] text-stone-500">{FOUNDATION.subtitle}</span>
            </span>
          </a>
          <nav aria-label="Menu yayasan" className="hidden items-center gap-0.5 lg:flex">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className={cn("rounded-full px-3 py-1.5 text-sm font-medium transition", active === n.id ? "bg-[#065F46] text-white" : "text-stone-600 hover:text-[#065F46]")}
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href="#psb" className="hidden rounded-full bg-[#B45309] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#92400E] sm:inline-flex">
              Daftar PSB
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="Menu"
              className="grid h-10 w-10 place-items-center rounded-full border border-stone-300 text-[#065F46] lg:hidden"
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="Menu yayasan (HP)" className="border-t border-stone-200 bg-[#FAFAF9] lg:hidden">
            <ul className={cn(container, "grid grid-cols-2 gap-1 py-3")}>
              {[...NAV, { id: "kontak", label: "Kontak" }].map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    onClick={() => setMenuOpen(false)}
                    className={cn("block rounded-xl px-3 py-2.5 text-sm font-medium", active === n.id ? "bg-emerald-50 text-[#065F46]" : "text-stone-700")}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main>
        {/* Hero */}
        <section id="beranda" className="relative scroll-mt-28 overflow-hidden bg-[#064E3B] text-white">
          <div aria-hidden className="absolute inset-0" style={pattern("#FCD34D", 0.12)} />
          <div aria-hidden className="absolute inset-0 bg-gradient-to-r from-[#064E3B] via-[#064E3B]/90 to-transparent" />
          <div className={cn(container, "relative grid items-center gap-10 py-14 md:py-20 lg:grid-cols-12")}>
            <div className="lg:col-span-7">
              <p lang="ar" dir="rtl" className="text-left font-serif text-2xl text-amber-300" style={{ direction: "rtl", unicodeBidi: "isolate" }}>
                بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ
              </p>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.3em] text-amber-200/90">{FOUNDATION.name}</p>
              <h1 className="mt-3 font-serif text-4xl font-semibold leading-[1.12] sm:text-5xl lg:text-[3.4rem]">
                Mendidik generasi Qur&apos;ani yang <em className="text-amber-300">cakap ilmu</em> dan teknologi.
              </h1>
              <p className="mt-5 max-w-xl leading-relaxed text-emerald-50/85">
                Sejak {FOUNDATION.founded}, Al-Mizan menaungi empat unit pendidikan — dari sekolah formal, madrasah diniyah dan tahfidz, hingga balai latihan kerja — dalam satu
                lingkungan pesantren yang hangat.
              </p>
              <ul className="mt-6 flex flex-wrap gap-2">
                {FOUNDATION.motto.map((m) => (
                  <li key={m} className="rounded-full border border-amber-300/40 bg-amber-300/10 px-3 py-1 text-xs font-medium text-amber-100">
                    {m}
                  </li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#unit" className="inline-flex items-center gap-2 rounded-full bg-amber-400 px-5 py-3 text-sm font-semibold text-[#064E3B] transition hover:bg-amber-300">
                  Jelajahi Unit Pendidikan <ArrowRight size={16} />
                </a>
                <a href="#psb" className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/10">
                  Info PSB {PSB.year}
                </a>
              </div>
            </div>
            <div className="mx-auto w-full max-w-xs lg:col-span-5 lg:max-w-sm">
              <MosqueArch className="h-auto w-full drop-shadow-2xl" />
            </div>
          </div>
          <div className="relative border-t border-white/10 bg-black/15">
            <dl className={cn(container, "grid grid-cols-2 divide-white/10 py-2 sm:grid-cols-4 sm:divide-x")}>
              {STATS.map((s) => (
                <div key={s.label} className="flex flex-col-reverse px-2 py-4 text-center sm:px-4">
                  <dt className="text-xs text-emerald-100/80">{s.label}</dt>
                  <dd className="font-serif text-3xl font-semibold text-amber-300">{s.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Profil */}
        <section id="profil" className="scroll-mt-28 py-16 sm:py-24">
          <div className={cn(container, "grid gap-12 lg:grid-cols-12")}>
            <div className="lg:col-span-5">
              <SectionHead kicker="Profil Yayasan" title="Berawal dari majelis taklim kampung." />
              <p className="mt-5 leading-relaxed">
                Yayasan Al-Mizan didirikan pada {FOUNDATION.founded} di lereng selatan Merapi, bermula dari pengajian anak-anak dan majelis taklim warga. Kini yayasan menaungi
                empat unit pendidikan dengan lebih dari 1.200 santri dan siswa dari berbagai daerah di Indonesia.
              </p>
              <blockquote className="mt-6 border-l-2 border-[#B45309] pl-5 font-serif text-xl italic leading-relaxed text-[#064E3B]">
                “Menjadi lembaga pendidikan Islam terpadu yang melahirkan generasi berakhlak Qur&apos;ani, berilmu luas, dan mandiri.”
              </blockquote>
              <p className="mt-2 pl-5 text-xs font-semibold uppercase tracking-widest text-stone-500">Visi Yayasan</p>
            </div>
            <ul className="grid gap-4 lg:col-span-7">
              {PILLARS.map(({ icon: Icon, title, body }, i) => (
                <li key={title} className="flex gap-5 rounded-2xl border border-stone-200 bg-white p-6 transition hover:border-[#065F46]/30">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#065F46] text-amber-300">
                    <Icon size={22} />
                  </span>
                  <div>
                    <p className="font-mono text-xs text-stone-400">Pilar 0{i + 1}</p>
                    <h3 className="font-serif text-xl font-semibold text-[#064E3B]">{title}</h3>
                    <p className="mt-1 text-sm leading-relaxed">{body}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Portal unit pendidikan */}
        <section id="unit" className="scroll-mt-28 border-y border-stone-200 bg-white py-16 sm:py-24">
          <div className={container}>
            <SectionHead kicker="Portal Unit Pendidikan" title="Empat unit, satu ikhtiar." body="Pilih unit untuk melihat jenjang, program unggulan, dan informasi pendaftarannya." />
            <div role="tablist" aria-label="Unit pendidikan" className="mt-8 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:none]">
              {UNITS.map((u, i) => (
                <button
                  key={u.key}
                  type="button"
                  role="tab"
                  id={`unit-tab-${u.key}`}
                  aria-selected={unitIdx === i}
                  aria-controls="unit-panel"
                  onClick={() => setUnitIdx(i)}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition",
                    unitIdx === i ? "border-[#065F46] bg-[#065F46] text-white" : "border-stone-300 bg-[#FAFAF9] text-stone-600 hover:border-[#065F46] hover:text-[#065F46]",
                  )}
                >
                  <u.icon size={16} className={unitIdx === i ? "text-amber-300" : ""} /> {u.tab}
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={unit.key}
                id="unit-panel"
                role="tabpanel"
                aria-labelledby={`unit-tab-${unit.key}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mt-6 grid overflow-hidden rounded-3xl border border-stone-200 lg:grid-cols-5"
              >
                <div className="relative bg-[#065F46] p-7 text-white sm:p-9 lg:col-span-2">
                  <div aria-hidden className="absolute inset-0" style={pattern("#FCD34D", 0.1)} />
                  <div className="relative">
                    <unit.icon size={34} className="text-amber-300" strokeWidth={1.5} />
                    <h3 className="mt-5 font-serif text-2xl font-semibold leading-snug">{unit.name}</h3>
                    <p className="mt-2 text-sm text-emerald-50/80">{unit.level}</p>
                    <dl className="mt-8 grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <dt className="text-emerald-100/70">Peserta didik</dt>
                        <dd className="mt-0.5 font-serif text-xl text-amber-300">{unit.learners}</dd>
                      </div>
                      <div>
                        <dt className="text-emerald-100/70">Status</dt>
                        <dd className="mt-0.5 inline-flex items-center gap-1.5 font-medium">
                          <BadgeCheck size={16} className="text-amber-300" /> {unit.status}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
                <div className="bg-[#FAFAF9] p-7 sm:p-9 lg:col-span-3">
                  <p className="leading-relaxed">{unit.description}</p>
                  <p className="mt-6 text-sm font-semibold text-[#064E3B]">Program unggulan</p>
                  <ul className="mt-3 grid gap-2.5 sm:grid-cols-2">
                    {unit.programs.map((p) => (
                      <li key={p} className="flex gap-2.5 rounded-xl border border-stone-200 bg-white px-3.5 py-3 text-sm">
                        <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#065F46]" /> {p}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-stone-200 pt-5">
                    <p className="text-sm">
                      <span className="block text-xs text-stone-500">Kepala unit</span>
                      <span className="font-semibold text-stone-800">{unit.head}</span>
                    </p>
                    <a
                      href="#psb"
                      onClick={() => setPsbIdx(unitIdx)}
                      className="inline-flex items-center gap-2 rounded-full bg-[#B45309] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#92400E]"
                    >
                      Info pendaftaran unit ini <ArrowRight size={15} />
                    </a>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* Pengurus */}
        <section id="pengurus" className="scroll-mt-28 py-16 sm:py-24">
          <div className={container}>
            <SectionHead kicker="Struktur Organisasi" title="Pengurus Yayasan & Dewan Pengasuh" />
            <div className="mt-12 space-y-8">
              {[
                { label: "Dewan Pembina", people: BOARD.patrons },
                { label: "Dewan Pengasuh", people: BOARD.caretakers },
                { label: "Pengurus Harian Yayasan", people: BOARD.officers },
              ].map((tier, ti) => (
                <div key={tier.label} className="relative">
                  {ti > 0 && <span aria-hidden className="absolute -top-8 left-1/2 h-8 w-px bg-[#B45309]/40" />}
                  <p className="mb-4 text-center text-xs font-semibold uppercase tracking-[0.25em] text-[#B45309]">{tier.label}</p>
                  <ul className="flex flex-wrap justify-center gap-4">
                    {tier.people.map((p) => (
                      <li key={p.name} className="w-full max-w-[15rem] rounded-2xl border border-stone-200 bg-white p-5 text-center sm:w-60">
                        <PersonAvatar
                          variant={p.variant}
                          bg="#ECFDF5"
                          shirt={ZAMRUD}
                          hair={p.variant === "hijab" ? "#B45309" : "#1C1917"}
                          skin="#D9A27E"
                          className="mx-auto h-20 w-20 rounded-full ring-4 ring-amber-100"
                        />
                        <p className="mt-3 font-serif text-[15px] font-semibold leading-snug text-[#064E3B]">{p.name}</p>
                        <p className="mt-0.5 text-xs text-stone-500">{p.role}</p>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
              <div className="relative">
                <span aria-hidden className="absolute -top-8 left-1/2 h-8 w-px bg-[#B45309]/40" />
                <p className="mb-4 text-center text-xs font-semibold uppercase tracking-[0.25em] text-[#B45309]">Kepala Unit</p>
                <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
                  {UNITS.map((u) => (
                    <li key={u.key} className="flex items-center gap-3 rounded-2xl bg-[#065F46] p-4 text-white">
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-white/10 text-amber-300">
                        <u.icon size={19} />
                      </span>
                      <span className="min-w-0 leading-tight">
                        <span className="block text-sm font-semibold">{u.head}</span>
                        <span className="block truncate text-xs text-emerald-100/80">{u.tab}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* Kegiatan */}
        <section id="kegiatan" className="relative scroll-mt-28 overflow-hidden bg-[#064E3B] py-16 text-white sm:py-24">
          <div aria-hidden className="absolute inset-0" style={pattern("#FCD34D", 0.07)} />
          <div className={cn(container, "relative")}>
            <div className="flex flex-wrap items-end justify-between gap-6">
              <SectionHead light kicker="Kehidupan Pesantren" title="Jadwal kegiatan & agenda yayasan" />
              <div role="tablist" aria-label="Jenis jadwal" className="inline-flex rounded-full bg-white/10 p-1">
                {(
                  [
                    ["harian", "Kegiatan Harian", Sun],
                    ["tahunan", "Agenda Tahunan", CalendarRange],
                  ] as const
                ).map(([k, label, Icon]) => (
                  <button
                    key={k}
                    type="button"
                    role="tab"
                    aria-selected={agendaTab === k}
                    onClick={() => setAgendaTab(k)}
                    className={cn("inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium transition", agendaTab === k ? "bg-amber-400 text-[#064E3B]" : "text-emerald-50 hover:bg-white/10")}
                  >
                    <Icon size={15} /> {label}
                  </button>
                ))}
              </div>
            </div>

            {agendaTab === "harian" ? (
              <ol className="mt-10 grid gap-x-8 md:grid-cols-2">
                {DAILY.map((d, i) => (
                  <li key={d.time} className={cn("flex gap-4 border-b border-white/10 py-3.5", i === nowIdx && "-mx-3 rounded-xl border-transparent bg-amber-300/15 px-3")}>
                    <span className="w-14 shrink-0 font-mono text-sm font-semibold tabular-nums text-amber-300">{d.time}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-medium">{d.title}</span>
                      <span className="block text-xs text-emerald-100/70">{d.place}</span>
                    </span>
                    {i === nowIdx && (
                      <span className="inline-flex h-fit shrink-0 items-center gap-1.5 rounded-full bg-amber-400 px-2.5 py-1 text-[11px] font-bold text-[#064E3B]">
                        <Clock size={12} /> Saat ini
                      </span>
                    )}
                  </li>
                ))}
              </ol>
            ) : (
              <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {ANNUAL.map((a) => (
                  <li key={a.title} className="rounded-2xl bg-white/[0.06] p-5 ring-1 ring-white/10">
                    <p className="text-xs font-semibold uppercase tracking-wider text-amber-300">{a.hijri}</p>
                    <p className="text-xs text-emerald-100/70">{a.month}</p>
                    <p className="mt-3 font-serif text-lg leading-snug">{a.title}</p>
                  </li>
                ))}
              </ul>
            )}
            <p className="mt-6 text-xs text-emerald-100/60">Jadwal harian berlaku untuk santri mukim. Waktu shalat menyesuaikan jadwal setempat (WIB).</p>
          </div>
        </section>

        {/* PSB */}
        <section id="psb" className="scroll-mt-28 py-16 sm:py-24">
          <div className={container}>
            <SectionHead kicker={`Penerimaan Santri & Siswa Baru ${PSB.year}`} title="Bergabung bersama keluarga besar Al-Mizan." />
            <div className="mt-6 flex flex-wrap gap-3">
              {PSB.waves.map((w) => (
                <span key={w.name} className={cn("inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm", w.open ? "bg-[#065F46] text-white" : "border border-stone-300 text-stone-600")}>
                  {w.open && <span className="h-2 w-2 animate-pulse rounded-full bg-amber-300" />}
                  <b className="font-semibold">{w.name}</b> {w.date}
                  {w.open && <span className="rounded-full bg-amber-400 px-2 py-0.5 text-[11px] font-bold text-[#064E3B]">Dibuka</span>}
                </span>
              ))}
            </div>

            <div className="mt-8 grid gap-6 lg:grid-cols-12">
              <fieldset className="lg:col-span-5">
                <legend className="mb-3 text-sm font-semibold text-[#064E3B]">1. Pilih unit tujuan</legend>
                <div className="grid gap-2.5">
                  {UNITS.map((u, i) => (
                    <label
                      key={u.key}
                      className={cn(
                        "flex cursor-pointer items-center gap-3 rounded-2xl border p-4 transition has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-[#065F46]/40",
                        psbIdx === i ? "border-[#065F46] bg-emerald-50" : "border-stone-200 bg-white hover:border-[#065F46]/40",
                      )}
                    >
                      <input type="radio" name="psb-unit" checked={psbIdx === i} onChange={() => setPsbIdx(i)} className="sr-only" />
                      <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", psbIdx === i ? "bg-[#065F46] text-amber-300" : "bg-stone-100 text-stone-500")}>
                        <u.icon size={19} />
                      </span>
                      <span className="min-w-0 flex-1 leading-tight">
                        <span className="block font-semibold text-stone-800">{u.name}</span>
                        <span className="block text-xs text-stone-500">Kuota: {u.quota}</span>
                      </span>
                      <span className={cn("h-4 w-4 shrink-0 rounded-full border-2", psbIdx === i ? "border-[#065F46] bg-[#065F46] shadow-[inset_0_0_0_2px_#ECFDF5]" : "border-stone-300")} />
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="rounded-3xl border border-stone-200 bg-white p-6 sm:p-8 lg:col-span-7">
                <p className="text-sm font-semibold text-[#064E3B]">2. Informasi pendaftaran</p>
                <h3 className="mt-1 font-serif text-2xl font-semibold text-[#064E3B]">{psbUnit.name}</h3>
                <p className="mt-1 text-sm text-stone-500">{psbUnit.level}</p>
                <ul className="mt-5 grid gap-3 sm:grid-cols-3">
                  {PSB.tracks.map((t) => (
                    <li key={t.name} className="rounded-2xl bg-[#FAFAF9] p-4 ring-1 ring-stone-200">
                      <p className="font-semibold text-[#065F46]">{t.name}</p>
                      <p className="mt-1 text-xs leading-relaxed text-stone-600">{t.body}</p>
                    </li>
                  ))}
                </ul>
                <p className="mt-6 text-sm font-semibold text-stone-800">Berkas yang disiapkan</p>
                <ul className="mt-2 grid gap-2 sm:grid-cols-2">
                  {PSB.requirements.map((r) => (
                    <li key={r} className="flex gap-2 text-sm">
                      <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-[#065F46]" /> {r}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 grid gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => setChatUnit(psbUnit)}
                    className="inline-flex items-center justify-center gap-2 rounded-full bg-[#16A34A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#15803D]"
                  >
                    <MessageCircle size={17} /> Konsultasi Panitia via WhatsApp
                  </button>
                  <button
                    type="button"
                    onClick={() => toast.info("Pada website asli, brosur PSB dapat diunduh dalam format PDF.")}
                    className="inline-flex items-center justify-center gap-2 rounded-full border border-stone-300 px-5 py-3 text-sm font-semibold text-stone-700 transition hover:bg-stone-50"
                  >
                    <Download size={17} /> Unduh Brosur PSB
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="kontak" className="scroll-mt-28 bg-[#022C22] text-emerald-50/80">
        <div className={cn(container, "grid gap-10 py-14 lg:grid-cols-12")}>
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <Emblem className="h-12 w-12" />
              <p className="font-serif text-lg font-semibold leading-tight text-white">{FOUNDATION.name}</p>
            </div>
            <p className="mt-4 text-sm leading-relaxed">{FOUNDATION.motto.join(" · ")}</p>
          </div>
          <div className="space-y-3 text-sm lg:col-span-4">
            <h3 className="font-serif text-base font-semibold text-white">Sekretariat Yayasan</h3>
            <p className="flex gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-amber-300" /> {FOUNDATION.address}
            </p>
            <p className="flex items-center gap-2.5">
              <Phone size={16} className="shrink-0 text-amber-300" /> {FOUNDATION.phone}
            </p>
            <p className="flex items-center gap-2.5">
              <Mail size={16} className="shrink-0 text-amber-300" /> {FOUNDATION.email}
            </p>
            <p className="flex items-center gap-2.5">
              <Users size={16} className="shrink-0 text-amber-300" /> Kunjungan wali santri: Ahad, 08.00–15.00 WIB
            </p>
          </div>
          <div className="lg:col-span-4">
            <h3 className="font-serif text-base font-semibold text-white">Lokasi Pesantren</h3>
            <MapPanel query={FOUNDATION.mapQuery} label={`Yayasan ${FOUNDATION.short}`} pinColor={ZAMRUD} className="mt-3 h-44" />
          </div>
        </div>
        <p className="border-t border-white/10 py-5 text-center text-xs text-emerald-100/60">
          © 2026 {FOUNDATION.name}. Demo template Al-Mizan Terpadu oleh zars.my.id — seluruh data bersifat fiktif.
        </p>
      </footer>

      {/* Simulasi chat WhatsApp panitia */}
      <Dialog
        open={chatUnit !== null}
        onClose={() => setChatUnit(null)}
        title={<span className="text-white">Panitia PSB Al-Mizan</span>}
        description={<span className="text-emerald-100">online · {FOUNDATION.psbWhatsapp}</span>}
        className="max-w-md bg-[#ECE5DD] text-stone-800"
        headerClassName="bg-[#075E54] text-white"
      >
        {chatUnit && (
          <div className="-mx-5 -mb-5 sm:-mx-6 sm:-mb-6">
            <div className="space-y-3 px-4 py-5">
              <p className="mx-auto w-fit rounded-md bg-white/80 px-2 py-0.5 text-[11px] text-stone-500">Hari ini</p>
              <div className="ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-[#DCF8C6] px-3 py-2 text-sm shadow-sm">
                Assalamu&apos;alaikum, Panitia PSB Al-Mizan. Saya ingin bertanya tentang pendaftaran <b>{chatUnit.name}</b> tahun ajaran {PSB.year}. Mohon informasi jadwal tes
                dan rincian biayanya. Terima kasih.
                <span className="mt-1 flex items-center justify-end gap-1 text-[10px] text-stone-500">
                  09.41 <CheckCheck size={13} className="text-sky-500" />
                </span>
              </div>
              <div className="max-w-[85%] rounded-lg rounded-tl-none bg-white px-3 py-2 text-sm shadow-sm">
                Wa&apos;alaikumussalam warahmatullah. Terima kasih telah menghubungi Panitia PSB Al-Mizan. Silakan sampaikan nama calon santri dan asal sekolah, kami balas pada
                jam layanan 08.00–16.00 WIB.
                <span className="mt-1 block text-right text-[10px] text-stone-500">09.42</span>
              </div>
            </div>
            <div className="flex items-center gap-2 bg-[#F0F0F0] px-3 py-3">
              <span className="flex-1 rounded-full bg-white px-4 py-2 text-sm text-stone-400">Ketik pesan</span>
              <span className="grid h-10 w-10 place-items-center rounded-full bg-[#075E54] text-white">
                <Send size={17} />
              </span>
            </div>
            <p className="bg-amber-50 px-4 py-3 text-xs leading-relaxed text-amber-900">
              Simulasi demo — pada website asli, tombol konsultasi langsung membuka WhatsApp panitia dengan pesan yang sudah terisi.
            </p>
          </div>
        )}
      </Dialog>
    </div>
  );
}
