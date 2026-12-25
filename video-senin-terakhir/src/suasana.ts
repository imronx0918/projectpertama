import {campurWarna, terang} from './lib/warna';
import {campur, kurva} from './lib/anim';

/** Naskah warna: malam slate/emerald pekat → emerald jernih → krem & emas pagi. */
export type Suasana = {
  atas: string;
  tengah: string;
  bawah: string;
  ufuk: string;
  cahaya: string;
  bukitJauh: string;
  bukitDekat: string;
  awan: string;
  /** 0..1 */
  kuatAwan: number;
  bintang: number;
  matahari: number;
  /** posisi vertikal matahari relatif garis ufuk (px; negatif = di atas ufuk) */
  matahariY: number;
  berkas: number;
  vinyet: number;
  /** garis ufuk (px) */
  ufukY: number;
  bukit: number;
};

const S = (s: Suasana) => s;

const malam = S({
  atas: '#071517', tengah: '#0B2725', bawah: '#14443B', ufuk: '#4C8064', cahaya: '#E9B45E',
  bukitJauh: '#1C4C41', bukitDekat: '#051412', awan: '#8FC2AE',
  kuatAwan: 0.16, bintang: 0.75, matahari: 0.34, matahariY: 90, berkas: 0, vinyet: 0.6, ufukY: 1420, bukit: 1,
});
const ngebut = S({...malam, atas: '#0C1A1F', tengah: '#13302F', bawah: '#1D4A44', ufuk: '#6B8C74', kuatAwan: 0.12, bintang: 0.3, vinyet: 0.7});
const hening = S({
  ...malam, atas: '#040C0D', tengah: '#071918', bawah: '#0C2C28', ufuk: '#1A473D', bukitJauh: '#0E2E28', bukitDekat: '#030B0A',
  kuatAwan: 0.07, bintang: 0.35, matahari: 0.06, vinyet: 0.85,
});
const niat = S({
  ...malam, atas: '#061A18', tengah: '#0D3A32', bawah: '#2C6A53', ufuk: '#D9A353', cahaya: '#FFC765',
  bukitJauh: '#235A4B', kuatAwan: 0.24, bintang: 0.8, matahari: 0.85, matahariY: 30, berkas: 0.35, vinyet: 0.62,
});
const slate = S({
  atas: '#0E161A', tengah: '#162328', bawah: '#1F3236', ufuk: '#34494B', cahaya: '#A79A7C',
  bukitJauh: '#22343A', bukitDekat: '#0A1215', awan: '#7F959A',
  kuatAwan: 0.2, bintang: 0.05, matahari: 0.08, matahariY: 130, berkas: 0, vinyet: 0.82, ufukY: 1470, bukit: 0.85,
});
const slateUfuk = S({...slate, bawah: '#26393B', ufuk: '#7E7257', cahaya: '#E0B46A', matahari: 0.5, matahariY: -6, ufukY: 1300, bukit: 1, vinyet: 0.74});
const slateCapek = S({...slate, atas: '#0B1114', tengah: '#121C20', bawah: '#18272B', ufuk: '#263638', matahari: 0.04, vinyet: 0.9});
const emerald = S({
  atas: '#06241F', tengah: '#0B453A', bawah: '#1F7560', ufuk: '#B9C48E', cahaya: '#FFD98A',
  bukitJauh: '#2F7D68', bukitDekat: '#052019', awan: '#BFE6D3',
  kuatAwan: 0.26, bintang: 0.7, matahari: 0.6, matahariY: 40, berkas: 0.3, vinyet: 0.5, ufukY: 1240, bukit: 1,
});
const gerbang = S({...emerald, atas: '#052620', tengah: '#083A31', bawah: '#0C4A3D', ufuk: '#125848', matahari: 0, berkas: 0, bintang: 0, bukit: 0, vinyet: 0.55, ufukY: 1500});
const jernih = S({
  atas: '#0A4A3E', tengah: '#17695A', bawah: '#66A98C', ufuk: '#F2D79B', cahaya: '#FFE2A0',
  bukitJauh: '#5AA088', bukitDekat: '#0B3F35', awan: '#EAF6E6',
  kuatAwan: 0.38, bintang: 0.22, matahari: 0.8, matahariY: 10, berkas: 0.5, vinyet: 0.34, ufukY: 1520, bukit: 1,
});
const senja = S({
  atas: '#121B1C', tengah: '#1D2B2A', bawah: '#33403A', ufuk: '#6E5F47', cahaya: '#C99A5C',
  bukitJauh: '#33423D', bukitDekat: '#0D1514', awan: '#8C8F82',
  kuatAwan: 0.3, bintang: 0, matahari: 0.18, matahariY: 80, berkas: 0, vinyet: 0.8, ufukY: 1480, bukit: 0.9,
});
const senjaBerat = S({...senja, atas: '#0B1112', tengah: '#141E1E', bawah: '#222D2A', ufuk: '#3E3A2F', matahari: 0.05, vinyet: 0.98});
const pagi = S({
  atas: '#A9D3C2', tengah: '#D9EBDB', bawah: '#FBF1DA', ufuk: '#FCDC9C', cahaya: '#FFE9B8',
  bukitJauh: '#A8CFB9', bukitDekat: '#1E6A56', awan: '#FFFFFF',
  kuatAwan: 0.75, bintang: 0, matahari: 0.85, matahariY: -40, berkas: 0.42, vinyet: 0.12, ufukY: 1470, bukit: 1,
});
const pagiLega = S({...pagi, ufukY: 1660, matahari: 0.75});
const pagiTinggi = S({...pagi, atas: '#FFF3D6', tengah: '#EAF3E2', bawah: '#CFE6D6', ufuk: '#F6E9C8', ufukY: 2050, matahari: 0.5, berkas: 0.6, kuatAwan: 0.95});
const jalan = S({...pagi, atas: '#B9DCCB', tengah: '#E6F0DD', bawah: '#FDF0D3', ufuk: '#FFD58C', ufukY: 1090, matahari: 1, matahariY: 20});
const terbit = S({
  atas: '#F3E2BE', tengah: '#FAEBCB', bawah: '#FFF3D9', ufuk: '#FFD488', cahaya: '#FFEFC4',
  bukitJauh: '#C9CFA0', bukitDekat: '#2A7560', awan: '#FFFFFF',
  kuatAwan: 0.8, bintang: 0, matahari: 1, matahariY: -70, berkas: 0.6, vinyet: 0.1, ufukY: 1330, bukit: 1,
});
const terbitTenang = S({...terbit, atas: '#EFE3C6', tengah: '#F7ECD3', ufuk: '#FBDDA2', ufukY: 1560, matahari: 0.7, matahariY: -20, berkas: 0.35});

