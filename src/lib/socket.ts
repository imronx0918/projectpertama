import { io, type Socket } from 'socket.io-client';
import { API_URL } from '@/config/env';

let socket: Socket | null = null;

/** Satu koneksi WebSocket untuk chat + signaling. Reconnect otomatis dengan backoff. */
export function getSocket(): Socket {
  socket ??= io(API_URL, {
    autoConnect: false,
    transports: ['websocket'],
    reconnectionDelay: 800,
    reconnectionDelayMax: 8000,
  });
  return socket;
}

export function connectSocket(token: string, onUnauthorized: () => void) {
  const s = getSocket();
  s.auth = { token };
  s.off('connect_error');
  s.on('connect_error', (e) => {
    if (e.message === 'unauthorized') onUnauthorized();
  });
  if (!s.connected) s.connect();
}

export const disconnectSocket = () => socket?.disconnect();

/** emit + tunggu balasan server (ack). Jika offline, socket.io menahan event sampai tersambung. */
export const request = <T>(event: string, payload?: unknown, timeout = 8000): Promise<T> =>
  getSocket().timeout(timeout).emitWithAck(event, payload);
