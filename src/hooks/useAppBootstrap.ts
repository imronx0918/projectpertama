import { useEffect } from 'react';
import { AppState } from 'react-native';
import { connectSocket, disconnectSocket, getSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/useAuthStore';
import { prefetchIceServers } from '@/services/iceServers';
import { registerPushToken } from '@/services/push';
import { registerCallKeepEvents, setupCallKeep } from '@/services/callkeep';
import { signOut } from '@/services/auth';
import { answerFromNative, endFromNative, watchIncomingCalls } from '@/services/callManager';

/** Semua "kabel" global: koneksi socket, presence, FCM token, panggilan masuk, CallKeep. */
export function useAppBootstrap() {
  const me = useAuthStore((s) => s.me);
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    if (!me || !token) return;
    connectSocket(token, signOut);
    prefetchIceServers();
    void setupCallKeep();

    // Presence → server hanya mengirim notifikasi chat saat app kita tidak sedang terbuka
    const s = getSocket();
    const sendPresence = () => s.emit('presence', { active: AppState.currentState === 'active' });
    s.on('connect', sendPresence);
    const appSub = AppState.addEventListener('change', sendPresence);

    let offToken: (() => void) | undefined;
    void registerPushToken().then((off) => (offToken = off));
    const offIncoming = watchIncomingCalls(me);
    const offCallKeep = registerCallKeepEvents({ onAnswer: answerFromNative, onEnd: endFromNative });

    return () => {
      s.off('connect', sendPresence);
      appSub.remove();
      offToken?.();
      offIncoming();
      offCallKeep();
      disconnectSocket();
    };
  }, [me, token]);

  return me && token ? me : null;
}
