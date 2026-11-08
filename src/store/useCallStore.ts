import { create } from 'zustand';
import type { MediaStream } from 'react-native-webrtc';

export type CallKind = 'video' | 'voice';
export type CallStatus = 'idle' | 'incoming' | 'outgoing' | 'connecting' | 'connected' | 'ended';
export type EndReason = 'ended' | 'rejected' | 'missed' | 'failed' | 'busy';

export interface CallState {
  status: CallStatus;
  callId: string | null;
  kind: CallKind;
  direction: 'incoming' | 'outgoing' | null;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  micOn: boolean;
  camOn: boolean;
  speakerOn: boolean;
  startedAt: number | null;
  reconnecting: boolean;
  endReason: EndReason | null;

  patch: (p: Partial<CallState>) => void;
  reset: () => void;
}

const initial = {
  status: 'idle' as CallStatus,
  callId: null,
  kind: 'video' as CallKind,
  direction: null,
  localStream: null,
  remoteStream: null,
  micOn: true,
  camOn: true,
  speakerOn: true,
  startedAt: null,
  reconnecting: false,
  endReason: null,
};

/** Tidak di-persist: MediaStream tidak bisa diserialisasi & state call itu efemeral. */
export const useCallStore = create<CallState>()((set) => ({
  ...initial,
  patch: (p) => set(p),
  reset: () => set(initial),
}));
