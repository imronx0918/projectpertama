import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { zustandStorage } from '@/lib/storage';
import type { Message } from '@/types/chat';

interface ChatState {
  /** Pesan dari server, urut terbaru → terlama (cocok untuk FlatList inverted) */
  messages: Message[];
  /** Pesan lokal yang belum sampai server (mis. foto yang masih upload) */
  outbox: Message[];
  /** Waktu lokal terakhir kali kita menerima sinyal "sedang mengetik" */
  partnerTypingPing: number | null;
  partnerLastReadAt: number;

  setMessages: (m: Message[]) => void;
  addOutbox: (m: Message) => void;
  patchOutbox: (id: string, patch: Partial<Message>) => void;
  removeOutbox: (id: string) => void;
  setRoom: (s: { partnerTypingPing: number | null; partnerLastReadAt: number }) => void;
  clear: () => void;
}

export const useChatStore = create<ChatState>()(
  persist(
    (set) => ({
      messages: [],
      outbox: [],
      partnerTypingPing: null,
      partnerLastReadAt: 0,

      setMessages: (messages) => set({ messages }),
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
      // Cache 150 pesan terakhir → chat langsung muncul saat app dibuka (0 ms loading)
      partialize: (s) => ({
        messages: s.messages.filter((m) => !m.pending).slice(0, 150),
        partnerLastReadAt: s.partnerLastReadAt,
      }),
    },
  ),
);
