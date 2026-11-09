import type { Server, Socket } from 'socket.io';
import { config, partnerOf, type UserId } from './config';
import { verifyToken } from './auth';
import { calls, messages, users, type Call, type CallStatus, type MessageType } from './db';
import { sendPush } from './push';

const RING_MS = 45_000;
const FINAL: ReadonlySet<CallStatus> = new Set(['rejected', 'ended', 'missed']);
const room = (u: UserId) => `user:${u}`;

type Ack<T = unknown> = (res: T) => void;
const safeAck = <T>(ack: unknown): Ack<T> => (typeof ack === 'function' ? (ack as Ack<T>) : () => undefined);

// ───────── Presence: apakah app pasangan sedang terbuka di layar? ─────────
const presence = new Map<UserId, Map<string, boolean>>();
const setPresence = (u: UserId, socketId: string, active: boolean) => {
  if (!presence.has(u)) presence.set(u, new Map());
  presence.get(u)!.set(socketId, active);
};
const isActive = (u: UserId) => [...(presence.get(u)?.values() ?? [])].some(Boolean);

// ───────── Buffer ICE candidate per panggilan ─────────
// Callee yang baru "dibangunkan" push belum terhubung saat caller mengirim candidate,
// jadi server menyimpannya sebentar dan menyerahkan semuanya saat callee siap.
interface Candidate {
  candidate: string;
  sdpMid: string | null;
  sdpMLineIndex: number | null;
}
const ice = new Map<string, { caller: Candidate[]; callee: Candidate[]; t: number }>();
const iceOf = (id: string) => {
  let e = ice.get(id);
  if (!e) ice.set(id, (e = { caller: [], callee: [], t: Date.now() }));
  return e;
};
setInterval(() => {
  for (const [id, e] of ice) if (Date.now() - e.t > 10 * 60_000) ice.delete(id);
}, 60_000).unref();

let ioRef: Server | null = null;

const broadcastCall = (c: Call) => ioRef?.to(room(c.callerId)).to(room(c.calleeId)).emit('call:update', c);

function changeStatus(id: string, status: CallStatus) {
  const before = calls.get(id);
  if (!before || FINAL.has(before.status)) return false;
  calls.setStatus(id, status);
  broadcastCall(calls.get(id)!);
  // Dibatalkan saat masih berdering → hentikan dering notifikasi di HP penerima
  if (before.status === 'ringing' && (status === 'ended' || status === 'missed')) {
    void sendPush(before.calleeId, {
      data: { type: 'call_cancelled', callId: id },
      android: { priority: 'high', ttl: 30_000 },
    });
  }
  return true;
}

/** Tombol "Tolak" di notifikasi HP (app tidak tersambung socket) → lewat REST. */
export function rejectCallByCallee(uid: UserId, callId: string): boolean {
  const c = calls.get(callId);
  if (!c || c.calleeId !== uid || c.status !== 'ringing') return false;
  return changeStatus(callId, 'rejected');
}

