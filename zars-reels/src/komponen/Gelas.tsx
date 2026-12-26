import type { ReactNode } from "react";
import { random } from "remotion";
import { campur, denyut, klem } from "../lib/gerak";
import { W } from "../tema";

/** Geometri gelas (koordinat layar). */
export const G = { x: 515, bibir: 556, dasar: 1104, alas: 1152, rAtas: 206, rBawah: 150, pipih: 0.155 };
export const PENUH = 560;

/** Setengah lebar bagian dalam gelas pada ketinggian y. */
export const lebarDalam = (y: number) => campur(G.rAtas, G.rBawah, klem((y - G.bibir) / (G.dasar - G.bibir), 0, 1.1));

const Elips: React.FC<{ y: number; r: number } & React.SVGProps<SVGEllipseElement>> = ({ y, r, ...p }) => (
  <ellipse cx={G.x} cy={y} rx={r} ry={r * G.pipih} {...p} />
);

type Props = {
  t: number;
  /** Ketinggian permukaan air (y layar). */
  air: number;
  /** 1 = keruh dan pekat, 0 = jernih. */
  keruh: number;
  /** Saat-saat permukaan terpukul, untuk riak kecil. */
  pukulan?: number[];
  /** Isi di dalam air (batu, ikon). */
  isi?: ReactNode;
  /** Benda yang muncul dari permukaan: di depan air, di belakang dinding depan. */
  apung?: ReactNode;
  genangan?: number;
};

const BINTIK = Array.from({ length: 26 }, (_, i) => ({
  x: (random(`bx${i}`) - 0.5) * 2,
  y: random(`by${i}`),
  r: 1.6 + random(`br${i}`) * 3.4,
  v: 0.02 + random(`bv${i}`) * 0.05,
}));

