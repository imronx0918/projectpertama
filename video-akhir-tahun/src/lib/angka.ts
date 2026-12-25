/** Batas tinta angka Plus Jakarta Sans 800, dalam em: [sisi kiri, lebar]. */
const TINTA: Record<string, [number, number]> = { '0': [0.05, 0.6], '2': [0.037, 0.51], '6': [0.037, 0.53], '7': [0.027, 0.507] };

/** Susun angka tahun supaya sela antarangka sama besar di mata (lebar "0" dan "2" berbeda jauh). */
export const susunAngka = (teks: '2026' | '2027', ukuran: number, sela: number) => {
  let x = 0;
  const posisi = teks.split('').map((c) => {
    const [kiri, lebar] = TINTA[c];
    const p = x - kiri * ukuran;
    x += lebar * ukuran + sela;
    return p;
  });
  return { posisi, lebar: x - sela };
};
