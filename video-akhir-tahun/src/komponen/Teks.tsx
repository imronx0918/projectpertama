import React from 'react';
import { AMAN, DAHULU, LEBAR, TEKS, type TeksLayar } from '../timeline';
import { E, HALUS, jepit, lerp, pegas, prog } from '../lib/gerak';
import { CX } from '../lib/pose';
import { F, terang, warnaAksen, warnaTeks } from '../lib/tema';
import { useT } from '../lib/waktu';

type Gaya = 'biasa' | 'aksen' | 'angka';
type Token = { teks: string; gaya: Gaya; mulai: number; selesai: number; rapat: boolean };

/** Ubah string `tata` jadi baris-baris token yang menempel ke timestamp kata lisan. */
const urai = (x: TeksLayar): Token[][] => {
  const [a, b] = x.rentang ?? [0, x.kalimat.kata.length - 1];
  const lisan = x.kalimat.kata.slice(a, b + 1);
  let i = 0;
  let gaya: Gaya = 'biasa';
  const baris = x.tata.split('|').map((br) =>
    br.split(' ').flatMap((kt) =>
      kt.split('_').map((bagian, bi): Token => {
        let s = bagian;
        if (s.startsWith('*')) { gaya = 'aksen'; s = s.slice(1); }
        if (s.startsWith('#')) { gaya = 'angka'; s = s.slice(1); }
        const g = gaya;
        if (s.endsWith('*') || s.endsWith('#')) { gaya = 'biasa'; s = s.slice(0, -1); }
        let n = 1;
        const m = s.match(/^\{(.+)=(\d+)\}$/);
        if (m) { s = m[1]; n = Number(m[2]); }
        const k0 = lisan[i];
        const k1 = lisan[i + n - 1];
        if (!k0 || !k1) throw new Error(`Tata teks "${x.id}" tidak cocok dengan jumlah kata`);
        i += n;
        return { teks: s, gaya: g, mulai: k0.mulai, selesai: k1.selesai, rapat: bi > 0 };
      }),
    ),
  );
  if (i !== lisan.length) throw new Error(`Tata teks "${x.id}": ${i} kata tampil, ${lisan.length} kata lisan`);
  return baris;
};

const SIAP = TEKS.map((x) => ({ x, baris: urai(x) }));

const Blok: React.FC<{ x: TeksLayar; baris: Token[][] }> = ({ x, baris }) => {
  const t = useT();
  const tengah = x.rata === 'tengah';
  const masuk = baris[0][0].mulai;
  if (t < (x.sejakAwal ? -1 : masuk - DAHULU - 0.05) || t > x.keluar + 0.34) return null;
  const g = terang(t);
  const krem = warnaTeks(t);
  const emas = warnaAksen(t);
  const bayang = g < 0.5 ? '0 2px 34px rgba(4,10,9,0.55)' : '0 0 40px rgba(255,253,244,0.75)';
  const apung = -5 * prog(t, masuk, x.keluar, E.lin);
  return (
    <div
      style={{
        position: 'absolute', top: x.y,
        left: tengah ? CX - (LEBAR - AMAN.kiri - AMAN.kanan) / 2 : 92, width: LEBAR - AMAN.kiri - AMAN.kanan - (tengah ? 0 : 12),
        display: 'flex', flexDirection: 'column', alignItems: tengah ? 'center' : 'flex-start',
        transform: `translateY(${apung.toFixed(3)}px) ${HALUS}`,
      }}
    >
      {baris.map((br, bi) => {
        const out = prog(t, x.keluar + bi * 0.035, x.keluar + 0.24 + bi * 0.035, E.in);
        const besar = br.some((k) => k.gaya !== 'biasa');
        return (
          <div
            key={bi}
            data-teks={x.id}
            style={{
              display: 'flex', alignItems: 'baseline', whiteSpace: 'nowrap',
              lineHeight: 1, height: x.ukuran * (besar ? 1.24 : 1.16), color: krem, textShadow: bayang,
              opacity: 1 - out, transform: `translateY(${(-26 * out).toFixed(2)}px)`, filter: out > 0.01 ? `blur(${(9 * out).toFixed(2)}px)` : undefined,
            }}
          >
            {br.map((k, ki) => {
              const dt = t - (k.mulai - DAHULU);
              const m = x.sejakAwal ? 1 : prog(dt, 0, 0.3, E.out);
              const naik = x.sejakAwal ? 1 : pegas(dt, 2.1, 0.72);
              // hook: kata sudah terlihat sejak frame 0, lalu menyala saat diucapkan
              const nyala = x.sejakAwal ? prog(dt, 0, 0.16, E.out) : 1;
              const hangat = jepit(1 - (t - k.selesai) / 0.5) * prog(dt, 0, 0.12, E.lin);
              const aks = k.gaya === 'aksen';
              const ang = k.gaya === 'angka';
              const uk = x.ukuran * (aks ? 1.36 : ang ? 1.5 : 1);
              return (
                <span
                  key={ki}
                  style={{
                    display: 'inline-block', marginLeft: ki === 0 || k.rapat ? 0 : x.ukuran * 0.25,
                    fontFamily: aks ? F.serif : F.sans, fontStyle: aks ? 'italic' : 'normal',
                    fontWeight: aks ? 400 : ang ? 800 : 700, fontSize: uk,
                    letterSpacing: aks ? '-0.012em' : '-0.028em', fontVariantNumeric: 'tabular-nums',
                    color: aks || ang ? emas : undefined,
                    opacity: m * lerp(0.8, 1, nyala),
                    transform: `translateY(${((1 - naik) * 34).toFixed(2)}px) scale(${lerp(0.96, 1, m).toFixed(4)})`,
                    transformOrigin: '0% 80%',
                    filter: m < 0.98 ? `blur(${((1 - m) * 11).toFixed(2)}px)` : undefined,
                    textShadow: hangat > 0.02 && (aks || ang) && g < 0.5 ? `0 0 ${(38 * hangat).toFixed(0)}px rgba(244,205,130,${(0.55 * hangat).toFixed(3)}), ${bayang}` : undefined,
                  }}
                >
                  {k.teks}
                </span>
              );
            })}
          </div>
        );
      })}
    </div>
  );
};

/** Semua teks narasi: tiap kata muncul tepat saat diucapkan. */
export const TeksNarasi: React.FC = () => (
  <>
    {SIAP.map(({ x, baris }) => (
      <Blok key={x.id} x={x} baris={baris} />
    ))}
  </>
);
