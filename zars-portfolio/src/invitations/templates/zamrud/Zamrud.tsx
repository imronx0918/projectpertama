"use client";

import { Amiri, Cormorant_Garamond, Jost } from "next/font/google";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { sendWish } from "@/app/actions/wish";
import type { TemplateProps } from "../../types";
import type { WishDTO } from "../../wishes";
import { calendarUrl, eventDate, fmtLong, fmtShort, fmtTime, pairName, youtubeId } from "../../format";
import { rel } from "../klasik/fx";
import { TEMPLATE_THEMES } from "../../template-keys";
import "./zamrud.css";

const serif = Cormorant_Garamond({ weight: ["400", "500", "600"], style: ["normal", "italic"], subsets: ["latin"], variable: "--z-serif", display: "swap" });
const sans = Jost({ subsets: ["latin"], variable: "--z-sans", display: "swap" });
const arab = Amiri({ weight: ["400", "700"], subsets: ["arabic"], variable: "--z-arab", display: "swap" });
const FONTS = [serif, sans, arab].map((f) => f.variable).join(" ");

const LONG = { weekday: "long", day: "numeric", month: "long", year: "numeric" } as const;
type C = TemplateProps["content"];

/**
 * Template "Zamrud": hijau zamrud + emas, pola bintang delapan, bingkai lengkung mihrab.
 * Draf: hanya sampul, mempelai & hitung mundur; selebihnya kartu terkunci (sama dengan Klasik).
 */
