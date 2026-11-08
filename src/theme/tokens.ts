/**
 * Design tokens "Sweet & Intimate".
 * Semua warna lembut, kontras teks tetap terbaca (ink di atas pastel).
 */
export const palette = {
  cream: '#FDFBF7',
  lavender: '#F4F4F9',
  blush: '#FFD1DC',
  sky: '#AEC6CF',
  rose: '#F48FB1',
  roseDeep: '#E8618C',
  lilac: '#CDB4DB',
  mint: '#9ED9C3',
  mintDeep: '#5CC3A0',
  coral: '#F47C7C',
  ink: '#3B3F5C',
  inkSoft: '#7A7F9A',
  inkFaint: '#A7A9BE',
  white: '#FFFFFF',
} as const;

type Stops = readonly [string, string, ...string[]];

export const gradients = {
  /** Latar chat: lavender di atas → broken white → semburat pink di bawah */
  chatBackdrop: ['#F4F4F9', '#FDFBF7', '#FFF4F7'] as Stops,
  /** Dua keadaan "napas" layar telepon, di-crossfade pelan */
  breatheA: ['#CDB4DB', '#FFD1DC', '#FDE2E4'] as Stops,
  breatheB: ['#AEC6CF', '#E2D4F5', '#FFD1DC'] as Stops,
  /** Versi lebih terang untuk layar login */
  dawnA: ['#FDFBF7', '#F4F4F9', '#FFE4EC'] as Stops,
  dawnB: ['#FFF1F5', '#EEF3F8', '#F4F4F9'] as Stops,
  love: ['#FFB3C6', '#F48FB1', '#E8618C'] as Stops,
  accept: ['#B8F0DC', '#7FD8B6', '#5CC3A0'] as Stops,
  reject: ['#FFB4B4', '#F47C7C', '#E86363'] as Stops,
  videoTop: ['rgba(30,24,48,0.55)', 'rgba(30,24,48,0)'] as Stops,
  videoBottom: ['rgba(30,24,48,0)', 'rgba(30,24,48,0.6)'] as Stops,
};

/** Konversi hex → rgba agar bayangan bisa "berwarna" sesuai elemennya. */
export function alpha(hex: string, a: number): string {
  const h = hex.replace('#', '');
  const n = parseInt(h.length === 3 ? h.replace(/(.)/g, '$1$1') : h, 16);
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/**
 * Soft drop-shadow. RN 0.76+ (New Architecture) mendukung `boxShadow`
 * di Android, jadi bayangan benar-benar lembut, bukan elevation abu-abu.
 */
export const shadows = {
  float: { boxShadow: '0px 12px 32px rgba(59,63,92,0.10)' },
  soft: { boxShadow: '0px 6px 18px rgba(59,63,92,0.08)' },
  glow: (hex: string, strength = 0.55) => ({
    boxShadow: `0px 10px 28px ${alpha(hex, strength)}`,
  }),
};

export const motion = {
  spring: { damping: 15, stiffness: 180, mass: 0.9 },
  springSoft: { damping: 18, stiffness: 120 },
} as const;
