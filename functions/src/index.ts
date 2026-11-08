import { createHmac } from 'node:crypto';
import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';
import { getMessaging } from 'firebase-admin/messaging';
import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore';
import { HttpsError, onCall } from 'firebase-functions/v2/https';
import { setGlobalOptions } from 'firebase-functions/v2';
import { defineSecret, defineString } from 'firebase-functions/params';

initializeApp();
setGlobalOptions({ region: 'asia-southeast2', maxInstances: 2 });

/** Secret yang sama dengan `static-auth-secret` di turnserver.conf */
const TURN_SECRET = defineSecret('TURN_SECRET');
/** mis. turn.domainkamu.com */
const TURN_HOST = defineString('TURN_HOST');

const NICKNAMES: Record<string, string> = { imron: 'Mas Sayang', rofiatul: 'Dek Rofi' };

async function tokenOf(uid: string): Promise<string | undefined> {
  const snap = await getFirestore().doc(`users/${uid}`).get();
  return snap.get('fcmToken');
}

/** Panggilan baru → bangunkan HP penerima (data-only, high priority, TTL 30 dtk). */
export const onCallCreated = onDocumentCreated('calls/{callId}', async (event) => {
  const call = event.data?.data();
  if (!call || call.status !== 'ringing') return;
  const token = await tokenOf(call.calleeId);
  if (!token) return;
  await getMessaging().send({
    token,
    data: {
      type: 'incoming_call',
      callId: event.params.callId,
      kind: call.kind,
      callerName: NICKNAMES[call.callerId] ?? 'Kesayangan',
    },
    android: { priority: 'high', ttl: 30_000 },
  });
});

/** Penelepon membatalkan / tak terangkat → hentikan dering CallKeep di HP penerima. */
export const onCallUpdated = onDocumentUpdated('calls/{callId}', async (event) => {
  const before = event.data?.before.data();
  const after = event.data?.after.data();
  if (!before || !after || before.status !== 'ringing') return;
  if (after.status !== 'ended' && after.status !== 'missed') return;
  const token = await tokenOf(after.calleeId);
  if (!token) return;
  await getMessaging().send({
    token,
    data: { type: 'call_cancelled', callId: event.params.callId },
    android: { priority: 'high', ttl: 30_000 },
  });
});

/** Notifikasi chat saat app pasangan di background. */
export const onMessageCreated = onDocumentCreated('rooms/{roomId}/messages/{messageId}', async (event) => {
  const m = event.data?.data();
  if (!m) return;
  const partner = m.senderId === 'imron' ? 'rofiatul' : 'imron';
  const token = await tokenOf(partner);
  if (!token) return;
  const body = m.type === 'image' ? '📷 Mengirim foto' : m.type === 'love' ? '💗 Lagi kangen banget sama kamu' : String(m.text ?? '').slice(0, 140);
  await getMessaging().send({
    token,
    notification: { title: NICKNAMES[m.senderId] ?? 'Kita', body },
    android: { priority: 'high', notification: { channelId: 'chat', color: '#F48FB1', tag: 'kita-chat' } },
  });
});

/**
 * Kredensial TURN berumur pendek (TURN REST API / coturn `use-auth-secret`):
 *   username   = "<unix_expiry>:<uid>"
 *   credential = base64(HMAC-SHA1(secret, username))
 */
export const turnCredentials = onCall({ secrets: [TURN_SECRET] }, (req) => {
  if (!req.auth) throw new HttpsError('unauthenticated', 'Login dulu ya');
  const ttl = 6 * 3600;
  const username = `${Math.floor(Date.now() / 1000) + ttl}:${req.auth.uid}`;
  const credential = createHmac('sha1', TURN_SECRET.value()).update(username).digest('base64');
  const host = TURN_HOST.value();
  return {
    ttl,
    iceServers: [
      { urls: [`stun:${host}:3478`, 'stun:stun.l.google.com:19302'] },
      {
        urls: [`turn:${host}:3478?transport=udp`, `turn:${host}:3478?transport=tcp`, `turns:${host}:5349?transport=tcp`],
        username,
        credential,
      },
    ],
  };
});
