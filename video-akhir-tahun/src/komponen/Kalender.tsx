import React from 'react';
import { staticFile } from 'remotion';
import { CUE, DAHULU, K } from '../timeline';
import { susunAngka } from '../lib/angka';
import { KAL, kelupas, sudutTali, taliY } from '../lib/dunia';
import { E, getar, lerp, pegas, prog } from '../lib/gerak';
import { F, W } from '../lib/tema';
import { useT } from '../lib/waktu';
import { Kelupas } from './Kelupas';

const HARI = [['27', 'Minggu'], ['28', 'Senin'], ['29', 'Selasa'], ['30', 'Rabu'], ['31', 'Kamis']];
const kertas = (warna: string): React.CSSProperties => ({
  position: 'absolute', inset: 0, background: `url(${staticFile('tekstur/kertas.png')}) center/460px, linear-gradient(172deg, #FAF3E3 0%, ${warna} 62%, #E2D5B8 100%)`,
});

const HalamanHari: React.FC<{ tgl: string; hari: string }> = ({ tgl, hari }) => {
  const merah = hari === 'Minggu';
  return (
    <div style={{ ...kertas(W.kertas), color: W.tinta, fontFamily: F.sans, borderRadius: 4, overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 20, right: 20, top: 40, display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', fontSize: 14.6, fontWeight: 800, letterSpacing: '0.09em' }}>
        <span>DESEMBER 2026</span>
        <span style={{ fontFamily: F.serif, fontStyle: 'italic', fontWeight: 400, fontSize: 18, letterSpacing: 0, color: W.tintaLembut }}>Rajab 1448 H</span>
      </div>
      <div style={{ position: 'absolute', left: 20, right: 20, top: 66, height: 1.4, background: W.tinta, opacity: 0.28 }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 66, textAlign: 'center', fontSize: 188, fontWeight: 800, letterSpacing: '-0.055em', lineHeight: '194px', color: merah ? W.bata : W.tinta, fontVariantNumeric: 'tabular-nums' }}>{tgl}</div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 252, textAlign: 'center', fontFamily: F.serif, fontStyle: 'italic', fontSize: 50, lineHeight: '56px', color: merah ? W.bata : W.tinta }}>{hari}</div>
    </div>
  );
};

/** Halaman tahun. Angka 2-0-2-6 muncul satu per satu saat narator menyebutnya. */
export const HalamanTahun: React.FC<{ tahun: '2026' | '2027'; t: number; polos?: boolean }> = ({ tahun, t, polos }) => {
  const lama = tahun === '2026';
  const tua = lama ? W.tinta : W.emasTua;
  const { posisi } = susunAngka(tahun, 110, 5.8);
  const m = (a: number) => (polos || !lama ? 1 : prog(t, a - DAHULU, a + 0.2, E.out));
  const selesai = polos ? 1 : prog(t, CUE.selesai - DAHULU, CUE.selesai + 0.5, E.inOut);
  return (
    <div style={{ ...(lama ? kertas(W.kertas) : { position: 'absolute', inset: 0, background: 'linear-gradient(160deg, #FFFDF4 0%, #FFF3D2 55%, #FBDFA0 100%)' }), color: tua, fontFamily: F.sans }}>
      <div style={{ position: 'absolute', left: 26, top: 44, fontFamily: F.serif, fontStyle: 'italic', fontSize: 47, lineHeight: '54px', opacity: m(K.k01.kata[3].mulai), color: lama ? W.tintaLembut : W.emasTua }}>tahun</div>
      <div style={{ position: 'absolute', left: 26, top: 94 }}>
        {tahun.split('').map((d, i) => {
          const a = CUE.digit2026[i];
          const p = polos || !lama ? 1 : pegas(t - a + DAHULU, 2.6, 0.5);
          return <span key={i} style={{ position: 'absolute', left: posisi[i], top: 0, fontSize: 110, fontWeight: 800, lineHeight: '124px', opacity: m(a), transform: `translateY(${(1 - p) * 34}px) scale(${lerp(0.82, 1, p)})` }}>{d}</span>;
        })}
      </div>
      {lama && (
        <>
          <svg width={KAL.w} height={40} style={{ position: 'absolute', left: 0, top: 214, overflow: 'visible' }}>
            <path d="M26 14 C 90 4, 162 22, 280 8" fill="none" stroke={W.emasBenangTerang} strokeWidth={4.4} strokeLinecap="round" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - selesai} opacity={selesai > 0.01 ? 1 : 0} />
          </svg>
          <div style={{ position: 'absolute', left: 28, top: 236, fontFamily: F.serif, fontStyle: 'italic', fontSize: 58, lineHeight: '62px', color: W.bata, opacity: polos ? 1 : prog(t, CUE.selesai - DAHULU, CUE.selesai + 0.22, E.out), transform: `translateY(${(1 - selesai) * 14}px)` }}>selesai.</div>
        </>
      )}
      {!lama && <div style={{ position: 'absolute', right: 28, top: 236, fontFamily: F.serif, fontStyle: 'italic', fontSize: 58, lineHeight: '62px' }}>baru</div>}
    </div>
  );
};

