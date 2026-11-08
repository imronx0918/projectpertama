import type { ImageSourcePropType } from 'react-native';

export type PartnerId = 'imron' | 'rofiatul';

export interface Profile {
  id: PartnerId;
  name: string;
  /** Nama panggilan sayang yang tampil di UI */
  nickname: string;
  initials: string;
  /** Akun Firebase Auth yang dibuat manual (tanpa halaman register) */
  email: string;
  /** Warna bubble chat milik orang ini */
  bubble: string;
  bubbleText: string;
  /** Gradasi border avatar */
  gradient: readonly [string, string, ...string[]];
  /** require('../../assets/avatar-imron.jpg') atau URL Firebase Storage */
  avatar?: ImageSourcePropType | string;
}

/**
 * ✏️ Ubah nickname / avatar sesuai panggilan kalian.
 * Email harus sama dengan akun yang kamu buat di Firebase Console → Authentication.
 */
export const PROFILES: Record<PartnerId, Profile> = {
  imron: {
    id: 'imron',
    name: 'Imron',
    nickname: 'Mas Sayang',
    initials: 'I',
    email: 'imron@kita.local',
    bubble: '#AEC6CF',
    bubbleText: '#23384A',
    gradient: ['#AEC6CF', '#CDB4DB', '#FFD1DC'],
  },
  rofiatul: {
    id: 'rofiatul',
    name: 'Rofiatul',
    nickname: 'Dek Rofi',
    initials: 'R',
    email: 'rofiatul@kita.local',
    bubble: '#FFD1DC',
    bubbleText: '#5A2A3A',
    gradient: ['#FFD1DC', '#F48FB1', '#CDB4DB'],
  },
};

/** Satu-satunya ruang obrolan di dunia ini 💞 */
export const ROOM_ID = 'kita';

export const partnerOf = (id: PartnerId): PartnerId => (id === 'imron' ? 'rofiatul' : 'imron');

export const profileByEmail = (email?: string | null): Profile | undefined =>
  Object.values(PROFILES).find((p) => p.email.toLowerCase() === email?.toLowerCase());

/**
 * PIN tidak pernah disimpan di kode. PIN 6 digit diturunkan menjadi password
 * Firebase Auth → brute-force dibatasi server Firebase, bukan oleh client.
 */
export const pinToPassword = (pin: string) => `kita#${pin}`;
export const PIN_LENGTH = 6;
