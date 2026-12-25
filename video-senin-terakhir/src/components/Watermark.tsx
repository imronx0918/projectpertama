import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {campur, gerak, jepit, kurva} from '../lib/anim';
import {khatam} from '../lib/bentuk';
import {useDetik} from '../lib/waktu';
import {alfa} from '../lib/warna';
import {KURSOR} from '../scenes/S6Penutup';
import {terangWatermark} from '../suasana';
import {FONT, LEBAR, TINGGI, W} from '../theme';
import {CUE, OUTRO, WATERMARK as WM} from '../timeline';
import {Riak} from './Titik';

const RASIO = 259 / 759; // rasio asli file logo

/**
 * Satu-satunya tempat logo ZARS dirender. Selama Babak 1–6 ia menjadi watermark; saat outro
 * elemen yang SAMA membesar ke tengah, dan bidang lembut di belakangnya mekar jadi latar penuh.
 * Karena elemennya satu, tidak mungkin ada dua logo sekaligus.
 */
export const Watermark: React.FC = () => {
  const t = useDetik();
  const p = gerak(t, CUE.outro, CUE.outro + OUTRO.durasiMorph, 0, 1, kurva.halus);
  const terang = jepit((terangWatermark(t) - 0.1) / 0.32);

  const h0 = WM.lebar * RASIO;
  const lebar = campur(WM.lebar, OUTRO.lebarLogo, p);
  const tinggi = lebar * RASIO;
  const x = campur(WM.x, (LEBAR - OUTRO.lebarLogo) / 2, p);
  const y = campur(WM.y, OUTRO.yTengah - (OUTRO.lebarLogo * RASIO) / 2, p);

  // bidang kontras: tak terlihat di latar gelap, emerald lembut di latar terang, latar penuh saat outro
  const pad = 17;
  const bx = campur(WM.x - pad - 2, 0, p);
  const by = campur(WM.y - pad + 2, 0, p);
  const bw = campur(WM.lebar + (pad + 2) * 2, LEBAR, p);
  const bh = campur(h0 + (pad - 2) * 2, TINGGI, p);
  const bidang = campur(terang * WM.bidangMaks, 1, jepit(p * 3.2));
  const opasitas = campur(campur(WM.opasitasGelap, Math.min(1, WM.opasitasTerang + 0.2), terang), 1, jepit(p * 1.6));

  const td = CUE.outro + OUTRO.durasiMorph;
  const napas = 1 + 0.008 * Math.sin((t - td) * 1.5) * p;
  return (
    <AbsoluteFill>
      <div
        style={{
          position: 'absolute', left: bx, top: by, width: bw, height: bh, borderRadius: campur(18, 0, p) + 84 * Math.sin(Math.PI * p), opacity: bidang,
          background: p > 0
            ? `radial-gradient(circle at 50% ${campur(50, (OUTRO.yTengah / TINGGI) * 100, p)}%, #13604F 0%, ${W.emerald} 38%, ${W.emeraldPekat} 78%, #05241F 100%)`
            : W.emerald,
        }}
      />
      {p > 0 ? <LatarOutro t={t} p={p} /> : null}
      <Img
        data-qa="LOGO"
        src={staticFile('zars-logo.png')}
        style={{
          position: 'absolute', left: x, top: y, width: lebar, height: tinggi, opacity: opasitas,
          transform: `scale(${napas})`,
          filter: terang < 0.99 && p === 0 ? `drop-shadow(0 1px 5px rgba(0,12,10,${0.4 * (1 - terang)}))` : undefined,
        }}
      />
      {t > td - 0.35 ? <Domain t={t} mulai={td - 0.3} /> : null}
      {t >= CUE.outro ? <TitikTerakhir t={t} /> : null}
    </AbsoluteFill>
  );
};

