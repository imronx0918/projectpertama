import { AlarmClock, Bell, Heart, MessageCircle, Moon, Play, Smartphone, type LucideIcon } from "lucide-react";
import { AbsoluteFill, Easing, random } from "remotion";
import { LensaAir } from "../komponen/Air";
import { Batu, Cahaya, G, Gelas, lebarDalam, PENUH, TETES } from "../komponen/Gelas";
import { Karaoke } from "../komponen/Teks";
import { campur, denyut, E, klem, pegas, ramp, useT } from "../lib/gerak";
import { useSuara } from "../lib/suara";
import { F, W } from "../tema";
import { BEAT, NASKAH } from "../timeline";
import { TigaKebiasaan } from "./TigaKebiasaan";

const { p18, p19, p20, p21, p22 } = NASKAH;

export const Babak4Gelas: React.FC = () => (
  <AbsoluteFill>
    <GelasPenuh />
    <TigaKebiasaan />
  </AbsoluteFill>
);

export const Ikon: React.FC<{ C: LucideIcon; x: number; y: number; s: number; warna?: string; tebal?: number; opacity?: number }> = ({ C, x, y, s, warna = W.krem, tebal = 2, opacity = 1 }) => (
  <C x={x - s / 2} y={y - s / 2} width={s} height={s} color={warna} strokeWidth={tebal} opacity={opacity} />
);

/** Hal-hal yang memenuhi "gelas" hidup sehari-hari. */
const ISI: { C: LucideIcon; a: number; y: number; s: number }[] = [
  { C: Smartphone, a: 0.2, y: 676, s: 66 },
  { C: Bell, a: 1.5, y: 640, s: 50 },
  { C: Play, a: 2.7, y: 742, s: 54 },
  { C: Heart, a: 3.6, y: 690, s: 48 },
  { C: MessageCircle, a: 4.6, y: 812, s: 60 },
  { C: AlarmClock, a: 5.6, y: 770, s: 62 },
  { C: Moon, a: 0.9, y: 850, s: 50 },
];

const GelasPenuh: React.FC = () => {
  const t = useT();
  const suara = useSuara()(0);
  if (t < BEAT.gelas - 0.2 || t > BEAT.begadang + 0.05) return null;

  const ada = ramp(t, BEAT.gelas, BEAT.gelas + 0.5);
  const turun = pegas(t, BEAT.gelas, 1.7, 0.72);
  const skala = 1 + 0.05 * ramp(t, 45.2, 50.8, E.sinus) + 0.05 * ramp(t, BEAT.menyelam, BEAT.begadang, E.masuk);
  const pusaran = ramp(t, BEAT.jam + 0.4, BEAT.begadang, E.masuk);
  const isiTampak = ramp(t, BEAT.hidup - 0.05, 46.05);
  const [n1, n2, n3] = BEAT.niatBaik;
  const pukulan = [...BEAT.tetes, n1 + 0.2, n2 + 0.12, n3 + 0.2];

  return (
    <>
      <AbsoluteFill style={{ transform: `scale(${skala})`, transformOrigin: "515px 850px", opacity: ada }}>
        <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }} data-qa="fokus">
          <g transform={`translate(0 ${(1 - turun) * -70})`}>
            <Gelas
              t={t}
              air={PENUH}
              keruh={1}
              pukulan={pukulan}
              genangan={ramp(t, BEAT.tetes[0] + 0.45, 46, E.keluar)}
              isi={
                <>
                  <Batu i={1} />
                  <Batu i={2} />
                  <Batu i={0} />
                  {ISI.map(({ C, a, y, s }, i) => {
                    const sudut = a + t * 0.32 + pusaran * 9;
                    const r = lebarDalam(y) * (0.66 - 0.4 * pusaran);
                    const depan = 0.62 + 0.38 * Math.cos(sudut);
                    return (
                      <Ikon
                        key={i}
                        C={C}
                        x={G.x + Math.sin(sudut) * r}
                        y={y + Math.sin(t * 1.1 + a * 2) * 12}
                        s={s * (0.78 + 0.32 * depan)}
                        tebal={1.9}
                        opacity={isiTampak * depan * (0.72 + 0.28 * suara)}
                      />
                    );
                  })}
                </>
              }
            />
            <Tumpah />
            <AirBaru />
          </g>
        </svg>
        <NiatBaik />
        <Takaran />
      </AbsoluteFill>

      <Karaoke frasa={p18} y={1268} ukuran={102} tebal={800} tinggiBaris={1.14} skalaAksen={1.2} keluar={43.3} />
      <Karaoke frasa={p19} y={1268} ukuran={102} tebal={800} tinggiBaris={1.14} skalaAksen={1.2} keluar={45.3} />
      <Karaoke frasa={p20} y={1300} ukuran={102} tebal={800} skalaAksen={1.24} keluar={46.74} />
      <Karaoke frasa={p21} y={1256} ukuran={72} tebal={700} tinggiBaris={1.26} skalaAksen={1.22} keluar={50.85} />
      <Tenggelam />
    </>
  );
};

