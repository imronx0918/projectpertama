import type { ReactNode } from "react";
import { AbsoluteFill, random } from "remotion";

/** Bentuk garis air bergelombang selebar layar pada ketinggian y. */
const garisAir = (t: number, y: number) =>
  Array.from({ length: 28 }, (_, i) => `${i ? "L" : "M"}${i * 40} ${(y + Math.sin(i * 0.3 + t * 7) * 20 + Math.sin(i * 0.76 - t * 9) * 8).toFixed(1)}`).join("");

/**
 * Air yang naik atau turun melewati lensa kamera. `atas` tampil di atas garis air dan `bawah`
 * di dalam air, jadi teks yang sama bisa berganti warna tepat di garisnya.
 */
export const LensaAir: React.FC<{ t: number; y: number; atas?: ReactNode; bawah?: ReactNode; opacity?: number }> = ({ t, y, atas, bawah, opacity = 1 }) => {
  const garis = garisAir(t, y);
  return (
    <>
      {atas && <AbsoluteFill style={{ clipPath: `path("${garis}L1080 0L0 0Z")` }}>{atas}</AbsoluteFill>}
      <AbsoluteFill style={{ clipPath: `path("${garis}L1080 1920L0 1920Z")`, opacity }}>
        <AbsoluteFill style={{ opacity: 0.97, background: `linear-gradient(180deg, #2E7470 ${y}px, #14474A ${y + 260}px, #0A2324 ${y + 900}px, #041012 ${y + 1900}px)` }} />
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <defs>
            <linearGradient id="berkasAir" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={y} y2={y + 1250}>
              <stop offset="0" stopColor="#C4F0E3" />
              <stop offset="1" stopColor="#C4F0E3" stopOpacity={0} />
            </linearGradient>
          </defs>
          {Array.from({ length: 5 }, (_, i) => (
            <path key={i} d={`M${120 + i * 210} ${y}l70 0l${-150 + i * 60} 1300l-190 0Z`} fill="url(#berkasAir)" opacity={0.11 + 0.05 * Math.sin(t * 5 + i * 2)} />
          ))}
          {Array.from({ length: 22 }, (_, i) => {
            const naik = (random(`gx${i}`) * 1500 - t * 420 * (0.6 + random(`gv${i}`))) % 1500;
            return <circle key={i} cx={random(`gy${i}`) * 1080} cy={y + 60 + ((naik + 1500) % 1500)} r={4 + 13 * random(`gr${i}`) ** 2} fill="none" stroke="#D9F3EA" strokeWidth={2.5} opacity={0.42} />;
          })}
          <path d={garis} fill="none" stroke="#E9FAF2" strokeWidth={12} opacity={0.85} />
          <path d={garis} transform="translate(0 26)" fill="none" stroke="#8FD0C2" strokeWidth={9} opacity={0.35} />
        </svg>
        {bawah}
      </AbsoluteFill>
    </>
  );
};
