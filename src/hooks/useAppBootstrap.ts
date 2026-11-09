import { useEffect } from 'react';
import { AppState } from 'react-native';
import notifee, { EventType } from '@notifee/react-native';
import { connectSocket, disconnectSocket, getSocket } from '@/lib/socket';
import { useAuthStore } from '@/store/useAuthStore';
import { prefetchIceServers } from '@/services/iceServers';
import { registerPushToken } from '@/services/push';
import { ensureChannels, handleNotificationEvent, takePendingAccept } from '@/services/callNotifications';
import { signOut } from '@/services/auth';
import { acceptCall, watchIncomingCalls } from '@/services/callManager';

/** Semua "kabel" global: koneksi socket, presence, FCM token, panggilan masuk, notifikasi. */
export function useAppBootstrap() {
  const me = useAuthStore((s) => s.me);
  const token = useAuthStore((s) => s.token);

  useEffect(() => {
    if (!me || !token) return;
    connectSocket(token, signOut);
    prefetchIceServers();
    void ensureChannels();

    const s = getSocket();
    const sendPresence = () => s.emit('presence', { active: AppState.currentState === 'active' });
    s.on('connect', sendPresence);

    // "Angkat" ditekan di notifikasi saat app mati / di latar belakang → angkat sekarang
    const answered = new Set<string>();
    const answer = (callId: string | null | undefined) => {
      if (!callId || answered.has(callId)) return;
      answered.add(callId);
      void acceptCall(callId);
    };
    answer(takePendingAccept());
    void notifee.getInitialNotification().then((init) => {
      if (init?.pressAction?.id === 'accept') answer(init.notification.id);
    });

    const appSub = AppState.addEventListener('change', (state) => {
      sendPresence();
      if (state === 'active') answer(takePendingAccept());
    });

    // Tombol notifikasi saat app sedang terbuka
    const offForeground = notifee.onForegroundEvent((event) => {
      if (event.type === EventType.ACTION_PRESS) void handleNotificationEvent(event);
    });

    let offToken: (() => void) | undefined;
    void registerPushToken().then((off) => (offToken = off));
    const offIncoming = watchIncomingCalls(me);

    return () => {
      s.off('connect', sendPresence);
      appSub.remove();
      offForeground();
      offToken?.();
      offIncoming();
      disconnectSocket();
    };
  }, [me, token]);

  return me && token ? me : null;
}