/** [detik, suasana] — di antara dua titik warna bertransisi halus (OKLab). */
const NASKAH: readonly (readonly [number, Suasana])[] = [
  [0, malam], [2.7, malam], [3.6, ngebut], [5.2, ngebut], [5.7, hening], [9.44, hening],
  [9.9, niat], [10.6, niat], [11.7, slate], [19.3, slate], [20.3, slateUfuk], [21.6, slateUfuk], [22.7, slateCapek], [23.8, slateCapek],
  [24.7, emerald], [27.2, emerald], [27.9, gerbang], [35.3, gerbang], [36.2, jernih], [39.8, jernih], [44.4, jernih],
  [44.9, senja], [48.4, senja], [49.7, senjaBerat], [51.1, senjaBerat], [52.6, pagi], [58.9, pagi], [60.4, pagiLega], [66.8, pagiLega],
  [68.0, pagiTinggi], [68.7, pagiTinggi], [69.7, jalan], [71.4, jalan], [72.7, terbit], [75.0, terbit], [76.0, terbitTenang], [84, terbitTenang],
];

const ANGKA = ['kuatAwan', 'bintang', 'matahari', 'matahariY', 'berkas', 'vinyet', 'ufukY', 'bukit'] as const;
const WARNA = ['atas', 'tengah', 'bawah', 'ufuk', 'cahaya', 'bukitJauh', 'bukitDekat', 'awan'] as const;

export const suasanaPada = (t: number): Suasana => {
  let i = 1;
  while (i < NASKAH.length - 1 && t > NASKAH[i][0]) i++;
  const [ta, a] = NASKAH[i - 1];
  const [tb, b] = NASKAH[i];
  const p = kurva.halus(Math.min(1, Math.max(0, (t - ta) / Math.max(1e-6, tb - ta))));
  const o = {} as Record<string, string | number>;
  for (const k of ANGKA) o[k] = campur(a[k], b[k], p);
  for (const k of WARNA) o[k] = campurWarna(a[k], b[k], p);
  return o as unknown as Suasana;
};

/** Terang langit di area atas (0 gelap … 1 terang) → dasar kontras adaptif watermark. */
export const terangLangit = (t: number) => terang(suasanaPada(t).atas);

/**
 * Terang latar tepat di belakang watermark. Biasanya mengikuti langit, kecuali saat halaman krem
 * hadis menutupi layar. Dipakai Watermark.tsx untuk memunculkan bidang kontras lembut.
 */
export const terangWatermark = (t: number) => {
  const halaman = Math.min(1, Math.max(0, (t - 39.78) / 0.22)) * (1 - Math.min(1, Math.max(0, (t - 44.5) / 0.35)));
  return Math.max(terangLangit(t), halaman * 0.85);
};
