import React, { useLayoutEffect, useRef } from 'react';
import { CUE, LEBAR, TINGGI } from '../timeline';
import { acak, acakAntara, jepit, lerp } from '../lib/gerak';
import { terang } from '../lib/tema';
import { useSuara, useT } from '../lib/waktu';

/** Waktu debu melambat saat halaman tertahan: seolah dunia menahan napas. */
const waktuDebu = (t: number) => {
  const a = 6.35;
  const b = CUE.hentak;
  return t < a ? t : t < b ? a + (t - a) * 0.1 : t - (b - a) * 0.9;
};

/** Debu cahaya berlapis kedalaman (jauh kecil-tajam, dekat besar-buram). */
export const Debu: React.FC<{ depan?: boolean }> = ({ depan = false }) => {
  const t = useT();
  const suara = useSuara();
  const ref = useRef<HTMLCanvasElement>(null);
  useLayoutEffect(() => {
    const c = ref.current?.getContext('2d');
    if (!c) return;
    c.clearRect(0, 0, LEBAR, TINGGI);
    const g = terang(t);
    const td = waktuDebu(t);
    const n = depan ? 9 : 58;
    for (let i = 0; i < n; i++) {
      const s = i + (depan ? 500 : 0);
      const d = acak(s * 3.1);
      const naik = depan ? acakAntara(s * 1.7, 26, 60) : lerp(7, 26, d);
      const tinggi = TINGGI + 240;
      const y = (((acak(s * 5.3) * tinggi - td * naik) % tinggi) + tinggi) % tinggi - 120;
      const x = acak(s * 7.7) * LEBAR + Math.sin(td * lerp(0.25, 0.6, d) + s) * lerp(14, 46, d);
      const kedip = 0.55 + 0.45 * Math.sin(td * acakAntara(s, 0.6, 1.7) + s * 2.4);
      const r = depan ? acakAntara(s * 2.2, 26, 62) : lerp(1.1, 3.3, d * d);
      const a = jepit((depan ? 0.055 : lerp(0.2, 0.72, d)) * kedip * (1 + 0.35 * suara) * lerp(1, 0.9, g));
      const warna = g < 0.5 ? '246, 219, 163' : depan ? '255, 255, 248' : '190, 146, 66';
      const gr = c.createRadialGradient(x, y, 0, x, y, r * (depan ? 1 : 2.4));
      gr.addColorStop(0, `rgba(${warna}, ${a})`);
      gr.addColorStop(depan ? 0.72 : 0.34, `rgba(${warna}, ${a * (depan ? 0.8 : 0.5)})`);
      gr.addColorStop(1, `rgba(${warna}, 0)`);
      c.fillStyle = gr;
      c.beginPath();
      c.arc(x, y, r * 2.4, 0, Math.PI * 2);
      c.fill();
    }
  }, [t, suara, depan]);
  return <canvas ref={ref} width={LEBAR} height={TINGGI} style={{ position: 'absolute', inset: 0 }} />;
};
