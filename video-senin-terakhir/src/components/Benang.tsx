import React from 'react';
import {keJalur, type Garis} from '../lib/bentuk';

/** Benang: satu garis yang menjelma sepanjang cerita (kusut → cincin → ufuk → tali → jalan). */
export const Benang: React.FC<{
  garis: Garis;
  warna: string;
  tebal?: number;
  sampai?: number;
  mulai?: number;
  o?: number;
  pijar?: number;
  warnaPijar?: string;
}> = ({garis, warna, tebal = 6, sampai = 1, mulai = 0, o = 1, pijar = 0.5, warnaPijar}) => {
  const d = keJalur(garis, sampai, mulai);
  if (!d || o <= 0.003) return null;
  return (
    <svg width={1080} height={1920} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: o}}>
      {pijar > 0 ? (
        <path d={d} fill="none" stroke={warnaPijar ?? warna} strokeWidth={tebal * 3.2} strokeLinecap="round" strokeLinejoin="round" opacity={pijar * 0.55} style={{filter: `blur(${tebal * 2.2}px)`}} />
      ) : null}
      <path d={d} fill="none" stroke={warna} strokeWidth={tebal} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
};
