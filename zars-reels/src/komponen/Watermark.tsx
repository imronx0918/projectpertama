import { Img, staticFile } from "remotion";
import { campur, E, ramp, useT } from "../lib/gerak";
import { terang } from "../lib/suasana";
import { LEBAR, WATERMARK } from "../timeline";

/** Semua varian logo asli punya kanvas yang sama (758 x 259), jadi bisa crossfade di titik yang sama. */
const RASIO = 758 / 259;
export const LOGO_OUTRO = { lebar: 640, tengahY: 840 };

/**
 * Satu-satunya tempat logo digambar di seluruh video. Selama babak 1-6 ia menjadi watermark
 * kecil; saat outro elemen yang sama membesar ke tengah, jadi tidak mungkin ada dua logo.
 */
export const Watermark: React.FC = () => {
  const t = useT();
  const w = WATERMARK;
  const p = ramp(t, w.morphMulai, w.morphSelesai, E.dua);
  const berwarna = ramp(t, w.morphMulai + 0.25, w.morphSelesai, E.sinus);
  const l = terang(t);

  const lebar = campur(w.tinggi * RASIO, LOGO_OUTRO.lebar, p);
  const tinggi = lebar / RASIO;
  const x = campur(w.kiri, (LEBAR - LOGO_OUTRO.lebar) / 2, p);
  const y = campur(w.atas, LOGO_OUTRO.tengahY - LOGO_OUTRO.lebar / RASIO / 2, p);

  const lapis = (berkas: string, opacity: number, filter?: string) =>
    opacity > 0.002 && (
      <Img
        src={staticFile(`logo/${berkas}`)}
        style={{ position: "absolute", inset: 0, width: "100%", height: "100%", opacity, filter }}
      />
    );

  return (
    <div data-qa="logo" style={{ position: "absolute", left: x, top: y, width: lebar, height: tinggi }}>
      {lapis("Logo_Zars_Putih.png", (1 - l) * w.opasitasGelap, "drop-shadow(0 1px 5px rgba(0,0,0,.45))")}
      {lapis("Logo_Zars_Hitam_1.png", l * w.opasitasTerang * (1 - berwarna))}
      {lapis("Logo_Zars_Utama.png", berwarna)}
    </div>
  );
};
