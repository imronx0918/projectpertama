import type { CSSProperties } from "react";
import { AbsoluteFill } from "remotion";
import { jalurKhatam } from "../komponen/Latar";
import { Karaoke, Kinetik } from "../komponen/Teks";
import { campur, denyut, E, jendela, klem, ramp, useT } from "../lib/gerak";
import { useSuara } from "../lib/suara";
import { F, SERIF, W } from "../tema";
import { BEAT, LEAD, NASKAH } from "../timeline";

const { p13, p14, p16, p17 } = NASKAH;
const X = 515;
const LANTAI = 1216;
const PUNCAK = 292;

export const Babak3Muhasabah: React.FC = () => {
  const t = useT();
  const suara = useSuara()(0);
  if (t < BEAT.gapura - 0.1) return null;
  const tinggi = ramp(t, BEAT.gapura - 0.05, BEAT.gapura + 1.05, E.keluarTajam);
  const zoom = 1 + 5.6 * ramp(t, BEAT.melangkah + 0.2, BEAT.tembus + 0.12, E.masuk);
  const penuh = ramp(t, BEAT.tembus - 0.35, BEAT.tembus);

  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ transform: `scale(${zoom})`, transformOrigin: `${X}px 1010px` }}>
        <Gapura h={tinggi} suara={suara} />
        <Jejak />
      </AbsoluteFill>
      <Ayat />
      <Orang />
      <AbsoluteFill style={{ background: "#F6EDDB", opacity: penuh }} />

      <Karaoke frasa={p13} y={1310} ukuran={74} tebal={700} skalaAksen={1.24} keluar={30.78} />
      <Muhasabah />
      <Kinetik
        frasa={[[["Evaluasi", p16[0][0][1], p16[0][0][2], 1]], [p16[0][1]]]}
        masuk={38.4}
        x={X}
        y={462}
        rata="center"
        ukuran={112}
        tebal={800}
        tinggiBaris={1.14}
        skalaAksen={1.42}
        warna={W.teksGelap}
        aksen={W.emasTua}
        keluar={39.92}
      />
      <Kinetik
        frasa={[[p17[0][0]], [p17[0][1]], [p17[0][2]]]}
        masuk={39.8}
        x={X}
        y={462}
        rata="center"
        ukuran={112}
        tebal={800}
        tinggiBaris={1.14}
        skalaAksen={1.3}
        warna={W.teksGelap}
        aksen={W.emasTua}
        keluar={41.3}
      />
    </AbsoluteFill>
  );
};

/* ───────────── Gapura (lengkung mihrab) yang tumbuh dari garis kosong ───────────── */

/** Lengkung runcing empat pusat. `s` = jarak ke dalam (positif) atau ke luar (negatif). */
const lengkung = (s: number, h: number) => {
  const y = (v: number) => LANTAI - (LANTAI - v) * h;
  const l = 135 + s;
  const r = 895 - s;
  const a = PUNCAK + s * 1.18;
  return `M${l} ${y(LANTAI)}L${l} ${y(668)}C${l} ${y(490 + s * 0.4)} ${330 + s * 0.4} ${y(404 + s)} ${X} ${y(a)}C${700 - s * 0.4} ${y(404 + s)} ${r} ${y(490 + s * 0.4)} ${r} ${y(668)}L${r} ${y(LANTAI)}Z`;
};

