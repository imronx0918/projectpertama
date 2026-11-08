import { getApp } from '@react-native-firebase/app';
import { getAuth } from '@react-native-firebase/auth';
import { getFirestore } from '@react-native-firebase/firestore';
import { getStorage } from '@react-native-firebase/storage';
import { getFunctions } from '@react-native-firebase/functions';
import { getMessaging } from '@react-native-firebase/messaging';

/** Region Cloud Functions — Jakarta, latency terendah untuk kita berdua. */
export const FUNCTIONS_REGION = 'asia-southeast2';

const app = getApp();
export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);
export const functions = getFunctions(app, FUNCTIONS_REGION);
export const messaging = getMessaging(app);
