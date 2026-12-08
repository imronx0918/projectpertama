"use client";

import { AnimatePresence, LayoutGroup, motion } from "framer-motion";
import { CircleCheck, CircleX, Loader2, MessageCircleHeart, Minus, Plus, Send } from "lucide-react";
import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Reveal } from "@/components/ui/Reveal";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { TiltCard } from "@/components/ui/TiltCard";
import { SPRING } from "@/components/ui/motion";
import { initials, relativeTime } from "@/lib/format";
import type { WishItem } from "@/lib/types";

type Attendance = "HADIR" | "TIDAK_HADIR";

function mergeWishes(current: WishItem[], incoming: WishItem[]): WishItem[] {
  const map = new Map<number, WishItem>();
  for (const w of [...incoming, ...current]) if (!map.has(w.id)) map.set(w.id, w);
  return [...map.values()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 100);
}

function WishCard({ wish, now }: { wish: WishItem; now: number }) {
  const hadir = wish.attendance === "HADIR";
  return (
    <motion.li
      layout
      initial={{ opacity: 0, y: -30, scale: 0.9 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={SPRING}
      className="glass flex gap-3 rounded-[1.6rem_1.6rem_1.6rem_0.6rem] p-4"
    >
      <span className="blob flex h-11 w-11 shrink-0 items-center justify-center bg-gradient-to-br from-accent2 to-accent text-sm font-bold text-onaccent">
        {initials(wish.name)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <p className="truncate font-semibold text-ink">{wish.name}</p>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
              hadir ? "bg-emerald-500/15 text-emerald-600" : "bg-rose-500/15 text-rose-500"
            }`}
          >
            {hadir ? <CircleCheck className="h-3 w-3" /> : <CircleX className="h-3 w-3" />}
            {hadir ? `Hadir${wish.guestCount > 1 ? ` · ${wish.guestCount}` : ""}` : "Tidak Hadir"}
          </span>
        </div>
        <p className="mt-1.5 whitespace-pre-line break-words text-sm leading-relaxed text-ink/85">{wish.message}</p>
        <p className="mt-2 text-[11px] text-muted/80" suppressHydrationWarning>{relativeTime(wish.createdAt, now)}</p>
      </div>
    </motion.li>
  );
}

export function RsvpSection({
  initialWishes,
  guestName,
  maxGuests,
}: {
  initialWishes: WishItem[];
  guestName: string;
  maxGuests: number;
}) {
  const [wishes, setWishes] = useState(initialWishes);
  const [name, setName] = useState(guestName);
  const [attendance, setAttendance] = useState<Attendance>("HADIR");
  const [count, setCount] = useState(1);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent">("idle");
  const [error, setError] = useState("");
  const [now, setNow] = useState(() => Date.now());

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/rsvp", { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { wishes: WishItem[] };
      // Server mengirim 100 ucapan terbaru yang tidak disembunyikan → moderasi admin ikut tercermin.
      setWishes(data.wishes);
    } catch {
      /* jaringan putus: coba lagi di putaran berikutnya */
    }
  }, []);

  // Dinding ucapan real-time: sinkron berkala selama tab terlihat.
  useEffect(() => {
    const id = setInterval(() => {
      setNow(Date.now());
      if (!document.hidden) refresh();
    }, 12_000);
    const onVisible = () => !document.hidden && refresh();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [refresh]);

  const stats = useMemo(() => {
    const hadir = wishes.filter((w) => w.attendance === "HADIR");
    return { hadir: hadir.length, tidak: wishes.length - hadir.length };
  }, [wishes]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    if (!name.trim() || !message.trim()) {
      setError("Mohon isi nama dan ucapan Anda.");
      return;
    }
    setStatus("sending");
    try {
      const res = await fetch("/api/rsvp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, attendance, guestCount: attendance === "HADIR" ? count : 0, message, website }),
      });
      const data = (await res.json().catch(() => ({}))) as { wish?: WishItem; error?: string };
      if (!res.ok || !data.wish) throw new Error(data.error ?? "Gagal mengirim. Coba lagi.");
      setWishes((cur) => mergeWishes(cur, [data.wish as WishItem]));
      setNow(Date.now());
      setMessage("");
      setStatus("sent");
      setTimeout(() => setStatus("idle"), 3500);
    } catch (err) {
      setStatus("idle");
      setError(err instanceof Error ? err.message : "Gagal mengirim");
    }
  };

  return (
    <section id="rsvp" className="relative mx-auto max-w-5xl px-5 py-20">
      <SectionHeading eyebrow="RSVP & Wishes" title="Kehadiran & Doa" subtitle="Konfirmasi kehadiran dan titipkan doa terbaik untuk kami" />

      <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.1fr]">
        <Reveal x={-40} y={20}>
          <TiltCard max={5} glare={false}>
            <form onSubmit={submit} className="glass squircle space-y-5 p-6 sm:p-7">
              <div>
                <label htmlFor="rsvp-name" className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-muted">
                  Nama
                </label>
                <input
                  id="rsvp-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={80}
                  required
                  placeholder="Nama Anda"
                  className="input-glass"
                />
              </div>

              <div>
                <span className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-muted">Konfirmasi</span>
                <LayoutGroup id="attendance">
                  <div className="input-glass grid grid-cols-2 gap-1 p-1" role="radiogroup" aria-label="Konfirmasi kehadiran">
                    {(["HADIR", "TIDAK_HADIR"] as const).map((opt) => {
                      const active = attendance === opt;
                      return (
                        <button
                          key={opt}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          onClick={() => setAttendance(opt)}
                          className={`relative flex items-center justify-center gap-1.5 rounded-xl py-2.5 text-sm font-semibold transition-colors ${
                            active ? "text-onaccent" : "text-muted"
                          }`}
                        >
                          {active && (
                            <motion.span
                              layoutId="attendance-pill"
                              transition={SPRING}
                              className="btn-tactile absolute inset-0 rounded-xl"
                            />
                          )}
                          <span className="relative flex items-center gap-1.5">
                            {opt === "HADIR" ? <CircleCheck className="h-4 w-4" /> : <CircleX className="h-4 w-4" />}
                            {opt === "HADIR" ? "Hadir" : "Tidak Hadir"}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </LayoutGroup>
              </div>

              <AnimatePresence initial={false}>
                {attendance === "HADIR" && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={SPRING}
                    className="overflow-hidden"
                  >
                    <span className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-muted">
                      Jumlah Tamu <span className="normal-case tracking-normal text-muted/70">(maks. {maxGuests})</span>
                    </span>
                    <div className="flex items-center gap-3">
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.85 }}
                        transition={SPRING}
                        onClick={() => setCount((c) => Math.max(1, c - 1))}
                        className="btn-soft h-11 w-11 rounded-2xl"
                        aria-label="Kurangi"
                      >
                        <Minus className="h-4 w-4" />
                      </motion.button>
                      <div className="input-glass flex h-11 w-20 items-center justify-center overflow-hidden p-0 text-lg font-bold">
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.span key={count} initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 20, opacity: 0 }} transition={SPRING}>
                            {count}
                          </motion.span>
                        </AnimatePresence>
                      </div>
                      <motion.button
                        type="button"
                        whileTap={{ scale: 0.85 }}
                        transition={SPRING}
                        onClick={() => setCount((c) => Math.min(maxGuests, c + 1))}
                        className="btn-soft h-11 w-11 rounded-2xl"
                        aria-label="Tambah"
                      >
                        <Plus className="h-4 w-4" />
                      </motion.button>
                      <span className="text-sm text-muted">orang</span>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div>
                <label htmlFor="rsvp-msg" className="mb-1.5 block text-xs font-bold uppercase tracking-widest text-muted">
                  Ucapan & Doa
                </label>
                <textarea
                  id="rsvp-msg"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  maxLength={600}
                  required
                  placeholder="Tuliskan ucapan dan doa terbaik…"
                  className="input-glass resize-none"
                />
                <p className="mt-1 text-right text-[11px] text-muted/70">{message.length}/600</p>
              </div>

              {/* Jebakan bot (tidak terlihat oleh manusia) */}
              <input
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={website}
                onChange={(e) => setWebsite(e.target.value)}
                className="hidden"
                aria-hidden
              />

              <AnimatePresence>
                {error && (
                  <motion.p
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="rounded-xl bg-rose-500/10 px-3 py-2 text-sm text-rose-500"
                    role="alert"
                  >
                    {error}
                  </motion.p>
                )}
              </AnimatePresence>

              <motion.button
                type="submit"
                disabled={status === "sending"}
                whileHover={{ y: -3 }}
                whileTap={{ scale: 0.95, y: 1 }}
                transition={SPRING}
                className="btn-tactile squircle-sm w-full py-3.5 text-base disabled:opacity-70"
              >
                <AnimatePresence mode="wait" initial={false}>
                  {status === "sending" ? (
                    <motion.span key="s" className="flex items-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <Loader2 className="h-5 w-5 animate-spin" /> Mengirim…
                    </motion.span>
                  ) : status === "sent" ? (
                    <motion.span key="d" className="flex items-center gap-2" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ opacity: 0 }} transition={SPRING}>
                      <CircleCheck className="h-5 w-5" /> Terima kasih! Ucapan terkirim
                    </motion.span>
                  ) : (
                    <motion.span key="i" className="flex items-center gap-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                      <Send className="h-5 w-5" /> Kirim Ucapan
                    </motion.span>
                  )}
                </AnimatePresence>
              </motion.button>
            </form>
          </TiltCard>
        </Reveal>

        <Reveal x={40} y={20} delay={0.1}>
          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className="glass inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold text-ink">
              <MessageCircleHeart className="h-4 w-4 text-accent" /> {wishes.length} Ucapan
            </span>
            <span className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-emerald-600">
              <CircleCheck className="h-3.5 w-3.5" /> {stats.hadir} Hadir
            </span>
            <span className="glass inline-flex items-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold text-rose-500">
              <CircleX className="h-3.5 w-3.5" /> {stats.tidak} Tidak Hadir
            </span>
          </div>
          <div className="no-scrollbar max-h-[34rem] overflow-y-auto overscroll-contain pb-2 pr-1">
            {wishes.length === 0 ? (
              <p className="glass squircle px-6 py-10 text-center text-sm text-muted">Jadilah yang pertama mengirim ucapan 🤍</p>
            ) : (
              <ul className="space-y-3">
                <AnimatePresence initial={false}>
                  {wishes.map((w) => (
                    <WishCard key={w.id} wish={w} now={now} />
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
