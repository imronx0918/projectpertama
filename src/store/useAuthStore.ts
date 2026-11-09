import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { PartnerId } from '@/config/couple';
import { zustandStorage } from '@/lib/storage';

interface AuthState {
  me: PartnerId | null;
  /** JWT dari server (berlaku 180 hari) */
  token: string | null;
  setSession: (me: PartnerId, token: string) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      me: null,
      token: null,
      setSession: (me, token) => set({ me, token }),
      clear: () => set({ me: null, token: null }),
    }),
    { name: 'kita.auth', storage: createJSONStorage(() => zustandStorage) },
  ),
);