const Gapura: React.FC<{ h: number; suara: number }> = ({ h, suara }) => {
  const t = useT();
  if (h <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
      <defs>
        <linearGradient id="cahayaGapura" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#FFFBF0" />
          <stop offset="0.55" stopColor="#FBF1DB" />
          <stop offset="1" stopColor="#F3DDAE" />
        </linearGradient>
        <linearGradient id="kusen" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7A5A22" />
          <stop offset="0.12" stopColor="#E7C985" />
          <stop offset="0.5" stopColor="#F7E6BC" />
          <stop offset="0.88" stopColor="#E7C985" />
          <stop offset="1" stopColor="#7A5A22" />
        </linearGradient>
        <linearGradient id="tumpah" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F0D79C" stopOpacity={0.34} />
          <stop offset="1" stopColor="#F0D79C" stopOpacity={0} />
        </linearGradient>
        <radialGradient id="halo" cx="0.5" cy="0.46" r="0.5">
          <stop offset="0" stopColor="#F2D596" stopOpacity={0.5} />
          <stop offset="0.6" stopColor="#D6A64F" stopOpacity={0.16} />
          <stop offset="1" stopColor="#D6A64F" stopOpacity={0} />
        </radialGradient>
        <clipPath id="dalamGapura">
          <path d={lengkung(24, h)} />
        </clipPath>
      </defs>
      <ellipse cx={X} cy={780} rx={860} ry={980} fill="url(#halo)" opacity={h * (0.72 + 0.3 * suara)} />
      <path d={`M135 ${LANTAI}L895 ${LANTAI}L1230 1660L-200 1660Z`} fill="url(#tumpah)" opacity={h} />
      <path d={lengkung(0, h)} fill="url(#kusen)" />
      <path d={lengkung(24, h)} fill="url(#cahayaGapura)" />
      <g clipPath="url(#dalamGapura)" opacity={0.2 * ramp(t, 29.6, 31)}>
        <g transform={`rotate(${(t - 30) * 1.6} ${X} 700)`} fill="none" stroke={W.emasTua} strokeWidth={2.4}>
          {[118, 178, 268, 402, 604].map((r, i) => (
            <path key={r} d={jalurKhatam(X, 700, r)} transform={`rotate(${i % 2 ? 22.5 : 0} ${X} 700)`} />
          ))}
        </g>
      </g>
      {[-20, -40].map((s, i) => (
        <path key={s} d={lengkung(s, h)} fill="none" stroke={W.emas} strokeWidth={i ? 1.6 : 2.6} opacity={(i ? 0.34 : 0.62) * h} />
      ))}
    </svg>
  );
};

/* ───────────── QS. Al-Hasyr: 18 ───────────── */

const S = BEAT.sorotAyat;

/** Urutan baca kanan ke kiri; `s` = saat narator mengucapkan padanan maknanya. */
const AYAT = [
  [
    { teks: "وَلْتَنْظُرْ", s: S.memperhatikan, masuk: 0 },
    { teks: "نَفْسٌ", s: S.setiapDiri, masuk: 0.34 },
  ],
  [
    { teks: "مَا", s: S.apaYang, masuk: 0.68 },
    { teks: "قَدَّمَتْ", s: S.apaYang + 0.5, masuk: 0.86 },
    { teks: "لِغَدٍ", s: S.hariEsok, masuk: 1.2 },
  ],
];
const TERJEMAH: [string, number][][] = [
  [["“Dan hendaklah", S.hendaklah], ["setiap diri", S.setiapDiri]],
  [["memperhatikan", S.memperhatikan], ["apa yang telah", S.apaYang]],
  [["diperbuatnya", S.apaYang + 0.5], ["untuk hari esok.”", S.hariEsok]],
];

const RUANG_HARAKAT = "0.55em 0.2em";

