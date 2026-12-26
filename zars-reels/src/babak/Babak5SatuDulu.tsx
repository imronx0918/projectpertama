import { Hourglass, Moon, Users } from "lucide-react";
import { AbsoluteFill, Easing, random } from "remotion";
import { LensaAir } from "../komponen/Air";
import { Fajar } from "../komponen/Fajar";
import { BATU, Batu, Cahaya, Gelas, PENUH, TETES } from "../komponen/Gelas";
import { Karaoke, Kinetik } from "../komponen/Teks";
import { campur, denyut, E, klem, pegas, ramp, useT } from "../lib/gerak";
import { F, SERIF, W } from "../tema";
import { BEAT, LEAD, NASKAH, type Frasa } from "../timeline";

const { p26, p27, p28, p29, p30, p31 } = NASKAH;

/** Permukaan air setelah satu batu diangkat: ada ruang kosong di atasnya. */
export const LEGA = 690;

export const Babak5SatuDulu: React.FC = () => (
  <AbsoluteFill>
    <SatuBatu />
    <Fajar airGelas={LEGA} />
    <SatuDulu />
  </AbsoluteFill>
);

const IKON = [Moon, Users, Hourglass];
/** Label tiap batu: posisi teks dan garis penunjuknya. */
const LABEL = [
  { x: 768, y: 896, rata: "left" as const, dari: [592, 950], ke: [752, 922] },
  { x: 80, y: 1006, rata: "left" as const, dari: [380, 1050], ke: [322, 1032] },
  { x: 768, y: 1024, rata: "left" as const, dari: [658, 1056], ke: [752, 1048] },
];

/** Titik di akhir kalimat "di 2026" adalah batunya sendiri. */
const TITIK = { x: 850, y: 1492, skala: 0.68 };
const p28Baris1: Frasa = [p28[0]];
const p28Baris2: Frasa = [[p28[1][0], ["2026", p28[1][1][1], p28[1][1][2], 1]]];

