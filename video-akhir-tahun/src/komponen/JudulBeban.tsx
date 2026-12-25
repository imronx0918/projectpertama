import React from 'react';
import { JUDUL } from '../timeline';
import { E, lerp, pegas, prog } from '../lib/gerak';
import { F, W } from '../lib/tema';
import { useT } from '../lib/waktu';

/** Angka 1/2/3 besar saat "Pertama… / Kedua… / Ketiga…", lalu mengecil jadi penanda babak. */
export const JudulBeban: React.FC = () => {
  const t = useT();
  return (
    <>
      {JUDUL.map((j) => {
        if (t < j.masuk || t > j.keluar + 0.4) return null;
        const p = pegas(t - j.masuk, 1.7, 0.62);
        const c = prog(t, j.jadiPenanda, j.jadiPenanda + 0.5, E.inOut);
        const o = prog(t, j.keluar, j.keluar + 0.3, E.in);
        const s = lerp(1, 0.158, c);
        const label = prog(t, j.jadiPenanda + 0.36, j.jadiPenanda + 0.8, E.out);
        const kata = prog(t, j.masuk + 0.04, j.masuk + 0.4, E.out) * (1 - prog(t, j.jadiPenanda - 0.02, j.jadiPenanda + 0.2, E.in));
        return (
          <div key={j.nomor} style={{ opacity: 1 - o, transform: `translateY(${-20 * o}px)` }}>
            <div data-teks={`angka-${j.nomor}`} style={{ position: 'absolute', left: lerp(92, 94, c), top: lerp(214, 187, c), width: 200, height: 330, transformOrigin: '0 0', transform: `scale(${s})` }}>
              <div style={{ fontFamily: F.serif, fontSize: 420, lineHeight: '330px', color: W.emas, opacity: prog(t, j.masuk, j.masuk + 0.22, E.out), transform: `translateY(${(1 - p) * 90}px)`, textShadow: `0 0 ${lerp(70, 0, c)}px rgba(244,205,130,.38)` }}>{j.nomor}</div>
            </div>
            {kata > 0.01 && (
              <div data-teks={`judul-${j.nomor}`} style={{ position: 'absolute', left: 292, top: 388, fontFamily: F.serif, fontStyle: 'italic', fontSize: 138, lineHeight: '150px', whiteSpace: 'nowrap', color: W.krem, letterSpacing: '-0.015em', opacity: kata, filter: kata < 0.98 ? `blur(${(1 - kata) * 10}px)` : undefined, transform: `translateX(${(1 - p) * -30}px)`, textShadow: '0 4px 40px rgba(4,10,9,.6)' }}>{j.kata}</div>
            )}
            {label > 0.01 && (
              <div data-teks={`penanda-${j.nomor}`} style={{ position: 'absolute', left: 138, top: 192, display: 'flex', alignItems: 'center', gap: 16, height: 46, opacity: label, transform: `translateX(${(1 - label) * -14}px)` }}>
                <div style={{ width: 46 * label, height: 2, background: W.emas, opacity: 0.6 }} />
                <span style={{ fontFamily: F.sans, fontWeight: 600, fontSize: 38, letterSpacing: '-0.01em', wordSpacing: '0.1em', color: W.krem, opacity: 0.82, whiteSpace: 'nowrap' }}>{j.label}</span>
              </div>
            )}
          </div>
        );
      })}
    </>
  );
};
