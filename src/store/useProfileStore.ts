import { useMemo } from 'react';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { PROFILES, type PartnerId, type Profile } from '@/config/couple';
import { zustandStorage } from '@/lib/storage';

/** Nama panggilan hasil persetujuan, dikirim server lewat event `profiles`. */
interface ProfileState {
  nicknames: Partial<Record<PartnerId, string>>;
  setNicknames: (n: Partial<Record<PartnerId, string>>) => void;
}

export const useProfileStore = create<ProfileState>()(
  persist(
    (set) => ({
      nicknames: {},
      setNicknames: (nicknames) => set({ nicknames }),
    }),
    { name: 'kita.profiles', storage: createJSONStorage(() => zustandStorage) },
  ),
);

const withNickname = (id: PartnerId, nickname?: string): Profile =>
  nickname ? { ...PROFILES[id], nickname } : PROFILES[id];

/** Untuk kode non-React (callManager, notifikasi) */
export const getProfile = (id: PartnerId) => withNickname(id, useProfileStore.getState().nicknames[id]);

/** Untuk komponen: ikut berubah otomatis saat nama baru disetujui */
export function useProfile(id: PartnerId): Profile {
  const nickname = useProfileStore((s) => s.nicknames[id]);
  return useMemo(() => withNickname(id, nickname), [id, nickname]);
}
