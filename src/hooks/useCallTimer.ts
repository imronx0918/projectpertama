import { useEffect, useState } from 'react';
import { formatDuration } from '@/lib/format';

export function useCallTimer(startedAt: number | null) {
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    if (!startedAt) return;
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, [startedAt]);
  return startedAt ? formatDuration(Math.max(0, Math.floor((now - startedAt) / 1000))) : '00:00';
}
