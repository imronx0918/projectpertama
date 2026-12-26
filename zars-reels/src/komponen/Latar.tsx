import { AbsoluteFill, Img, random, staticFile, useCurrentFrame } from "remotion";
import { useT } from "../lib/gerak";
import { jarakDebu, suasana, terang } from "../lib/suasana";
import { useSuara } from "../lib/suara";
import { W } from "../tema";
import { LEBAR, TINGGI } from "../timeline";

/** Bintang khatam 8 titik; ujungnya bertemu ubin sebelah sehingga terbentuk pola bintang-salib. */
export const jalurKhatam = (cx: number, cy: number, r: number) => {
  const dalam = (r * Math.cos(Math.PI / 4)) / Math.cos(Math.PI / 8);
  return (
    Array.from({ length: 16 }, (_, k) => {
      const a = (k * Math.PI) / 8;
      const q = k % 2 ? dalam : r;
      return `${k ? "L" : "M"}${(cx + q * Math.cos(a)).toFixed(2)} ${(cy + q * Math.sin(a)).toFixed(2)}`;
    }).join("") + "Z"
  );
};

export const Latar: React.FC = () => {
  const t = useT();
  const s = suasana(t);
  const suara = useSuara()(0);
  const gelap = 1 - terang(t);
  const ubin = 216;
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${s.atas}, ${s.bawah})` }}>
      <AbsoluteFill
        style={{
          opacity: s.la * (0.88 + 0.22 * suara),
          background: `radial-gradient(${s.lr * LEBAR}px ${s.lr * LEBAR * 1.12}px at ${s.lx * 100}% ${s.ly * 100}%, ${s.cahaya}, transparent 72%)`,
        }}
      />
      <svg
        width={LEBAR}
        height={TINGGI}
        style={{
          position: "absolute",
          opacity: s.pola,
          maskImage: `radial-gradient(900px 1050px at ${s.lx * 100}% ${s.ly * 100}%, #000 10%, transparent 78%)`,
        }}
      >
        <defs>
          <pattern
            id="khatam"
            width={ubin}
            height={ubin}
            patternUnits="userSpaceOnUse"
            patternTransform={`translate(${-t * 5} ${-t * 9}) rotate(${-8 + t * 0.12})`}
          >
            <path
              d={jalurKhatam(ubin / 2, ubin / 2, ubin / 2)}
              fill="none"
              stroke={gelap > 0.5 ? W.emasTerang : W.emasTua}
              strokeWidth={2}
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#khatam)" />
      </svg>
      <Debu />
      <AbsoluteFill
        style={{
          opacity: 0.2 + 0.6 * gelap,
          background: "radial-gradient(120% 78% at 50% 46%, transparent 52%, rgba(2,6,5,.62) 100%)",
        }}
      />
    </AbsoluteFill>
  );
};

const BUTIR = Array.from({ length: 44 }, (_, i) => ({
  x: random(`dx${i}`) * LEBAR,
  y: random(`dy${i}`) * TINGGI,
  r: 1.2 + random(`dr${i}`) ** 3 * 4.4,
  v: 26 + random(`dv${i}`) * 70,
  f: random(`df${i}`) * 6.28,
}));

/** Debu cahaya yang naik pelan. */
const Debu: React.FC = () => {
  const t = useT();
  const d = jarakDebu(t);
  const l = terang(t);
  return (
    <svg width={LEBAR} height={TINGGI} style={{ position: "absolute" }}>
      {BUTIR.map((b, i) => {
        const y = (((b.y - d * b.v) % (TINGGI + 60)) + TINGGI + 60) % (TINGGI + 60) - 30;
        const x = b.x + Math.sin(d * 0.5 + b.f) * 26;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r={b.r}
            fill={l > 0.5 ? W.emasTua : W.emasTerang}
            opacity={(0.16 + 0.3 * (0.5 + 0.5 * Math.sin(d * 1.3 + b.f * 3))) * (l > 0.5 ? 0.6 : 0.85)}
          />
        );
      })}
    </svg>
  );
};

/** Grain film tipis di atas segalanya; sekaligus mencegah banding pada gradasi gelap. */
export const Grain: React.FC = () => {
  const f = Math.floor(useCurrentFrame() / 3);
  const x = Math.floor(random(`gx${f}`) * 480);
  const y = Math.floor(random(`gy${f}`) * 480);
  return (
    <AbsoluteFill
      style={{
        opacity: 0.035,
        backgroundImage: `url(${staticFile("tekstur/grain.png")})`,
        backgroundPosition: `${x}px ${y}px`,
      }}
    >
      {/* memastikan tekstur sudah termuat sebelum frame diambil */}
      <Img src={staticFile("tekstur/grain.png")} style={{ width: 1, height: 1, opacity: 0 }} />
    </AbsoluteFill>
  );
};