const LatarOutro: React.FC<{t: number; p: number}> = ({t, p}) => {
  const y = OUTRO.yTengah;
  const g = gerak(t, CUE.outro + 0.55, CUE.outro + 2.4, 0, 1, kurva.keluar);
  return (
    <AbsoluteFill style={{opacity: jepit((p - 0.35) / 0.5)}}>
      <div style={{position: 'absolute', inset: 0, background: `radial-gradient(ellipse 560px 420px at 540px ${y}px, ${alfa('#FFE2A0', 0.13)}, ${alfa('#FFE2A0', 0)} 75%)`}} />
      <svg width={LEBAR} height={TINGGI} style={{position: 'absolute'}}>
        <defs>
          <pattern id="kisiOutro" width={120} height={120} patternUnits="userSpaceOnUse">
            <path d={khatam(60, 60, 60, 0.765)} fill="none" stroke={W.emasTerang} strokeWidth={1.4} />
          </pattern>
          <radialGradient id="kisiPudar" cx={540} cy={y} r={980} gradientUnits="userSpaceOnUse">
            <stop offset="0.32" stopColor="white" stopOpacity={0} /><stop offset="0.7" stopColor="white" stopOpacity={0.9} /><stop offset="1" stopColor="white" stopOpacity={0.25} />
          </radialGradient>
          <mask id="kisiTopeng"><rect width={LEBAR} height={TINGGI} fill="url(#kisiPudar)" /></mask>
        </defs>
        <g mask="url(#kisiTopeng)" opacity={0.1 * g}><rect width={LEBAR} height={TINGGI} fill="url(#kisiOutro)" /></g>
        {[486, 560].map((r, i) => (
          <path key={r} d={khatam(540, y + 30, r * (0.9 + 0.1 * g), 0.765, (i ? -1 : 1) * (t - CUE.outro) * 0.018)} fill="none" stroke={W.emas} strokeWidth={1.8} opacity={(0.3 - i * 0.13) * g} />
        ))}
      </svg>
    </AbsoluteFill>
  );
};

/** zars.my.id — ruang di antara "zars" dan "my.id" diisi titik emas yang menemani seluruh cerita. */
const Domain: React.FC<{t: number; mulai: number}> = ({t, mulai}) => {
  const gaya = (d: number): React.CSSProperties => {
    const o = gerak(t, mulai + d, mulai + d + 0.55);
    return {position: 'absolute', top: 0, opacity: o, transform: `translateY(${(1 - o) * 22}px)`};
  };
  return (
    <div style={{position: 'absolute', left: 0, width: LEBAR, top: OUTRO.yDomain, fontFamily: FONT.sans, fontWeight: 600, fontSize: 62, lineHeight: 1.2, letterSpacing: '0.035em', color: W.krem, whiteSpace: 'nowrap'}}>
      <span data-qa="DOMAIN zars" style={{...gaya(0.1), right: LEBAR - OUTRO.titik.x + 10}}>zars</span>
      <span data-qa="DOMAIN my.id" style={{...gaya(0.24), left: OUTRO.titik.x + 13}}>my.id</span>
    </div>
  );
};

/** Kursor komentar menyusut jadi titik, lalu bergeser ke tempatnya di nama domain. */
const TitikTerakhir: React.FC<{t: number}> = ({t}) => {
  const bulat = gerak(t, CUE.outro, CUE.outro + 0.24, 0, 1, kurva.halus);
  const jalan = gerak(t, CUE.outro + 0.16, CUE.outro + 1.12, 0, 1, kurva.halus);
  const r = campur(15, 6.5, jalan);
  const w = campur(KURSOR.lebar, r * 2, bulat);
  const h = campur(KURSOR.tinggi, r * 2, bulat);
  const x = campur(KURSOR.x, OUTRO.titik.x, jalan);
  const y = campur(KURSOR.y, OUTRO.titik.y, jalan) - Math.sin(Math.PI * jalan) * 46;
  return (
    <>
      <Riak x={OUTRO.titik.x} y={OUTRO.titik.y} p={gerak(t, CUE.outro + 1.08, CUE.outro + 2.2)} maks={190} warna={W.emas} tebal={3} />
      <div style={{position: 'absolute', left: x - w / 2, top: y - h / 2, width: w, height: h, borderRadius: 40, background: W.emas, boxShadow: `0 0 ${campur(30, 20, jalan)}px ${campur(9, 4, jalan)}px ${alfa(W.emas, 0.5)}`}} />
    </>
  );
};
