/**
 * Emote ekspresi. Kunci (key) harus sama dengan daftar EMOTES di server/src/socket.ts.
 * "love" (kangen) adalah tipe pesan tersendiri sejak awal, jadi ikut di sini demi keseragaman.
 */
export type EmoteKey = 'love' | 'hug' | 'kiss' | 'night' | 'cheer' | 'sorry';

export interface Emote {
  key: EmoteKey;
  emoji: string;
  label: string;
  /** Teks kartu di chat */
  mine: (partner: string) => string;
  theirs: (sender: string) => string;
  /** Partikel yang beterbangan; kosong = hati Lottie */
  glyphs: string[];
  colors: string[];
  /** Arah partikel: naik dari bawah atau turun dari atas */
  direction: 'up' | 'down';
  count: number;
  /** Efek layar tambahan */
  glow?: { colors: readonly [string, string]; mode: 'embrace' | 'dim' | 'flash' };
  /** Warna kartu di chat */
  card: readonly [string, string];
  accent: string;
}

export const EMOTES: Emote[] = [
  {
    key: 'love',
    emoji: '💗',
    label: 'Kangen',
    mine: (p) => `Kamu kirim rasa kangen ke ${p} 💌`,
    theirs: (s) => `${s} lagi kangen banget sama kamu`,
    glyphs: [],
    colors: ['#FFD1DC', '#F48FB1', '#E8618C', '#FFB3C6', '#CDB4DB'],
    direction: 'up',
    count: 30,
    card: ['#FFF0F5', '#FFE1EA'],
    accent: '#E8618C',
  },
  {
    key: 'hug',
    emoji: '🤗',
    label: 'Peluk',
    mine: (p) => `Kamu memeluk ${p} erat-erat 🤗`,
    theirs: (s) => `${s} memelukmu erat-erat`,
    glyphs: ['🤗', '💛', '🧡', '💗'],
    colors: [],
    direction: 'up',
    count: 22,
    glow: { colors: ['rgba(255,190,140,0.55)', 'rgba(255,209,220,0)'], mode: 'embrace' },
    card: ['#FFF6EC', '#FFE8D6'],
    accent: '#E8895A',
  },
  {
    key: 'kiss',
    emoji: '😘',
    label: 'Cium',
    mine: (p) => `Kamu mengirim ciuman untuk ${p} 😘`,
    theirs: (s) => `${s} mengirim ciuman untukmu`,
    glyphs: ['💋', '😘', '💕', '💖'],
    colors: [],
    direction: 'up',
    count: 26,
    glow: { colors: ['rgba(244,143,177,0.45)', 'rgba(255,209,220,0)'], mode: 'flash' },
    card: ['#FFF0F5', '#FFDCE8'],
    accent: '#E0507F',
  },
  {
    key: 'night',
    emoji: '🌙',
    label: 'Bobo',
    mine: (p) => `Kamu mengucapkan selamat tidur ke ${p} 🌙`,
    theirs: (s) => `${s}: selamat tidur, mimpi indah ya`,
    glyphs: ['⭐', '✨', '🌙', '💫'],
    colors: [],
    direction: 'down',
    count: 24,
    glow: { colors: ['rgba(40,44,90,0.45)', 'rgba(40,44,90,0.25)'], mode: 'dim' },
    card: ['#EEF0FA', '#DDE1F5'],
    accent: '#5B63A8',
  },
  {
    key: 'cheer',
    emoji: '💪',
    label: 'Semangat',
    mine: (p) => `Kamu menyemangati ${p} 💪`,
    theirs: (s) => `${s}: semangat ya, sayang!`,
    glyphs: ['⭐', '🌟', '💪', '✨'],
    colors: [],
    direction: 'up',
    count: 26,
    glow: { colors: ['rgba(255,214,102,0.45)', 'rgba(255,214,102,0)'], mode: 'flash' },
    card: ['#FFFAE6', '#FFF0C2'],
    accent: '#C99A00',
  },
  {
    key: 'sorry',
    emoji: '🥺',
    label: 'Maaf',
    mine: (p) => `Kamu minta maaf ke ${p} 🥺`,
    theirs: (s) => `${s}: maafin aku ya…`,
    glyphs: ['🥺', '💧', '🤍', '💗'],
    colors: [],
    direction: 'down',
    count: 18,
    card: ['#F2F6FA', '#E3ECF4'],
    accent: '#5F86A6',
  },
];

export const emoteByKey = (key?: string): Emote => EMOTES.find((e) => e.key === key) ?? EMOTES[0];
