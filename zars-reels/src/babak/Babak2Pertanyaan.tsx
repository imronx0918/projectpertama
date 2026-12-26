import type { CSSProperties } from "react";
import { AbsoluteFill, random } from "remotion";
import { Karaoke, Kinetik } from "../komponen/Teks";
import { campur, denyut, E, jendela, klem, pegas, ramp, useT } from "../lib/gerak";
import { useSuara } from "../lib/suara";
import { F, SERIF, W } from "../tema";
import { BEAT, LEAD, NASKAH } from "../timeline";

const { p05, p06, p07, p08, p09, p10, p11, p12 } = NASKAH;

export const Babak2Pertanyaan: React.FC = () => (
  <AbsoluteFill>
    <Cermin />
    <DaftarTahunan />
    <Tumpukan />
    <TambahJadiKurang />
  </AbsoluteFill>
);

/* ───────────── "Coba jujur." berdiri di atas cermin ───────────── */

const GARIS = 948;

const Cermin: React.FC = () => {
  const t = useT();
  const keluar = 13.62;
  if (t > keluar) return null;
  const z = ramp(t, keluar - 0.3, keluar, E.masuk);
  const teks = (gaya?: CSSProperties, qa?: string) => (
    <Kinetik frasa={p05} y={GARIS - 212} ukuran={168} tebal={800} skalaAksen={1.16} keluar={keluar} gaya={gaya} qa={qa} />
  );
  return (
    <AbsoluteFill style={{ opacity: 1 - z }}>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <line x1={80 + z * 435} x2={950 - z * 435} y1={GARIS} y2={GARIS} stroke={W.emasTerang} strokeWidth={2.5} opacity={0.75} />
        <filter id="riak" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.006 0.07" numOctaves={2} seed={3 + Math.floor(t * 12)} />
          <feDisplacementMap in="SourceGraphic" scale={16} />
        </filter>
      </svg>
      {teks()}
      <AbsoluteFill
        style={{
          transform: `translateY(${2 * GARIS - 1920}px) scaleY(-1)`,
          transformOrigin: "50% 50%",
          opacity: 0.34,
          maskImage: `linear-gradient(to top, transparent ${1920 - GARIS}px, #000 ${1920 - GARIS}px, transparent ${1920 - GARIS + 215}px)`,
        }}
      >
        <AbsoluteFill style={{ filter: "url(#riak)" }}>{teks(undefined, "hias")}</AbsoluteFill>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ───────────── Daftar tiap akhir tahun: tahunnya ganti, isinya sama ───────────── */

const ISI = ["olahraga rutin", "baca buku", "nabung", "bangun pagi", "belajar skill"];
const TAMBAHAN = ["target baru", "target lagi", "dan lagi"];
const TAHUN = [2023, 2024, 2025, 2026];

const Tambah: React.FC<{ s: number; warna: string; tebal?: number; gaya?: CSSProperties }> = ({ s, warna, tebal = 0.2, gaya }) => (
  <svg width={s} height={s} viewBox="-50 -50 100 100" style={{ flex: "none", ...gaya }}>
    <rect x={-50} y={-50 * tebal} width={100} height={100 * tebal} rx={3} fill={warna} />
    <rect x={-50 * tebal} y={-50} width={100 * tebal} height={100} rx={3} fill={warna} />
  </svg>
);

const DaftarTahunan: React.FC = () => {
  const t = useT();
  const masuk = BEAT.tahunDaftar[0];
  if (t < masuk || t > BEAT.tumpukMulai + 0.1) return null;
  const datang = pegas(t, masuk, 2, 0.72);
  const memanjang = ramp(t, BEAT.ditambah - 0.06, BEAT.ditambah + 0.5, E.keluarTajam);
  const tinggi = campur(752, 1004, memanjang);

  return (
    <>
      <AbsoluteFill
        style={{
          perspective: 1500,
          perspectiveOrigin: "515px 700px",
          opacity: klem(datang * 2),
          transform: `translateY(${(1 - datang) * 420}px) rotate(${(1 - datang) * -7}deg) scale(${1 + (t - masuk) * 0.004})`,
          transformOrigin: "515px 740px",
        }}
      >
        {TAHUN.map((tahun, i) => {
          // Lembar i digeser ke samping saat lembar berikutnya datang, seperti swipe.
          const akhir = BEAT.tahunDaftar[i + 1] ?? BEAT.tumpukMulai - 0.12;
          const sobek = ramp(t, akhir - 0.14, akhir + 0.22, E.dua);
          if (sobek >= 1) return null;
          const antre = TAHUN.slice(0, i).reduce((n, _, j) => n + 1 - ramp(t, BEAT.tahunDaftar[j + 1] - 0.14, BEAT.tahunDaftar[j + 1] + 0.2, E.dua), 0);
          return (
            <div
              key={tahun}
              data-qa={i === 3 ? "fokus" : undefined}
              style={{
                position: "absolute",
                left: 515 - 345,
                top: 306,
                width: 690,
                height: tinggi,
                zIndex: 10 - i,
                boxSizing: "border-box",
                padding: "34px 48px",
                borderRadius: 14,
                background: `linear-gradient(168deg, ${W.putih}, #EADFC9)`,
                boxShadow: "0 40px 90px rgba(0,0,0,.45), 0 2px 0 rgba(255,255,255,.6) inset",
                color: W.teksGelap,
                fontFamily: F.sans,
                overflow: "hidden",
                transformOrigin: "50% 100%",
                transform: `translate(${-1010 * sobek}px, ${antre * 17 + 40 * sobek}px) rotate(${-13 * sobek}deg) scale(${1 - antre * 0.035})`,
                opacity: 1 - ramp(sobek, 0.75, 1),
                filter: antre > 0.02 ? `brightness(${1 - antre * 0.1})` : undefined,
              }}
            >
              <div style={{ display: "flex", alignItems: "baseline", justifyContent: "space-between", borderBottom: `3px solid ${W.teksGelap}`, paddingBottom: 14 }}>
                <span style={{ ...SERIF, fontSize: 78, lineHeight: 1 }}>Resolusi</span>
                <span style={{ fontWeight: 800, fontSize: 132, lineHeight: 1, letterSpacing: "-0.055em", fontVariantNumeric: "tabular-nums" }}>{tahun}</span>
              </div>
              {[...ISI, ...TAMBAHAN].map((teks, b) => {
                const baru = b >= ISI.length;
                const saat = baru ? BEAT.ditambah + (b - ISI.length) * 0.17 : BEAT.barisDaftar[b];
                const pop = denyut(t, saat, 6);
                return (
                  <div
                    key={teks}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 26,
                      height: 101,
                      borderBottom: "2px solid rgba(16,33,28,.13)",
                      fontSize: 52,
                      fontWeight: 700,
                      letterSpacing: "-0.03em",
                      opacity: baru ? ramp(t, saat - 0.05, saat + 0.1) : campur(0.62, 1, ramp(t, saat - LEAD, saat + 0.1)),
                      transform: baru ? `translateX(${(1 - pegas(t, saat - 0.05, 2.6, 0.6)) * 60}px)` : undefined,
                    }}
                  >
                    <Tambah s={36} warna={W.emasTua} tebal={0.22} gaya={{ transform: `scale(${1 + 0.7 * pop}) rotate(${pop * 90}deg)` }} />
                    {teks}
                  </div>
                );
              })}
            </div>
          );
        })}
      </AbsoluteFill>
      <Karaoke frasa={p06} y={1358} ukuran={98} tebal={800} keluar={14.92} />
      <Karaoke frasa={p07} y={1352} ukuran={70} tebal={700} tinggiBaris={1.3} skalaAksen={1.24} keluar={BEAT.tumpukMulai - 0.02} />
    </>
  );
};