export default function Zamrud({ content: c, mode, guest, preview, wishes }: TemplateProps) {
  const root = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const [opened, setOpened] = useState(!!preview);
  const [still, setStill] = useState(!!preview);
  const [playing, setPlaying] = useState(false);
  const draft = mode === "draft";
  const D = eventDate(c.acara[0]);
  const zona = c.acara[0].zona;
  const pair = pairName(c);
  const long = D ? fmtLong(D, zona, LONG) : "";
  const musicUrl = draft ? "" : c.musik.file;

  useEffect(() => {
    if (!preview && matchMedia("(prefers-reduced-motion: reduce)").matches) setStill(true);
  }, [preview]);

  // Elemen [data-r] muncul halus saat masuk layar.
  useEffect(() => {
    const el = root.current;
    if (!el || still) return;
    const io = new IntersectionObserver((es) => es.forEach((e) => e.isIntersecting && (e.target.classList.add("in"), io.unobserve(e.target))), { threshold: 0.15 });
    el.querySelectorAll("[data-r]:not(.in)").forEach((n) => io.observe(n));
    return () => io.disconnect();
  }, [still, opened, draft]);

  useEffect(() => {
    const off = () => document.hidden && audio.current?.pause();
    document.addEventListener("visibilitychange", off);
    return () => document.removeEventListener("visibilitychange", off);
  }, []);

  const toggle = () => {
    const a = audio.current;
    if (!a) return;
    if (playing) a.pause();
    else a.play().catch(() => {});
  };

  const open = () => {
    if (!preview) {
      setOpened(true);
      if (musicUrl) audio.current?.play().catch(() => {}); // klik = izin putar dari peramban
    }
    requestAnimationFrame(() => root.current?.querySelector("#z-salam, #z-mempelai")?.scrollIntoView({ behavior: still ? "auto" : "smooth" }));
  };

  const style = { "--c": c.tema.utama, "--paper": c.tema.latar, "--ink": c.tema.tinta } as CSSProperties;
  // warna tema diganti pembeli → gambar latar hijau diwarnai ulang mengikuti warnanya
  const tinted = c.tema.utama.toLowerCase() !== TEMPLATE_THEMES.zamrud.utama;
  const cls = ["inv-zamrud", FONTS, opened ? "opened" : "locked", still && "still", preview && "embed", tinted && "tinted"].filter(Boolean).join(" ");

  return (
    <div ref={root} className={cls} style={style}>
      <Defs />

      {/* ================= SAMPUL ================= */}
      <header className="z-cover">
        <Backdrop lanterns />
        <div className="z-cover-in">
          <p className="z-kicker">The Wedding of</p>
          <Arch src={c.foto.sampul} label={pair} big />
          <h1 className="z-names">{pair}</h1>
          {D && <p className="z-date">{fmtShort(D, zona)}</p>}
          {guest && (
            <div className="z-guest">
              <span>Kepada Yth. Bapak/Ibu/Saudara/i</span>
              <b>{guest}</b>
            </div>
          )}
          <button type="button" className="z-btn gold" onClick={open}>
            <Star /> Buka Undangan
          </button>
        </div>
      </header>

      <main className="z-body">
        {!draft && (
          <section id="z-salam" className="z-sec center">
            <p className="z-bism" data-r>
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </p>
            <p className="z-salam" data-r>
              {c.teks.salam}
            </p>
            <p className="z-lead" data-r>
              {c.teks.pembuka}
            </p>
            {c.ayat.aktif && c.ayat.teks && (
              <figure className="z-ayat" data-r>
                <Divider />
                <blockquote>“{c.ayat.teks}”</blockquote>
                <figcaption>{c.ayat.sumber}</figcaption>
              </figure>
            )}
          </section>
        )}

        {/* ================= MEMPELAI ================= */}
        <section id="z-mempelai" className="z-sec center">
          <Heading kicker="Mempelai" title="Dua Hati, Satu Ikatan" />
          <div className="z-couple">
            <Person p={c.pria} photo={c.foto.pria} fallback="Mempelai Pria" />
            <p className="z-amp" data-r>
              &amp;
            </p>
            <Person p={c.wanita} photo={c.foto.wanita} fallback="Mempelai Wanita" />
          </div>
        </section>

        {draft ? (
          <Lock title="Salam, Ayat, Acara & Love Story" />
        ) : (
          <>
            <Events c={c} />
            {c.kisah.aktif && c.kisah.bab.length > 0 && <Story c={c} />}
            {c.live.aktif && c.live.url && (
              <section className="z-sec center">
                <Heading kicker="Siaran Langsung" title="Live Streaming" />
                <p className="z-lead" data-r>
                  {c.live.teks || "Bagi keluarga dan sahabat yang berhalangan hadir, saksikan momen bahagia kami secara langsung."}
                </p>
                <a className="z-btn" data-r href={c.live.url} target="_blank" rel="noopener noreferrer">
                  Tonton Siaran
                </a>
              </section>
            )}
          </>
        )}

        {/* ================= HITUNG MUNDUR ================= */}
        <section className="z-sec z-dark center">
          <Backdrop />
          <Heading kicker="Menuju Hari Bahagia" title={long || "Tanggal menyusul"} light />
          <Countdown target={D} />
          {!draft && D && (
            <a className="z-btn gold" data-r href={calendarUrl(c, D)} target="_blank" rel="noopener noreferrer">
              Simpan ke Kalender
            </a>
          )}
        </section>

        {draft ? (
          <Lock title="Galeri, Video, Tanda Kasih & Ucapan Tamu" />
        ) : (
          <>
            {c.foto.galeri.length > 0 && (
              <section className="z-sec center">
                <Heading kicker="Galeri" title="Momen Kami" />
                <div className="z-gal">
                  {c.foto.galeri.map((src, i) => (
                    <img key={`${src}-${i}`} src={src} alt={`Foto ${i + 1}`} loading="lazy" data-r />
                  ))}
                </div>
              </section>
            )}
            {youtubeId(c.video.url) && (
              <section className="z-sec center">
                <Heading kicker="Video" title="Cerita Kami" />
                <div className="z-vid" data-r>
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${youtubeId(c.video.url)}?rel=0`}
                    title={`Video ${pair}`}
                    loading="lazy"
                    allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
                    allowFullScreen
                    referrerPolicy="strict-origin-when-cross-origin"
                  />
                </div>
              </section>
            )}
            {c.hadiah.aktif && (c.hadiah.rekening.length > 0 || c.hadiah.kado.alamat) && <Gift c={c} />}
            {wishes && <Wishes slug={wishes.slug} list={wishes.list} guest={guest} />}
            <footer className="z-sec z-dark center z-foot">
              <Backdrop />
              <p className="z-lead light" data-r>
                {c.teks.penutup}
              </p>
              <p className="z-salam light" data-r>
                {c.teks.salamPenutup}
              </p>
              <p className="z-small light" data-r>
                Kami yang berbahagia,
              </p>
              <p className="z-names" data-r>
                {pair}
              </p>
              {c.teks.keluarga && (
                <p className="z-fam" data-r>
                  {c.teks.keluarga}
                </p>
              )}
            </footer>
          </>
        )}
      </main>

      {musicUrl && (
        <>
          <button className={"z-fab" + (playing ? " on" : "")} type="button" aria-label={playing ? "Jeda musik" : "Putar musik"} onClick={toggle}>
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              {playing ? <path d="M7 5h4v14H7zM13 5h4v14h-4z" /> : <path d="M12 3v10.6A4 4 0 1 0 14 17V7h4V3z" />}
            </svg>
          </button>
          <audio ref={audio} src={musicUrl} preload="none" loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
        </>
      )}
    </div>
  );
}

/** Latar lembut (gambar pendar + bokeh) + ornamen bintang besar berputar pelan; sampul diberi lentera gantung. */
function Backdrop({ lanterns }: { lanterns?: boolean }) {
  return (
    <div className="z-backdrop" aria-hidden="true">
      <svg className="z-mandala" viewBox="-100 -100 200 200">
        {[0, 22.5].map((r) => (
          <g key={r} transform={`rotate(${r})`}>
            <path d="M-60-60H60V60H-60Z M0-85 85 0 0 85-85 0Z" />
          </g>
        ))}
        <circle r="92" />
        <circle r="40" />
        <path d="M0-40 11-11 40 0 11 11 0 40-11 11-40 0-11-11Z" />
      </svg>
      {lanterns && (
        <>
          <Lantern className="z-lantern l1" />
          <Lantern className="z-lantern l2" />
          <Lantern className="z-lantern l3" />
        </>
      )}
    </div>
  );
}

function Lantern({ className }: { className: string }) {
  return (
    <svg className={className} viewBox="0 0 40 120">
      <path className="z-l-line" d="M20 0V46" />
      <path className="z-l-body" d="M14 46h12l-2 6h-8Z M20 52c-10 6-12 16-12 26s4 18 12 22c8-4 12-12 12-22s-2-20-12-26Z M16 100h8l-1 6h-6Z M20 106v8" />
      <ellipse className="z-l-glow" cx="20" cy="78" rx="6" ry="12" />
    </svg>
  );
}

function Heading({ kicker, title, light }: { kicker: string; title: string; light?: boolean }) {
  return (
    <div className={"z-head" + (light ? " light" : "")} data-r>
      <span className="z-kicker">{kicker}</span>
      <h2>{title}</h2>
      <Divider />
    </div>
  );
}

function Lock({ title }: { title: string }) {
  return (
    <div className="z-lock">
      <Star />
      <b>{title}</b>
      <p>Bayar untuk membuka bagian ini.</p>
    </div>
  );
}

const initials = (s: string) =>
  s
    .split(/\s*&\s*|\s+/)
    .filter((w) => w && w !== "…")
    .map((w) => w[0]!.toUpperCase())
    .slice(0, 2)
    .join("&");

/** Bingkai lengkung mihrab berlapis emas; tanpa foto → monogram inisial. */
function Arch({ src, label, big }: { src: string; label: string; big?: boolean }) {
  return (
    <div className={"z-arch" + (big ? " big" : "")} data-r>
      <div className="z-arch-in">{src ? <img src={src} alt={`Foto ${label}`} /> : <span className="z-mono">{initials(label) || "♡"}</span>}</div>
    </div>
  );
}

function Person({ p, photo, fallback }: { p: C["pria"]; photo: string; fallback: string }) {
  const name = p.lengkap || p.panggilan || fallback;
  return (
    <div className="z-person" data-r>
      <Arch src={photo} label={p.panggilan || name} />
      <h3>{name}</h3>
      {p.keterangan && <p className="z-small">{p.keterangan}</p>}
      {(p.ayah || p.ibu) && <p className="z-parents">{[p.ayah, p.ibu].filter(Boolean).join(" & ")}</p>}
    </div>
  );
}

function Events({ c }: { c: C }) {
  return (
    <section className="z-sec center">
      <Heading kicker="Waktu & Tempat" title="Rangkaian Acara" />
      <div className="z-events">
        {c.acara.map((a, i) => {
          const s = eventDate({ ...a, tanggal: a.tanggal || c.acara[0].tanggal, mulai: a.mulai || "00:00" });
          const e = a.selesai ? eventDate({ ...a, tanggal: a.tanggal || c.acara[0].tanggal, mulai: a.selesai }) : null;
          return (
            <article key={i} className="z-card" data-r>
              <Star />
              <h3>{a.nama}</h3>
              {s && <p className="z-ev-date">{fmtLong(s, a.zona, LONG)}</p>}
              {s && a.mulai && (
                <p className="z-small">
                  {fmtTime(s, a.zona)} – {e ? fmtTime(e, a.zona) : "selesai"} {a.zona}
                </p>
              )}
              {a.tempat && <p className="z-place">{a.tempat}</p>}
              {a.alamat && <p className="z-small">{a.alamat}</p>}
              {a.maps && (
                <a className="z-btn" href={a.maps} target="_blank" rel="noopener noreferrer">
                  Lihat Lokasi
                </a>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

function Story({ c }: { c: C }) {
  return (
    <section className="z-sec center">
      <Heading kicker="Perjalanan Kami" title={c.kisah.judul || "Love Story"} />
      <ol className="z-story">
        {c.kisah.bab.map((b, i) => (
          <li key={i} data-r>
            <span className="z-dot" aria-hidden="true">
              <Star />
            </span>
            <span className="z-year">{b.tahun}</span>
            <h3>{b.judul}</h3>
            {b.isi.split(/\n+/).map((t, k) => (
              <p key={k}>{t}</p>
            ))}
          </li>
        ))}
      </ol>
    </section>
  );
}

function Countdown({ target }: { target: Date | null }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = target && now ? Math.max(0, Math.floor((target.getTime() - now) / 1000)) : 0;
  const parts = [
    [Math.floor(s / 86400), "Hari"],
    [Math.floor((s % 86400) / 3600), "Jam"],
    [Math.floor((s % 3600) / 60), "Menit"],
    [s % 60, "Detik"],
  ] as const;
  return (
    <>
      <div className="z-cd" data-r>
        {parts.map(([v, l]) => (
          <div key={l}>
            <b suppressHydrationWarning>{String(v).padStart(2, "0")}</b>
            <span>{l}</span>
          </div>
        ))}
      </div>
      {target && now !== null && target.getTime() <= now && <p className="z-small light">Alhamdulillah, hari bahagia telah tiba.</p>}
    </>
  );
}

function CopyBtn({ text, label }: { text: string; label: string }) {
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      className="z-copy"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text);
          setDone(true);
          setTimeout(() => setDone(false), 1800);
        } catch {}
      }}
    >
      {done ? "Tersalin ✓" : label}
    </button>
  );
}

function Gift({ c }: { c: C }) {
  const digits = (n: string) => (/^[\d\s-]+$/.test(n) ? n.replace(/\D/g, "") : n);
  const k = c.hadiah.kado;
  return (
    <section className="z-sec center">
      <Heading kicker="Tanda Kasih" title="Amplop Digital" />
      <p className="z-lead" data-r>
        {c.hadiah.teks}
      </p>
      <div className="z-gifts">
        {c.hadiah.rekening.map((r, i) => (
          <div key={i} className="z-card z-acct" data-r>
            <span className="z-kicker">{r.bank}</span>
            <p className="z-acct-no">{r.nomor}</p>
            <p className="z-small">a.n. {r.nama}</p>
            <CopyBtn text={digits(r.nomor)} label="Salin nomor" />
          </div>
        ))}
        {k.alamat && (
          <div className="z-card z-acct" data-r>
            <span className="z-kicker">Kirim Kado</span>
            {k.penerima && <p className="z-place">{k.penerima}</p>}
            {k.telepon && <p className="z-small">{k.telepon}</p>}
            <p className="z-small">{k.alamat}</p>
            <CopyBtn text={[k.penerima, k.telepon, k.alamat].filter(Boolean).join("\n")} label="Salin alamat" />
          </div>
        )}
      </div>
    </section>
  );
}

function Wishes({ slug, list, guest }: { slug: string; list: WishDTO[]; guest?: string }) {
  const router = useRouter();
  const [note, setNote] = useState("");
  const [sending, setSending] = useState(false);
  const [shown, setShown] = useState(10);
  const [, setTick] = useState(0);
  useEffect(() => setTick(1), []); // waktu relatif hanya di klien
  const hadir = list.filter((w) => w.attend === "YA").length;
  return (
    <section className="z-sec center">
      <Heading kicker="Doa & Restu" title="Ucapan & Kehadiran" />
      <form
        className="z-card z-form"
        data-r
        noValidate
        onSubmit={async (e) => {
          e.preventDefault();
          const f = e.currentTarget;
          const fd = new FormData(f);
          const name = String(fd.get("name") ?? "").trim();
          const attend = fd.get("attend");
          if (!name) return setNote("Mohon isi nama Anda.");
          if (!attend) return setNote("Mohon pilih konfirmasi kehadiran.");
          setSending(true);
          setNote("");
          const r = await sendWish(slug, { name, attend: String(attend), count: "1", message: String(fd.get("message") ?? ""), website: String(fd.get("website") ?? "") }).catch(() => ({
            ok: false,
            message: "Gagal mengirim. Periksa koneksi lalu coba lagi.",
          }));
          setSending(false);
          setNote(r.ok ? "Terima kasih, ucapan Anda sudah terkirim." : r.message);
          if (r.ok) {
            (f.elements.namedItem("message") as HTMLTextAreaElement).value = "";
            router.refresh();
          }
        }}
      >
        <label>
          Nama
          <input name="name" maxLength={60} autoComplete="name" defaultValue={guest} placeholder="Nama Anda" required />
        </label>
        <fieldset>
          <legend>Konfirmasi kehadiran</legend>
          <label className="z-radio">
            <input type="radio" name="attend" value="YA" /> Hadir
          </label>
          <label className="z-radio">
            <input type="radio" name="attend" value="TIDAK" /> Tidak hadir
          </label>
        </fieldset>
        <label>
          Ucapan & doa
          <textarea name="message" maxLength={500} rows={3} placeholder="Tulis ucapan dan doa Anda…" />
        </label>
        <input type="text" name="website" tabIndex={-1} autoComplete="off" className="z-hp" aria-hidden="true" />
        <button className="z-btn" type="submit" disabled={sending}>
          {sending ? "Mengirim…" : "Kirim Ucapan"}
        </button>
        <p className="z-small" role="status">
          {note}
        </p>
      </form>
      {list.length > 0 && <p className="z-small">{`${list.length} ucapan · ${hadir} konfirmasi hadir`}</p>}
      <ul className="z-wishes">
        {list.length === 0 && <li className="z-small">Belum ada ucapan. Jadilah yang pertama mendoakan.</li>}
        {list.slice(0, shown).map((w) => (
          <li key={w.id} className="z-card">
            <div className="z-wh">
              <b>{w.name || "Tamu"}</b>
              <span className={"z-badge" + (w.attend === "YA" ? "" : " no")}>{w.attend === "YA" ? "Hadir" : "Tidak hadir"}</span>
            </div>
            {w.message && <p>{w.message}</p>}
            <time dateTime={w.createdAt} suppressHydrationWarning>
              {typeof window === "undefined" ? "" : rel(w.createdAt)}
            </time>
          </li>
        ))}
      </ul>
      {list.length > shown && (
        <button type="button" className="z-btn ghost" onClick={() => setShown(shown + 10)}>
          Tampilkan lebih banyak
        </button>
      )}
    </section>
  );
}

function Star(): ReactNode {
  return (
    <svg className="z-star" viewBox="0 0 24 24" aria-hidden="true">
      <use href="#z-star8" />
    </svg>
  );
}

function Divider() {
  return (
    <svg className="z-div" viewBox="0 0 200 20" aria-hidden="true">
      <path d="M0 10H82M118 10H200" />
      <use href="#z-star8" x="88" y="-2" width="24" height="24" />
    </svg>
  );
}

/** Bintang delapan (dua persegi bertumpuk) + pola latar geometri. */
function Defs() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <symbol id="z-star8" viewBox="0 0 24 24">
        <path d="M12 1.5 15 9l7.5 3-7.5 3-3 7.5L9 15l-7.5-3L9 9Z" fill="currentColor" opacity=".35" />
        <path d="M5.5 5.5h13v13h-13Z M12 2.8l9.2 9.2-9.2 9.2L2.8 12Z" fill="none" stroke="currentColor" strokeWidth="1.2" />
      </symbol>
    </svg>
  );
}
