import { getApp } from '@react-native-firebase/app';
import { getMessaging } from '@react-native-firebase/messaging';

/** Firebase hanya untuk FCM (membangunkan HP). Semua data ada di server-mu sendiri. */
export const messaging = getMessaging(getApp());
