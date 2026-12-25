import React from 'react';
import {FONT} from '../theme';
import {DAHULU, type Kata} from '../timeline';
import {denyut, gerak, jepit, kurva, pegas} from '../lib/anim';
import {useDetik} from '../lib/waktu';

/** Gerak tambahan per kata (dipanggil dengan detik global, detik kata, indeks). */
export type Tingkah = (t: number, at: number, i: number) => React.CSSProperties | undefined;

/** Kata yang diperbesar tetap mendapat ruang baris yang cukup (tidak menabrak baris tetangga). */
const tinggiBaris = (skala: number, dasar: number, rapat: number) => Math.max(dasar / skala, rapat);

type Props = {
  kata: readonly Kata[];
  /** jumlah kata per baris, mis. [2, 1, 2] */
  baris: readonly number[];
  y: number;
  x?: number;
  w?: number;
  rata?: 'left' | 'center' | 'right';
  ukuran: number;
  /** pengali ukuran untuk kata bergaya "aksen" (serif miring) dan "kuat" */
  skalaAksen?: number;
  skalaKuat?: number;
  warna: string;
  warnaAksen: string;
  warnaKuat?: string;
  /** blok kata berikutnya: blok ini selesai memudar tepat sebelum kata pertamanya muncul */
  sebelum?: readonly Kata[];
  /** atau: detik mulai menghilang, bila tidak langsung digantikan teks lain */
  keluar?: number;
  durasiKeluar?: number;
  jarakBaris?: number;
  /** tinggi baris minimum untuk kata yang diperbesar (naikkan bila dua kata besar bertumpuk) */
  rapat?: number;
  tebal?: number;
  /** 'naik' = halus dari bawah, 'hentak' = cepat & besar, 'hanyut' = pelan mengambang */
  masuk?: 'naik' | 'hentak' | 'hanyut';
  tingkah?: Tingkah;
  /** opasitas kata sebelum diucapkan (untuk hook yang harus terbaca dari frame 0) */
  bayang?: number;
  bayanganTeks?: string;
  id?: string;
};

/** Tipografi kinetik: tiap kata muncul tepat saat diucapkan narator. */
export const Kinetik: React.FC<Props> = ({
  kata, baris, y, x = 130, w = 820, rata = 'left', ukuran, skalaAksen = 1.3, skalaKuat = 1, warna, warnaAksen, warnaKuat,
  sebelum, keluar, durasiKeluar = 0.32, jarakBaris = 1.08, rapat = 0.84, tebal = 700, masuk = 'naik', tingkah, bayang = 0, bayanganTeks, id,
}) => {
  const t = useDetik();
  const pergi = keluar ?? (sebelum ? sebelum[0][1] - DAHULU - durasiKeluar : undefined);
  const pk = pergi === undefined ? 0 : gerak(t, pergi, pergi + durasiKeluar, 0, 1, kurva.masuk);
  if (pk >= 1) return null;
  let n = 0;
  const baris_ = baris.map((jml) => kata.slice(n, (n += jml)).map((k, i) => ({k, i: n - jml + i})));
  return (
    <div
      data-qa={id ?? kata.map((k) => k[0]).join(' ').slice(0, 26)}
      style={{
        position: 'absolute', left: x, top: y, width: w, textAlign: rata,
        fontFamily: FONT.sans, fontWeight: tebal, fontSize: ukuran, lineHeight: jarakBaris, letterSpacing: '-0.035em', color: warna,
        opacity: 1 - pk, transform: `translateY(${-pk * 34}px)`, filter: pk > 0 ? `blur(${pk * 12}px)` : undefined,
        textShadow: bayanganTeks,
      }}
    >
      {baris_.map((b, bi) => (
        <div key={bi} style={{display: 'flex', alignItems: 'baseline', justifyContent: rata === 'center' ? 'center' : rata === 'right' ? 'flex-end' : 'flex-start', gap: '0.25em', whiteSpace: 'nowrap'}}>
          {b.map(({k, i}) => {
            const [teks, at, gaya] = k;
            const s = at - DAHULU;
            const p = masuk === 'hentak' ? pegas(t, s, 420, 26) : masuk === 'hanyut' ? gerak(t, s, s + 0.9) : pegas(t, s, 210, 22);
            const o = jepit((t - s) / (masuk === 'hanyut' ? 0.35 : 0.12));
            const terucap = jepit((t - s) / 0.16);
            const aksen = gaya === 'aksen';
            const arab = teks === 'ﷺ';
            const blur = (1 - jepit((t - s) / (masuk === 'hanyut' ? 0.5 : 0.2))) * (bayang ? 0 : masuk === 'hentak' ? 7 : 10);
            const dy = bayang ? 0 : (1 - p) * (masuk === 'hentak' ? 0 : 0.42);
            const sk = bayang ? 1 + 0.045 * denyut(t, s, 0.08, 0.15) : masuk === 'hentak' ? 1 + (1 - p) * 0.32 : 1;
            const ekstra = tingkah?.(t, at, i);
            return (
              <span
                key={i}
                data-kata=""
                style={{
                  display: 'inline-block', whiteSpace: 'pre',
                  opacity: bayang ? bayang + (1 - bayang) * terucap : o,
                  filter: blur > 0.2 ? `blur(${blur}px)` : undefined,
                  transform: `translateY(${dy}em) scale(${sk})`,
                  transformOrigin: rata === 'center' ? '50% 70%' : '0% 70%',
                  ...(aksen
                    ? {
                        fontFamily: FONT.aksen, fontStyle: 'italic', fontWeight: 420 + 180 * jepit(p), letterSpacing: '-0.03em',
                        fontSize: `${skalaAksen}em`, lineHeight: tinggiBaris(skalaAksen, jarakBaris, rapat), color: warnaAksen,
                        fontVariationSettings: `"SOFT" 60, "WONK" 1, "opsz" 144`, paddingRight: '0.04em',
                      }
                    : gaya === 'kuat'
                      ? {fontWeight: 800, fontSize: `${skalaKuat}em`, lineHeight: tinggiBaris(skalaKuat, jarakBaris, rapat), color: warnaKuat ?? warna}
                      : arab
                        ? {fontFamily: FONT.salawat, fontWeight: 400, letterSpacing: 0, lineHeight: 0.6, fontSize: '1.12em'}
                        : null),
                  ...ekstra,
                }}
              >
                {teks}
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};
