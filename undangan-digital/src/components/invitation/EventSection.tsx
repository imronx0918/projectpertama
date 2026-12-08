"use client";

import { AnimatePresence, motion } from "framer-motion";
import { BookHeart, CalendarPlus, Clock, ExternalLink, MapPin, PartyPopper } from "lucide-react";
import { useEffect, useState } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TiltCard } from "@/components/ui/TiltCard";
import { SPRING } from "@/components/ui/motion";
import { dateParts, eventDate, formatLongDate, formatTimeRange } from "@/lib/format";
import { downloadIcs } from "@/lib/ics";
import type { PublicSetting } from "@/lib/types";

interface EventInfo {
  key: "akad" | "resepsi";
  title: string;
  date: string;
  start: string;
  end: string;
  venue: string;
  address: string;
  mapsUrl: string;
}

function useCountdown(target: Date) {
  const [left, setLeft] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setLeft(Math.max(0, target.getTime() - Date.now()));
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [target]);
  if (left === null) return null;
  const s = Math.floor(left / 1000);
  return { done: left === 0, days: Math.floor(s / 86400), hours: Math.floor((s % 86400) / 3600), minutes: Math.floor((s % 3600) / 60), seconds: s % 60 };
}

/** Ubin angka 3D tactile dengan animasi pegas saat angka berganti. */
function Tile({ value, label, index }: { value: number | null; label: string; index: number }) {
  const text = value === null ? "--" : String(value).padStart(2, "0");
  return (
    <motion.div
      initial={{ opacity: 0, y: 40, rotateX: -40 }}
      whileInView={{ opacity: 1, y: 0, rotateX: 0 }}
      viewport={{ once: true }}
      transition={{ ...SPRING, delay: index * 0.08 }}
      whileHover={{ y: -6, rotateX: 10 }}
      style={{ transformPerspective: 600 }}
      className="glass-strong squircle-sm relative flex aspect-[4/5] w-full flex-col items-center justify-center overflow-hidden"
    >
      <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-ink/10" />
      <div className="relative h-12 overflow-hidden sm:h-16">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={text}
            initial={{ y: "-100%", opacity: 0, rotateX: 60 }}
            animate={{ y: "0%", opacity: 1, rotateX: 0 }}
            exit={{ y: "100%", opacity: 0, rotateX: -60 }}
            transition={SPRING}
            className="block font-display text-4xl font-semibold tabular-nums leading-[3rem] text-ink sm:text-5xl sm:leading-[4rem]"
          >
            {text}
          </motion.span>
        </AnimatePresence>
      </div>
      <span className="relative mt-1 text-[10px] font-bold uppercase tracking-[0.25em] text-accent sm:text-xs">{label}</span>
    </motion.div>
  );
}

