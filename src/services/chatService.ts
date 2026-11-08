import {
  collection,
  doc,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  type FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import { getDownloadURL, putFile, ref } from '@react-native-firebase/storage';
import * as Crypto from 'expo-crypto';
import { db, storage } from '@/lib/firebase';
import { ROOM_ID, partnerOf, type PartnerId } from '@/config/couple';
import { useChatStore } from '@/store/useChatStore';
import type { Message } from '@/types/chat';

/*
 * Skema Firestore:
 *   rooms/kita                 { typing: {imron: ts|null, rofiatul: ts|null}, lastRead: {imron: ts, rofiatul: ts} }
 *   rooms/kita/messages/{id}   { senderId, type, text?, imageUrl?, width?, height?, createdAt, clientTs }
 */
const roomRef = () => doc(db, 'rooms', ROOM_ID);
const messagesCol = () => collection(db, 'rooms', ROOM_ID, 'messages');

const noop = () => undefined;

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const toMillis = (v: any, fallback: number): number =>
  v && typeof v.toMillis === 'function' ? v.toMillis() : fallback;

/** Firestore menolak `undefined` — buang field kosong. */
const clean = <T extends object>(o: T) =>
  Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined)) as Partial<T>;

export function subscribeMessages(onChange: (messages: Message[]) => void, max = 150) {
  const q = query(messagesCol(), orderBy('createdAt', 'desc'), limit(max));
  return onSnapshot(
    q,
    // metadata changes → status "pending" berubah jadi "terkirim" tanpa reload
    { includeMetadataChanges: true },
    (snap) => {
      const list: Message[] = snap.docs.map((d: FirebaseFirestoreTypes.QueryDocumentSnapshot) => {
        const x = d.data();
        return {
          id: d.id,
          senderId: x.senderId,
          type: x.type,
          text: x.text,
          imageUrl: x.imageUrl,
          width: x.width,
          height: x.height,
          createdAt: toMillis(x.createdAt, x.clientTs ?? Date.now()),
          pending: d.metadata.hasPendingWrites,
        };
      });
      list.sort((a, b) => b.createdAt - a.createdAt);
      onChange(list);
    },
    (err) => console.warn('[chat] messages listener', err),
  );
}

function writeMessage(m: Omit<Message, 'createdAt' | 'pending' | 'localUri' | 'failed'>) {
  return setDoc(doc(messagesCol(), m.id), {
    ...clean(m),
    createdAt: serverTimestamp(),
    clientTs: Date.now(),
  });
}

/**
 * Tidak di-`await` oleh UI: Firestore sudah menampilkan pesan secara lokal
 * (latency compensation) dan akan sync otomatis walau sedang offline.
 */
export function sendText(me: PartnerId, text: string) {
  writeMessage({ id: Crypto.randomUUID(), senderId: me, type: 'text', text }).catch((e) =>
    console.warn('[chat] sendText', e),
  );
}

export function sendLove(me: PartnerId) {
  writeMessage({ id: Crypto.randomUUID(), senderId: me, type: 'love' }).catch(noop);
}

export async function sendImage(me: PartnerId, asset: { uri: string; width: number; height: number }) {
  const id = Crypto.randomUUID();
  const { addOutbox, patchOutbox, removeOutbox } = useChatStore.getState();
  addOutbox({
    id,
    senderId: me,
    type: 'image',
    localUri: asset.uri,
    width: asset.width,
    height: asset.height,
    createdAt: Date.now(),
    pending: true,
  });
  try {
    const fileRef = ref(storage, `rooms/${ROOM_ID}/images/${id}.jpg`);
    await putFile(fileRef, asset.uri, { contentType: 'image/jpeg' });
    const imageUrl = await getDownloadURL(fileRef);
    await writeMessage({ id, senderId: me, type: 'image', imageUrl, width: asset.width, height: asset.height });
    removeOutbox(id);
  } catch (e) {
    console.warn('[chat] sendImage', e);
    patchOutbox(id, { failed: true });
  }
}

export const setTyping = (me: PartnerId, on: boolean) =>
  setDoc(roomRef(), { typing: { [me]: on ? serverTimestamp() : null } }, { merge: true }).catch(noop);

export const markRead = (me: PartnerId) =>
  setDoc(roomRef(), { lastRead: { [me]: serverTimestamp() } }, { merge: true }).catch(noop);

export function subscribeRoom(me: PartnerId) {
  const p = partnerOf(me);
  let lastTypingValue: number | null = null;
  return onSnapshot(roomRef(), (snap) => {
    const x = snap.data() ?? {};
    const typingTs = x.typing?.[p] ? toMillis(x.typing[p], Date.now()) : null;
    const prev = useChatStore.getState().partnerTypingPing;
    // Pakai waktu *terima* lokal, bukan jam server → kebal clock skew antar HP
    const ping = typingTs === null ? null : typingTs !== lastTypingValue ? Date.now() : prev;
    lastTypingValue = typingTs;
    useChatStore.getState().setRoom({
      partnerTypingPing: ping,
      partnerLastReadAt: toMillis(x.lastRead?.[p], 0),
    });
  });
}
