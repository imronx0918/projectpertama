import { signInWithEmailAndPassword, signOut as fbSignOut } from '@react-native-firebase/auth';
import { auth } from '@/lib/firebase';
import { PROFILES, pinToPassword, type PartnerId } from '@/config/couple';
import { useAuthStore } from '@/store/useAuthStore';
import { useChatStore } from '@/store/useChatStore';

/** Login eksklusif: ID sudah hardcoded (PROFILES), user cukup memilih dirinya + PIN. */
export async function signInWithPin(who: PartnerId, pin: string) {
  await signInWithEmailAndPassword(auth, PROFILES[who].email, pinToPassword(pin));
  useAuthStore.getState().setMe(who);
}

export async function signOut() {
  await fbSignOut(auth).catch(() => undefined);
  useChatStore.getState().clear();
  useAuthStore.getState().setMe(null);
}