/* ───────────── Tumpukan "pengen lebih ..." yang makin berat ───────────── */

type Balok = { teks: string; x: number; y: number; w: number; h: number; r: number; t: number; gaya: 0 | 1 | 2; f: number };
const LANTAI = 1296;
const BALOK: Balok[] = [
  { teks: "fokus", x: 262, y: 1246, w: 312, h: 96, r: -1, t: 18.42, gaya: 1, f: 50 },
  { teks: "konsisten", x: 640, y: 1246, w: 408, h: 96, r: 1, t: 18.62, gaya: 2, f: 50 },
  { teks: "produktif", x: 500, y: 1110, w: 740, h: 168, r: -2, t: BEAT.produktif, gaya: 0, f: 116 },
  { teks: "disiplin", x: 306, y: 966, w: 366, h: 96, r: 3, t: 19.3, gaya: 2, f: 50 },
  { teks: "cuan", x: 668, y: 970, w: 280, h: 96, r: -4, t: 19.62, gaya: 1, f: 50 },
  { teks: "sehat", x: 540, y: 834, w: 560, h: 168, r: 2, t: BEAT.sehat, gaya: 0, f: 116 },
  { teks: "glow up", x: 338, y: 690, w: 352, h: 96, r: -4, t: 20.66, gaya: 1, f: 50 },
  { teks: "sabar", x: 706, y: 694, w: 300, h: 96, r: 4, t: 20.98, gaya: 2, f: 50 },
  { teks: "tertata", x: 506, y: 556, w: 640, h: 168, r: -2.5, t: BEAT.tertata, gaya: 0, f: 116 },
  { teks: "rajin", x: 380, y: 412, w: 288, h: 96, r: 5, t: 22.36, gaya: 2, f: 50 },
  { teks: "lagi", x: 676, y: 408, w: 246, h: 96, r: -5, t: 22.58, gaya: 1, f: 50 },
];
const PALET = [
  { bg: `linear-gradient(170deg, ${W.putih}, #E9DDC6)`, fg: W.teksGelap, plus: W.emasTua, garis: "transparent" },
  { bg: `linear-gradient(170deg, ${W.emasTerang}, ${W.emas})`, fg: W.teksGelap, plus: W.teksGelap, garis: "transparent" },
  { bg: "linear-gradient(170deg, #2C6B5A, #1C4A3E)", fg: W.krem, plus: W.emasTerang, garis: "rgba(245,237,223,.18)" },
];

