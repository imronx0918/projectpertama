import { useEffect } from 'react';
import { onAuthStateChanged } from '@react-native-firebase/auth';
import { auth } from '@/lib/firebase';
import { profileByEmail } from '@/config/couple';
import { useAuthStore } from '@/store/useAuthStore';
import { prefetchIceServers } from '@/services/iceServers';
import { registerPushToken } from '@/services/push';
import { registerCallKeepEvents, setupCallKeep } from '@/services/callkeep';
import { answerFromNative, endFromNative, watchIncomingCalls } from '@/services/callManager';

/** Semua "kabel" global: auth guard, FCM token, listener panggilan masuk, CallKeep. */
export function useAppBootstrap() {
  const me = useAuthStore((s) => s.me);

  // Sesi Firebase hilang (token dicabut / reinstall) → kembali ke layar PIN
  useEffect(
    () =>
      onAuthStateChanged(auth, (user) => {
        const profile = profileByEmail(user?.email);
        const current = useAuthStore.getState().me;
        if (!profile && current) useAuthStore.getState().setMe(null);
        if (profile && current !== profile.id) useAuthStore.getState().setMe(profile.id);
      }),
    [],
  );

  useEffect(() => {
    if (!me) return;
    prefetchIceServers();
    void setupCallKeep();

    let offToken: (() => void) | undefined;
    void registerPushToken(me).then((off) => (offToken = off));
    const offIncoming = watchIncomingCalls(me);
    const offCallKeep = registerCallKeepEvents({ onAnswer: answerFromNative, onEnd: endFromNative });

    return () => {
      offToken?.();
      offIncoming();
      offCallKeep();
    };
  }, [me]);

  return me;
}
