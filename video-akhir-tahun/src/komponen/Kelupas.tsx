import React from 'react';
import { jalur } from '../lib/kurva';

type P = [number, number];

/** Potong poligon terhadap garis (titik m, normal n). sisi=1: ambil sisi searah n. */
const klip = (poly: P[], m: P, n: P, sisi: 1 | -1): P[] => {
  const d = (q: P) => ((q[0] - m[0]) * n[0] + (q[1] - m[1]) * n[1]) * sisi;
  const o: P[] = [];
  poly.forEach((a, i) => {
    const b = poly[(i + 1) % poly.length];
    const da = d(a), db = d(b);
    if (da >= 0) o.push(a);
    if (da >= 0 !== db >= 0) { const f = da / (da - db); o.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]); }
  });
  return o;
};

const BAYANG = Array.from({ length: 14 }, (_, i) => 28 - i * 2);

/** Halaman yang sudut kanan bawahnya terkelupas (0..1), memperlihatkan halaman di baliknya. */
export const Kelupas: React.FC<{
  id: string; w: number; h: number; k: number; depan: React.ReactNode; belakang: React.ReactNode;
  tarik?: P; balik?: [string, string, string]; radius?: number;
}> = ({ id, w, h, k, depan, belakang, tarik = [1.32, 0.86], balik = ['#BFAF8B', '#FFF9E9', '#E4D8BD'], radius = 6 }) => {
  const kotak: P[] = [[0, 0], [w, 0], [w, h], [0, h]];
  const penuh: React.CSSProperties = { position: 'absolute', inset: 0 };
  if (k < 0.004) return <div style={{ position: 'absolute', width: w, height: h, borderRadius: radius, overflow: 'hidden' }}>{depan}</div>;
  const dx = k * w * tarik[0], dy = k * h * tarik[1];
  const pj = Math.hypot(dx, dy);
  const n: P = [dx / pj, dy / pj];
  const m: P = [w - dx / 2, h - dy / 2];
  const sisa = klip(kotak, m, n, -1);
  const buka = klip(kotak, m, n, 1);
  const flap = buka.map((q): P => { const s = 2 * ((q[0] - m[0]) * n[0] + (q[1] - m[1]) * n[1]); return [q[0] - s * n[0], q[1] - s * n[1]]; });
  const L = pj / 2;
  return (
    <div style={{ position: 'absolute', width: w, height: h }}>
      <div style={{ ...penuh, borderRadius: radius, overflow: 'hidden' }}>{belakang}</div>
      <svg width={w} height={h} style={{ ...penuh, overflow: 'visible' }}>
        <defs>
          <linearGradient id={`${id}-b`} gradientUnits="userSpaceOnUse" x1={m[0]} y1={m[1]} x2={m[0] + n[0] * L * 0.62} y2={m[1] + n[1] * L * 0.62}>
            <stop offset="0" stopColor="#2A1D08" stopOpacity="0.62" /><stop offset="0.4" stopColor="#2A1D08" stopOpacity="0.2" /><stop offset="1" stopColor="#2A1D08" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={jalur(buka, true)} fill={`url(#${id}-b)`} />
      </svg>
      <div style={{ ...penuh, clipPath: `polygon(${sisa.map((q) => `${q[0].toFixed(1)}px ${q[1].toFixed(1)}px`).join(',')})`, borderRadius: radius, overflow: 'hidden' }}>{depan}</div>
      <svg width={w} height={h} style={{ ...penuh, overflow: 'visible' }}>
        <defs>
          <linearGradient id={`${id}-f`} gradientUnits="userSpaceOnUse" x1={m[0]} y1={m[1]} x2={m[0] - n[0] * L} y2={m[1] - n[1] * L}>
            <stop offset="0" stopColor={balik[0]} /><stop offset="0.13" stopColor={balik[1]} /><stop offset="0.5" stopColor={balik[2]} /><stop offset="0.86" stopColor={balik[1]} /><stop offset="1" stopColor={balik[2]} />
          </linearGradient>
        </defs>
        {/* bayangan lembut: banyak lapis tipis, supaya tidak terlihat berjenjang */}
        {BAYANG.map((s) => (
          <path key={s} d={jalur(flap, true)} fill="#1A1206" stroke="#1A1206" strokeWidth={s} strokeLinejoin="round" opacity={0.021} transform={`translate(${(-s * 0.3).toFixed(2)} ${(s * 0.35).toFixed(2)})`} />
        ))}
        <path d={jalur(flap, true)} fill={`url(#${id}-f)`} />
      </svg>
    </div>
  );
};