const Ayat: React.FC = () => {
  const t = useT();
  if (t < BEAT.ayat - 0.1 || t > BEAT.ayatSelesai + 0.35) return null;
  const z = ramp(t, BEAT.ayatSelesai, BEAT.ayatSelesai + 0.32, E.sinus);
  // Saat narator mulai menguraikan makna, kata lain meredup dan tiap bagian menyala bergantian.
  const urai = ramp(t, S.hendaklah - 0.25, S.hendaklah + 0.05) * (1 - ramp(t, 37.9, 38.15));
  const nyala = (s: number) => campur(1, campur(0.26, 1, ramp(t, s - LEAD, s + 0.16, E.keluar)), urai);
  const emas = (s: number) => urai * ramp(t, s - LEAD, s + 0.16) * (1 - ramp(t, s + 1.1, s + 1.7));

  return (
    <AbsoluteFill style={{ opacity: 1 - z }}>
      <div
        dir="rtl"
        lang="ar"
        data-qa="teks"
        style={{
          position: "absolute",
          left: X,
          top: 466,
          transform: "translateX(-50%)",
          direction: "rtl",
          textAlign: "center",
          whiteSpace: "nowrap",
          fontFamily: F.arab,
          fontWeight: 700,
          fontSize: 132,
          lineHeight: 1.7,
          color: W.teksGelap,
        }}
      >
        {AYAT.map((baris, i) => (
          <div key={i}>
            {baris.map((k, j) => {
              const m = ramp(t, BEAT.ayat + k.masuk, BEAT.ayat + k.masuk + 0.5, E.sinus) * 130;
              return (
                <span key={j}>
                  <span
                    style={{
                      display: "inline-block",
                      // Ruang ekstra: mask tidak boleh memotong harakat di atas dan di bawah huruf.
                      padding: RUANG_HARAKAT,
                      margin: "-0.55em -0.2em",
                      position: "relative",
                      opacity: nyala(k.s),
                      maskImage: m < 130 ? `linear-gradient(to left, #000 ${m - 30}%, transparent ${m}%)` : undefined,
                    }}
                  >
                    {k.teks}
                    <span aria-hidden style={{ position: "absolute", inset: 0, padding: RUANG_HARAKAT, color: W.emasTua, opacity: emas(k.s) }}>
                      {k.teks}
                    </span>
                  </span>
                  {j < baris.length - 1 ? " " : ""}
                </span>
              );
            })}
          </div>
        ))}
      </div>
      <div
        data-qa="teks"
        style={{
          position: "absolute",
          left: X,
          top: 948,
          transform: "translateX(-50%)",
          textAlign: "center",
          whiteSpace: "nowrap",
          fontFamily: F.sans,
          fontWeight: 600,
          fontSize: 43,
          lineHeight: 1.36,
          letterSpacing: "-0.022em",
          color: W.teksGelap,
          opacity: ramp(t, 31.3, 31.8),
        }}
      >
        {TERJEMAH.map((baris, i) => (
          <div key={i}>
            {baris.map(([teks, s], j) => (
              <span key={j} style={{ opacity: nyala(s), fontWeight: 600 }}>
                {teks}
                {j < baris.length - 1 ? " " : ""}
              </span>
            ))}
          </div>
        ))}
        <div style={{ marginTop: 14, fontSize: 33, fontWeight: 700, letterSpacing: "0.02em", color: W.emasTua }}>QS. Al-Hasyr: 18</div>
      </div>
    </AbsoluteFill>
  );
};

/* ───────────── Kata kunci: muhasabah ───────────── */

const Muhasabah: React.FC = () => {
  const t = useT();
  const suara = useSuara()(0);
  const keluar = BEAT.ayatSelesai + 0.2;
  if (t < 30.7 || t > keluar) return null;
  const garis = ramp(t, BEAT.muhasabah + 0.55, BEAT.muhasabah + 1.15, E.dua);
  const huruf = [..."muhasabah"];
  const durasi = p14[1][1][2] - BEAT.muhasabah;
  return (
    <>
      <Karaoke frasa={[[...p14[0], p14[1][0]]]} y={1284} ukuran={64} tebal={700} keluar={keluar} />
      <div
        data-qa="teks"
        style={{
          position: "absolute",
          left: 81,
          top: 1356,
          ...SERIF,
          fontSize: 186,
          lineHeight: 1,
          whiteSpace: "nowrap",
          color: W.emasTerang,
          opacity: 1 - ramp(t, keluar - 0.25, keluar),
          textShadow: `0 0 ${24 + 40 * suara}px rgba(243,220,166,.35)`,
        }}
      >
        {huruf.map((h, i) => {
          const s = BEAT.muhasabah - LEAD + (i / huruf.length) * durasi * 0.85;
          const n = ramp(t, s, s + 0.4, E.keluarTajam);
          return (
            <span
              key={i}
              style={{ display: "inline-block", opacity: klem(n * 1.5), transform: `translateY(${(1 - n) * 46}px)`, filter: n < 0.98 ? `blur(${(1 - n) * 12}px)` : undefined }}
            >
              {h}
            </span>
          );
        })}
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: 1 - ramp(t, keluar - 0.25, keluar) }}>
        <path
          d="M92 1556C230 1536 420 1532 560 1540S760 1552 846 1534"
          pathLength={1}
          strokeDasharray="1 1"
          strokeDashoffset={1 - garis}
          fill="none"
          stroke={W.emas}
          strokeWidth={6}
          strokeLinecap="round"
          opacity={garis > 0 ? 0.9 : 0}
        />
      </svg>
    </>
  );
};

/* ───────────── Orang berdiri di ambang cahaya, menengok jejaknya, lalu melangkah ───────────── */

