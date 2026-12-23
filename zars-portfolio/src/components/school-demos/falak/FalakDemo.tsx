"use client";

import { ArrowRight, Menu, X } from "lucide-react";
import { Figtree, Marcellus } from "next/font/google";
import { useEffect, useState, type FormEvent } from "react";
import { formatRupiahID } from "@/lib/school-templates";
import { cn } from "@/lib/utils";
import { useScrollSpy } from "../shared/useScrollSpy";
import { DAY, FEES, NAV, TEACHERS, YEARS, fmtHour, moonAge, moonLight, moonName, moonPath } from "./data";

const display = Marcellus({ subsets: ["latin"], weight: "400", variable: "--font-flk-display", preload: false });
const body = Figtree({ subsets: ["latin"], variable: "--font-flk-body", preload: false });

const wrap = "mx-auto max-w-[1240px] px-5 sm:px-8";
const serif = "[font-family:var(--font-flk-display)] font-normal";
const h2 = cn(serif, "text-balance text-4xl leading-[1.12] sm:text-[3.4rem]");
const TEMBAGA = "#E0A27A";
const ringDark = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E0A27A]";
const ringLight = "focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#0C2229]";

/** Titik pada lingkaran; dibulatkan agar hasil server dan peramban sama persis. */
const at = (deg: number, r: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [(r * Math.cos(a)).toFixed(2), (r * Math.sin(a)).toFixed(2)] as const;
};
const line = (deg: number, r1: number, r2: number) => {
  const [x1, y1] = at(deg, r1);
  const [x2, y2] = at(deg, r2);
  return { x1, y1, x2, y2 };
};

/** Bintang penunjuk pada jaring astrolab: [sudut, jarak dari pusat]. */
const STARS = [[12, 150], [48, 96], [77, 168], [118, 122], [151, 176], [196, 84], [228, 158], [263, 118], [301, 172], [334, 108]] as const;

function Astrolabe({ className }: { className?: string }) {
  return (
    <svg viewBox="-260 -260 520 520" className={className} role="img" aria-label="Gambar garis astrolab, alat falak klasik">
      <g fill="none" stroke="#9DB8B8" strokeWidth="0.8">
        <circle r="250" stroke={TEMBAGA} strokeWidth="1.6" />
        <circle r="226" stroke={TEMBAGA} />
        <circle r="200" />
        {Array.from({ length: 72 }, (_, i) => (
          <line key={i} {...line(i * 5, i % 6 ? 240 : 226, 250)} stroke={TEMBAGA} strokeWidth={i % 6 ? 0.8 : 1.4} />
        ))}
        {/* Pelat: lingkaran ketinggian */}
        <g opacity="0.45">
          {[34, 66, 98, 130, 162].map((r, i) => (
            <circle key={r} cy={-(i * 8)} r={r} />
          ))}
          <path d="M-200 0H200M0-200V200" />
        </g>
      </g>
      {/* Jaring bintang berputar pelan */}
      <g className="origin-center animate-[spin_240s_linear_infinite] motion-reduce:animate-none">
        <circle cy="-62" r="118" fill="none" stroke={TEMBAGA} strokeWidth="5" />
        <circle cy="-62" r="106" fill="none" stroke={TEMBAGA} strokeWidth="0.8" />
        <circle r="188" fill="none" stroke={TEMBAGA} strokeWidth="1.4" />
        {STARS.map(([deg, r]) => {
          const [x, y] = at(deg, r);
          return (
            <g key={deg}>
              <line {...line(deg, r, 188)} stroke={TEMBAGA} strokeWidth="1.2" />
              <path d="M0-9L2.2-2.2 9 0 2.2 2.2 0 9-2.2 2.2-9 0-2.2-2.2Z" transform={`translate(${x} ${y})`} fill="#F4EDE3" />
            </g>
          );
        })}
      </g>
      <path d="M-6-222L0-236 6-222 4 222 0 236-4 222Z" fill="#0C2229" stroke={TEMBAGA} strokeWidth="1.2" transform="rotate(38)" />
      <circle r="11" fill={TEMBAGA} />
      <circle r="4" fill="#0C2229" />
    </svg>
  );
}

