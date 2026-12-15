/**
 * Prefix sub-path bila SAPP dipasang di bawah aplikasi lain (mis. https://sekolah.sch.id/perangkat-ajar).
 * Atur NEXT_PUBLIC_BASE_PATH="/perangkat-ajar" SEBELUM `npm run build`. Kosong = dipasang di root.
 * <Link>/router sudah otomatis ber-prefix; fetch() dan <a href> mentah wajib lewat withBase().
 */
export const BASE_PATH = (process.env.NEXT_PUBLIC_BASE_PATH ?? "").replace(/\/+$/, "");
export const withBase = (path: string) => `${BASE_PATH}${path}`;
