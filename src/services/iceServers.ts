import { httpsCallable } from '@react-native-firebase/functions';
import { functions } from '@/lib/firebase';

export interface IceServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}

/** Fallback STUN publik — cukup untuk ~80% jaringan, tapi gagal di NAT simetris (banyak operator seluler). */
const FALLBACK: IceServer[] = [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun1.l.google.com:19302'] }];

let cache: { servers: IceServer[]; expiresAt: number } | null = null;

/**
 * Kredensial TURN berumur pendek (HMAC, coturn `use-auth-secret`) dari Cloud Function.
 * Secret TURN tidak pernah ada di APK.
 */
export async function getIceServers(): Promise<IceServer[]> {
  if (cache && Date.now() < cache.expiresAt) return cache.servers;
  try {
    const res = await httpsCallable<void, { iceServers: IceServer[]; ttl: number }>(functions, 'turnCredentials')();
    cache = { servers: res.data.iceServers, expiresAt: Date.now() + (res.data.ttl - 300) * 1000 };
    return cache.servers;
  } catch (e) {
    console.warn('[ice] TURN credentials unavailable, STUN only', e);
    return FALLBACK;
  }
}

/** Dipanggil saat login agar panggilan pertama tidak menunggu round-trip. */
export const prefetchIceServers = () => void getIceServers();
