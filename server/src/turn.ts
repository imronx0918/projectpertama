import { createHmac } from 'node:crypto';
import { config, type UserId } from './config';

/**
 * Kredensial TURN berumur pendek (TURN REST API / coturn `use-auth-secret`):
 *   username   = "<unix_expiry>:<uid>"
 *   credential = base64(HMAC-SHA1(secret, username))
 */
export function turnCredentials(uid: UserId) {
  const ttl = 6 * 3600;
  const stun = { urls: ['stun:stun.l.google.com:19302'] };
  if (!config.turnSecret || !config.turnHost) return { ttl, iceServers: [stun] };

  const username = `${Math.floor(Date.now() / 1000) + ttl}:${uid}`;
  const credential = createHmac('sha1', config.turnSecret).update(username).digest('base64');
  const host = config.turnHost;
  return {
    ttl,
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