/** Kalender sobek yang tergantung di benang emas (koordinat dunia). */
export const Kalender: React.FC = () => {
  const t = useT();
  const yT = taliY(515, t);
  const k = kelupas(t);
  const goyang =
    0.012 * Math.sin(t * 1.15) + 0.5 * sudutTali(515, t) + 0.02 * CUE.sobek.reduce((s, c, i) => s + getar(t - c, 1.6, 0.2) * (i % 2 ? 1 : -1), 0) +
    0.03 * CUE.tarikHalaman.reduce((s, c, i) => s + getar(t - c, 2.2, 0.2) * (i % 2 ? 1 : -1), 0) + 0.05 * getar(t - CUE.hentak, 1.3, 0.14);
  const x0 = 515 - KAL.w / 2;
  return (
    <div data-fokus="kalender" style={{ position: 'absolute', left: x0, top: yT + KAL.jarak, width: KAL.w, height: KAL.h, transformOrigin: `50% -${KAL.jarak}px`, transform: `rotate(${goyang.toFixed(5)}rad)` }}>
      <svg width={KAL.w} height={40} style={{ position: 'absolute', left: 0, top: -KAL.jarak, overflow: 'visible' }}>
        <path d={`M ${KAL.w / 2 - 78} ${KAL.jarak + 6} L ${KAL.w / 2} 0 L ${KAL.w / 2 + 78} ${KAL.jarak + 6}`} fill="none" stroke={W.emas} strokeWidth={2.6} strokeLinejoin="round" />
        <circle cx={KAL.w / 2} cy={0} r={5} fill={W.emasTerang} />
      </svg>
      <div style={{ position: 'absolute', inset: 0, borderRadius: 6, boxShadow: '0 2px 0 #D8CAA9, 0 4px 0 #C9B992, 0 6px 0 #B4A47C, 0 34px 60px rgba(0,0,0,0.5), 0 10px 20px rgba(0,0,0,0.35)' }} />
      <Kelupas id="kal" w={KAL.w} h={KAL.h} k={k} depan={<HalamanTahun tahun="2026" t={t} polos={t > 5} />} belakang={<HalamanTahun tahun="2027" t={t} />} />
      {t < CUE.sobek[4] + 0.9 &&
        HARI.map(([tgl, hari], i) => {
          const a = CUE.sobek[i];
          if (t > a + 0.85 || (i > 0 && t < CUE.sobek[i - 1] - 0.03)) return null;
          const dt = Math.max(0, t - a);
          const arah = i % 2 ? -1 : 1;
          const angkat = prog(dt, 0, 0.13, E.out);
          const f = Math.max(0, dt - 0.07);
          return (
            <div
              key={tgl}
              style={{
                position: 'absolute', inset: 0, zIndex: 10 - i, transformOrigin: '50% 4%',
                transform: `perspective(1000px) translate3d(${arah * (90 * f + 330 * f * f)}px, ${-60 * f + 1650 * f * f}px, ${460 * f}px) rotateX(${-34 * angkat - 150 * f}deg) rotateZ(${arah * (34 * f + 60 * f * f)}deg) rotateY(${arah * 60 * f}deg)`,
                filter: f > 0.18 ? `blur(${Math.min(5, (f - 0.18) * 12).toFixed(1)}px)` : undefined,
                boxShadow: dt > 0 ? '0 20px 40px rgba(0,0,0,0.35)' : undefined, borderRadius: 4,
              }}
            >
              <HalamanHari tgl={tgl} hari={hari} />
              <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(180deg, rgba(30,20,5,${0.05 * angkat}) 0%, rgba(30,20,5,${0.32 * angkat}) 100%)` }} />
            </div>
          );
        })}
      <div style={{ position: 'absolute', left: -5, right: -5, top: -5, height: 30, zIndex: 20, borderRadius: 6, background: 'linear-gradient(180deg, #2E6250 0%, #1D4538 55%, #153328 100%)', boxShadow: '0 4px 9px rgba(0,0,0,0.32), inset 0 1.2px 0 rgba(255,255,255,0.22)' }}>
        {[82, KAL.w - 72].map((x) => (
          <div key={x} style={{ position: 'absolute', left: x - 6, top: 9, width: 12, height: 12, borderRadius: 9, background: '#0C1B16', boxShadow: 'inset 0 2px 3px rgba(0,0,0,.6), 0 1px 0 rgba(255,255,255,.18)' }} />
        ))}
      </div>
    </div>
  );
};
