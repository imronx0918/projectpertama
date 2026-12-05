"use client";

import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowRight, ArrowUpRight, BadgeCheck, Briefcase, Building2, CalendarDays, CheckCircle2, ChevronLeft, ChevronRight, Clock4, Factory, FileCheck2,
  GraduationCap, Mail, MapPin, Menu, MonitorSmartphone, Phone, Quote, Rocket, ShieldCheck, Sparkles, Users, Wrench, X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { MapPanel, PersonAvatar, Scene } from "../shared/art";
import { useScrollSpy } from "../shared/useScrollSpy";
import { AGENDA, JOBS, MAJORS, NAV, NEWS, PARTNERS, PPDB_STEPS, PPDB_WAVES, REQUIREMENTS, SCHOOL, TESTIMONIALS } from "./data";
import { PpdbSimulator } from "./PpdbSimulator";

const container = "mx-auto max-w-7xl px-4 sm:px-6";
const EMERALD = "#047857";

/** Logo SMK Cendekia: huruf C dalam kotak membulat dengan titik emas. */
function Mark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden>
      <rect x="2" y="2" width="36" height="36" rx="11" fill={EMERALD} />
      <path d="M26.5 13.5a9 9 0 1 0 0 13" stroke="#fff" strokeWidth="4.2" fill="none" strokeLinecap="round" />
      <circle cx="28.5" cy="20" r="3" fill="#F59E0B" />
    </svg>
  );
}

function SectionHead({ kicker, title, body, dark }: { kicker: string; title: string; body?: string; dark?: boolean }) {
  return (
    <div className="max-w-2xl">
      <p className={cn("inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em]", dark ? "text-amber-400" : "text-[#D97706]")}>
        <span className="h-1.5 w-1.5 rounded-full bg-current" /> {kicker}
      </p>
      <h2 className={cn("mt-3 text-3xl font-bold tracking-tight sm:text-4xl", dark ? "text-white" : "text-gray-900")}>{title}</h2>
      {body && <p className={cn("mt-3 leading-relaxed", dark ? "text-gray-400" : "text-gray-600")}>{body}</p>}
    </div>
  );
}

