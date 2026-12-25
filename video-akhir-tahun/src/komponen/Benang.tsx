import React from 'react';
import { CUE, LEBAR, TINGGI } from '../timeline';
import type { Titik } from '../lib/dunia';
import { E, jepit, lerp, prog } from '../lib/gerak';
import { jalur } from '../lib/kurva';
import { kamJalan, kelihatan, MORF, potong, tebal, topengJudul } from '../lib/pose';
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

// [lebar, opasitas] pendar dari luar ke dalam; banyak lapis tipis supaya pinggirnya melebur, tidak berjenjang
const PENDAR: [number, number][] = [[9, 0.06], [7.6, 0.08], [6.3, 0.11], [5.1, 0.15], [4, 0.2], [3.1, 0.27], [2.4, 0.38], [1.8, 0.55]];
// [panjang, opasitas] kilau berjalan; tiga goresan bertumpuk supaya ujungnya memudar
const KILAU: [number, number][] = [[0.14, 0.2], [0.095, 0.3], [0.05, 0.55]];

/** Benang emas: satu garis yang mengalir dari kalender 2026 sampai logo. */
export const Benang: React.FC = () => {
  const t = useT();
  const suara = useSuara();
  const o = kelihatan(t);
  const [u0, u1] = potong(t);
  if (o < 0.004 || u1 - u0 < 0.0005) return null;
  const pts: Titik[] = [];
  // saat kamera dekat ke jalan 12 bulan, titiknya dirapatkan supaya tikungannya tidak bersegi
  const n = Math.round(N * (t > CUE.jalan && t < CUE.lepas[0] ? kamJalan(t).s : 1));
  for (let i = 0; i <= n; i++) pts.push(titikBenang(lerp(u0, u1, i / n), t));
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
        {PENDAR.map(([l, a]) => <path key={l} d={d} stroke={c} strokeWidth={w * l} opacity={pijar * a} />)}
        <path d={d} stroke={c} strokeWidth={w} />
        {KILAU.map(([l, a]) => <path key={l} d={d} stroke="#FFF6DC" strokeWidth={w * 0.55} opacity={a} pathLength={1} strokeDasharray={`${l} 2`} strokeDashoffset={l / 2 - fase} />)}
        <path d={d} stroke="#FFF1CC" strokeWidth={w * 0.3} opacity={0.42 * prog(t, 0, 0.1)} />
      </g>
    </svg>
  );
};
