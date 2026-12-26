import { getLength, getPointAtLength } from "@remotion/paths";
import { Heart } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import { AbsoluteFill, Easing, random } from "remotion";
import { Kinetik } from "../komponen/Teks";
import { campur, denyut, E, klem, pegas, ramp, useT } from "../lib/gerak";
import { useSuara } from "../lib/suara";
import { F, SERIF, W } from "../tema";
import { BEAT, NASKAH } from "../timeline";

const { p23, p24, p25 } = NASKAH;
const SWIPE = Easing.bezier(0.62, 0, 0.08, 1);

/** Tiga kebiasaan tampil seperti feed yang di-swipe ke atas. */
export const TigaKebiasaan: React.FC = () => {
  const t = useT();
  const mulai = BEAT.begadang - 0.16;
  if (t < mulai || t > BEAT.mundur) return null;
  const s1 = ramp(t, BEAT.bandingin - 0.27, BEAT.bandingin + 0.06, SWIPE);
  const s2 = ramp(t, BEAT.menunda - 0.27, BEAT.menunda + 0.06, SWIPE);
  const pos = s1 + s2;
  const laju = Math.sin(Math.PI * klem(s1)) + Math.sin(Math.PI * klem(s2));

  return (
    <AbsoluteFill style={{ opacity: ramp(t, mulai, mulai + 0.13) }}>
      {["#0D2235,#050E15", "#0F2B2C,#060F10", "#1C2B1D,#090F0A"].map((warna, i) => {
        const y = (i - pos) * 1920;
        return Math.abs(y) < 1900 && <AbsoluteFill key={i} style={{ background: `linear-gradient(180deg,${warna})`, transform: `translateY(${y}px)` }} />;
      })}
      {/* isi feed dimask supaya tidak pernah melintas di atas watermark */}
      <AbsoluteFill style={{ maskImage: "linear-gradient(transparent 250px, #000 292px)", filter: laju > 0.05 ? `blur(${laju * 5}px)` : undefined }}>
        {[Begadang, Bandingin, Menunda].map((Isi, i) => {
          const y = (i - pos) * 1920;
          if (Math.abs(y) > 1900) return null;
          return (
            <AbsoluteFill key={i} style={{ transform: `translateY(${y}px)` }}>
              <Isi />
            </AbsoluteFill>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Nomor: React.FC<{ n: number; y: number }> = ({ n, y }) => (
  <div data-qa="teks" style={{ position: "absolute", left: 80, top: y, display: "flex", alignItems: "center", gap: 20, color: W.emasTerang }}>
    <span style={{ ...SERIF, fontSize: 92, lineHeight: 1 }}>{n}</span>
    <span style={{ width: 120, height: 3, background: W.emas, opacity: 0.6 }} />
  </div>
);

/* ───────────── 1. Begadang tanpa arah ───────────── */

const ARAH = "M96 1010C190 800 330 880 262 985S70 890 150 730S330 520 470 512S650 520 740 540S960 600 872 720S690 860 780 950S960 930 930 800";
const PANJANG = getLength(ARAH);

const Begadang: React.FC = () => {
  const t = useT();
  const suara = useSuara()(0);
  const menit = 22 * 60 + 40 + 300 * ramp(t, 52.5, 54.1, Easing.bezier(0.3, 0.1, 0.5, 1));
  const jam = `${String(Math.floor(menit / 60) % 24).padStart(2, "0")}:${String(Math.floor(menit % 60)).padStart(2, "0")}`;
  const jejak = ramp(t, 53.05, 54.2, E.sinus) * PANJANG;
  const ujung = getPointAtLength(ARAH, Math.max(1, jejak)) ?? { x: 0, y: 0 };
  const gulir = (t - 52) * 1500;
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(520px 620px at 55% 38%, rgba(126,205,222,.34), transparent)", opacity: 0.8 + 0.3 * suara }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="bulan" cx="0.4" cy="0.35" r="0.8">
            <stop offset="0" stopColor="#FFFDF2" />
            <stop offset="1" stopColor="#C9D8D3" />
          </radialGradient>
          <mask id="sabit">
            <circle cx={842} cy={408} r={84} fill="#fff" />
            <circle cx={806} cy={384} r={76} fill="#000" />
          </mask>
        </defs>
        <circle cx={842} cy={408} r={150} fill="#CFE6E4" opacity={0.08} />
        <circle cx={842} cy={408} r={84} fill="url(#bulan)" mask="url(#sabit)" />
        <path d={ARAH} fill="none" stroke={W.emasTerang} strokeWidth={5} strokeLinecap="round" strokeDasharray="2 19" opacity={0.85} mask="url(#jejakArah)" />
        <mask id="jejakArah" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
          <path d={ARAH} fill="none" stroke="#fff" strokeWidth={22} strokeDasharray={`${jejak} ${PANJANG}`} />
        </mask>
      </svg>

      {/* ponsel dengan feed tanpa ujung */}
      <div
        data-qa="fokus"
        style={{
          position: "absolute",
          left: 380,
          top: 478,
          width: 318,
          height: 560,
          borderRadius: 46,
          background: "#04090C",
          border: "3px solid rgba(214,238,240,.5)",
          boxShadow: "0 0 120px rgba(126,205,222,.42), 0 40px 80px rgba(0,0,0,.5)",
          transform: `rotate(${-7 + Math.sin(t * 2.2) * 1.4}deg)`,
          overflow: "hidden",
          boxSizing: "border-box",
        }}
      >
        <div style={{ position: "absolute", inset: 12, borderRadius: 34, overflow: "hidden", background: "linear-gradient(180deg,#E9F6F5,#B8DCDF)" }}>
          {Array.from({ length: 6 }, (_, i) => {
            const y = (((i * 250 - gulir) % 1500) + 1500) % 1500 - 250;
            return (
              <div key={i} style={{ position: "absolute", left: 14, right: 14, top: y, height: 232, borderRadius: 18, background: "#fff", padding: 14, boxSizing: "border-box" }}>
                <div style={{ height: 134, borderRadius: 12, background: ["#6FA9AE", "#D6B069", "#3E6F66", "#93B7A6", "#C9956B", "#2C4F5E"][i] }} />
                <div style={{ height: 14, width: "78%", marginTop: 16, borderRadius: 7, background: "#B9CCCB" }} />
                <div style={{ height: 14, width: "46%", marginTop: 12, borderRadius: 7, background: "#D5E0DF" }} />
              </div>
            );
          })}
        </div>
      </div>

      {jejak > 2 && (
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <g transform={`translate(${ujung.x} ${ujung.y}) rotate(${t * 420})`}>
            <circle r={22} fill={W.emasTerang} />
            <path d="M0 -13L8 9L0 4L-8 9Z" fill={W.teksGelap} />
          </g>
        </svg>
      )}

      <div
        data-qa="teks"
        style={{ position: "absolute", left: 80, top: 306, fontFamily: F.sans, fontWeight: 800, fontSize: 152, lineHeight: 1, letterSpacing: "-0.05em", color: "#E6F4F3", fontVariantNumeric: "tabular-nums" }}
      >
        {jam}
      </div>
      <Nomor n={1} y={1096} />
      <Kinetik frasa={[[["Begadang", 52.64, 53.19]], p23[1]]} y={1192} ukuran={154} tebal={800} tinggiBaris={1.06} keluar={99} warna={W.krem} />
    </AbsoluteFill>
  );
};

/* ───────────── 2. Bandingin diri sama hidup orang lain ───────────── */

const Dada: React.FC<{ r: number; warna: string; latar: string }> = ({ r, warna, latar }) => (
  <g>
    <circle r={r} fill={latar} />
    <clipPath id={`dada${warna.slice(1)}`}>
      <circle r={r} />
    </clipPath>
    <g clipPath={`url(#dada${warna.slice(1)})`} fill={warna}>
      <circle cy={-r * 0.2} r={r * 0.34} />
      <path d={`M${-r * 0.72} ${r}C${-r * 0.7} ${r * 0.4} ${-r * 0.34} ${r * 0.26} 0 ${r * 0.26}S${r * 0.7} ${r * 0.4} ${r * 0.72} ${r}Z`} />
    </g>
  </g>
);

const Bandingin: React.FC = () => {
  const t = useT();
  const langkah = [54.79, 55.32, 55.54, 55.76].reduce((n, s) => n + pegas(t, s - 0.06, 2.6, 0.6), 0) / 4;
  const besar = campur(150, 238, langkah);
  const kecil = campur(112, 62, langkah);
  const suka = Math.round(campur(1200, 48700, ramp(t, 54.5, 56.2)));
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(620px 620px at 58% 32%, rgba(214,176,105,.3), transparent)", opacity: 0.5 + 0.6 * langkah }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="cincinCerita" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#FFF0C6" />
            <stop offset="0.5" stopColor={W.emas} />
            <stop offset="1" stopColor="#8E6424" />
          </linearGradient>
        </defs>
        <path d="M262 762C290 690 330 640 400 612" fill="none" stroke={W.krem} strokeWidth={5} strokeLinecap="round" strokeDasharray="2 18" strokeDashoffset={-t * 60} opacity={0.6} />
        <g data-qa="fokus" transform="translate(640 588)">
          <circle r={besar + 26} fill="none" stroke="url(#cincinCerita)" strokeWidth={13} strokeLinecap="round" strokeDasharray={`${besar * 1.72} 26`} transform={`rotate(${t * 26})`} />
          <Dada r={besar} warna="#FFF7E4" latar="#A87B34" />
        </g>
        <g transform="translate(208 862)" opacity={0.92}>
          <circle r={kecil + 16} fill="none" stroke={W.salvia} strokeWidth={5} opacity={0.6} />
          <Dada r={kecil} warna="#9FB5AC" latar="#24403A" />
        </g>
        {Array.from({ length: 7 }, (_, i) => {
          const u = (t * 0.62 + random(`hk${i}`)) % 1;
          return (
            <g key={i} transform={`translate(${640 + (besar + 44) * Math.cos(0.75 - 1.7 * u)} ${588 + (besar + 44) * Math.sin(0.75 - 1.7 * u)}) scale(${0.7 + 0.45 * random(`hs${i}`)})`} opacity={klem(Math.sin(Math.PI * u) * 2) * langkah}>
              <Heart x={-17} y={-17} width={34} height={34} color={W.emasTerang} fill={W.emasTerang} />
            </g>
          );
        })}
      </svg>
      <div style={{ ...PIL, left: 640, top: 830 + (besar - 238) * 0.9, transform: "translate(-50%, 0)" }} data-qa="teks">
        <Heart size={32} color={W.teksGelap} fill={W.teksGelap} />
        {(suka / 1000).toFixed(1).replace(".", ",")} rb
      </div>
      <div data-qa="teks" style={{ position: "absolute", left: 208, top: 862 + kecil + 26, transform: "translateX(-50%)", fontFamily: F.sans, fontWeight: 700, fontSize: 38, letterSpacing: "-0.02em", color: W.salvia }}>
        kamu
      </div>
      <Nomor n={2} y={1080} />
      <Kinetik frasa={[[["Bandingin", 54.33, 54.79], p24[0][1]], p24[1], p24[2]]} y={1174} ukuran={122} tebal={800} tinggiBaris={1.06} keluar={99} warna={W.krem} />
    </AbsoluteFill>
  );
};

const PIL: CSSProperties = {
  position: "absolute",
  display: "flex",
  alignItems: "center",
  gap: 12,
  height: 66,
  padding: "0 28px",
  borderRadius: 33,
  background: W.emasTerang,
  color: W.teksGelap,
  fontFamily: F.sans,
  fontWeight: 800,
  fontSize: 38,
  letterSpacing: "-0.03em",
  whiteSpace: "nowrap",
  fontVariantNumeric: "tabular-nums",
};

/* ───────────── 3. Menunda hal penting ───────────── */

const SLOT = ["Sekarang", "Besok", "Lusa", "Nanti"].map((nama, i) => ({ nama, x: 80 + i * 221, w: 207 }));

const Menunda: React.FC = () => {
  const t = useT();
  const lompat = BEAT.tunda.map((s) => ramp(t, s - 0.04, s + 0.3, E.dua));
  const pos = lompat.reduce((a, b) => a + b, 0);
  const busur = lompat.reduce((n, p) => n + Math.sin(Math.PI * p), 0);
  const panggil = ramp(t, 57.95, 58.3) * (0.55 + 0.45 * Math.sin(t * 9) ** 2);
  const kini = pegas(t, BEAT.sekarang - 0.06, 2.3, 0.55);
  const Y = 470;
  const kartu = (gaya: CSSProperties, isi?: ReactNode, qa?: string) => (
    <div
      data-qa={qa}
      style={{ position: "absolute", width: 207, height: 268, borderRadius: 16, boxSizing: "border-box", padding: "26px 22px", fontFamily: F.sans, fontWeight: 800, fontSize: 42, lineHeight: 1.08, letterSpacing: "-0.04em", ...gaya }}
    >
      {isi}
    </div>
  );
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(560px 560px at 17% 32%, rgba(243,220,166,.4), transparent)", opacity: klem(panggil * 0.4 + kini) }} />
      {SLOT.map((s, i) => {
        const aktif = i === 0 ? Math.max(panggil * 0.7, klem(kini)) : 0;
        const kena = i > 0 ? denyut(t, BEAT.tunda[i - 1] + 0.26, 5) : 0;
        return (
          <div key={s.nama} style={{ position: "absolute", left: s.x, top: Y - 28, width: s.w }}>
            <div style={{ height: 300, borderRadius: 22, boxSizing: "border-box", border: `3px dashed ${i === 0 ? W.emasTerang : "rgba(245,237,223,.34)"}`, opacity: i === 0 ? 0.5 + 0.5 * aktif : 0.8 }} />
            <div data-qa="teks" style={{ marginTop: 22, fontFamily: F.sans, fontWeight: 700, fontSize: 40, letterSpacing: "-0.03em", textAlign: "center", color: i === 0 ? W.emasTerang : W.krem, opacity: i === 0 ? 0.75 + 0.25 * aktif : campur(0.6, 0.38, i / 3) + 0.5 * kena }}>
              {s.nama}
            </div>
          </div>
        );
      })}
      {/* bayangan tugas di "Sekarang": sebenarnya bisa dikerjakan hari ini */}
      {kini > 0 &&
        kartu(
          { left: SLOT[0].x, top: Y - 12, background: `linear-gradient(170deg, ${W.emasTerang}, ${W.emas})`, color: W.teksGelap, transform: `scale(${campur(0.7, 0.93, kini)})`, opacity: klem(kini * 1.5), boxShadow: "0 0 80px rgba(243,220,166,.55)" },
          <>
            <svg width={56} height={56} viewBox="0 0 56 56" style={{ display: "block", marginBottom: 26 }}>
              <rect x={3} y={3} width={50} height={50} rx={12} fill={W.teksGelap} />
              <path d="M15 29L25 39L42 18" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - ramp(t, 58.86, 59.12)} fill="none" stroke={W.emasTerang} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
            Hal
            <br />
            penting
          </>,
          "fokus",
        )}
      {kartu(
        {
          left: 80 + pos * 221,
          top: Y - 12 - busur * 128,
          background: `linear-gradient(170deg, ${W.putih}, #E6D9C0)`,
          color: W.teksGelap,
          transform: `rotate(${busur * 9 + pos * 1.4}deg) scale(0.93)`,
          boxShadow: "0 24px 50px rgba(0,0,0,.42)",
          opacity: campur(1, 0.42, ramp(t, 57.95, 58.5)),
        },
        <>
          <div style={{ width: 56, height: 56, borderRadius: 13, border: `5px solid ${W.teksGelap}`, boxSizing: "border-box", marginBottom: 26 }} />
          Hal
          <br />
          penting
        </>,
      )}
      <Nomor n={3} y={980} />
      <Kinetik frasa={[[["Menunda", 56.57, 57.13]], p25[1]]} y={1076} ukuran={154} tebal={800} tinggiBaris={1.06} keluar={99} warna={W.krem} />
      <Kinetik frasa={[[...p25[2], ...p25[3]]]} y={1434} ukuran={62} tebal={700} skalaAksen={1.24} keluar={99} warna={W.krem} aksen={W.emasTerang} />
    </AbsoluteFill>
  );
};
