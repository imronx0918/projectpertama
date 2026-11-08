import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PartnerId } from '@/config/couple';
import { zustandStorage } from '@/lib/storage';

interface AuthState {
  me: PartnerId | null;
  setMe: (me: PartnerId | null) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      me: null,
      setMe: (me) => set({ me }),
    }),
    { name: 'kita.auth', storage: createJSONStorage(() => zustandStorage) },
  ),
);
