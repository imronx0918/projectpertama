import { Fragment, type CSSProperties } from "react";
import { interpolateColors } from "remotion";
import { campur, E, ramp, useT } from "../lib/gerak";
import { terang } from "../lib/suasana";
import { F, SERIF, W } from "../tema";
import { LEAD, type Frasa, type Kata } from "../timeline";

type Dasar = {
  frasa: Frasa;
  /** Posisi blok teks. `x` = tepi kiri (rata kiri) atau titik tengah (rata tengah). */
  x?: number;
  y: number;
  ukuran: number;
  tinggiBaris?: number;
  rata?: "left" | "center";
  masuk?: number;
  keluar: number;
  warna?: string;
  aksen?: string;
  tebal?: number;
  /** Skala kata beraksen (serif italic) terhadap ukuran dasar. */
  skalaAksen?: number;
  gaya?: CSSProperties;
  qa?: string;
};

const useWarna = (warna?: string, aksen?: string) => {
  const l = terang(useT());
  return {
    teks: warna ?? interpolateColors(l, [0, 1], [W.krem, W.teksGelap]),
    emas: aksen ?? interpolateColors(l, [0, 1], [W.emasTerang, W.emasTua]),
  };
};

const kotak = ({ x = 80, y, rata = "left" }: Pick<Dasar, "x" | "y" | "rata">): CSSProperties =>
  rata === "left"
    ? { position: "absolute", left: x, top: y, textAlign: "left" }
    : { position: "absolute", left: x, top: y, textAlign: "center", transform: "translateX(-50%)" };

const huruf = (d: Dasar): CSSProperties => ({
  fontFamily: F.sans,
  fontSize: d.ukuran,
  fontWeight: d.tebal ?? 700,
  lineHeight: d.tinggiBaris ?? 1.18,
  letterSpacing: "-0.032em",
  wordSpacing: "0.06em",
  whiteSpace: "nowrap",
});

const gayaAksen = (skala: number, warna: string): CSSProperties => ({
  ...SERIF,
  fontSize: `${skala}em`,
  lineHeight: 0.8,
  color: warna,
});

/** Spasi hilang untuk kata yang menyambung ("sungguh-" + "sungguh"). */
const spasi = (baris: Kata[], i: number) => (i < baris.length - 1 && !baris[i][0].endsWith("-") ? " " : "");

/** Caption karaoke: frasa utuh tampil redup, kata menyala tepat saat diucapkan. */
export const Karaoke: React.FC<Dasar & { redup?: number }> = (d) => {
  const t = useT();
  const c = useWarna(d.warna, d.aksen);
  const masuk = d.masuk ?? d.frasa[0][0][1] - 0.16;
  if (t < masuk || t > d.keluar) return null;
  const a = ramp(t, masuk, masuk + 0.22, E.keluar);
  const z = ramp(t, d.keluar - 0.18, d.keluar, E.masuk);
  return (
    <div
      data-qa={d.qa ?? "teks"}
      style={{ ...kotak(d), ...huruf(d), color: c.teks, opacity: a * (1 - z), marginTop: (1 - a) * 16 - z * 14, ...d.gaya }}
    >
      {d.frasa.map((baris, b) => (
        <div key={b}>
          {baris.map(([teks, s, , aksen], i) => {
            const n = ramp(t, s - LEAD, s + 0.11, E.keluar);
            return (
              <Fragment key={i}>
                <span
                  style={{
                    display: "inline-block",
                    opacity: campur(d.redup ?? 0.24, 1, n),
                    transform: `translateY(${(1 - n) * 0.07}em)`,
                    ...(aksen ? gayaAksen(d.skalaAksen ?? 1.12, c.emas) : null),
                  }}
                >
                  {teks}
                </span>
                {spasi(baris, i)}
              </Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};

/** Tipografi kinetik: tiap kata naik dari balik garis dasarnya tepat saat diucapkan. */
export const Kinetik: React.FC<Dasar & { gayaKata?: (kata: Kata, t: number) => CSSProperties | undefined }> = (d) => {
  const t = useT();
  const c = useWarna(d.warna, d.aksen);
  if (t < (d.masuk ?? 0) || t > d.keluar) return null;
  const z = ramp(t, d.keluar - 0.22, d.keluar, E.masuk);
  return (
    <div data-qa={d.qa ?? "teks"} style={{ ...kotak(d), ...huruf(d), color: c.teks, opacity: 1 - z, marginTop: -z * 22, ...d.gaya }}>
      {d.frasa.map((baris, b) => (
        <div key={b}>
          {baris.map((kata, i) => {
            const [teks, s, , aksen] = kata;
            const n = ramp(t, s - LEAD, s + 0.3, E.keluarTajam);
            return (
              <Fragment key={i}>
                <span
                  style={{
                    display: "inline-block",
                    overflow: "hidden",
                    verticalAlign: "bottom",
                    padding: "0.1em 0.12em 0.24em",
                    margin: "-0.1em -0.12em -0.24em",
                  }}
                >
                  <span
                    style={{
                      display: "inline-block",
                      transform: `translateY(${(1 - n) * 128}%) rotate(${(1 - n) * 5}deg)`,
                      transformOrigin: "0 100%",
                      ...(aksen ? gayaAksen(d.skalaAksen ?? 1.12, c.emas) : null),
                      ...d.gayaKata?.(kata, t),
                    }}
                  >
                    {teks}
                  </span>
                </span>
                {spasi(baris, i)}
              </Fragment>
            );
          })}
        </div>
      ))}
    </div>
  );
};
