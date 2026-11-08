import { useEffect, useRef } from 'react';
import { AppState } from 'react-native';
import type { PartnerId } from '@/config/couple';
import { markRead, setTyping, subscribeMessages, subscribeRoom } from '@/services/chatService';
import { useChatStore } from '@/store/useChatStore';

/** Sinkronisasi realtime pesan + room (typing & read receipt) selama ChatScreen terpasang. */
export function useChatSync(me: PartnerId) {
  const lastMarked = useRef<string | null>(null);

  useEffect(() => {
    const offMessages = subscribeMessages((list) => {
      useChatStore.getState().setMessages(list);
      maybeMarkRead();
    });
    const offRoom = subscribeRoom(me);

    function maybeMarkRead() {
      if (AppState.currentState !== 'active') return;
      const newestFromPartner = useChatStore.getState().messages.find((m) => m.senderId !== me);
      if (newestFromPartner && newestFromPartner.id !== lastMarked.current) {
        lastMarked.current = newestFromPartner.id;
        void markRead(me);
      }
    }

    const appSub = AppState.addEventListener('change', (s) => {
      if (s === 'active') maybeMarkRead();
      else void setTyping(me, false);
    });

    return () => {
      offMessages();
      offRoom();
      appSub.remove();
      void setTyping(me, false);
    };
  }, [me]);
}
