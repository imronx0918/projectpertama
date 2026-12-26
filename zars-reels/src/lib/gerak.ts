import { createContext, useContext } from "react";
import { Easing, useCurrentFrame } from "remotion";
import { FPS } from "../timeline";

/** Detik mulai <Sequence> pembungkus, supaya scene bisa memakai waktu absolut voice-over. */
export const MulaiScene = createContext(0);

/** Waktu absolut video dalam detik. */
export const useT = () => useCurrentFrame() / FPS + useContext(MulaiScene);

export const klem = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const campur = (a: number, b: number, p: number) => a + (b - a) * p;

export const E = {
  keluar: Easing.out(Easing.cubic),
  keluarTajam: Easing.bezier(0.16, 1, 0.3, 1),
  masuk: Easing.in(Easing.cubic),
  jatuh: Easing.in(Easing.quad),
  dua: Easing.inOut(Easing.cubic),
  sinus: Easing.inOut(Easing.sin),
  lurus: (p: number) => p,
};

/** Progres 0..1 dari detik a ke b. */
export const ramp = (t: number, a: number, b: number, ease: (p: number) => number = E.dua) =>
  ease(klem((t - a) / (b - a)));

/** Muncul di a selama d detik, hilang menjelang z. */
export const jendela = (t: number, a: number, z: number, d = 0.25, dz = d) =>
  Math.min(ramp(t, a, a + d, E.keluar), 1 - ramp(t, z - dz, z, E.masuk));

/** Pegas teredam 0 ke 1 dengan overshoot (hz = kekakuan, redam 0..1). */
export const pegas = (t: number, t0: number, hz = 2.4, redam = 0.5) => {
  const x = t - t0;
  if (x <= 0) return 0;
  const w = 2 * Math.PI * hz;
  const wd = w * Math.sqrt(1 - redam * redam);
  return 1 - Math.exp(-redam * w * x) * (Math.cos(wd * x) + ((redam * w) / wd) * Math.sin(wd * x));
};

/** Denyut sekali: 1 tepat di t0 lalu meluruh. */
export const denyut = (t: number, t0: number, k = 6) => (t < t0 ? 0 : Math.exp(-(t - t0) * k));

/** Integral kecepatan: mengubah daftar [detik, laju] menjadi jarak tempuh, untuk efek waktu melambat. */
export const buatJarak = (laju: (t: number) => number, sampai: number) => {
  const h = [0];
  for (let i = 1; i <= sampai * 30 + 30; i++) h.push(h[i - 1] + laju((i - 0.5) / 30) / 30);
  return (t: number) => {
    const x = klem(t, 0, sampai) * 30;
    const i = Math.floor(x);
    return campur(h[i], h[i + 1], x - i);
  };
};
