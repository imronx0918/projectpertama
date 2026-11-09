import type { RequestHandler } from 'express';
import jwt from 'jsonwebtoken';
import { config, isUser, type UserId } from './config';
import { verifyPin } from './pin';

const MAX_FAILURES = 5;
const LOCK_MS = 5 * 60_000;
const failures = new Map<UserId, { count: number; lockedUntil: number }>();

export type LoginResult = { ok: true; token: string } | { ok: false; status: 400 | 401 | 429; error: string };

/** Login PIN dengan penguncian: 5x salah → terkunci 5 menit (anti brute-force). */
export function login(who: unknown, pin: unknown): LoginResult {
  if (!isUser(who) || typeof pin !== 'string' || !/^\d{6}$/.test(pin)) {
    return { ok: false, status: 400, error: 'bad-request' };
  }
  const f = failures.get(who);
  if (f && f.lockedUntil > Date.now()) return { ok: false, status: 429, error: 'locked' };

  if (!verifyPin(pin, config.pinHashes[who])) {
    const count = (f?.count ?? 0) + 1;
    failures.set(who, { count, lockedUntil: count >= MAX_FAILURES ? Date.now() + LOCK_MS : 0 });
    return { ok: false, status: count >= MAX_FAILURES ? 429 : 401, error: 'wrong-pin' };
  }
  failures.delete(who);
  return { ok: true, token: jwt.sign({ sub: who }, config.jwtSecret, { expiresIn: '180d' }) };
}

export function verifyToken(token: unknown): UserId | null {
  if (typeof token !== 'string') return null;
  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const sub = typeof payload === 'object' ? payload.sub : undefined;
    return isUser(sub) ? sub : null;
  } catch {
    return null;
  }
}

export const requireAuth: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;
  const uid = verifyToken(header?.startsWith('Bearer ') ? header.slice(7) : undefined);
  if (!uid) {
    res.status(401).json({ error: 'unauthorized' });
    return;
  }
  res.locals.uid = uid;
  next();
};
