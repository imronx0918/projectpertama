import { PermissionsAndroid, Platform } from 'react-native';
import { getToken, onTokenRefresh } from '@react-native-firebase/messaging';
import { api } from '@/lib/api';
import { messaging } from '@/lib/firebase';

const saveToken = (token: string) => api('/push-token', { method: 'POST', json: { token } }).catch(() => undefined);

/** Kirim FCM token ke server-mu → server tahu ke HP mana harus "membangunkan". */
export async function registerPushToken() {
  if (Platform.OS === 'android' && Number(Platform.Version) >= 33) {
    await PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.POST_NOTIFICATIONS);
  }
  try {
    await saveToken(await getToken(messaging));
  } catch (e) {
    console.warn('[push] token', e);
  }
  return onTokenRefresh(messaging, (t) => void saveToken(t));
}
