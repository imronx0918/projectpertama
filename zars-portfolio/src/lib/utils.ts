import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function slugify(input: string) {
  return input
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

export function parseTags(value: string | null | undefined): string[] {
  if (!value) return [];
  return Array.from(new Set(value.split(",").map((t) => t.trim()).filter(Boolean)));
}

/** "#38BDF8" -> "56 189 248" (untuk CSS variable rgb(var(--accent) / a)) */
export function hexToRgbChannels(hex: string, fallback = "56 189 248") {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return fallback;
  const n = parseInt(m[1], 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");
}

const monthYear = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
export function formatPeriod(start: Date, end: Date | null, type?: string) {
  if (type === "CERTIFICATION") return `Issued ${monthYear.format(start)}`;
  return `${monthYear.format(start)} — ${end ? monthYear.format(end) : "Present"}`;
}

export function formatDateID(date: Date, withTime = false) {
  return new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(withTime ? { hour: "2-digit", minute: "2-digit" } : {}),
    timeZone: "Asia/Jakarta",
  }).format(date);
}
