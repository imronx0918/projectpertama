export const TIMEZONES = {
  WIB: "+07:00",
  WITA: "+08:00",
  WIT: "+09:00",
} as const;
export type TimezoneKey = keyof typeof TIMEZONES;

export function tzOffset(tz: string): string {
  return TIMEZONES[(tz as TimezoneKey) in TIMEZONES ? (tz as TimezoneKey) : "WIB"];
}

/** Gabungkan tanggal (YYYY-MM-DD) + jam (HH:mm) + zona WIB/WITA/WIT menjadi Date. */
export function eventDate(date: string, time: string, tz: string): Date {
  const d = new Date(`${date}T${time || "00:00"}:00${tzOffset(tz)}`);
  return Number.isNaN(d.getTime()) ? new Date() : d;
}

/** "Minggu, 14 Februari 2027" */
export function formatLongDate(date: string): string {
  const d = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(d.getTime())) return date;
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(d);
}

export function dateParts(date: string) {
  const d = new Date(`${date}T12:00:00Z`);
  const valid = !Number.isNaN(d.getTime());
  const fmt = (opts: Intl.DateTimeFormatOptions) =>
    valid ? new Intl.DateTimeFormat("id-ID", { ...opts, timeZone: "UTC" }).format(d) : "";
  return {
    weekday: fmt({ weekday: "long" }),
    day: valid ? String(d.getUTCDate()).padStart(2, "0") : "--",
    month: fmt({ month: "long" }),
    year: valid ? String(d.getUTCFullYear()) : "",
  };
}

export function formatTimeRange(start: string, end: string, tz: string): string {
  const s = start.replace(":", ".");
  return end ? `${s} – ${end.replace(":", ".")} ${tz}` : `${s} ${tz} – Selesai`;
}

/** "14.02.2027" untuk tampilan ringkas di sampul. */
export function formatShortDate(date: string): string {
  const [y, m, d] = date.split("-");
  return y && m && d ? `${d}.${m}.${y}` : date;
}

const rtf = typeof Intl !== "undefined" ? new Intl.RelativeTimeFormat("id-ID", { numeric: "auto" }) : null;

export function relativeTime(iso: string, now = Date.now()): string {
  const diff = (new Date(iso).getTime() - now) / 1000;
  const abs = Math.abs(diff);
  if (!rtf) return new Date(iso).toLocaleString("id-ID");
  if (abs < 45) return "baru saja";
  if (abs < 3600) return rtf.format(Math.round(diff / 60), "minute");
  if (abs < 86400) return rtf.format(Math.round(diff / 3600), "hour");
  if (abs < 86400 * 30) return rtf.format(Math.round(diff / 86400), "day");
  if (abs < 86400 * 365) return rtf.format(Math.round(diff / (86400 * 30)), "month");
  return rtf.format(Math.round(diff / (86400 * 365)), "year");
}

export function initials(name: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase() ?? "")
      .join("") || "?"
  );
}

/** 08123456789 / +62 812-3456-789 → 628123456789 (format wa.me). */
export function normalizeWhatsapp(input: string): string {
  let digits = input.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = `62${digits.slice(1)}`;
  else if (digits.startsWith("8")) digits = `62${digits}`;
  return digits;
}

/** Kelompokkan nomor rekening per 4 digit agar mudah dibaca. */
export function groupDigits(value: string): string {
  const clean = value.replace(/\s+/g, "");
  return /^\d+$/.test(clean) ? clean.replace(/(\d{4})(?=\d)/g, "$1 ") : value;
}
