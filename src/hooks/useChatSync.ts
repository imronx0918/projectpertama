import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import type { PartnerId } from '@/config/couple';
import { attachChat, markRead, setTyping } from '@/services/chatService';
import { useChatStore } from '@/store/useChatStore';

/** Sinkronisasi realtime pesan + typing + read receipt selama ChatScreen terpasang. */
export function useChatSync(me: PartnerId) {
  const lastMarked = useRef<string | null>(null);

  useEffect(() => {
    const detach = attachChat();

    const maybeMarkRead = () => {
      if (AppState.currentState !== 'active') return;
      const newestFromPartner = useChatStore.getState().messages.find((m) => m.senderId !== me);
      if (newestFromPartner && newestFromPartner.id !== lastMarked.current) {
        lastMarked.current = newestFromPartner.id;
        markRead(me);
      }
    };
    maybeMarkRead();

    const offStore = useChatStore.subscribe((s, prev) => {
      if (s.messages !== prev.messages) maybeMarkRead();
    });
    const appSub = AppState.addEventListener('change', (s) => {
      if (s === 'active') maybeMarkRead();
      else setTyping(me, false);
    });

    return () => {
      detach();
      offStore();
      appSub.remove();
      setTyping(me, false);
    };
  }, [me]);
}
