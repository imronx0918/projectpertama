import {campur, kurva} from './anim';

export type Pos = {x: number; y: number};
/** [detik, x, y, lompatan?] — `lompatan` = tinggi busur (px) saat menuju titik ini. */
export type KunciPos = readonly [number, number, number, number?];

export const lintas = (t: number, k: readonly KunciPos[], easing: (x: number) => number = kurva.halus): Pos => {
  if (t <= k[0][0]) return {x: k[0][1], y: k[0][2]};
  for (let i = 1; i < k.length; i++) {
    if (t <= k[i][0]) {
      const p = (t - k[i - 1][0]) / Math.max(1e-6, k[i][0] - k[i - 1][0]);
      const q = easing(p);
      const h = k[i][3] ?? 0;
      return {x: campur(k[i - 1][1], k[i][1], q), y: campur(k[i - 1][2], k[i][2], q) - h * 4 * p * (1 - p)};
    }
  }
  const z = k[k.length - 1];
  return {x: z[1], y: z[2]};
};
