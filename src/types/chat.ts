import type { PartnerId } from '@/config/couple';

export type MessageType = 'text' | 'image' | 'love';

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
  createdAt: number;
  /** true = belum dikonfirmasi server (latency compensation Firestore) */
  pending?: boolean;
  failed?: boolean;
}

export type ReadState = 'pending' | 'sent' | 'read';