/** Tanda "+" terakhir yang tersisa; posisinya sama dengan "+" di balok "lagi". */
const PLUS_AWAL = { x: 676 - 78, y: 408, s: 34 };

const Tumpukan: React.FC = () => {
  const t = useT();
  if (t < BEAT.tumpukMulai || t > BEAT.sepi + 0.7) return null;
  // Kamera turun mengikuti puncak tumpukan.
  const naik = campur(-420, 0, ramp(t, 18.9, 22.1, E.sinus));
  const runtuh = Math.max(0, t - BEAT.sepi);
  const oleng = 1.7 * Math.sin((t - 22.2) * 8) * ramp(t, 22.15, 22.6) * (1 - ramp(t, BEAT.sepi, BEAT.sepi + 0.1));
  const getar = Math.max(...[BEAT.produktif, BEAT.sehat, BEAT.tertata].map((x) => denyut(t, x, 10))) * 9;

  return (
    <>
      {/* mask: balok baru terlihat setelah melewati garis kepala, jadi tidak menimpa watermark */}
      <AbsoluteFill style={{ maskImage: "linear-gradient(transparent 246px, #000 300px)" }}>
        <AbsoluteFill
          style={{
            transform: `translateY(${naik + Math.sin(t * 85) * getar}px) rotate(${oleng}deg)`,
            transformOrigin: `515px ${LANTAI}px`,
            opacity: 1 - ramp(runtuh, 0.22, 0.42),
          }}
        >
          <div
            style={{
              position: "absolute",
              left: 80,
              width: 870,
              top: LANTAI,
              height: 3,
              background: `linear-gradient(90deg, transparent, ${W.krem}, transparent)`,
              opacity: 0.35 * ramp(t, 18.2, 18.6) * (1 - ramp(runtuh, 0, 0.3)),
            }}
          />
          {BALOK.map((b, i) => {
            const d = 0.26;
            const p = klem((t - (b.t - d)) / d);
            if (p <= 0) return null;
            const c = PALET[b.gaya];
            const besar = b.h > 100;
            // Balok di bawah ikut tertekan tiap kali ada balok baru mendarat.
            const tekan = BALOK.slice(i + 1).reduce((n, o) => n + (o.h > 100 ? 11 : 5) * denyut(t, o.t, 11), 0);
            const gepeng = denyut(t, b.t, 13) * (besar ? 0.16 : 0.12);
            const lempar = runtuh * runtuh;
            const arah = b.x > 515 ? 1 : -1;
            return (
              <div
                key={b.teks}
                data-qa={besar ? "balok" : undefined}
                style={{
                  position: "absolute",
                  left: b.x - b.w / 2,
                  top: b.y - b.h / 2 - (1 - E.jatuh(p)) * 1150 + tekan + lempar * (3900 + 1100 * random(`bg${i}`)),
                  width: b.w,
                  height: b.h,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: b.f * 0.36,
                  borderRadius: 12,
                  background: c.bg,
                  border: `2px solid ${c.garis}`,
                  boxSizing: "border-box",
                  boxShadow: "0 18px 40px rgba(0,0,0,.35)",
                  color: c.fg,
                  fontFamily: F.sans,
                  fontWeight: 800,
                  fontSize: b.f,
                  letterSpacing: "-0.045em",
                  whiteSpace: "nowrap",
                  transform: `translateX(${arah * runtuh * 190}px) rotate(${b.r * p + (1 - p) * arah * 9 + arah * runtuh * (30 + 50 * random(`bs${i}`))}deg) scale(${1 + gepeng * 0.5}, ${1 - gepeng})`,
                  transformOrigin: "50% 100%",
                }}
              >
                <Tambah s={b.f * 0.68} warna={c.plus} gaya={{ opacity: b.teks === "lagi" && runtuh > 0 ? 0 : 1 }} />
                <span style={{ marginTop: -b.f * 0.1 }}>{b.teks}</span>
              </div>
            );
          })}
        </AbsoluteFill>
      </AbsoluteFill>
      <Karaoke frasa={p08} y={1384} ukuran={82} tebal={700} skalaAksen={1.26} keluar={19.84} />
      <Karaoke frasa={p09} y={1384} ukuran={82} tebal={700} skalaAksen={1.26} keluar={21.16} />
      <Karaoke frasa={p10} y={1384} ukuran={70} tebal={700} skalaAksen={1.26} keluar={BEAT.sepi + 0.04} />
    </>
  );
};

