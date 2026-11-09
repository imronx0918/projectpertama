import { AppState, PermissionsAndroid, Platform, Vibration } from 'react-native';
import {
  mediaDevices,
  RTCIceCandidate,
  RTCPeerConnection,
  RTCSessionDescription,
  type MediaStream,
} from 'react-native-webrtc';
import InCallManager from 'react-native-incall-manager';
import * as Crypto from 'expo-crypto';
import { partnerOf, type PartnerId } from '@/config/couple';
import { useAuthStore } from '@/store/useAuthStore';
import { useCallStore, type CallKind, type EndReason } from '@/store/useCallStore';
import { getProfile } from '@/store/useProfileStore';
import { getIceServers } from './iceServers';
import { cancelIncomingCall, startOngoingCall, stopOngoingCall } from './callNotifications';
import {
  answerCall,
  createCall,
  getCall,
  listenCall,
  listenCandidates,
  listenIncoming,
  pushCandidate,
  setCallStatus,
  type CallDoc,
  type IceCandidateJSON,
  type Role,
} from './signaling';

/*
 * ┌──────────── Siklus hidup panggilan ────────────┐
 *  idle → outgoing → connecting → connected → ended → idle
 *  idle → incoming → connecting → connected → ended → idle
 * Semua transisi lewat `useCallStore`, CallScreen hanya "membaca".
 */

const RING_TIMEOUT_MS = 45_000;
const RECONNECT_GRACE_MS = 10_000;
const ENDED_SCREEN_MS = 1_800;

let pc: RTCPeerConnection | null = null;
let unsubs: Array<() => void> = [];
let pendingRemote: IceCandidateJSON[] = [];
let ringTimer: ReturnType<typeof setTimeout> | null = null;
let reconnectTimer: ReturnType<typeof setTimeout> | null = null;
let finishing = false;
/** Panggilan yang sedang diangkat (mis. dari tombol notifikasi) → jangan dibunyikan lagi */
let acceptingId: string | null = null;

const store = () => useCallStore.getState();
const me = () => useAuthStore.getState().me as PartnerId;

// ───────────────────────── Media ─────────────────────────

async function ensurePermissions(kind: CallKind) {
  if (Platform.OS !== 'android') return;
  const perms = [PermissionsAndroid.PERMISSIONS.RECORD_AUDIO];
  if (kind === 'video') perms.push(PermissionsAndroid.PERMISSIONS.CAMERA);
  const res = await PermissionsAndroid.requestMultiple(perms);
  if (Object.values(res).some((r) => r !== PermissionsAndroid.RESULTS.GRANTED)) {
    throw new Error('permission-denied');
  }
}

async function getLocalStream(kind: CallKind): Promise<MediaStream> {
  await ensurePermissions(kind);
  return mediaDevices.getUserMedia({
    // Echo cancellation, noise suppression & AGC sudah aktif default di libwebrtc Android
    audio: true,
    video:
      kind === 'video'
        ? { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 }, frameRate: { ideal: 30 } }
        : false,
  });
}

// ───────────────────── Peer connection ─────────────────────

/*
 * react-native-webrtc 124 tidak mem-publish typings `event-target-shim`-nya,
 * sehingga `addEventListener` hilang dari tipe. Helper kecil ini mengembalikan type-safety.
 */
interface PeerEvents {
  icecandidate: { candidate: RTCIceCandidate | null };
  track: { streams?: MediaStream[] };
  connectionstatechange: unknown;
}
function on<K extends keyof PeerEvents>(peer: RTCPeerConnection, type: K, fn: (e: PeerEvents[K]) => void) {
  (peer as unknown as { addEventListener: (t: string, f: (e: never) => void) => void }).addEventListener(type, fn);
}

