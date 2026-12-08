"use client";

import { AnimatePresence, motion, type PanInfo } from "framer-motion";
import { ChevronLeft, ChevronRight, X, ZoomIn } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { SPRING } from "@/components/ui/motion";
import type { PhotoItem } from "@/lib/types";

/** Variasi sudut melengkung asimetris agar grid terasa organik. */
const SHAPES = [
  "rounded-[2.5rem_0.9rem_2.5rem_0.9rem]",
  "rounded-[0.9rem_2.5rem_0.9rem_2.5rem]",
  "rounded-[3rem_3rem_0.9rem_3rem]",
  "rounded-[2rem]",
  "rounded-[0.9rem_3rem_3rem_3rem]",
  "rounded-[3rem_0.9rem_3rem_3rem]",
];

function Lightbox({
  photos,
  index,
  onClose,
  onIndex,
}: {
  photos: PhotoItem[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
}) {
  const [dir, setDir] = useState(0);
  const go = useCallback(
    (step: number) => {
      setDir(step);
      onIndex((index + step + photos.length) % photos.length);
    },
    [index, onIndex, photos.length],
  );

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  const photo = photos[index];
  const onDragEnd = (_: unknown, info: PanInfo) => {
    if (info.offset.x < -60 || info.velocity.x < -400) go(1);
    else if (info.offset.x > 60 || info.velocity.x > 400) go(-1);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/70 p-4 backdrop-blur-xl"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Pratinjau foto"
    >
      <button
        type="button"
        onClick={onClose}
        className="absolute right-4 top-[max(1rem,env(safe-area-inset-top))] z-10 flex h-11 w-11 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25"
        aria-label="Tutup"
      >
        <X className="h-5 w-5" />
      </button>

      <div className="relative flex w-full max-w-3xl flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
        <AnimatePresence initial={false} custom={dir} mode="popLayout">
          <motion.img
            key={photo.id}
            src={photo.url}
            alt={photo.caption || "Foto galeri"}
            custom={dir}
            layoutId={dir === 0 ? `photo-${photo.id}` : undefined}
            initial={dir === 0 ? false : { opacity: 0, x: dir * 120, scale: 0.9, rotate: dir * 4 }}
            animate={{ opacity: 1, x: 0, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, x: dir * -120, scale: 0.9, rotate: dir * -4 }}
            transition={SPRING}
            drag="x"
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.6}
            onDragEnd={onDragEnd}
            className="max-h-[75svh] w-auto max-w-full cursor-grab touch-pan-y select-none rounded-[2rem] object-contain shadow-2xl active:cursor-grabbing"
            draggable={false}
          />
        </AnimatePresence>
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              className="absolute left-0 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25 sm:flex"
              aria-label="Foto sebelumnya"
            >
              <ChevronLeft className="h-6 w-6" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              className="absolute right-0 top-1/2 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full bg-white/15 text-white backdrop-blur-md transition hover:bg-white/25 sm:flex"
              aria-label="Foto berikutnya"
            >
              <ChevronRight className="h-6 w-6" />
            </button>
          </>
        )}
      </div>

      <div className="mt-4 text-center text-white" onClick={(e) => e.stopPropagation()}>
        {photo.caption && <p className="font-serif text-lg">{photo.caption}</p>}
        <p className="mt-1 text-xs tracking-widest text-white/60">
          {index + 1} / {photos.length} · geser untuk melihat foto lain
        </p>
      </div>
    </motion.div>
  );
}

export function GallerySection({ photos }: { photos: PhotoItem[] }) {
  const [active, setActive] = useState<number | null>(null);
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!photos.length) return null;

  return (
    <section id="galeri" className="relative mx-auto max-w-5xl px-4 py-20">
      <SectionHeading eyebrow="Gallery" title="Momen Bahagia" subtitle="Sepenggal cerita yang terekam lensa" />
      <div className="columns-2 gap-3 sm:columns-3 sm:gap-5">
        {photos.map((p, i) => (
          <motion.button
            key={p.id}
            type="button"
            onClick={() => setActive(i)}
            className={`group relative mb-3 block w-full break-inside-avoid overflow-hidden sm:mb-5 ${SHAPES[i % SHAPES.length]}`}
            initial={{ opacity: 0, y: 50, scale: 0.9, rotate: i % 2 ? 3 : -3 }}
            whileInView={{ opacity: 1, y: 0, scale: 1, rotate: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            whileHover={{ scale: 1.03, rotate: i % 2 ? 1 : -1 }}
            whileTap={{ scale: 0.97 }}
            transition={{ ...SPRING, delay: (i % 3) * 0.06 }}
            style={{
              boxShadow:
                "inset 1px 1px 0 rgb(var(--highlight) / .5), 6px 10px 22px -8px rgb(var(--shadow) / .35), 14px 22px 44px -16px rgb(var(--accent) / .35)",
            }}
            aria-label={`Buka foto ${p.caption || i + 1}`}
          >
            <motion.img
              layoutId={`photo-${p.id}`}
              src={p.url}
              alt={p.caption || `Foto ${i + 1}`}
              loading="lazy"
              className="block h-auto w-full object-cover"
            />
            <span className="absolute inset-0 flex items-end bg-gradient-to-t from-black/55 via-black/0 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
              <span className="flex w-full items-center justify-between text-left text-xs font-medium text-white">
                <span className="line-clamp-2">{p.caption}</span>
                <ZoomIn className="h-4 w-4 shrink-0" />
              </span>
            </span>
          </motion.button>
        ))}
      </div>
      {/* Portal ke <body> agar posisi fixed tidak terpengaruh transform section induk. */}
      {mounted &&
        createPortal(
          <AnimatePresence>
            {active !== null && (
              <Lightbox photos={photos} index={active} onIndex={setActive} onClose={() => setActive(null)} />
            )}
          </AnimatePresence>,
          document.body,
        )}
    </section>
  );
}
