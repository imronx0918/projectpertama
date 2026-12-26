import { ArrowUp } from "lucide-react";
import { AbsoluteFill, random } from "remotion";
import { Fajar } from "../komponen/Fajar";
import { Karaoke, Kinetik } from "../komponen/Teks";
import { campur, E, klem, pegas, ramp, useT } from "../lib/gerak";
import { F, SERIF, W } from "../tema";
import { BEAT, LEAD, NASKAH } from "../timeline";
import { LEGA } from "./Babak5SatuDulu";

const { p32, p33, p34 } = NASKAH;
const GANTI = 75.5;

export const Babak6Penutup: React.FC = () => (
  <AbsoluteFill>
    <Fajar airGelas={LEGA} />
    <Burung />
    <Karaoke frasa={p32} y={340} ukuran={102} tebal={800} skalaAksen={1.22} keluar={71.42} />
    <Karaoke frasa={[p33[0], p33[1]]} y={306} ukuran={88} tebal={800} tinggiBaris={1.2} keluar={GANTI} />
    <Lepas />
    <Karaoke frasa={[p33[3]]} y={816} ukuran={70} tebal={700} masuk={71.6} keluar={GANTI} />
    <Ajakan />
  </AbsoluteFill>
);

/** Kata "lepas": hurufnya melonggar dan serpih cahaya terbang meninggalkannya. */
const Lepas: React.FC = () => {
  const t = useT();
  const [teks, s] = p33[2][0];
  if (t < 71.5 || t > GANTI) return null;
  const n = ramp(t, s - LEAD, s + 0.16, E.keluar);
  const lepas = ramp(t, s, s + 1.5, E.keluar);
  const ada = ramp(t, 71.55, 71.8, E.keluar) * (1 - ramp(t, GANTI - 0.18, GANTI, E.masuk));
  return (
    <>
      <div data-qa="teks" style={{ position: "absolute", left: 90, top: 510, ...SERIF, fontSize: 262, lineHeight: 1.08, whiteSpace: "nowrap", color: W.emasTua, opacity: ada * campur(0.24, 1, n) }}>
        {[...teks].map((h, i) => (
          <span key={i} style={{ display: "inline-block", transform: `translate(${i * 9 * lepas}px, ${(-6 - 7 * ((i * 2) % 3)) * lepas}px) rotate(${(i % 2 ? 3 : -2) * lepas}deg)` }}>
            {h}
          </span>
        ))}
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: ada }}>
        {Array.from({ length: 34 }, (_, i) => {
          const u = (t - s - random(`lt${i}`) * 0.55) / (1.1 + random(`ll${i}`) * 0.8);
          if (u <= 0 || u >= 1) return null;
          const x0 = 110 + random(`lx${i}`) * 440;
          const y0 = 600 + random(`ly${i}`) * 130;
          return <circle key={i} cx={x0 + (180 + 300 * random(`lv${i}`)) * u + Math.sin(u * 6 + i) * 16} cy={y0 - (60 + 60 * random(`lw${i}`)) * u} r={3 + 5 * random(`lr${i}`)} fill={W.emas} opacity={Math.sin(Math.PI * u) * 0.9} />;
        })}
      </svg>
    </>
  );
};

/** Sekawanan burung yang dilepas tepat di kata "lepas". */
const Burung: React.FC = () => {
  const t = useT();
  if (t < BEAT.lepas || t > 76.6) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute" }}>
      {Array.from({ length: 7 }, (_, i) => {
        const u = (t - BEAT.lepas - [0, 0.1, 0.16, 0.26, 0.34, 0.42, 0.52][i]) / (2.1 + 0.25 * random(`bl${i}`));
        if (u <= 0 || u >= 1) return null;
        const x = 540 + [0, -34, 26, -60, 8, 44, -20][i] + 640 * u ** 1.25;
        const y = 1096 + [0, 26, 34, 6, 52, -14, 66][i] - (150 + 24 * i) * u ** 1.7;
        const s = campur(0.5, 1.25, u) * (0.82 + 0.3 * random(`bs${i}`));
        const kepak = Math.sin(t * (15 + 3 * random(`bk${i}`)) + i * 2);
        const naik = -15 - 13 * kepak;
        return (
          <path
            key={i}
            d={`M-34 ${naik * 0.3 + 3}Q-19 ${naik} 0 0Q19 ${naik} 34 ${naik * 0.3 + 3}`}
            transform={`translate(${x} ${y}) rotate(${-10 * u}) scale(${s})`}
            fill="none"
            stroke={W.teksGelap}
            strokeWidth={5.5}
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity={klem(u * 9)}
          />
        );
      })}
    </svg>
  );
};

