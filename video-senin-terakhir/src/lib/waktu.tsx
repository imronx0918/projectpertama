import React, {createContext, useContext} from 'react';
import {Sequence, useCurrentFrame} from 'remotion';
import envelope from '../data/envelope.json';
import {CUE, FPS, SAAT, TOTAL_DETIK} from '../timeline';
import {jepit} from './anim';

const Offset = createContext(0);

/** Detik global (mengacu ke awal voice-over), berlaku di dalam scene mana pun. */
export const useDetik = () => (useCurrentFrame() + useContext(Offset)) / FPS;

/** Membungkus satu babak: hanya di-mount pada rentangnya, waktu tetap global. */
export const Babak: React.FC<{
  nama: string;
  dari: number;
  sampai: number;
  children: React.ReactNode;
}> = ({nama, dari, sampai, children}) => {
  const f0 = Math.floor(dari * FPS);
  return (
    <Sequence name={nama} from={f0} durationInFrames={Math.ceil(sampai * FPS) - f0} layout="none">
      <Offset.Provider value={f0}>{children}</Offset.Provider>
    </Sequence>
  );
};

/** Energi suara narator 0..1 pada detik t (RMS per frame dari audio asli). */
export const energi = (t: number) => {
  const i = t * FPS;
  const a = Math.floor(i);
  const e = envelope as number[];
  const v = (k: number) => (k < 0 || k >= e.length ? 0 : e[k]);
  return v(a) * (1 - (i - a)) + v(a + 1) * (i - a);
};

/**
 * "Waktu dunia": ambience ikut ngebut lalu berhenti total saat narator bilang "berhenti sebentar".
 * Dipakai awan, partikel, dan bintang.
 */
const LAJU: readonly (readonly [number, number])[] = [
  [0, 1], [CUE.gasPol - 0.02, 1.2], [CUE.gasPol + 0.88, 5], [CUE.rem - 0.14, 7], [CUE.rem + 0.06, 0], [SAAT.satuHal[0] - 0.08, 0], [CUE.hening - 0.06, 0.7], [CUE.niatMuncul - 0.08, 0.1], [CUE.titikMendarat + 0.08, 1.2], [CUE.coretMulai - 0.1, 1], [TOTAL_DETIK, 1],
];
const tabel = (() => {
  const out: number[] = [0];
  for (let i = 1; i <= 84 * FPS + 60; i++) {
    const t = i / FPS;
    let v = 1;
    for (let k = 1; k < LAJU.length; k++) {
      if (t <= LAJU[k][0]) {
        const p = (t - LAJU[k - 1][0]) / (LAJU[k][0] - LAJU[k - 1][0]);
        v = LAJU[k - 1][1] + (LAJU[k][1] - LAJU[k - 1][1]) * jepit(p);
        break;
      }
    }
    out.push(out[i - 1] + v / FPS);
  }
  return out;
})();
export const waktuDunia = (t: number) => tabel[Math.round(jepit(t * FPS, 0, tabel.length - 1))];
