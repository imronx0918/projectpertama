"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Copy, Gift, Nfc } from "lucide-react";
import { useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TiltCard } from "@/components/ui/TiltCard";
import { SPRING } from "@/components/ui/motion";
import { copyText } from "@/lib/clipboard";
import { groupDigits } from "@/lib/format";
import type { GiftItem } from "@/lib/types";

function Chip() {
  return (
    <svg viewBox="0 0 48 36" className="h-9 w-12" aria-hidden>
      <defs>
        <linearGradient id="chip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#FDF4C4" />
          <stop offset=".5" stopColor="#D4AF37" />
          <stop offset="1" stopColor="#A47E1B" />
        </linearGradient>
      </defs>
      <rect x="1" y="1" width="46" height="34" rx="7" fill="url(#chip)" stroke="rgba(0,0,0,.2)" />
      <path d="M1 12h14M1 24h14M33 12h14M33 24h14M15 1v34M33 1v34M15 18h18" stroke="rgba(0,0,0,.28)" strokeWidth="1.2" fill="none" />
    </svg>
  );
}

function BankCard({ gift, index }: { gift: GiftItem; index: number }) {
  const [copied, setCopied] = useState(false);
  const onCopy = async () => {
    if (await copyText(gift.accountNumber.replace(/\s+/g, ""))) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <Reveal delay={index * 0.1} y={50} rotate={index % 2 ? 4 : -4} className={index % 2 ? "md:mt-12" : ""}>
      <TiltCard max={14}>
        <div
          className="relative aspect-[1.586/1] w-full overflow-hidden rounded-[1.6rem] p-5 sm:p-6"
          style={{
            background: "var(--card-gradient)",
            color: "var(--card-text)",
            boxShadow:
              "inset 1.5px 1.5px 0 rgba(255,255,255,.65), inset -2px -3px 10px rgba(0,0,0,.18), 6px 12px 24px -8px rgb(var(--shadow) / .45), 18px 30px 60px -20px rgb(var(--accent) / .55)",
          }}
        >
          {/* tekstur & kilau */}
          <div
            aria-hidden
            className="absolute inset-0 opacity-40 mix-blend-overlay"
            style={{
              background:
                "radial-gradient(circle at 15% 20%, rgba(255,255,255,.9), transparent 40%), radial-gradient(circle at 90% 110%, rgba(255,255,255,.5), transparent 45%), repeating-linear-gradient(115deg, rgba(255,255,255,.08) 0 2px, transparent 2px 9px)",
            }}
          />
          <div aria-hidden className="absolute inset-y-0 left-0 w-1/3 animate-shine bg-gradient-to-r from-transparent via-white/45 to-transparent" />

          <div className="relative flex h-full flex-col justify-between">
            <div className="flex items-start justify-between">
              <div>
                <p className="font-display text-2xl font-bold tracking-wide">{gift.provider}</p>
                <p className="text-[10px] font-semibold uppercase tracking-[0.3em] opacity-75">
                  {gift.type === "ewallet" ? "E-Wallet" : "Rekening Bank"}
                </p>
              </div>
              <Nfc className="h-6 w-6 rotate-90 opacity-70" />
            </div>
            <Chip />
            <div>
              <p className="font-mono text-lg font-semibold tracking-[0.12em] sm:text-xl">{groupDigits(gift.accountNumber)}</p>
              <p className="mt-1 text-xs font-semibold uppercase tracking-widest opacity-85">a.n. {gift.accountName}</p>
            </div>
          </div>
        </div>
      </TiltCard>
      <div className="mt-4 flex justify-center">
        <motion.button
          type="button"
          onClick={onCopy}
          whileHover={{ y: -3 }}
          whileTap={{ scale: 0.92 }}
          transition={SPRING}
          className={`${copied ? "btn-tactile" : "btn-soft"} relative overflow-hidden rounded-full px-5 py-2.5 text-sm`}
          aria-live="polite"
        >
          <AnimatePresence mode="wait" initial={false}>
            {copied ? (
              <motion.span
                key="ok"
                className="flex items-center gap-2"
                initial={{ y: 20, opacity: 0, scale: 0.5 }}
                animate={{ y: 0, opacity: 1, scale: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={SPRING}
              >
                <motion.span initial={{ rotate: -90 }} animate={{ rotate: 0 }} transition={SPRING}>
                  <Check className="h-4 w-4" />
                </motion.span>
                Tersalin!
              </motion.span>
            ) : (
              <motion.span
                key="copy"
                className="flex items-center gap-2"
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                exit={{ y: -20, opacity: 0 }}
                transition={SPRING}
              >
                <Copy className="h-4 w-4 text-accent" /> Salin Nomor
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>
      </div>
    </Reveal>
  );
}

export function GiftSection({ gifts }: { gifts: GiftItem[] }) {
  if (!gifts.length) return null;
  return (
    <section id="amplop" className="relative mx-auto max-w-4xl px-5 py-20">
      <SectionHeading
        eyebrow="Wedding Gift"
        title="Amplop Digital"
        subtitle="Doa restu Anda adalah hadiah terindah. Namun bila ingin memberi tanda kasih, dapat melalui:"
      />
      <div className="grid gap-10 sm:grid-cols-2 sm:gap-8">
        {gifts.map((g, i) => (
          <BankCard key={g.id} gift={g} index={i} />
        ))}
      </div>
      <Reveal className="mt-10 flex justify-center">
        <p className="glass flex items-center gap-2 rounded-full px-5 py-2 text-xs text-muted">
          <Gift className="h-4 w-4 text-accent" /> Terima kasih atas tanda kasih Anda
        </p>
      </Reveal>
    </section>
  );
}
