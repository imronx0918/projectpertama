"use client";

import { ArrowRight, Check, Menu, X } from "lucide-react";
import { Bodoni_Moda, Hanken_Grotesk } from "next/font/google";
import Image from "next/image";
import { useState, type FormEvent } from "react";
import { cn } from "@/lib/utils";
import { useScrollSpy } from "../shared/useScrollSpy";
import { CAMPUS, DESTINATIONS, HERO_IMAGE, JOURNAL, LEVELS, NAV, SCHOOL, VISIT_DATES, VISIT_SESSIONS } from "./data";

// preload: false karena satu rute melayani semua demo; demo lain tidak perlu mengunduh font ini.
const display = Bodoni_Moda({ subsets: ["latin"], axes: ["opsz"], variable: "--font-adl-display", preload: false });
const body = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-adl-body", preload: false });

const wrap = "mx-auto max-w-[1360px] px-5 sm:px-8 lg:px-12";
// opsz rendah menebalkan garis tipis Bodoni agar tetap terbaca di ukuran sedang; judul raksasa memakai opsz penuh.
const serif = "[font-family:var(--font-adl-display)] font-normal tracking-[-0.02em] [font-variation-settings:'opsz'_20]";
const huge = "[font-family:var(--font-adl-display)] font-normal tracking-[-0.03em] [font-variation-settings:'opsz'_60]";
const h2 = cn(serif, "text-balance text-[2.5rem] leading-[1.04] sm:text-6xl");
const ring = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#5A1226]";
const ringLight = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white";
const field = "mt-2 w-full border-0 border-b border-white/40 bg-transparent px-0 py-2.5 text-base text-white placeholder:text-[#C99AA6] focus:border-white focus:outline-none focus:ring-0";

