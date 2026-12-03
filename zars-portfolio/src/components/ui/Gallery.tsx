"use client";

import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

/** Grid gambar + lightbox sederhana (Esc/panah untuk navigasi). */
export function Gallery({ images, title, closeLabel }: { images: string[]; title: string; closeLabel: string }) {
  const [open, setOpen] = useState<number | null>(null);
  const step = useCallback((d: number) => setOpen((i) => (i === null ? i : (i + d + images.length) % images.length)), [images.length]);
  useEffect(() => {
    if (open === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(null);
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, step]);
  if (!images.length) return null;

  return (
    <>
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {images.map((src, i) => (
          <li key={src}>
            <button type="button" onClick={() => setOpen(i)} className="block aspect-[4/3] w-full overflow-hidden rounded-xl border border-white/10">
              <img src={src} alt={`${title} ${i + 1}`} loading="lazy" className="h-full w-full object-cover transition hover:scale-105" />
            </button>
          </li>
        ))}
      </ul>
      {open !== null && (
        <div role="dialog" aria-modal="true" aria-label={title} className="fixed inset-0 z-[60] grid place-items-center bg-black/90 p-4" onClick={() => setOpen(null)}>
          <img src={images[open]} alt={`${title} ${open + 1}`} className="max-h-[85vh] max-w-full rounded-lg object-contain" onClick={(e) => e.stopPropagation()} />
          <button type="button" aria-label={closeLabel} onClick={() => setOpen(null)} className="absolute right-4 top-4 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white">
            <X size={20} />
          </button>
          {images.length > 1 && (
            <>
              <button type="button" aria-label="‹" onClick={(e) => (e.stopPropagation(), step(-1))} className="absolute left-3 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white">
                <ChevronLeft size={22} />
              </button>
              <button type="button" aria-label="›" onClick={(e) => (e.stopPropagation(), step(1))} className="absolute right-3 grid h-11 w-11 place-items-center rounded-full bg-white/10 text-white">
                <ChevronRight size={22} />
              </button>
            </>
          )}
        </div>
      )}
    </>
  );
}
