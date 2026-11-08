import { useEffect, useState } from 'react';
import { useChatStore } from '@/store/useChatStore';

/** true selama sinyal "mengetik" terakhir < ttl ms (otomatis padam jika pasangan menutup app). */
export function usePartnerTyping(ttl = 6000) {
  const ping = useChatStore((s) => s.partnerTypingPing);
  const [typing, setTypingState] = useState(false);

  useEffect(() => {
    const left = ping ? ttl - (Date.now() - ping) : 0;
    if (left <= 0) {
      setTypingState(false);
      return;
    }
    setTypingState(true);
    const t = setTimeout(() => setTypingState(false), left);
    return () => clearTimeout(t);
  }, [ping, ttl]);

  return typing;
}
