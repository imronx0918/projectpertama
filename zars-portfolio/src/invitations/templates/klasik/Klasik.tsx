"use client";

import { Amiri, Gochi_Hand, Outfit, Patrick_Hand, Space_Mono } from "next/font/google";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { flushSync } from "react-dom";
import type { TemplateProps } from "../../types";
import { calendarUrl, eventDate, fmtLong, fmtShort, fmtTime, pairName, youtubeId } from "../../format";
import { burst, Type } from "./fx";
import { Wishes } from "./Wishes";
import "./klasik.css";

const gochi = Gochi_Hand({ weight: "400", subsets: ["latin"], variable: "--font-gochi", display: "swap" });
const patrick = Patrick_Hand({ weight: "400", subsets: ["latin"], variable: "--font-patrick", display: "swap" });
const amiri = Amiri({ weight: "400", subsets: ["arabic"], variable: "--font-amiri", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const mono = Space_Mono({ weight: "700", subsets: ["latin"], variable: "--font-mono", display: "swap" });
const FONTS = [gochi, patrick, amiri, outfit, mono].map((f) => f.variable).join(" ");

const d = (s: string) => ({ "--d": s }) as CSSProperties;
const LONG = { weekday: "long", day: "numeric", month: "long", year: "numeric" } as const;

/**
 * Port 1:1 undangan Imron & Azizah (inc/view.php + assets/invite.{css,js}): sampul terkunci,
 * tirai pembuka, tulisan huruf demi huruf, benang Love Story, paralaks, musik, hitung mundur.
 */
export default function Klasik({ content: c, mode, guest, preview, wishes }: TemplateProps) {
  const root = useRef<HTMLDivElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const fx = useRef({ hold: false, pending: [] as Element[], drawTimeline: () => {} });
  const [opened, setOpened] = useState(!!preview);
  const [still, setStill] = useState(!!preview);
  const [busy, setBusy] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [played, setPlayed] = useState(false);
  const draft = mode === "draft";
  const D = eventDate(c.acara[0]);
  const zona = c.acara[0].zona;
  const pair = pairName(c);
  const short = D ? fmtShort(D, zona) : "";
  const long = D ? fmtLong(D, zona, LONG) : "";
  const musicUrl = draft ? "" : c.musik.file;

  useEffect(() => {
    if (!preview && matchMedia("(prefers-reduced-motion: reduce)").matches) setStill(true);
  }, [preview]);

  // Muncul saat digulir; isi sampul langsung tampil.
  useEffect(() => {
    const el = root.current;
    if (!el || still) return;
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((e) => {
          if (!e.isIntersecting) return;
          io.unobserve(e.target);
          if (fx.current.hold) fx.current.pending.push(e.target);
          else e.target.classList.add("is-in");
        }),
      { threshold: 0.12, rootMargin: "0px 0px -6% 0px" },
    );
    el.querySelectorAll("[data-a],.type,#frame,.cal,.ev,.thread,.ls-dood,.disco").forEach((n) => {
      if (!n.classList.contains("is-in")) io.observe(n);
    });
    requestAnimationFrame(() => requestAnimationFrame(() => el.querySelectorAll("#cover [data-a],#cover .type").forEach((n) => n.classList.add("is-in"))));
    return () => io.disconnect();
  }, [still, draft]);

  // Efek gulir: bilah progres, paralaks, benang + pin Love Story.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const prog = el.querySelector<HTMLElement>("#progress");
    const par = [...el.querySelectorAll<HTMLElement>("[data-par]")];
    const tl = el.querySelector<HTMLElement>("#tl");
    const fg = el.querySelector<SVGPathElement>(".tl-line .fg");
    const pin = el.querySelector<HTMLElement>(".tl-pin");
    let tlLen = 0;
    let ticking = false;
    const frame = () => {
      ticking = false;
      const vh = innerHeight;
      const max = document.documentElement.scrollHeight - vh;
      if (prog) prog.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
      if (!still)
        par.forEach((p) => {
          const r = p.parentElement!.getBoundingClientRect();
          if (r.bottom < -100 || r.top > vh + 100) return;
          p.style.translate = `0 ${(-(r.top + r.height / 2 - vh / 2) * parseFloat(p.dataset.par!)).toFixed(1)}px`;
        });
      if (tlLen && tl && fg && pin) {
        const r = tl.getBoundingClientRect();
        const p = still ? 1 : Math.max(0, Math.min(1, (vh * 0.72 - r.top) / r.height));
        fg.style.strokeDashoffset = (1 - p).toFixed(4);
        const pt = fg.getPointAtLength(p * tlLen);
        pin.style.transform = `translate(${pt.x}px,${pt.y}px)`;
      }
    };
    const drawTimeline = () => {
      if (!tl || !fg || !tl.offsetHeight) return;
      const h = tl.offsetHeight;
      const svg = tl.querySelector("svg.tl-line")!;
      svg.setAttribute("viewBox", `0 0 44 ${h}`);
      let p = "M22 0";
      let y = 0;
      let s = 1;
      while (y < h) {
        const y2 = Math.min(h, y + 120);
        p += ` C${22 + 9 * s} ${(y + (y2 - y) * 0.33).toFixed(0)} ${22 + 9 * s} ${(y + (y2 - y) * 0.66).toFixed(0)} 22 ${y2}`;
        y = y2;
        s = -s;
      }
      svg.querySelectorAll("path").forEach((x) => x.setAttribute("d", p));
      tlLen = fg.getTotalLength();
      frame();
    };
    fx.current.drawTimeline = drawTimeline;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(frame);
      }
    };
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", drawTimeline);
    const ro = tl && "ResizeObserver" in window ? new ResizeObserver(drawTimeline) : null;
    if (tl) ro?.observe(tl);
    drawTimeline();
    frame();
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", drawTimeline);
      ro?.disconnect();
    };
  }, [still, opened, draft, c.kisah]);

  // Musik berhenti saat tab disembunyikan.
  useEffect(() => {
    const off = () => document.hidden && audio.current?.pause();
    document.addEventListener("visibilitychange", off);
    return () => document.removeEventListener("visibilitychange", off);
  }, []);

  const toggle = useCallback(() => {
    const a = audio.current;
    if (!a || !musicUrl) return;
    if (playing) a.pause();
    else
      a.play()
        .then(() => setPlayed(true))
        .catch(() => {});
  }, [playing, musicUrl]);

  // Buka undangan: tirai lingkaran lalu terangkat.
  const open = async (btn: HTMLButtonElement) => {
    const el = root.current!;
    const first = el.querySelector<HTMLElement>("#save") ?? el.querySelector<HTMLElement>(".rest > *");
    if (preview) return first?.scrollIntoView({ behavior: "smooth" });
    if (busy) return;
    setBusy(true);
    const unlock = () => {
      flushSync(() => setOpened(true));
      // seperti aslinya: musik mulai saat undangan dibuka (klik = izin putar dari peramban)
      if (musicUrl) audio.current?.play().then(() => setPlayed(true)).catch(() => {});
      fx.current.drawTimeline();
      if (first) scrollTo({ top: first.getBoundingClientRect().top + scrollY, behavior: "auto" });
    };
    const curtain = el.querySelector<HTMLElement>("#curtain");
    if (still || !curtain?.animate) {
      unlock();
      setBusy(false);
      return;
    }
    const r = btn.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    curtain.hidden = false;
    fx.current.hold = true;
    const grow = curtain.animate([{ clipPath: `circle(0px at ${x}px ${y}px)` }, { clipPath: `circle(150% at ${x}px ${y}px)` }], { duration: 750, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" });
    await grow.finished.catch(() => {});
    unlock();
    const texts = [...curtain.querySelectorAll<HTMLElement>(".cur-names,.cur-sub")];
    texts.forEach((n, i) => n.animate([{ opacity: 0, transform: "translateY(18px) scale(.94)" }, { opacity: 1, transform: "none" }], { duration: 650, delay: i * 140, easing: "cubic-bezier(.22,1,.36,1)", fill: "forwards" }));
    await new Promise((res) => setTimeout(res, 1150));
    const lift = curtain.animate([{ transform: "translateY(0)", borderRadius: "0" }, { transform: "translateY(-105%)", borderRadius: "0 0 50% 50% / 0 0 14% 14%" }], { duration: 950, easing: "cubic-bezier(.65,0,.35,1)", fill: "forwards" });
    setTimeout(() => {
      fx.current.hold = false;
      fx.current.pending.splice(0).forEach((n) => n.classList.add("is-in"));
    }, 380);
    await lift.finished.catch(() => {});
    curtain.hidden = true;
    grow.cancel();
    lift.cancel();
    texts.forEach((n) => n.getAnimations().forEach((a) => a.cancel()));
    setBusy(false);
  };

  const style = { "--c": c.tema.utama, "--paper": c.tema.latar, "--ink": c.tema.tinta } as CSSProperties;
  const cls = ["inv-klasik caps", FONTS, !opened && "locked", still && "still", preview && "embed"].filter(Boolean).join(" ");
  const pv = draft ? "pv" : undefined;
  const Lock = ({ title }: { title: string }) => (
    <div className="lockc">
      <b>{title}</b>
      <p>Bayar untuk membuka bagian ini.</p>
    </div>
  );

  return (
    <div ref={root} className={cls} style={style}>
      <Sprite />
      <div id="progress" aria-hidden="true" />

      <main className="page">
        {/* ================= SAMPUL ================= */}
        <section id="cover" className={pv}>
          <div className="ttl" data-a="fade">
            <svg className="ring-ic wig" viewBox="0 0 60 60" aria-hidden="true"><path className="dd dr" pathLength={1} d="M16 44a14 14 0 1 0 28 0a14 14 0 1 0-28 0" /><path className="dd" d="M21 44a9 9 0 1 0 18 0" /><path className="dd dr" pathLength={1} d="M22 28H38L42 23L36 18H24L18 23ZM18 23H42M27 18L30 28L33 18" /><path className="dd" d="M30 12V6M21 14L17 9M39 14L43 9M15 21L9 19M45 21L51 19" /></svg>
            <Type as="h1" className="hand t-xl" text={"We are\ngetting\nmarried"} />
            <svg className="bowx wig" viewBox="0 0 60 50" aria-hidden="true"><use href="#bow" className="dd" /></svg>
          </div>
          <Couple pria={c.foto.pria} wanita={c.foto.wanita} />
          <p className="names" data-a="up" style={d(".9s")}>{pair}</p>
          <p className="names date" data-a="up" style={d("1s")}>{short}</p>
          {guest && (
            <div className="guest" data-a="up" style={d("1.1s")}>
              <p className="small">Kepada Yth. Bapak/Ibu/Saudara/i</p>
              <b>{guest}</b>
            </div>
          )}
          <button id="open" className="btn" data-a="pop" style={d("1.25s")} type="button" disabled={busy} onClick={(e) => open(e.currentTarget)}>
            <svg viewBox="0 0 40 40" className="dd" style={{ stroke: "currentColor", width: 22, height: 22 }} aria-hidden="true"><use href="#i-gift" /></svg>
            <span>Open Invitation</span>
          </button>
        </section>

        <div className="rest">
          {/* ================= SAVE THE DATE + MUSIK ================= */}
          {draft ? (
            <Lock title="Ayat & Musik" />
          ) : (
            <section id="save">
              <Type className="hand t-xl" text="Save the date!" />
              <svg className="thread" data-a="fade" viewBox="0 0 360 130" aria-hidden="true"><path className="dd dr" pathLength={1} strokeWidth={2.8} d="M-5 28C70 28 120 112 180 112C168 100 150 92 152 80C154 68 172 66 180 78C188 66 206 68 208 80C210 92 192 100 180 112C240 112 290 28 365 28" /><g className="dd"><use className="twk" href="#spk" x="140" y="54" width="12" height="12" /><use className="twk" style={{ animationDelay: "-1s" }} href="#spk" x="212" y="50" width="14" height="14" /></g></svg>
              <svg className="blob" data-par=".18" viewBox="0 0 60 260" aria-hidden="true"><path fill="var(--c)" d="M60 0C30 18 12 60 24 104C34 140 6 170 14 210C20 238 40 252 60 260Z" /></svg>
              <svg className="blob l" data-par="-.12" viewBox="0 0 60 260" aria-hidden="true"><path fill="var(--c)" d="M60 0C30 18 12 60 24 104C34 140 6 170 14 210C20 238 40 252 60 260Z" /></svg>
              <p className="names" data-a="up">{pair}</p>
              {c.ayat.aktif && (
                <div id="ayatBox">
                  <p className="ayat" data-a="up">“{c.ayat.teks}”</p>
                  <p className="small" data-a="up">{c.ayat.sumber}</p>
                </div>
              )}
              {musicUrl && <Player c={c} audio={audio} playing={playing} played={played} toggle={toggle} />}
            </section>
          )}

          {/* ================= SALAM ================= */}
          {!draft && (
            <section id="salam">
              <p className="bism" data-a="zoom">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</p>
              <p data-a="up">{c.teks.salam}</p>
              <p className="intro" data-a="up">{c.teks.pembuka}</p>
            </section>
          )}

          {/* ================= MEMPELAI ================= */}
          <section id="mempelai">
            <Type className="hand t-m" text="Bride & Groom" />
            <Frame src={c.foto.sampul} />
            <Person p={c.pria} side="left" />
            <p className="amp" data-a="pop">&amp;</p>
            <Person p={c.wanita} side="right" />
          </section>

          {draft ? (
            <Lock title="Kisah, Acara, Lokasi & Live Streaming" />
          ) : (
            <>
              {c.kisah.aktif && c.kisah.bab.length > 0 && <Story c={c} />}
              <Events c={c} />
              {c.live.aktif && c.live.url && (
                <section id="live">
                  <svg className="live-ico wig" data-a="pop" viewBox="0 0 48 40" aria-hidden="true"><rect className="dd" x="4" y="8" width="30" height="24" rx="4" /><path className="dd" d="M34 16l10-6v20l-10-6" /><circle cx="12" cy="15" r="3" fill="var(--c)" className="hb" /></svg>
                  <Type className="hand t-m" text="Live Streaming" />
                  <p className="sub" data-a="up">{c.live.teks || "Bagi keluarga dan sahabat yang berhalangan hadir, saksikan momen bahagia kami secara langsung."}</p>
                  {long && (
                    <p className="small" data-a="up">
                      {long}
                      {c.acara[0].mulai && ` · ${c.acara[0].mulai} ${zona}`}
                    </p>
                  )}
                  <a className="btn" data-a="pop" href={c.live.url} target="_blank" rel="noopener noreferrer">
                    Tonton Siaran Langsung
                  </a>
                </section>
              )}
              {c.foto.galeri.length > 3 && (
                <section id="galeri">
                  <Type className="hand t-m" text="Galeri" />
                  <div className="gal">
                    {c.foto.galeri.map((src, i) => (
                      <img key={src} src={src} alt={`Foto ${i + 1}`} loading="lazy" data-a="up" />
                    ))}
                  </div>
                </section>
              )}
              {youtubeId(c.video.url) && (
                <section id="video">
                  <Type className="hand t-m" text="Our Video" />
                  <div className="vid" data-a="zoom">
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
            </>
          )}
          {draft && <Lock title="Galeri, Video, Tanda Kasih & Ucapan Tamu" />}

          {/* ================= HITUNG MUNDUR ================= */}
          <section id="final">
            <div className="final">
              <div data-a="left">
                <h2 className="hand">Our big day awaits</h2>
                <Countdown target={D} long={long} still={still} />
                {!draft && (
                  <a className="btn ghost" href={D ? calendarUrl(c, D) : "#"} target="_blank" rel="noopener noreferrer">
                    Simpan ke kalender
                  </a>
                )}
              </div>
              <div className="strip" data-a="tilt">
                {[0, 1, 2].map((i) =>
                  !draft && c.foto.galeri[i] ? <img key={i} src={c.foto.galeri[i]} alt={`Foto kenangan ${i + 1}`} loading="lazy" /> : <Ph key={i} label={`Foto ${i + 1}`} />,
                )}
              </div>
            </div>
            <Type className="hand t-l see" text={`See you on\n${short}`} />
            <p className="names" data-a="up">{pair}</p>
          </section>

          {!draft && (
            <footer className="foot">
              <p data-a="up">Atas kehadiran dan doa restunya, kami ucapkan terima kasih.</p>
              <p data-a="up" style={{ marginTop: 10 }}>{c.teks.salamPenutup}</p>
              <p data-a="up" style={{ marginTop: 18 }}>Kami yang berbahagia,</p>
              <p className="names big" data-a="pop">{pair}</p>
              <p className="fam" data-a="up">{c.teks.keluarga}</p>
            </footer>
          )}
        </div>
      </main>

      <div id="curtain" hidden>
        <p className="cur-names">{pair}</p>
        <p className="cur-sub">{long}</p>
      </div>
      {musicUrl && (
        <>
          <button className={"fab" + (played ? " show" : "") + (playing ? " on" : "")} type="button" aria-label={playing ? "Jeda musik" : "Putar musik"} onClick={toggle}>
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.6A4 4 0 1 0 14 17V7h4V3z" /></svg>
          </button>
          <audio ref={audio} src={musicUrl} preload="none" loop onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
        </>
      )}
    </div>
  );
}

type C = TemplateProps["content"];

function Player({ c, audio, playing, played, toggle }: { c: C; audio: React.RefObject<HTMLAudioElement | null>; playing: boolean; played: boolean; toggle: () => void }) {
  const [t, setT] = useState({ cur: 0, dur: 0 });
  useEffect(() => {
    const a = audio.current;
    if (!a) return;
    const up = () => setT({ cur: a.currentTime, dur: a.duration || 0 });
    a.addEventListener("timeupdate", up);
    a.addEventListener("loadedmetadata", up);
    return () => {
      a.removeEventListener("timeupdate", up);
      a.removeEventListener("loadedmetadata", up);
    };
  }, [audio]);
  const mm = (s: number) => {
    const x = Math.max(0, Math.floor(s || 0));
    return `${String(Math.floor(x / 60)).padStart(2, "0")}:${String(x % 60).padStart(2, "0")}`;
  };
  return (
    <div id="playerBox">
      <div className={"player" + (playing ? " playing" : "")} data-a="zoom">
        <div className="thumb">
          {c.foto.sampul ? (
            <img src={c.foto.sampul} alt="" />
          ) : (
            <svg className="disc" viewBox="0 0 60 60" aria-hidden="true"><circle cx="30" cy="30" r="27" fill="#120f0f" stroke="#5a4b48" /><circle cx="30" cy="30" r="18" fill="none" stroke="#3a3030" /><circle cx="30" cy="30" r="9" fill="var(--c)" /><circle cx="30" cy="30" r="2" fill="#f2ece8" /></svg>
          )}
        </div>
        <div>
          <p className="mt">{c.musik.judul || "Lagu kami"}</p>
          <p className="ma">{c.musik.artis}</p>
          <div
            className="bar"
            onClick={(e) => {
              const r = e.currentTarget.getBoundingClientRect();
              if (audio.current?.duration) audio.current.currentTime = ((e.clientX - r.left) / r.width) * audio.current.duration;
            }}
          >
            <i style={{ width: t.dur ? `${((t.cur / t.dur) * 100).toFixed(1)}%` : "0" }} />
          </div>
          <div className="times">
            <span>{mm(t.cur)}</span>
            <span>{mm(t.dur)}</span>
          </div>
        </div>
        <div className="ctl">
          <button type="button" aria-label="Mundur 10 detik" onClick={() => audio.current && (audio.current.currentTime = Math.max(0, audio.current.currentTime - 10))}>
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 6h2v12H6zM9.5 12 18 18V6z" /></svg>
          </button>
          <button type="button" className="pp" aria-label={playing ? "Jeda musik" : "Putar musik"} onClick={toggle}>
            <svg viewBox="0 0 24 24" fill="currentColor"><path d={playing ? "M7 5h4v14H7zM13 5h4v14h-4z" : "M8 5v14l11-7z"} /></svg>
          </button>
          <button type="button" aria-label="Maju 10 detik" onClick={() => audio.current?.duration && (audio.current.currentTime = Math.min(audio.current.duration - 1, audio.current.currentTime + 10))}>
            <svg viewBox="0 0 24 24" fill="currentColor"><path d="M16 6h2v12h-2zM6 18l8.5-6L6 6z" /></svg>
          </button>
        </div>
      </div>
      <p className="hint">{played ? "Selamat menikmati" : "Ketuk tombol putar untuk mendengarkan musik"}</p>
    </div>
  );
}

function Person({ p, side }: { p: C["pria"]; side: "left" | "right" }) {
  return (
    <div className="person" data-a={side}>
      <h3>{p.lengkap || p.panggilan || (side === "left" ? "Nama Mempelai Pria" : "Nama Mempelai Wanita")}</h3>
      <p>{p.keterangan}</p>
      <p>{[p.ayah, p.ibu].filter(Boolean).join(" & ")}</p>
    </div>
  );
}

function Story({ c }: { c: C }) {
  const icons = ["i-book", "i-chat", "i-boat", "i-home", "i-ring"];
  return (
    <section id="kisah">
      <Type className="hand t-l" text={c.kisah.judul} />
      <svg className="ls-dood wig" data-a="pop" viewBox="0 0 120 40" aria-hidden="true"><path className="dd dr" pathLength={1} d="M4 30C30 30 34 8 52 10C66 12 60 30 48 26C40 23 46 8 60 8C80 8 90 30 116 26" /><use href="#heart" x="52" y="2" width="16" height="16" fill="var(--c)" /></svg>
      <div className="tl" id="tl">
        <svg className="tl-line" aria-hidden="true"><path className="bg" /><path className="fg" pathLength={1} /></svg>
        <svg className="tl-pin" viewBox="0 0 24 24" aria-hidden="true"><use href="#heart" fill="var(--c)" /></svg>
        <div id="chapters">
          {c.kisah.bab.map((b, i) => (
            <article key={i} className="bab" data-a="right">
              <span className="yr">{b.tahun}</span>
              <svg className="ico wig" viewBox="0 0 40 40" aria-hidden="true"><use href={`#${icons[i % icons.length]}`} className="dd" /></svg>
              <h3>{b.judul}</h3>
              {b.isi.split(/\n+/).map((t, k) => (
                <p key={k}>{t}</p>
              ))}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

const CANDLES = (
  <svg className="candles" data-a="pop" viewBox="0 0 70 80" aria-hidden="true"><use href="#candles" className="dd" /><path className="flame" fill="var(--c)" d="M22 31C18 27 20 22 22 17C24 22 26 27 22 31Z" /><path className="flame" style={{ animationDelay: "-.3s" }} fill="var(--c)" d="M35 19C31 15 33 10 35 5C37 10 39 15 35 19Z" /><path className="flame" style={{ animationDelay: "-.6s" }} fill="var(--c)" d="M48 27C44 23 46 18 48 13C50 18 52 23 48 27Z" /></svg>
);

function Events({ c }: { c: C }) {
  const D = eventDate(c.acara[0]);
  const zona = c.acara[0].zona;
  const cells = D ? [-1, 0, 1].map((k) => new Date(D.getTime() + k * 864e5)) : [];
  return (
    <section id="tanggal">
      <div className="std2">
        <svg className="disco" data-a="pop" viewBox="0 0 130 150" aria-hidden="true"><g className="swing"><path className="dd" d="M65 0V34" /><rect className="dd" x="58" y="34" width="14" height="8" rx="2" /><circle className="dd dr" pathLength={1} cx="65" cy="88" r="44" /><ellipse className="dd" cx="65" cy="88" rx="16" ry="44" /><ellipse className="dd" cx="65" cy="88" rx="32" ry="44" /><path className="dd" d="M28 64H102M23 76H107M21 88H109M23 100H107M28 112H102" /><path fill="var(--c)" className="glint" d="M74 68h7v7h-7zM44 92h6v6h-6zM84 98h6v6h-6z" /></g><g className="dd"><use className="twk" href="#spk" x="2" y="34" width="16" height="16" /><use className="twk" style={{ animationDelay: "-1s" }} href="#spk" x="108" y="28" width="14" height="14" /><use className="twk" style={{ animationDelay: "-.5s" }} href="#spk" x="112" y="124" width="16" height="16" /></g><path className="dd" d="M6 130c6-7 12 5 18-2" /></svg>
        <Type className="hand t-l" text="Save the date!" />
      </div>
      <div className="cal" data-a="tilt">
        <div className="cal-in">
          {cells.map((x, i) => (
            <div className="c" key={i}>
              <span className="wd">{fmtLong(x, zona, { weekday: "long" })}</span>
              <span className="dn">{fmtLong(x, zona, { day: "numeric" })}</span>
              {i === 1 && (
                <>
                  <svg className="circ" viewBox="0 0 96 84" aria-hidden="true"><path className="dd dr" pathLength={1} d="M60 8C30 2 6 20 8 44C10 70 44 82 70 72C92 62 94 30 74 16C62 8 44 8 34 12" /></svg>
                  <span className="dday">D-day!!</span>
                </>
              )}
            </div>
          ))}
        </div>
      </div>
      <div id="events">
        {c.acara.map((a, i) => {
          const s = eventDate({ ...a, tanggal: a.tanggal || c.acara[0].tanggal, mulai: a.mulai || "00:00" });
          const e = a.selesai ? eventDate({ ...a, tanggal: a.tanggal || c.acara[0].tanggal, mulai: a.selesai }) : null;
          const time = s && a.mulai ? `${fmtTime(s, a.zona)} ${a.zona} – ${e ? `${fmtTime(e, a.zona)} ${a.zona}` : "selesai"}` : "";
          return (
            <div key={i} style={{ display: "contents" }}>
              <article className="ev">
                <h3 className="hand t-l" data-a="pop">{a.nama}</h3>
                <p className="ev-date" data-a="up">{s ? fmtLong(s, a.zona, LONG) : ""}</p>
                {time && <p className="ev-time" data-a="up">{time}</p>}
                <p className="ev-place" data-a="up">{a.tempat}</p>
                <p className="ev-addr" data-a="up">{a.alamat}</p>
                {a.maps && (
                  <a className="btn" data-a="pop" href={a.maps} target="_blank" rel="noopener noreferrer">
                    Lihat Lokasi
                  </a>
                )}
              </article>
              {CANDLES}
            </div>
          );
        })}
      </div>
      <p className="closing" data-a="up">{c.teks.penutup}</p>
    </section>
  );
}

function CopyBtn({ text, label }: { text: string; label: string }) {
  const [state, setState] = useState<"" | "ok" | "fail">("");
  return (
    <button
      className={"acct-copy" + (state === "ok" ? " ok" : "")}
      type="button"
      onClick={async (ev) => {
        const b = ev.currentTarget;
        let ok = false;
        try {
          await navigator.clipboard.writeText(text);
          ok = true;
        } catch {
          const ta = document.createElement("textarea");
          ta.value = text;
          ta.style.position = "fixed";
          ta.style.opacity = "0";
          document.body.append(ta);
          ta.select();
          try {
            ok = document.execCommand("copy");
          } catch {}
          ta.remove();
        }
        setState(ok ? "ok" : "fail");
        if (ok) burst(b);
        setTimeout(() => setState(""), 1800);
      }}
    >
      <svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h9" /></svg>
      <span>{state === "ok" ? "Tersalin ✓" : state === "fail" ? "Salin manual ya" : label}</span>
    </button>
  );
}

function Gift({ c }: { c: C }) {
  const isNum = (n: string) => /^[\d\s-]+$/.test(n);
  const grup = (n: string) => (isNum(n) ? n.replace(/\D/g, "").replace(/(\d{4})(?=\d)/g, "$1 ") : n);
  const salin = (n: string) => (isNum(n) ? n.replace(/\D/g, "") : n);
  const k = c.hadiah.kado;
  let n = 0;
  return (
    <section id="hadiah">
      <svg className="gift-ico wig" data-a="pop" viewBox="0 0 40 40" aria-hidden="true"><use href="#i-gift" className="dd" /></svg>
      <Type className="hand t-m" text="Tanda Kasih" />
      <p className="sub" data-a="up">{c.hadiah.teks}</p>
      <div className="accts">
        {c.hadiah.rekening.map((r, i) => (
          <div className="acct" data-a="tilt" key={i} style={d(`${n++ * 0.1}s`)}>
            <div className="acct-top">
              <span className="acct-bank">{r.bank}</span>
              <svg className="acct-chip" viewBox="0 0 40 30" aria-hidden="true"><rect x="1" y="1" width="38" height="28" rx="6" /><path d="M1 11h11M1 19h11M28 11h11M28 19h11M12 1v28M28 1v28M12 15h16" /></svg>
            </div>
            <p className="acct-no">{grup(r.nomor)}</p>
            <div className="acct-bot">
              <div>
                <span className="acct-lbl">Atas nama</span>
                <span className="acct-nama">{r.nama}</span>
              </div>
              <CopyBtn text={salin(r.nomor)} label="Salin" />
            </div>
          </div>
        ))}
        {k.alamat && (
          <div className="kado" data-a="up" style={d(`${n++ * 0.1}s`)}>
            <div className="kado-top">
              <svg className="kado-ico" viewBox="0 0 40 40" aria-hidden="true"><path d="M6 16h28v6H6ZM8 22h24v13H8ZM20 16v19M20 16c-3-6-11-7-11-2 0 3 6 2 11 2Zm0 0c3-6 11-7 11-2 0 3-6 2-11 2Z" /></svg>
              <span className="kado-jdl">Kirim Kado</span>
            </div>
            {k.penerima && <p className="kado-nama">{k.penerima}</p>}
            {k.telepon && <p className="kado-telp">{k.telepon}</p>}
            <p className="kado-alamat">{k.alamat}</p>
            <CopyBtn text={[k.penerima, k.telepon, k.alamat].filter(Boolean).join("\n")} label="Salin alamat" />
          </div>
        )}
      </div>
    </section>
  );
}

function Countdown({ target, long, still }: { target: Date | null; long: string; still: boolean }) {
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);
  const s = target && now ? Math.max(0, Math.floor((target.getTime() - now) / 1000)) : 0;
  const v = [Math.floor(s / 86400), Math.floor((s % 86400) / 3600), Math.floor((s % 3600) / 60), s % 60].map((x) => String(x).padStart(2, "0"));
  const labels = ["hari", "jam", "menit", "detik"];
  const out: ReactNode[] = [];
  v.forEach((x, i) => {
    if (i) out.push(<i key={`s${i}`}>:</i>);
    out.push(
      <div key={labels[i]}>
        {/* key berganti → elemen dipasang ulang → animasi "tick" berulang seperti aslinya */}
        <b key={x} className={still || now === null ? undefined : "tick"}>
          {x}
        </b>
        <span>{labels[i]}</span>
      </div>,
    );
  });
  return (
    <>
      <div className="cd">{out}</div>
      <p className="cdmsg">{!target ? "Tanggal acara belum diisi." : now !== null && target.getTime() <= now ? "Alhamdulillah, hari bahagia telah tiba." : `Menuju ${long}`}</p>
    </>
  );
}

function Ph({ label }: { label: string }) {
  return (
    <div className="ph">
      <svg viewBox="0 0 40 40" className="dd" style={{ stroke: "currentColor" }} aria-hidden="true"><use href="#cam" /></svg>
      <span>{label}</span>
    </div>
  );
}

function wavy(cx: number, cy: number, rx: number, ry: number, a: number, n: number) {
  let p = "";
  for (let i = 0; i <= 240; i++) {
    const t = (i / 240) * Math.PI * 2;
    const k = 1 + a * Math.sin(n * t);
    p += (i ? "L" : "M") + (cx + rx * k * Math.cos(t)).toFixed(1) + " " + (cy + ry * k * Math.sin(t)).toFixed(1);
  }
  return p + "Z";
}
const P1 = wavy(150, 196, 116, 148, 0.035, 18);
const P2 = wavy(150, 196, 124, 156, 0.03, 18);

function Frame({ src }: { src: string }) {
  return (
    <div id="frame" data-a="zoom">
      <svg viewBox="0 0 300 370" role="img" aria-label="Foto kedua mempelai">
        <defs>
          <clipPath id="fc">
            <path d={P1} />
          </clipPath>
        </defs>
        {src ? (
          <image href={src} x="20" y="34" width="260" height="324" preserveAspectRatio="xMidYMid slice" clipPath="url(#fc)" />
        ) : (
          <g clipPath="url(#fc)">
            <rect width="300" height="380" fill="var(--soft)" />
            <use href="#cam" x="124" y="160" width="52" height="52" className="dd" style={{ stroke: "var(--muted)" }} />
            <text x="150" y="234" textAnchor="middle" fill="var(--muted)" fontSize="18" style={{ fontFamily: "var(--fb)" }}>
              Foto berdua
            </text>
          </g>
        )}
        <path className="dd dr" pathLength={1} d={P1} />
        <path className="dd" strokeWidth={1.5} d={P2} />
        <g className="wig" style={{ transformOrigin: "150px 40px" }}>
          <use href="#bow" x="110" y="12" width="80" height="66" className="dd" style={{ fill: "var(--paper)" }} />
        </g>
      </svg>
    </div>
  );
}

function Couple({ pria, wanita }: { pria: string; wanita: string }) {
  return (
    <svg id="couple" className="ill" data-a="pop" style={d(".5s")} viewBox="0 0 240 234" role="img" aria-label="Ilustrasi kedua mempelai memegang bingkai berisi foto masing-masing">
      <defs>
        <clipPath id="clipP"><rect x="38" y="26" width="68" height="80" /></clipPath>
        <clipPath id="clipW"><rect x="134" y="26" width="68" height="80" /></clipPath>
      </defs>
      <path className="dd" strokeWidth={2} d="M120 2v6M112 4l2 5M128 4l-2 5" />
      <use href="#heart" className="hb" x="111" y="11" width="18" height="18" fill="var(--c)" />
      <path fill="var(--c)" d="M50 30C50 12 62 5 72 5C84 5 95 13 94 30Z" />
      <path fill="var(--c)" d="M48 128C48 120 56 116 64 116H80C88 116 96 120 96 128L95 178H49Z" />
      <path fill="var(--cd)" d="M51 178L54 222H68L72 188L76 222H90L93 178Z" />
      <path fill="var(--ink)" d="M54 222H69V227H49Q49 223 54 222ZM75 222H90Q95 223 95 227H75Z" />
      <path fill="var(--paper)" d="M65 116L72 136L79 116Z" />
      <path fill="var(--ink)" d="M67 119L72 122L67 125ZM77 119L72 122L77 125Z" />
      <circle fill="var(--paper)" cx="72" cy="148" r="1.8" />
      <circle fill="var(--paper)" cx="72" cy="160" r="1.8" />
      <path className="dd" strokeWidth={9} d="M53 126C40 120 31 106 34 96M91 126C104 118 114 100 113 86" />
      <path className="fp" d="M168 4C146 4 136 20 136 42C136 74 130 102 128 120H208C206 102 200 74 200 42C200 20 190 4 168 4Z" />
      <path className="fp" d="M150 120H186L183 144H153Z" />
      <path className="fp" d="M153 144C141 166 130 194 124 224H212C206 194 195 166 183 144Z" />
      <path className="dd dr" pathLength={1} d="M162 152C157 174 152 198 148 222M174 152C179 174 184 198 188 222" />
      <path className="dd" strokeWidth={10} d="M149 126C136 120 126 102 127 86M187 126C200 120 208 106 206 97" />
      <path fill="none" stroke="var(--paper)" strokeWidth={5.5} strokeLinecap="round" d="M149 126C136 120 126 102 127 86M187 126C200 120 208 106 206 97" />
      <g className="lift">
        <g transform="rotate(-5 72 66)">
          <rect x="32" y="20" width="80" height="92" rx="3" fill="var(--paper)" stroke="var(--c)" strokeWidth={3} />
          <rect x="38" y="26" width="68" height="80" fill="var(--soft)" />
          {pria ? (
            <image href={pria} clipPath="url(#clipP)" x="38" y="26" width="68" height="80" preserveAspectRatio="xMidYMid slice" />
          ) : (
            <g><path className="fp" strokeWidth={2} d="M48 106Q72 84 96 106" /><circle className="fp" strokeWidth={2} cx="72" cy="62" r="17" /><path fill="var(--c)" d="M55 58C55 44 63 38 72 38C82 38 90 44 89 58C85 51 79 49 72 50C65 49 59 52 55 58Z" /><circle fill="var(--ink)" cx="66" cy="63" r="1.8" /><circle fill="var(--ink)" cx="78" cy="63" r="1.8" /><path className="dd" strokeWidth={1.8} d="M67 70Q72 74 77 70" /></g>
          )}
          <rect x="38" y="26" width="68" height="80" fill="none" stroke="var(--c)" strokeWidth={1.2} />
        </g>
        <ellipse className="fp" strokeWidth={2.2} cx="34" cy="89" rx="6.5" ry="8" />
        <ellipse className="fp" strokeWidth={2.2} cx="113" cy="79" rx="6.5" ry="8" />
        <path className="dd" strokeWidth={1.5} d="M31 87h5M110 77h5" />
      </g>
      <g className="lift" style={{ animationDelay: "-1.6s" }}>
        <g transform="rotate(5 168 66)">
          <rect x="128" y="20" width="80" height="92" rx="3" fill="var(--paper)" stroke="var(--c)" strokeWidth={3} />
          <rect x="134" y="26" width="68" height="80" fill="var(--soft)" />
          {wanita ? (
            <image href={wanita} clipPath="url(#clipW)" x="134" y="26" width="68" height="80" preserveAspectRatio="xMidYMid slice" />
          ) : (
            <g><path className="fp" strokeWidth={2} d="M144 106Q168 86 192 106" /><path className="fp" strokeWidth={2} d="M150 64C150 44 158 38 168 38C178 38 186 44 186 64C186 82 180 94 168 96C156 94 150 82 150 64Z" /><circle className="fp" strokeWidth={2} cx="168" cy="64" r="13" /><circle fill="var(--ink)" cx="163" cy="64" r="1.8" /><circle fill="var(--ink)" cx="173" cy="64" r="1.8" /><path className="dd" strokeWidth={1.8} d="M163 70Q168 74 173 70" /></g>
          )}
          <rect x="134" y="26" width="68" height="80" fill="none" stroke="var(--c)" strokeWidth={1.2} />
        </g>
        <ellipse className="fp" strokeWidth={2.2} cx="127" cy="79" rx="6.5" ry="8" />
        <ellipse className="fp" strokeWidth={2.2} cx="206" cy="89" rx="6.5" ry="8" />
        <path className="dd" strokeWidth={1.5} d="M124 77h5M203 87h5" />
      </g>
      <g className="dd">
        <use className="twk" href="#spk" x="2" y="66" width="16" height="16" />
        <use className="twk" style={{ animationDelay: "-.8s" }} href="#spk" x="222" y="60" width="16" height="16" />
        <use className="twk" style={{ animationDelay: "-1.4s" }} href="#spk" x="14" y="150" width="12" height="12" />
        <use className="twk" style={{ animationDelay: "-.4s" }} href="#spk" x="218" y="158" width="14" height="14" />
        <use className="twk" style={{ animationDelay: "-2s" }} href="#spk" x="18" y="16" width="12" height="12" />
        <use className="twk" style={{ animationDelay: "-1.1s" }} href="#spk" x="212" y="10" width="12" height="12" />
      </g>
      <path className="dd" strokeWidth={1.6} d="M30 230Q120 225 216 230" />
    </svg>
  );
}

function Sprite() {
  return (
    <svg width="0" height="0" style={{ position: "absolute" }} aria-hidden="true">
      <symbol id="spk" viewBox="-8 -8 16 16"><path d="M0-7Q0 0 7 0Q0 0 0 7Q0 0-7 0Q0 0 0-7Z" /></symbol>
      <symbol id="bow" viewBox="0 0 60 50"><path d="M30 16C20 2 4 6 9 18C13 27 25 22 30 16Z" /><path d="M30 16C40 2 56 6 51 18C47 27 35 22 30 16Z" /><path d="M28 18C25 28 20 37 15 46M32 18C35 28 40 37 46 46" /><circle cx="30" cy="17" r="3.5" /></symbol>
      <symbol id="cam" viewBox="0 0 40 40"><path d="M6 14h7l3-4h8l3 4h7v17H6Z" /><circle cx="20" cy="22" r="5.5" /></symbol>
      <symbol id="heart" viewBox="0 0 24 24"><path d="M12 21C8 17.5 2 13.6 2 8.6 2 5.5 4.4 3 7.3 3c1.9 0 3.6 1 4.7 2.6C13.1 4 14.8 3 16.7 3 19.6 3 22 5.5 22 8.6c0 5-6 8.9-10 12.4Z" /></symbol>
      <symbol id="candles" viewBox="0 0 70 80"><rect x="18" y="34" width="8" height="38" rx="1" /><rect x="31" y="22" width="8" height="50" rx="1" /><rect x="44" y="30" width="8" height="42" rx="1" /><path d="M22 34v-3M35 22v-3M48 30v-3M10 72h50M15 72c2 5 38 5 40 0" /></symbol>
      <symbol id="i-book" viewBox="0 0 40 40"><path d="M6 10c6-2 11-1 14 2 3-3 8-4 14-2v21c-6-2-11-1-14 2-3-3-8-4-14-2ZM20 12v21" /></symbol>
      <symbol id="i-chat" viewBox="0 0 40 40"><path d="M6 9h28v16H18l-7 6v-6H6ZM12 15h16M12 20h10" /></symbol>
      <symbol id="i-boat" viewBox="0 0 40 40"><path d="M5 25h30l-5 7H10ZM20 25V6l11 15H20M3 36c5-3 9 3 14 0s9 3 14 0c3-2 5 0 7 0" /></symbol>
      <symbol id="i-home" viewBox="0 0 40 40"><path d="M6 19 20 7l14 12M10 16v17h20V16M17 33v-9h6v9" /></symbol>
      <symbol id="i-ring" viewBox="0 0 40 40"><circle cx="15" cy="25" r="8" /><circle cx="25" cy="25" r="8" /><path d="m22 14 3-4 3 4-3 3Z" /></symbol>
      <symbol id="i-gift" viewBox="0 0 40 40"><path d="M5 11h30v20H5ZM5 11l15 12 15-12" /></symbol>
    </svg>
  );
}