export const Gelas: React.FC<Props> = ({ t, air, keruh, pukulan = [], isi, apung, genangan = 0 }) => {
  const w = lebarDalam(air);
  const guncang = pukulan.reduce((n, p) => n + denyut(t, p, 3.4) * Math.sin((t - p) * 21), 0);
  const badan = `M${G.x - w} ${air}L${G.x - G.rBawah} ${G.dasar}A${G.rBawah} ${G.rBawah * G.pipih} 0 0 0 ${G.x + G.rBawah} ${G.dasar}L${G.x + w} ${air}Z`;
  const luar = (d: number) =>
    `M${G.x - G.rAtas - d} ${G.bibir}L${G.x - G.rBawah - d} ${G.alas - 10}A${G.rBawah + d} ${(G.rBawah + d) * G.pipih} 0 0 0 ${G.x + G.rBawah + d} ${G.alas - 10}L${G.x + G.rAtas + d} ${G.bibir}`;

  return (
    <g>
      <defs>
        <linearGradient id="airKeruh" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2F5D50" />
          <stop offset="0.45" stopColor="#173A31" />
          <stop offset="1" stopColor="#0A1D18" />
        </linearGradient>
        <linearGradient id="airJernih" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#F9E6B4" stopOpacity={0.75} />
          <stop offset="0.5" stopColor="#CFE0CF" stopOpacity={0.72} />
          <stop offset="1" stopColor="#8DB8A6" stopOpacity={0.8} />
        </linearGradient>
        <linearGradient id="mukaKeruh" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#6C9C8A" />
          <stop offset="1" stopColor="#2C5A4D" />
        </linearGradient>
        <linearGradient id="mukaJernih" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FFFDF3" />
          <stop offset="1" stopColor="#F2D899" />
        </linearGradient>
        <linearGradient id="kilau" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff" stopOpacity={0.9} />
          <stop offset="0.6" stopColor="#fff" stopOpacity={0.32} />
          <stop offset="1" stopColor="#fff" stopOpacity={0.05} />
        </linearGradient>
        <radialGradient id="bayangGelas">
          <stop offset="0" stopColor="#0C1F19" stopOpacity={0.55} />
          <stop offset="0.55" stopColor="#0C1F19" stopOpacity={0.2} />
          <stop offset="1" stopColor="#0C1F19" stopOpacity={0} />
        </radialGradient>
        <clipPath id="dalamGelas">
          <path d={badan} />
        </clipPath>
      </defs>

      {/* bayangan dan genangan air yang tumpah */}
      <ellipse cx={G.x + 26} cy={G.alas + 14} rx={330} ry={44} fill="url(#bayangGelas)" />
      <ellipse cx={G.x} cy={G.alas + 16} rx={300 * genangan} ry={31 * genangan} fill="#2F5D50" opacity={0.42 * klem(genangan * 3)} />

      {/* dinding belakang */}
      <path d={luar(8)} fill="#fff" opacity={0.24} />
      <Elips y={G.bibir} r={G.rAtas + 8} fill="#fff" fillOpacity={0.16} stroke="#22463B" strokeOpacity={0.4} strokeWidth={3} />

      {/* air */}
      <path d={badan} fill="url(#airJernih)" />
      <path d={badan} fill="url(#airKeruh)" opacity={klem(keruh * 1.05)} />
      <g clipPath="url(#dalamGelas)">
        {BINTIK.map((b, i) => {
          const y = air + ((((b.y - t * b.v) % 1) + 1) % 1) * (G.dasar - air);
          return (
            <circle key={i} cx={G.x + b.x * lebarDalam(y) * 0.92 + Math.sin(t * 0.8 + i) * 7} cy={y} r={b.r} fill={keruh > 0.5 ? "#A9C9B6" : "#fff"} opacity={campur(0.6, 0.26, keruh)} />
          );
        })}
        {isi}
        <path d={badan} fill="url(#airKeruh)" opacity={0.3 * keruh} />
      </g>

      {/* permukaan air */}
      <g transform={`translate(0 ${guncang * 2.4}) rotate(${guncang * 0.5} ${G.x} ${air})`}>
        <Elips y={air} r={w} fill="url(#mukaJernih)" />
        <Elips y={air} r={w} fill="url(#mukaKeruh)" opacity={klem(keruh * 1.05)} />
        {pukulan.map((p) =>
          [0, 0.13].map((d) => {
            const u = (t - p - d) / 0.85;
            return u > 0 && u < 1 ? <Elips key={`${p}${d}`} y={air} r={w * u} fill="none" stroke="#FFF6DC" strokeWidth={4 * (1 - u) + 0.6} opacity={0.85 * (1 - u)} /> : null;
          }),
        )}
        <Elips y={air} r={w - 1.5} fill="none" stroke="#fff" strokeOpacity={0.42} strokeWidth={2.4} />
      </g>

      {apung}

      {/* dinding depan, alas tebal, kilau */}
      <path d={`M${G.x - G.rBawah - 5} ${G.dasar + 4}A${G.rBawah + 5} 24 0 0 0 ${G.x + G.rBawah + 5} ${G.dasar + 4}L${G.x + G.rBawah + 5} ${G.alas - 10}A${G.rBawah + 5} 24 0 0 1 ${G.x - G.rBawah - 5} ${G.alas - 10}Z`} fill="#fff" opacity={0.5} />
      <path d={luar(8)} fill="none" stroke="#22463B" strokeOpacity={0.5} strokeWidth={3.4} strokeLinejoin="round" />
      <path d={`M${G.x - 176} ${G.bibir + 50}L${G.x - 131} ${G.dasar - 40}L${G.x - 112} ${G.dasar - 40}L${G.x - 146} ${G.bibir + 54}Z`} fill="url(#kilau)" opacity={0.62} />
      <path d={`M${G.x + 178} ${G.bibir + 54}L${G.x + 136} ${G.dasar - 70}`} stroke="url(#kilau)" strokeWidth={6} strokeLinecap="round" opacity={0.7} />
      <path
        d={`M${G.x - G.rAtas - 8} ${G.bibir}A${G.rAtas + 8} ${(G.rAtas + 8) * G.pipih} 0 0 0 ${G.x + G.rAtas + 8} ${G.bibir}`}
        fill="none"
        stroke="#fff"
        strokeWidth={5}
        strokeOpacity={0.85}
      />
    </g>
  );
};

