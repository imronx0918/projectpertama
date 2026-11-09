import type { PartnerId } from '@/config/couple';
import { getSocket, request } from '@/lib/socket';
import type { CallKind } from '@/store/useCallStore';

/*
 * Signaling via Socket.io ke server-mu (server/src/socket.ts).
 * API-nya sengaja sama dengan versi Firestore sebelumnya → callManager.ts tidak berubah.
 * Server juga mengirim FCM high-priority → notifikasi panggilan berdering walau HP terkunci.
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

export async function createCall(c: Pick<CallDoc, 'id' | 'callerId' | 'calleeId' | 'kind' | 'offer'>) {
  const res = await request<{ ok: boolean }>('call:create', c);
  if (!res.ok) throw new Error('call-create-rejected');
}

export async function answerCall(callId: string, answer: SDP) {
  const res = await request<{ ok: boolean }>('call:answer', { callId, answer });
  if (!res.ok) throw new Error('call-answer-rejected');
}

export async function setCallStatus(callId: string, status: RemoteCallStatus) {
  getSocket().emit('call:status', { callId, status });
}

export const getCall = (callId: string) => request<CallDoc | null>('call:get', { callId }).catch(() => null);

export function listenCall(id: string, cb: (c: CallDoc | null) => void) {
  const s = getSocket();
  const handler = (c: CallDoc) => {
    if (c.id === id) cb(c);
  };
  s.on('call:update', handler);
  return () => {
    s.off('call:update', handler);
  };
}

export async function pushCandidate(callId: string, role: Role, candidate: IceCandidateJSON) {
  getSocket().emit('call:ice', { callId, role, candidate });
}

/** Candidate realtime + yang sudah di-buffer server sebelum kita terhubung. */
export function listenCandidates(callId: string, role: Role, cb: (c: IceCandidateJSON) => void) {
  const seen = new Set<string>();
  const deliver = (c: IceCandidateJSON) => {
    if (seen.has(c.candidate)) return;
    seen.add(c.candidate);
    cb(c);
  };
  const s = getSocket();
  const handler = (e: { callId: string; role: Role; candidate: IceCandidateJSON }) => {
    if (e.callId === callId && e.role === role) deliver(e.candidate);
  };
  s.on('call:ice', handler);
  request<IceCandidateJSON[]>('call:candidates', { callId, role })
    .then((list) => list.forEach(deliver))
    .catch(() => undefined);
  return () => {
    s.off('call:ice', handler);
  };
}

/** Panggilan masuk (server juga mengirim ulang yang masih berdering saat kita baru tersambung). */
export function listenIncoming(_me: PartnerId, cb: (c: CallDoc) => void) {
  const s = getSocket();
  s.on('call:incoming', cb);
  return () => {
    s.off('call:incoming', cb);
  };
}
