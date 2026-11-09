import type { ImageSourcePropType } from 'react-native';

export type PartnerId = 'imron' | 'rofiatul';

export interface Profile {
  id: PartnerId;
  name: string;
  /** Nama panggilan sayang yang tampil di UI */
  nickname: string;
  initials: string;
  /** Warna bubble chat milik orang ini */
  bubble: string;
  bubbleText: string;
  /** Gradasi border avatar */
  gradient: readonly [string, string, ...string[]];
  /** require('../../assets/avatar-imron.jpg') atau URL Firebase Storage */
  avatar?: ImageSourcePropType | string;
}

/**
 * ✏️ Ubah nickname / avatar sesuai panggilan kalian
 * (samakan juga NICKNAME_* di server/.env untuk teks notifikasi).
 */
export const PROFILES: Record<PartnerId, Profile> = {
  imron: {
    id: 'imron',
    name: 'Imron',
    nickname: 'Mas Sayang',
    initials: 'I',
    bubble: '#AEC6CF',
    bubbleText: '#23384A',
    gradient: ['#AEC6CF', '#CDB4DB', '#FFD1DC'],
  },
  rofiatul: {
    id: 'rofiatul',
    name: 'Rofiatul',
    nickname: 'Dek Rofi',
    initials: 'R',
    bubble: '#FFD1DC',
    bubbleText: '#5A2A3A',
    gradient: ['#FFD1DC', '#F48FB1', '#CDB4DB'],
  },
};

/** Satu-satunya ruang obrolan di dunia ini 💞 */
export const ROOM_ID = 'kita';

export const partnerOf = (id: PartnerId): PartnerId => (id === 'imron' ? 'rofiatul' : 'imron');

/** PIN tidak pernah ada di kode app; server hanya menyimpan hash scrypt-nya. */
export const PIN_LENGTH = 6;
