import React from 'react';
import { LEBAR, TINGGI } from '../timeline';
import type { Titik } from '../lib/dunia';
import { E, jepit, lerp, prog } from '../lib/gerak';
import { jalur } from '../lib/kurva';
import { kelihatan, MORF, potong, tebal, topengJudul } from '../lib/pose';
import { terang, warnaBenang } from '../lib/tema';
import { useSuara, useT } from '../lib/waktu';

const N = 260;

/** Titik benang pada u di detik t, termasuk morph antar pose (ujung depan bergerak lebih dulu). */
export const titikBenang = (u: number, t: number): Titik => {
  let i = MORF.length - 1;
  while (i > 0 && t < MORF[i].t) i--;
  const m = MORF[i];
  const b = m.pose(u, t);
  if (i === 0 || m.dur === 0 || t >= m.t + m.dur) return b;
  const a = MORF[i - 1].pose(u, t);
  const st = m.sela ?? 0.3;
  const p = E.inOut(jepit(((t - m.t) / m.dur) * (1 + st) - st * u));
  return [lerp(a[0], b[0], p), lerp(a[1], b[1], p)];
};

/** Bidang yang dibatasi benang: dipakai untuk mengisi mihrab, halaman, dan cincin supaya selalu pas dengan garisnya. */
export const bidangBenang = (t: number, n = 160): Titik[] => Array.from({ length: n + 1 }, (_, i) => titikBenang(i / n, t));

/** Benang emas: satu garis yang mengalir dari kalender 2026 sampai logo. */
export const Benang: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  const o = kelihatan(t);
  const [u0, u1] = potong(t);
  if (o < 0.004 || u1 - u0 < 0.0005) return null;
  const pts: Titik[] = [];
  for (let i = 0; i <= N; i++) pts.push(titikBenang(lerp(u0, u1, i / N), t));
  const d = jalur(pts);
  const g = terang(t);
  const w = tebal(t);
  const c = warnaBenang(t);
  const pijar = lerp(0.15, 0.1, g) * (1 + 0.5 * suara);
  // kilau yang berjalan di sepanjang benang
  const fase = ((t * 0.21) % 1.3) - 0.15;
  return (
    <svg width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0, overflow: 'visible', opacity: o, maskImage: topengJudul(t) }}>
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path d={d} stroke={c} strokeWidth={w * 7.5} opacity={pijar * 0.36} />
        <path d={d} stroke={c} strokeWidth={w * 4} opacity={pijar * 0.62} />
        <path d={d} stroke={c} strokeWidth={w * 2.1} opacity={pijar * 1.25} />
        <path d={d} stroke={c} strokeWidth={w} />
        <path d={d} stroke="#FFF6DC" strokeWidth={w * 0.55} opacity={0.85} pathLength={1} strokeDasharray="0.07 2" strokeDashoffset={-fase} />
        <path d={d} stroke="#FFF1CC" strokeWidth={w * 0.3} opacity={0.42 * prog(t, 0, 0.1)} />
      </g>
    </svg>
  );
};
