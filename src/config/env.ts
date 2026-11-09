/** Alamat server-mu (tanpa garis miring di akhir). Diisi lewat .env / eas.json. */
export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'https://kita.minhajulmuttaqin.ponpes.id').replace(/\/$/, '');
