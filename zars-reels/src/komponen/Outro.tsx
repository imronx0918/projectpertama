import { AbsoluteFill } from "remotion";
import { campur, E, klem, ramp, useT } from "../lib/gerak";
import { F, W } from "../tema";
import { BEAT, LEBAR, WATERMARK } from "../timeline";
import { UFUK } from "./Fajar";
import { LOGO_OUTRO } from "./Watermark";

const CX = LEBAR / 2;

/** Penutup tenang: matahari fajar menjadi halo di balik logo, lalu nama domain muncul. Logonya digambar oleh Watermark. */
export const Outro: React.FC = () => {
  const t = useT();
  if (t < BEAT.bersih) return null;
  const pindah = ramp(t, BEAT.bersih, WATERMARK.morphSelesai, E.dua);
  const teks = ramp(t, WATERMARK.morphSelesai - 0.3, WATERMARK.morphSelesai + 0.5, E.keluarTajam);
  const y = LOGO_OUTRO.tengahY;
  const yDomain = y + 176;
  return (
    <AbsoluteFill>
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <radialGradient id="halo">
            <stop offset="0" stopColor="#FFFFFF" />
            <stop offset="0.5" stopColor="#FFFBEF" stopOpacity={0.85} />
            <stop offset="1" stopColor="#FFF1CC" stopOpacity={0} />
          </radialGradient>
        </defs>
        <circle cx={campur(515, CX, pindah)} cy={campur(UFUK - 64, y + 40, pindah)} r={campur(170, 640, pindah)} fill="url(#halo)" opacity={ramp(t, BEAT.bersih, BEAT.bersih + 0.4)} />
        {[77.5, 79.2].map((b) => {
          const u = klem((t - b) / 3.6);
          return u > 0 && <circle key={b} cx={CX} cy={y + 40} r={campur(380, 760, E.keluar(u))} fill="none" stroke={W.emas} strokeWidth={2.5} opacity={0.5 * Math.sin(Math.PI * u)} />;
        })}
        {[-1, 1].map((s) => (
          <line key={s} x1={CX + s * 184} x2={CX + s * (184 + 116 * teks)} y1={yDomain + 33} y2={yDomain + 33} stroke={W.emas} strokeWidth={3} strokeLinecap="round" opacity={teks} />
        ))}
      </svg>
      <div
        data-qa="teks"
        style={{
          position: "absolute",
          left: CX,
          top: yDomain,
          transform: `translate(-50%, ${(1 - teks) * 22}px)`,
          fontFamily: F.sans,
          fontWeight: 600,
          fontSize: 54,
          lineHeight: "66px",
          letterSpacing: "0.01em",
          whiteSpace: "nowrap",
          color: W.teksGelap,
          opacity: teks,
        }}
      >
        zars.my.id
      </div>
    </AbsoluteFill>
  );
};