/** Tiga batu di dasar gelas = tiga kebiasaan penguras waktu. */
export const BATU = [
  { nama: "begadang", x: 520, y: 962, d: "M-66 12C-70 -18 -44 -46 -8 -50C32 -54 64 -34 68 -4C72 28 48 48 12 52C-28 56 -62 42 -66 12Z", putar: -6 },
  { nama: "bandingin diri", x: 450, y: 1056, d: "M-64 8C-62 -26 -30 -47 6 -45C44 -43 70 -20 67 12C64 39 34 50 -4 49C-40 48 -66 38 -64 8Z", putar: 5 },
  { nama: "menunda", x: 588, y: 1058, d: "M-66 10C-68 -20 -36 -44 0 -45C40 -46 66 -26 66 6C66 36 36 48 0 48C-36 48 -64 38 -66 10Z", putar: -9 },
];

export const Batu: React.FC<{ i: number; x?: number; y?: number; putar?: number; pijar?: number; ikon?: ReactNode; opacity?: number; skala?: number }> = ({
  i,
  x,
  y,
  putar = 0,
  pijar = 0,
  ikon,
  opacity = 1,
  skala = 1,
}) => {
  const b = BATU[i];
  return (
    <g transform={`translate(${x ?? b.x} ${y ?? b.y}) rotate(${b.putar + putar}) scale(${skala})`} opacity={opacity}>
      <defs>
        <radialGradient id={`batu${i}`} cx="0.34" cy="0.24" r="0.9">
          <stop offset="0" stopColor="#7E9188" />
          <stop offset="0.42" stopColor="#44554E" />
          <stop offset="1" stopColor="#18231F" />
        </radialGradient>
      </defs>
      {pijar > 0 && <path d={b.d} fill="none" stroke={W.emasTerang} strokeWidth={30} opacity={0.24 * pijar} strokeLinejoin="round" />}
      <path d={b.d} fill={`url(#batu${i})`} stroke={pijar > 0 ? W.emasTerang : "rgba(255,255,255,.14)"} strokeWidth={pijar > 0 ? 2 + 4 * pijar : 2} />
      <g transform={`rotate(${-b.putar - putar})`}>{ikon}</g>
    </g>
  );
};

export const TETES = "M0 -36C9 -15 21 -2 21 14A21 21 0 0 1 -21 14C-21 -2 -9 -15 0 -36Z";

/** Cahaya "kebiasaan baik": ditolak di babak 4, diterima di babak 5. */
export const Cahaya: React.FC<{ y: number; gepeng?: number; opacity?: number; x?: number }> = ({ x = G.x, y, gepeng = 0, opacity = 1 }) => (
  <g transform={`translate(${x} ${y})`} opacity={opacity}>
    <defs>
      <radialGradient id="pijarNiat">
        <stop offset="0" stopColor="#FFF3CF" />
        <stop offset="0.3" stopColor="#F6D68E" stopOpacity={0.75} />
        <stop offset="1" stopColor="#F6D68E" stopOpacity={0} />
      </radialGradient>
      <radialGradient id="intiNiat" cx="0.38" cy="0.32" r="0.8">
        <stop offset="0" stopColor="#FFFEF8" />
        <stop offset="0.5" stopColor="#F5D68F" />
        <stop offset="1" stopColor="#C08A2C" />
      </radialGradient>
    </defs>
    <circle r={104} fill="url(#pijarNiat)" opacity={0.95} />
    <circle r={30} fill="url(#intiNiat)" transform={`scale(${1 + gepeng} ${1 - gepeng})`} />
  </g>
);