async function createPeer(callId: string, role: Role) {
  const peer = new RTCPeerConnection({
    iceServers: await getIceServers(),
    iceCandidatePoolSize: 4,
    bundlePolicy: 'max-bundle',
  });

  on(peer, 'icecandidate', (e) => {
    if (!e.candidate) return;
    void pushCandidate(callId, role, {
      candidate: e.candidate.candidate,
      sdpMid: e.candidate.sdpMid ?? null,
      sdpMLineIndex: e.candidate.sdpMLineIndex ?? null,
    });
  });

  on(peer, 'track', (e) => {
    const stream = e.streams?.[0];
    if (stream) store().patch({ remoteStream: stream });
  });

  on(peer, 'connectionstatechange', () => {
    switch (peer.connectionState) {
      case 'connected':
        if (reconnectTimer) clearTimeout(reconnectTimer);
        reconnectTimer = null;
        store().patch({
          status: 'connected',
          reconnecting: false,
          startedAt: store().startedAt ?? Date.now(),
        });
        break;
      case 'disconnected':
        // Jaringan berpindah (WiFi → 4G) sering pulih sendiri; beri waktu sebelum menyerah.
        store().patch({ reconnecting: true });
        reconnectTimer ??= setTimeout(() => void hangUp('failed'), RECONNECT_GRACE_MS);
        break;
      case 'failed':
        void hangUp('failed');
        break;
    }
  });

  return peer;
}

async function addRemoteCandidate(c: IceCandidateJSON) {
  if (!pc) return;
  // Candidate bisa datang sebelum remote description di-set → antrikan.
  if (!pc.remoteDescription) {
    pendingRemote.push(c);
    return;
  }
  try {
    await pc.addIceCandidate(new RTCIceCandidate(c));
  } catch (e) {
    console.warn('[call] addIceCandidate', e);
  }
}

async function flushPendingCandidates() {
  const queue = pendingRemote;
  pendingRemote = [];
  for (const c of queue) await addRemoteCandidate(c);
}

function startAudio(kind: CallKind) {
  InCallManager.start({ media: kind === 'video' ? 'video' : 'audio' });
  InCallManager.setForceSpeakerphoneOn(kind === 'video');
  store().patch({ speakerOn: kind === 'video' });
}

function stopRinging() {
  Vibration.cancel();
  InCallManager.stopRingtone();
  InCallManager.stopRingback();
}

// ───────────────────────── Outgoing ─────────────────────────

export async function startCall(kind: CallKind) {
  if (store().status !== 'idle') return;
  const callId = Crypto.randomUUID();
  const callerId = me();
  store().patch({ status: 'outgoing', callId, kind, direction: 'outgoing', camOn: kind === 'video' });
  finishing = false;

  try {
    startAudio(kind);
    InCallManager.startRingback('_DTMF_');

    const stream = await getLocalStream(kind);
    store().patch({ localStream: stream });
    void startOngoingCall(callerName(partnerOf(callerId)), kind);

    pc = await createPeer(callId, 'caller');
    stream.getTracks().forEach((t) => pc!.addTrack(t, stream));

    const offer = await pc.createOffer({});
    await pc.setLocalDescription(offer);
    await createCall({
      id: callId,
      callerId,
      calleeId: partnerOf(callerId),
      kind,
      offer: { type: offer.type, sdp: offer.sdp },
    });

    unsubs.push(
      listenCall(callId, async (call) => {
        if (!call || !pc) return;
        if (call.answer && !pc.remoteDescription) {
          InCallManager.stopRingback();
          store().patch({ status: 'connecting' });
          await pc.setRemoteDescription(new RTCSessionDescription(call.answer));
          await flushPendingCandidates();
        }
        if (call.status === 'rejected') finish('rejected');
        if (call.status === 'ended') finish('ended');
      }),
      listenCandidates(callId, 'callee', addRemoteCandidate),
    );

    ringTimer = setTimeout(() => {
      if (store().status === 'outgoing') {
        void setCallStatus(callId, 'missed');
        finish('missed');
      }
    }, RING_TIMEOUT_MS);
  } catch (e) {
    console.warn('[call] startCall', e);
    void setCallStatus(callId, 'ended');
    finish('failed');
  }
}

// ───────────────────────── Incoming ─────────────────────────

/** Tampilkan layar Incoming custom (dipanggil oleh listener socket saat app hidup). */
export function presentIncoming(call: CallDoc, { ring }: { ring: boolean }) {
  const s = store();
  if (s.status !== 'idle') {
    if (s.callId !== call.id) void setCallStatus(call.id, 'rejected'); // sedang di panggilan lain
    return;
  }
  if (Date.now() - call.createdAt > RING_TIMEOUT_MS) return; // dokumen basi

  finishing = false;
  s.patch({
    status: 'incoming',
    callId: call.id,
    kind: call.kind,
    direction: 'incoming',
    camOn: call.kind === 'video',
  });

  if (ring && call.id !== acceptingId) {
    InCallManager.startRingtone('_DEFAULT_', [0, 700, 900], 'playback', 45);
    Vibration.vibrate([0, 600, 400, 600, 1400], true);
  }

  // Penelepon membatalkan, tak terangkat, atau ditolak dari tombol notifikasi
  unsubs.push(
    listenCall(call.id, (c) => {
      if (!c || c.status === 'ended') finish('ended');
      else if (c.status === 'missed') finish('missed');
      else if (c.status === 'rejected') finish('rejected');
    }),
  );
}

