import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const LEBAR = 1080;
export const TINGGI = 1920;

/** Safe zone TikTok/Reels 9:16 (px). Semua teks & fokus visual harus di dalamnya. */
export const AMAN = {atas: 180, bawah: 340, kanan: 130, kiri: 80};

/** Kolom konten simetris: memenuhi margin kiri & kanan sekaligus. */
export const KOLOM = {x: 130, w: 820, tengah: 540};

export const FONT = {
  sans: 'Plus Jakarta Sans',
  aksen: 'Fraunces',
  /** hadis: harakat besar & terpisah jelas */
  arab: 'Scheherazade New',
  /** hanya untuk ligatur ﷺ */
  salawat: 'Amiri',
};

export const W = {
  krem: '#F8F1E2',
  kremTua: '#EADFC8',
  emas: '#F4C76E',
  emasTerang: '#FFE3A6',
  emasTua: '#A8690F',
  emerald: '#0C4A3D',
  emeraldPekat: '#07302A',
  emeraldMalam: '#041B18',
  emeraldCerah: '#1C8468',
  slate: '#1A272B',
  slateTerang: '#8FA6A3',
  bata: '#D0674A',
};

const muat = (family: string, file: string, weight: string, style = 'normal') =>
  loadFont({family, url: staticFile(`fonts/${file}`), weight, style});

muat(FONT.sans, 'PlusJakartaSans.woff2', '200 800');
muat(FONT.aksen, 'Fraunces-Italic.woff2', '100 900', 'italic');
muat(FONT.arab, 'ScheherazadeNew-SemiBold.woff2', '600');
muat(FONT.salawat, 'Amiri-Regular.woff2', '400');
