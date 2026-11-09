import { randomUUID } from 'node:crypto';
import { mkdirSync } from 'node:fs';
import path from 'node:path';
import { Router } from 'express';
import multer from 'multer';
import { config, type UserId } from './config';
import { login, requireAuth } from './auth';
import { messages, users } from './db';
import { turnCredentials } from './turn';
import { rejectCallByCallee } from './socket';

export const uploadDir = path.resolve(config.dataDir, 'uploads');
mkdirSync(uploadDir, { recursive: true });

const EXT: Record<string, string> = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp', 'image/heic': '.heic' };

const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (_req, file, cb) => cb(null, `${randomUUID()}${EXT[file.mimetype] ?? '.jpg'}`),
  }),
  limits: { fileSize: 12 * 1024 * 1024, files: 1 },
  fileFilter: (_req, file, cb) => cb(null, file.mimetype in EXT),
});

export function createRouter() {
  const r = Router();
  const uid = (res: { locals: Record<string, unknown> }) => res.locals.uid as UserId;

  r.get('/health', (_req, res) => {
    res.json({ ok: true });
  });

  r.post('/auth/login', (req, res) => {
    const result = login(req.body?.who, req.body?.pin);
    if (result.ok) res.json({ token: result.token });
    else res.status(result.status).json({ error: result.error });
  });

  r.get('/turn-credentials', requireAuth, async (_req, res) => {
    res.json(await turnCredentials(uid(res)));
  });

  r.post('/push-token', requireAuth, (req, res) => {
    const token = req.body?.token;
    if (typeof token !== 'string' || token.length > 4096) {
      res.status(400).json({ error: 'bad-request' });
      return;
    }
    users.setToken(uid(res), token);
    res.json({ ok: true });
  });

  r.post('/calls/:id/reject', requireAuth, (req, res) => {
    res.json({ ok: rejectCallByCallee(uid(res), String(req.params.id)) });
  });

  /** Riwayat lama (scroll ke atas) */
  r.get('/messages', requireAuth, (req, res) => {
    const before = Number(req.query.before) || Date.now() + 1;
    const limit = Math.min(100, Number(req.query.limit) || 50);
    res.json(messages.before(before, limit));
  });

  r.post('/upload', requireAuth, upload.single('file'), (req, res) => {
    if (!req.file) {
      res.status(400).json({ error: 'no-image' });
      return;
    }
    res.json({ url: `/media/${req.file.filename}` });
  });

  /** Foto hanya bisa dibuka dengan token kalian berdua */
  r.get('/media/:name', requireAuth, (req, res) => {
    const name = path.basename(String(req.params.name));
    // "private" WAJIB: tanpa ini Cloudflare akan meng-cache .jpg di edge dan menyajikannya
    // ke siapa pun TANPA token. Dengan "private" hanya HP kalian yang menyimpan cache-nya.
    res.setHeader('Cache-Control', 'private, max-age=31536000, immutable');
    res.sendFile(path.join(uploadDir, name), { cacheControl: false }, (err) => {
      if (err && !res.headersSent) res.status(404).end();
    });
  });

  return r;
}
