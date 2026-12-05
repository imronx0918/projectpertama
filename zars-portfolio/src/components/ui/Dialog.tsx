"use client";

import { X } from "lucide-react";
import { useEffect, useId, useRef, type ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Modal berbasis <dialog> native: fokus terkunci, Esc menutup, klik latar menutup.
 * Gaya permukaan diatur pemanggil lewat `className` (tema gelap situs maupun tema terang demo).
 */
export function Dialog({
  open,
  onClose,
  title,
  description,
  children,
  className,
  headerClassName,
  closeLabel = "Tutup",
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  className?: string;
  headerClassName?: string;
  closeLabel?: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) d.showModal();
    if (!open && d.open) d.close();
    if (!open) return;
    const root = document.documentElement;
    const prev = root.style.overflow;
    root.style.overflow = "hidden";
    return () => void (root.style.overflow = prev);
  }, [open]);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onClose={onClose}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className={cn(
        "m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-1.5rem)] max-w-lg overflow-y-auto overscroll-contain rounded-2xl p-0 shadow-2xl backdrop:bg-black/60 backdrop:backdrop-blur-[2px]",
        className,
      )}
    >
      {open && (
        <div>
          <div className={cn("flex items-start justify-between gap-4 px-5 pb-3 pt-5 sm:px-6", headerClassName)}>
            <div className="min-w-0">
              <h2 id={titleId} className="text-lg font-semibold leading-snug">
                {title}
              </h2>
              {description && <div className="mt-1 text-sm opacity-75">{description}</div>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label={closeLabel}
              className="-mr-1 grid h-9 w-9 shrink-0 place-items-center rounded-lg opacity-70 transition hover:bg-black/5 hover:opacity-100"
            >
              <X size={18} />
            </button>
          </div>
          <div className="px-5 pb-5 sm:px-6 sm:pb-6">{children}</div>
        </div>
      )}
    </dialog>
  );
}