/** Kamera tenggelam: garis air naik melewati lensa dan warna teks berbalik tepat di garis air. */
const Tenggelam: React.FC = () => {
  const t = useT();
  const y = campur(1970, -50, ramp(t, BEAT.menyelam, BEAT.begadang - 0.08, Easing.bezier(0.5, 0.05, 0.8, 0.85)));
  const teks = { frasa: p22, y: 1268, ukuran: 100, tebal: 800, tinggiBaris: 1.14, skalaAksen: 1.2, keluar: BEAT.begadang - 0.02 };
  return (
    <LensaAir
      t={t}
      y={y}
      atas={<Karaoke {...teks} warna={W.teksGelap} aksen={W.emasTua} />}
      bawah={<Karaoke {...teks} warna={W.krem} aksen={W.emasTerang} qa="salinan" />}
    />
  );
};

/** Tetes emas: jatuh, menghantam air yang penuh, lalu terpental keluar. */
const AirBaru: React.FC = () => {
  const t = useT();
  return (
    <>
      {BEAT.tetes.map((kena, k) => {
        const x = G.x + [-34, 42, -8, 30][k];
        const jatuh = klem((t - (kena - 0.42)) / 0.42);
        return (
          <g key={k}>
            {t > kena - 0.42 && t < kena && (
              <g transform={`translate(${x} ${campur(300, PENUH - 14, E.jatuh(jatuh))}) scale(${1 - 0.1 * jatuh} ${1 + 0.24 * jatuh})`} opacity={klem(jatuh * 5)}>
                <path d={TETES} fill={W.emas} stroke="#fff" strokeOpacity={0.7} strokeWidth={2.5} />
                <ellipse cx={-7} cy={12} rx={4.5} ry={8} fill="#fff" opacity={0.85} />
              </g>
            )}
            {Array.from({ length: 9 }, (_, j) => {
              const u = t - kena;
              if (u < 0 || u > 0.95) return null;
              const a = -Math.PI * (0.16 + 0.68 * ((j + random(`sa${k}-${j}`) * 0.7) / 9));
              const v = 430 + 330 * random(`sv${k}-${j}`);
              const px = x + Math.cos(a) * v * u * 0.86;
              const py = PENUH - 10 + Math.sin(a) * v * u + 1250 * u * u;
              const s = (0.2 + 0.24 * random(`ss${k}-${j}`)) * (1 - 0.4 * u);
              return <path key={j} d={TETES} transform={`translate(${px} ${py}) scale(${s})`} fill={W.emas} opacity={1 - ramp(u, 0.62, 0.95)} />;
            })}
          </g>
        );
      })}
    </>
  );
};

/** Air meluap di sisi luar gelas setiap ada tetes yang masuk. */
const Tumpah: React.FC = () => {
  const t = useT();
  return (
    <>
      {BEAT.tetes.map((kena, k) => {
        const sisi = k % 2 ? -1 : 1;
        const u = ramp(t, kena + 0.05, kena + 0.75, E.jatuh);
        if (u <= 0) return null;
        const xAt = (p: number) => G.x + sisi * (campur(G.rAtas, G.rBawah, p) + 13 - k * 3);
        const yAt = (p: number) => campur(G.bibir + 6, G.alas + 4, p);
        const ekor = klem(u - 0.42);
        return (
          <g key={k} opacity={1 - ramp(t, kena + 0.9, kena + 1.6)}>
            <line x1={xAt(ekor)} y1={yAt(ekor)} x2={xAt(u)} y2={yAt(u)} stroke="#2F5D50" strokeWidth={9} strokeLinecap="round" opacity={0.7} />
            <circle cx={xAt(u)} cy={yAt(u)} r={8} fill="#3C7362" />
          </g>
        );
      })}
    </>
  );
};

