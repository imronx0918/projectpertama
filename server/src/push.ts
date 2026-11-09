import { readFileSync, statSync } from 'node:fs';
import { cert, initializeApp, type App } from 'firebase-admin/app';
import { getMessaging, type TokenMessage } from 'firebase-admin/messaging';
import { config, type UserId } from './config';
import { users } from './db';

/*
 * Firebase HANYA dipakai untuk FCM (gratis, paket Spark cukup).
 * Ini satu-satunya jalur yang bisa membangunkan HP Android yang terkunci / app yang dimatikan.
 */
let app: App | null = null;

/** Kunci bermasalah tidak boleh menjatuhkan server: chat & telepon tetap jalan, hanya push yang nonaktif. */
function initFirebase(file: string): App | null {
  if (!file) {
    console.warn('[push] FIREBASE_SERVICE_ACCOUNT kosong — push dinonaktifkan');
    return null;
  }
  try {
    if (!statSync(file).isFile()) {
      console.error(`[push] ${file} adalah FOLDER, bukan file. Taruh file kunci Firebase di path tersebut. Push dinonaktifkan.`);
      return null;
    }
    const app = initializeApp({ credential: cert(JSON.parse(readFileSync(file, 'utf8'))) });
    console.log('[push] FCM aktif');
    return app;
  } catch (e) {
    console.error(`[push] Gagal memuat ${file}: ${(e as Error).message}. Push dinonaktifkan.`);
    return null;
  }
}
app = initFirebase(config.firebaseServiceAccount);

export async function sendPush(to: UserId, message: Omit<TokenMessage, 'token'>) {
  if (!app) return;
  const token = users.get(to)?.fcm_token;
  if (!token) return;
  try {
    await getMessaging(app).send({ ...message, token });
  } catch (e) {
    const code = (e as { code?: string }).code;
    if (code === 'messaging/registration-token-not-registered') users.clearToken(token);
    else console.warn('[push] gagal', code ?? e);
  }
}