export function AdiluhungDemo() {
  const active = useScrollSpy([...NAV.map((n) => n.id), "kunjungan"]);
  const [menuOpen, setMenuOpen] = useState(false);
  const [level, setLevel] = useState(0);

  const navLink = (n: (typeof NAV)[number]) => (
    <a
      key={n.id}
      href={`#${n.id}`}
      aria-current={active === n.id ? "true" : undefined}
      className={cn("border-b py-1 text-sm transition-colors", ring, active === n.id ? "border-[#5A1226] text-[#5A1226]" : "border-transparent hover:border-[#1B1416]/40")}
    >
      {n.label}
    </a>
  );

  return (
    <div className={cn(display.variable, body.variable, "overflow-x-clip bg-[#E9E8E4] text-[#1B1416] [color-scheme:light] [font-family:var(--font-adl-body)] selection:bg-[#5A1226] selection:text-white")}>
      <header className="sticky top-11 z-40 border-b border-[#1B1416]/15 bg-[#E9E8E4]">
        <div className={cn(wrap, "flex h-16 items-center justify-between gap-6")}>
          <a href="#beranda" className={cn(serif, "text-2xl leading-none", ring)}>
            Adiluhung
          </a>
          <nav aria-label="Menu perguruan" className="hidden items-center gap-8 lg:flex">
            {NAV.map(navLink)}
          </nav>
          <div className="flex items-center gap-2">
            <a href="#kunjungan" className={cn("hidden bg-[#5A1226] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#410B1A] sm:block", ring)}>
              Jadwalkan kunjungan
            </a>
            <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-controls="adl-menu" aria-label={menuOpen ? "Tutup menu" : "Buka menu"} className={cn("-mr-2.5 grid h-11 w-11 place-items-center lg:hidden", ring)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        {menuOpen && (
          <nav id="adl-menu" aria-label="Menu perguruan" className="absolute inset-x-0 top-full border-b border-[#1B1416]/15 bg-[#E9E8E4] px-5 pb-6 sm:px-8 lg:hidden">
            {[...NAV, { id: "kunjungan", label: "Kunjungan" }].map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={() => setMenuOpen(false)} className={cn(serif, "block border-t border-[#1B1416]/15 py-3.5 text-3xl", ring)}>
                {n.label}
              </a>
            ))}
          </nav>
        )}
      </header>

      <main>
        {/* Pembuka: foto penuh, blok penerimaan menjorok ke bagian berikutnya */}
        <section id="beranda" className="relative scroll-mt-28">
          <div className="relative flex min-h-[560px] items-end bg-[#1B1416] sm:min-h-[min(calc(100svh-108px),860px)]">
            <Image src={HERO_IMAGE} alt="Perpustakaan Perguruan Adiluhung dengan rak buku melengkung" fill priority sizes="100vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#1B0A0F]/95 via-[#1B0A0F]/45 to-[#1B0A0F]/10" />
            <div className={cn(wrap, "relative w-full pb-12 pt-32 sm:pb-24")}>
              <h1 className={cn(huge, "max-w-[11ch] text-[3.4rem] leading-[0.95] text-white sm:text-[6rem] lg:text-[8rem]")}>
                Tempat ilmu <em>berdiam</em>
              </h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-white/90">Sekolah dasar hingga menengah atas, dengan asrama, di satu kampus seluas enam hektare di Malang.</p>
            </div>
          </div>
          <div className="lg:absolute lg:bottom-0 lg:right-12 lg:w-[380px] lg:translate-y-1/3 xl:right-[max(3rem,calc((100vw-1264px)/2))]">
            <div className="bg-[#5A1226] p-7 text-white sm:p-9">
              <p className={cn(serif, "text-3xl leading-tight")}>Penerimaan 2027/2028</p>
              <dl className="mt-5 divide-y divide-white/20 border-y border-white/20 text-sm">
                {[["Pendaftaran", "4 Januari – 27 Februari"], ["Temu keluarga", "6 – 13 Maret"], ["Pengumuman", "27 Maret"]].map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 py-3">
                    <dt className="text-[#E6CDD2]">{k}</dt>
                    <dd className="text-right tabular-nums">{v}</dd>
                  </div>
                ))}
              </dl>
              <a href="#kunjungan" className={cn("group mt-6 inline-flex items-center gap-2 border-b border-white pb-1 text-sm font-medium", ringLight)}>
                Mulai dengan kunjungan <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
              </a>
            </div>
          </div>
        </section>

        <section id="perguruan" className="scroll-mt-28 py-20 sm:py-28 lg:pt-52">
          <div className={cn(wrap, "grid gap-10 lg:grid-cols-12")}>
            <p className={cn(serif, "text-pretty text-[1.75rem] leading-[1.25] sm:text-[2.6rem] sm:leading-[1.2] lg:col-span-9")}>
              Kami membatasi jumlah siswa agar setiap guru mengenal muridnya: cara ia berpikir, apa yang membuatnya ragu, dan kapan ia perlu dibiarkan mencoba sendiri.
            </p>
            <div className="border-t border-[#1B1416]/25 pt-5 text-sm leading-relaxed lg:col-span-4 lg:col-start-9">
              <p className="font-semibold">Dr. Ratna Widyastuti, M.Pd.</p>
              <p className="text-[#5E5557]">Kepala Perguruan sejak 2014</p>
              <p className="mt-4 text-[#443B3D]">Perguruan Adiluhung berdiri pada 1971 dengan satu ruang kelas dan sembilan belas murid. Kini 812 siswa belajar bersama 94 guru.</p>
            </div>
          </div>
        </section>

        {/* Jenjang: daftar indeks, foto mengikuti pilihan */}
        <section id="jenjang" className="scroll-mt-28 bg-white py-20 sm:py-28">
          <div className={wrap}>
            <h2 className={h2}>Empat rumah belajar</h2>
            <div className="mt-12 grid gap-10 lg:grid-cols-12 lg:gap-14">
              <div className="relative hidden aspect-[4/5] self-start overflow-hidden bg-[#1B1416] lg:col-span-5 lg:block">
                {LEVELS.map((l, i) => (
                  <Image key={l.name} src={l.image} alt={i === level ? l.alt : ""} aria-hidden={i !== level} fill sizes="(min-width:1024px) 540px, 1px" className={cn("object-cover transition-opacity duration-500", i === level ? "opacity-100" : "opacity-0")} />
                ))}
              </div>
              <ul className="border-b border-[#1B1416]/20 lg:col-span-7">
                {LEVELS.map((l, i) => {
                  const open = i === level;
                  return (
                    <li key={l.name} className="border-t border-[#1B1416]/20">
                      <h3>
                        <button type="button" onClick={() => setLevel(i)} aria-expanded={open} aria-controls={`adl-level-${i}`} className={cn("flex w-full flex-wrap items-baseline justify-between gap-x-6 gap-y-1 py-6 text-left transition-colors", ring, open ? "text-[#5A1226]" : "hover:text-[#5A1226]")}>
                          <span className={cn(serif, "text-[1.75rem] leading-tight sm:text-[2.5rem]")}>{l.name}</span>
                          <span className="text-sm text-[#5E5557]">{l.age}</span>
                        </button>
                      </h3>
                      <div id={`adl-level-${i}`} hidden={!open} className="pb-8">
                        <Image src={l.image} alt={l.alt} width={1400} height={1050} sizes="(min-width:1024px) 1px, 100vw" className="mb-6 aspect-[3/2] w-full object-cover lg:hidden" />
                        <p className="max-w-[56ch] leading-relaxed text-[#443B3D]">{l.body}</p>
                        <p className="mt-4 text-sm font-medium">{l.seats}</p>
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </div>
        </section>

        <section id="lulusan" className="scroll-mt-28 py-20 sm:py-28">
          <div className={cn(wrap, "grid gap-12 lg:grid-cols-12")}>
            <div className="lg:col-span-5">
              <h2 className={h2}>Ke mana mereka melangkah</h2>
              <p className="mt-6 max-w-[44ch] leading-relaxed text-[#443B3D]">Tujuan 104 lulusan SMA angkatan 2026. Data dihimpun setiap Agustus dan dibuka untuk orang tua.</p>
            </div>
            <dl className="lg:col-span-7">
              {DESTINATIONS.map((d) => (
                <div key={d.label} className="border-t border-[#1B1416]/20 py-5">
                  <div className="flex items-baseline justify-between gap-6">
                    <dt className="text-lg">{d.label}</dt>
                    <dd className={cn(serif, "text-5xl leading-none tabular-nums sm:text-6xl")}>{d.value}%</dd>
                  </div>
                  <div className="mt-4 h-[3px] bg-[#1B1416]/10" aria-hidden>
                    <div className="h-full bg-[#5A1226]" style={{ width: `${d.value}%` }} />
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Kampus: galeri geser */}
        <section id="kampus" className="scroll-mt-28 bg-[#1B1416] py-20 text-white sm:py-28">
          <div className={cn(wrap, "flex flex-wrap items-end justify-between gap-6")}>
            <h2 className={h2}>Enam hektare untuk tumbuh</h2>
            <p className="text-sm text-white/70">Geser untuk berkeliling</p>
          </div>
          <div tabIndex={0} role="region" aria-label="Galeri kampus" className={cn("mt-12 flex snap-x snap-mandatory gap-5 overflow-x-auto scroll-px-5 px-5 pb-6 [scrollbar-color:#8b7d80_transparent] [scrollbar-width:thin] sm:scroll-px-8 sm:px-8 lg:scroll-px-[max(3rem,calc((100vw-1264px)/2))] lg:px-[max(3rem,calc((100vw-1264px)/2))]", ringLight)}>
            {CAMPUS.map((c) => (
              <figure key={c.title} className={cn("shrink-0 snap-start", c.wide ? "w-[82vw] sm:w-[640px] lg:w-[760px]" : "w-[70vw] sm:w-[380px]")}>
                <div className="relative h-[300px] overflow-hidden sm:h-[480px]">
                  <Image src={c.image} alt={c.title} fill sizes={c.wide ? "(min-width:1024px) 760px, 82vw" : "(min-width:640px) 720px, 70vw"} className="object-cover" />
                </div>
                <figcaption className="mt-5">
                  <span className={cn(serif, "block text-2xl")}>{c.title}</span>
                  <span className="mt-1 block text-sm text-white/75">{c.body}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </section>

        <section id="jurnal" className="scroll-mt-28 bg-white py-20 sm:py-28">
          <div className={cn(wrap, "grid gap-12 lg:grid-cols-12 lg:gap-16")}>
            <article className="lg:col-span-7">
              <h2 className={cn(serif, "text-xl text-[#5A1226]")}>Jurnal Adiluhung</h2>
              <h3 className={cn(serif, "mt-5 text-pretty text-[2rem] leading-[1.12] sm:text-5xl")}>{JOURNAL[0]!.title}</h3>
              <p className="mt-6 text-sm text-[#5E5557]">{JOURNAL[0]!.kind}, {JOURNAL[0]!.date}</p>
            </article>
            <ul className="lg:col-span-5">
              {JOURNAL.slice(1).map((j) => (
                <li key={j.title} className="border-t border-[#1B1416]/20 py-6">
                  <h3 className="text-lg font-medium leading-snug">{j.title}</h3>
                  <p className="mt-2 text-sm text-[#5E5557]">{j.kind}, {j.date}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <VisitSection />
      </main>

      <footer className="bg-[#1B1416] text-white">
        <div className={cn(wrap, "pb-8 pt-16")}>
          <div className="flex flex-wrap justify-between gap-8 text-sm leading-relaxed text-white/80">
            <address className="not-italic">
              {SCHOOL.name}
              <br />
              {SCHOOL.address}
            </address>
            <p>
              {SCHOOL.phone}
              <br />
              {SCHOOL.email}
            </p>
          </div>
          <p aria-hidden className={cn(huge, "mt-12 whitespace-nowrap text-[min(17.5vw,15rem)] leading-[1.15] text-white")}>Adiluhung</p>
          <p className="mt-8 border-t border-white/20 pt-5 text-xs text-white/70">Contoh tampilan template. Nama, data, dan tokoh di halaman ini fiktif.</p>
        </div>
      </footer>
    </div>
  );
}

/** Reservasi kunjungan kampus (simulasi: tidak ada data yang dikirim). */
function VisitSection() {
  const [date, setDate] = useState(VISIT_DATES[0]!.id);
  const [session, setSession] = useState(VISIT_SESSIONS[0]!);
  const [guest, setGuest] = useState<string | null>(null);
  const chosen = VISIT_DATES.find((d) => d.id === date)!;

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setGuest(String(new FormData(e.currentTarget).get("nama")).trim());
  }

  const option = "cursor-pointer border border-white/35 transition-colors hover:border-white has-[:checked]:border-white has-[:checked]:bg-white has-[:checked]:text-[#5A1226] has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-white";

  return (
    <section id="kunjungan" className="scroll-mt-28 bg-[#5A1226] py-20 text-white sm:py-28">
      <div className={cn(wrap, "grid gap-12 lg:grid-cols-12")}>
        <div className="lg:col-span-5">
          <h2 className={h2}>Datang dan lihat sendiri</h2>
          <p className="mt-6 max-w-[42ch] leading-relaxed text-[#F0DEE2]">Kunjungan berlangsung 90 menit bersama seorang guru dan seorang siswa. Paling banyak enam keluarga dalam satu sesi.</p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7" aria-live="polite">
          {guest ? (
            <div className="border-t border-white/40 pt-8">
              <Check size={28} aria-hidden />
              <p className={cn(serif, "mt-5 text-4xl leading-tight")}>Sampai bertemu, {guest}.</p>
              <p className="mt-4 text-[#F0DEE2]">
                {chosen.weekday}, {chosen.day} {chosen.month} 2027, pukul {session} WIB. Ini simulasi demo, jadi tidak ada data yang dikirim.
              </p>
              <button type="button" onClick={() => setGuest(null)} className={cn("mt-7 border-b border-white pb-1 text-sm font-medium", ringLight)}>
                Ubah jadwal
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-9">
              <fieldset>
                <legend className="text-sm text-[#F0DEE2]">Pilih tanggal</legend>
                <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {VISIT_DATES.map((d) => (
                    <label key={d.id} className={cn(option, "p-4")}>
                      <input type="radio" name="tanggal" value={d.id} checked={date === d.id} onChange={() => setDate(d.id)} className="sr-only" />
                      <span className={cn(serif, "block text-4xl leading-none tabular-nums")}>{d.day}</span>
                      <span className="mt-2 block text-sm">{d.month}</span>
                    </label>
                  ))}
                </div>
              </fieldset>
              <fieldset>
                <legend className="text-sm text-[#F0DEE2]">Pilih sesi (WIB)</legend>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {VISIT_SESSIONS.map((s) => (
                    <label key={s} className={cn(option, "py-3 text-center tabular-nums")}>
                      <input type="radio" name="sesi" value={s} checked={session === s} onChange={() => setSession(s)} className="sr-only" />
                      {s}
                    </label>
                  ))}
                </div>
              </fieldset>
              <div className="grid gap-7 sm:grid-cols-2">
                <label className="block text-sm text-[#F0DEE2]">
                  Nama orang tua
                  <input name="nama" required pattern=".*\S.*" title="Isi nama Anda" maxLength={60} autoComplete="name" placeholder="Ibu Kartika" className={field} />
                </label>
                <label className="block text-sm text-[#F0DEE2]">
                  Jenjang yang diminati
                  <select name="jenjang" className={cn(field, "[&>option]:text-[#1B1416]")}>
                    {LEVELS.slice(0, 3).map((l) => (
                      <option key={l.name}>{l.name}</option>
                    ))}
                  </select>
                </label>
              </div>
              <button type="submit" className={cn("inline-flex w-full items-center justify-center gap-2 bg-white px-7 py-4 font-medium text-[#5A1226] transition-colors hover:bg-[#F0DEE2] sm:w-auto", ringLight)}>
                Pesan kunjungan <ArrowRight size={18} />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