/** Cahaya "kebiasaan baik" yang mau masuk tapi tidak kebagian ruang. */
const NiatBaik: React.FC = () => {
  const t = useT();
  const [n1, n2, n3] = BEAT.niatBaik;
  const mulai = 46.72;
  if (t < mulai) return null;
  const pantul = (kena: number, tinggi: number, lama: number) => {
    const u = (t - kena) / lama;
    return u > 0 && u < 1 ? tinggi * 4 * u * (1 - u) : 0;
  };
  const dasar = PENUH - 38;
  let y = dasar;
  if (t < n1 + 0.2) y = campur(322, dasar, E.jatuh(klem((t - mulai - 0.1) / (n1 + 0.2 - mulai - 0.1))));
  else if (t < n2 + 0.12) y = dasar - pantul(n1 + 0.2, 150, n2 - n1 - 0.08);
  else if (t < n3 + 0.2) y = dasar - pantul(n2 + 0.12, 92, n3 - n2 + 0.08);
  else y = campur(dasar, 402, pegas(t, n3 + 0.2, 1.1, 0.66)) + Math.sin((t - n3) * 2.6) * 9;
  const gepeng = Math.max(denyut(t, n1 + 0.2, 16), denyut(t, n2 + 0.12, 16), denyut(t, n3 + 0.2, 16)) * 0.32;
  const label = pegas(t, n3 - 0.06, 2.4, 0.62);
  const redup = 1 - 0.45 * ramp(t, 50.6, 51.3);
  return (
    <>
      <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
        <Cahaya y={y} gepeng={gepeng} opacity={ramp(t, mulai, mulai + 0.25) * redup} />
      </svg>
      <div
        data-qa="teks"
        style={{
          position: "absolute",
          left: G.x + 58,
          top: y - 31,
          height: 62,
          padding: "0 26px",
          borderRadius: 31,
          background: W.teksGelap,
          color: W.krem,
          fontFamily: F.sans,
          fontWeight: 700,
          fontSize: 35,
          lineHeight: "60px",
          letterSpacing: "-0.02em",
          whiteSpace: "nowrap",
          opacity: klem(label * 1.4) * redup,
          transform: `scale(${campur(0.6, 1, label)})`,
          transformOrigin: "0% 50%",
        }}
      >
        kebiasaan baik
      </div>
    </>
  );
};

/** Takaran 24 jam di dinding gelas: waktunya sudah terpakai semua. */
const Takaran: React.FC = () => {
  const t = useT();
  if (t < BEAT.jam - 0.1) return null;
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", overflow: "visible" }}>
      {Array.from({ length: 9 }, (_, i) => {
        const p = 1 - i / 8;
        const y = campur(PENUH + 6, G.dasar, p);
        const x = G.x + lebarDalam(y) + 30;
        const n = ramp(t, BEAT.jam - 0.02 + i * 0.05, BEAT.jam + 0.16 + i * 0.05, E.keluar);
        const besar = i % 4 === 0;
        return (
          <g key={i} opacity={n}>
            <line x1={x} x2={x + (besar ? 36 : 22) * n} y1={y} y2={y} stroke={W.teksGelap} strokeWidth={besar ? 5 : 3} strokeLinecap="round" opacity={besar ? 0.9 : 0.5} />
            {besar && (
              <text x={x + 50} y={y + 14} fill={i === 8 ? W.emasTua : W.teksGelap} fontFamily={F.sans} fontWeight={800} fontSize={i === 8 ? 62 : 40} letterSpacing="-0.03em" data-qa="teks">
                {i * 3}
                {i === 8 && (
                  <tspan x={x + 52} dy={38} fontSize={36}>
                    jam
                  </tspan>
                )}
              </text>
            )}
          </g>
        );
      })}
    </svg>
  );
};