function EventCard({ ev, tz, couple, index }: { ev: EventInfo; tz: string; couple: string; index: number }) {
  const parts = dateParts(ev.date);
  const Icon = ev.key === "akad" ? BookHeart : PartyPopper;

  const saveCalendar = () => {
    const start = eventDate(ev.date, ev.start, tz);
    const end = ev.end ? eventDate(ev.date, ev.end, tz) : new Date(start.getTime() + 2 * 3600_000);
    downloadIcs(`${ev.key}-${couple.replace(/\W+/g, "-").toLowerCase()}`, [
      {
        uid: `${ev.key}-${ev.date}-${couple.replace(/\W+/g, "")}@undangan-digital`,
        title: `${ev.title} ${couple}`,
        start,
        end,
        location: `${ev.venue}, ${ev.address}`,
        description: `${ev.title} pernikahan ${couple}. ${formatLongDate(ev.date)}, ${formatTimeRange(ev.start, ev.end, tz)}.`,
        url: ev.mapsUrl || undefined,
      },
    ]);
  };

  return (
    <Reveal delay={index * 0.12} y={60} rotate={index ? 3 : -3} className={index ? "md:mt-16" : ""}>
      <TiltCard max={9} as="article">
        <div className={`glass relative h-full overflow-hidden p-7 ${index ? "rounded-[1.2rem_3rem_3rem_3rem]" : "rounded-[3rem_1.2rem_3rem_3rem]"}`}>
          <div aria-hidden className="absolute -right-10 -top-10 h-40 w-40 rounded-full bg-accent/15 blur-2xl" />
          <div className="relative flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-accent2 to-accent text-onaccent shadow-[inset_2px_2px_0_rgb(var(--highlight)/.6),4px_8px_16px_-6px_rgb(var(--accent)/.8)]">
              <Icon className="h-5 w-5" />
            </span>
            <h3 className="font-script text-5xl leading-none text-ink">{ev.title}</h3>
          </div>

          <div className="relative mt-6 flex items-center gap-4">
            <span className="font-display text-6xl font-semibold leading-none text-accent">{parts.day}</span>
            <div className="border-l border-ink/15 pl-4">
              <p className="text-sm font-bold uppercase tracking-[0.2em] text-ink">{parts.weekday}</p>
              <p className="font-serif text-lg text-muted">
                {parts.month} {parts.year}
              </p>
            </div>
          </div>

          <ul className="relative mt-6 space-y-3 text-sm">
            <li className="flex items-start gap-3">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span className="font-semibold text-ink">{formatTimeRange(ev.start, ev.end, tz)}</span>
            </li>
            <li className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
              <span>
                <span className="block font-semibold text-ink">{ev.venue}</span>
                <span className="text-muted">{ev.address}</span>
              </span>
            </li>
          </ul>

          <div className="relative mt-7 flex flex-wrap gap-3">
            {ev.mapsUrl && (
              <motion.a
                href={ev.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.94, y: 1 }}
                transition={SPRING}
                className="btn-tactile rounded-full px-5 py-2.5 text-sm"
              >
                <ExternalLink className="h-4 w-4" /> Google Maps
              </motion.a>
            )}
            <motion.button
              type="button"
              onClick={saveCalendar}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.94, y: 1 }}
              transition={SPRING}
              className="btn-soft rounded-full px-5 py-2.5 text-sm"
            >
              <CalendarPlus className="h-4 w-4 text-accent" /> Simpan ke Kalender
            </motion.button>
          </div>
        </div>
      </TiltCard>
    </Reveal>
  );
}

export function EventSection({ s }: { s: PublicSetting }) {
  const [target] = useState(() => eventDate(s.akadDate, s.akadStart, s.timezone));
  const cd = useCountdown(target);
  const couple = `${s.groomNickname} & ${s.brideNickname}`;
  const events: EventInfo[] = [
    { key: "akad", title: "Akad Nikah", date: s.akadDate, start: s.akadStart, end: s.akadEnd, venue: s.akadVenue, address: s.akadAddress, mapsUrl: s.akadMapsUrl },
    { key: "resepsi", title: "Resepsi", date: s.resepsiDate, start: s.resepsiStart, end: s.resepsiEnd, venue: s.resepsiVenue, address: s.resepsiAddress, mapsUrl: s.resepsiMapsUrl },
  ];

  return (
    <section id="acara" className="relative mx-auto max-w-5xl px-5 py-20">
      <SectionHeading eyebrow="Save The Date" title="Waktu & Tempat" subtitle="Menghitung hari menuju hari bahagia" />

      <div className="mx-auto mb-14 max-w-xl">
        {cd?.done ? (
          <Reveal className="glass squircle px-6 py-8 text-center">
            <p className="font-script text-5xl text-accent">Hari Bahagia Telah Tiba</p>
            <p className="mt-2 text-sm text-muted">Terima kasih atas doa dan restu Anda.</p>
          </Reveal>
        ) : (
          <div className="grid grid-cols-4 gap-3 sm:gap-4">
            <Tile index={0} value={cd?.days ?? null} label="Hari" />
            <Tile index={1} value={cd?.hours ?? null} label="Jam" />
            <Tile index={2} value={cd?.minutes ?? null} label="Menit" />
            <Tile index={3} value={cd?.seconds ?? null} label="Detik" />
          </div>
        )}
      </div>

      <div className="grid gap-8 md:grid-cols-2 md:gap-10">
        {events.map((ev, i) => (
          <EventCard key={ev.key} ev={ev} tz={s.timezone} couple={couple} index={i} />
        ))}
      </div>
    </section>
  );
}
