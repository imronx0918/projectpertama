"use client";

import {
  ArrowRight, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock, ExternalLink, Eye, FileText, Mail, MapPin, Megaphone, Menu, Phone,
  Quote, ShieldCheck, Target, UserCheck, X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { CountUp } from "@/components/ui/CountUp";
import { Dialog } from "@/components/ui/Dialog";
import { cn } from "@/lib/utils";
import { MapPanel, PersonAvatar, Scene, Signature } from "../shared/art";
import { useScrollSpy } from "../shared/useScrollSpy";
import {
  ARTICLES, EXTRAS, GALLERY, GOALS, MISSIONS, NAV, PRINCIPAL, PROGRAMS, QUICK_LINKS, SCHOOL, STATS, TICKER, VISION, type Article,
} from "./data";

const container = "mx-auto max-w-6xl px-4 sm:px-6";
const eyebrow = "text-xs font-semibold uppercase tracking-[0.22em] text-[#1E3A8A]";
const heading = "mt-3 font-serif text-3xl font-bold leading-tight text-gray-900 sm:text-4xl";

/** Lambang sekolah: perisai, bintang, buku terbuka. */
function Crest({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 72" className={className} aria-hidden>
      <path d="M32 2l28 10v24c0 18-13 29-28 34C17 65 4 54 4 36V12z" fill="#1E3A8A" stroke="#F59E0B" strokeWidth="3" />
      <path d="M32 9l21 7.5V36c0 13.5-9.6 22-21 26-11.4-4-21-12.5-21-26V16.5z" fill="#172554" />
      <path d="M32 15l2.6 5.4 5.9.8-4.3 4.1 1 5.8-5.2-2.8-5.2 2.8 1-5.8-4.3-4.1 5.9-.8z" fill="#FBBF24" />
      <path d="M16 40c6-3 11-3 16 0 5-3 10-3 16 0v13c-6-3-11-3-16 0-5-3-10-3-16 0z" fill="#fff" />
      <path d="M32 40v13" stroke="#1E3A8A" strokeWidth="1.5" />
    </svg>
  );
}

/** Ilustrasi gedung sekolah untuk hero. */
function SchoolBuilding({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 480 320" className={className} role="img" aria-label="Ilustrasi gedung SMP Negeri 1 Harapan Bangsa">
      <circle cx="400" cy="62" r="30" fill="#FDE68A" opacity="0.9" />
      <path d="M0 270h480v50H0z" fill="#BFDBFE" />
      <path d="M0 282h480" stroke="#93C5FD" strokeWidth="2" strokeDasharray="10 8" />
      <circle cx="36" cy="232" r="30" fill="#4ADE80" />
      <circle cx="62" cy="246" r="24" fill="#22C55E" />
      <rect x="44" y="250" width="6" height="22" fill="#92400E" />
      <circle cx="444" cy="236" r="26" fill="#22C55E" />
      <rect x="441" y="250" width="6" height="22" fill="#92400E" />
      <path d="M60 150h360v120H60z" fill="#fff" />
      <path d="M44 152L240 96l196 56z" fill="#1E3A8A" />
      {[84, 122, 320, 358].map((x) =>
        [170, 214].map((y) => <rect key={`${x}-${y}`} x={x} y={y} width="26" height="30" rx="2" fill="#93C5FD" stroke="#1E3A8A" strokeWidth="2" />),
      )}
      <path d="M176 136h128v134H176z" fill="#EFF6FF" />
      <path d="M166 138l74-44 74 44z" fill="#172554" />
      <circle cx="240" cy="122" r="9" fill="#FBBF24" />
      {[188, 214, 256, 282].map((x) => (
        <rect key={x} x={x} y="150" width="10" height="104" fill="#fff" stroke="#BFDBFE" strokeWidth="2" />
      ))}
      <rect x="222" y="206" width="36" height="48" rx="3" fill="#1E3A8A" />
      <path d="M170 254h140v8H170zM160 262h160v8H160z" fill="#CBD5E1" />
      <path d="M462 116v154" stroke="#64748B" strokeWidth="3" />
      <path d="M464 118h34v10h-34z" fill="#DC2626" />
      <path d="M464 128h34v10h-34z" fill="#fff" />
    </svg>
  );
}

export function NusantaraDemo() {
  const active = useScrollSpy(NAV.map((n) => n.id));
  const [menuOpen, setMenuOpen] = useState(false);
  const [ppdbOpen, setPpdbOpen] = useState(false);
  const [article, setArticle] = useState<Article | null>(null);
  const [newsTab, setNewsTab] = useState<"Semua" | Article["category"]>("Semua");
  const [galleryTab, setGalleryTab] = useState<"Semua" | (typeof GALLERY)[number]["tag"]>("Semua");
  const [photo, setPhoto] = useState<number | null>(null);

  const news = newsTab === "Semua" ? ARTICLES : ARTICLES.filter((a) => a.category === newsTab);
  const photos = galleryTab === "Semua" ? GALLERY : GALLERY.filter((g) => g.tag === galleryTab);
  const current = photo === null ? null : photos[photo];

  return (
    <div className="bg-white font-sans text-gray-700 [color-scheme:light] selection:bg-blue-200">
      {/* Top bar informasi */}
      <div className="bg-[#172554] text-[11px] text-blue-100 sm:text-xs">
        <div className={cn(container, "flex flex-wrap items-center justify-between gap-x-5 gap-y-1 py-2")}>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>NPSN: <b className="font-semibold text-white">{SCHOOL.npsn}</b></span>
            <span className="inline-flex items-center gap-1">
              <ShieldCheck size={13} className="text-amber-400" /> Akreditasi <b className="font-semibold text-white">{SCHOOL.accreditation}</b>
            </span>
          </div>
          <div className="hidden flex-wrap items-center gap-x-4 sm:flex">
            <a href={`mailto:${SCHOOL.email}`} className="inline-flex items-center gap-1.5 hover:text-white">
              <Mail size={13} /> {SCHOOL.email}
            </a>
            <span className="inline-flex items-center gap-1.5">
              <Phone size={13} /> {SCHOOL.phone}
            </span>
          </div>
        </div>
      </div>

      {/* Navbar */}
      <header className="sticky top-11 z-40 border-b border-gray-200 bg-white/95 backdrop-blur">
        <div className={cn(container, "flex h-16 items-center justify-between gap-4")}>
          <a href="#beranda" className="flex min-w-0 items-center gap-3">
            <Crest className="h-10 w-9 shrink-0" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-serif text-[15px] font-bold text-[#172554] sm:text-base">{SCHOOL.name}</span>
              <span className="block text-[11px] text-gray-500">{SCHOOL.city}</span>
            </span>
          </a>
          <nav aria-label="Menu sekolah" className="hidden items-center gap-1 lg:flex">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className={cn(
                  "relative px-3 py-2 text-sm font-medium transition hover:text-[#1E3A8A]",
                  active === n.id ? "text-[#1E3A8A] after:absolute after:inset-x-3 after:-bottom-[13px] after:h-[3px] after:rounded-full after:bg-[#1E3A8A]" : "text-gray-600",
                )}
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setPpdbOpen(true)} className="hidden rounded-md bg-[#1E3A8A] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#172554] sm:inline-flex">
              Info PPDB
            </button>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="Menu"
              className="grid h-10 w-10 place-items-center rounded-md border border-gray-200 text-[#1E3A8A] lg:hidden"
            >
              {menuOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="Menu sekolah (HP)" className="border-t border-gray-100 bg-white lg:hidden">
            <ul className={cn(container, "grid grid-cols-2 gap-1 py-3")}>
              {NAV.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    onClick={() => setMenuOpen(false)}
                    className={cn("block rounded-md px-3 py-2.5 text-sm font-medium", active === n.id ? "bg-[#EFF6FF] text-[#1E3A8A]" : "text-gray-700")}
                  >
                    {n.label}
                  </a>
                </li>
              ))}
              <li className="col-span-2">
                <button type="button" onClick={() => (setMenuOpen(false), setPpdbOpen(true))} className="w-full rounded-md bg-[#1E3A8A] px-3 py-2.5 text-sm font-semibold text-white">
                  Info PPDB 2027/2028
                </button>
              </li>
            </ul>
          </nav>
        )}
      </header>

      <main>
        {/* Hero */}
        <section id="beranda" className="relative scroll-mt-28 overflow-hidden bg-[#172554] text-white">
          <div
            aria-hidden
            className="absolute inset-0 opacity-[0.06]"
            style={{ backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)", backgroundSize: "44px 44px" }}
          />
          <div aria-hidden className="absolute -right-40 -top-40 h-[28rem] w-[28rem] rounded-full bg-blue-500/30 blur-3xl" />
          <div className={cn(container, "relative grid items-center gap-10 py-14 md:py-20 lg:grid-cols-2")}>
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-xs font-medium text-blue-100">
                <ShieldCheck size={14} className="text-amber-300" /> Terakreditasi {SCHOOL.accreditation}
              </p>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.3em] text-blue-200">Selamat datang di</p>
              <h1 className="mt-2 font-serif text-4xl font-bold leading-[1.1] sm:text-5xl lg:text-[3.4rem]">{SCHOOL.name}</h1>
              <p className="mt-3 font-serif text-lg italic text-amber-200">“{SCHOOL.motto}”</p>
              <p className="mt-4 max-w-lg leading-relaxed text-blue-100/90">
                Sekolah negeri di jantung {SCHOOL.city} yang sejak 1962 menumbuhkan karakter, prestasi, dan kepedulian lingkungan peserta didik.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#profil" className="inline-flex items-center gap-2 rounded-md bg-white px-5 py-3 text-sm font-semibold text-[#172554] transition hover:bg-blue-50">
                  Profil Sekolah <ArrowRight size={16} />
                </a>
                <button type="button" onClick={() => setPpdbOpen(true)} className="inline-flex items-center gap-2 rounded-md border border-white/40 px-5 py-3 text-sm font-semibold text-white transition hover:bg-white/10">
                  <FileText size={16} /> Info PPDB
                </button>
              </div>
            </div>
            <div className="relative">
              <div className="rounded-2xl bg-gradient-to-b from-[#DBEAFE] to-[#EFF6FF] p-3 shadow-2xl ring-1 ring-white/20 sm:p-5">
                <SchoolBuilding className="h-auto w-full" />
              </div>
              <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-xl bg-white px-4 py-3 text-gray-800 shadow-xl sm:left-8">
                <span className="grid h-10 w-10 place-items-center rounded-lg bg-[#EFF6FF] text-[#1E3A8A]">
                  <UserCheck size={20} />
                </span>
                <span className="leading-tight">
                  <span className="block text-lg font-bold text-[#172554]">864 siswa</span>
                  <span className="text-xs text-gray-500">aktif tahun ajaran 2026/2027</span>
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* Running text pengumuman */}
        <div className="border-b border-blue-100 bg-[#EFF6FF]">
          <div className="flex items-stretch">
            <span className="z-10 flex shrink-0 items-center gap-2 bg-[#1E3A8A] px-3 py-2.5 text-[11px] font-bold uppercase tracking-wider text-white sm:px-5">
              <Megaphone size={14} /> <span className="hidden sm:inline">Pengumuman</span>
            </span>
            <div className="relative flex-1 overflow-hidden" aria-label="Pengumuman terbaru">
              <div className="flex w-max animate-marquee hover:[animation-play-state:paused]">
                {[0, 1].map((k) => (
                  <ul key={k} aria-hidden={k === 1} className="flex shrink-0 items-center">
                    {TICKER.map((t) => (
                      <li key={t} className="flex items-center gap-3 whitespace-nowrap px-6 py-2.5 text-sm font-medium text-[#1E3A8A]">
                        <span className="h-1.5 w-1.5 rounded-full bg-amber-500" /> {t}
                      </li>
                    ))}
                  </ul>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Sambutan kepala sekolah */}
        <section id="profil" className="scroll-mt-28 py-16 sm:py-24">
          <div className={cn(container, "grid gap-12 lg:grid-cols-12 lg:gap-14")}>
            <div className="lg:col-span-5">
              <div className="relative mx-auto max-w-sm">
                <div aria-hidden className="absolute inset-0 translate-x-4 translate-y-4 rounded-2xl border-2 border-[#1E3A8A]/20" />
                <div className="relative overflow-hidden rounded-2xl shadow-xl">
                  <PersonAvatar variant="hijab" bg="#DBEAFE" shirt="#172554" hair="#1E40AF" skin="#E0AC88" label={`Foto ${PRINCIPAL.name}`} className="aspect-[4/5] w-full" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#172554] via-[#172554]/80 to-transparent px-5 pb-5 pt-12 text-white">
                    <p className="font-serif text-lg font-bold">{PRINCIPAL.name}</p>
                    <p className="text-sm text-blue-200">Kepala Sekolah</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="lg:col-span-7">
              <p className={eyebrow}>Sambutan Kepala Sekolah</p>
              <h2 className={heading}>Menyiapkan ruang terbaik bagi setiap potensi.</h2>
              <blockquote className="mt-6 flex gap-3 rounded-r-xl border-l-4 border-[#1E3A8A] bg-[#EFF6FF] p-5 font-serif text-lg italic leading-relaxed text-[#172554]">
                <Quote size={22} className="mt-1 shrink-0 text-[#1E3A8A]/50" aria-hidden />
                {PRINCIPAL.quote}
              </blockquote>
              {PRINCIPAL.paragraphs.map((p) => (
                <p key={p.slice(0, 24)} className="mt-4 leading-relaxed">
                  {p}
                </p>
              ))}
              <div className="mt-8 flex flex-wrap items-end gap-x-5 gap-y-2">
                <Signature className="h-14 w-40" />
                <div>
                  <p className="font-semibold text-gray-900">{PRINCIPAL.name}</p>
                  <p className="text-xs text-gray-500">NIP. {PRINCIPAL.nip}</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Visi, misi, tujuan */}
        <section aria-labelledby="visi-misi" className="bg-[#F8FAFC] py-16 sm:py-20">
          <div className={container}>
            <div className="max-w-2xl">
              <p className={eyebrow}>Arah Pendidikan</p>
              <h2 id="visi-misi" className={heading}>Visi, Misi &amp; Tujuan Sekolah</h2>
            </div>
            <div className="mt-10 grid gap-5 lg:grid-cols-3">
              <article className="relative overflow-hidden rounded-2xl bg-[#1E3A8A] p-7 text-white">
                <Eye size={26} className="text-amber-300" />
                <h3 className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-blue-200">Visi</h3>
                <p className="mt-3 font-serif text-2xl font-semibold leading-snug">“{VISION}”</p>
                <Crest className="absolute -bottom-6 -right-4 h-32 w-28 opacity-10" />
              </article>
              <article className="rounded-2xl border border-gray-200 bg-white p-7">
                <Target size={26} className="text-[#1E3A8A]" />
                <h3 className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">Misi</h3>
                <ol className="mt-4 space-y-3">
                  {MISSIONS.map((m, i) => (
                    <li key={m} className="flex gap-3 text-sm leading-relaxed">
                      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#EFF6FF] text-xs font-bold text-[#1E3A8A]">{i + 1}</span>
                      {m}
                    </li>
                  ))}
                </ol>
              </article>
              <article className="rounded-2xl border border-gray-200 bg-white p-7">
                <CheckCircle2 size={26} className="text-[#1E3A8A]" />
                <h3 className="mt-4 text-sm font-semibold uppercase tracking-[0.2em] text-gray-500">Tujuan</h3>
                <ul className="mt-4 space-y-3">
                  {GOALS.map((g) => (
                    <li key={g} className="flex gap-3 text-sm leading-relaxed">
                      <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-emerald-600" />
                      {g}
                    </li>
                  ))}
                </ul>
              </article>
            </div>
          </div>
        </section>

        {/* Akademik: statistik + program */}
        <section id="akademik" className="scroll-mt-28 py-16 sm:py-24">
          <div className={container}>
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className={eyebrow}>Data Sekolah</p>
                <h2 className={heading}>Statistik Tahun Ajaran 2026/2027</h2>
              </div>
              <p className="text-xs text-gray-500">Sumber: Dapodik semester ganjil 2026/2027</p>
            </div>
            <ul className="mt-10 grid grid-cols-2 gap-4 lg:grid-cols-4">
              {STATS.map(({ icon: Icon, value, label, note }) => (
                <li key={label} className="rounded-2xl border border-gray-200 p-5 transition hover:border-[#1E3A8A]/40 hover:shadow-md sm:p-6">
                  <span className="grid h-11 w-11 place-items-center rounded-xl bg-[#EFF6FF] text-[#1E3A8A]">
                    <Icon size={22} />
                  </span>
                  <p className="mt-4 font-serif text-4xl font-bold text-[#172554]">
                    <CountUp value={value} />
                  </p>
                  <p className="mt-1 font-semibold text-gray-900">{label}</p>
                  <p className="text-xs text-gray-500">{note}</p>
                </li>
              ))}
            </ul>

            <div className="mt-14 grid gap-5 md:grid-cols-2">
              {PROGRAMS.map((p, i) => (
                <article key={p.title} className="flex gap-5 rounded-2xl bg-[#F8FAFC] p-6">
                  <span className="font-serif text-3xl font-bold text-[#1E3A8A]/25">0{i + 1}</span>
                  <div>
                    <h3 className="font-serif text-xl font-bold text-gray-900">{p.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed">{p.body}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Berita & pengumuman */}
        <section id="berita" className="scroll-mt-28 bg-[#F8FAFC] py-16 sm:py-24">
          <div className={container}>
            <div className="flex flex-wrap items-end justify-between gap-5">
              <div>
                <p className={eyebrow}>Kabar Sekolah</p>
                <h2 className={heading}>Berita &amp; Pengumuman Terbaru</h2>
              </div>
              <div role="tablist" aria-label="Kategori berita" className="flex flex-wrap gap-2">
                {(["Semua", "Prestasi", "Pengumuman", "Kegiatan"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={newsTab === c}
                    onClick={() => setNewsTab(c)}
                    className={cn(
                      "rounded-full border px-4 py-1.5 text-sm font-medium transition",
                      newsTab === c ? "border-[#1E3A8A] bg-[#1E3A8A] text-white" : "border-gray-300 bg-white text-gray-600 hover:border-[#1E3A8A] hover:text-[#1E3A8A]",
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <ul className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {news.map((a, i) => (
                <li key={a.id}>
                  <button
                    type="button"
                    onClick={() => setArticle(a)}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white text-left transition hover:-translate-y-1 hover:shadow-lg"
                  >
                    <Scene icon={a.icon} from={a.colors[0]} to={a.colors[1]} v={i} className="aspect-[16/10] w-full">
                      <span className="absolute left-3 top-3 rounded bg-white/95 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-[#1E3A8A]">{a.category}</span>
                    </Scene>
                    <span className="flex flex-1 flex-col p-5">
                      <span className="inline-flex items-center gap-1.5 text-xs text-gray-500">
                        <CalendarDays size={13} /> {a.date}
                      </span>
                      <span className="mt-2 font-serif text-lg font-bold leading-snug text-gray-900 group-hover:text-[#1E3A8A]">{a.title}</span>
                      <span className="mt-2 line-clamp-3 text-sm leading-relaxed text-gray-600">{a.excerpt}</span>
                      <span className="mt-auto inline-flex items-center gap-1 pt-4 text-sm font-semibold text-[#1E3A8A]">
                        Baca selengkapnya <ArrowRight size={15} className="transition group-hover:translate-x-1" />
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Ekstrakurikuler & galeri */}
        <section id="galeri" className="scroll-mt-28 py-16 sm:py-24">
          <div className={container}>
            <p className={eyebrow}>Pengembangan Diri</p>
            <h2 className={heading}>Ekstrakurikuler &amp; Galeri Kegiatan</h2>
            <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {EXTRAS.map(({ icon: Icon, name, schedule, coach, note }) => (
                <li key={name} className="flex gap-4 rounded-2xl border border-gray-200 p-5 transition hover:border-[#1E3A8A]/40">
                  <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-[#1E3A8A] text-white">
                    <Icon size={22} />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-serif text-lg font-bold text-gray-900">{name}</h3>
                      <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-700">{note}</span>
                    </div>
                    <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm text-gray-600">
                      <Clock size={14} className="text-[#1E3A8A]" /> {schedule}
                    </p>
                    <p className="text-xs text-gray-500">Pembina: {coach}</p>
                  </div>
                </li>
              ))}
            </ul>

            <div className="mt-14 flex flex-wrap items-center justify-between gap-4">
              <h3 className="font-serif text-2xl font-bold text-gray-900">Galeri Kegiatan</h3>
              <div role="tablist" aria-label="Kategori galeri" className="flex flex-wrap gap-2">
                {(["Semua", "Kegiatan", "Akademik", "Ekstrakurikuler"] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="tab"
                    aria-selected={galleryTab === c}
                    onClick={() => setGalleryTab(c)}
                    className={cn(
                      "rounded-full px-3.5 py-1.5 text-sm font-medium transition",
                      galleryTab === c ? "bg-[#EFF6FF] text-[#1E3A8A] ring-1 ring-[#1E3A8A]/30" : "text-gray-600 hover:text-[#1E3A8A]",
                    )}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
            <ul className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {photos.map((g, i) => (
                <li key={g.title}>
                  <button type="button" onClick={() => setPhoto(i)} className="group relative block w-full overflow-hidden rounded-xl text-left" aria-label={`Perbesar foto: ${g.title}`}>
                    <Scene icon={g.icon} from={g.colors[0]} to={g.colors[1]} v={i} className="aspect-[4/3] w-full transition duration-500 group-hover:scale-[1.04]" />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-3 pt-8 text-xs font-semibold text-white sm:text-sm">{g.title}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      {/* Footer resmi */}
      <footer id="kontak" className="scroll-mt-28 bg-[#172554] text-blue-100">
        <div className={cn(container, "grid gap-10 py-14 lg:grid-cols-12")}>
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <Crest className="h-12 w-11" />
              <p className="font-serif text-lg font-bold leading-tight text-white">{SCHOOL.name}</p>
            </div>
            <p className="mt-5 flex gap-2.5 text-sm leading-relaxed">
              <MapPin size={17} className="mt-0.5 shrink-0 text-amber-300" /> {SCHOOL.address}
            </p>
            <p className="mt-3 flex items-center gap-2.5 text-sm">
              <Phone size={16} className="shrink-0 text-amber-300" /> {SCHOOL.phone}
            </p>
            <p className="mt-3 flex items-center gap-2.5 text-sm">
              <Mail size={16} className="shrink-0 text-amber-300" /> {SCHOOL.email}
            </p>
          </div>
          <div className="lg:col-span-3">
            <h3 className="font-semibold text-white">Jam Operasional</h3>
            <dl className="mt-4 space-y-2 text-sm">
              {[
                ["Senin – Kamis", "07.00 – 15.00"],
                ["Jumat", "07.00 – 11.30"],
                ["Sabtu (ekskul)", "07.30 – 12.00"],
                ["Minggu & libur", "Tutup"],
              ].map(([d, h]) => (
                <div key={d} className="flex justify-between gap-4 border-b border-white/10 pb-2">
                  <dt>{d}</dt>
                  <dd className="font-medium tabular-nums text-white">{h}</dd>
                </div>
              ))}
            </dl>
          </div>
          <div className="lg:col-span-2">
            <h3 className="font-semibold text-white">Tautan Cepat</h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              {QUICK_LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 hover:text-white">
                    {l.label} <ExternalLink size={12} />
                  </a>
                </li>
              ))}
              {NAV.slice(1, 5).map((n) => (
                <li key={n.id}>
                  <a href={`#${n.id}`} className="hover:text-white">
                    {n.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-3">
            <h3 className="font-semibold text-white">Lokasi Sekolah</h3>
            <MapPanel query={SCHOOL.mapQuery} label={SCHOOL.short} pinColor="#1E3A8A" className="mt-4 h-48" />
          </div>
        </div>
        <div className="border-t border-white/10">
          <p className={cn(container, "py-5 text-center text-xs text-blue-200/80")}>
            © 2026 {SCHOOL.name}. Website demo template Nusantara Akademika oleh zars.my.id — seluruh data sekolah bersifat fiktif.
          </p>
        </div>
      </footer>

      {/* Modal berita */}
      <Dialog
        open={article !== null}
        onClose={() => setArticle(null)}
        title={<span className="font-serif text-xl text-gray-900">{article?.title}</span>}
        className="max-w-2xl bg-white text-gray-700"
      >
        {article && (
          <article>
            <Scene icon={article.icon} from={article.colors[0]} to={article.colors[1]} className="aspect-[16/7] w-full rounded-xl" />
            <p className="mt-4 flex flex-wrap items-center gap-3 text-xs text-gray-500">
              <span className="rounded bg-[#EFF6FF] px-2 py-0.5 font-bold uppercase tracking-wide text-[#1E3A8A]">{article.category}</span>
              <span className="inline-flex items-center gap-1">
                <CalendarDays size={13} /> {article.date}
              </span>
              <span>Oleh Tim Humas</span>
            </p>
            {article.body.map((p) => (
              <p key={p.slice(0, 24)} className="mt-4 leading-relaxed">
                {p}
              </p>
            ))}
          </article>
        )}
      </Dialog>

      {/* Modal PPDB */}
      <Dialog
        open={ppdbOpen}
        onClose={() => setPpdbOpen(false)}
        title={<span className="font-serif text-xl text-gray-900">Info PPDB / SPMB 2027/2028</span>}
        description="Penerimaan peserta didik baru kelas VII"
        className="bg-white text-gray-700"
      >
        <p className="text-sm leading-relaxed">
          Pendaftaran Tahun Ajaran 2027/2028 direncanakan dibuka pada <b>Juni 2027</b> mengikuti jadwal resmi Dinas Pendidikan {SCHOOL.city}. Daya tampung: <b>288 siswa (9 rombel)</b>.
        </p>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {[
            ["Domisili", "Berdasarkan alamat pada Kartu Keluarga."],
            ["Afirmasi", "Bagi siswa dari keluarga kurang mampu & penyandang disabilitas."],
            ["Mutasi", "Perpindahan tugas orang tua/wali atau anak guru."],
            ["Prestasi", "Nilai rapor maupun prestasi lomba akademik & nonakademik."],
          ].map(([j, d]) => (
            <li key={j} className="rounded-xl border border-gray-200 p-3">
              <p className="font-semibold text-[#1E3A8A]">Jalur {j}</p>
              <p className="mt-0.5 text-xs leading-relaxed text-gray-600">{d}</p>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm font-semibold text-gray-900">Berkas yang disiapkan</p>
        <ul className="mt-2 space-y-1.5 text-sm">
          {["Akta kelahiran & Kartu Keluarga", "Ijazah atau Surat Keterangan Lulus SD/MI", "Rapor kelas 4–6 (jalur prestasi)", "Sertifikat lomba (bila ada)"].map((b) => (
            <li key={b} className="flex gap-2">
              <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" /> {b}
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => toast.info("Pada website asli, tombol ini terhubung ke WhatsApp panitia PPDB sekolah.")}
          className="mt-6 w-full rounded-md bg-[#1E3A8A] py-3 text-sm font-semibold text-white transition hover:bg-[#172554]"
        >
          Tanya Panitia PPDB
        </button>
      </Dialog>

      {/* Lightbox galeri */}
      <Dialog
        open={current !== null && current !== undefined}
        onClose={() => setPhoto(null)}
        title={<span className="text-gray-900">{current?.title}</span>}
        description={current ? `${current.tag} · Foto ${photo! + 1} dari ${photos.length}` : undefined}
        className="max-w-3xl bg-white text-gray-700"
      >
        {current && (
          <div>
            <Scene icon={current.icon} from={current.colors[0]} to={current.colors[1]} v={photo ?? 0} className="aspect-[16/10] w-full rounded-xl" iconClassName="sm:h-24 sm:w-24" />
            <div className="mt-4 flex justify-between">
              <button
                type="button"
                onClick={() => setPhoto((p) => ((p ?? 0) - 1 + photos.length) % photos.length)}
                className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-50"
              >
                <ChevronLeft size={16} /> Sebelumnya
              </button>
              <button
                type="button"
                onClick={() => setPhoto((p) => ((p ?? 0) + 1) % photos.length)}
                className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-3 py-2 text-sm font-medium hover:bg-gray-50"
              >
                Berikutnya <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}
