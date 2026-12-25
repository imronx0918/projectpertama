import React from 'react';
import {FONT, W} from '../theme';
import {alfa, campurWarna} from '../lib/warna';

export const TUGAS = [
  'Laporan akhir tahun', 'Balas 47 chat', 'Revisi (lagi)', 'Rapat 08.00', 'Tugas kelompok', 'Rekap keuangan', 'Tutup target Q4',
  'Resolusi 2027', 'Beresin meja', 'Kirim invoice', 'Setor dokumen', 'Presentasi', 'Bayar tagihan', 'Backup data',
] as const;

/** Kartu tugas: objek berulang (daftar → tumpukan → beban → satu hal yang dikerjakan rapi). */
export const Kartu: React.FC<{
  teks: string;
  w: number;
  h?: number;
  /** 0 gelap (slate) … 1 terang (kertas) */
  terang?: number;
  centang?: number;
  /** pijar emas dari dalam kartu 0..1 */
  pijar?: number;
  label?: string;
  ukuran?: number;
  style?: React.CSSProperties;
  children?: React.ReactNode;
}> = ({teks, w, h = 104, terang = 0, centang = 0, pijar = 0, label, ukuran = 42, style, children}) => {
  const dasar = campurWarna(campurWarna('#27393C', '#FFFBF1', terang), '#FFE7B0', pijar * 0.75);
  const tinta = campurWarna('#D9E4DD', W.emeraldPekat, Math.max(terang, pijar));
  const kotak = h * 0.4;
  return (
    <div
      data-kartu={teks}
      style={{
        position: 'absolute', width: w, height: h, borderRadius: h * 0.24, background: `linear-gradient(170deg, ${campurWarna(dasar, '#FFFFFF', terang > 0.5 ? 0.35 : 0.07)}, ${dasar})`,
        border: `1.5px solid ${alfa(terang > 0.5 ? '#C9B98F' : '#BFD6CD', terang > 0.5 ? 0.45 : 0.2)}`,
        boxShadow: pijar > 0.01
          ? `0 0 ${60 * pijar}px ${14 * pijar}px ${alfa(W.emas, 0.6 * pijar)}, 0 14px 34px rgba(3,20,16,${0.3 * (1 - terang)})`
          : terang > 0.5 ? '0 18px 40px rgba(70,60,25,.16), 0 3px 8px rgba(70,60,25,.10)' : '0 16px 34px rgba(0,8,8,.42)',
        display: 'flex', alignItems: 'center', gap: h * 0.24, padding: `0 ${h * 0.28}px`, boxSizing: 'border-box',
        fontFamily: FONT.sans, fontWeight: 650, fontSize: ukuran, letterSpacing: '-0.02em', color: tinta, whiteSpace: 'nowrap', ...style,
      }}
    >
      <svg width={kotak} height={kotak} viewBox="0 0 40 40" style={{flex: 'none', overflow: 'visible'}}>
        <rect x={2} y={2} width={36} height={36} rx={11} fill={centang > 0 ? alfa(W.emas, Math.min(1, centang * 2)) : 'none'} stroke={centang > 0.3 ? W.emas : alfa(tinta, 0.55)} strokeWidth={3} />
        <path d="M10.5 21 L17.5 28 L30 13" fill="none" stroke={W.emeraldPekat} strokeWidth={4.6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={30} strokeDashoffset={30 * (1 - centang)} opacity={centang > 0.02 ? 1 : 0} />
      </svg>
      <span style={{flex: 1}}>{teks}</span>
      {label ? <span style={{fontWeight: 600, fontSize: ukuran * 0.72, opacity: 0.55}}>{label}</span> : null}
      {children}
    </div>
  );
};
