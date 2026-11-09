import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '@/lib/storage';
import type { Message } from '@/types/chat';

interface RoomState {
  /** Waktu lokal terakhir kali kita menerima sinyal "sedang mengetik" */
  partnerTypingPing: number | null;
  partnerLastReadAt: number;
}

interface ChatState extends RoomState {
  /** Pesan dari server, urut terbaru → terlama (cocok untuk FlatList inverted) */
  messages: Message[];
  /** Pesan yang belum dikonfirmasi server — dikirim ulang otomatis saat online */
  outbox: Message[];

  upsertMessages: (list: Message[]) => void;
  addOutbox: (m: Message) => void;
  patchOutbox: (id: string, patch: Partial<Message>) => void;
  removeOutbox: (id: string) => void;
  setRoom: (s: Partial<RoomState>) => void;
  clear: () => void;
}

const MAX_CACHED = 300;

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [],
      outbox: [],
      partnerTypingPing: null,
      partnerLastReadAt: 0,

      upsertMessages: (list) =>
        set((s) => {
          if (!list.length) return s;
          const byId = new Map(s.messages.map((m) => [m.id, m]));
          for (const m of list) byId.set(m.id, m);
          return { messages: [...byId.values()].sort((a, b) => b.createdAt - a.createdAt).slice(0, MAX_CACHED) };
        }),
      addOutbox: (m) => set((s) => ({ outbox: [m, ...s.outbox] })),
      patchOutbox: (id, patch) =>
        set((s) => ({ outbox: s.outbox.map((m) => (m.id === id ? { ...m, ...patch } : m)) })),
      removeOutbox: (id) => set((s) => ({ outbox: s.outbox.filter((m) => m.id !== id) })),
      setRoom: (room) => set(room),
      clear: () => set({ messages: [], outbox: [], partnerTypingPing: null, partnerLastReadAt: 0 }),
    }),
    {
      name: 'kita.chat',
      storage: createJSONStorage(() => zustandStorage),
      // Cache pesan → chat langsung muncul saat app dibuka; outbox ikut disimpan agar
      // pesan yang ditulis saat offline tetap terkirim walau app sempat ditutup.
      partialize: (s) => ({
        messages: s.messages.slice(0, 150),
        partnerLastReadAt: s.partnerLastReadAt,
        // Upload foto yang terputus tidak bisa dilanjutkan → tandai gagal
        outbox: s.outbox.map((m) => (m.type === 'image' && !m.imageUrl ? { ...m, failed: true } : m)),
      }),
    },
  ),
);
