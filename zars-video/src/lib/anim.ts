import {Easing, interpolateColors, random, spring} from 'remotion';
import {FPS} from '../timeline';

export const clamp = (v: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, v));
export const mix = (a: number, b: number, p: number) => a + (b - a) * p;

export const smooth = Easing.bezier(0.65, 0, 0.35, 1);
export const soft = Easing.bezier(0.22, 1, 0.36, 1);
export const rush = Easing.bezier(0.7, 0, 0.84, 0);

/** 0→1 di antara detik a dan b. */
export const ramp = (t: number, a: number, b: number, ease: (x: number) => number = smooth) =>
  ease(clamp((t - a) / (b - a)));

/** Masuk lalu keluar: 0→1 di [a, a+inS], bertahan, 1→0 di [b-outS, b]. */
export const window01 = (t: number, a: number, b: number, inS = 0.35, outS = 0.35) =>
  Math.min(ramp(t, a, a + inS, soft), 1 - ramp(t, b - outS, b, smooth));

type SpringCfg = {damping?: number; stiffness?: number; mass?: number};

/** Pegas yang dimulai tepat di detik `start`. */
export const pop = (t: number, start: number, cfg: SpringCfg = {}) =>
  t <= start
    ? 0
    : spring({frame: (t - start) * FPS, fps: FPS, config: {damping: 13, stiffness: 150, mass: 0.7, ...cfg}});

/** Hentakan sekali: naik cepat di `start`, lalu meluruh. */
export const hit = (t: number, start: number, decay = 0.35) => (t < start ? 0 : Math.exp(-(t - start) / decay));

export const colorMix = (p: number, colors: readonly string[], stops?: readonly number[]) =>
  interpolateColors(
    clamp(p),
    stops ? [...stops] : colors.map((_, i) => i / (colors.length - 1)),
    [...colors],
  );

/** Acak yang selalu sama untuk seed yang sama (aman untuk render paralel). */
export const rnd = (seed: string | number, lo = 0, hi = 1) => lo + random(seed) * (hi - lo);

export const TAU = Math.PI * 2;
export const deg = (d: number) => (d * Math.PI) / 180;
