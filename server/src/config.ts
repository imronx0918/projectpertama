export type UserId = 'imron' | 'rofiatul';
export const USERS: readonly UserId[] = ['imron', 'rofiatul'];
export const isUser = (v: unknown): v is UserId => v === 'imron' || v === 'rofiatul';
export const partnerOf = (id: UserId): UserId => (id === 'imron' ? 'rofiatul' : 'imron');

function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Env ${name} belum diisi (lihat .env.example)`);
  return v;
}

export const config = {
  port: Number(process.env.PORT ?? 3000),
  host: process.env.HOST ?? '127.0.0.1',
  dataDir: process.env.DATA_DIR ?? './data',
  jwtSecret: required('JWT_SECRET'),
  pinHashes: {
    imron: required('PIN_HASH_IMRON'),
    rofiatul: required('PIN_HASH_ROFIATUL'),
  } as Record<UserId, string>,
  nicknames: {
    imron: process.env.NICKNAME_IMRON ?? 'Mas Sayang',
    rofiatul: process.env.NICKNAME_ROFIATUL ?? 'Dek Rofi',
  } as Record<UserId, string>,
  // Cloudflare Realtime TURN (Dashboard → Realtime → TURN Server)
  cfTurnKeyId: process.env.CLOUDFLARE_TURN_KEY_ID ?? '',
  cfTurnApiToken: process.env.CLOUDFLARE_TURN_API_TOKEN ?? '',
  // atau coturn sendiri (VPS)
  turnSecret: process.env.TURN_SECRET ?? '',
  turnHost: process.env.TURN_HOST ?? '',
  firebaseServiceAccount: process.env.FIREBASE_SERVICE_ACCOUNT ?? '',
};
