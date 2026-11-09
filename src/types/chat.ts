import type { PartnerId } from '@/config/couple';

export type MessageType = 'text' | 'image' | 'love' | 'emote' | 'nickname';
export type NicknameStatus = 'pending' | 'approved' | 'rejected';

export interface MessageMeta {
  /** type 'emote' */
  emote?: string;
  /** type 'nickname': nama siapa yang diubah, menjadi apa, dan statusnya */
  target?: PartnerId;
  nickname?: string;
  previous?: string;
  status?: NicknameStatus;
}

export interface Message {
  id: string;
  senderId: PartnerId;
  type: MessageType;
  text?: string;
  imageUrl?: string;
  /** Hanya di sisi pengirim, selama foto masih di-upload */
  localUri?: string;
  width?: number;
  height?: number;
  meta?: MessageMeta;
  createdAt: number;
  /** true = belum dikonfirmasi server (masih di outbox) */
  pending?: boolean;
  failed?: boolean;
}

export type ReadState = 'pending' | 'sent' | 'read';