/** Tanggal hijriah & fase bulan hari ini; kosong sampai terpasang agar server dan peramban sama. */
function TonightStrip() {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const age = now ? moonAge(now) : 0;
  const fmt = (opt: Intl.DateTimeFormatOptions, cal = "") => (now ? new Intl.DateTimeFormat(`id-ID${cal}`, { timeZone: "Asia/Jakarta", ...opt }).format(now) : "\u00a0");
  return (
    <div className="border-t border-white/15">
      <div className={cn(wrap, "grid gap-6 py-7 sm:grid-cols-[auto_1fr_1fr] sm:items-center sm:gap-10")}>
        <svg viewBox="-32 -32 64 64" className="h-16 w-16" aria-hidden>
          <circle r="30" fill="#1B3A43" />
          {now && <path d={moonPath(age, 30)} fill="#F4EDE3" />}
        </svg>
        <div>
          <p className={cn(serif, "text-2xl")}>{now ? moonName(age) : "\u00a0"}</p>
          <p className="mt-1 text-sm text-[#B9CCCB]">{now ? `Sekitar ${Math.round(moonLight(age) * 100)}% piringan bulan terang malam ini` : "\u00a0"}</p>
        </div>
        <div className="sm:text-right">
          <p className={cn(serif, "text-2xl")}>{fmt({ day: "numeric", month: "long", year: "numeric" }, "-u-ca-islamic-umalqura")}</p>
          <p className="mt-1 text-sm text-[#B9CCCB]">{fmt({ weekday: "long", day: "numeric", month: "long", year: "numeric" })}, perkiraan hisab</p>
        </div>
      </div>
    </div>
  );
}