export async function acceptCall(callId = store().callId) {
  if (!callId || acceptingId === callId) return;
  acceptingId = callId;
  stopRinging();
  void cancelIncomingCall(callId);
  try {
    const call = await getCall(callId);
    stopRinging(); // jaga-jaga: socket bisa mengirim ulang call:incoming selagi menunggu
    if (!call || call.status !== 'ringing') return finish('ended');

    if (store().status === 'idle') presentIncoming(call, { ring: false });
    store().patch({ status: 'connecting' });
    startAudio(call.kind);

    const stream = await getLocalStream(call.kind);
    store().patch({ localStream: stream });
    void startOngoingCall(callerName(call.callerId), call.kind);

    pc = await createPeer(callId, 'callee');
    stream.getTracks().forEach((t) => pc!.addTrack(t, stream));

    await pc.setRemoteDescription(new RTCSessionDescription(call.offer));
    const answer = await pc.createAnswer();
    await pc.setLocalDescription(answer);
    await answerCall(callId, { type: answer.type, sdp: answer.sdp });

    unsubs.push(listenCandidates(callId, 'caller', addRemoteCandidate));
  } catch (e) {
    console.warn('[call] acceptCall', e);
    void setCallStatus(callId, 'ended');
    finish('failed');
  }
}

export function rejectCall() {
  const { callId } = store();
  if (callId) void setCallStatus(callId, 'rejected');
  finish('rejected');
}

export async function hangUp(reason: EndReason = 'ended') {
  const { callId, status } = store();
  if (callId) await setCallStatus(callId, status === 'outgoing' ? 'missed' : 'ended');
  finish(reason);
}

// ───────────────────────── Kontrol ─────────────────────────

export function toggleMic() {
  const { localStream, micOn } = store();
  localStream?.getAudioTracks().forEach((t) => (t.enabled = !micOn));
  store().patch({ micOn: !micOn });
}

export function toggleCamera() {
  const { localStream, camOn } = store();
  localStream?.getVideoTracks().forEach((t) => (t.enabled = !camOn));
  store().patch({ camOn: !camOn });
}

export function flipCamera() {
  const track = store().localStream?.getVideoTracks()[0];
  // API react-native-webrtc untuk menukar kamera depan/belakang tanpa renegosiasi
  (track as unknown as { _switchCamera?: () => void })?._switchCamera?.();
}

export function toggleSpeaker() {
  const next = !store().speakerOn;
  InCallManager.setForceSpeakerphoneOn(next);
  store().patch({ speakerOn: next });
}

// ───────────────────────── Cleanup ─────────────────────────

/** Idempotent: aman dipanggil berkali-kali (listener socket + tombol notifikasi + tombol layar). */
function finish(reason: EndReason) {
  if (finishing) return;
  finishing = true;
  acceptingId = null;
  const { callId, localStream } = store();

  stopRinging();
  if (ringTimer) clearTimeout(ringTimer);
  if (reconnectTimer) clearTimeout(reconnectTimer);
  ringTimer = reconnectTimer = null;

  unsubs.forEach((u) => u());
  unsubs = [];
  pendingRemote = [];

  localStream?.getTracks().forEach((t) => t.stop());
  pc?.close();
  pc = null;

  InCallManager.stop();
  void stopOngoingCall();
  if (callId) void cancelIncomingCall(callId);

  store().patch({ status: 'ended', endReason: reason, reconnecting: false, localStream: null, remoteStream: null });
  setTimeout(() => {
    if (store().status === 'ended') store().reset();
  }, ENDED_SCREEN_MS);
}

// ──────────────────── Wiring global (App) ────────────────────

/** Dengarkan panggilan masuk selama user login. */
export function watchIncomingCalls(who: PartnerId) {
  return listenIncoming(who, (call) => {
    // App aktif → layar custom + ringtone. App background → notifikasi panggilan (FCM) yang berdering.
    presentIncoming(call, { ring: AppState.currentState === 'active' });
  });
}

export const callerName = (id: PartnerId) => getProfile(id).nickname;