/* ───────────── "+" menjadi "-", lalu satu baris kosong untuk dijawab ───────────── */

const TambahJadiKurang: React.FC = () => {
  const t = useT();
  const suara = useSuara()(0);
  if (t < BEAT.sepi) return null;

  const keTengah = ramp(t, BEAT.sepi, BEAT.sepi + 0.85, E.dua);
  const keDaftar = ramp(t, 25.02, 25.55, E.dua);
  const pergi = ramp(t, 28.42, 28.9, E.dua);

  const s = campur(campur(PLUS_AWAL.s, 300, keTengah), 92, keDaftar);
  const x = campur(campur(PLUS_AWAL.x, 515, keTengah), 126, keDaftar);
  const y = campur(campur(PLUS_AWAL.y, 726, keTengah), 1218, keDaftar);
  const tebal = s * 0.2;

  // Garis tegak lepas dan jatuh pada kata "nanya".
  const j = Math.max(0, t - (BEAT.jadiMinus - 0.04));
  const kosong = ramp(t, 25.5, 26.6, E.dua);
  const kursor = t < BEAT.hentikan ? Math.floor(t * 3.2) % 2 === 0 : true;
  const tegas = denyut(t, BEAT.hentikan, 3.2);

  return (
    <>
      <Karaoke frasa={p11} masuk={23.2} y={1056} ukuran={100} tebal={800} tinggiBaris={1.16} skalaAksen={1.2} keluar={25.16} />

      {/* garis tegak larut dalam gelap sebelum menyentuh caption */}
      {j < 0.45 && (
        <svg width={1080} height={1920} style={{ position: "absolute", maskImage: "linear-gradient(#000 930px, transparent 1050px)" }}>
          <rect
            x={x - tebal / 2}
            y={y - s / 2}
            width={tebal}
            height={s}
            rx={tebal * 0.12}
            fill={W.emasTerang}
            opacity={1 - ramp(j, 0.2, 0.45)}
            transform={`translate(${j * 60} ${1500 * j * j}) rotate(${j * 70} ${x} ${y})`}
          />
        </svg>
      )}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="pijarPlus">
            <stop offset="0" stopColor={W.emas} stopOpacity={0.34} />
            <stop offset="1" stopColor={W.emas} stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={x} cy={y} r={s * (1.35 + 0.35 * suara)} fill="url(#pijarPlus)" opacity={keTengah * (1 - keDaftar)} />
        <g data-qa="fokus" opacity={1 - pergi}>
          <rect x={x - s / 2} y={y - tebal / 2} width={s} height={tebal} rx={tebal * 0.12} fill={W.emasTerang} />
        </g>
        {/* baris kosong yang menunggu jawaban */}
        <line
          x1={campur(208, 135, pergi)}
          x2={campur(208, 950, kosong) - 55 * pergi}
          y1={campur(1262, 1216, pergi)}
          y2={campur(1262, 1216, pergi)}
          stroke={W.krem}
          strokeWidth={3 + 2 * pergi}
          opacity={campur(0.55, 1, pergi) * ramp(t, 25.5, 25.7)}
        />
        <rect x={222} y={1158} width={6} height={88} rx={3} fill={W.emasTerang} opacity={(kursor ? 1 : 0) * ramp(t, 26.5, 26.6) * (1 - ramp(t, 28.3, 28.5))} />
      </svg>

      <Kinetik frasa={p12.slice(0, 3)} masuk={25.2} y={400} ukuran={112} tebal={800} tinggiBaris={1.13} keluar={28.55} />
      <Kinetik
        frasa={p12.slice(3)}
        masuk={27.3}
        y={752}
        ukuran={240}
        tinggiBaris={1.2}
        skalaAksen={1}
        keluar={28.55}
        gayaKata={() => ({ lineHeight: 1.1, textShadow: `0 0 ${18 + 70 * tegas}px rgba(232,190,110,${0.25 + 0.4 * tegas})` })}
      />
      <AbsoluteFill
        style={{
          opacity: 0.5 * jendela(t, BEAT.hentikan - 0.05, BEAT.hentikan + 0.5, 0.04, 0.42),
          background: "radial-gradient(700px 420px at 47% 47%, rgba(243,220,166,.32), transparent)",
        }}
      />
    </>
  );
};
