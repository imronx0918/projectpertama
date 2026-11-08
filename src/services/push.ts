import { PermissionsAndroid, Platform } from 'react-native';
import { getToken, onTokenRefresh } from '@react-native-firebase/messaging';
import { doc, serverTimestamp, setDoc } from '@react-native-firebase/firestore';
import { db, messaging } from '@/lib/firebase';
import type { PartnerId } from '@/config/couple';

const saveToken = (me: PartnerId, fcmToken: string) =>
  setDoc(doc(db, 'users', me), { fcmToken, updatedAt: serverTimestamp() }, { merge: true });

/** Simpan FCM token di users/{me} → Cloud Function tahu ke HP mana harus "membangunkan". */
export async function registerPushToken(me: PartnerId) {
  if (Platform.OS === 'android' && Number(Platform.Version) >= 33) {
    await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
  }
  try {
    await saveToken(me, await getToken(messaging));
  } catch (e) {
    console.warn('[push] token', e);
  }
  return onTokenRefresh(messaging, (t) => void saveToken(me, t));
}
