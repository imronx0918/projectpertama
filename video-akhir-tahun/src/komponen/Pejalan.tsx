import React from 'react';
import { lerp } from '../lib/gerak';
import { W } from '../lib/tema';

const L1 = 45, L2 = 46;
type P = [number, number];
/** Kinematika balik dua ruas: lutut selalu menekuk ke arah jalan. */
const lutut = (hx: number, hy: number, fx: number, fy: number): P => {
  const d = Math.min(L1 + L2 - 0.4, Math.hypot(fx - hx, fy - hy));
  const a = Math.atan2(fy - hy, fx - hx);
  const b = Math.acos((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d));
  return [hx + L1 * Math.cos(a - b), hy + L1 * Math.sin(a - b)];
};

/**
 * Sosok "kamu": berhoodie, tanpa wajah, netral. `langkah` = jumlah langkah (bilangan bulat = tapak menyentuh tanah).
 * (x, y) = titik tapak di tanah; tinggi asli +-190 px pada s = 1.
 */
export const Pejalan: React.FC<{
  x: number; y: number; s: number; t: number; langkah: number; gerak?: number; miring?: number; beban?: number; pagi?: boolean; opacity?: number; tengadah?: number;
}> = ({ x, y, s, t, langkah, gerak = 1, miring = 0, beban = 0, pagi = false, opacity = 1, tengadah = 0 }) => {
  const id = React.useId().replace(/:/g, '');
  const S = 26 * gerak;
  const hy = -85 + 2.4 * Math.cos(langkah * Math.PI * 2) * gerak + 5 * beban;
  const tapak = (j: number): P & { angkat?: number } => {
    const p = (((langkah + j) % 2) + 2) % 2;
    const fx = p < 1 ? lerp(S, -S, p) : lerp(-S, S, p - 1);
    const naik = p < 1 ? 0 : 15 * Math.sin(Math.PI * (p - 1)) * gerak;
    const geser = gerak < 0.4 ? (j ? 8 : -6) * (1 - gerak / 0.4) : 0;
    return [fx + geser, (fx + geser) * Math.tan(miring) - naik - 6];
  };
  const condong = lerp(2, 16, beban) + 2 * gerak + 0.8 * Math.sin(t * 1.7);
  const ay = Math.sin(langkah * Math.PI) * 16 * gerak;
  const kulit = '#DDA982';
  const jaket = pagi ? ['#5F8A77', '#2F5B4B'] : ['#9DBBA6', '#537A69'];
  const celana = pagi ? ['#2C4A40', '#223A32'] : ['#4A6158', '#33473F'];
  const sepatu = '#F1E6CF';
  const kaki = (j: number) => {
    const [fx, fy] = tapak(j);
    const h: P = [j ? -3 : 3, hy + 3];
    const [kx, ky] = lutut(h[0], h[1], fx, fy);
    const c = celana[j];
    return (
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d={`M${h[0]} ${h[1]} L${kx.toFixed(1)} ${ky.toFixed(1)} L${fx.toFixed(1)} ${(fy - 3).toFixed(1)}`} stroke={c} strokeWidth={15.5} />
        <path d={`M${(fx - 7).toFixed(1)} ${(fy + 5.5).toFixed(1)} q-3 -11 5 -13 q9 1 13 6 q8 1 8 7 z`} fill={sepatu} opacity={j ? 0.8 : 1} transform={`rotate(${((miring * 180) / Math.PI).toFixed(1)} ${fx.toFixed(1)} ${fy.toFixed(1)})`} />
      </g>
    );
  };
  const lengan = (depan: boolean) => {
    const g = depan ? 1 : -1;
    const d = beban > 0.5 ? (depan ? 'M0 -52 L15 -35 L13 -57' : 'M4 -50 L19 -38 L17 -60') : `M0 -52 L${(3 + g * ay * 0.55).toFixed(1)} -31 L${(8 + g * ay * 1.3).toFixed(1)} -13`;
    const [hx, hyy] = beban > 0.5 ? (depan ? [13, -58] : [17, -61]) : [8 + g * ay * 1.3, -12];
    return (
      <g strokeLinecap="round" strokeLinejoin="round" fill="none">
        <circle cx={hx} cy={hyy} r={5.2} fill={kulit} />
        <path d={d} stroke={depan ? jaket[0] : jaket[1]} strokeWidth={12.5} />
        {depan && <path d={d} stroke="#0A1F18" strokeOpacity={0.12} strokeWidth={12.5} transform="translate(0 2.2)" />}
      </g>
    );
  };
  return (
    <svg width={2} height={2} style={{ position: 'absolute', left: x, top: y, overflow: 'visible', opacity }}>
      <defs>
        <linearGradient id={`${id}j`} x1="1" y1="0" x2="0" y2="1"><stop offset="0" stopColor={jaket[0]} /><stop offset="1" stopColor={jaket[1]} /></linearGradient>
      </defs>
      <g transform={`scale(${s})`}>
        <ellipse cx={0} cy={2} rx={46} ry={6} fill="#020605" opacity={pagi ? 0.2 : 0.4} transform={`rotate(${(miring * 180) / Math.PI})`} />
        <g transform={`translate(0 ${hy}) rotate(${condong})`}>{lengan(false)}</g>
        {kaki(1)}
        {kaki(0)}
        <g transform={`translate(0 ${hy}) rotate(${condong})`}>
          <path d="M-19 5 C-25 -14 -25 -44 -15 -59 C-9 -67 5 -69 12 -61 C20 -49 22 -21 20 5 C9 10 -9 10 -19 5Z" fill={`url(#${id}j)`} />
          <path d="M-20 -1 C-8 4 9 4 20 -1 L20 5 C9 10 -9 10 -19 5Z" fill="#0A1F18" opacity={0.2} />
          <g transform={`rotate(${(-13 * tengadah - condong * 0.35).toFixed(2)} 0 -64)`}>
            <path d="M8 -98 C18 -99 24 -91 23 -83 C24 -80 25 -78 23 -76 C22 -69 16 -66 9 -67Z" fill={kulit} />
            <path d="M-15 -59 C-25 -70 -25 -99 -3 -106 C9 -109 19 -104 20 -97 C12 -96 10 -90 10 -82 C10 -73 13 -67 17 -62 C9 -53 -6 -52 -15 -59Z" fill={`url(#${id}j)`} />
            <path d="M-3 -106 C9 -109 19 -104 20 -97 C12 -96 10 -90 10 -82 C10 -73 13 -67 17 -62" fill="none" stroke="#FFF3D3" strokeOpacity={pagi ? 0.5 : 0.75} strokeWidth={2} />
          </g>
          <path d="M12 -61 C20 -49 22 -21 20 5" fill="none" stroke="#FFF3D3" strokeOpacity={pagi ? 0.4 : 0.6} strokeWidth={2} />
          {beban > 0.5 && <path d="M-34 -58 C-22 -72 -6 -70 13 -57 M-30 -20 C-18 -14 0 -18 13 -57" fill="none" stroke={W.emas} strokeWidth={3} strokeLinecap="round" />}
          {lengan(true)}
        </g>
      </g>
    </svg>
  );
};
/** Titik punggung tempat batu dipanggul (relatif ke tapak, s = 1). */
export const PUNGGUNG: [number, number] = [-33, -131];
