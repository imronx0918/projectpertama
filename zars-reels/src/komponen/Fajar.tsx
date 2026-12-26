import { AbsoluteFill, Easing } from "remotion";
import { campur, E, klem, ramp, useT } from "../lib/gerak";
import { W } from "../tema";
import { BEAT } from "../timeline";
import { G } from "./Gelas";

const CX = 515;
export const UFUK = 1196;
/** Setiap beat memunculkan satu riak; sisanya riak pelan pengisi suasana. */
const RIAK = [BEAT.terima, BEAT.dulu, ...BEAT.sungguh, 70.5, 71.8, 73.1, 74.4, 75.7];

/**
 * Permukaan air di dalam gelas mekar memenuhi layar (kamera melihat dari atas),
 * lalu rebah menjadi cakrawala fajar untuk babak penutup.
 */
export const Fajar: React.FC<{ airGelas: number }> = ({ airGelas }) => {
  const t = useT();
  if (t < BEAT.terima || t > 78) return null;
  const mekar = ramp(t, BEAT.terima, BEAT.terima + 0.55, Easing.bezier(0.45, 0, 0.2, 1));
  const rebah = ramp(t, BEAT.rebah, BEAT.rebah + 1.05, E.dua);
  const pudar = ramp(t, BEAT.bersih, BEAT.bersih + 1);
  const ufuk = campur(-260, UFUK, rebah);
  const cy = campur(campur(airGelas, 800, mekar), UFUK + 130, rebah);
  const mx = campur(196, 1500, mekar);
  const my = campur(196 * G.pipih, 1500, mekar);
  /** Riak mengikuti kemiringan air: pipih di gelas, bulat dari atas, pipih lagi di cakrawala. */
  const aspek = rebah > 0 ? campur(1, 0.1, rebah) : my / mx;
  const terbit = ramp(t, BEAT.rebah + 0.5, 75.4, E.sinus);
  const sy = ufuk + campur(170, -64, terbit);
  const silau = 0.5 + 0.5 * Math.sin(t * 1.7);

  return (
    <AbsoluteFill style={{ opacity: 1 - pudar, clipPath: mekar < 1 ? `ellipse(${mx}px ${my}px at ${CX}px ${cy}px)` : undefined }}>
      <AbsoluteFill style={{ background: "radial-gradient(1150px 1250px at 47.7% 42%, #FFFDF5, #FBF1DA 52%, #F0DDB2)" }} />
      <svg width={1080} height={1920} style={{ position: "absolute" }}>
        <defs>
          <linearGradient id="langit" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={ufuk - 1000} y2={ufuk}>
            <stop offset="0" stopColor="#F4F0E2" />
            <stop offset="0.55" stopColor="#FCF0D6" />
            <stop offset="1" stopColor="#FBDFA6" />
          </linearGradient>
          <linearGradient id="laut" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={ufuk} y2={ufuk + 724}>
            <stop offset="0" stopColor="#F3D79B" />
            <stop offset="0.16" stopColor="#DDD5B0" />
            <stop offset="0.6" stopColor="#B5CBBC" />
            <stop offset="1" stopColor="#94B4A6" />
          </linearGradient>
          {/* riak meredup di pita kepala supaya tidak melintasi watermark dan penanda H-2 */}
          <linearGradient id="pitaKepala" gradientUnits="userSpaceOnUse" x1={0} x2={0} y1={100} y2={350}>
            <stop offset="0" stopColor="#fff" />
            <stop offset="0.28" stopColor="#000" />
            <stop offset="0.66" stopColor="#000" />
            <stop offset="1" stopColor="#fff" />
          </linearGradient>
          <mask id="bukanKepala" maskUnits="userSpaceOnUse" x={0} y={0} width={1080} height={1920}>
            <rect width={1080} height={1920} fill="url(#pitaKepala)" />
          </mask>
          <radialGradient id="pijarSurya">
            <stop offset="0" stopColor="#FFF0BF" />
            <stop offset="0.35" stopColor="#FFE3A0" stopOpacity={0.6} />
            <stop offset="1" stopColor="#FFE3A0" stopOpacity={0} />
          </radialGradient>
          <linearGradient id="surya" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#FFFBEB" />
            <stop offset="1" stopColor="#F4C366" />
          </linearGradient>
          <clipPath id="atasUfuk">
            <rect x={0} y={0} width={1080} height={Math.max(0, ufuk)} />
          </clipPath>
          <clipPath id="bawahUfuk">
            <rect x={0} y={Math.max(0, ufuk)} width={1080} height={1920} />
          </clipPath>
        </defs>

        {rebah > 0 && (
          <>
            <rect y={ufuk} width={1080} height={1920} fill="url(#laut)" opacity={rebah} />
            <g clipPath="url(#atasUfuk)">
              <rect width={1080} height={Math.max(0, ufuk)} fill="url(#langit)" />
              <circle cx={CX} cy={sy} r={560} fill="url(#pijarSurya)" opacity={0.75 + 0.12 * silau} />
              <circle data-qa="fokus" cx={CX} cy={sy} r={152} fill="url(#surya)" />
            </g>
            <g clipPath="url(#bawahUfuk)">
              {Array.from({ length: 13 }, (_, i) => {
                const y = ufuk + 9 + i * 11 + i * i * 1.7;
                const w = (150 - i * 5) * (0.66 + 0.34 * Math.sin(t * 2.3 + i * 1.9)) * klem(terbit * 2.5);
                return <rect key={i} x={CX - w + Math.sin(t * 1.4 + i) * 9} y={y} width={w * 2} height={5 + i * 0.75} rx={5} fill="#FFF3CB" opacity={0.92 - i * 0.055} />;
              })}
            </g>
            <line x1={0} x2={1080} y1={ufuk} y2={ufuk} stroke="#FFF7DF" strokeWidth={3} opacity={0.8 * rebah} />
          </>
        )}

        {/* riak */}
        <g mask="url(#bukanKepala)" clipPath={rebah > 0 ? "url(#bawahUfuk)" : undefined}>
          {RIAK.map((b, i) => {
            const lama = i < 4 ? 1.9 : 3.4;
            return [0, 0.16].map((d, j) => {
              const u = (t - b - d) / lama;
              if (u <= 0 || u >= 1) return null;
              const r = 60 + 1180 * E.keluar(u);
              const pudarRiak = (1 - u) ** 1.5 * (j ? 0.55 : 1) * (i < 4 ? 1 : 0.6);
              return (
                <g key={`${b}${j}`} fill="none">
                  <ellipse cx={CX} cy={cy} rx={r} ry={r * aspek} stroke={W.emas} strokeWidth={campur(34, 12, rebah)} opacity={0.26 * pudarRiak} />
                  <ellipse cx={CX} cy={cy} rx={r} ry={r * aspek} stroke={W.emasTua} strokeWidth={campur(3.4, 2.4, rebah)} opacity={0.62 * pudarRiak} />
                  <ellipse cx={CX} cy={cy + 2} rx={r + 13} ry={(r + 13) * aspek} stroke="#fff" strokeWidth={campur(7, 3, rebah)} opacity={0.95 * pudarRiak} />
                </g>
              );
            });
          })}
        </g>
      </svg>
    </AbsoluteFill>
  );
};
