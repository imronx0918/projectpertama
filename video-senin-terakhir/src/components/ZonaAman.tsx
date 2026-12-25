import React, {useLayoutEffect, useRef, useState} from 'react';
import {AbsoluteFill, continueRender, delayRender, useCurrentFrame} from 'remotion';
import {AMAN, LEBAR, TINGGI} from '../theme';
import {FPS} from '../timeline';

type Kotak = {n: string; x0: number; y0: number; x1: number; y1: number; o: number; b: number; k: boolean};

const kanvas = typeof document === 'undefined' ? null : document.createElement('canvas').getContext('2d');

/** Opasitas efektif: hasil kali seluruh induknya. */
const opasitas = (el: Element | null) => {
  let o = 1;
  for (let e = el; e && e !== document.body; e = e.parentElement) o *= Number(getComputedStyle(e).opacity);
  return o;
};

/** Kotak tinta sebuah kata (bukan kotak barisnya), sudah termasuk transform. */
const tinta = (el: HTMLElement) => {
  const r = el.getBoundingClientRect();
  const s = getComputedStyle(el);
  if (Math.abs(new DOMMatrix(s.transform).b) > 0.002) return r; // kata sedang miring
  const skala = r.height / (el.offsetHeight || 1);
  if (!kanvas) return r;
  kanvas.font = `${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`;
  (kanvas as unknown as {letterSpacing: string}).letterSpacing = s.letterSpacing === 'normal' ? '0px' : s.letterSpacing;
  const m = kanvas.measureText(el.textContent ?? '');
  const dasar = (el.offsetHeight - (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent)) / 2 + m.fontBoundingBoxAscent;
  return {left: r.left - m.actualBoundingBoxLeft * skala, right: r.left + m.actualBoundingBoxRight * skala, top: r.top + (dasar - m.actualBoundingBoxAscent) * skala, bottom: r.top + (dasar + m.actualBoundingBoxDescent) * skala};
};

/** Kotak elemen berlatar (kartu, pil) atau gabungan baris teksnya bila tanpa latar. */
const isi = (el: HTMLElement) => {
  const s = getComputedStyle(el);
  if (el.tagName === 'IMG' || s.backgroundImage !== 'none' || !/, 0\)$|transparent/.test(s.backgroundColor)) return el.getBoundingClientRect();
  const jarak = document.createRange();
  jarak.selectNodeContents(el);
  const q = [...jarak.getClientRects()].filter((k) => k.width > 1);
  if (!q.length) return el.getBoundingClientRect();
  return {left: Math.min(...q.map((k) => k.left)), right: Math.max(...q.map((k) => k.right)), top: Math.min(...q.map((k) => k.top)), bottom: Math.max(...q.map((k) => k.bottom))};
};

const potong = (a: Kotak, b: Kotak, m = 0) => a.x0 < b.x1 + m && b.x0 < a.x1 + m && a.y0 < b.y1 + m && b.y0 < a.y1 + m;

/**
 * Alat bantu sunting (prop `zonaAman`): membingkai safe zone TikTok dan menandai merah setiap teks
 * yang keluar zona, menyentuh watermark, atau menimpa blok teks lain.
 */
export const ZonaAman: React.FC = () => {
  const f = useCurrentFrame();
  const akar = useRef<HTMLDivElement>(null);
  const [merah, setMerah] = useState<Kotak[]>([]);
  useLayoutEffect(() => {
    const tahan = delayRender('ukur zona aman');
    document.fonts.ready.then(() => {
      const wadah = akar.current?.parentElement;
      if (!wadah) return continueRender(tahan);
      const w = wadah.getBoundingClientRect();
      const s = LEBAR / w.width;
      const blok: Element[] = [];
      const semua: Kotak[] = [];
      wadah.querySelectorAll<HTMLElement>('[data-kata],[data-qa]').forEach((el) => {
        const kata = el.dataset.kata !== undefined;
        if (!kata && el.querySelector('[data-kata]')) return;
        const o = opasitas(el);
        if (o < 0.4) return;
        const induk = el.closest('[data-qa]') ?? el;
        let b = blok.indexOf(induk);
        if (b < 0) b = blok.push(induk) - 1;
        const r = kata ? tinta(el) : isi(el);
        semua.push({n: kata ? (el.textContent ?? '') : (el.dataset.qa ?? ''), x0: (r.left - w.left) * s, x1: (r.right - w.left) * s, y0: (r.top - w.top) * s, y1: (r.bottom - w.top) * s, o: Math.round(o * 100) / 100, b, k: kata});
      });
      const logo = semua.find((k) => k.n === 'LOGO');
      const salah = semua.filter((k) => {
        const luar = k.x0 < AMAN.kiri || k.x1 > LEBAR - AMAN.kanan || k.y0 < AMAN.atas || k.y1 > TINGGI - AMAN.bawah;
        const kenaLogo = logo && k !== logo && potong(k, logo, 18);
        return luar || kenaLogo || semua.some((l) => l !== logo && l.b !== k.b && potong(k, l));
      });
      const meluber = [...wadah.querySelectorAll<HTMLElement>('[data-kartu]')].filter((el) => el.scrollWidth > el.clientWidth + 1).map((el) => el.dataset.kartu);
      console.log(`QA|${JSON.stringify({t: f / FPS, semua: semua.map((k) => ({...k, x0: Math.round(k.x0), x1: Math.round(k.x1), y0: Math.round(k.y0), y1: Math.round(k.y1)})), salah: salah.map((k) => k.n), meluber})}`);
      setMerah(salah);
      continueRender(tahan);
    });
  }, [f]);
  return (
    <AbsoluteFill ref={akar}>
      <div style={{position: 'absolute', left: AMAN.kiri, top: AMAN.atas, right: AMAN.kanan, bottom: AMAN.bawah, outline: '3px dashed #ff3b5c', boxShadow: '0 0 0 2000px rgba(255,40,80,.22)'}} />
      {merah.map((k, i) => <div key={i} style={{position: 'absolute', left: k.x0, top: k.y0, width: k.x1 - k.x0, height: k.y1 - k.y0, outline: '5px solid #ff1744'}} />)}
    </AbsoluteFill>
  );
};
