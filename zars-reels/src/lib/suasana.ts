import { interpolateColors } from "remotion";
import { DURASI_DETIK, LAJU_DEBU, SUASANA, TERANG, type Suasana } from "../timeline";
import { buatJarak, campur, E, klem } from "./gerak";

/** Interpolasi linear daftar [detik, nilai]. */
export const kunci = (t: number, d: [number, number][]) => {
  if (t <= d[0][0]) return d[0][1];
  for (let i = 1; i < d.length; i++) {
    if (t <= d[i][0]) {
      return campur(d[i - 1][1], d[i][1], (t - d[i - 1][0]) / (d[i][0] - d[i - 1][0]));
    }
  }
  return d[d.length - 1][1];
};

export const terang = (t: number) => kunci(t, TERANG);

export const suasana = (t: number): Suasana => {
  let i = SUASANA.findIndex((s) => s.t > t);
  if (i === -1) return SUASANA[SUASANA.length - 1];
  if (i === 0) i = 1;
  const a = SUASANA[i - 1];
  const b = SUASANA[i];
  const p = E.sinus(klem((t - a.t) / (b.t - a.t)));
  const warna = (x: string, y: string) => interpolateColors(p, [0, 1], [x, y]);
  return {
    t,
    atas: warna(a.atas, b.atas),
    bawah: warna(a.bawah, b.bawah),
    cahaya: warna(a.cahaya, b.cahaya),
    lx: campur(a.lx, b.lx, p),
    ly: campur(a.ly, b.ly, p),
    lr: campur(a.lr, b.lr, p),
    la: campur(a.la, b.la, p),
    pola: campur(a.pola, b.pola, p),
  };
};

export const jarakDebu = buatJarak((t) => kunci(t, LAJU_DEBU), DURASI_DETIK);
