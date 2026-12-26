import { interpolateColors } from "remotion";
import { jendela, ramp, useT } from "../lib/gerak";
import { terang } from "../lib/suasana";
import { useSuara } from "../lib/suara";
import { F, W } from "../tema";
import { AMAN, BEAT, WATERMARK } from "../timeline";

/** Kepala editorial: garis yang bergetar mengikuti suara narator + penanda "H-2 2027". */
export const Kepala: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  const l = terang(t);
  const ada = 1 - ramp(t, 76.35, 76.7);
  const teks = interpolateColors(l, [0, 1], [W.krem, W.teksGelap]);
  const emas = interpolateColors(l, [0, 1], [W.emas, W.emasTua]);
  /** Penanda kecil mundur saat "H-2" raksasa tampil di cincin tahun. */
  const tag = 1 - jendela(t, BEAT.cincinMasuk, BEAT.jangan + 0.2, 0.25, 0.35);

  const x0 = 244;
  const x1 = 782;
  const y = 24;
  const titik = Array.from({ length: 110 }, (_, i) => {
    const p = i / 109;
    const a = suara(p * 0.55) * 9 * Math.sin(Math.PI * p);
    return `${i ? "L" : "M"}${(x0 + (x1 - x0) * p).toFixed(1)} ${(y + a * Math.sin(p * 62 - t * 26)).toFixed(2)}`;
  }).join("");

  return (
    <div style={{ position: "absolute", left: 0, top: WATERMARK.atas, width: 1080, height: 48, opacity: ada }}>
      <svg width={1080} height={48} style={{ position: "absolute" }}>
        <path d={titik} fill="none" stroke={teks} strokeWidth={1.6} strokeLinecap="round" opacity={0.3} />
      </svg>
      <div
        data-qa="tag"
        style={{
          position: "absolute",
          right: AMAN.kanan,
          top: 0,
          height: 48,
          display: "flex",
          alignItems: "center",
          gap: 9,
          fontFamily: F.sans,
          fontSize: 31,
          letterSpacing: "-0.01em",
          whiteSpace: "nowrap",
          opacity: tag,
          color: teks,
        }}
      >
        <span style={{ fontWeight: 800, color: emas }}>H-2</span>
        <span style={{ fontWeight: 600, opacity: 0.82 }}>2027</span>
      </div>
    </div>
  );
};