function DaySection() {
  const [i, setI] = useState(0);
  const d = DAY[i]!;
  const arc = (from: number, to: number) => {
    const span = (to - from + 24) % 24;
    const [x1, y1] = at(from * 15 + 0.8, 168);
    const [x2, y2] = at((from + span) * 15 - 0.8, 168);
    return `M${x1} ${y1}A168 168 0 ${span > 12 ? 1 : 0} 1 ${x2} ${y2}`;
  };
  return (
    <section id="hari" className="scroll-mt-28 bg-[#E8EEEC] py-20 text-[#0C2229] sm:py-28">
      <div className={cn(wrap, "grid items-center gap-12 lg:grid-cols-2 lg:gap-20")}>
        <div className="relative mx-auto w-full max-w-[500px]">
          <svg viewBox="-200 -200 400 400" aria-hidden>
            {DAY.map((x, n) => (
              <path key={x.from} d={arc(x.from, x.to)} fill="none" stroke={n === i ? "#A9562C" : "#B8CACA"} strokeWidth={n === i ? 30 : 18} className="cursor-pointer transition-[stroke,stroke-width] duration-200" onClick={() => setI(n)} />
            ))}
            {[0, 6, 12, 18].map((h) => {
              const [x, y] = at(h * 15, 134);
              return (
                <text key={h} x={x} y={y} textAnchor="middle" dominantBaseline="central" fontSize="13" fill="#3F5A60">
                  {fmtHour(h)}
                </text>
              );
            })}
          </svg>
          <div className="pointer-events-none absolute inset-0 grid place-content-center px-[24%] text-center" aria-live="polite">
            <p className="text-sm tabular-nums text-[#8A4321]">{fmtHour(d.from)}–{fmtHour(d.to)}</p>
            <p className={cn(serif, "mt-1 text-xl leading-tight sm:text-2xl")}>{d.title}</p>
          </div>
        </div>
        <div>
          <h2 className={h2}>Hari yang mengikuti matahari</h2>
          <p className="mt-5 min-h-[3.5rem] max-w-[46ch] leading-relaxed text-[#35515A]">{d.body}</p>
          <ul className="mt-6">
            {DAY.map((x, n) => (
              <li key={x.from} className="border-t border-[#0C2229]/15 last:border-b">
                <button type="button" aria-pressed={n === i} onClick={() => setI(n)} className={cn("flex w-full items-baseline gap-5 py-2.5 text-left transition-colors", ringLight, n === i ? "font-semibold text-[#8A4321]" : "hover:text-[#8A4321]")}>
                  <span className="w-12 shrink-0 text-sm tabular-nums">{fmtHour(x.from)}</span>
                  {x.title}
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function MemorizeSection() {
  const [i, setI] = useState(2);
  const y = YEARS[i]!;
  return (
    <section id="hafalan" className="scroll-mt-28 py-20 sm:py-28">
      <div className={wrap}>
        <div className="grid gap-8 lg:grid-cols-2 lg:items-end">
          <h2 className={h2}>Tiga puluh juz dalam enam tahun</h2>
          <p className="max-w-[48ch] leading-relaxed text-[#B9CCCB]">Target ini panduan, bukan perlombaan. Santri yang butuh waktu lebih lama mendapat jadwalnya sendiri.</p>
        </div>
        <div role="group" aria-label="Pilih kelas" className="mt-12 grid grid-cols-3 gap-px bg-white/15 sm:grid-cols-6">
          {YEARS.map((x, n) => (
            <button key={x.label} type="button" aria-pressed={n === i} onClick={() => setI(n)} className={cn("relative py-4 text-sm transition-colors focus-visible:z-10", ringDark, n === i ? "bg-[#E0A27A] font-semibold text-[#0C2229]" : "bg-[#0C2229] text-[#DCE7E5] hover:bg-[#15323B]")}>
              {x.label}
            </button>
          ))}
        </div>
        <div className="mt-10 grid grid-cols-10 gap-1.5 sm:grid-cols-[repeat(30,minmax(0,1fr))]" aria-hidden>
          {Array.from({ length: 30 }, (_, n) => (
            <span key={n} className={cn("h-14 transition-colors duration-300 sm:h-28", n < y.juz ? "bg-[#E0A27A]" : "bg-[#1B3A43]")} style={{ transitionDelay: `${n * 12}ms` }} />
          ))}
        </div>
        <p className="mt-8 flex flex-wrap items-baseline gap-x-5 gap-y-2" aria-live="polite">
          <span className={cn(serif, "text-5xl tabular-nums")}>{y.juz} juz</span>
          <span className="text-[#B9CCCB]">{y.note}</span>
        </p>
      </div>
    </section>
  );
}

function RegisterSection() {
  const [name, setName] = useState<string | null>(null);
  const field = "mt-2 w-full rounded-none border border-[#B9CCCB]/50 bg-transparent px-4 py-3 text-base text-white placeholder:text-[#8FA9AA] focus:border-[#E0A27A] focus:outline-none focus:ring-1 focus:ring-[#E0A27A]";
  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setName(String(new FormData(e.currentTarget).get("nama")).trim());
  }
  return (
    <section id="daftar" className="scroll-mt-28 border-t border-white/15 py-20 sm:py-28">
      <div className={cn(wrap, "grid gap-12 lg:grid-cols-2 lg:gap-20")}>
        <div>
          <h2 className={h2}>Daftarkan putra-putri Anda</h2>
          <p className="mt-5 max-w-[44ch] leading-relaxed text-[#B9CCCB]">Pendaftaran santri baru 2027/2028 dibuka 10 Januari sampai 31 Maret 2027. Panitia menghubungi Anda untuk menentukan jadwal tes.</p>
          <p className="mt-6 text-sm text-[#B9CCCB]">Tersedia 72 tempat: 36 putra dan 36 putri.</p>
        </div>
        <div aria-live="polite">
          {name ? (
            <div className="border-l-2 border-[#E0A27A] pl-6">
              <p className={cn(serif, "text-3xl leading-tight")}>Terima kasih, {name}.</p>
              <p className="mt-3 text-[#B9CCCB]">Ini simulasi demo, jadi tidak ada data yang dikirim.</p>
              <button type="button" onClick={() => setName(null)} className={cn("mt-5 border-b border-[#E0A27A] pb-0.5 text-sm text-[#E0A27A]", ringDark)}>
                Isi ulang
              </button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-5">
              <label className="block text-sm">
                Nama wali
                <input name="nama" required pattern=".*\S.*" title="Isi nama Anda" maxLength={60} autoComplete="name" placeholder="Bapak Hendra" className={field} />
              </label>
              <label className="block text-sm">
                Nomor WhatsApp
                <input name="wa" type="tel" inputMode="tel" required pattern="[0-9+ \-]{9,16}" title="Isi nomor yang benar, misalnya 0812 3456 7890" autoComplete="tel" placeholder="0812 3456 7890" className={field} />
              </label>
              <button type="submit" className={cn("inline-flex w-full items-center justify-center gap-2 bg-[#E0A27A] px-7 py-4 font-semibold text-[#0C2229] transition-colors hover:bg-[#EDBB99] sm:w-auto", ringDark)}>
                Kirim pendaftaran <ArrowRight size={18} />
              </button>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}

export function FalakDemo() {
  const active = useScrollSpy(["beranda", ...NAV.map((n) => n.id), "daftar"]);
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <div className={cn(display.variable, body.variable, "overflow-x-clip bg-[#0C2229] text-[#F1F5F4] [color-scheme:dark] [font-family:var(--font-flk-body)] selection:bg-[#E0A27A] selection:text-[#0C2229]")}>
      <header className="sticky top-11 z-40 border-b border-white/15 bg-[#0C2229]">
        <div className={cn(wrap, "flex h-16 items-center justify-between gap-6")}>
          <a href="#beranda" className={cn(serif, "text-xl", ringDark)}>Darul Falak</a>
          <nav aria-label="Menu pesantren" className="hidden items-center gap-8 md:flex">
            {NAV.map((n) => (
              <a key={n.id} href={`#${n.id}`} aria-current={active === n.id ? "true" : undefined} className={cn("text-sm transition-colors", ringDark, active === n.id ? "text-[#E0A27A]" : "text-[#DCE7E5] hover:text-white")}>
                {n.label}
              </a>
            ))}
            <a href="#daftar" className={cn("border border-[#E0A27A] px-5 py-2 text-sm font-medium text-[#E0A27A] transition-colors hover:bg-[#E0A27A] hover:text-[#0C2229]", ringDark)}>Daftar</a>
          </nav>
          <button type="button" onClick={() => setMenuOpen((v) => !v)} aria-expanded={menuOpen} aria-controls="flk-menu" aria-label={menuOpen ? "Tutup menu" : "Buka menu"} className={cn("-mr-2.5 grid h-11 w-11 place-items-center md:hidden", ringDark)}>
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
        {menuOpen && (
          <nav id="flk-menu" aria-label="Menu pesantren" className="absolute inset-x-0 top-full border-b border-white/15 bg-[#0C2229] px-5 pb-5 md:hidden">
            {[...NAV, { id: "daftar", label: "Daftar" }].map((n) => (
              <a key={n.id} href={`#${n.id}`} onClick={() => setMenuOpen(false)} className={cn(serif, "block border-t border-white/15 py-3.5 text-2xl", ringDark)}>{n.label}</a>
            ))}
          </nav>
        )}
      </header>

      <main>
        <section id="beranda" className="relative scroll-mt-28 overflow-hidden">
          <Astrolabe className="pointer-events-none absolute -right-40 -top-24 w-[520px] opacity-40 sm:-right-48 sm:w-[720px] md:opacity-100 lg:-right-32 lg:-top-20 lg:w-[860px]" />
          <div className={cn(wrap, "relative flex min-h-[540px] flex-col justify-end pb-16 pt-40 lg:min-h-[min(calc(100svh-210px),720px)]")}>
            <h1 className={cn(serif, "max-w-[10ch] text-[3.2rem] leading-[1.02] [text-shadow:0_0_40px_#0C2229] sm:text-7xl lg:text-[5.6rem]")}>Menghafal Kalam, membaca langit</h1>
            <p className="mt-6 max-w-[40ch] text-lg leading-relaxed text-[#DCE7E5] [text-shadow:0_0_20px_#0C2229]">Pesantren tahfidz dan sains di lereng Lawu, dengan observatorium yang dirawat santrinya sendiri.</p>
          </div>
          <div className="relative bg-[#0C2229]">
            <TonightStrip />
          </div>
        </section>

        <DaySection />
        <MemorizeSection />

        <section id="pengajar" className="scroll-mt-28 bg-[#15323B] py-20 sm:py-28">
          <div className={cn(wrap, "grid gap-12 lg:grid-cols-[1fr_2fr]")}>
            <h2 className={h2}>Yang membimbing</h2>
            <ul>
              {TEACHERS.map((t) => (
                <li key={t.name} className="grid gap-1 border-t border-white/20 py-6 last:border-b sm:grid-cols-[1.5fr_1fr] sm:items-baseline sm:gap-6">
                  <span className={cn(serif, "text-2xl leading-snug")}>{t.name}</span>
                  <span className="text-sm text-[#B9CCCB]">
                    <span className="block text-[#E0A27A]">{t.role}</span>
                    {t.note}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="biaya" className="scroll-mt-28 bg-[#E8EEEC] py-20 text-[#0C2229] sm:py-28">
          <div className={cn(wrap, "grid gap-12 lg:grid-cols-[1fr_1.4fr]")}>
            <div>
              <h2 className={h2}>Biaya yang ditulis terang</h2>
              <p className="mt-5 max-w-[42ch] leading-relaxed text-[#35515A]">Tidak ada pungutan lain di luar daftar ini. Beasiswa tersedia untuk 12 santri setiap angkatan.</p>
            </div>
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Rincian biaya santri baru 2027/2028</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">Komponen</th>
                  <th scope="col">Jumlah</th>
                </tr>
              </thead>
              <tbody>
                {FEES.map((f) => (
                  <tr key={f.item} className="border-y border-[#0C2229]/20">
                    <th scope="row" className="py-5 pr-4 font-semibold">
                      {f.item}
                      <span className="mt-0.5 block text-sm font-normal text-[#3F5A60]">{f.when}</span>
                    </th>
                    <td className={cn(serif, "whitespace-nowrap py-5 text-right text-xl tabular-nums sm:text-3xl")}>{formatRupiahID(f.amount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <RegisterSection />
      </main>

      <footer className="border-t border-white/15">
        <div className={cn(wrap, "flex flex-wrap justify-between gap-6 py-10 text-sm leading-relaxed text-[#B9CCCB]")}>
          <address className="not-italic">
            Pesantren Darul Falak
            <br />
            Jl. Teropong No. 3, Kab. Karanganyar, Jawa Tengah
          </address>
          <p>
            (0271) 555-0143
            <br />
            salam@darulfalak.sch.id
          </p>
          <p className="w-full text-xs">Contoh tampilan template. Nama, data, dan tokoh di halaman ini fiktif.</p>
        </div>
      </footer>
    </div>
  );
}
