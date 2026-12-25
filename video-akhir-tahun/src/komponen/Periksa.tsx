import React, { useLayoutEffect, useRef } from 'react';
import { AbsoluteFill } from 'remotion';

export const ZonaAman: React.FC<{ aman: { atas: number; bawah: number; kanan: number; kiri: number } }> = ({ aman }) => (
  <AbsoluteFill style={{ pointerEvents: 'none' }}>
    <div style={{ position: 'absolute', top: aman.atas, bottom: aman.bawah, left: aman.kiri, right: aman.kanan, border: '3px dashed #ff3b6b', boxShadow: '0 0 0 2000px rgba(255,59,107,.13)' }} />
  </AbsoluteFill>
);

const kanvas = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');
type Tinta = { a: number; d: number; ki: number; ka: number; w: number; fa: number; fd: number };
const simpanan = new Map<string, Tinta>();
/** Batas tinta huruf (bukan kotak font) relatif terhadap garis dasar. */
const tinta = (teks: string, c: CSSStyleDeclaration): Tinta => {
  const font = `${c.fontStyle} ${c.fontWeight} ${c.fontSize} ${c.fontFamily}`;
  const k = `${font}|${c.letterSpacing}|${teks}`;
  let v = simpanan.get(k);
  if (!v) {
    const x = kanvas!;
    x.font = font;
    (x as unknown as { letterSpacing: string }).letterSpacing = c.letterSpacing === 'normal' ? '0px' : c.letterSpacing;
    x.direction = c.direction as CanvasDirection;
    x.textAlign = 'left';
    const m = x.measureText(teks);
    v = { a: m.actualBoundingBoxAscent, d: m.actualBoundingBoxDescent, ki: -m.actualBoundingBoxLeft, ka: m.actualBoundingBoxRight, w: m.width, fa: m.fontBoundingBoxAscent, fd: m.fontBoundingBoxDescent };
    simpanan.set(k, v);
  }
  return v;
};

/**
 * Mode QA: tiap frame, kirim ke log browser kotak semua [data-teks] (tinta huruf yang benar-benar terlihat)
 * dan [data-fokus] (objek utama). Dibaca oleh scripts/periksa.mjs.
 */
export const Periksa: React.FC<{ frame: number }> = ({ frame }) => {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const akar = ref.current?.parentElement;
    if (!akar) return;
    const r0 = akar.getBoundingClientRect();
    const s = r0.width / akar.offsetWidth || 1;
    const tampak = (el: Element | null) => {
      let o = 1;
      for (let e = el; e && e !== akar; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
      return o;
    };
    const kotak = [...akar.querySelectorAll<HTMLElement>('[data-teks],[data-fokus]')].flatMap((el) => {
      const ada: [number, number, number, number, number][] = [];
      if (el.dataset.fokus) {
        const r = el.getBoundingClientRect(), o = tampak(el);
        if (o >= 0.08) ada.push([r.left, r.top, r.right, r.bottom, o]);
      } else {
        const jalan = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
        for (let n = jalan.nextNode(); n; n = jalan.nextNode()) {
          const induk = n.parentElement!;
          const o = tampak(induk);
          if (o < 0.08 || !n.nodeValue?.trim()) continue;
          const g = document.createRange();
          g.selectNodeContents(n);
          const r = g.getBoundingClientRect();
          if (r.width < 0.5) continue;
          const m = tinta(n.nodeValue, getComputedStyle(induk));
          // skala elemen (transform) = tinggi kotak di layar / tinggi kotak font; teks miring kecil cukup didekati
          const k = r.height / (m.fa + m.fd);
          const dasar = r.top + m.fa * k;
          ada.push([Math.max(r.left + m.ki * k, r.left - 30), dasar - m.a * k, Math.min(r.left + m.ka * k, r.right + 30), dasar + m.d * k, o]);
        }
      }
      if (!ada.length) return [];
      const x = (v: number) => +((v - r0.left) / s).toFixed(1), y = (v: number) => +((v - r0.top) / s).toFixed(1);
      const [a, b, c, d, o] = [0, 1, 2, 3, 4].map((i) => ada.map((q) => q[i]));
      return [[el.dataset.fokus ? `*${el.dataset.fokus}` : el.dataset.teks, x(Math.min(...a)), y(Math.min(...b)), x(Math.max(...c)), y(Math.max(...d)), +Math.max(...o).toFixed(2)]];
    });
    console.log(`QA|${frame}|${JSON.stringify(kotak)}`);
  });
  return (
    <div ref={ref}>
      {/* tidak mengubah tata letak; hanya mematikan lukisan berat karena mode ini tidak menghasilkan gambar */}
      <style>{'svg,img,canvas{visibility:hidden!important}*{filter:none!important;box-shadow:none!important;text-shadow:none!important;background-image:none!important;mask-image:none!important}'}</style>
    </div>
  );
};