/** Satu kaki (kiri); kaki kanan memakai cermin dari path yang sama. */
const KAKI = "M-29 -114C-29 -84 -26 -54 -24 -30L-23 -7C-27 -4 -30 0 -27 1L-9 1C-7 1 -7 -4 -8 -8L-5 -60L0 -100L2 -114Z";

const LANGKAH = [40.05, 40.33, 40.5, 40.66, 40.84, 41.02, 41.2];

const Orang: React.FC = () => {
  const t = useT();
  if (t < 38.3) return null;
  const ada = ramp(t, 38.35, 38.75) * (1 - ramp(t, 41.0, 41.3));
  const jalan = ramp(t, BEAT.melangkah, BEAT.tembus, E.lurus);
  const skala = campur(1, 0.5, jalan);
  const kaki = campur(LANTAI + 6, LANTAI - 66, jalan);
  // Fase langkah: tiap entri LANGKAH = satu kaki menapak.
  let fase = 0;
  for (let i = 0; i < LANGKAH.length - 1; i++) {
    if (t >= LANGKAH[i]) fase = i + klem((t - LANGKAH[i]) / (LANGKAH[i + 1] - LANGKAH[i]));
  }
  const ayun = t > BEAT.melangkah ? Math.sin(fase * Math.PI) : 0;
  const kiri = 1 - 0.17 * Math.max(0, ayun);
  const kanan = 1 - 0.17 * Math.max(0, -ayun);
  const napas = Math.sin(t * 2.2) * 1.2;
  const gelap: CSSProperties = { fill: "#0D1C17" };
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", opacity: ada }}>
      <defs>
        <linearGradient id="bayangOrang" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0A1512" stopOpacity={0.75} />
          <stop offset="1" stopColor="#0A1512" stopOpacity={0} />
        </linearGradient>
      </defs>
      <g data-qa="fokus" transform={`translate(${X} ${kaki}) scale(${skala * 0.98})`}>
        <path d="M-32 0L32 0L96 330L-104 330Z" fill="url(#bayangOrang)" opacity={1 - jalan} />
        <g style={gelap} transform={`translate(${ayun * 2.5} ${-Math.abs(ayun) * 4})`}>
          <path d={KAKI} transform={`translate(0 -112) scale(1 ${kiri}) translate(0 112)`} />
          <path d={KAKI} transform={`translate(0 -112) scale(-1 ${kanan}) translate(0 112)`} />
          <g transform={`translate(0 ${napas})`}>
            <path d="M-8 -216C-9 -208 -20 -204 -31 -201C-40 -198 -42 -190 -42 -180L-46 -136C-47 -122 -46 -112 -43 -104C-41 -99 -35 -100 -35 -106L-32 -140L-28 -168L-29 -106C-20 -101 20 -101 29 -106L28 -168L32 -140L35 -106C35 -100 41 -99 43 -104C46 -112 47 -122 46 -136L42 -180C42 -190 40 -198 31 -201C20 -204 9 -208 8 -216Z" />
            <ellipse cx={0} cy={-233} rx={16.5} ry={20} />
          </g>
        </g>
      </g>
    </svg>
  );
};

/** Jejak langkah di lantai, dari kaki orang ke arah penonton. */
const JEJAK = Array.from({ length: 9 }, (_, i) => {
  const p = i / 8;
  return { x: X + (i % 2 ? 1 : -1) * campur(20, 62, p), y: campur(1250, 1552, p ** 1.25), s: campur(0.42, 1.25, p), i };
});

const Jejak: React.FC = () => {
  const t = useT();
  const w = jendela(t, 38.5, 41.1, 0.3, 0.5);
  if (w <= 0) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", opacity: w }}>
      {JEJAK.map((j) => {
        // "Evaluasi dulu": cahaya menyapu mundur dari kaki ke jejak yang paling lama.
        const s = BEAT.evaluasi + j.i * 0.095;
        const n = ramp(t, s - 0.05, s + 0.14, E.keluar);
        return (
          <g key={j.i} transform={`translate(${j.x} ${j.y}) scale(${j.s}) rotate(${j.i % 2 ? 5 : -5})`} fill={W.emasTerang} opacity={0.14 + 0.62 * n + 0.24 * denyut(t, s, 4)}>
            <ellipse cx={0} cy={-13} rx={15} ry={19} />
            <ellipse cx={0} cy={19} rx={11} ry={11} />
          </g>
        );
      })}
    </svg>
  );
};
