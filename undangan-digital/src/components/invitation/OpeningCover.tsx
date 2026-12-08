"use client";

import { motion } from "framer-motion";
import { MailOpen } from "lucide-react";
import { SPRING } from "@/components/ui/motion";
import { formatShortDate } from "@/lib/format";

interface OpeningCoverProps {
  groom: string;
  bride: string;
  date: string;
  guestName: string;
  onOpen: () => void;
}

/** Sampul layar penuh di atas scene 3D: sapaan tamu + tombol "Buka Undangan". */
export function OpeningCover({ groom, bride, date, guestName, onOpen }: OpeningCoverProps) {
  return (
    <motion.section
      key="cover"
      className="fixed inset-0 z-50 flex flex-col items-center overflow-y-auto overflow-x-hidden px-6 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(2rem,env(safe-area-inset-top))] text-center"
      initial={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.18, filter: "blur(14px)" }}
      transition={{ ...SPRING, opacity: { duration: 0.7 } }}
      aria-label="Sampul undangan"
    >
      {/* vignette lembut agar teks kontras di atas ornamen 3D */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 70% at 50% 100%, rgb(var(--bg-to) / .85) 10%, transparent 60%), radial-gradient(80% 40% at 50% 0%, rgb(var(--bg-from) / .6), transparent 70%)",
        }}
      />

      <motion.p
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ ...SPRING, delay: 0.2 }}
        className="relative text-[11px] font-semibold uppercase tracking-[0.5em] text-muted"
      >
        The Wedding of
      </motion.p>

      {/* Ruang kosong: ornamen 3D tema tampil di sini */}
      <div className="min-h-[22svh] flex-1" aria-hidden />

      <div className="relative flex w-full max-w-md flex-col items-center gap-4">
        <motion.h1
          initial={{ opacity: 0, y: 40, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ ...SPRING, delay: 0.35 }}
          className="font-script text-[3.6rem] leading-[1.05] text-ink drop-shadow-sm sm:text-7xl"
        >
          {groom}
          <span className="mx-3 inline-block text-accent">&amp;</span>
          {bride}
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ ...SPRING, delay: 0.5 }}
          className="font-serif text-lg tracking-[0.35em] text-muted"
        >
          {formatShortDate(date)}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 40, rotateX: 25 }}
          animate={{ opacity: 1, y: 0, rotateX: 0 }}
          transition={{ ...SPRING, delay: 0.65 }}
          className="glass squircle mt-2 w-full px-6 py-5"
          style={{ transformPerspective: 900 }}
        >
          <p className="text-xs text-muted">Kepada Yth. Bapak/Ibu/Saudara/i</p>
          <p className="mt-1.5 font-display text-2xl font-semibold text-ink">{guestName || "Tamu Undangan"}</p>
          <p className="mt-1 text-[11px] italic text-muted/80">
            Mohon maaf apabila ada kesalahan penulisan nama/gelar
          </p>
        </motion.div>

        <motion.button
          type="button"
          onClick={onOpen}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          whileHover={{ scale: 1.05, y: -3 }}
          whileTap={{ scale: 0.92, y: 2 }}
          transition={{ ...SPRING, delay: 0.8 }}
          className="btn-tactile squircle-sm relative mt-1 px-8 py-4 text-base"
        >
          <span className="absolute inset-0 animate-ping rounded-[inherit] bg-accent/25 [animation-duration:2.4s]" aria-hidden />
          <MailOpen className="relative h-5 w-5" />
          <span className="relative">Buka Undangan</span>
        </motion.button>
      </div>

    </motion.section>
  );
}
