"use client";

import type { CSSProperties, ElementType } from "react";

/** Hati beterbangan dari sebuah tombol (sama dengan burst() di invite.js). */
export function burst(el: HTMLElement) {
  const root = el.closest<HTMLElement>(".inv-klasik");
  if (!root || root.classList.contains("still") || !el.animate) return;
  const r = el.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  for (let i = 0; i < 14; i++) {
    const s = document.createElement("span");
    s.className = "burst";
    s.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><use href="#heart"/></svg>';
    s.style.left = x + "px";
    s.style.top = y + "px";
    root.append(s);
    const a = -Math.PI * Math.random();
    const d = 60 + Math.random() * 90;
    const sc = 0.6 + Math.random() * 0.8;
    s.animate(
      [
        { transform: "translate(0,0) scale(.3)", opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d}px) scale(${sc}) rotate(${(Math.random() - 0.5) * 70}deg)`, opacity: 0 },
      ],
      { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.22,1,.36,1)" },
    ).onfinish = () => s.remove();
  }
}

/** Waktu relatif ucapan ("baru saja", "5 menit yang lalu", lalu tanggal). */
export function rel(iso: string) {
  const t = new Date(iso).getTime();
  if (!t) return "";
  const s = (Date.now() - t) / 1000;
  const r = new Intl.RelativeTimeFormat("id", { numeric: "auto" });
  if (s < 60) return "baru saja";
  if (s < 3600) return r.format(-Math.round(s / 60), "minute");
  if (s < 86400) return r.format(-Math.round(s / 3600), "hour");
  return new Intl.DateTimeFormat("id-ID", { timeZone: "Asia/Jakarta", day: "numeric", month: "short", year: "numeric" }).format(new Date(t));
}

/**
 * Tulisan tangan huruf demi huruf (kelas .type). Kemiringan tiap huruf dibuat dari indeksnya
 * (bukan acak) agar render server dan klien sama.
 */
export function Type({ as: Tag = "h2", className, text, style }: { as?: ElementType; className: string; text: string; style?: CSSProperties }) {
  let i = 0;
  const lines = text.split("\n");
  return (
    <Tag className={className + " type"} style={style} aria-label={text.replace(/\s+/g, " ").trim()}>
      {lines.map((line, li) => (
        <span key={li} style={{ display: "contents" }}>
          {li > 0 && <br />}
          {line.split(/(\s+)/).map((part, pi) => {
            if (!part) return null;
            if (/^\s+$/.test(part)) return " ";
            return (
              <span key={pi} className="w" aria-hidden="true">
                {[...part].map((ch) => {
                  const k = i++;
                  return (
                    <span key={k} className="ch" style={{ "--i": k, "--r": `${((k * 53) % 25) - 12}deg` } as CSSProperties}>
                      {ch}
                    </span>
                  );
                })}
              </span>
            );
          })}
        </span>
      ))}
    </Tag>
  );
}
