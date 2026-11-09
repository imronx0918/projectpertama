import type { PartnerId } from '@/config/couple';
import { api } from '@/lib/api';
import { disconnectSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/useAuthStore';
import { useChatStore } from '@/store/useChatStore';

/** Login eksklusif: ID sudah tetap (imron / rofiatul), cukup PIN 6 digit. Verifikasi di server. */
export async function signInWithPin(who: PartnerId, pin: string) {
  const { token } = await api<{ token: string }>('/auth/login', { method: 'POST', json: { who, pin } });
  useAuthStore.getState().setSession(who, token);
}

export function signOut() {
  disconnectSocket();
  useChatStore.getState().clear();
  useAuthStore.getState().clear();
}
