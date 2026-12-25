import React from 'react';
import { Img, staticFile } from 'remotion';
import { AMAN, CUE, WATERMARK } from '../timeline';
import { E, prog } from '../lib/gerak';
import { useT } from '../lib/waktu';

/**
 * Logo ZARS kecil di kanan atas, sebaris dengan penanda babak. Diam di tempat (di luar kamera panggung):
 * putih di dunia gelap, berganti ke versi gelap begitu langit di belakangnya terang, lalu pamit sebelum logo besar di outro.
 */
export const Watermark: React.FC = () => {
  const t = useT();
  const ada = 1 - prog(t, CUE.outro - 0.3, CUE.outro, E.inOut);
  if (ada <= 0) return null;
  const g = prog(t, CUE.lepas[2], CUE.lepas[2] + 0.24, E.lin);
  const logo = (warna: string, o: number) => o > 0 && <Img src={staticFile(`brand/logo-${warna}.png`)} style={{ position: 'absolute', left: 0, top: 0, width: '100%', opacity: o }} />;
  return (
    <div data-fokus="watermark" style={{ position: 'absolute', top: WATERMARK.atas, right: AMAN.kanan, width: WATERMARK.lebar, height: (WATERMARK.lebar * 259) / 758, opacity: WATERMARK.pekat * ada }}>
      {logo('putih', 1 - g)}
      {logo('hitam', g)}
    </div>
  );
};