export function registerSocket(io: Server) {
  ioRef = io;
  io.use((socket, next) => {
    const uid = verifyToken(socket.handshake.auth?.token);
    if (!uid) return next(new Error('unauthorized'));
    socket.data.uid = uid;
    next();
  });

  io.on('connection', (socket: Socket) => {
    const me = socket.data.uid as UserId;
    const partner = partnerOf(me);
    void socket.join(room(me));
    setPresence(me, socket.id, true);

    socket.emit('room:state', { partnerLastReadAt: users.get(partner)?.last_read ?? 0 });
    // App baru dibuka karena push panggilan → langsung serahkan panggilan yang masih berdering
    for (const c of calls.ringingFor(me, Date.now() - RING_MS)) socket.emit('call:incoming', c);

    socket.on('presence', (p: { active?: boolean }) => setPresence(me, socket.id, !!p?.active));

    // ───────────── Chat ─────────────

    socket.on('messages:sync', (p: { since?: number }, ack) => {
      const since = Number(p?.since) || 0;
      safeAck(ack)(since > 0 ? messages.since(since) : messages.latest(150));
    });

    socket.on('message:send', (m: Record<string, unknown>, ack) => {
      const reply = safeAck<{ ok: boolean; message?: unknown }>(ack);
      const type = m?.type as MessageType;
      const valid =
        typeof m?.id === 'string' &&
        m.id.length <= 64 &&
        (type === 'love' ||
          (type === 'text' && typeof m.text === 'string' && m.text.trim().length > 0 && m.text.length <= 4000) ||
          (type === 'image' && typeof m.imageUrl === 'string' && m.imageUrl.startsWith('/media/')));
      if (!valid) return reply({ ok: false });

      const { message, created } = messages.insert({
        id: m.id as string,
        senderId: me,
        type,
        text: type === 'text' ? (m.text as string) : undefined,
        imageUrl: type === 'image' ? (m.imageUrl as string) : undefined,
        width: typeof m.width === 'number' ? m.width : undefined,
        height: typeof m.height === 'number' ? m.height : undefined,
      });
      reply({ ok: true, message });
      if (!created) return; // kiriman ulang (reconnect) — sudah pernah disebarkan

      io.to(room(partner)).emit('message:new', message);
      if (!isActive(partner)) {
        const body =
          type === 'image' ? '📷 Mengirim foto' : type === 'love' ? '💗 Lagi kangen banget sama kamu' : message.text!.slice(0, 140);
        void sendPush(partner, {
          notification: { title: config.nicknames[me], body },
          android: { priority: 'high', notification: { channelId: 'chat', color: '#F48FB1', tag: 'kita-chat' } },
        });
      }
    });

    socket.on('typing', (p: { on?: boolean }) => io.to(room(partner)).emit('room:typing', { on: !!p?.on }));

    socket.on('read', () => {
      const at = Date.now();
      users.setLastRead(me, at);
      io.to(room(partner)).emit('room:read', { at });
    });

    // ───────────── Signaling WebRTC ─────────────

    socket.on('call:create', (c: Partial<Call>, ack) => {
      const reply = safeAck<{ ok: boolean }>(ack);
      if (
        typeof c?.id !== 'string' ||
        c.callerId !== me ||
        c.calleeId !== partner ||
        (c.kind !== 'video' && c.kind !== 'voice') ||
        typeof c.offer?.sdp !== 'string'
      ) {
        return reply({ ok: false });
      }
      calls.insert({ id: c.id, callerId: me, calleeId: partner, kind: c.kind, offer: c.offer });
      iceOf(c.id);
      reply({ ok: true });

      io.to(room(partner)).emit('call:incoming', calls.get(c.id));
      void sendPush(partner, {
        data: { type: 'incoming_call', callId: c.id, kind: c.kind, callerName: config.nicknames[me] },
        android: { priority: 'high', ttl: 30_000 },
      });

      const id = c.id;
      setTimeout(() => {
        if (calls.get(id)?.status === 'ringing') changeStatus(id, 'missed');
      }, RING_MS + 5_000).unref();
    });

    socket.on('call:get', (p: { callId?: string }, ack) => {
      const c = calls.get(String(p?.callId));
      safeAck(ack)(c && (c.callerId === me || c.calleeId === me) ? c : null);
    });

    socket.on('call:answer', (p: { callId?: string; answer?: { type: string; sdp: string } }, ack) => {
      const reply = safeAck<{ ok: boolean }>(ack);
      const c = calls.get(String(p?.callId));
      if (!c || c.calleeId !== me || c.status !== 'ringing' || typeof p.answer?.sdp !== 'string') {
        return reply({ ok: false });
      }
      calls.setAnswer(c.id, p.answer);
      broadcastCall(calls.get(c.id)!);
      reply({ ok: true });
    });

    socket.on('call:status', (p: { callId?: string; status?: CallStatus }) => {
      const c = calls.get(String(p?.callId));
      if (!c || (c.callerId !== me && c.calleeId !== me)) return;
      if (p.status && FINAL.has(p.status)) changeStatus(c.id, p.status);
    });

    socket.on('call:ice', (p: { callId?: string; role?: 'caller' | 'callee'; candidate?: Candidate }) => {
      if (typeof p?.callId !== 'string' || (p.role !== 'caller' && p.role !== 'callee') || !p.candidate) return;
      const list = iceOf(p.callId)[p.role];
      if (list.length < 100) list.push(p.candidate);
      io.to(room(partner)).emit('call:ice', { callId: p.callId, role: p.role, candidate: p.candidate });
    });

    socket.on('call:candidates', (p: { callId?: string; role?: 'caller' | 'callee' }, ack) => {
      const e = ice.get(String(p?.callId));
      safeAck(ack)(e && (p.role === 'caller' || p.role === 'callee') ? e[p.role] : []);
    });

    socket.on('disconnect', () => {
      presence.get(me)?.delete(socket.id);
      if (!presence.get(me)?.size) io.to(room(partner)).emit('room:typing', { on: false });
    });
  });
}
