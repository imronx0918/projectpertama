"use client";

import { motion, useAnimationControls } from "framer-motion";
import { Delete, Heart, Loader2, Lock, LogIn } from "lucide-react";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { SPRING } from "@/components/ui/motion";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "del"] as const;

/** Layar login PIN dengan keypad tactile (bisa juga mengetik dari keyboard). */
export function AdminLogin() {
  const router = useRouter();
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const shake = useAnimationControls();

  const press = useCallback((key: string) => {
    setError("");
    if (key === "del") setPin((p) => p.slice(0, -1));
    else setPin((p) => (p.length < 8 ? p + key : p));
  }, []);

  const submit = useCallback(async () => {
    if (pin.length < 4 || loading) return;
    setLoading(true);
    try {
      const res = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ pin }),
      });
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error ?? "Login gagal");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login gagal");
      setPin("");
      shake.start({ x: [0, -14, 14, -10, 10, -4, 0], transition: { duration: 0.5 } });
      setLoading(false);
    }
  }, [loading, pin, router, shake]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (/^\d$/.test(e.key)) press(e.key);
      else if (e.key === "Backspace") press("del");
      else if (e.key === "Enter") submit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [press, submit]);

  const slots = Math.max(6, pin.length);

  return (
    <main className="theme-bg flex min-h-[100svh] items-center justify-center p-5">
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.95 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={SPRING}
        className="glass squircle w-full max-w-sm p-7 text-center"
      >
        <motion.span
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-[1.4rem] bg-gradient-to-br from-accent2 to-accent text-onaccent shadow-[inset_2px_2px_0_rgb(var(--highlight)/.6),6px_12px_24px_-8px_rgb(var(--accent)/.8)]"
          animate={{ rotate: [0, -6, 6, 0] }}
          transition={{ duration: 4, repeat: Infinity }}
        >
          <Lock className="h-7 w-7" />
        </motion.span>
        <h1 className="mt-4 font-display text-2xl font-semibold text-ink">Panel Admin</h1>
        <p className="mt-1 text-sm text-muted">Masukkan PIN untuk mengelola undangan</p>

        <motion.div animate={shake} className="my-6 flex justify-center gap-2.5" aria-live="polite">
          {Array.from({ length: slots }, (_, i) => (
            <motion.span
              key={i}
              animate={{ scale: i < pin.length ? 1 : 0.7, opacity: i < pin.length ? 1 : 0.35 }}
              transition={SPRING}
              className="h-3.5 w-3.5 rounded-full bg-accent shadow-[inset_1px_1px_0_rgb(var(--highlight)/.6)]"
            />
          ))}
        </motion.div>

        <div className="grid grid-cols-3 gap-3">
          {KEYS.map((key, i) =>
            key === "" ? (
              <span key={i} className="flex items-center justify-center text-accent/50">
                <Heart className="h-5 w-5" />
              </span>
            ) : (
              <motion.button
                key={key}
                type="button"
                onClick={() => press(key)}
                whileTap={{ scale: 0.88, y: 2 }}
                transition={SPRING}
                className="btn-soft squircle-sm h-14 text-xl"
                aria-label={key === "del" ? "Hapus" : `Angka ${key}`}
              >
                {key === "del" ? <Delete className="h-5 w-5" /> : key}
              </motion.button>
            ),
          )}
        </div>

        <motion.p
          animate={{ opacity: error ? 1 : 0, height: error ? "auto" : 0 }}
          className="mt-3 text-sm font-semibold text-rose-500"
          role="alert"
        >
          {error}
        </motion.p>

        <motion.button
          type="button"
          onClick={submit}
          disabled={pin.length < 4 || loading}
          whileTap={{ scale: 0.95 }}
          transition={SPRING}
          className="btn-tactile squircle-sm mt-4 w-full py-3.5 disabled:opacity-50"
        >
          {loading ? <Loader2 className="h-5 w-5 animate-spin" /> : <LogIn className="h-5 w-5" />}
          Masuk
        </motion.button>
        <p className="mt-4 text-[11px] text-muted/80">Bisa juga mengetik PIN dari keyboard, lalu tekan Enter.</p>
      </motion.div>
    </main>
  );
}