export function CendekiaDemo() {
  const active = useScrollSpy(NAV.map((n) => n.id));
  const [menuOpen, setMenuOpen] = useState(false);
  const [majorIdx, setMajorIdx] = useState(0);
  const [testi, setTesti] = useState(0);
  const major = MAJORS[majorIdx]!;
  const t = TESTIMONIALS[testi]!;

  return (
    <div className="bg-gray-100 font-sans text-gray-700 [color-scheme:light] selection:bg-emerald-200">
      {/* Navbar */}
      <header className="sticky top-11 z-40 border-b border-gray-200/80 bg-white/90 backdrop-blur-md">
        <div className={cn(container, "flex h-16 items-center justify-between gap-4")}>
          <a href="#beranda" className="flex min-w-0 items-center gap-2.5">
            <Mark className="h-9 w-9 shrink-0" />
            <span className="min-w-0 leading-tight">
              <span className="block truncate text-[15px] font-bold tracking-tight text-gray-900">{SCHOOL.short}</span>
              <span className="block truncate text-[11px] text-gray-500">Teknologi Nusantara · Semarang</span>
            </span>
          </a>
          <nav aria-label="Menu sekolah" className="hidden items-center rounded-full bg-gray-100 p-1 lg:flex">
            {NAV.map((n) => (
              <a
                key={n.id}
                href={`#${n.id}`}
                className={cn("rounded-full px-3.5 py-1.5 text-sm font-medium transition", active === n.id ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-900")}
              >
                {n.label}
              </a>
            ))}
          </nav>
          <div className="flex items-center gap-2">
            <a href="#ppdb" className="hidden items-center gap-1.5 rounded-full bg-[#047857] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#065F46] sm:inline-flex">
              Daftar PPDB <ArrowRight size={15} />
            </a>
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label="Menu"
              className="grid h-10 w-10 place-items-center rounded-full border border-gray-200 text-gray-800 lg:hidden"
            >
              {menuOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav aria-label="Menu sekolah (HP)" className="border-t border-gray-100 bg-white lg:hidden">
            <ul className={cn(container, "space-y-1 py-3")}>
              {NAV.map((n) => (
                <li key={n.id}>
                  <a
                    href={`#${n.id}`}
                    onClick={() => setMenuOpen(false)}
                    className={cn("flex items-center justify-between rounded-xl px-4 py-2.5 text-sm font-medium", active === n.id ? "bg-emerald-50 text-[#047857]" : "text-gray-700")}
                  >
                    {n.label} <ChevronRight size={16} className="text-gray-400" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </header>

      <main>
        {/* Hero bento */}
        <section id="beranda" className="scroll-mt-28 py-6 sm:py-8">
          <div className={cn(container, "grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4")}>
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#047857] via-[#065F46] to-[#022C22] p-6 text-white col-span-2 sm:p-9 lg:row-span-2">
              <div aria-hidden className="absolute -right-24 -top-24 h-72 w-72 rounded-full border-[40px] border-white/5" />
              <div aria-hidden className="absolute -bottom-16 right-10 h-40 w-40 rounded-full bg-amber-400/20 blur-2xl" />
              <p className="relative inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-emerald-50 ring-1 ring-white/15">
                <Sparkles size={13} className="text-amber-300" /> PPDB 2027/2028 · Gelombang 1 dibuka 1 Februari 2027
              </p>
              <h1 className="relative mt-6 text-[2rem] font-bold leading-[1.1] tracking-tight sm:text-5xl">
                Belajar di industri sejak sekolah. <span className="text-amber-300">Siap kerja, kuliah, atau wirausaha.</span>
              </h1>
              <p className="relative mt-5 max-w-xl leading-relaxed text-emerald-50/85">
                {SCHOOL.name} menyiapkan lulusan kompeten melalui teaching factory, praktik kerja lapangan, dan sertifikasi BNSP di empat program keahlian.
              </p>
              <div className="relative mt-8 flex flex-wrap gap-3">
                <a href="#ppdb" className="inline-flex items-center gap-2 rounded-full bg-[#D97706] px-5 py-3 text-sm font-bold text-gray-950 transition hover:bg-amber-500">
                  Daftar PPDB Online <ArrowRight size={16} />
                </a>
                <a href="#jurusan" className="inline-flex items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold text-white ring-1 ring-white/40 transition hover:bg-white/10">
                  Jelajahi Jurusan
                </a>
              </div>
            </div>

            <div className="rounded-3xl bg-white p-6 col-span-2">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-mono text-5xl font-bold tracking-tight text-[#047857]">87%</p>
                  <p className="mt-1 text-sm font-medium text-gray-900">Lulusan 2026 terserap dalam 1 tahun</p>
                </div>
                <span className="grid h-11 w-11 place-items-center rounded-2xl bg-emerald-50 text-[#047857]">
                  <Rocket size={20} />
                </span>
              </div>
              <div className="mt-5 flex h-3 overflow-hidden rounded-full bg-gray-100" aria-hidden>
                <span className="bg-[#047857]" style={{ width: "58%" }} />
                <span className="bg-[#D97706]" style={{ width: "21%" }} />
                <span className="bg-emerald-300" style={{ width: "8%" }} />
              </div>
              <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-gray-600">
                {[
                  ["bg-[#047857]", "Bekerja 58%"],
                  ["bg-[#D97706]", "Kuliah 21%"],
                  ["bg-emerald-300", "Wirausaha 8%"],
                ].map(([c, l]) => (
                  <li key={l} className="inline-flex items-center gap-1.5">
                    <span className={cn("h-2 w-2 rounded-full", c)} /> {l}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-3xl bg-[#D97706] p-5 text-gray-950 sm:p-6">
              <Factory size={22} />
              <p className="mt-6 font-mono text-4xl font-bold">42</p>
              <p className="mt-1 text-sm font-semibold">Mitra industri (DUDI) aktif</p>
            </div>
            <div className="rounded-3xl bg-white p-5 sm:p-6">
              <ShieldCheck size={22} className="text-[#047857]" />
              <p className="mt-6 text-4xl font-bold tracking-tight text-gray-900">A</p>
              <p className="mt-1 text-sm font-medium text-gray-900">Terakreditasi Unggul</p>
              <p className="text-xs text-gray-500">NPSN {SCHOOL.npsn}</p>
            </div>

            <Scene icon={MonitorSmartphone} from="#064E3B" to="#10B981" v={1} className="min-h-44 rounded-3xl col-span-2">
              <span className="absolute bottom-4 left-4 rounded-full bg-white/95 px-3 py-1 text-xs font-semibold text-gray-900">Teaching Factory Software House</span>
            </Scene>
            <div className="flex flex-col justify-between rounded-3xl bg-gray-900 p-6 text-white col-span-2">
              <p className="text-sm text-gray-400">4 program keahlian</p>
              <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {MAJORS.map((m, i) => (
                  <li key={m.code}>
                    <a
                      href="#jurusan"
                      onClick={() => setMajorIdx(i)}
                      className="flex flex-col items-start gap-2 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10 transition hover:bg-white/10"
                    >
                      <m.icon size={18} className="text-amber-400" />
                      <span className="font-mono text-sm font-bold">{m.code}</span>
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Jurusan */}
        <section id="jurusan" className="scroll-mt-28 py-16 sm:py-20">
          <div className={container}>
            <SectionHead kicker="Program Keahlian" title="Pilih jurusan sesuai minat dan masa depanmu." body="Klik setiap program untuk melihat kompetensi, prospek kerja, dan fasilitas praktiknya." />
            <div role="tablist" aria-label="Program keahlian" className="mt-8 grid grid-cols-2 gap-3 lg:grid-cols-4">
              {MAJORS.map((m, i) => (
                <button
                  key={m.code}
                  type="button"
                  role="tab"
                  id={`tab-${m.code}`}
                  aria-selected={majorIdx === i}
                  aria-controls="panel-jurusan"
                  onClick={() => setMajorIdx(i)}
                  className={cn(
                    "flex items-center gap-3 rounded-2xl p-3 text-left transition sm:p-4",
                    majorIdx === i ? "bg-[#047857] text-white shadow-lg shadow-emerald-900/20" : "bg-white text-gray-800 hover:ring-1 hover:ring-[#047857]/40",
                  )}
                >
                  <span className={cn("grid h-10 w-10 shrink-0 place-items-center rounded-xl", majorIdx === i ? "bg-white/15 text-amber-300" : "bg-emerald-50 text-[#047857]")}>
                    <m.icon size={20} />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-mono text-sm font-bold">{m.code}</span>
                    <span className={cn("line-clamp-2 text-xs leading-snug", majorIdx === i ? "text-emerald-50/85" : "text-gray-500")}>{m.name}</span>
                  </span>
                </button>
              ))}
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={major.code}
                id="panel-jurusan"
                role="tabpanel"
                aria-labelledby={`tab-${major.code}`}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="mt-4 grid gap-4 lg:grid-cols-5"
              >
                <div className="rounded-3xl bg-white p-6 sm:p-8 lg:col-span-3">
                  <p className="font-mono text-sm font-bold text-[#D97706]">{major.code}</p>
                  <h3 className="mt-1 text-2xl font-bold tracking-tight text-gray-900">{major.name}</h3>
                  <p className="mt-3 leading-relaxed">{major.summary}</p>
                  <p className="mt-6 text-sm font-semibold text-gray-900">Kompetensi yang dipelajari</p>
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {major.competencies.map((c) => (
                      <li key={c} className="rounded-full bg-gray-100 px-3 py-1.5 text-sm text-gray-700">
                        {c}
                      </li>
                    ))}
                  </ul>
                  <div className="mt-6 flex flex-wrap gap-3 text-sm">
                    <span className="inline-flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 font-medium text-[#047857]">
                      <Users size={16} /> {major.capacity}
                    </span>
                    <span className="inline-flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 font-medium text-amber-800">
                      <BadgeCheck size={16} /> {major.certification}
                    </span>
                  </div>
                </div>
                <div className="grid gap-4 lg:col-span-2">
                  <div className="rounded-3xl bg-gray-900 p-6 text-white">
                    <p className="inline-flex items-center gap-2 text-sm font-semibold">
                      <Briefcase size={16} className="text-amber-400" /> Prospek kerja
                    </p>
                    <ul className="mt-4 grid grid-cols-2 gap-2">
                      {major.careers.map((c) => (
                        <li key={c} className="rounded-xl bg-white/5 px-3 py-2.5 text-sm ring-1 ring-white/10">
                          {c}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="rounded-3xl bg-white p-6">
                    <p className="inline-flex items-center gap-2 text-sm font-semibold text-gray-900">
                      <Wrench size={16} className="text-[#047857]" /> Fasilitas lab & praktik
                    </p>
                    <ul className="mt-3 space-y-2">
                      {major.labs.map((l) => (
                        <li key={l} className="flex gap-2 text-sm">
                          <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#047857]" /> {l}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </section>

        {/* Industri, BKK, alumni */}
        <section id="industri" className="scroll-mt-28 bg-gray-950 py-16 text-gray-300 sm:py-20">
          <div className={container}>
            <SectionHead dark kicker="Link & Match" title="Mitra industri, bursa kerja, dan kisah alumni." body="Kurikulum disusun bersama dunia usaha dan dunia industri (DUDI); setiap siswa menjalani PKL di perusahaan mitra." />
            <ul className="mt-10 grid grid-cols-2 gap-px overflow-hidden rounded-3xl bg-white/10 sm:grid-cols-4">
              {PARTNERS.map((p) => (
                <li key={p} className="flex items-center gap-2.5 bg-gray-950 px-4 py-5 text-sm font-semibold text-gray-300 sm:px-6">
                  <span className="grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/5 font-mono text-[11px] text-amber-400 ring-1 ring-white/10">
                    {p.split(" ").map((w) => w[0]).slice(0, 2).join("")}
                  </span>
                  <span className="min-w-0 leading-tight">{p}</span>
                </li>
              ))}
            </ul>

            <div className="mt-6 grid gap-4 lg:grid-cols-5">
              <div className="rounded-3xl bg-white/[0.04] p-6 ring-1 ring-white/10 lg:col-span-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h3 className="inline-flex items-center gap-2 text-lg font-bold text-white">
                    <Building2 size={19} className="text-amber-400" /> Bursa Kerja Khusus (BKK)
                  </h3>
                  <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-300">12 lowongan aktif</span>
                </div>
                <ul className="mt-5 divide-y divide-white/10">
                  {JOBS.map((j) => (
                    <li key={j.title} className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3.5">
                      <span className="w-12 shrink-0 rounded-lg bg-white/5 py-1 text-center font-mono text-[11px] font-bold text-amber-400">{j.major}</span>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-white">{j.title}</p>
                        <p className="text-xs text-gray-400">
                          {j.company} · {j.place}
                        </p>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs text-gray-400">
                        <Clock4 size={13} /> Tutup {j.deadline}
                      </span>
                      <button
                        type="button"
                        onClick={() => toast.info("Pada website asli, alumni dapat melamar langsung melalui portal BKK.")}
                        className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-gray-900 transition hover:bg-amber-300"
                      >
                        Lamar <ArrowUpRight size={13} />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              <figure className="flex flex-col rounded-3xl bg-[#047857] p-6 text-white lg:col-span-2">
                <Quote size={28} className="text-amber-300" aria-hidden />
                <AnimatePresence mode="wait">
                  <motion.div key={t.name} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -12 }} transition={{ duration: 0.2 }} className="flex flex-1 flex-col">
                    <blockquote className="mt-4 flex-1 text-lg leading-relaxed">“{t.quote}”</blockquote>
                    <figcaption className="mt-6 flex items-center gap-3">
                      <PersonAvatar variant={t.variant} bg="#D1FAE5" shirt="#065F46" hair={t.variant === "hijab" ? "#B45309" : "#1F2937"} className="h-12 w-12 rounded-full" />
                      <span className="leading-tight">
                        <span className="block font-semibold">{t.name}</span>
                        <span className="block text-xs text-emerald-100">
                          {t.meta} · {t.role}
                        </span>
                      </span>
                    </figcaption>
                  </motion.div>
                </AnimatePresence>
                <div className="mt-6 flex items-center justify-between">
                  <div className="flex gap-1.5">
                    {TESTIMONIALS.map((x, i) => (
                      <button
                        key={x.name}
                        type="button"
                        onClick={() => setTesti(i)}
                        aria-label={`Testimoni ${i + 1}`}
                        aria-current={i === testi}
                        className={cn("h-2 rounded-full transition-all", i === testi ? "w-6 bg-amber-300" : "w-2 bg-white/40")}
                      />
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <button type="button" onClick={() => setTesti((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)} aria-label="Testimoni sebelumnya" className="grid h-9 w-9 place-items-center rounded-full ring-1 ring-white/30 hover:bg-white/10">
                      <ChevronLeft size={17} />
                    </button>
                    <button type="button" onClick={() => setTesti((i) => (i + 1) % TESTIMONIALS.length)} aria-label="Testimoni berikutnya" className="grid h-9 w-9 place-items-center rounded-full ring-1 ring-white/30 hover:bg-white/10">
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              </figure>
            </div>
          </div>
        </section>

        {/* PPDB */}
        <section id="ppdb" className="scroll-mt-28 py-16 sm:py-20">
          <div className={container}>
            <SectionHead kicker="PPDB Online 2027/2028" title="Daftar dari rumah, cukup empat langkah." body="Daya tampung 288 peserta didik baru untuk empat program keahlian." />
            <ul className="mt-8 grid gap-3 md:grid-cols-3">
              {PPDB_WAVES.map((w, i) => (
                <li key={w.name} className={cn("rounded-2xl p-4", i === 0 ? "bg-[#047857] text-white" : "bg-white")}>
                  <div className="flex items-center justify-between">
                    <p className="font-bold">{w.name}</p>
                    <span className={cn("rounded-full px-2.5 py-0.5 text-[11px] font-semibold", i === 0 ? "bg-amber-400 text-gray-950" : "bg-gray-100 text-gray-600")}>{w.status}</span>
                  </div>
                  <p className={cn("mt-2 inline-flex items-center gap-1.5 text-sm", i === 0 ? "text-emerald-50" : "text-gray-600")}>
                    <CalendarDays size={14} /> {w.date}
                  </p>
                  <p className={cn("text-xs", i === 0 ? "text-emerald-100" : "text-gray-500")}>Kuota: {w.quota}</p>
                </li>
              ))}
            </ul>

            <div className="mt-6 grid items-start gap-6 lg:grid-cols-12">
              <div className="space-y-4 lg:col-span-7">
                <ol className="grid gap-3 sm:grid-cols-2">
                  {PPDB_STEPS.map((s, i) => (
                    <li key={s.title} className="relative rounded-2xl bg-white p-5">
                      <span className="grid h-9 w-9 place-items-center rounded-xl bg-gray-900 font-mono text-sm font-bold text-amber-400">{i + 1}</span>
                      <p className="mt-3 font-bold text-gray-900">{s.title}</p>
                      <p className="mt-1 text-sm leading-relaxed text-gray-600">{s.body}</p>
                    </li>
                  ))}
                </ol>
                <div className="rounded-2xl bg-white p-5 sm:p-6">
                  <p className="inline-flex items-center gap-2 font-bold text-gray-900">
                    <FileCheck2 size={18} className="text-[#047857]" /> Syarat berkas pendaftaran
                  </p>
                  <ul className="mt-4 grid gap-2.5 sm:grid-cols-2">
                    {REQUIREMENTS.map((r) => (
                      <li key={r} className="flex gap-2 text-sm">
                        <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-[#047857]" /> {r}
                      </li>
                    ))}
                  </ul>
                </div>
                <p className="flex gap-2 rounded-2xl bg-amber-50 p-4 text-sm leading-relaxed text-amber-900">
                  <GraduationCap size={18} className="mt-0.5 shrink-0" />
                  Butuh bantuan? Panitia PPDB melayani konsultasi Senin–Sabtu pukul 08.00–14.00 WIB di ruang PPDB atau via WhatsApp {SCHOOL.whatsapp}.
                </p>
              </div>
              <div className="lg:sticky lg:top-32 lg:col-span-5">
                <PpdbSimulator />
              </div>
            </div>
          </div>
        </section>

        {/* Berita prestasi & agenda */}
        <section id="berita" className="scroll-mt-28 bg-white py-16 sm:py-20">
          <div className={container}>
            <SectionHead kicker="Kabar Sekolah" title="Berita prestasi & agenda terdekat." />
            <div className="mt-10 grid gap-6 lg:grid-cols-3">
              <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
                {NEWS.map((n, i) => (
                  <article key={n.title} className={cn("group overflow-hidden rounded-3xl bg-gray-100", i === 0 && "sm:col-span-2 sm:grid sm:grid-cols-2")}>
                    <Scene icon={n.icon} from={n.colors[0]} to={n.colors[1]} v={i} className={cn("aspect-[16/9] w-full", i === 0 && "sm:aspect-auto sm:h-full")} />
                    <div className="p-5 sm:p-6">
                      <p className="text-xs font-semibold text-[#047857]">
                        {n.tag} · <span className="font-normal text-gray-500">{n.date}</span>
                      </p>
                      <h3 className={cn("mt-2 font-bold leading-snug tracking-tight text-gray-900", i === 0 ? "text-xl sm:text-2xl" : "text-base")}>{n.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-gray-600">{n.excerpt}</p>
                    </div>
                  </article>
                ))}
              </div>
              <aside className="rounded-3xl bg-gray-900 p-6 text-white">
                <h3 className="inline-flex items-center gap-2 font-bold">
                  <CalendarDays size={18} className="text-amber-400" /> Agenda Sekolah
                </h3>
                <ol className="mt-5 space-y-3">
                  {AGENDA.map((a) => (
                    <li key={a.title} className="flex gap-4 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
                      <span className="grid w-14 shrink-0 place-items-center rounded-xl bg-white py-1.5 text-center leading-none text-gray-900">
                        <span className="font-mono text-xl font-bold">{a.day}</span>
                        <span className="text-[11px] font-semibold uppercase text-[#047857]">{a.month}</span>
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-semibold">{a.title}</span>
                        <span className="block text-xs text-gray-400">{a.note}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </aside>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer id="kontak" className="scroll-mt-28 bg-gray-950 text-gray-400">
        <div className={cn(container, "grid gap-10 py-14 lg:grid-cols-12")}>
          <div className="lg:col-span-4">
            <div className="flex items-center gap-3">
              <Mark className="h-10 w-10" />
              <p className="font-bold leading-tight text-white">{SCHOOL.name}</p>
            </div>
            <p className="mt-4 text-sm leading-relaxed">Sekolah vokasi terakreditasi {SCHOOL.accreditation} dengan empat program keahlian berbasis industri.</p>
            <a href="#ppdb" className="mt-5 inline-flex items-center gap-2 rounded-full bg-[#D97706] px-4 py-2 text-sm font-bold text-gray-950 hover:bg-amber-500">
              Daftar PPDB 2027/2028 <ArrowRight size={15} />
            </a>
          </div>
          <div className="space-y-3 text-sm lg:col-span-3">
            <h3 className="font-semibold text-white">Kontak</h3>
            <p className="flex gap-2.5">
              <MapPin size={16} className="mt-0.5 shrink-0 text-amber-400" /> {SCHOOL.address}
            </p>
            <p className="flex items-center gap-2.5">
              <Phone size={16} className="shrink-0 text-amber-400" /> {SCHOOL.phone}
            </p>
            <p className="flex items-center gap-2.5">
              <Mail size={16} className="shrink-0 text-amber-400" /> {SCHOOL.email}
            </p>
          </div>
          <div className="lg:col-span-2">
            <h3 className="font-semibold text-white">Program Keahlian</h3>
            <ul className="mt-3 space-y-2 text-sm">
              {MAJORS.map((m, i) => (
                <li key={m.code}>
                  <a href="#jurusan" onClick={() => setMajorIdx(i)} className="hover:text-white">
                    {m.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <div className="lg:col-span-3">
            <h3 className="font-semibold text-white">Lokasi</h3>
            <MapPanel query={SCHOOL.mapQuery} label={SCHOOL.short} pinColor={EMERALD} className="mt-3 h-44" />
          </div>
        </div>
        <p className="border-t border-white/10 py-5 text-center text-xs text-gray-500">
          © 2026 {SCHOOL.name}. Demo template Cendekia Modern oleh zars.my.id — seluruh data sekolah bersifat fiktif.
        </p>
      </footer>
    </div>
  );
}