/** CTA: kolom komentar yang tinggal dilanjutkan penonton. */
const Ajakan: React.FC = () => {
  const t = useT();
  if (t < BEAT.tulis - 0.2) return null;
  const buka = pegas(t, BEAT.tulis - 0.06, 2.2, 0.66);
  const pergi = ramp(t, BEAT.bersih, BEAT.bersih + 0.3, E.masuk);
  const kalimat = "Aku mau lepas …";
  const ketik = Math.round(kalimat.length * ramp(t, BEAT.komentar - 0.02, BEAT.komentar + 0.42, E.lurus));
  const kursor = Math.sin((t - BEAT.komentar) * 11) > -0.25;
  const goyang = Math.abs(Math.sin((t - BEAT.komentar) * 5.2));
  const panah = ramp(t, BEAT.komentar, BEAT.komentar + 0.28, E.keluar);
  return (
    <>
      <Kinetik frasa={[p34[0]]} y={306} ukuran={124} tebal={800} keluar={BEAT.bersih + 0.26} />
      <Kinetik frasa={[p34[1]]} y={456} ukuran={226} skalaAksen={1} tinggiBaris={1.16} masuk={BEAT.komentar - LEAD} keluar={BEAT.bersih + 0.26} />
      <div
        data-qa="kotak"
        style={{
          position: "absolute",
          left: 80,
          top: 762,
          width: campur(150, 870, klem(buka)),
          height: 136,
          borderRadius: 68,
          boxSizing: "border-box",
          background: "#FFFEFA",
          boxShadow: "0 26px 60px rgba(110,78,20,.2), 0 0 0 3px rgba(147,103,27,.28)",
          opacity: klem(buka * 3) * (1 - pergi),
          transform: `translateY(${620 * pergi}px)`,
          overflow: "hidden",
        }}
      >
        <svg width={870} height={136} style={{ position: "absolute", left: 0 }}>
          <defs>
            <clipPath id="fotoKomentar">
              <circle cx={70} cy={68} r={44} />
            </clipPath>
          </defs>
          <circle cx={70} cy={68} r={44} fill={W.emasTerang} />
          <g clipPath="url(#fotoKomentar)" fill={W.emasTua}>
            <circle cx={70} cy={58} r={16} />
            <path d="M36 118C38 92 52 82 70 82S102 92 104 118Z" />
          </g>
        </svg>
        <div data-qa="teks" style={{ position: "absolute", left: 140, top: 0, lineHeight: "134px", fontFamily: F.sans, fontWeight: 600, fontSize: 52, letterSpacing: "-0.03em", wordSpacing: "0.08em", color: W.teksGelap, whiteSpace: "nowrap" }}>
          {kalimat.slice(0, ketik)}
          <span style={{ display: "inline-block", width: 5, height: 58, marginLeft: 8, verticalAlign: "-10px", background: W.emasTua, opacity: kursor ? 1 : 0 }} />
        </div>
        <div style={{ position: "absolute", right: 22, top: 22, width: 92, height: 92, borderRadius: 46, background: W.teksGelap, display: "grid", placeItems: "center", opacity: klem((buka - 0.7) * 4) }}>
          <ArrowUp size={46} color={W.emasTerang} strokeWidth={2.8} />
        </div>
      </div>
      <svg width={1080} height={1920} style={{ position: "absolute", opacity: panah * (1 - pergi) }}>
        <path data-qa="hias" d="M515 0V132M463 82L515 134L567 82" transform={`translate(0 ${1330 + goyang * 40 + 90 * pergi})`} fill="none" stroke={W.teksGelap} strokeWidth={13} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </>
  );
};
