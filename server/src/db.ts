import { mkdirSync } from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { config, type UserId } from './config';

mkdirSync(config.dataDir, { recursive: true });
export const db = new Database(path.join(config.dataDir, 'kita.db'));
db.pragma('journal_mode = WAL');
db.pragma('synchronous = NORMAL');

db.exec(`
  CREATE TABLE IF NOT EXISTS messages (
    id         TEXT PRIMARY KEY,
    sender_id  TEXT NOT NULL,
    type       TEXT NOT NULL,
    text       TEXT,
    image_url  TEXT,
    width      INTEGER,
    height     INTEGER,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_messages_created ON messages(created_at);

  CREATE TABLE IF NOT EXISTS users (
    id        TEXT PRIMARY KEY,
    last_read INTEGER NOT NULL DEFAULT 0,
    fcm_token TEXT
  );
  INSERT OR IGNORE INTO users(id) VALUES ('imron'), ('rofiatul');

  CREATE TABLE IF NOT EXISTS calls (
    id         TEXT PRIMARY KEY,
    caller_id  TEXT NOT NULL,
    callee_id  TEXT NOT NULL,
    kind       TEXT NOT NULL,
    status     TEXT NOT NULL,
    offer      TEXT NOT NULL,
    answer     TEXT,
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
`);

