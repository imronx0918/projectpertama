import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  type FirebaseFirestoreTypes,
} from '@react-native-firebase/firestore';
import { db } from '@/lib/firebase';
import type { PartnerId } from '@/config/couple';
import type { CallKind } from '@/store/useCallStore';

/*
 * Signaling via Firestore (bukan Socket.io):
 *   calls/{callId}                    { callerId, calleeId, kind, status, offer, answer?, createdAt }
 *   calls/{callId}/callerCandidates   ICE candidate milik penelepon
 *   calls/{callId}/calleeCandidates   ICE candidate milik penerima
 * Cloud Function `onCallCreated` mengirim FCM high-priority → CallKeep berdering walau HP terkunci.
 */
export type RemoteCallStatus = 'ringing' | 'accepted' | 'rejected' | 'ended' | 'missed';
export type Role = 'caller' | 'callee';
export interface SDP {
  type: string;
  sdp: string;
}
export interface IceCandidateJSON {
  candidate: string;
  sdpMid: string | null;
  sdpMLineIndex: number | null;
}
export interface CallDoc {
  id: string;
  callerId: PartnerId;
  calleeId: PartnerId;
  kind: CallKind;
  status: RemoteCallStatus;
  offer: SDP;
  answer?: SDP;
  createdAt: number;
}

const callRef = (id: string) => doc(db, 'calls', id);
const candidatesCol = (id: string, role: Role) => collection(db, 'calls', id, `${role}Candidates`);

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function toCall(id: string, x: any): CallDoc {
  return {
    id,
    callerId: x.callerId,
    calleeId: x.calleeId,
    kind: x.kind,
    status: x.status,
    offer: x.offer,
    answer: x.answer,
    createdAt: x.createdAt?.toMillis?.() ?? Date.now(),
  };
}

export const createCall = (c: Pick<CallDoc, 'id' | 'callerId' | 'calleeId' | 'kind' | 'offer'>) =>
  setDoc(callRef(c.id), { ...c, status: 'ringing', createdAt: serverTimestamp() });

export const answerCall = (id: string, answer: SDP) =>
  updateDoc(callRef(id), { answer, status: 'accepted', acceptedAt: serverTimestamp() });

export const setCallStatus = (id: string, status: RemoteCallStatus) =>
  updateDoc(callRef(id), { status, [`${status}At`]: serverTimestamp() }).catch(() => undefined);

export async function getCall(id: string): Promise<CallDoc | null> {
  const snap = await getDoc(callRef(id));
  const data = snap.data();
  return data ? toCall(id, data) : null;
}

export const listenCall = (id: string, cb: (c: CallDoc | null) => void) =>
  onSnapshot(callRef(id), (snap) => {
    const data = snap.data();
    cb(data ? toCall(id, data) : null);
  });

export const pushCandidate = (id: string, role: Role, c: IceCandidateJSON) =>
  addDoc(candidatesCol(id, role), c).catch(() => undefined);

export const listenCandidates = (id: string, role: Role, cb: (c: IceCandidateJSON) => void) =>
  onSnapshot(candidatesCol(id, role), (snap) =>
    snap.docChanges().forEach((ch: FirebaseFirestoreTypes.DocumentChange) => {
      if (ch.type === 'added') cb(ch.doc.data() as IceCandidateJSON);
    }),
  );

/** Panggilan masuk saat app sedang terbuka/hidup di background. */
export const listenIncoming = (me: PartnerId, cb: (c: CallDoc) => void) =>
  onSnapshot(
    query(collection(db, 'calls'), where('calleeId', '==', me), where('status', '==', 'ringing')),
    (snap) =>
      snap.docChanges().forEach((ch: FirebaseFirestoreTypes.DocumentChange) => {
        if (ch.type === 'added') cb(toCall(ch.doc.id, ch.doc.data()));
      }),
  );