const SatuBatu: React.FC = () => {
  const t = useT();
  if (t > BEAT.terima + 0.6) return null;
  const masuk = ramp(t, BEAT.mundur - 0.13, BEAT.mundur, E.lurus);
  const yAir = campur(-50, 1990, ramp(t, BEAT.mundur, BEAT.mundur + 0.62, Easing.bezier(0.3, 0.2, 0.45, 1)));

  // batu 0: naik dari gelas, melayang, lalu dilempar jadi titik
  const naik = ramp(t, BEAT.angkat, BEAT.angkat + 0.85, E.dua);
  const lempar = klem((t - BEAT.lempar) / (BEAT.titik - BEAT.lempar));
  const apung = Math.sin((t - BEAT.angkat) * 3.4) * 8 * naik * (1 - lempar);
  const y0 = 404;
  const bx = campur(BATU[0].x, TITIK.x, 1 - (1 - lempar) ** 2);
  const by = lempar > 0 ? y0 - 240 * lempar + (TITIK.y - y0 + 240) * lempar ** 2 : campur(BATU[0].y, y0, naik) + apung;
  const gepeng = denyut(t, BEAT.titik, 9) * 0.3;
  const geser = ramp(t, BEAT.geser, BEAT.geser + 0.34, Easing.bezier(0.6, 0, 0.5, 1));

  const air = campur(PENUH, LEGA, ramp(t, BEAT.angkat + 0.3, BEAT.angkat + 1.05));
  const keruh = campur(1, 0, ramp(t, BEAT.angkat + 0.35, 66.4, E.sinus));
  const pecah = BEAT.angkat + 0.47; // batu menembus permukaan
  const mekar = ramp(t, BEAT.terima, BEAT.terima + 0.5, Easing.bezier(0.45, 0, 0.2, 1));

  const [s1, s2, s3] = BEAT.pilih;
  const terpilih = t < s1 ? -1 : t < s2 ? 1 : t < s3 ? 2 : 0;
  const mati = ramp(t, s3, s3 + 0.35);
  const pijar = (i: number) => (terpilih === i ? (i === 0 ? 0.75 + 0.25 * Math.sin((t - s3) * 5) : 1) : 0);
  const batu0 = { x: bx, y: by, putar: lempar * 366 + naik * 6, skala: campur(1, TITIK.skala, ramp(lempar, 0.1, 1, E.lurus)), pijar: pijar(0) * (1 - ramp(t, BEAT.lempar, BEAT.titik)) };
  const ikon = (i: number, nyala = 1) => {
    const C = IKON[i];
    return <C x={-25} y={-25} width={50} height={50} color={i === terpilih ? W.emasTerang : W.krem} strokeWidth={2.2} opacity={0.85 * nyala} />;
  };

  if (t < BEAT.mundur) return <LensaAir t={t} y={-50} opacity={masuk} />;
  return (
    <>
      <AbsoluteFill style={{ transform: `scale(${1 + 0.9 * mekar})`, transformOrigin: `515px ${LEGA}px`, opacity: 1 - ramp(t, BEAT.terima + 0.05, BEAT.terima + 0.3, E.keluar) }}>
        <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }} data-qa="fokus">
          <defs>
            <clipPath id="atasAir">
              <rect x={0} y={-400} width={1080} height={air + 400} />
            </clipPath>
          </defs>
          <Gelas
            t={t}
            air={air}
            keruh={keruh}
            pukulan={[pecah, pecah + 0.18]}
            genangan={1 - ramp(t, BEAT.geser, BEAT.geser + 0.5)}
            isi={
              <>
                <Batu i={1} pijar={pijar(1)} ikon={ikon(1, 1 - 0.45 * mati)} />
                <Batu i={2} pijar={pijar(2)} ikon={ikon(2, 1 - 0.45 * mati)} />
                {naik < 1 && <Batu i={0} {...batu0} ikon={ikon(0)} />}
              </>
            }
            apung={
              naik > 0 &&
              lempar === 0 && (
                <g clipPath="url(#atasAir)">
                  <Batu i={0} {...batu0} ikon={ikon(0)} />
                </g>
              )
            }
          />
          <Menetes dari={pecah} x={BATU[0].x} batuY={by} air={air} />
        </svg>
        <CahayaDiterima />
      </AbsoluteFill>

      <LabelBatu terpilih={terpilih} mati={mati} />

      <Karaoke frasa={p26} y={1268} ukuran={106} tebal={800} keluar={61.12} />
      <Karaoke frasa={p27} y={1258} ukuran={106} tebal={800} tinggiBaris={1.14} skalaAksen={1.24} keluar={62.98} />

      <AbsoluteFill style={{ transform: `translateX(${-1050 * geser}px)` }}>
        <Karaoke frasa={p28Baris1} y={1240} ukuran={62} tebal={700} skalaAksen={1.16} keluar={99} />
        <Kinetik frasa={p28Baris2} y={1338} ukuran={156} tebal={800} tinggiBaris={1.2} skalaAksen={1.6} masuk={BEAT.taruh - 0.1} keluar={99} />
        {lempar > 0 && (
          <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
            <g transform={`translate(${batu0.x} ${batu0.y + 26 * gepeng}) scale(${1 + gepeng} ${1 - gepeng}) translate(${-batu0.x} ${-batu0.y})`}>
              <Batu i={0} {...batu0} ikon={ikon(0)} />
            </g>
            {Array.from({ length: 7 }, (_, i) => {
              const u = klem((t - BEAT.titik) / 0.4);
              if (u <= 0 || u >= 1) return null;
              const a = Math.PI * (1.3 + (0.66 * i) / 6);
              const r = 60 + 26 * E.keluar(u);
              return <line key={i} x1={TITIK.x + Math.cos(a) * r} y1={TITIK.y + 20 + Math.sin(a) * r} x2={TITIK.x + Math.cos(a) * (r + 24 * (1 - u))} y2={TITIK.y + 20 + Math.sin(a) * (r + 24 * (1 - u))} stroke={W.emasTua} strokeWidth={5} strokeLinecap="round" />;
            })}
          </svg>
        )}
      </AbsoluteFill>

      <AbsoluteFill style={{ transform: `translateX(${260 * (1 - ramp(t, 65.86, 66.2, E.keluarTajam))}px)` }}>
        <Karaoke frasa={p29} y={1258} ukuran={106} tebal={800} tinggiBaris={1.16} skalaAksen={1.42} masuk={65.86} keluar={BEAT.terima + 0.04} />
      </AbsoluteFill>

      {t < BEAT.mundur + 0.7 && <LensaAir t={t} y={yAir} />}
    </>
  );
};

/** Air menetes dari batu yang terangkat. */
const Menetes: React.FC<{ dari: number; x: number; batuY: number; air: number }> = ({ dari, x, batuY, air }) => {
  const t = useT();
  return (
    <>
      {Array.from({ length: 9 }, (_, i) => {
        const lahir = dari + 0.12 + i * 0.15;
        const u = t - lahir;
        const y0 = campur(480, 446, klem(i / 3));
        const y = y0 + 900 * u * u;
        if (u < 0 || y > air - 6 || batuY > 500) return null;
        return <path key={i} d={TETES} transform={`translate(${x + (random(`mx${i}`) - 0.5) * 84} ${y}) scale(${0.22 + 0.16 * random(`ms${i}`)})`} fill="#4F8574" opacity={0.85} />;
      })}
    </>
  );
};

/** Cahaya yang tadi ditolak kini masuk: sudah ada ruang. */
const CahayaDiterima: React.FC = () => {
  const t = useT();
  if (t < 65.9) return null;
  const turun = E.jatuh(klem((t - BEAT.jatuhBaik) / (BEAT.terima - BEAT.jatuhBaik)));
  const y = campur(campur(300, 392, pegas(t, 65.9, 1, 0.75)) + Math.sin((t - 66) * 4) * 6 * (1 - turun), LEGA, turun);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
      <Cahaya y={y} opacity={ramp(t, 65.9, 66.2) * (1 - ramp(t, BEAT.terima + 0.05, BEAT.terima + 0.25))} />
    </svg>
  );
};