// Migrasi kecil (aman dijalankan berulang): kolom baru untuk emote & nama panggilan
function addColumn(table: string, column: string, type: string) {
  const cols = db.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[];
  if (!cols.some((c) => c.name === column)) db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${type}`);
}
addColumn('messages', 'meta', 'TEXT');
addColumn('users', 'nickname', 'TEXT');

// ───────────── Messages ─────────────

export type MessageType = 'text' | 'image' | 'love' | 'emote' | 'nickname';
export type NicknameStatus = 'pending' | 'approved' | 'rejected';
export interface MessageMeta {
  /** type 'emote' */
  emote?: string;
  /** type 'nickname': nama siapa yang diubah, menjadi apa, statusnya */
  target?: UserId;
  nickname?: string;
  previous?: string;
  status?: NicknameStatus;
}
export interface Message {
  id: string;
  senderId: UserId;
  type: MessageType;
  text?: string;
  imageUrl?: string;
  width?: number;
  height?: number;
  meta?: MessageMeta;
  createdAt: number;
}
interface MessageRow {
  id: string;
  sender_id: UserId;
  type: MessageType;
  text: string | null;
  image_url: string | null;
  width: number | null;
  height: number | null;
  meta: string | null;
  created_at: number;
}
const toMessage = (r: MessageRow): Message => ({
  id: r.id,
  senderId: r.sender_id,
  type: r.type,
  text: r.text ?? undefined,
  imageUrl: r.image_url ?? undefined,
  width: r.width ?? undefined,
  height: r.height ?? undefined,
  meta: r.meta ? JSON.parse(r.meta) : undefined,
  createdAt: r.created_at,
});

const qInsertMessage = db.prepare(
  `INSERT OR IGNORE INTO messages (id, sender_id, type, text, image_url, width, height, meta, created_at)
   VALUES (@id, @senderId, @type, @text, @imageUrl, @width, @height, @meta, @createdAt)`,
);
const qSetMeta = db.prepare('UPDATE messages SET meta = ? WHERE id = ?');
const qRecentNickname = db.prepare<[number], MessageRow>(
  "SELECT * FROM messages WHERE type = 'nickname' AND created_at > ? ORDER BY created_at ASC",
);
const qGetMessage = db.prepare<[string], MessageRow>('SELECT * FROM messages WHERE id = ?');
const qSince = db.prepare<[number, number], MessageRow>(
  'SELECT * FROM messages WHERE created_at > ? ORDER BY created_at ASC LIMIT ?',
);
const qLatest = db.prepare<[number], MessageRow>('SELECT * FROM messages ORDER BY created_at DESC LIMIT ?');
const qBefore = db.prepare<[number, number], MessageRow>(
  'SELECT * FROM messages WHERE created_at < ? ORDER BY created_at DESC LIMIT ?',
);

export const messages = {
  /** Idempotent (id dari client): kirim ulang saat reconnect tidak membuat duplikat. */
  insert(m: Omit<Message, 'createdAt'>): { message: Message; created: boolean } {
    const res = qInsertMessage.run({
      id: m.id,
      senderId: m.senderId,
      type: m.type,
      text: m.text ?? null,
      imageUrl: m.imageUrl ?? null,
      width: m.width ?? null,
      height: m.height ?? null,
      meta: m.meta ? JSON.stringify(m.meta) : null,
      createdAt: Date.now(),
    });
    return { message: toMessage(qGetMessage.get(m.id)!), created: res.changes > 0 };
  },
  since: (ts: number, limit = 500) => qSince.all(ts, limit).map(toMessage),
  latest: (limit = 150) => qLatest.all(limit).map(toMessage),
  before: (ts: number, limit = 50) => qBefore.all(ts, limit).map(toMessage),
  get(id: string): Message | undefined {
    const r = qGetMessage.get(id);
    return r ? toMessage(r) : undefined;
  },
  setMeta: (id: string, meta: MessageMeta) => qSetMeta.run(JSON.stringify(meta), id),
  /** Permintaan nama terbaru — dikirim ulang saat tersambung agar statusnya selalu mutakhir */
  recentNicknameRequests: (since: number) => qRecentNickname.all(since).map(toMessage),
};

// ───────────── Users ─────────────

interface UserRow {
  id: UserId;
  last_read: number;
  fcm_token: string | null;
  nickname: string | null;
}
const qGetUser = db.prepare<[string], UserRow>('SELECT * FROM users WHERE id = ?');
const qSetToken = db.prepare('UPDATE users SET fcm_token = ? WHERE id = ?');
const qClearToken = db.prepare('UPDATE users SET fcm_token = NULL WHERE fcm_token = ?');
const qSetRead = db.prepare('UPDATE users SET last_read = ? WHERE id = ?');
const qSetNickname = db.prepare('UPDATE users SET nickname = ? WHERE id = ?');

export const users = {
  get: (id: UserId) => qGetUser.get(id),
  setToken: (id: UserId, token: string) => qSetToken.run(token, id),
  clearToken: (token: string) => qClearToken.run(token),
  setLastRead: (id: UserId, ts: number) => qSetRead.run(ts, id),
  setNickname: (id: UserId, nickname: string) => qSetNickname.run(nickname, id),
};

// ───────────── Calls ─────────────

export type CallKind = 'video' | 'voice';
export type CallStatus = 'ringing' | 'accepted' | 'rejected' | 'ended' | 'missed';
export interface SDP {
  type: string;
  sdp: string;
}
export interface Call {
  id: string;
  callerId: UserId;
  calleeId: UserId;
  kind: CallKind;
  status: CallStatus;
  offer: SDP;
  answer?: SDP;
  createdAt: number;
}
interface CallRow {
  id: string;
  caller_id: UserId;
  callee_id: UserId;
  kind: CallKind;
  status: CallStatus;
  offer: string;
  answer: string | null;
  created_at: number;
}
const toCall = (r: CallRow): Call => ({
  id: r.id,
  callerId: r.caller_id,
  calleeId: r.callee_id,
  kind: r.kind,
  status: r.status,
  offer: JSON.parse(r.offer),
  answer: r.answer ? JSON.parse(r.answer) : undefined,
  createdAt: r.created_at,
});

const qInsertCall = db.prepare(
  `INSERT OR IGNORE INTO calls (id, caller_id, callee_id, kind, status, offer, created_at, updated_at)
   VALUES (?, ?, ?, ?, 'ringing', ?, ?, ?)`,
);
const qGetCall = db.prepare<[string], CallRow>('SELECT * FROM calls WHERE id = ?');
const qSetStatus = db.prepare('UPDATE calls SET status = ?, updated_at = ? WHERE id = ?');
const qSetAnswer = db.prepare("UPDATE calls SET answer = ?, status = 'accepted', updated_at = ? WHERE id = ?");
const qRinging = db.prepare<[string, number], CallRow>(
  "SELECT * FROM calls WHERE callee_id = ? AND status = 'ringing' AND created_at > ?",
);

export const calls = {
  insert(c: Pick<Call, 'id' | 'callerId' | 'calleeId' | 'kind' | 'offer'>) {
    const now = Date.now();
    qInsertCall.run(c.id, c.callerId, c.calleeId, c.kind, JSON.stringify(c.offer), now, now);
  },
  get(id: string): Call | undefined {
    const r = qGetCall.get(id);
    return r ? toCall(r) : undefined;
  },
  setStatus: (id: string, status: CallStatus) => qSetStatus.run(status, Date.now(), id),
  setAnswer: (id: string, answer: SDP) => qSetAnswer.run(JSON.stringify(answer), Date.now(), id),
  ringingFor: (userId: UserId, since: number) => qRinging.all(userId, since).map(toCall),
};
