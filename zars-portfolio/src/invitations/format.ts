import type { InvitationContent } from "./content";

type Zona = "WIB" | "WITA" | "WIT";
const OFF: Record<Zona, string> = { WIB: "+07:00", WITA: "+08:00", WIT: "+09:00" };
const TZ: Record<Zona, string> = { WIB: "Asia/Jakarta", WITA: "Asia/Makassar", WIT: "Asia/Jayapura" };

export function eventDate(a: { tanggal: string; mulai: string; zona: Zona }): Date | null {
  if (!a.tanggal) return null;
  const d = new Date(`${a.tanggal}T${a.mulai || "00:00"}:00${OFF[a.zona]}`);
  return Number.isNaN(d.getTime()) ? null : d;
}

export const fmtLong = (d: Date, zona: Zona, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("id-ID", { timeZone: TZ[zona], ...o }).format(d);
export const fmtTime = (d: Date, zona: Zona) => fmtLong(d, zona, { hour: "2-digit", minute: "2-digit", hour12: false });

export function fmtShort(d: Date, zona: Zona) {
  const p: Record<string, string> = {};
  new Intl.DateTimeFormat("en-GB", { timeZone: TZ[zona], day: "numeric", month: "numeric", year: "2-digit" }).formatToParts(d).forEach((x) => (p[x.type] = x.value));
  return `${+p.day}.${+p.month}.${p.year}`;
}

export const pairName = (c: InvitationContent) => `${c.pria.panggilan || "…"} & ${c.wanita.panggilan || "…"}`;

/** Tautan "Simpan ke kalender" Google; tanpa jam selesai = 4 jam (sama dengan undangan PHP). */
export function calendarUrl(c: InvitationContent, start: Date) {
  const iso = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const a = c.acara[0];
  const end = (a.selesai && eventDate({ ...a, mulai: a.selesai })) || new Date(start.getTime() + 4 * 3600 * 1000);
  const q = new URLSearchParams({ action: "TEMPLATE", text: `Pernikahan ${pairName(c)}`, dates: `${iso(start)}/${iso(end)}`, location: [a.tempat, a.alamat].filter(Boolean).join(", ") });
  return `https://calendar.google.com/calendar/render?${q}`;
}

/** ID video YouTube (11 karakter) dari tautan watch/youtu.be/shorts/live/embed; null bila bukan YouTube. */
export function youtubeId(url: string): string | null {
  const m = url.match(/^https:\/\/(?:www\.|m\.)?(?:youtube\.com\/(?:watch\?v=|shorts\/|live\/|embed\/)|youtu\.be\/)([\w-]{11})/);
  return m ? m[1] : null;
}