const LabelBatu: React.FC<{ terpilih: number; mati: number }> = ({ terpilih, mati }) => {
  const t = useT();
  return (
    <>
      {LABEL.map((l, i) => {
        const a = ramp(t, 60.05 + i * 0.13, 60.4 + i * 0.13, E.keluarTajam);
        const z = i === 0 ? ramp(t, BEAT.angkat - 0.05, BEAT.angkat + 0.2) : ramp(t, BEAT.angkat + 0.2, BEAT.angkat + 0.6);
        const nyala = i === terpilih;
        const redup = i === 0 ? 1 : 1 - 0.6 * mati;
        if (a * (1 - z) <= 0) return null;
        return (
          <div key={i} style={{ opacity: a * (1 - z) * redup }}>
            <svg width={1080} height={1920} style={{ position: "absolute" }}>
              <line x1={l.dari[0]} y1={l.dari[1]} x2={campur(l.dari[0], l.ke[0], a)} y2={campur(l.dari[1], l.ke[1], a)} stroke={W.teksGelap} strokeWidth={3} strokeLinecap="round" opacity={0.55} />
              <circle cx={l.dari[0]} cy={l.dari[1]} r={6} fill={nyala ? W.emasTua : W.teksGelap} />
            </svg>
            <div
              data-qa="teks"
              style={{ position: "absolute", left: l.x, top: l.y, fontFamily: F.sans, fontWeight: nyala ? 800 : 700, fontSize: 38, lineHeight: "50px", letterSpacing: "-0.03em", whiteSpace: "nowrap", color: nyala ? W.emasTua : W.teksGelap }}
            >
              {BATU[i].nama}
            </div>
          </div>
        );
      })}
    </>
  );
};

/** Puncak tenang: dua baris di pusat riak, tiap suku kata melahirkan satu riak. */
const SatuDulu: React.FC = () => {
  const t = useT();
  if (t < BEAT.terima || t > 70.4) return null;
  const pergi = ramp(t, 69.95, 70.3, E.masuk);
  const kata = (teks: string, s: number, warna: string) => {
    const n = ramp(t, s - LEAD, s + 0.42, E.keluarTajam);
    return (
      <span style={{ display: "inline-block", opacity: klem(n * 1.3), filter: n < 0.995 ? `blur(${(1 - n) * 16}px)` : undefined, transform: `translateY(${(1 - n) * 34}px) scale(${campur(1.1, 1, n)})`, color: warna }}>
        {teks}
      </span>
    );
  };
  const [g1, g2] = BEAT.sungguh;
  return (
    <AbsoluteFill style={{ opacity: 1 - pergi, transform: `translateY(${-46 * pergi}px) scale(${1 + 0.03 * ramp(t, BEAT.terima, 70, E.sinus)})`, transformOrigin: "515px 800px" }}>
      <div data-qa="teks" style={{ position: "absolute", left: 515, top: 560, transform: "translateX(-50%)", ...SERIF, fontSize: 226, lineHeight: 1.1, whiteSpace: "nowrap" }}>
        {kata(p30[0][0][0], p30[0][0][1], W.teksGelap)} {kata(p30[0][1][0], p30[0][1][1], W.teksGelap)}
      </div>
      <div data-qa="teks" style={{ position: "absolute", left: 515, top: 850, transform: "translateX(-50%)", fontFamily: F.sans, fontWeight: 700, fontSize: 74, lineHeight: 1.1, letterSpacing: "-0.035em" }}>
        {kata(p31[0][0][0], p31[0][0][1], W.teksGelap)}
      </div>
      <div data-qa="teks" style={{ position: "absolute", left: 515, top: 934, transform: "translateX(-50%)", ...SERIF, fontSize: 129, lineHeight: 1.16, whiteSpace: "nowrap" }}>
        {kata(p31[1][0][0], p31[1][0][1], W.emasTua)}
        {kata(p31[1][1][0], p31[1][1][1], W.emasTua)}
      </div>
      {/* "sungguh" diucapkan dua kali, garisnya pun dua kali */}
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <path d="M118 1140C280 1118 560 1114 910 1128" pathLength={1} fill="none" stroke={W.emas} strokeWidth={9} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - ramp(t, g1, g1 + 0.5, E.keluar)} opacity={t > g1 ? 1 : 0} />
        <path d="M172 1168C360 1150 600 1148 846 1158" pathLength={1} fill="none" stroke={W.emas} strokeWidth={6} strokeLinecap="round" strokeDasharray="1 1" strokeDashoffset={1 - ramp(t, g2, g2 + 0.42, E.keluar)} opacity={t > g2 ? 1 : 0} />
      </svg>
    </AbsoluteFill>
  );
};
