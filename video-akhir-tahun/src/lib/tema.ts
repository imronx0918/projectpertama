import { loadFont } from '@remotion/fonts';
import { staticFile } from 'remotion';
import { TEKS_JADI_GELAP } from '../timeline';
import { campur, prog } from './gerak';

export const F = {
  sans: '"Plus Jakarta Sans"',
  serif: '"Instrument Serif"',
  arab: '"Amiri"',
  tangan: '"Caveat"',
};

const muat = (family: string, berkas: string, weight: string, style = 'normal') =>
  loadFont({ family, url: staticFile(`fonts/${berkas}`), weight, style });

/** Semua font lokal (tanpa internet saat render). */
export const fontSiap = Promise.all([
  muat('Plus Jakarta Sans', 'PlusJakartaSans.woff2', '200 800'),
  muat('Instrument Serif', 'InstrumentSerif.woff2', '400'),
  muat('Instrument Serif', 'InstrumentSerif-Italic.woff2', '400', 'italic'),
  muat('Amiri', 'Amiri-Arab.woff2', '400'),
  muat('Caveat', 'Caveat.woff2', '600'),
]);

export const W = {
  krem: '#F5EEDF',
  kremTua: '#E9DEC6',
  kertas: '#F2E9D6',
  tinta: '#14322B',
  tintaLembut: '#3F5B51',
  emas: '#E4C07A',
  emasTerang: '#FBE7B8',
  emasTua: '#9A6B1F',
  emasBenangTerang: '#B98A38',
  malam: '#0E1A17',
  zamrud: '#1F4A3D',
  zamrudTua: '#12302A',
  sage: '#8FAE9A',
  sageMuda: '#C6D5C3',
  bata: '#B9593F',
};

/** 0 = suasana gelap, 1 = suasana terang. */
export const terang = (t: number) => prog(t, TEKS_JADI_GELAP - 0.22, TEKS_JADI_GELAP + 0.18);
export const warnaTeks = (t: number) => campur(W.krem, W.tinta, terang(t));
export const warnaAksen = (t: number) => campur(W.emas, W.emasTua, terang(t));
export const warnaBenang = (t: number) => campur(W.emas, W.emasBenangTerang, terang(t));
