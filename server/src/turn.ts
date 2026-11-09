import { createHmac } from 'node:crypto';
import { config, type UserId } from './config';

export interface IceServer {
  urls: string | string[];
  username?: string;
  credential?: string;
}
export interface TurnResponse {
  ttl: number;
  iceServers: IceServer[];
}

const TTL = 6 * 3600;
const STUN_ONLY: TurnResponse = { ttl: 3600, iceServers: [{ urls: ['stun:stun.cloudflare.com:3478', 'stun:stun.l.google.com:19302'] }] };

// ───────────── Opsi 1: Cloudflare Realtime TURN (dipakai dengan Cloudflare Tunnel) ─────────────
// Kredensial dibuat lewat API Cloudflare; API token hanya ada di server, tidak pernah di APK.

let cfCache: { value: TurnResponse; expiresAt: number } | null = null;

function normalize(raw: unknown): IceServer[] {
  // Endpoint "generate-ice-servers" → array; endpoint lama "generate" → satu objek
  const list = (raw as { iceServers?: unknown })?.iceServers;
  const arr = Array.isArray(list) ? list : list ? [list] : [];
  return arr.filter((s): s is IceServer => !!s && typeof s === 'object' && 'urls' in s);
}

async function cloudflareTurn(): Promise<TurnResponse> {
  if (cfCache && Date.now() < cfCache.expiresAt) return cfCache.value;
  const base = `https://rtc.live.cloudflare.com/v1/turn/keys/${config.cfTurnKeyId}/credentials`;
  const init = {
    method: 'POST',
    headers: { Authorization: `Bearer ${config.cfTurnApiToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ ttl: TTL }),
  };
  let res = await fetch(`${base}/generate-ice-servers`, init);
  if (res.status === 404) res = await fetch(`${base}/generate`, init);
  if (!res.ok) throw new Error(`Cloudflare TURN HTTP ${res.status}: ${await res.text()}`);

  const iceServers = normalize(await res.json());
  if (!iceServers.length) throw new Error('Cloudflare TURN: respons tanpa iceServers');
  const value = { ttl: TTL, iceServers };
  // Dipakai bersama oleh kalian berdua, diperbarui 10 menit sebelum kedaluwarsa
  cfCache = { value, expiresAt: Date.now() + (TTL - 600) * 1000 };
  return value;
}

// ───────────── Opsi 2: coturn sendiri (jika kelak pakai VPS) ─────────────
//   username = "<unix_expiry>:<uid>", credential = base64(HMAC-SHA1(secret, username))

function coturn(uid: UserId): TurnResponse {
  const username = `${Math.floor(Date.now() / 1000) + TTL}:${uid}`;
  const credential = createHmac('sha1', config.turnSecret).update(username).digest('base64');
  const host = config.turnHost;
  return {
    ttl: TTL,
    iceServers: [
      { urls: [`stun:${host}:3478`] },
      {
        urls: [`turn:${host}:3478?transport=udp`, `turn:${host}:3478?transport=tcp`, `turns:${host}:5349?transport=tcp`],
        username,
        credential,
      },
    ],
  };
}

export async function turnCredentials(uid: UserId): Promise<TurnResponse> {
  if (config.cfTurnKeyId && config.cfTurnApiToken) {
    try {
      return await cloudflareTurn();
    } catch (e) {
      console.warn('[turn] Cloudflare gagal, pakai STUN saja:', (e as Error).message);
      return STUN_ONLY;
    }
  }
  if (config.turnSecret && config.turnHost) return coturn(uid);
  return STUN_ONLY;
}
