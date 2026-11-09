import { existsSync, readFileSync } from 'node:fs';
import { cert, initializeApp, type App } from 'firebase-admin/app';
import { getMessaging, type TokenMessage } from 'firebase-admin/messaging';
import { config, type UserId } from './config';
import { users } from './db';

/*
 * Firebase HANYA dipakai untuk FCM (gratis, paket Spark cukup).
 * Ini satu-satunya jalur yang bisa membangunkan HP Android yang terkunci / app yang dimatikan.
 */
let app: App | null = null;
if (config.firebaseServiceAccount && existsSync(config.firebaseServiceAccount)) {
  app = initializeApp({ credential: cert(JSON.parse(readFileSync(config.firebaseServiceAccount, 'utf8'))) });
} else {
  console.warn('[push] FIREBASE_SERVICE_ACCOUNT tidak ditemukan — push dinonaktifkan');
}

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
