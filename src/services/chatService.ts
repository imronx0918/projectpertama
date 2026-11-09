import * as Crypto from 'expo-crypto';
import type { PartnerId } from '@/config/couple';
import { api } from '@/lib/api';
import { getSocket, request } from '@/lib/socket';
import { useChatStore } from '@/store/useChatStore';
import type { Message } from '@/types/chat';

/*
 * Protokol Socket.io (lihat server/src/socket.ts):
 *   → message:send {id,type,text?,imageUrl?,width?,height?}  ← ack {ok, message}
 *   → messages:sync {since}                                   ← ack Message[]
 *   → typing {on} · read
 *   ← message:new · room:typing {on} · room:read {at} · room:state {partnerLastReadAt}
 */
const store = useChatStore.getState;

/** Kirim satu pesan dari outbox. Gagal = tetap di outbox, dicoba lagi saat reconnect. */
async function deliver(m: Message) {
  try {
    const res = await request<{ ok: boolean; message?: Message }>('message:send', {
      id: m.id,
      type: m.type,
      text: m.text,
      imageUrl: m.imageUrl,
      width: m.width,
      height: m.height,
    });
    if (res.ok && res.message) {
      store().upsertMessages([res.message]);
      store().removeOutbox(m.id);
    } else if (!res.ok) {
      store().patchOutbox(m.id, { failed: true });
    }
  } catch {
    /* offline / timeout */
  }
}

function flushOutbox() {
  for (const m of store().outbox) {
    if (m.failed || (m.type === 'image' && !m.imageUrl)) continue;
    void deliver(m);
  }
}

async function syncMissed() {
  try {
    const since = store().messages[0]?.createdAt ?? 0;
    store().upsertMessages(await request<Message[]>('messages:sync', { since }));
  } catch {
    /* dicoba lagi saat reconnect berikutnya */
  }
}

/** Pasang listener realtime chat. Dipanggil sekali oleh useChatSync. */
export function attachChat() {
  const s = getSocket();
  const onNew = (m: Message) => store().upsertMessages([m]);
  const onTyping = ({ on }: { on: boolean }) => store().setRoom({ partnerTypingPing: on ? Date.now() : null });
  const onRead = ({ at }: { at: number }) => store().setRoom({ partnerLastReadAt: at });
  const onState = ({ partnerLastReadAt }: { partnerLastReadAt: number }) => store().setRoom({ partnerLastReadAt });
  const onConnect = () => {
    void syncMissed();
    flushOutbox();
  };

  s.on('message:new', onNew);
  s.on('room:typing', onTyping);
  s.on('room:read', onRead);
  s.on('room:state', onState);
  s.on('connect', onConnect);
  if (s.connected) onConnect();

  return () => {
    s.off('message:new', onNew);
    s.off('room:typing', onTyping);
    s.off('room:read', onRead);
    s.off('room:state', onState);
    s.off('connect', onConnect);
  };
}

/** Pesan langsung tampil (optimistic) lalu dikirim; offline pun aman. */
function queue(m: Omit<Message, 'createdAt' | 'pending'>) {
  const msg: Message = { ...m, createdAt: Date.now(), pending: true };
  store().addOutbox(msg);
  void deliver(msg);
}

export const sendText = (me: PartnerId, text: string) =>
  queue({ id: Crypto.randomUUID(), senderId: me, type: 'text', text });

export const sendLove = (me: PartnerId) => queue({ id: Crypto.randomUUID(), senderId: me, type: 'love' });

export async function sendImage(
  me: PartnerId,
  asset: { uri: string; width: number; height: number; mimeType?: string },
) {
  const id = Crypto.randomUUID();
  const msg: Message = {
    id,
    senderId: me,
    type: 'image',
    localUri: asset.uri,
    width: asset.width,
    height: asset.height,
    createdAt: Date.now(),
    pending: true,
  };
  store().addOutbox(msg);
  try {
    const form = new FormData();
    const type = asset.mimeType ?? 'image/jpeg';
    // Format file khas React Native untuk multipart upload
    form.append('file', { uri: asset.uri, name: `${id}.${type.split('/')[1] ?? 'jpg'}`, type } as unknown as Blob);
    const { url } = await api<{ url: string }>('/upload', { method: 'POST', body: form });
    store().patchOutbox(id, { imageUrl: url });
    await deliver({ ...msg, imageUrl: url });
  } catch (e) {
    console.warn('[chat] sendImage', e);
    store().patchOutbox(id, { failed: true });
  }
}

/** volatile: kalau offline dibuang saja — status "mengetik" basi tidak berguna. */
export const setTyping = (_me: PartnerId, on: boolean) => getSocket().volatile.emit('typing', { on });

export const markRead = (_me: PartnerId) => getSocket().emit('read');
